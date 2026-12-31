const fs = require('node:fs')
const assert = require('node:assert/strict')
const { performance } = require('node:perf_hooks')
const base = require(process.cwd() + '/dist-base/attachment.js')
const fix = require(process.cwd() + '/dist/attachment.js')
const contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const read = name => fs.readFileSync(__dirname + '/' + name)
const median = a => [...a].sort((x,y)=>x-y)[Math.floor(a.length/2)]
async function run() {
    const count = Number(process.argv[2] || 7)
    for (const epoch of [1900,1904]) {
        for (const n of [3,1000,4000,5000,0]) {
            const name = n ? 'ledger-'+epoch+'-'+n : 'serial-'+epoch
            const content = read(name+'.xlsx')
            const expected = n ? read(name+'.txt').toString() : null
            const stats = {name, tz:process.env.TZ, bytes:content.length}
            const timings = [[],[]]
            let control
            for (let i=-1; i<count; ++i) {
                for (const j of (i%2===1 ? [1,0] : [0,1])) {
                    const mod = [base,fix][j]
                    const t = performance.now()
                    const result = await mod.extractAttachment({content,contentType})
                    if (i>=0) timings[j].push(+(performance.now()-t).toFixed(3))
                    assert.equal(result.status,'extracted')
                    const text = result.extraction
                    if (n) {
                        if (j) {
                            assert.equal(result.truncated,expected.length>mod.MAX_OUTPUT_CHARS)
                            assert.ok(text.startsWith(expected.slice(0,mod.MAX_OUTPUT_CHARS)))
                        }
                        const actual = text.split('\n').slice(1)
                        const complete = expected.split('\n').slice(1).filter((line,k)=>line===actual[k]).length
                        const values = actual.map(l=>l.split('\t'))
                        const matches = expected.split('\n').slice(1).reduce((v,l,k)=>v+l.split('\t').slice(1).filter((s,x)=>values[k]?.[x+1]===s).length,0)
                        stats[j?'after':'before'] = {complete, matches, ids:actual.filter((line,k)=>line.startsWith("INV-"+k+"\t")).length, truncated:result.truncated, length:text.length, first:actual[0]}
                    } else {
                        if (!j) control=result
                        assert.deepEqual(result,control)
                        assert.equal(result.truncated,false)
                        stats.equal=true
                    }
                }
            }
            console.log(JSON.stringify({...stats,timings,medians:timings.map(median)}))
        }
    }
}
run().catch(e=>{console.error(e);process.exitCode=1})
