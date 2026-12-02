import type { GeneratedQR, DownloadSettings } from "@/types/qr";
import { getQRBlob } from "@/qr/qrGenerator";

export async function downloadAllAsZip(
  qrCodes: GeneratedQR[],
  data: string,
  logoDataUrl: string | null,
  settings: DownloadSettings
): Promise<void> {
  const [{ default: JSZip }, { saveAs }] = await Promise.all([
    import("jszip"),
    import("file-saver"),
  ]);

  const zip = new JSZip();
  const folder = zip.folder("stylish-qrs")!;
  const ext = settings.format;

  const tasks = qrCodes.map(async (qr) => {
    try {
      const blob = await getQRBlob(data, qr.style, logoDataUrl, settings);
      if (blob) folder.file(`${qr.style.id}.${ext}`, blob);
    } catch (err) {
      console.warn(`Skipping ${qr.style.id}:`, err);
    }
  });

  // Generate concurrently but in small batches to avoid overwhelming the browser
  const BATCH = 5;
  for (let i = 0; i < tasks.length; i += BATCH) {
    await Promise.all(tasks.slice(i, i + BATCH));
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  saveAs(zipBlob, "stylish-qrs.zip");
}
