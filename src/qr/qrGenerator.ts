import type { QRStyle, GeneratedQR, DownloadSettings, CustomOptions } from "@/types/qr";
import { getStylesForInput } from "./qrStyles";

const PREVIEW_SIZE = 400;
const MARGIN_MAP = { small: 8, medium: 16, large: 32 } as const;

type QRCodeStylingClass = {
  new (options: Record<string, unknown>): {
    getRawData: (extension: "png" | "svg") => Promise<Blob | null>;
    download: (options: { name: string; extension: "png" | "svg" }) => Promise<void>;
  };
};

async function loadQRCodeStyling(): Promise<QRCodeStylingClass> {
  const mod = await import("qr-code-styling");
  return (mod.default ?? mod) as unknown as QRCodeStylingClass;
}

function buildOptions(
  data: string,
  style: QRStyle,
  logoDataUrl: string | null,
  size: number,
  margin: number,
  logoSize?: number,
  logoMargin?: number,
  type: "canvas" | "svg" = "canvas"
): Record<string, unknown> {
  const hasLogo = !!logoDataUrl;
  return {
    width: size,
    height: size,
    type,
    data,
    margin,
    qrOptions: { errorCorrectionLevel: hasLogo ? "H" : "M" },
    dotsOptions: style.dotsOptions,
    cornersSquareOptions: style.cornersSquareOptions,
    cornersDotOptions: style.cornersDotOptions,
    backgroundOptions: style.backgroundOptions,
    ...(hasLogo
      ? {
          image: logoDataUrl,
          imageOptions: {
            crossOrigin: "anonymous",
            margin: logoMargin ?? 8,
            imageSize: logoSize ?? (style.id.includes("logo-small") ? 0.25 : 0.35),
            hideBackgroundDots: true,
            saveAsBlob: true,
          },
        }
      : {}),
  };
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function generateAllQRStyles(
  data: string,
  logoDataUrl: string | null,
  settings: DownloadSettings,
  onQRGenerated: (qr: GeneratedQR) => void,
  onTotalKnown: (total: number) => void
): Promise<void> {
  const QRCodeStyling = await loadQRCodeStyling();
  const styles = getStylesForInput(!!logoDataUrl);
  onTotalKnown(styles.length);

  for (let i = 0; i < styles.length; i++) {
    const style = styles[i];
    try {
      const margin = MARGIN_MAP[settings.margin];
      const qr = new QRCodeStyling(buildOptions(data, style, logoDataUrl, PREVIEW_SIZE, margin));
      const blob = await qr.getRawData("png");
      if (blob) {
        const dataUrl = await blobToDataUrl(blob);
        onQRGenerated({ style, dataUrl, index: i });
      }
    } catch (err) {
      console.warn(`Failed to generate QR style "${style.id}":`, err);
    }
    // yield to browser every iteration
    await new Promise((r) => setTimeout(r, 0));
  }
}

export async function generateSinglePreview(
  data: string,
  style: QRStyle,
  logoDataUrl: string | null,
  settings: DownloadSettings
): Promise<string | null> {
  const QRCodeStyling = await loadQRCodeStyling();
  const margin = MARGIN_MAP[settings.margin];
  const qr = new QRCodeStyling(buildOptions(data, style, logoDataUrl, PREVIEW_SIZE, margin));
  const blob = await qr.getRawData("png");
  if (!blob) return null;
  return blobToDataUrl(blob);
}

export async function generateCustomPreview(
  data: string,
  logoDataUrl: string | null,
  opts: CustomOptions
): Promise<string | null> {
  if (!data.trim()) return null;
  const QRCodeStyling = await loadQRCodeStyling();

  const gradientRotation = opts.gradientDirection === "horizontal" ? 0 : opts.gradientDirection === "vertical" ? 90 : 45;
  const dotsGradient = opts.enableGradient
    ? {
        type: opts.gradientType,
        ...(opts.gradientType === "linear" ? { rotation: gradientRotation } : {}),
        colorStops: [
          { offset: 0, color: opts.gradientStart },
          { offset: 1, color: opts.gradientEnd },
        ],
      }
    : undefined;

  const cornerOuterColor = opts.independentCornerColors
    ? opts.cornerOuterColor
    : opts.enableGradient ? opts.gradientStart : opts.foreground;

  const cornerInnerColor = opts.independentCornerColors
    ? opts.cornerInnerColor
    : opts.enableGradient ? opts.gradientEnd : opts.foreground;

  const style: QRStyle = {
    id: "custom",
    name: "Custom",
    category: "Custom",
    dotsOptions: { type: opts.dotType, color: opts.enableGradient ? undefined : opts.foreground, gradient: dotsGradient },
    cornersSquareOptions: { type: opts.eyeOuterType, color: cornerOuterColor },
    cornersDotOptions: { type: opts.eyeInnerType, color: cornerInnerColor },
    backgroundOptions: { color: opts.background },
  };

  const qr = new QRCodeStyling(
    buildOptions(data, style, logoDataUrl, PREVIEW_SIZE, 16, opts.logoSize, opts.logoMargin)
  );
  const blob = await qr.getRawData("png");
  if (!blob) return null;
  return blobToDataUrl(blob);
}

export async function downloadQRPNG(
  data: string,
  style: QRStyle,
  logoDataUrl: string | null,
  settings: DownloadSettings
): Promise<void> {
  const QRCodeStyling = await loadQRCodeStyling();
  const margin = MARGIN_MAP[settings.margin];
  const qr = new QRCodeStyling(buildOptions(data, style, logoDataUrl, settings.resolution, margin));
  await qr.download({ name: style.id, extension: "png" });
}

export async function downloadQRSVG(
  data: string,
  style: QRStyle,
  logoDataUrl: string | null,
  settings: DownloadSettings
): Promise<void> {
  const QRCodeStyling = await loadQRCodeStyling();
  const margin = MARGIN_MAP[settings.margin];
  const qr = new QRCodeStyling(buildOptions(data, style, logoDataUrl, settings.resolution, margin, undefined, undefined, "svg"));
  await qr.download({ name: style.id, extension: "svg" });
}

export async function getQRBlob(
  data: string,
  style: QRStyle,
  logoDataUrl: string | null,
  settings: DownloadSettings
): Promise<Blob | null> {
  const QRCodeStyling = await loadQRCodeStyling();
  const margin = MARGIN_MAP[settings.margin];
  const ext = settings.format;
  const type = ext === "svg" ? "svg" : "canvas";
  const qr = new QRCodeStyling(buildOptions(data, style, logoDataUrl, settings.resolution, margin, undefined, undefined, type));
  return qr.getRawData(ext);
}
