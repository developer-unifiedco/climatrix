import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Climatrix | HVAC Solutions in Saudi Arabia",
  description:
    "Specialist HVAC, medical equipment cooling, ventilation and maintenance for hospitals, commercial buildings, industrial facilities and homes in Saudi Arabia.",
  icons: { icon: "/icon.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
