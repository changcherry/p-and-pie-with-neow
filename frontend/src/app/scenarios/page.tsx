import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { scenarios } from "@/lib/demo-data";

export default function Page() {
  return <AppShell current="情境練習"><div className="inner game-hub">
    <header className="mission-header"><div><p className="eyebrow">生活防詐練習</p><h1>選一種情況來練習</h1><p>每次會遇到一段新的三輪對話。結束後，一起看看哪裡可疑、可以怎麼做。</p></div></header>
    <section className="mission-grid scam-practice-grid" aria-label="選擇練習情境">{scenarios.map((scenario, index) => <article className={`mission-card mission-${index + 1}`} key={scenario.slug}><div className="mission-visual"><span className="mission-number">{String(index + 1).padStart(2, "0")}</span><span className={`symbol ${scenario.tone}`}>{scenario.symbol}</span><em>約 5 分鐘</em></div><div className="mission-content"><small>常見情況</small><h2>{scenario.title}</h2><p>{scenario.description}</p><Link className="button button-primary" href={`/learn?scenario=${scenario.slug}`}>先認識這種詐騙 <span aria-hidden="true">→</span></Link></div></article>)}</section>
  </div></AppShell>;
}
