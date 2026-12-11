#!/usr/bin/env python3
"""
Generate templates/wonder-lab-inventory.xlsx directly from src/data/starterCatalog.js
using only Python's standard library (zero pip dependencies required).

Creates a genuine Microsoft Excel (.xlsx) workbook with:
- Sheet 1 ("Inventory"): Styled header row, frozen top row, auto-filter, column widths,
  all 36 starter Wonder Lab supplies, and native Excel dropdown Data Validations.
- Sheet 2 ("How To Use"): Teacher instructions for editing in Microsoft Excel / OneDrive
  and syncing to student iPads.
"""

import json
import os
import re
import zipfile
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG_JS = os.path.join(ROOT, "src", "data", "starterCatalog.js")
OUT_XLSX = os.path.join(ROOT, "templates", "wonder-lab-inventory.xlsx")

HEADERS = [
    ("ID", 22),
    ("Name", 22),
    ("Category", 14),
    ("Status", 15),
    ("Featured", 11),
    ("RareOrDonated", 15),
    ("TeacherHelp", 13),
    ("MaxQty", 9),
    ("ComingSoonNote", 25),
    ("Description", 48),
    ("IllustrationKey", 22),
    ("ImageURL", 42),
]


def col_letter(idx: int) -> str:
    n = idx + 1
    out = ""
    while n > 0:
        n, rem = divmod(n - 1, 26)
        out = chr(65 + rem) + out
    return out


def parse_starter_catalog(js_path: str):
    with open(js_path, "r", encoding="utf-8") as f:
        text = f.read()

    match = re.search(r"export const STARTER_CATALOG\s*=\s*(\[[\s\S]*?\n\]);", text)
    if not match:
        raise RuntimeError("Could not find STARTER_CATALOG array in starterCatalog.js")

    raw = match.group(1)
    # Remove JS single-line comments
    raw = re.sub(r"//.*", "", raw)
    # Quote object keys
    raw = re.sub(r"(\s+)([a-zA-Z0-9_]+)\s*:", r'\1"\2":', raw)
    # Convert single-quoted JS strings to double-quoted JSON strings safely
    def replace_sq(m):
        inner = m.group(1).replace('\\"', '"').replace('"', '\\"').replace("\\'", "'")
        return f'"{inner}"'

    raw = re.sub(r"'((?:\\.|[^'\\])*)'", replace_sq, raw)
    # Remove trailing commas before } or ]
    raw = re.sub(r",\s*([}\]])", r"\1", raw)
    return json.loads(raw)


def format_status(code: str) -> str:
    if code == "out_of_stock":
        return "Out of Stock"
    if code == "low_supply":
        return "Low Supply"
    return "In Stock"


def make_cell(col_idx: int, row_num: int, val, style_idx: int) -> str:
    ref = f"{col_letter(col_idx)}{row_num}"
    if isinstance(val, int) and not isinstance(val, bool):
        return f'<c r="{ref}" s="{style_idx}"><v>{val}</v></c>'
    text = escape(str(val if val is not None else ""))
    return f'<c r="{ref}" s="{style_idx}" t="inlineStr"><is><t>{text}</t></is></c>'


def build_inventory_sheet(items) -> str:
    cols_xml = "".join(
        f'<col min="{i+1}" max="{i+1}" width="{w}" customWidth="1"/>'
        for i, (_, w) in enumerate(HEADERS)
    )

    rows_xml = []
    # Header row (row 1, style 1 = teal header bold white)
    header_cells = "".join(
        make_cell(c, 1, title, 1) for c, (title, _) in enumerate(HEADERS)
    )
    rows_xml.append(f'<row r="1" ht="26" customHeight="1">{header_cells}</row>')

    for idx, item in enumerate(items, start=2):
        status_label = format_status(item.get("status", "in_stock"))
        row_style = 2 if idx % 2 == 0 else 3
        if status_label == "Out of Stock":
            status_style = 5
        elif status_label == "Low Supply":
            status_style = 4
        else:
            status_style = row_style

        values = [
            item.get("id", ""),
            item.get("name", ""),
            item.get("category", "Materials"),
            status_label,
            "Yes" if item.get("featured") else "No",
            "Yes" if item.get("rareOrDonated") else "No",
            "Yes" if item.get("teacherHelp") else "No",
            int(item.get("maxQty", 5)),
            item.get("comingSoonNote", ""),
            item.get("description", ""),
            item.get("illustrationKey", item.get("id", "")),
            item.get("imageUrl", ""),
        ]
        cells = "".join(
            make_cell(c, idx, v, status_style if c == 3 else row_style)
            for c, v in enumerate(values)
        )
        rows_xml.append(f'<row r="{idx}" ht="22" customHeight="1">{cells}</row>')

    last_row = max(len(items) + 60, 100)
    last_col = col_letter(len(HEADERS) - 1)

    validations = f"""
    <dataValidations count="5">
      <dataValidation type="list" allowBlank="0" showInputMessage="1" showErrorMessage="1" sqref="C2:C{last_row}">
        <formula1>"Materials,Tools,Connectors"</formula1>
      </dataValidation>
      <dataValidation type="list" allowBlank="0" showInputMessage="1" showErrorMessage="1" sqref="D2:D{last_row}">
        <formula1>"In Stock,Low Supply,Out of Stock"</formula1>
      </dataValidation>
      <dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="E2:E{last_row}">
        <formula1>"Yes,No"</formula1>
      </dataValidation>
      <dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="F2:F{last_row}">
        <formula1>"Yes,No"</formula1>
      </dataValidation>
      <dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="G2:G{last_row}">
        <formula1>"Yes,No"</formula1>
      </dataValidation>
    </dataValidations>
    """

    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>{cols_xml}</cols>
  <sheetData>{''.join(rows_xml)}</sheetData>
  <autoFilter ref="A1:{last_col}{len(items) + 1}"/>
  {validations}
</worksheet>"""


def build_guide_sheet() -> str:
    guide_rows = [
        ("Wonder Lab Library — Teacher Inventory Guide", ""),
        ("", ""),
        ("Step", "How to Keep Student iPads Updated with Microsoft Excel"),
        ("1. Edit items", "Open the Inventory tab. Change Status using the dropdown: In Stock, Low Supply, or Out of Stock."),
        ("2. Feature supplies", 'Set Featured to "Yes" to spotlight an item in the top Featured shelf for students.'),
        ("3. Low supply / donated items", 'Set Status to "Low Supply" (and/or RareOrDonated to "Yes") so students see "Low Supply: Only a few left" and are capped at 1.'),
        ("4. Coming soon notes", 'When Status is "Out of Stock", add a short ComingSoonNote like "Back Monday!" or "More arriving Friday".'),
        ("5. Safety tools", 'Set TeacherHelp to "Yes" to show an "Ask a Teacher" reminder on cards and printed plans.'),
        ("6. OneDrive photos (optional)", 'Keep your supply photos in a OneDrive folder. Share a photo ("Anyone with the link can view") and paste the link into ImageURL to replace the default photo across all iPads.'),
        ("7. Sync to iPads (Live)", 'Save this workbook in OneDrive or SharePoint, click Share -> "Anyone with the link can view", copy the link, and paste it in the Teacher Drawer inside the app.'),
        ("8. Or import directly", "You can also save this .xlsx file on your iPad or Mac and use Import .xlsx inside the Teacher Drawer (gear icon -> quick adult math check)."),
    ]

    rows_xml = []
    for r_idx, (col_a, col_b) in enumerate(guide_rows, start=1):
        style_a = 1 if r_idx in (1, 3) else 2
        style_b = 1 if r_idx in (1, 3) else 2
        c1 = make_cell(0, r_idx, col_a, style_a)
        c2 = make_cell(1, r_idx, col_b, style_b)
        ht = 28 if r_idx == 1 else 24
        rows_xml.append(f'<row r="{r_idx}" ht="{ht}" customHeight="1">{c1}{c2}</row>')

    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <cols>
    <col min="1" max="1" width="26" customWidth="1"/>
    <col min="2" max="2" width="96" customWidth="1"/>
  </cols>
  <sheetData>{''.join(rows_xml)}</sheetData>
</worksheet>"""


STYLES_XML = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="4">
    <font><sz val="11"/><color rgb="FF2B241E"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF8A5400"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF7A3B31"/><name val="Calibri"/></font>
  </fonts>
  <fills count="6">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E96A8"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFAF5EB"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFF3CD"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFCE4E0"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFE2D8C7"/></left>
      <right style="thin"><color rgb="FFE2D8C7"/></right>
      <top style="thin"><color rgb="FFE2D8C7"/></top>
      <bottom style="thin"><color rgb="FFE2D8C7"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="6">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
  </cellXfs>
</styleSheet>"""


def generate_xlsx():
    items = parse_starter_catalog(CATALOG_JS)
    os.makedirs(os.path.dirname(OUT_XLSX), exist_ok=True)

    files = {
        "[Content_Types].xml": """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>""",
        "_rels/.rels": """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>""",
        "xl/workbook.xml": """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Inventory" sheetId="1" r:id="rId1"/>
    <sheet name="How To Use" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>""",
        "xl/_rels/workbook.xml.rels": """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>""",
        "xl/styles.xml": STYLES_XML,
        "xl/worksheets/sheet1.xml": build_inventory_sheet(items),
        "xl/worksheets/sheet2.xml": build_guide_sheet(),
    }

    with zipfile.ZipFile(OUT_XLSX, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for path, content in files.items():
            zf.writestr(path, content.encode("utf-8"))

    print(f"Generated {OUT_XLSX} with {len(items)} items.")


if __name__ == "__main__":
    generate_xlsx()
