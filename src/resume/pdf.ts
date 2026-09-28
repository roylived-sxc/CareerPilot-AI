export async function extractPdf(_bytes: Uint8Array): Promise<string> {
  throw new Error("PDF extraction is available in the web app only. On Android/iOS, export your resume as DOCX or UTF-8 TXT and select it again. Scanned PDFs require OCR outside this app.");
}
