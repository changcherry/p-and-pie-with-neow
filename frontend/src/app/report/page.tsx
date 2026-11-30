"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { catRewards } from "@/lib/cat-progress";
import { practiceInterfaces, scenarios, type PracticeInterface } from "@/lib/demo-data";

type Result = { title: string; scenarioSlug?: string; practiceInterface?: PracticeInterface; scamWarnings?: string[]; safeActions?: string[]; sourceName?: string; sourceUrl?: string; updatedAt?: string; catRewards?: string[]; turns?: { speaker: string; text: string }[] };

function readResult(): Result | null {
  try { const raw = localStorage.getItem("goodshield-result"); return raw ? JSON.parse(raw) as Result : null; } catch { return null; }
}

export default function Page() {
  const [result] = useState<Result | null>(() => typeof window === "undefined" ? null : readResult());
  const scenario = scenarios.find((item) => item.slug === result?.scenarioSlug) ?? scenarios.find((item) => item.title === result?.title);
  const warnings = result?.scamWarnings ?? scenario?.warnings ?? [];
  const safeActions = result?.safeActions ?? scenario?.safeActions ?? [];
  const sourceName = result?.sourceName ?? scenario?.sourceName;
  const sourceUrl = result?.sourceUrl ?? scenario?.sourceUrl;
  const interfaceName = practiceInterfaces.find((item) => item.id === result?.practiceInterface)?.title;

  return <AppShell current="練習報告"><div className="inner game-result">
    {result && scenario ? <>
      <header className="result-hero"><div><p className="eyebrow">本次練習回顧</p><h1>這次是「{scenario.title}」的詐騙情境。</h1><p>我們一起回想對話中的可疑地方，以及下次遇到時可以怎麼做。</p><div className="result-tags"><span>{scenario.title}</span>{interfaceName && <span>練習介面：{interfaceName}</span>}<span>三輪對話已完成</span></div></div><div className="shield-result complete"><div className="shield-core"><span>記住</span><strong>165</strong><span>反詐諮詢專線</span></div><i/><i/><i/></div></header>
      {result.turns?.length ? <section className="conversation-transcript"><p className="eyebrow">本次完整對話</p>{result.turns.map((turn, index) => <article className={turn.speaker === "user" ? "transcript-user" : ""} key={`${turn.speaker}-${index}`}><small>{turn.speaker === "user" ? "你的回答" : "來話方"}</small><p>{turn.text}</p></article>)}</section> : null}
      <section className="report-ai-analysis"><div className="report-ai-heading"><div><p className="eyebrow">一起記住這些線索</p><h2>對話裡的警訊</h2></div><span>依公開防詐資料整理</span></div><div className="report-ai-list">{warnings.map((warning, index) => <div key={warning}><b>{index + 1}. {warning}</b></div>)}</div><h2>遇到時可以這樣做</h2><ol>{safeActions.map((action) => <li key={action}>{action}</li>)}</ol>{sourceName && sourceUrl && <small className="report-ai-disclaimer">資料來源：<a href={sourceUrl} target="_blank" rel="noreferrer">{sourceName}</a> · 整理日期：{result.updatedAt ?? scenario?.updatedAt}</small>}</section>
    </> : <section className="no-score-card"><h2>還沒有練習紀錄</h2><p>選一種詐騙情況，先看介紹，再完成三輪對話練習。</p><Link className="button button-primary" href="/learn">認識詐騙</Link></section>}
    {!!result?.catRewards?.length && <section className="cat-unlock-banner"><div><p className="eyebrow">守護貓獎勵</p><h2>新的夥伴能力已解鎖</h2><p>{result.catRewards.map((id) => catRewards.find((reward) => reward.id === id)?.name).filter(Boolean).join("、")}</p></div><Link className="button button-primary" href="/guardian-cat">查看守護貓</Link></section>}
    <div className="actions result-actions"><Link className="button button-primary" href="/practice">再練習一個情境</Link><Link className="button button-secondary" href="/history">查看練習紀錄</Link></div>
  </div></AppShell>;
}
