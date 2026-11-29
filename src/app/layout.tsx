import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

// Bricolage Grotesque = Școala de Facilitare typeface (headings + body in the "scoala" theme).
// latin-ext carries ș/ț.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
});
// Geist stays loaded only for the "classic" theme.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Facilitation Mixer",
  description: "Consola de pregătire pentru facilitatori — transformă deciziile invizibile de design în alegeri conștiente.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ro"
      data-theme="scoala"
      suppressHydrationWarning
      className={`${bricolage.variable} ${geistSans.variable} h-full antialiased`}
    >
      <head>
        {/* Applies the saved theme before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col"><LangProvider>{children}</LangProvider></body>
    </html>
  );
}
