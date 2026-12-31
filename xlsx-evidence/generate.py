from datetime import date, time, datetime, timedelta
from openpyxl import Workbook
from openpyxl.utils.datetime import CALENDAR_MAC_1904
from pathlib import Path
import sys
out=Path(sys.argv[1])
for n in [3,1000,4000,5000]:
 for mac in [False,True]:
    wb=Workbook(iso_dates=True)
    if mac: wb.epoch=CALENDAR_MAC_1904
    sheet=wb.active
    sheet.title='Invoices'
    expected=[]
    for i in range(n):
        day=date(2026,1,1)+timedelta(days=i)
        clock=time(12,i%60,i%59,123000)
        row=[f'INV-{i}',day,clock,datetime.combine(day,clock)]
        sheet.append(row)
        expected.append('\t'.join([row[0],day.isoformat(),clock.isoformat(timespec='milliseconds'),row[3].isoformat(timespec='milliseconds')]))
    path=out/f"ledger-{1904 if mac else 1900}-{n}"
    wb.save(path.with_suffix('.xlsx'))
    path.with_suffix('.txt').write_text('=== Invoices ===\n'+'\n'.join(expected))
for epoch in [1900,1904]:
    wb=Workbook()
    if epoch==1904: wb.epoch=CALENDAR_MAC_1904
    for i in range(1000):
        wb.active.append([i,datetime(2026,1,1)+timedelta(days=i),i/100,i%2==0,'ordinary'])
    wb.save(out/f'serial-{epoch}.xlsx')
