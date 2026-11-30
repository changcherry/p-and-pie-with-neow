"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { catRewards } from "@/lib/cat-progress";
import { scenarios } from "@/lib/demo-data";
import { skillDimensions } from "@/lib/training-score";
import type { TrainingAnalysis } from "@/lib/training-analysis";

type Result = { title: string; scenarioSlug?: string; scamWarnings?: string[]; safeActions?: string[]; sourceName?: string; sourceUrl?: string; updatedAt?: string; dashboardSource?: string; simulationFeedback?: string; sourceCaseId?: string; sourceCaseDate?: string; catRewards?: string[]; turns?: { speaker: string; text: string }[]; analysis?: TrainingAnalysis };
const riskLabels = { high: "高", medium: "中", low: "低", insufficient_information: "資訊不足" };

const subscribe = () => () => {};
const readStoredResult = () => {
  try { return localStorage.getItem("goodshield-result"); } catch { return null; }
};
const emptyResult = () => null;

function readResult(raw: string | null): Result | null {
  try {
    if (!raw) return null;
    const result = JSON.parse(raw) as Result;
    if (!result.analysis && !result.simulationFeedback) {
      const stored = JSON.parse(localStorage.getItem("goodshield-ai-analysis") || "null");
      if (stored?.status === "complete") result.analysis = stored.analysis;
    }
    return result;
  } catch { return null; }
}

export default function Page() {
  const result = readResult(useSyncExternalStore(subscribe, readStoredResult, emptyResult));
  const scenario = scenarios.find((item) => item.slug === result?.scenarioSlug) ?? scenarios.find((item) => item.title === result?.title);
  const warnings = result?.scamWarnings ?? scenario?.warnings ?? [];
  const safeActions = result?.safeActions ?? scenario?.safeActions ?? [];
  const sourceName = result?.sourceName ?? scenario?.sourceName;
  const sourceUrl = result?.sourceUrl ?? scenario?.sourceUrl;
  const analysis = result?.analysis;

  return <AppShell current="練習報告"><div className="inner game-result">
    {result && scenario ? <>
      <header className="result-hero"><div><p className="eyebrow">本次練習回顧</p><h1>這次是「{result.title}」的詐騙情境。</h1><p>{result.simulationFeedback ?? "我們一起回想對話中的可疑地方，以及下次遇到時可以怎麼做。"}</p><div className="result-tags"><span>{result.title}</span><span>{result.simulationFeedback ? "App 模擬已完成" : "三輪對話已完成"}</span></div></div><div className="shield-result complete"><div className="shield-core"><span>記住</span><strong>165</strong><span>反詐諮詢專線</span></div><i/><i/><i/></div></header>
      {analysis && <section className="report-ai-analysis">
        <div className="report-ai-heading"><h2>本次 AI 分析</h2><span>{analysis.totalScore}／100</span></div>
        <p>情境風險 {riskLabels[analysis.scenarioRiskLevel]} · 回應風險 {riskLabels[analysis.answerRiskLevel]}</p>
        <p>{analysis.summary}</p>
        {!result.simulationFeedback && <p>{analysis.responseFeedback}</p>}
        <h3>六項能力評分</h3>
        <div className="report-ai-list">{skillDimensions.map(({ key, label }) => <div key={key}><b>{label}　{analysis.dimensionScores[key]}／100</b></div>)}</div>
        <h3>這次練習中的證據</h3>
        <ul>{[...analysis.scenarioSignals, ...analysis.answerSignals].map((signal, index) => <li key={index}><strong>{signal.name}</strong>　{signal.evidence}</li>)}</ul>
        {analysis.suggestedActions.length > 0 && <><h3>下次可以怎麼做</h3><ol>{analysis.suggestedActions.map((action, index) => <li key={index}>{action}</li>)}</ol></>}
        {analysis.uncertainty && <p>{analysis.uncertainty}</p>}
      </section>}
      {result.turns?.length ? <section className="conversation-transcript"><p className="eyebrow">本次完整對話</p>{result.turns.map((turn, index) => <article className={turn.speaker === "user" ? "transcript-user" : ""} key={`${turn.speaker}-${index}`}><small>{turn.speaker === "user" ? "你的回答" : result.simulationFeedback ? "對方訊息" : "來話方"}</small><p>{turn.text}</p></article>)}</section> : null}
      <section className="report-ai-analysis"><div className="report-ai-heading"><div><p className="eyebrow">一起記住這些線索</p><h2>{result.simulationFeedback ? "操作中遇到的警訊" : "對話裡的警訊"}</h2></div><span>依公開防詐資料整理</span></div><div className="report-ai-list">{warnings.map((warning, index) => <div key={warning}><b>{index + 1}. {warning}</b></div>)}</div><h2>遇到時可以這樣做</h2><ol>{safeActions.map((action) => <li key={action}>{action}</li>)}</ol>{sourceName && sourceUrl && <small className="report-ai-disclaimer">資料來源：<a href={sourceUrl} target="_blank" rel="noreferrer">{sourceName}</a> · {result.sourceCaseId ? <>案例日期 {result.sourceCaseDate} · 編號 {result.sourceCaseId}</> : result.dashboardSource ? <a href={result.dashboardSource} target="_blank" rel="noreferrer">165 打詐儀錶板原始出處</a> : <>整理日期：{result.updatedAt ?? scenario.updatedAt}</>}</small>}</section>
    </> : <section className="no-score-card"><h2>還沒有練習紀錄</h2><p>選一種詐騙情況，先看介紹，再完成三輪對話練習。</p><Link className="button button-primary" href="/learn">認識詐騙</Link></section>}
    {!!result?.catRewards?.length && <section className="cat-unlock-banner"><div><p className="eyebrow">守護貓獎勵</p><h2>新的夥伴能力已解鎖</h2><p>{result.catRewards.map((id) => catRewards.find((reward) => reward.id === id)?.name).filter(Boolean).join("、")}</p></div><Link className="button button-primary" href="/guardian-cat">查看守護貓</Link></section>}
    <div className="actions result-actions"><Link className="button button-primary" href="/scenarios">再練習一個情境</Link><Link className="button button-secondary" href="/history">查看練習紀錄</Link></div>
  </div></AppShell>;
}
