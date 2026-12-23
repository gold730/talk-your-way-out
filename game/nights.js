// What kind of night a character is having. It changes how he opens, what he talks about and what he warms to,
// so the script that worked last time may not work again. A level that isn't listed here has the same night every time.
// opening: his first line, which is also the clue. fact: told to the AI. topic: so he doesn't mention it every turn.
// slip: what he blurts out if the AI hasn't brought it up by his second reply.
// likes: how much more (or less) each approach is worth tonight. care: his practice reply to "how are you?"
(function (root) {
  const NIGHTS = {
    bouncer: [
      {
        id: "dumped", name: "Just dumped", opening: "Club's full. And I'm fine, before you ask. Completely fine.",
        fact: "Your girlfriend Denise dumped you this morning, by text, while you were in the shower. She kept the air fryer. You are heartbroken. When someone asks about you, you say you are fine, and then a sad little detail about Denise slips out.",
        topic: ["Denise, the text or the air fryer", /\b(denise|dump(ed)?|air fryer|girlfriend|by text)\b/i],
        slip: "Denise kept the air fryer.",
        likes: { kind: 1.3, honest: 1.3, story: 1.4, funny: 0.3, gift: 0.6 },
        care: "Denise left me. By text. She spelled my name wrong.",
      },
      {
        id: "birthday", name: "His birthday", opening: "Club's full. Forty today and I'm guarding a puddle. What?",
        fact: "It is your fortieth birthday today and nobody remembered. Even your mum rang only to ask about her bins. You pretend not to care.",
        topic: ["your birthday", /\b(birthday|forty|fortieth)\b/i],
        slip: "It's my birthday, not that anyone rang.",
        likes: { kind: 1.3, gift: 1.3, funny: 0.6, story: 0.5 },
        care: "It's my birthday. My mum rang. About her bins.",
      },
      {
        id: "socks", name: "Wet socks", opening: "Club's full. That squelching is my socks. We don't discuss it.",
        fact: "You stepped in a deep puddle at the start of your shift. Your socks squelch when you move, and people keep hearing it. You have six hours left.",
        topic: ["your socks or the squelching", /\b(socks?|squelch\w*|puddle)\b/i],
        slip: "Ignore my socks. Everyone else can hear them too.",
        likes: { gift: 1.4, funny: 1.3, clever: 1.2, honest: 0.5, story: 0.6 },
        care: "I squelch when I walk. How do you think I am?",
      },
      {
        id: "boss", name: "Boss watching", opening: "Club's full. Boss is watching on that camera, so no funny business.",
        fact: "Your boss, Mr Pemberton, is watching you on the camera above the door tonight. You must look strict and professional. You keep your voice down and you can't be seen laughing or taking things.",
        topic: ["your boss or the camera", /\b(boss|camera|pemberton)\b/i],
        slip: "Don't wave. My boss is on the camera.",
        likes: { polite: 2, clever: 1.4, honest: 1.2, kind: 0.5, gift: 0.3, funny: 0.3 },
        care: "Shh. Look angry. He's watching us on the camera.",
      },
    ],
  };
  const list = (level) => (Object.hasOwn(NIGHTS, level) ? NIGHTS[level] : []);
  const get = (level, id) => list(level).find((n) => n.id === id) || null;
  // not: the id of the last night, so he never has the same one twice running. random: swap it to fix the night, such as one per day.
  function pick(level, { not, random = Math.random } = {}) {
    const from = list(level).filter((n) => n.id !== not);
    return from[Math.floor(random() * from.length)] || null;
  }
  const worth = (night, approach) => night?.likes[approach] ?? 1;
  root.Nights = { list, get, pick, worth };
})(typeof window === "undefined" ? globalThis : window);
