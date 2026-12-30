import Head from "next/head";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { LEGAL } from "../lib/legal";

export default function LegalPage({ title, accent, children }) {
  return (
    <div className="min-h-screen bg-paper text-ink font-ui">
      <Head>
        <title>{title} {accent} | CNCRT DROP</title>
        <meta name="robots" content="index,follow" />
      </Head>

      <header className="border-b border-line">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1 font-label text-[11px] tracking-[0.14em] uppercase min-h-[32px]">
            <ChevronLeft size={14} /> Retour
          </Link>
          <Link href="/" className="font-stencil text-[17px] sm:text-xl tracking-[0.05em]">CNCRT DROP</Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10">
        <p className="font-label text-[11px] tracking-[0.16em] uppercase text-muted mb-3">
          Mis à jour le {LEGAL.updated}
        </p>
        <h1 className="text-4xl sm:text-5xl leading-[1.05] tracking-[-0.03em] mb-10">
          {title} <span className="font-serif italic">{accent}</span>
        </h1>
        <div className="flex flex-col gap-8 text-[15px] leading-[1.7] text-body max-w-xl">{children}</div>
      </main>

      <footer className="bg-concrete text-[#d9d4c8]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 font-label text-[10px] tracking-[0.12em] uppercase flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/mentions-legales" className="underline underline-offset-4 hover:text-lilac">Mentions légales</Link>
          <Link href="/cgv" className="underline underline-offset-4 hover:text-lilac">CGV</Link>
          <Link href="/confidentialite" className="underline underline-offset-4 hover:text-lilac">Confidentialité</Link>
        </div>
      </footer>
    </div>
  );
}

export function Section({ title, children }) {
  return (
    <section>
      <h2 className="font-label text-[11px] tracking-[0.14em] uppercase text-ink mb-2">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}
