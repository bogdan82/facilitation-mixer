import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";

// Bricolage Grotesque = Școala de Facilitare typeface.
// latin-ext carries ș/ț.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Facilitation Mixer",
  description: "Consola de pregătire pentru facilitatori — transformă deciziile invizibile de design în alegeri conștiente.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ro"
      className={`${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><LangProvider>{children}</LangProvider></body>
    </html>
  );
}
