import { extractText, isAvailable } from "expo-pdf-text-extract";
import { readableText } from "./extract";

export type PdfSource = { uri: string; bytes: Uint8Array };

export async function extractPdf(source: PdfSource): Promise<string> {
  if (!isAvailable()) {
    throw new Error(
      "PDF extraction needs the CareerPilot mobile build with native PDF support. Expo Go does not include this module. Open the app's web version or use DOCX/TXT in Expo Go.",
    );
  }

  let text: string;
  try {
    text = await extractText(source.uri);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid PDF.";
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (code === "PASSWORD_REQUIRED" || /password/i.test(message)) {
      throw new Error(
        "This PDF is password-protected. Remove its password and select it again.",
      );
    }
    if (/development build|not available/i.test(message)) {
      throw new Error(
        "PDF extraction needs the CareerPilot mobile build with native PDF support. Expo Go does not include this module.",
      );
    }
    throw new Error(
      `PDF could not be read: ${message}. Scanned PDFs need OCR before they can be analyzed.`,
    );
  }
  return readableText(text);
}
