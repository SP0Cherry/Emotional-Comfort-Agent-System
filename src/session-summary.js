import { EMOTION_LABELS } from "./emotion-engine.js";

const RISK_LEVELS = ["none", "watch", "urgent"];

function round(value, digits = 3) {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale;
}

function average(states, select) {
  if (states.length === 0) return 0;
  return (
    states.reduce((sum, state) => sum + (Number(select(state)) || 0), 0) /
    states.length
  );
}

function maxRisk(states) {
  let level = "none";
  for (const state of states) {
    const candidate = state.risk?.level ?? "none";
    if (RISK_LEVELS.indexOf(candidate) > RISK_LEVELS.indexOf(level)) {
      level = candidate;
    }
  }
  return level;
}

function dominantEmotion(states) {
  const counts = Object.fromEntries(EMOTION_LABELS.map((label) => [label, 0]));
  const confidenceTotals = Object.fromEntries(
    EMOTION_LABELS.map((label) => [label, 0]),
  );
  const lastSeen = Object.fromEntries(EMOTION_LABELS.map((label) => [label, -1]));

  for (let index = 0; index < states.length; index += 1) {
    const label = states[index].dominant_emotion?.label;
    if (!EMOTION_LABELS.includes(label)) continue;
    counts[label] += 1;
    confidenceTotals[label] +=
      Number(states[index].dominant_emotion?.confidence) || 0;
    lastSeen[label] = index;
  }

  const label = [...EMOTION_LABELS].sort((left, right) => {
    return (
      counts[right] - counts[left] ||
      confidenceTotals[right] - confidenceTotals[left] ||
      lastSeen[right] - lastSeen[left]
    );
  })[0];

  return {
    label,
    support: counts[label],
    share: states.length ? round(counts[label] / states.length) : 0,
    average_confidence: counts[label]
      ? round(confidenceTotals[label] / counts[label])
      : 0,
  };
}

export function summarizeSession(session, { maxTurns = 5 } = {}) {
  const states = Array.isArray(session?.states)
    ? session.states.slice(-maxTurns)
    : [];
  const latest = states.at(-1);

  if (!latest) {
    return {
      schema_version: "1.0",
      session_id: session?.id ?? null,
      window_turns: 0,
      main_emotion: {
        label: "neutral",
        support: 0,
        share: 0,
        average_confidence: 0,
      },
      average_dimensions: {
        valence: 0,
        arousal: 0,
        intensity: 0,
      },
      trend: "insufficient_data",
      low_valence_duration_s: 0,
      negative_turns: 0,
      risk_events: 0,
      highest_risk: "none",
      clarification_turns: 0,
      tentative_turns: 0,
      first_turn_id: null,
      last_turn_id: null,
      updated_at: null,
    };
  }

  return {
    schema_version: "1.0",
    session_id: session.id,
    window_turns: states.length,
    main_emotion: dominantEmotion(states),
    average_dimensions: {
      valence: round(average(states, (state) => state.dimensions?.valence)),
      arousal: round(average(states, (state) => state.dimensions?.arousal)),
      intensity: round(average(states, (state) => state.dimensions?.intensity)),
    },
    trend: latest.temporal?.trend ?? "insufficient_data",
    low_valence_duration_s: latest.temporal?.low_valence_duration_s ?? 0,
    negative_turns: states.filter(
      (state) => Number(state.dimensions?.valence) < -0.18,
    ).length,
    risk_events: states.filter((state) => state.risk?.level !== "none").length,
    highest_risk: maxRisk(states),
    clarification_turns: states.filter(
      (state) => state.decision_mode === "clarify",
    ).length,
    tentative_turns: states.filter(
      (state) => state.decision_mode === "tentative",
    ).length,
    first_turn_id: states[0].turn_id ?? null,
    last_turn_id: latest.turn_id ?? null,
    updated_at: latest.timestamp ?? null,
  };
}
