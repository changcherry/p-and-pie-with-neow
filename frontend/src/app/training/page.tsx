"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { AppShell } from "@/components/app-shell";
import { ShieldIcon } from "@/components/icons";
import { practiceInterfaces, scenarios, type PracticeInterface } from "@/lib/demo-data";
import { completeScenario } from "@/lib/cat-progress";
import { type SkillScores } from "@/lib/training-score";
import { appendTrainingHistory } from "@/lib/training-history";
import { speakText, stopSpeech as stopKokoroSpeech } from "@/lib/tts";

type Session = { scenarioSlug: string; title: string; conversationType: "scam"; opening: string; choices: string[] };
type Turn = { speaker: "caller" | "user"; text: string };
type Signal = { name: string; evidence: string };
type Analysis = {
  scenarioRiskLevel: "high" | "medium" | "low" | "insufficient_information";
  answerRiskLevel: "high" | "medium" | "low" | "insufficient_information";
  scenarioSignals: Signal[];
  answerSignals: Signal[];
  summary: string;
  responseFeedback: string;
  suggestedActions: string[];
  uncertainty: string;
  dimensionScores: SkillScores;
  totalScore: number;
};

type ErrorStage = "start" | "reply" | "analysis";

async function readPayload(response: Response) {
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "暫時無法完成這次練習。");
  return payload;
}

function Training() {
  const params = useSearchParams();
  const router = useRouter();
  const scenario = scenarios.find((item) => item.slug === params.get("scenario")) ?? scenarios[0];
  const requestedMode = params.get("mode");
  const mode: PracticeInterface = scenario.interfaces.includes(requestedMode as PracticeInterface) ? requestedMode as PracticeInterface : scenario.interfaces[0];
  const modeInfo = practiceInterfaces.find((item) => item.id === mode)!;
  const sessionKey = `${scenario.slug}-${mode}`;
  const started = useRef<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [selectedChoice, setSelectedChoice] = useState("");
  const [conversationTurns, setConversationTurns] = useState<Turn[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [phase, setPhase] = useState<"loading" | "choosing" | "replying" | "analyzing" | "complete" | "error">("loading");
  const [error, setError] = useState("");
  const [errorStage, setErrorStage] = useState<ErrorStage>("start");
  const [rewardIds, setRewardIds] = useState<string[]>([]);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speakingText, setSpeakingText] = useState("");
  const chatBodyRef = useRef<HTMLDivElement>(null);

useEffect(() => {
    const timer = window.setTimeout(() => {
      setSpeechSupported(true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      stopKokoroSpeech();
    };
  }, []);

  useEffect(() => {
    const chatBody = chatBodyRef.current;
    if (!chatBody) return;
    chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
  }, [conversationTurns, phase]);

  function stopSpeech() {
    stopKokoroSpeech();
    setSpeakingText("");
  }

  function toggleSpeech(text: string) {
    if (!speechSupported) return;

    if (speakingText === text) {
      stopSpeech();
      return;
    }

    stopSpeech();
    setSpeakingText(text);
    void speakText(text, () => {
      setSpeakingText("");
    });
  }

  async function startSession() {
    setPhase("loading");
    setError("");
    setSession(null);
    setSelectedChoice("");
    setConversationTurns([]);
    setAnalysis(null);
    localStorage.removeItem("goodshield-ai-analysis");
    try {
      const response = await fetch("/api/training-session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", scenarioSlug: scenario.slug, practiceInterface: mode }),
      });
      const payload = await readPayload(response);
      setSession(payload.session as Session);
      setConversationTurns([{ speaker: "caller", text: (payload.session as Session).opening }]);
      void speakText((payload.session as Session).opening);
      setSelectedChoice("");
      setAnalysis(null);
      setPhase("choosing");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "無法產生新情境。");
      setErrorStage("start");
      setPhase("error");
    }
  }

  useEffect(() => {
    if (started.current === sessionKey) return;
    started.current = sessionKey;
    void startSession();
  // Only start a session when entering a scenario; retries are user-triggered.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionKey]);

  async function evaluate(turns: Turn[], selected: string, earnedRewards: string[] = rewardIds) {
    if (!session) return;
    setPhase("analyzing");
    setError("");
    try {
      const response = await fetch("/api/risk-assessment", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenarioTitle: scenario.title, selectedChoice: selected, turns }),
      });
      const payload = await readPayload(response);
      const result = payload.analysis as Analysis;
      setAnalysis(result);
      setPhase("complete");
      const safe = result.answerRiskLevel === "low";
      const badge = result.totalScore >= 80 ? "善盾判斷佳" : result.totalScore >= 60 ? "持續練習" : "再次練習";
      localStorage.setItem("goodshield-ai-analysis", JSON.stringify({ status: "complete", analysis: result }));
      const resultPayload = {
        title: scenario.title,
        scenarioSlug: scenario.slug,
        practiceInterface: mode,
        scamWarnings: scenario.warnings,
        safeActions: scenario.safeActions,
        sourceName: scenario.sourceName,
        sourceUrl: scenario.sourceUrl,
        updatedAt: scenario.updatedAt,
        safe,
        decisionLabel: selected,
        feedback: result.responseFeedback,
        warnings: result.scenarioSignals.map((signal) => signal.name),
        marked: result.scenarioSignals.map((signal) => signal.name),
        calm: result.dimensionScores.calmJudgment,
        totalScore: result.totalScore,
        scores: result.dimensionScores,
        warningRecall: 0,
        badge,
        scenarioRiskLevel: result.scenarioRiskLevel,
        answerRiskLevel: result.answerRiskLevel,
        scenarioSignals: result.scenarioSignals,
        answerSignals: result.answerSignals,
        turns,
        catRewards: earnedRewards,
      };
      localStorage.setItem("goodshield-result", JSON.stringify(resultPayload));
      appendTrainingHistory({ title: scenario.title, score: result.totalScore, scores: result.dimensionScores, result: resultPayload, analysis: result as unknown as Record<string, unknown> });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "暫時無法整理回饋。";
      localStorage.setItem("goodshield-result", JSON.stringify({ title: scenario.title, scenarioSlug: scenario.slug, practiceInterface: mode, scamWarnings: scenario.warnings, safeActions: scenario.safeActions, sourceName: scenario.sourceName, sourceUrl: scenario.sourceUrl, updatedAt: scenario.updatedAt, turns, catRewards: earnedRewards }));
      localStorage.setItem("goodshield-ai-analysis", JSON.stringify({ status: "error", error: message }));
      setPhase("complete");
    }
  }

  async function chooseAnswer(choice: string) {
    if (!session) return;
    const lastTurn = conversationTurns.at(-1);
    const retryingSameAnswer = phase === "error" && errorStage === "reply" && lastTurn?.speaker === "user" && lastTurn.text === choice;
    const turnsBeforeAnswer = retryingSameAnswer ? conversationTurns.slice(0, -1) : conversationTurns;
    const round = turnsBeforeAnswer.filter((turn) => turn.speaker === "user").length + 1;
    const turnsWithAnswer: Turn[] = [...turnsBeforeAnswer, { speaker: "user", text: choice }];
    setSelectedChoice(choice);
    setConversationTurns(turnsWithAnswer);
    setPhase("replying");
    setError("");
    try {
      const response = await fetch("/api/training-session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reply", scenarioSlug: scenario.slug, practiceInterface: mode, conversationType: session.conversationType, opening: session.opening, choices: session.choices, selectedChoice: choice, turns: turnsWithAnswer, round }),
      });
      const payload = await readPayload(response);
      const reply = payload.reply as string;
      const completedTurns: Turn[] = [...turnsWithAnswer, { speaker: "caller", text: reply }];
      setConversationTurns(completedTurns);
      void speakText(reply);
      if (round >= 3) {
        const rewards = completeScenario(scenario.slug).map((reward) => reward.id);
        setRewardIds(rewards);
        await evaluate(completedTurns, choice, rewards);
      } else {
        setSession((current) => current ? { ...current, choices: payload.choices as string[] } : current);
        setSelectedChoice("");
        setPhase("choosing");
      }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "無法取得來話方的回覆。";
      setError(message);
      setErrorStage("reply");
      setPhase("error");
    }
  }

  const completedRounds = conversationTurns.filter((turn) => turn.speaker === "user").length;
  const phaseLabels = { loading: "準備練習情境", choosing: "閱讀來話並選擇回應", replying: "對方正在回覆", analyzing: "正在整理練習回饋", complete: "練習完成", error: "需要重新處理" };
  const progressPercent = phase === "complete" ? 100 : phase === "analyzing" ? 90 : phase === "loading" ? 10 : Math.min(80, 25 + completedRounds * 20);

  return <AppShell current="情境練習"><div className="inner game-training">
    <header className="training-mission-bar"><div><span>練習情境</span><strong>{scenario.title}</strong></div><div className="calm-meter"><span>練習進度</span><i><b style={{ width: `${progressPercent}%` }}/></i><strong>{phase === "complete" ? "完成" : "進行中"}</strong></div><button type="button" onClick={() => router.push("/practice")}>離開練習</button></header>

    <div className="training-game-layout"><aside className="mission-side"><div className="shield-status"><span><ShieldIcon/></span><div><small>本次進度</small><strong>{phaseLabels[phase]}</strong></div></div><ol>{["閱讀一段來話", "選擇你的回應", "完成三輪對話", "看看警訊與做法"].map((label, index) => { const complete = phase === "complete" || (phase === "analyzing" && index < 3) || (phase === "replying" && index < 2) || (phase === "choosing" && index === 0); return <li className={complete ? "done" : ""} key={label}><span>{complete ? "✓" : index + 1}</span>{label}</li>; })}</ol><p className="training-mode-note">這是依公開防詐資訊編寫的虛構練習，不會使用真實個資。</p></aside>

      <div className={`simulation-shell simulation-${mode}`}>
        {mode !== "chat" && <div className="simulation-chrome"><span className="simulation-app-dot"/><div><strong>{mode === "investment" ? "投資 APP" : "簡訊收件匣"}</strong><small>{modeInfo.preview}</small></div><span className="simulation-badge">虛構介面</span></div>}
        {mode === "investment" && <div className="investment-simulation-card"><div><small>帳面顯示 · 虛構資料</small><strong>＋ 8.6%</strong><span>模擬投資邀約，不是真實行情</span></div><b>顧問通知<br/>保證獲利？</b></div>}
        <section className="chat game-chat" aria-busy={phase === "analyzing"}>
          {mode === "chat" ? <div className="chat-head">
            <button className="chat-back" type="button" aria-label="返回情境選擇" onClick={() => router.push(`/scenarios?mode=${mode}`)}>‹</button>
            <div className="chat-contact"><strong>聊天對象</strong><span>{scenario.title} · 虛構練習聊天室</span></div>
            <div className="chat-tools" aria-hidden="true">
              <svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.4 15.4 4.2 4.2"/></svg>
              <svg viewBox="0 0 24 24"><path d="M7.2 3.8 10 7.6 8.2 9.7c1.1 2.3 2.9 4.1 5.2 5.2l2.1-1.8 3.8 2.8-.7 3.4c-.2.9-1.1 1.5-2 1.4C9.8 19.8 4.2 14.2 3.3 7.4c-.1-.9.5-1.8 1.4-2z"/></svg>
              <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
            </div>
          </div> : <div className="chat-head"><div><strong>{mode === "investment" ? "投資顧問訊息模擬" : "手機簡訊模擬"}</strong><span>主題：{scenario.title} · 不連接真實服務</span></div><span>{phase === "choosing" || phase === "replying" ? `第 ${Math.min(3, completedRounds + 1)} / 3 輪` : phaseLabels[phase]}</span></div>}
          <div className="chat-body" ref={chatBodyRef}>
          {phase === "loading" && <p>正在準備「{scenario.title}」的練習對話…</p>}
          {conversationTurns.map((turn, index) => <div className="conversation-turn" key={`${index}-${turn.speaker}`}><div className={`speaker-label ${turn.speaker === "user" ? "user-label" : ""}`}><span>{turn.speaker === "user" ? "我" : "來"}</span>{turn.speaker === "user" ? "你的回答" : index === 0 ? "來話方" : "來話方的回覆"}{turn.speaker === "caller" && speechSupported && <button className="speech-inline" type="button" onClick={() => toggleSpeech(turn.text)} aria-label={`${speakingText === turn.text ? "停止" : "朗讀"}這則來話`}>{speakingText === turn.text ? "停止" : "朗讀"}</button>}</div><div className={`bubble ${turn.speaker === "user" ? "user" : "attacker"}`}>{turn.text}</div></div>)}
          {phase === "replying" && <div className="conversation-turn typing-turn"><div className="speaker-label"><span>來</span>來話方正在輸入</div><div className="bubble attacker typing-bubble" role="status" aria-live="polite" aria-label="來話方正在輸入"><span aria-hidden="true"/><span aria-hidden="true"/><span aria-hidden="true"/></div></div>}
          {phase === "analyzing" && <section className="analysis-progress" role="status" aria-live="polite" aria-label="正在整理這次練習">
            <div className="analysis-progress-heading"><span className="analysis-cat" aria-hidden="true"><Image className="analysis-cat-frame" src="/brand/waiting-cat-1.png" alt="" width={72} height={72}/><Image className="analysis-cat-frame" src="/brand/waiting-cat-2.png" alt="" width={72} height={72}/><Image className="analysis-cat-frame" src="/brand/waiting-cat-3.png" alt="" width={72} height={72}/></span><div><strong>對話完成，正在整理練習回饋</strong><p>稍等一下，馬上會看到這種情況的警訊和應對方法。</p></div></div>
            <div className="analysis-progress-track" role="progressbar" aria-label="回饋整理進度" aria-valuetext="處理中"><span className="analysis-progress-fill"/><span className="analysis-fish" aria-hidden="true"><Image src="/brand/loading-fish.png" alt="" width={84} height={49}/></span></div>
            <ul><li>整理對話中出現的情況</li><li>對照資料中的主要警訊</li><li>準備安全處理方式</li></ul>
            <small>整理完成後會自動顯示結果，請先留在此頁面。</small>
          </section>}
          {phase === "complete" && <section className="dynamic-analysis scam-reveal" aria-live="polite"><p className="eyebrow">練習完成</p><h2>這次是「{scenario.title}」的詐騙情境。</h2><p>{analysis?.responseFeedback ?? "回想一下這三輪對話中的要求，先停下來查證，並找信任的人一起確認。"}</p><div><h3>對話中的警訊</h3><ul>{scenario.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></div><div><h3>遇到時可以這樣做</h3><ol>{scenario.safeActions.map((action) => <li key={action}>{action}</li>)}</ol></div><small>資料來源：<a href={scenario.sourceUrl} target="_blank" rel="noreferrer">{scenario.sourceName}</a> · 整理日期：{scenario.updatedAt}</small></section>}
        </div>
        {phase === "choosing" && session && <div className="generated-choice-list"><strong>第 {completedRounds + 1} 輪：你會怎麼回應？</strong>{session.choices.map((choice, index) => <div className="choice-row" key={`${index}-${choice}`}><button className="choice-select" type="button" onClick={() => { stopSpeech(); void chooseAnswer(choice); }}><span>{String.fromCharCode(65 + index)}</span>{choice}</button>{speechSupported && <button className="choice-speak" type="button" onClick={() => toggleSpeech(choice)} aria-label={`${speakingText === choice ? "停止" : "朗讀"}選項 ${String.fromCharCode(65 + index)}`}>{speakingText === choice ? "停止" : "朗讀"}</button>}</div>)}</div>}
        {(phase === "choosing" || phase === "replying" || phase === "analyzing") && <div className="chat-compose" aria-hidden="true"><span className="compose-add">＋</span><span className="compose-placeholder">{phase === "choosing" ? "請點選上方選項回覆" : phase === "replying" ? "對方正在輸入…" : "正在整理練習回饋…"}</span><span className="compose-emoji">☺</span><span className="compose-mic">♩</span></div>}
        {phase === "error" && <div className="decision"><p role="alert">{error}</p>{errorStage === "start" ? <button className="button button-primary" onClick={() => void startSession()}>重新準備情境</button> : errorStage === "reply" ? <button className="button button-primary" onClick={() => void chooseAnswer(selectedChoice)}>重試對話回覆</button> : <button className="button button-primary" onClick={() => void evaluate(conversationTurns, selectedChoice)}>重試整理回饋</button>}</div>}
        {phase === "complete" && <div className="decision"><button className="button button-primary" onClick={() => router.push("/report")}>查看這次練習紀錄</button></div>}
      </section>
      </div>
    </div>
  </div></AppShell>;
}

export default function Page() { return <Suspense><Training/></Suspense>; }
