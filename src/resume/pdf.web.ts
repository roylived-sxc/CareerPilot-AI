import { readableText } from "./extract";
import type { PdfSource } from "./pdf";
export async function extractPdf(source: PdfSource): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ data: source.bytes, useSystemFonts: false });
  try {
    const doc = await task.promise;
    if (doc.numPages > 40) throw new Error("PDF exceeds the 40-page limit.");
    const pages: string[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      let previousY: number | undefined;
      let text = "";
      for (const item of content.items) {
        if (!("str" in item)) continue;
        const y = item.transform[5];
        if (previousY !== undefined && Math.abs(y - previousY) > 3) text += "\n";
        text += item.str + (item.hasEOL ? "\n" : " ");
        previousY = y;
      }
      if (text.trim().length < 30) throw new Error(`Page ${n} has too little selectable text. Scanned, blank or mixed image/text PDFs cannot be analyzed reliably; export as DOCX/TXT.`);
      pages.push(text);
      page.cleanup();
    }
    return readableText(pages.join("\n"));
  } catch (error) {
    throw new Error(`PDF could not be read: ${error instanceof Error ? error.message : "Invalid or protected document."} Password-protected PDFs and scans are unsupported.`);
  } finally { await task.destroy(); }
}
