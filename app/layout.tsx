import type { Metadata } from "next";
import "./globals.css";
import ThemeProvider from "@/components/Theme/ThemeProvider";

export const metadata: Metadata = {
  title: "Kanban Board",
  description: "Trello lite",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
