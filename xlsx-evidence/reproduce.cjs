const fs = require('node:fs')
const assert = require('node:assert/strict')
const content = fs.readFileSync(__dirname + '/ledger-1900-3.xlsx')
const expected = fs.readFileSync(__dirname + '/ledger-1900-3.txt', 'utf8')
const contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
async function run() {
    for (const dir of ['dist-base','dist']) {
        const {extractAttachment} = require(process.cwd() + '/' + dir + '/attachment.js')
        const output = await extractAttachment({content, contentType})
        console.log(dir, output.status, 'truncated =', output.truncated)
        console.log(output.extraction)
        assert.equal(output.status,'extracted')
        assert.equal(output.truncated,false)
        if (dir === 'dist') assert.equal(output.extraction,expected)
        else assert.notEqual(output.extraction,expected)
    }
}
run().catch(e=>{console.error(e);process.exitCode=1})
