"""Check the independent expected values against the XML in each generated workbook."""
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

root = Path(__file__).resolve().parent
total = 0
for path in sorted(root.glob("ledger-*.xlsx")):
    with ZipFile(path) as archive:
        worksheet = ET.fromstring(archive.read("xl/worksheets/sheet1.xml"))
        actual = [v.text for v in worksheet.findall('.//{*}c[@t="d"]/{*}v')]
    lines = path.with_suffix(".txt").read_text().splitlines()[1:]
    expected = [v for line in lines for v in line.split("\t")[1:]]
    assert len(expected) == 3 * int(path.stem.split("-")[-1])
    assert actual == expected, path
    print(path.name, len(actual))
    total += len(actual)
assert total == 60018
print("Verified", total, "source values")
