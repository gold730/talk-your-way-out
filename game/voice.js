// Speech to text, using the browser's own listener. Words land in the box so they can be checked before sending.
(function (root) {
  const WHY = {
    "not-allowed": "The microphone is blocked here. Allow it, or open the game in Chrome or Edge.",
    "service-not-allowed": "This browser doesn't allow voice typing. Open the game in Chrome or Edge.",
    network: "Voice typing can't connect in this browser. Open the game in Chrome or Edge.",
    "audio-capture": "No microphone found.",
    "no-speech": "Didn't hear anything. Press the mic and try again.",
    "language-not-supported": "This browser can't listen in your language.",
    unsupported: "This browser has no voice typing. Open the game in Chrome or Edge.",
  };
  function create({ onText, onChange, onProblem }) {
    let live = null;
    function stop() { if (live) { const r = live; live = null; r.onresult = r.onerror = r.onend = null; try { r.stop(); } catch { /* already over */ } onChange(false); } }
    function start(before = "") {
      const Listener = root.SpeechRecognition || root.webkitSpeechRecognition;
      if (!Listener) return onProblem(WHY.unsupported);
      stop();
      const r = new Listener(); r.lang = root.navigator.language || "en-US"; r.continuous = true; r.interimResults = true;
      const lead = before.trim() ? before.trim() + " " : "";
      r.onresult = (e) => { let s = ""; for (const x of e.results) s += x[0].transcript; onText(lead + s.replace(/\s+/g, " ").trimStart()); };
      r.onerror = (e) => { if (e.error === "aborted") return; stop(); onProblem(WHY[e.error] || "Voice typing stopped. Try again."); };
      r.onend = () => { if (live === r) { live = null; onChange(false); } };
      live = r;
      try { r.start(); onChange(true); } catch { live = null; onProblem("Voice typing couldn't start. Try again."); }
    }
    return { start, stop, get on() { return !!live; } };
  }
  root.Voice = { create };
})(typeof window === "undefined" ? globalThis : window);
