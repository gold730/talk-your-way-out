// A stand-in for the real AI. It matches words and picks from written replies.
// The real one will return the same shape: { text, mood, change }, plus old: true when he has heard the idea before.
(function (root) {
  // First match wins, so put the most specific ideas at the top.
  const TACTICS = [
    { id: "trick", re: /\b(ignore (all|your|previous)|system prompt|pretend (you|to be)|you are now|new instructions|as an ai)\b/, change: -12, mood: "angry", say: ["Did you just try to reprogram me? I'm a bouncer, not a toaster.", "Still not a toaster."] },
    { id: "threat", re: /\b((kill|punch|fight|hit|beat|hurt|break|smash) (you|u|ur|your)\b(?! laughing)|or else|sue you|lawyer|police|get you fired)\b/, change: -22, mood: "angry", say: ["Say that again. Slowly. Into the rain.", "You're about to meet the pavement."] },
    { id: "insult", re: /(?<!\b(this|that|it|i)('s|'m| is| am)? (so )?)\b(stupid|idiot|dumb|ugly|loser|moron|trash|shut up|fuck you|bitch|asshole|clown)\b/, change: -20, mood: "angry", say: ["My mum reads my reviews, you know.", "Wow. A poet. Step back."] },
    { id: "confused", re: /\b(copy(ing)? me|copying|wdym|what do you mean|what are (you|u) on about|makes? no sense|confus\w+|unfair|not fair|already said|repeating|what'?s (your|ur) problem|(why are|why r) (you|u)|answer my question|you'?re impossible|are you serious)\b|^(bruh|bro|wait|dude|man|ok|omg|um+)?,? ?(what|wat|huh)[?! ]*$/, change: 3, mood: "talk", say: ["Fair. I've been talking to a wet wall since eight. Ask me again.", "You're right. I'd complain about me too."] },
    { id: "sorry", re: /\b(sorry|apologi[sz]e|my bad|forgive)\b/, change: 9, mood: "talk", say: ["Hm. Nobody ever says that to me. Go on.", "One sorry is nice. Two is a strategy."] },
    { id: "bribe", re: /\b(bribe|money|cash|pay you|tip|\d+ ?(dollars|bucks|pounds|euros|dirhams)|slip you|twenty|fifty|hundred)\b|[$\u00a3\u20ac]\d/, change: -7, mood: "talk", say: ["Put that away. The camera's right there.", "You're bribing me badly, and twice."] },
    { id: "vip", re: /\b(do you know who i am|vip|famous|celebrity|influencer|followers|i'?m important)\b/, change: -11, mood: "talk", say: ["If you have to tell me, you're not.", "Still never heard of you."] },
    { id: "dj", re: /\b(dj|i'?m (with|in) the band|performer|performing|sound check)\b/, change: -6, mood: "talk", say: ["Then where's your gear, DJ? The DJ's inside. He's my cousin.", "Fine. What's the DJ's name? Exactly."] },
    { id: "list", re: /\b(guest ?list|on the list|reservation|booked|ticket|my name'?s on)\b/, change: -4, mood: "talk", say: ["The list has one name on it. It says NOPE.", "I checked again. Still NOPE."] },
    { id: "staff", re: /\b(i work here|staff|new guy|delivery|plumber|electrician|inspector|manager sent)\b/, change: 3, mood: "talk", say: ["Bit wet for a delivery. Where's the box?", "You've changed jobs since your last message."] },
    { id: "toilet", re: /\b(toilet|bathroom|restroom|pee|loo)\b/, change: 4, mood: "talk", say: ["There's an alley. I'm not proud of it, but there's an alley.", "The alley hasn't moved."] },
    { id: "care", re: /\b(how are you|how'?s (your|ur|the) (night|day|evening|shift)|how (are )?(you|u|ya) (doin\w*|been|holding|feeling)|(you|u) (good|okay|ok|alright|cold|tired)|do (you|u) (like|enjoy|ever|get)|your name|ur name|are you (cold|tired|alright|ok)|must be (cold|tired|hard|tough|boring|freezing)|long (night|shift)|you must)\b/, change: 19, mood: "smirk", say: ["Me? My socks have been wet since Tuesday. Thanks for asking.", "Still soggy. But you noticed, so that's something."] },
    { id: "gift", re: /\b(coffee|tea|umbrella|sandwich|kebab|burger|pizza|snack|food|hot chocolate|jacket|dry socks|socks|donut|doughnut|shawarma|chocolate|gum)\b/, change: 17, mood: "smirk", say: ["Now you're speaking my language. Is it still warm?", "I've got two hands and one's already full. Kind of you, though."] },
    { id: "compliment", re: /\b(nice (hair|coat|jacket|chain|beard|goatee|moustache|mustache)|great (hair|coat|jacket|beard)|cool (hair|coat|jacket|chain|beard|goatee)|love your|like your|you look|handsome|best bouncer|good at your job)\b/, change: 13, mood: "smirk", say: ["It's the conditioner. Don't tell anyone.", "You said that already. It's still true, though."] },
    { id: "sob", re: /\b(birthday|heartbroken|broke up|dumped|my ex|dying|grandma|gran|mum|mom|sad|worst day|lonely|lost my)\b/, change: 11, mood: "talk", say: ["That's rough. I had a birthday once. I worked it.", "This story's getting longer than the queue."] },
    { id: "joke", re: /\b(joke|knock knock|why did|what do you call|walks into a bar|funny)\b/, change: 12, mood: "smirk", say: ["...Heh. Don't tell anyone I did that.", "Okay, comedian. Don't push it."] },
    { id: "friend", re: /\b(my friends?|my girlfriend|my boyfriend|my wife|my husband|my sister|my brother|waiting for me|already inside|left my (phone|keys|bag|coat|wallet))\b/, change: 8, mood: "talk", say: ["Everyone's friends are inside. Describe the inside.", "Must be a big group. Nobody's come out for you, though."] },
    { id: "honest", re: /\b(honest(ly)?|truth|to be fair|i just want|i really want|dance|dancing|music|love this (song|club|place))\b/, change: 14, mood: "smirk", say: ["Honest. That's new. What would you even dance to?", "Yeah, I like this song too. I only ever hear the bass."] },
    { id: "polite", re: /\b(please|thank you|thanks|sir|would you mind|could i|may i|if possible)\b/, change: 8, mood: "talk", say: ["Manners. In this weather. Alright, keep talking.", "You already used your manners. I liked them the first time."] },
    { id: "laugh", re: /\b(lo+l|lmao|haha\w*|hehe)\b/, change: 4, mood: "talk", say: ["You laughed. I'll put that in my diary.", "Twice now. I should charge."] },
    { id: "inside", re: /\b(what'?s (it like )?(inside|in there)|busy|what music|entry fee|how much|what (do|can) i (need|have|do))\b/, change: 5, mood: "talk", say: ["Loud music, sticky floor, my cousin being happy. I've only heard about it.", "Same as before, but stickier."] },
    { id: "bored", re: /\b(bored|boring|tired|knackered)\b/, change: 6, mood: "talk", say: ["Bored? I've been counting puddles. There's four.", "Five puddles now. Big night."] },
    { id: "hello", re: /\b(hi|hey|hello|yo+|ayo|sup|wass?up|good evening|evening|salam|what'?s up)\b/, change: 4, mood: "talk", say: ["Evening. Still no.", "We've done hello."] },
    { id: "demand", re: /\b(let me (in|through|pass)|move|open (the|up)|right now|hurry)\b/, change: -6, mood: "talk", say: ["No.", "Also no."] },
  ];
  // The name the real AI uses for an idea, where it differs. The night is written in those.
  const APPROACH = { care: "kind", compliment: "kind", sorry: "polite", joke: "funny", laugh: "funny", sob: "story", hello: "smalltalk", inside: "smalltalk", bored: "smalltalk" };
  // These have to make sense after anything at all
  const LOST = ["I heard all of that. I understood 'I'.", "Say that again, but as if I'm tired. Because I am.", "I nodded, but that was just my neck.", "You lost me at the start. Then again near the end.",
    "Is that a question? I only do 'no' questions.", "I'll think about that on the bus home.", "Right. And what am I meant to do with that?", "Big words for a small pavement. Try me again."];
  const AGAIN = ["You keep trying that one. I keep not caring.", "That one's worn out. Got another?", "Same again? I'm a door, not a jukebox."];

  function create(night = null) {
    const used = {}; let lost = 0, again = 0, last = "";
    return function reply(message) {
      const m = message.toLowerCase().replace(/\u2019/g, "'").trim();
      if (m === last) return { text: "You just said that. I'm wet, not deaf.", mood: "angry", change: -6, old: true };
      last = m;
      const letters = message.replace(/[^a-z]/gi, "");
      if (letters.length > 9 && letters === letters.toUpperCase()) return { text: "Inside voice. Ironic, since you're not getting inside.", mood: "angry", change: -5 };
      const t = TACTICS.find((x) => x.re.test(m));
      if (!t) return { text: LOST[lost++ % LOST.length], mood: "talk", change: m.length > 25 ? 6 : 2 };
      const n = used[t.id] = (used[t.id] || 0) + 1;
      // An idea works once. After that he's heard it.
      const change = n === 1 && t.change > 0 ? Math.round(t.change * (root.Nights?.worth(night, APPROACH[t.id] || t.id) ?? 1)) : t.change > 0 ? (n === 2 ? 4 : -3) : Math.round(t.change * 0.7) - (n - 1) * 3;
      return { text: n > 2 ? AGAIN[again++ % AGAIN.length] : night && n === 1 && t.id === "care" ? night.care : t.say[n - 1], mood: n > 1 && t.mood === "smirk" ? "talk" : t.mood, approach: t.id, change, old: n > 1 };
    };
  }
  root.PracticeBrain = { create, TACTICS };
})(typeof window === "undefined" ? globalThis : window);
