import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CustomerMind Intelligence Dashboard",
  description: "Interactive customer psychology, pain points, and copy analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        {children}
      </body>
    </html>
  );
}
