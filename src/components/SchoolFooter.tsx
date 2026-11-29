"use client";
import { Logo } from "@/components/Logo";
import { useLang } from "@/lib/i18n";

export function SchoolFooter({ campaign = "footer" }: { campaign?: string }) {
  const { t } = useLang();
  return (
    <div className="flex items-center gap-2 text-xs">
      <Logo className="w-4 h-4 text-fg shrink-0" />
      <a
        href={`https://scoaladefacilitare.ro/?utm_source=mixer&utm_medium=app&utm_campaign=${campaign}`}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-accent hover:underline"
      >
        {t.footerSchool}
      </a>
    </div>
  );
}
