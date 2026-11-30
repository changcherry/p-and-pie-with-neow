"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { practiceInterfaces, scenarios, type PracticeInterface } from "@/lib/demo-data";

function ScenarioPicker() {
  const params = useSearchParams();
  const requestedMode = params.get("mode");
  const mode: PracticeInterface = practiceInterfaces.some((item) => item.id === requestedMode) ? requestedMode as PracticeInterface : "chat";
  const selectedInterface = practiceInterfaces.find((item) => item.id === mode)!;
  const availableScenarios = scenarios.filter((scenario) => scenario.interfaces.includes(mode));

  return <AppShell current="情境練習"><div className="inner game-hub">
    <header className="mission-header scenario-picker-heading"><div><p className="eyebrow">第二步 · {selectedInterface.shortTitle}</p><h1>選一種情況來練習</h1><p>這些情境參考警政署 165 等公開防詐案例，並改寫成虛構對話。</p></div><Link className="button button-secondary change-interface-button" href="/practice">← 更換練習介面</Link></header>
    <p className="selected-interface-note"><span aria-hidden="true">✓</span> 已選：{selectedInterface.title}　·　{availableScenarios.length} 種相關情境</p>
    <section className="mission-grid scam-practice-grid" aria-label="選擇詐騙情境">{availableScenarios.map((scenario, index) => <article className={`mission-card mission-${index + 1}`} key={scenario.slug}><div className="mission-visual"><span className="mission-number">{String(index + 1).padStart(2, "0")}</span><span className={`symbol ${scenario.tone}`}>{scenario.symbol}</span><em>約 5 分鐘</em></div><div className="mission-content"><small>{selectedInterface.title}</small><h2>{scenario.title}</h2><p>{scenario.description}</p><Link className="button button-primary" href={`/learn?scenario=${scenario.slug}&mode=${mode}`}>先認識這種詐騙 <span aria-hidden="true">→</span></Link></div></article>)}</section>
  </div></AppShell>;
}

export default function Page() { return <Suspense><ScenarioPicker/></Suspense>; }
