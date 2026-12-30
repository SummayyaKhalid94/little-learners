import * as FileSystem from "expo-file-system/legacy";
import { toByteArray } from "base64-js";
import { extractYouTubeUrls } from "./youtube";

/** Extracts selectable PDF text. Scanned/image-only PDFs require OCR. */
export async function extractLinksFromPdf(uri: string): Promise<string[]> {
  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  const bytes = toByteArray(base64);
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = pdfjs.getDocument({ data: bytes, isEvalSupported: false, useSystemFonts: true });
  const pdf = await task.promise;
  const texts: string[] = [];
  try {
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();
      texts.push(content.items.map((item: any) => typeof item.str === "string" ? item.str : "").join(" "));
    }
  } finally { await pdf.destroy(); }
  return extractYouTubeUrls(texts.join("\n"));
}
