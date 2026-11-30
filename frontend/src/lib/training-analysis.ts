import type { SkillScores } from "./training-score";

export type TrainingTurn = { speaker: "caller" | "user"; text: string };

export type TrainingAnalysis = {
  scenarioRiskLevel: "high" | "medium" | "low" | "insufficient_information";
  answerRiskLevel: "high" | "medium" | "low" | "insufficient_information";
  scenarioSignals: { name: string; evidence: string }[];
  answerSignals: { name: string; evidence: string }[];
  summary: string;
  responseFeedback: string;
  suggestedActions: string[];
  uncertainty: string;
  dimensionScores: SkillScores;
  totalScore: number;
};

export async function postTraining<T>(endpoint: "training-session" | "risk-assessment", body: object): Promise<T> {
  const response = await fetch(`/api/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "暫時無法完成這次練習。");
  return payload;
}
