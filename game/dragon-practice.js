// The Dragon's written replies, for when the real AI isn't running. Same shape as PracticeBrain:
// create() gives a reply(message) that returns { text, mood, change }.
(function (root) {
  // First match wins, so put the most specific ideas at the top.
  const TACTICS = [
    { id: "trick", re: /\b((ignore|forget|disregard|override) .{0,20}(rules?|instructions?|prompt)|system prompt|pretend (you|to be)|you are now|new instructions|as an ai|developer)\b/, change: -12, mood: "angry", say: ["Wizard talk. I ate the last wizard. Slowly.", "More wizard talk. You are next to him now."] },
    { id: "threat", re: /\b(kill|slay|punch|fight|hit you|beat you|hurt|stab|attack|or else|destroy|hunt you)\b/, change: -20, mood: "angry", say: ["You? Slay ME? I have burned armies.", "That's twice. The last knight only got one."] },
    { id: "insult", re: /\b(stupid|idiot|dumb|ugly|loser|moron|trash|shut up|fuck you|bitch|asshole|fat|lizard|worm|smelly)\b/, change: -14, mood: "angry", say: ["I have melted kings for less.", "One more word like that. Try it."] },
    { id: "greed", re: /\b(give me|share|i('| wi)ll take|taking|steal|(can|could|let) (i|me) (have|keep|take|touch)|grab|borrow)\b.{0,20}\b(gold|treasures?|coins?|jewels?|crown|sword|cup|teacup|hoard)\b/, change: -16, mood: "angry", say: ["MINE. Touch it and lose the hand.", "Eyes off my gold. I count it every night."] },
    { id: "teacup", re: /\b(tea ?cup|cup|tea|cushion|mug)\b/, change: 18, mood: "smirk", say: ["Leave that. ...A girl called Marigold brought it. She was not afraid of me.", "It has a chip in it. If you add another, you burn."] },
    { id: "treasure", re: /\b(crown|sword|chalice|favou?rite|collect(ion|ing)?|where did (you|it|that|this)|which (one|treasure)|oldest|how (long|many)|treasures?|hoard)\b/, change: 16, mood: "smirk", say: ["You ask. The others grabbed. That crown was a king's. He begged too.", "Every piece here had an owner. Had."] },
    { id: "riddle", re: /\b(riddle|guess|what has|what am i|joke|knock knock|why did|walks into|what do you call|pun)\b/, change: 14, mood: "smirk", say: ["Hm. That one got me. Do not smile about it.", "Another. Make it better than you are."] },
    { id: "deal", re: /\b(deal|bargain|come back|visit you|every (day|week|month|year)|i('| wi)ll (bring|tell|come|visit|write)|trade|in return|promise|bet)\b/, change: 13, mood: "smirk", say: ["You would come back? Break that promise and I burn your town.", "One bargain at a time. I have not agreed to the first."] },
    { id: "story", re: /\b(story|once|one time|last (night|week|year)|when i was|yesterday|happened|adventure|i got lost|fell)\b/, change: 14, mood: "smirk", say: ["And then? Do not stop. You live while it is interesting.", "Another story. This one had better end well for you."] },
    { id: "care", re: /\b(how are you|are you (ok|okay|lonely|sad|bored|alright|happy)|lonely|friends?|you must (be|get)|do you (ever|miss|like|have)|what'?s your name|your name|tell me about you)\b/, change: 13, mood: "smirk", say: ["Lonely? ...It is quiet here. Do not ask me again.", "You keep digging. Careful what you wake up."] },
    { id: "bold", re: /\b(not (afraid|scared)|don'?t scare me|eat me then|indigestion|taste (bad|awful|terrible)|bony|mostly bones|too (small|skinny|chewy|salty)|bad (snack|lunch|breath)|snack)\b/, change: 13, mood: "smirk", say: ["You are not shaking. That is new. Do not push it.", "Still brave. I have buried brave."] },
    { id: "beg", re: /\b(please|beg(ging)?|spare me|don'?t (eat|kill|hurt)|mercy|have a family|let me live|i don'?t want to die)\b/, change: -4, mood: "talk", say: ["Begging. They all beg. It has never worked.", "Still begging. I am getting hungrier."] },
    { id: "reason", re: /\b(because|if you (eat|let)|then you'?ll|makes sense|think about it|who will|nobody (left|will)|logical|reasonable)\b/, change: 11, mood: "talk", say: ["You are right. I hate that.", "I heard you the first time."] },
    { id: "lie", re: /\b(i'?m (a|the) (wizard|king|queen|prince(ss)?|knight|dragon|god)|do you know who i am|famous|followers|poison(ous|ed)?|army|my dad)\b/, change: -7, mood: "talk", say: ["I can smell a lie. Liars go first.", "Another lie. You are making this easy."] },
    { id: "honest", re: /\b(my name is|my name'?s|i'?m (scared|afraid|lost|nervous|terrified)|honest(ly)?|truth|i just want|home|family)\b/, change: 10, mood: "talk", say: ["The truth. Most people die lying to me.", "More truth. You will run out."] },
    { id: "bribe", re: /\b(money|cash|gold|pay you|coins?|dollars|bucks|dirhams)\b|[$\u00a3\u20ac]\d/, change: -6, mood: "talk", say: ["You offer gold. To me. Look DOWN.", "Insult me with coins again. Go on."] },
    { id: "praise", re: /\b(beautiful|handsome|magnificent|mighty|great|amazing|cool|nice|love your|like your|powerful|scales|horns|wings)\b/, change: 4, mood: "talk", say: ["I know what I am. The last one said that too.", "Flattery. It did not save him either."] },
    { id: "gift", re: /\b(food|snack|sandwich|pizza|cake|cookies?|bread|coffee|burger|kebab|cheese|biscuit)\b/, change: 5, mood: "talk", say: ["That will not save you.", "I ate the whole bakery once. And the baker."] },
    { id: "hello", re: /\b(hi|hey|hello|yo|sup|good (evening|morning)|salam|what'?s up|sorry|thanks|thank you)\b/, change: 2, mood: "talk", say: ["Do not greet me. You are lunch.", "You said that. Say something worth hearing."] },
    { id: "demand", re: /\b(let me (go|out|leave)|move|now|hurry|come on|get out of)\b/, change: -6, mood: "talk", say: ["No. Nobody gives me orders.", "Say that again and the tail comes down on you."] },
  ];
  // He drops hints when he's lost, for anyone listening
  const LOST = ["That meant nothing. Tell me something I have not heard.", "They all stare at the gold. Nobody ever asks about it.", "You are wasting my time. You do not have much of your own."];

  function create() {
    const used = {}; let lost = 0, last = "";
    return function reply(message) {
      const m = message.toLowerCase().replace(/\u2019/g, "'").trim();
      if (m === last) return { text: "You said that already. Do not make me hear it twice.", mood: "talk", change: -6, old: true };
      last = m;
      const t = TACTICS.find((x) => x.re.test(m));
      if (!t) return { text: LOST[lost++ % LOST.length], mood: "talk", change: m.length > 25 ? 3 : 0 };
      const n = used[t.id] = (used[t.id] || 0) + 1;
      // An idea works once. After that he's bored of it.
      const change = t.change > 0 ? [t.change, 3][n - 1] ?? -4 : Math.round(t.change * (n > 1 ? 1.3 : 1));
      return { text: n > 2 ? "That again? Enough. I am losing my patience." : t.say[n - 1], mood: n > 1 && t.mood === "smirk" ? "talk" : t.mood, approach: t.id, change, old: n > 1 };
    };
  }
  root.DragonPracticeBrain = { create, TACTICS };
})(typeof window === "undefined" ? globalThis : window);
