import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ShieldIcon } from "@/components/icons";
import { scenarios } from "@/lib/demo-data";

export default function Home() {
  return <AppShell current="首頁">
    <section className="hero" data-enter>
      <div className="hero-copy">
        <div className="hero-kicker"><span>可信資料整理</span><span>6 種常見情況</span></div>
        <h1>先認識詐騙，<br/>再練習怎麼應對</h1>
        <p className="lead">用生活中常見的話術練習：先停下來、自己查證，也可以找信任的人一起確認。</p>
        <div className="actions"><Link className="button button-primary" href="/learn">認識詐騙 <span aria-hidden="true">→</span></Link><Link className="button button-secondary" href="/scenarios">開始情境練習</Link></div>
        <p className="fact"><ShieldIcon/> 練習情境依警政署 165 等公開防詐資訊整理。</p>
      </div>
      <div className="hero-stage" aria-label="假親友借錢實境訓練預覽" role="img" data-visual>
        <div className="stage-orbit orbit-one"/><div className="stage-orbit orbit-two"/>
        <div className="product-window">
          <div className="window-bar"><span className="window-brand"><i><ShieldIcon/></i>善盾 AI</span><span className="window-status"><b/>安全練習中</span></div>
          <div className="window-context"><span>假親友借錢</span><strong>第 2 階段：面對緊急借款</strong><em>02 / 04</em></div>
          <div className="conversation-preview">
            <div className="speaker-row"><span className="speaker danger-speaker">陌</span><div className="message-block"><small>陌生聯絡人</small><p>我換手機了，現在真的很急。你先幫我匯款，晚點再解釋。</p></div></div>
            <div className="risk-signal"><span>對方正在催你</span><i>先停一下</i></div>
            <div className="speaker-row self"><span className="speaker safe-speaker">我</span><div className="message-block"><small>你的回答</small><p>我先打你原本的電話確認，不會現在匯款。</p></div></div>
          </div>
          <div className="window-feedback"><span className="feedback-icon"><ShieldIcon/></span><div><strong>你做了正確查證</strong><small>沒有跟著對方的急迫節奏行動</small></div><span className="feedback-score">+26</span></div>
        </div>
        <div className="stage-note"><span>本次能力</span><strong>查證能力提升</strong><i>↑ 8</i></div>
      </div>
    </section>
    <section className="scenario-section section" id="scenarios">
      <div className="section-head"><div><p className="eyebrow">六種常見情況</p><h2>不同話術，同一個安全原則</h2></div><p>遇到催促、恐嚇或誘惑時，先停止操作，再查證與求助。</p></div>
      <div className="cards scenario-cards">{scenarios.map((scenario,index)=><Link className="card scenario-card" href={`/learn?scenario=${scenario.slug}`} key={scenario.slug}><div className="card-top" data-visual><span className="scenario-index">0{index+1}</span><span className={`symbol ${scenario.tone}`}>{scenario.symbol}</span></div><small>常見情況</small><h3>{scenario.title}</h3><p>{scenario.description}</p><span className="card-action">先認識，再練習 <b aria-hidden="true">→</b></span></Link>)}</div>
    </section>
    <section className="method-section section">
      <div className="method-copy"><p className="eyebrow">練習留下記錄</p><h2>看清對話裡的警訊</h2><p>每次練習結束，都會說明這是哪一種詐騙、對話出現了哪些警訊，以及可以採取哪些安全做法。</p><Link className="button button-secondary" href="/report">查看練習報告</Link></div>
      <div className="ability-panel practice-principles" data-visual><p className="eyebrow">記住三個做法</p><ol><li><strong>先停下來</strong><span>不要急著匯款或點連結。</span></li><li><strong>自己查證</strong><span>用原本存的電話或官方客服確認。</span></li><li><strong>找人幫忙</strong><span>和家人、銀行或 165 一起確認。</span></li></ol><div className="ability-note"><ShieldIcon/><span><strong>遇到可疑情況，撥 165 詢問</strong><small>停止操作，先保護好自己。</small></span></div></div>
    </section>
  </AppShell>;
}
