import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { KanaTrainer } from "@/components/kana-trainer";
import type { PracticeLocale } from "@/lib/kana-messages";
import "../src/app/globals.css";

const descriptions = {
  en: {
    tagline: "Nihongo Path · Open-source learning",
    heading: "Kana Foundation",
    description: "Learn the 92 basic hiragana and katakana characters, practice recall, and revisit mistakes. No installation or account is needed.",
    language: "Interface language",
    github: "Source and contributions on GitHub",
    thirdParty: "Third-party notices",
    license: "Project license",
    tailwind: "Tailwind license",
  },
  vi: {
    tagline: "Nihongo Path · Học tiếng Nhật mã nguồn mở",
    heading: "Luyện bảng chữ Kana",
    description: "Học 92 ký tự hiragana và katakana cơ bản, rèn khả năng ghi nhớ và ôn lại lỗi sai. Không cần cài đặt hoặc tài khoản.",
    language: "Ngôn ngữ giao diện",
    github: "Mã nguồn và đóng góp trên GitHub",
    thirdParty: "Giấy phép bên thứ ba",
    license: "Giấy phép dự án",
    tailwind: "Giấy phép Tailwind",
  },
} as const;

const languageKey = "nihongo-path:demo-language";
const readLanguage = (): PracticeLocale => {
  try {
    const value = localStorage.getItem(languageKey);
    return value === "vi" ? "vi" : "en";
  } catch {
    return "en";
  }
};

function Demo() {
  const [locale, setLocale] = useState(readLanguage);
  const copy = descriptions[locale];
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  const changeLanguage = (value: PracticeLocale) => {
    setLocale(value);
    try { localStorage.setItem(languageKey, value); } catch { /* Current session still works. */ }
  };

  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 p-4 sm:p-6">
      <header className="card p-5 sm:p-6">
        <div className="flex flex-wrap justify-between gap-3">
          <p className="text-sm uppercase tracking-wide text-blue-700">{copy.tagline}</p>
          <div role="group" aria-label={copy.language} className="flex gap-2">
            <button lang="en" className="rounded border px-2 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white" aria-pressed={locale === "en"} onClick={() => changeLanguage("en")}>English</button>
            <button lang="vi" className="rounded border px-2 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white" aria-pressed={locale === "vi"} onClick={() => changeLanguage("vi")}>Tiếng Việt</button>
          </div>
        </div>
        <h1 className="mt-2 text-3xl font-bold">{copy.heading}</h1>
        <p className="mt-2 text-slate-700">{copy.description}</p>
      </header>
      <KanaTrainer locale={locale} />
      <footer className="flex flex-wrap gap-3 text-sm text-slate-700">
        <a href="https://github.com/imnothoan/Japanese-N1" className="underline">{copy.github}</a>
        <a href="./THIRD-PARTY-LICENSES.md" className="underline">{copy.thirdParty}</a>
        <a href="./LICENSE" className="underline">{copy.license}</a>
        <a href="./TAILWIND-LICENSE" className="underline">{copy.tailwind}</a>
      </footer>
    </main>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Demo />);
