import type { DocumentPickerAsset } from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { copyAsync } from "expo-file-system/legacy";
import { Platform } from "react-native";
import { MAX_BYTES, extractDocx, extractTextFile } from "./extract";
import { extractPdf } from "./pdf";
import type { Resume } from "../model";
let importSequence = 0;
async function readPickedBytes(
  asset: DocumentPickerAsset,
): Promise<Uint8Array> {
  if (asset.file) return new Uint8Array(await asset.file.arrayBuffer());
  if (Platform.OS !== "android") return new File(asset.uri).bytes();

  // Use the picker grant immediately. SDK 57's legacy copy API supports
  // content:// sources; the destination belongs to this project's cache scope.
  const cached = new File(
    Paths.cache,
    `resume-import-${Date.now()}-${++importSequence}-${Math.random().toString(36).slice(2)}.tmp`,
  );
  try {
    await copyAsync({ from: asset.uri, to: cached.uri });
    if (cached.size > MAX_BYTES)
      throw new Error("Please choose a resume smaller than 10 MB.");
    return await cached.bytes();
  } catch (error) {
    if (error instanceof Error && error.message.includes("10 MB")) throw error;
    throw new Error(
      "Could not read the selected document. Select it again, or save a local copy in Downloads and retry. No resume was analyzed.",
    );
  } finally {
    // Only our generated copy is removed, never the picker source/user's file.
    try {
      if (cached.exists) cached.delete();
    } catch {
      /* Android may reclaim cache files later. */
    }
  }
}
export async function importResume(
  asset: DocumentPickerAsset,
): Promise<Resume> {
  const format = asset.name.split(".").pop()?.toLowerCase();
  if (format !== "txt" && format !== "docx" && format !== "pdf")
    throw new Error("Choose a PDF, DOCX or UTF-8 TXT file.");
  if ((asset.size || 0) > MAX_BYTES)
    throw new Error("Please choose a resume smaller than 10 MB.");
  const bytes = await readPickedBytes(asset);
  if (bytes.length > MAX_BYTES)
    throw new Error("Please choose a resume smaller than 10 MB.");
  const text =
    format === "txt"
      ? extractTextFile(bytes)
      : format === "docx"
        ? extractDocx(bytes)
        : await extractPdf({ uri: asset.uri, bytes });
  return {
    name: asset.name,
    size: bytes.length,
    selectedAt: new Date().toISOString(),
    format,
    source: "upload",
    text,
  };
}
