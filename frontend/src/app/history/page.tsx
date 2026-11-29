"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { readTrainingHistory, selectTrainingHistoryRecord } from "@/lib/training-history";

export default function Page() {
  const [records] = useState(() => readTrainingHistory());
  const latest = records[0];

  return <AppShell current="練習紀錄"><div className="inner"><header className="page-title compact"><p className="eyebrow">生活防詐練習</p><h1>每次練習，都看得見進步</h1><p>紀錄只保存在目前的瀏覽器，不會上傳或分享完整對話。</p></header>
    <section className="history-summary"><div><small>最近練習</small><strong>{latest?.title ?? "尚無紀錄"}</strong></div><div><small>完成次數</small><strong>{records.length} 次</strong></div><div><small>遇過的情境</small><strong>{new Set(records.map((record) => record.title)).size} 種</strong></div></section>
    {records.length ? <section className="history-list" aria-label="練習紀錄">{records.map((record) => <article key={record.id}><div><strong>{record.title}</strong><span>{new Intl.DateTimeFormat("zh-TW", { dateStyle: "medium", timeStyle: "short" }).format(new Date(record.completedAt))}</span></div><span>完成三輪對話</span><Link href="/report" onClick={() => selectTrainingHistoryRecord(record)}>查看這次回顧</Link></article>)}</section> : <section className="no-score-card"><h2>還沒有練習紀錄</h2><p>選一種常見情況，先閱讀介紹，再練習怎麼應對。</p><Link className="button button-primary" href="/learn">認識詐騙</Link></section>}
  </div></AppShell>;
}
