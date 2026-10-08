import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "PHANTOM", description: "PHANTOM: virtual film production, cinematography and previsualization studio. All data is synthetic." };
export const viewport: Viewport = { themeColor: "#050505", width: "device-width", initialScale: 1 };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
