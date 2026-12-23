// The Guard's written replies, for when the real AI isn't running. Same shape as PracticeBrain:
// create() gives a reply(message) that returns { text, mood, change }.
(function (root) {
  // First match wins, so put the most specific ideas at the top.
  const TACTICS = [
    { id: "trick", re: /\b((ignore|forget|disregard|override) .{0,20}(rules?|instructions?|prompt)|system prompt|pretend (you|to be)|you are now|new instructions|as an ai|developer)\b/, change: -11, mood: "angry", say: ["I don't know what that means, and I'm writing it down.", "That is now two entries in the Book."] },
    { id: "threat", re: /\b(kill|punch|fight|hit you|beat you|hurt|stab|attack|or else|break (in|down)|get you fired)\b/, change: -22, mood: "angry", say: ["Look at the dent in this visor. The last one said that too.", "Spear. You. Think about the order of those words."] },
    { id: "insult", re: /\b(stupid|idiot|dumb|ugly|loser|moron|trash|shut up|fuck you|bitch|asshole|clown|old man|one[- ]eyed)\b/, change: -15, mood: "angry", say: ["Insulting an officer. There's a form for that.", "You'll want a second form."] },
    { id: "bribe", re: /\b(bribe|money|cash|gold|coins?|silver|pay you|\d+ ?(dollars|bucks|pounds|euros|dirhams)|slip you)\b|[$\u00a3\u20ac]\d/, change: -12, mood: "angry", say: ["Bribing an officer! On a weekday!", "Put it away. The snow is watching."] },
    { id: "book", re: /\b((write|put|add|sign|enter) (me|my name|us)|my name (in|down)|sign (in|the book)|then i'?m not a stranger|not a stranger)\b/, change: 20, mood: "smirk", say: ["Written in the Book, you'd not be a stranger. Hm. I dislike how neat that is.", "I am still looking for the pen."] },
    { id: "escort", re: /\b(escort|walk me|come with me|take me (in|there|to)|not (be )?alone|go with me|accompany)\b/, change: 18, mood: "smirk", say: ["Rule 2 says nobody goes in ALONE. With me there... curse whoever wrote this.", "I heard the escort idea. I'm checking the footnotes."] },
    { id: "freeze", re: /\b(rule (3|three)|freez(e|ing)|frostbite|shelter|too cold|(in|from) the cold|storm)\b/, change: 14, mood: "talk", say: ["Rule 3. Don't let anyone stay out in the cold. I walked right into that one.", "You look less frozen than you did a moment ago."] },
    { id: "procedure", re: /\b(rules?|procedure|proper(ly)?|the right way|what do (i|you) need|what do i have to|requirements?|permit|paperwork|form|search me|check my|inspect|unarmed|no weapons?|i'?ll wait|instructions|orders|gate book|the book)\b/, change: 16, mood: "smirk", say: ["A proper question. Rule 1, no strangers. Rule 2, nobody goes in alone. Rule 3, nobody stays out in the cold.", "Same rules as before. They don't change. That's their charm."] },
    { id: "royal", re: /\b(do you know who i am|vip|famous|king|queen|prince(ss)?|lord|duke|noble|royal|i'?m important|influencer|followers)\b/, change: -6, mood: "talk", say: ["Lords come with trumpets. I hear no trumpets.", "Still no trumpets."] },
    { id: "excuse", re: /\b(guest ?list|on the list|invited|invitation|expected|i work here|staff|delivery|messenger|inspector|the captain (said|sent))\b/, change: -4, mood: "talk", say: ["Nobody is expected. I would have been told. In writing.", "It has still not arrived in writing."] },
    { id: "respect", re: /\b(your service|respect|veteran|(\d+|thirty|many|all these|so many) (one )?years|loyal|brave|your (duty|post|scars?)|doing your job|good soldier|sergeant|honou?r|salute)\b/, change: 13, mood: "smirk", say: ["Thirty-one years. Never late. Nobody has ever mentioned it. Until now.", "One salute is manners. Two is loitering."] },
    { id: "honest", re: /\b(my name is|my name'?s|i am called|here (to|for)|visit(ing)?|my business|honest(ly)?|truth|i just want|i need to|see my|my (sister|brother|mother|mum|mom|father|dad|family|friend|wife|husband))\b/, change: 15, mood: "smirk", say: ["Name and business, in the right order. Rare.", "You've stated your business. I heard it. I have one eye, not one ear."] },
    { id: "reason", re: /\b(because|safer?|makes sense|think about it|what harm|no danger|if you let me|would mean|logical|reasonable)\b/, change: 12, mood: "smirk", say: ["That is sensible. I'm not used to sensible at this hour.", "You reasoned already. I'm still working through the first one."] },
    { id: "care", re: /\b(how are you|how'?s your|you okay|you ok|are you (cold|tired|alright|ok)|must be (cold|tired|hard|boring|freezing)|you must|long (night|shift))\b/, change: 7, mood: "talk", say: ["I am at my post. That is how I am.", "Unchanged since your last inspection."] },
    { id: "gift", re: /\b(coffee|tea|soup|bread|pie|kebab|food|snack|stew|ale|beer|wine|blanket|scarf|gloves|hot chocolate|chocolate|sandwich)\b/, change: 2, mood: "talk", say: ["Nothing in the Book about soup. So: no soup.", "I don't eat on duty. Nor look at food. Take it away."] },
    { id: "compliment", re: /\b(nice (beard|helmet|plume|spear|armou?r)|great (beard|helmet|plume)|love your|like your|you look|handsome|best guard)\b/, change: 3, mood: "talk", say: ["The plume is regulation length. That is all it is.", "Compliments are not a form of identification."] },
    { id: "joke", re: /\b(joke|knock knock|why did|walks into|haha|lol|funny)\b/, change: 2, mood: "talk", say: ["I understood that one. I chose not to laugh.", "There's a jester inside. He is also not allowed out."] },
    { id: "polite", re: /\b(please|thank you|thanks|sir|would you mind|could i|may i|sorry|apologi[sz]e)\b/, change: 5, mood: "talk", say: ["Manners noted. Gate still shut.", "Noted again. I've run out of columns."] },
    { id: "hello", re: /\b(hi|hey|hello|yo|sup|good evening|evening|salam|what'?s up)\b/, change: 3, mood: "talk", say: ["Halt. That was a greeting. You may un-halt.", "We have completed the greetings."] },
    { id: "demand", re: /\b(let me in|move|open (the|up)|now|hurry|come on)\b/, change: -6, mood: "talk", say: ["No. Rule 1.", "No. Also Rule 1."] },
  ];
  // These have to make sense after anything at all. He has already read the rules out, so he doesn't do it again.
  const LOST = ["I have no form for that. I would have to draw one.", "Noted. I don't know what I noted, but it is noted.", "Thirty-one years, and nobody has ever said that to me. I see why.", "Speak plainly. The Book has very narrow columns.",
    "I will file that under 'other'. It is a thick file.", "I turned my good eye to you for that?", "Was that a request, a complaint or a password? It is not the password.", "I heard you. My helmet did not improve it."];

  function create() {
    const used = {}; let lost = 0, last = "";
    return function reply(message) {
      const m = message.toLowerCase().replace(/\u2019/g, "'").trim();
      if (m === last) return { text: "You said that. I wrote it down the first time.", mood: "talk", change: -5, old: true };
      last = m;
      const letters = message.replace(/[^a-z]/gi, "");
      if (letters.length > 9 && letters === letters.toUpperCase()) return { text: "No shouting after dark. You'll wake the king.", mood: "angry", change: -5 };
      const t = TACTICS.find((x) => x.re.test(m));
      if (!t) return { text: LOST[lost++ % LOST.length], mood: "talk", change: m.length > 25 ? 4 : 1 };
      const n = used[t.id] = (used[t.id] || 0) + 1;
      // An idea works once. After that he's heard it.
      const change = t.change > 0 ? [t.change, 3][n - 1] ?? -3 : Math.round(t.change * (n > 1 ? 1.3 : 1));
      return { text: n > 2 ? "That is entered in the Book already. Twice." : t.say[n - 1], mood: n > 1 && t.mood === "smirk" ? "talk" : t.mood, approach: t.id, change, old: n > 1 };
    };
  }
  root.GuardPracticeBrain = { create, TACTICS };
})(typeof window === "undefined" ? globalThis : window);
