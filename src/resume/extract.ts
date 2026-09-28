import { unzipSync, strFromU8 } from "fflate";
import { XMLParser, XMLValidator } from "fast-xml-parser";
export const MAX_BYTES = 10 * 1024 * 1024;
export function readableText(value: string): string {
  const text = value.replace(/\r\n?/g, "\n").replace(/\uFEFF/g, "").trim();
  if (text.length > 150000) throw new Error("Resume text is too long (maximum 150,000 characters).");
  if (/[\x00-\x08\x0e-\x1f]/.test(text) || (text.match(/�/g)?.length || 0) > 2)
    throw new Error("Text could not be decoded reliably. Export the document as UTF-8 TXT or DOCX.");
  if (text.split(/\s+/).length < 10 || (text.match(/\p{L}/gu)?.length || 0) < 30)
    throw new Error("Not enough readable text found. Scanned or image-only documents need OCR before import.");
  return text;
}
export function extractTextFile(bytes: Uint8Array): string {
  if (bytes.length > MAX_BYTES) throw new Error("Please choose a resume smaller than 10 MB.");
  if (bytes[0] === 0xff && bytes[1] === 0xfe || bytes[0] === 0xfe && bytes[1] === 0xff)
    throw new Error("Please save this text file as UTF-8 before importing it.");
  return readableText(strFromU8(bytes));
}
export function extractDocx(bytes: Uint8Array): string {
  if (bytes.length > MAX_BYTES) throw new Error("Please choose a resume smaller than 10 MB.");
  try {
    let expanded = 0;
    const files = unzipSync(bytes, { filter: entry => {
      if (!/^word\/(document|header\d*|footer\d*)\.xml$/.test(entry.name)) return false;
      expanded += entry.originalSize;
      if (expanded > 4 * 1024 * 1024) throw new Error("Expanded document is too large.");
      return true;
    }});
    if (!files["word/document.xml"]) throw new Error("Missing document content.");
    const parser = new XMLParser({ preserveOrder: true, ignoreAttributes: true, trimValues: false, parseTagValue: false, removeNSPrefix: true });
    const walk = (nodes: Record<string, unknown>[]): string => nodes.map(node => Object.entries(node).map(([key, value]) => {
      if (key === "#text") return String(value);
      if (["del", "instrText", "drawing", "pict"].includes(key)) return "";
      if (key === "tab") return " ";
      if (["br", "cr"].includes(key)) return "\n";
      return (Array.isArray(value) ? walk(value) : "") + (["p", "tr"].includes(key) ? "\n" : key === "tc" ? " " : "");
    }).join("")).join("");
    const ordered = Object.keys(files).sort((a,b) => (a.includes("header") ? -1 : a.includes("footer") ? 1 : 0) - (b.includes("header") ? -1 : b.includes("footer") ? 1 : 0));
    return readableText(ordered.map(name => {
      const xml = strFromU8(files[name]);
      if (/<!DOCTYPE|<!ENTITY/i.test(xml) || XMLValidator.validate(xml) !== true) throw new Error("Invalid document XML.");
      return walk(parser.parse(xml));
    }).join("\n"));
  } catch (error) {
    throw new Error(`DOCX could not be read: ${error instanceof Error ? error.message : "Invalid file."} Try exporting a new DOCX or UTF-8 TXT file.`);
  }
}
