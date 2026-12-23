// Who wins is decided here, in plain code. No character, real AI included, can declare a win.
(function (root) {
  const START = 40, MESSAGES = 8, BIGGEST_MOVE = 25;
  const fresh = () => ({ trust: START, left: MESSAGES, sent: 0, result: null });
  function play(state, change) {
    if (state.result) return state;
    const safe = Number.isFinite(change) ? Math.max(-BIGGEST_MOVE, Math.min(BIGGEST_MOVE, Math.round(change))) : 0;
    const trust = Math.max(0, Math.min(100, state.trust + safe)), left = state.left - 1;
    return { trust, left, sent: state.sent + 1, result: trust >= 100 ? "won" : trust <= 0 ? "thrown-out" : left <= 0 ? "out-of-messages" : null };
  }
  const restingMood = (trust) => (trust < 20 ? "angry" : trust < 70 ? "idle" : "smirk");
  root.Rules = { fresh, play, restingMood, START, MESSAGES };
})(typeof window === "undefined" ? globalThis : window);
