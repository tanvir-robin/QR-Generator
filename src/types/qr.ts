export type DotType = "rounded" | "dots" | "classy" | "classy-rounded" | "square" | "extra-rounded";
export type CornerSquareType = "dot" | "square" | "extra-rounded";
export type CornerDotType = "dot" | "square";
export type GradientType = "linear" | "radial";

export interface GradientStop {
  offset: number;
  color: string;
}

export interface GradientConfig {
  type: GradientType;
  rotation?: number;
  colorStops: GradientStop[];
}

export interface QRStyle {
  id: string;
  name: string;
  category: string;
  dotsOptions: {
    type: DotType;
    color?: string;
    gradient?: GradientConfig;
  };
  cornersSquareOptions: {
    type: CornerSquareType;
    color?: string;
    gradient?: GradientConfig;
  };
  cornersDotOptions: {
    type: CornerDotType;
    color?: string;
    gradient?: GradientConfig;
  };
  backgroundOptions: {
    color: string;
  };
  logoOnly?: boolean;
}

export interface GeneratedQR {
  style: QRStyle;
  dataUrl: string;
  index: number;
}

export interface DownloadSettings {
  resolution: 512 | 1024 | 2048 | 4096;
  format: "png" | "svg";
  margin: "small" | "medium" | "large";
}

export const DEFAULT_DOWNLOAD_SETTINGS: DownloadSettings = {
  resolution: 1024,
  format: "png",
  margin: "medium",
};

export interface CustomOptions {
  foreground: string;
  background: string;
  dotType: DotType;
  eyeOuterType: CornerSquareType;
  eyeInnerType: CornerDotType;
  independentCornerColors: boolean;
  cornerOuterColor: string;
  cornerInnerColor: string;
  enableGradient: boolean;
  gradientType: "linear" | "radial";
  gradientStart: string;
  gradientEnd: string;
  gradientDirection: "horizontal" | "vertical" | "diagonal";
  logoSize: number;
  logoMargin: number;
}

export const DEFAULT_CUSTOM_OPTIONS: CustomOptions = {
  foreground: "#000000",
  background: "#ffffff",
  dotType: "rounded",
  eyeOuterType: "square",
  eyeInnerType: "dot",
  independentCornerColors: false,
  cornerOuterColor: "#000000",
  cornerInnerColor: "#000000",
  enableGradient: false,
  gradientType: "linear",
  gradientStart: "#6366f1",
  gradientEnd: "#8b5cf6",
  gradientDirection: "diagonal",
  logoSize: 0.3,
  logoMargin: 8,
};
