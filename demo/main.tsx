import { createRoot } from "react-dom/client";
import { KanaTrainer } from "@/components/kana-trainer";
import "../src/app/globals.css";

function Demo() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 p-4 sm:p-6">
      <header className="card p-5 sm:p-6">
        <p className="text-sm uppercase tracking-wide text-blue-700">Nihongo Path · Open-source learning</p>
        <h1 className="mt-2 text-3xl font-bold">Kana Foundation</h1>
        <p className="mt-2 text-slate-700">Learn the 92 basic hiragana and katakana characters, practice recall, and revisit mistakes. No installation or account is needed.</p>
      </header>
      <KanaTrainer />
      <footer className="flex flex-wrap gap-3 text-sm text-slate-700">
        <a href="https://github.com/imnothoan/Japanese-N1" className="underline">Source and contributions on GitHub</a>
        <a href="./THIRD-PARTY-LICENSES.md" className="underline">Third-party notices</a>
        <a href="./LICENSE" className="underline">Project license</a>
        <a href="./TAILWIND-LICENSE" className="underline">Tailwind license</a>
      </footer>
    </main>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Demo />);
