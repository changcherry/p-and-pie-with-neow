"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { practiceInterfaces, scenarios, type PracticeInterface } from "@/lib/demo-data";

function ScamGuide() {
  const params = useSearchParams();
  const selected = scenarios.find((scenario) => scenario.slug === params.get("scenario")) ?? scenarios[0];
  const requestedMode = params.get("mode");
  const mode: PracticeInterface = practiceInterfaces.some((item) => item.id === requestedMode) && selected.interfaces.includes(requestedMode as PracticeInterface) ? requestedMode as PracticeInterface : selected.interfaces[0];
  const selectedInterface = practiceInterfaces.find((item) => item.id === mode)!;

  return <AppShell current="認識詐騙"><div className="inner scam-guide">
    <header className="page-title compact"><p className="eyebrow">先認識，再練習 · {selectedInterface.title}</p><h1>認識常見詐騙</h1><p>先看看對方可能怎麼說、哪些地方可疑，以及可以怎麼做；接著會在「{selectedInterface.title}」介面練習。</p></header>
    <nav className="scam-type-picker" aria-label="選擇詐騙類型">{scenarios.filter((scenario) => scenario.interfaces.includes(mode)).map((scenario) => <Link key={scenario.slug} aria-current={selected.slug === scenario.slug ? "true" : undefined} href={`/learn?scenario=${scenario.slug}&mode=${mode}`}>{scenario.title}</Link>)}</nav>
    <article className="scam-guide-card">
      <div className="scam-guide-heading"><span className={`symbol ${selected.tone}`}>{selected.symbol}</span><div><p className="eyebrow">認識詐騙</p><h2>{selected.title}</h2><p>{selected.description}</p></div></div>
      <section><h3>對方可能怎麼說</h3><ul>{selected.phrases.map((phrase) => <li key={phrase}>「{phrase}」</li>)}</ul></section>
      <section><h3>哪些地方可疑</h3><ul>{selected.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></section>
      <section><h3>遇到時怎麼做</h3><ol>{selected.safeActions.map((action) => <li key={action}>{action}</li>)}</ol></section>
      <div className="scam-source"><span>資料來源：<a href={selected.sourceUrl} target="_blank" rel="noreferrer">{selected.sourceName}</a></span><span>整理日期：{selected.updatedAt}</span></div>
      <Link className="button button-primary scam-guide-action" href={`/training?scenario=${selected.slug}&mode=${mode}`}>我知道了，開始練習 <span aria-hidden="true">→</span></Link>
    </article>
    <p className="scam-guide-note">實際情況請用自己找到的官方管道查證；在臺灣可撥 165 詢問。若已發生轉帳，請盡快聯絡銀行並報警。</p>
  </div></AppShell>;
}

export default function Page() { return <Suspense><ScamGuide /></Suspense>; }
