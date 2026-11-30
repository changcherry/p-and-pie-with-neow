import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { practiceInterfaces, scenarios } from "@/lib/demo-data";

function InterfacePreview({ mode }: { mode: string }) {
  if (mode === "chat") return <div className="interface-preview chat-preview"><div className="preview-topbar"><i/><span>阿姨的小幫手</span><small>模擬</small></div><div className="preview-message incoming">阿姨，我換新手機了，先加這個帳號。</div><div className="preview-message outgoing">我先打原本的電話確認。</div></div>;
  if (mode === "investment") return <div className="interface-preview investment-preview"><div className="preview-topbar"><i/><span>安心理財｜模擬版</span><small>模擬</small></div><div className="preview-market"><small>今日行情</small><strong>＋ 8.6%</strong><span>虛構資料・不連接帳戶</span></div><div className="preview-notice">顧問訊息：這檔標的保證獲利，名額有限</div></div>;
  return <div className="interface-preview sms-preview"><div className="preview-topbar"><i/><span>訊息收件匣</span><small>模擬</small></div><div className="preview-sms-row"><b>帳務通知</b><small>現在</small><p>您的帳戶需要確認，請點連結立即處理。</p></div><div className="preview-sms-row"><b>物流通知</b><small>昨天</small><p>包裹配送資訊已更新。</p></div></div>;
}

export default function Page() {
  return <AppShell current="情境練習"><div className="inner interface-picker-page">
    <header className="page-title compact"><p className="eyebrow">第一步</p><h1>你想在哪種畫面練習？</h1><p>先選平常會看到的介面，再挑一種詐騙情境。以下都是依公開案例製作的虛構練習，不會連接真實帳號或服務。</p></header>
    <section className="interface-picker-grid" aria-label="選擇練習介面">{practiceInterfaces.map((mode, index) => <article className={`interface-card interface-card-${mode.id}`} key={mode.id}><InterfacePreview mode={mode.id}/><div className="interface-card-copy"><span className="interface-step">介面 0{index + 1}</span><h2>{mode.title}</h2><p>{mode.description}</p><small>{scenarios.filter((scenario) => scenario.interfaces.includes(mode.id)).length} 種相關情境 · {mode.preview}</small><Link className="button button-primary" href={`/scenarios?mode=${mode.id}`}>選這種方式 <span aria-hidden="true">→</span></Link></div></article>)}</section>
    <p className="interface-privacy-note">所有名字、訊息、行情和畫面都是示意，不是真實通知、投資建議或官方服務。</p>
  </div></AppShell>;
}
