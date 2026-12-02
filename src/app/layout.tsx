import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stylish QR Code Generator – Free, Local, No Watermark",
  description:
    "Create beautiful, customizable QR codes with your logo — completely free and locally in your browser. No signup, no tracking, no redirects.",
  keywords: ["QR code generator", "free QR code", "stylish QR code", "custom QR code", "logo QR code"],
  openGraph: {
    title: "Stylish QR Code Generator",
    description: "Create beautiful QR codes with 40+ styles — free and locally in your browser.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
