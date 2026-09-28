import type { DocumentPickerAsset } from "expo-document-picker";
import { File } from "expo-file-system";
import { MAX_BYTES, extractDocx, extractTextFile } from "./extract";
import { extractPdf } from "./pdf";
import type { Resume } from "../model";
export async function importResume(asset: DocumentPickerAsset): Promise<Resume> {
  const format = asset.name.split(".").pop()?.toLowerCase();
  if (format !== "txt" && format !== "docx" && format !== "pdf") throw new Error("Choose a PDF, DOCX or UTF-8 TXT file.");
  if ((asset.size || 0) > MAX_BYTES) throw new Error("Please choose a resume smaller than 10 MB.");
  const bytes = asset.file ? new Uint8Array(await asset.file.arrayBuffer()) : await new File(asset.uri).bytes();
  if (bytes.length > MAX_BYTES) throw new Error("Please choose a resume smaller than 10 MB.");
  const text = format === "txt" ? extractTextFile(bytes) : format === "docx" ? extractDocx(bytes) : await extractPdf(bytes);
  return { name: asset.name, size: bytes.length, selectedAt: new Date().toISOString(), format, source: "upload", text };
}
