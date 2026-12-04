import { crc32 } from "node:zlib";

// A tiny .xlsx writer (#44): one sheet of text and whole numbers, no npm package. An .xlsx is a zip
// of a few XML files; entries are "stored" (not compressed), which every Excel opens.

export type Cell = string | number | null;

/** Background colours a row may have (light, like Excel's own good / neutral / bad). */
export const FILLS = { green: "FFC6EFCE", yellow: "FFFFEB9C", orange: "FFFFD8A8", red: "FFFFC7CE" } as const;
export type Fill = keyof typeof FILLS;
const FILL_NAMES = Object.keys(FILLS) as Fill[];

export type Sheet = {
  name: string;
  rows: readonly (readonly Cell[])[];
  /** Row indexes (0-based) shown in bold, e.g. the header and the totals. */
  boldRows?: readonly number[];
  rightToLeft?: boolean;
  /** Column widths in characters. */
  widths?: readonly number[];
  /** A background colour for whole rows (by 0-based row index). */
  fills?: Readonly<Record<number, Fill>>;
  /**
   * Columns (0-based) holding a change as a fraction (0.125 = 12.5%): shown «▲ 12.5%» in green when
   * up, «▼ 12.5%» in red when down (Excel's own number format, so the column still sorts).
   */
  changeColumns?: readonly number[];
};

/** Number format 164: green ▲ up, red ▼ down, plain 0. */
const CHANGE_FORMAT = '[Color10]"▲ "0.0%;[Red]"▼ "0.0%;0.0%';
/** Style ids (see stylesXml): change cells start after the 4 base styles and the 2 per colour. */
const CHANGE_STYLE = 4 + FILL_NAMES.length * 2;

/** Control characters XML 1.0 does not allow are dropped (tab, new line and return are fine). */
const xmlSafe = (s: string) =>
  Array.from(s)
    .filter((ch) => {
      const c = ch.charCodeAt(0);
      return c >= 32 || c === 9 || c === 10 || c === 13;
    })
    .join("");

const escapeXml = (s: string) =>
  xmlSafe(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** 0 → A, 25 → Z, 26 → AA. */
export function columnName(index: number): string {
  let n = index + 1;
  let name = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    name = String.fromCharCode(65 + r) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

function sheetXml(s: Sheet): string {
  const bold = new Set(s.boldRows ?? []);
  const change = new Set(s.changeColumns ?? []);
  const rows = s.rows
    .map((row, r) => {
      const cells = row
        .map((v, c) => {
          if (v === null || v === "") return "";
          const ref = `${columnName(c)}${r + 1}`;
          // Styles (see stylesXml): 1 bold text, 2 number «#,##0», 3 bold number; 4… coloured rows.
          const fill = s.fills?.[r];
          const style = (num: boolean) => (fill ? 4 + FILL_NAMES.indexOf(fill) * 2 + (num ? 1 : 0) : bold.has(r) ? (num ? 3 : 1) : num ? 2 : 0);
          if (typeof v === "number" && change.has(c) && !bold.has(r)) {
            const st = CHANGE_STYLE + (fill ? 1 + FILL_NAMES.indexOf(fill) : 0);
            return `<c r="${ref}" s="${st}"><v>${Math.round(v * 10_000) / 10_000}</v></c>`;
          }
          if (typeof v === "number") return `<c r="${ref}" s="${style(true)}"><v>${Math.round(v)}</v></c>`;
          const st = style(false);
          return `<c r="${ref}" t="inlineStr"${st ? ` s="${st}"` : ""}><is><t xml:space="preserve">${escapeXml(v)}</t></is></c>`;
        })
        .join("");
      return `<row r="${r + 1}">${cells}</row>`;
    })
    .join("");
  const cols = s.widths?.length
    ? `<cols>${s.widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>`
    : "";
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetViews><sheetView workbookViewId="0"${s.rightToLeft ? ' rightToLeft="1"' : ""}/></sheetViews>` +
    `${cols}<sheetData>${rows}</sheetData></worksheet>`
  );
}

const stylesXml =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
  `<numFmts count="1"><numFmt numFmtId="164" formatCode="${CHANGE_FORMAT.replace(/"/g, "&quot;")}"/></numFmts>` +
  `<fonts count="2"><font><sz val="11"/><name val="Tahoma"/></font><font><b/><sz val="11"/><name val="Tahoma"/></font></fonts>` +
  `<fills count="${2 + FILL_NAMES.length}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>` +
  FILL_NAMES.map((f) => `<fill><patternFill patternType="solid"><fgColor rgb="${FILLS[f]}"/><bgColor indexed="64"/></patternFill></fill>`).join("") +
  `</fills>` +
  `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
  `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
  `<cellXfs count="${CHANGE_STYLE + 1 + FILL_NAMES.length}">` +
  `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
  `<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>` +
  `<xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>` +
  `<xf numFmtId="3" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>` +
  FILL_NAMES.map(
    (_, i) =>
      `<xf numFmtId="0" fontId="0" fillId="${2 + i}" borderId="0" xfId="0" applyFill="1"/>` +
      `<xf numFmtId="3" fontId="0" fillId="${2 + i}" borderId="0" xfId="0" applyNumberFormat="1" applyFill="1"/>`,
  ).join("") +
  `<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>` +
  FILL_NAMES.map((_, i) => `<xf numFmtId="164" fontId="0" fillId="${2 + i}" borderId="0" xfId="0" applyNumberFormat="1" applyFill="1"/>`).join("") +
  `</cellXfs></styleSheet>`;

function files(s: Sheet): [string, string][] {
  return [
    [
      "[Content_Types].xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
        `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
        `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
        `</Types>`,
    ],
    [
      "_rels/.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
        `</Relationships>`,
    ],
    [
      "xl/workbook.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
        `<sheets><sheet name="${escapeXml(s.name.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ],
    [
      "xl/_rels/workbook.xml.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
        `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
        `</Relationships>`,
    ],
    ["xl/styles.xml", stylesXml],
    ["xl/worksheets/sheet1.xml", sheetXml(s)],
  ];
}

/** A zip of stored (uncompressed) entries. */
export function zipStored(entries: readonly [string, Uint8Array][]): Uint8Array {
  const parts: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const nameBytes = Buffer.from(name, "utf8");
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(0, 8); // stored
    local.writeUInt16LE(0, 10); // time
    local.writeUInt16LE(0x21, 12); // date: 1980-01-01
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    local.writeUInt16LE(0, 28);
    parts.push(local, nameBytes, Buffer.from(data));

    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0);
    dir.writeUInt16LE(20, 4); // made by
    dir.writeUInt16LE(20, 6); // needed
    dir.writeUInt16LE(0x0800, 8);
    dir.writeUInt16LE(0, 10);
    dir.writeUInt16LE(0, 12);
    dir.writeUInt16LE(0x21, 14);
    dir.writeUInt32LE(crc, 16);
    dir.writeUInt32LE(data.length, 20);
    dir.writeUInt32LE(data.length, 24);
    dir.writeUInt16LE(nameBytes.length, 28);
    // extra, comment, disk, internal attrs: 0
    dir.writeUInt32LE(0, 38); // external attrs
    dir.writeUInt32LE(offset, 42);
    central.push(dir, nameBytes);
    offset += local.length + nameBytes.length + data.length;
  }
  const dirBytes = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(dirBytes.length, 12);
  end.writeUInt32LE(offset, 16);
  return new Uint8Array(Buffer.concat([...parts, dirBytes, end]));
}

/** One sheet as an .xlsx file. */
export function xlsxBytes(sheet: Sheet): Uint8Array {
  return zipStored(files(sheet).map(([name, xml]) => [name, new TextEncoder().encode(xml)]));
}
