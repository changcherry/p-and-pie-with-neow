import Link from "next/link";
import type { ReactNode } from "react";

export function TrainingCompletion({ title, feedback, warnings, safeActions, sourceName, sourceUrl, sourceDetail }: {
  title: string;
  feedback: string;
  warnings: string[];
  safeActions: string[];
  sourceName: string;
  sourceUrl: string;
  sourceDetail: ReactNode;
}) {
  return (
    <section className="dynamic-analysis scam-reveal" aria-live="polite">
      <p className="eyebrow">練習完成</p>
      <h2>這次是「{title}」的詐騙情境。</h2>
      <p>{feedback}</p>
      <div><h3>這次遇到的警訊</h3><ul>{warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></div>
      <div><h3>遇到時可以這樣做</h3><ol>{safeActions.map((action) => <li key={action}>{action}</li>)}</ol></div>
      <small>資料來源：<a href={sourceUrl} target="_blank" rel="noreferrer">{sourceName}</a> · {sourceDetail}</small>
    </section>
  );
}

export function TrainingReportLink() {
  return <div className="decision"><Link className="button button-primary" href="/report">查看這次練習紀錄</Link></div>;
}
