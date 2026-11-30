"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { ShieldIcon } from "@/components/icons";
import { TrainingAnalysisProgress } from "@/components/training-analysis-progress";
import { TrainingCompletion, TrainingReportLink } from "@/components/training-completion";
import { completeScenario } from "@/lib/cat-progress";
import type { Scenario } from "@/lib/demo-data";
import { dashboardSource, type SimulationExercise } from "@/lib/simulation-cases";
import { postTraining, type TrainingAnalysis, type TrainingTurn } from "@/lib/training-analysis";
import { appendTrainingHistory } from "@/lib/training-history";
import { speakText, stopSpeech } from "@/lib/tts";
import styles from "./scam-simulation.module.css";

export function ScamSimulation({ scenario, exercise }: {
  scenario: Scenario;
  exercise: SimulationExercise;
}) {
  const [opened, setOpened] = useState(false);
  const [analysis, setAnalysis] = useState<TrainingAnalysis | null>(null);
  const [turns, setTurns] = useState<TrainingTurn[]>([]);
  const [generatedChoices, setGeneratedChoices] = useState<string[]>([]);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState<(() => void) | null>(null);
  const [accountTab, setAccountTab] = useState<"assets" | "funds">("assets");
  const [showInbox, setShowInbox] = useState(false);
  const [activeReading, setActiveReading] = useState<string | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const investment = exercise.interfaceId === "investment";
  const email = exercise.interfaceId === "email";
  const messageType = email ? "郵件" : "簡訊";
  const showPortfolio = investment && !opened && !analysis;
  const round = turns.filter((turn) => turn.speaker === "user").length;
  const analyzing = pending && round === 3;
  const stage = analysis ? 3 : opened || round > 0 ? 2 : 1;
  const exitUrl = `/scenarios?interface=${exercise.interfaceId}`;
  const sourceCase = exercise.caseId ? exercise : undefined;
  const title = sourceCase?.caseTitle ?? scenario.title;
  const steps = investment
    ? ["查看帳戶資產", "申請出金並選擇做法", "回顧警訊與做法"]
    : [`閱讀情境和${messageType}`, "選擇你的回應", "回顧警訊與做法"];

  const opening = investment ? exercise.prompt : exercise.preview;

  useEffect(() => stopSpeech, []);

  function readingButton(id: string, text: string, label: string) {
    const reading = activeReading === id;
    return (
      <button className={styles.readButton} type="button"
        aria-label={`${reading ? "停止朗讀" : "朗讀"}${label}`} onClick={() => {
          if (reading) {
            stopSpeech();
            setActiveReading(null);
            return;
          }
          setActiveReading(id);
          void speakText(text, () => setActiveReading(null));
        }}>
        {reading ? "停止" : "朗讀"}
      </button>
    );
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void runStep(async () => {
      const { session } = await postTraining<{ session: { choices: string[] } }>("training-session", {
        action: "start", scenarioSlug: scenario.slug, simulation: true, caseId: sourceCase?.caseId,
      });
      setGeneratedChoices(session.choices);
      if (!investment) void speakText(exercise.preview);
    });
  // The component is remounted when the exercise changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const panel = screen.current;
    if (!panel) return;
    panel.scrollTop = !analysis && !analyzing && round > 0 ? panel.scrollHeight : 0;
  }, [analysis, analyzing, round, pending, opened, accountTab, showInbox]);

  async function evaluate(transcript: TrainingTurn[], choice: string) {
    await runStep(async () => {
      const { analysis: result } = await postTraining<{ analysis: TrainingAnalysis }>("risk-assessment", {
        scenarioTitle: title, selectedChoice: choice, turns: transcript,
      });
      const rewards = completeScenario(scenario.slug).map((reward) => reward.id);
      const report = {
        title,
        scenarioSlug: scenario.slug,
        scamWarnings: [exercise.warning],
        safeActions: sourceCase?.safeActions ?? scenario.safeActions,
        sourceName: exercise.sourceName,
        sourceUrl: exercise.sourceUrl,
        dashboardSource,
        sourceCaseId: sourceCase?.caseId,
        sourceCaseDate: sourceCase?.caseDate,
        simulationFeedback: result.responseFeedback,
        analysis: result,
        turns: transcript,
        catRewards: rewards,
      };
      localStorage.setItem("goodshield-result", JSON.stringify(report));
      localStorage.setItem("goodshield-ai-analysis", JSON.stringify({ status: "complete", analysis: result }));
      appendTrainingHistory({ title, score: result.totalScore, scores: result.dimensionScores, result: report, analysis: result });
      setAnalysis(result);
    });
  }

  async function runStep(step: () => Promise<void>) {
    setPending(true);
    setError("");
    setRetry(null);
    try {
      await step();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "暫時無法完成這次練習。");
      setRetry(() => () => void runStep(step));
    } finally {
      setPending(false);
    }
  }

  function choose(choice: string, opensLink = false) {
    stopSpeech();
    setActiveReading(null);
    const choices = opensLink && !generatedChoices.includes(choice)
      ? [choice, ...generatedChoices.slice(0, 3)]
      : generatedChoices;
    const transcript: TrainingTurn[] = [
      ...(turns.length ? turns : [{ speaker: "caller" as const, text: opening }]),
      { speaker: "user", text: choice },
    ];
    void runStep(async () => {
      const { reply, choices: nextChoices } = await postTraining<{ reply: string; choices: string[] }>("training-session", {
        action: "reply", scenarioSlug: scenario.slug, simulation: true, caseId: sourceCase?.caseId,
        conversationType: "scam", opening, choices,
        selectedChoice: choice, turns: transcript, round: round + 1,
      });
      if (opensLink) setOpened(true);
      const replyText = opensLink ? `${exercise.prompt} ${reply}`.slice(0, 400) : reply;
      const next: TrainingTurn[] = [
        ...transcript, { speaker: "caller", text: replyText },
      ];
      setTurns(next);
      setGeneratedChoices(nextChoices);
      void speakText(replyText);
      if (round === 2) await evaluate(next, choice);
    });
  }

  return (
    <AppShell current="情境練習">
      <div className="inner game-training">
          <header className="training-mission-bar">
            <div><span>練習情境</span><strong>{title}</strong></div>
            <div className="calm-meter"><span>練習進度</span><i><b style={{ width: `${analysis ? 100 : 25 + round * 22}%` }} /></i><strong>{analysis ? "完成" : `${round}／3`}</strong></div>
            <Link className="button button-secondary" href={exitUrl}>離開練習</Link>
          </header>
        <div className="training-game-layout">
            <aside className="mission-side">
              <div className="shield-status"><span><ShieldIcon /></span><div><small>本次進度</small><strong>{analysis ? "練習完成" : steps[stage - 1]}</strong></div></div>
              <ol>{steps.map((label, index) => {
                const complete = stage === 3 || index + 1 < stage;
                return <li key={label} className={complete ? "done" : undefined}><span>{complete ? "✓" : index + 1}</span>{label}</li>;
              })}</ol>
              <p className="training-mode-note">這是依公開防詐資訊編寫的虛構練習，所有操作都在模擬畫面內。</p>
            </aside>
        <section className="chat game-chat" aria-label={exercise.appName}>
          <div className={`${styles.investmentPhone} ${investment ? "" : styles.smsPhone}`}>
          <div className={styles.statusBar} aria-hidden="true"><span>{investment ? "9:41" : "20:41"}</span><span>▮▮▮　▰</span></div>
          {investment ? (
          <div className={styles.appBar}>
            {opened && round === 0 && !pending && !error && (
              <button type="button" onClick={() => setOpened(false)} aria-label="返回資金管理">‹</button>
            )}
            <span>投資帳戶</span>
            <small>模擬 App</small>
          </div>
          ) : (
            <header className={styles.smsHeader}>
              {!showInbox && round === 0 && !pending && !error && (
                <button type="button" onClick={() => opened ? setOpened(false) : setShowInbox(true)}>
                  ‹ {opened ? `返回${messageType}` : "收件匣"}
                </button>
              )}
              <strong>{showInbox ? `${messageType}收件匣` : opened && !analysis ? "連結預覽" : email ? "電子郵件" : "陌生寄件者"}</strong>
              <small>防詐模擬</small>
            </header>
          )}
          <div ref={screen} className={`${styles.screen} ${analyzing ? styles.analysisScreen : ""}`} aria-live="polite">
            {analysis ? <TrainingCompletion title={title} feedback={analysis.responseFeedback}
              warnings={[exercise.warning]} safeActions={sourceCase?.safeActions ?? scenario.safeActions}
              sourceName={exercise.sourceName} sourceUrl={exercise.sourceUrl}
              sourceDetail={sourceCase ? `案例日期 ${sourceCase.caseDate} · 編號 ${sourceCase.caseId}` :
                <a href={dashboardSource} target="_blank" rel="noreferrer">165 打詐儀錶板原始出處</a>} />
              : analyzing ? <TrainingAnalysisProgress /> : <>
            {showPortfolio ? (
              <>
                <p>{exercise.context}</p>
                <div className={styles.accountTabs} aria-label="投資帳務">
                  <button type="button" aria-pressed={accountTab === "assets"} onClick={() => setAccountTab("assets")}>庫存總覽</button>
                  <button type="button" aria-pressed={accountTab === "funds"} onClick={() => setAccountTab("funds")}>資金管理</button>
                </div>
                {accountTab === "assets" ? (
                  <>
                    <div className={styles.balance}>
                      <span>帳戶總資產</span>
                      <strong>NT$58,000</strong>
                      <span className={styles.gain}>未實現損益　+NT$8,000（+16.0%）</span>
                    </div>
                    <h2>證券庫存</h2>
                    <div className={styles.holdings}>
                      <div><strong>晨峰科技</strong><small>模擬持股 · 200 股</small></div>
                      <div><strong>NT$34,000</strong><small>+NT$5,000</small></div>
                      <div><strong>遠川電能</strong><small>模擬持股 · 100 股</small></div>
                      <div><strong>NT$21,000</strong><small>+NT$3,000</small></div>
                    </div>
                    <button className="button button-primary" type="button" onClick={() => setAccountTab("funds")}>查看出金</button>
                  </>
                ) : (
                  <>
                    <h2>資金管理</h2>
                    <dl className={styles.assetDetails}>
                      <div><dt>證券庫存市值</dt><dd>NT$55,000</dd></div>
                      <div><dt>現金餘額</dt><dd>NT$3,000</dd></div>
                      <div><dt>可申請出金</dt><dd>NT$3,000</dd></div>
                    </dl>
                    <button className="button button-primary" type="button" onClick={() => {
                      setOpened(true);
                      void speakText(exercise.prompt);
                    }}>{exercise.openLabel}</button>
                  </>
                )}
              </>
            ) : !investment && !opened && !analysis ? (
              showInbox ? (
                <button className={styles.inboxRow} type="button" onClick={() => setShowInbox(false)}>
                  <span><strong>{email ? title : "陌生寄件者"}</strong><small>{exercise.preview}</small></span>
                  <span aria-hidden="true">›</span>
                </button>
              ) : (
                <div className={styles.smsThread}>
                  <p className={styles.smsContext}>{exercise.context}</p>
                  {!email && <p className={styles.smsTime}>今天 20:41</p>}
                  <div className={email ? styles.emailMessage : styles.smsBubble}>
                    {email && <>
                      <h2>{sourceCase?.emailSubject ?? title}</h2>
                      <p className={styles.emailSender}>寄件者：通知中心 &lt;notice@example.invalid&gt;</p>
                    </>}
                    <p>{exercise.preview}</p>
                    {round === 0 && <button type="button" disabled={pending || !!error} onClick={() => choose(exercise.openLabel, true)}>{exercise.openLabel}</button>}
                  </div>
                </div>
              )
            ) : (
              <>
                <h2>{exercise.promptTitle}</h2>
                <p className={styles.notice}>{exercise.prompt}</p>
              </>
            )}
            {!showPortfolio && !showInbox && (
              <>
                {turns.slice(1).map((turn, index) => turn.speaker === "user" ? (
                  <div className={styles.selectedResponse} key={index}>
                    <span className={styles.responseCheck} aria-hidden="true">✓</span>
                    <div><small>你選擇了</small><p>{turn.text}</p></div>
                  </div>
                ) : (
                  <div className={styles.notice} key={index}>
                    <small>對方回覆</small>
                    <p>{turn.text}</p>
                  </div>
                ))}
                {pending && <p role="status">{generatedChoices.length ? "對方正在回覆…" : "AI 正在準備第一輪選項…"}</p>}
                {error && <div role="alert"><p>{error}</p><button type="button" className="button button-secondary" onClick={retry ?? undefined}>重試</button></div>}
                {!pending && !error && generatedChoices.length > 0 && round < 3 && (
                  <section className={styles.smsChoices} aria-label="選擇你的回應">
                    <strong>第 {round + 1} 輪：你會怎麼回應？</strong>
                    {generatedChoices.map((choice, index) => (
                      <div className={styles.readable} key={index}>
                        <button type="button" className={`button button-secondary ${styles.choiceButton}`} onClick={() => choose(choice)}>
                          {String.fromCharCode(65 + index)}．{choice}
                        </button>
                        {readingButton(`choice-${round}-${index}`, choice, `選項 ${String.fromCharCode(65 + index)}`)}
                      </div>
                    ))}
                  </section>
                )}
              </>
            )}
            </>}
          </div>
          {analysis ? <TrainingReportLink /> : <div className={styles.homeIndicator} aria-hidden="true" />}
          </div>
        </section>
        </div>
      </div>
    </AppShell>
  );
}
