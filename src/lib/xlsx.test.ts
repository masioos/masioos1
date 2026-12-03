import { describe, expect, it } from "vitest";
import { columnName, xlsxBytes, zipStored } from "./xlsx";

/** Reads the entries of a stored zip back (enough to check what was written). */
function unzip(bytes: Uint8Array): Map<string, string> {
  const b = Buffer.from(bytes);
  const out = new Map<string, string>();
  let p = 0;
  while (b.readUInt32LE(p) === 0x04034b50) {
    const size = b.readUInt32LE(p + 18);
    const nameLen = b.readUInt16LE(p + 26);
    const name = b.subarray(p + 30, p + 30 + nameLen).toString("utf8");
    const start = p + 30 + nameLen;
    out.set(name, b.subarray(start, start + size).toString("utf8"));
    p = start + size;
  }
  return out;
}

describe("xlsx", () => {
  it("names columns like Excel", () => {
    expect([columnName(0), columnName(25), columnName(26), columnName(27)]).toEqual(["A", "Z", "AA", "AB"]);
  });

  it("writes a zip with an end record that points at its directory", () => {
    const z = Buffer.from(zipStored([["a.txt", new TextEncoder().encode("سلام")]]));
    const end = z.length - 22;
    expect(z.readUInt32LE(end)).toBe(0x06054b50);
    expect(z.readUInt16LE(end + 10)).toBe(1);
    expect(z.readUInt32LE(z.readUInt32LE(end + 16))).toBe(0x02014b50);
    expect(unzip(z).get("a.txt")).toBe("سلام");
  });

  it("puts Persian text, numbers, bold rows and right-to-left in the sheet", () => {
    const files = unzip(
      xlsxBytes({ name: "دفتر فروش", rightToLeft: true, rows: [["مشتری", "مبلغ"], ["علی & <رضا>", 1_250_000], [null, 7]], boldRows: [0] }),
    );
    expect([...files.keys()]).toContain("xl/worksheets/sheet1.xml");
    const sheet = files.get("xl/worksheets/sheet1.xml") ?? "";
    expect(sheet).toContain('rightToLeft="1"');
    expect(sheet).toContain('<c r="A1" t="inlineStr" s="1"><is><t xml:space="preserve">مشتری</t></is></c>');
    expect(sheet).toContain("علی &amp; &lt;رضا&gt;");
    expect(sheet).toContain('<c r="B2" s="2"><v>1250000</v></c>');
    expect(sheet).not.toContain('r="A3"');
    expect(files.get("xl/workbook.xml")).toContain('name="دفتر فروش"');
  });
});
