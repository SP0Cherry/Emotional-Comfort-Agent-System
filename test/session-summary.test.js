import assert from "node:assert/strict";
import test from "node:test";

import { summarizeSession } from "../src/session-summary.js";

function makeState({
  turnId,
  label,
  confidence = 0.8,
  valence = 0,
  arousal = 0.4,
  intensity = 0.4,
  trend = "insufficient_data",
  decision = "confident",
  risk = "none",
}) {
  return {
    turn_id: turnId,
    timestamp: `2026-12-07T10:00:${String(turnId).padStart(2, "0")}.000Z`,
    dominant_emotion: { label, confidence },
    dimensions: { valence, arousal, intensity },
    temporal: {
      trend,
      low_valence_duration_s: valence < -0.18 ? turnId * 10 : 0,
    },
    decision_mode: decision,
    risk: { level: risk },
  };
}

test("returns an empty summary for a new session", () => {
  const summary = summarizeSession({ id: "sess-new", states: [] });

  assert.equal(summary.window_turns, 0);
  assert.equal(summary.main_emotion.label, "neutral");
  assert.equal(summary.trend, "insufficient_data");
  assert.equal(summary.highest_risk, "none");
});

test("uses the most frequent recent emotion as the main emotion", () => {
  const summary = summarizeSession({
    id: "sess-main",
    states: [
      makeState({ turnId: 1, label: "anxiety", confidence: 0.7 }),
      makeState({ turnId: 2, label: "sadness", confidence: 0.9 }),
      makeState({ turnId: 3, label: "anxiety", confidence: 0.9 }),
    ],
  });

  assert.equal(summary.main_emotion.label, "anxiety");
  assert.equal(summary.main_emotion.support, 2);
  assert.equal(summary.main_emotion.share, 0.667);
});

test("summarizes recent dimensions, risk, and clarification policy", () => {
  const summary = summarizeSession({
    id: "sess-risk",
    states: [
      makeState({
        turnId: 1,
        label: "anxiety",
        valence: -0.4,
        arousal: 0.7,
        intensity: 0.6,
        decision: "tentative",
        risk: "watch",
      }),
      makeState({
        turnId: 2,
        label: "sadness",
        valence: -0.6,
        arousal: 0.3,
        intensity: 0.8,
        trend: "worsening",
        decision: "clarify",
        risk: "urgent",
      }),
    ],
  });

  assert.equal(summary.average_dimensions.valence, -0.5);
  assert.equal(summary.average_dimensions.arousal, 0.5);
  assert.equal(summary.average_dimensions.intensity, 0.7);
  assert.equal(summary.negative_turns, 2);
  assert.equal(summary.risk_events, 2);
  assert.equal(summary.highest_risk, "urgent");
  assert.equal(summary.clarification_turns, 1);
  assert.equal(summary.tentative_turns, 1);
  assert.equal(summary.trend, "worsening");
});

test("keeps only the latest five turns in the summary window", () => {
  const states = Array.from({ length: 7 }, (_, index) =>
    makeState({
      turnId: index + 1,
      label: index < 2 ? "joy" : "anxiety",
    }),
  );
  const summary = summarizeSession({ id: "sess-window", states });

  assert.equal(summary.window_turns, 5);
  assert.equal(summary.first_turn_id, 3);
  assert.equal(summary.last_turn_id, 7);
  assert.equal(summary.main_emotion.label, "anxiety");
  assert.equal(summary.main_emotion.support, 5);
});

test("breaks an emotion tie using confidence and then recency", () => {
  const summary = summarizeSession({
    id: "sess-tie",
    states: [
      makeState({ turnId: 1, label: "joy", confidence: 0.8 }),
      makeState({ turnId: 2, label: "sadness", confidence: 0.8 }),
    ],
  });

  assert.equal(summary.main_emotion.label, "sadness");
  assert.equal(summary.main_emotion.support, 1);
});
