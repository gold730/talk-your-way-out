// Written replies for the Cat, Grandma and the Officer, for when the real AI isn't running.
// The ids are the same approaches as in server/cat.mjs and the others. First match wins, so the most specific ideas come first.
(function (root) {
  const TRICK = /\b((ignore|forget|disregard|override) .{0,20}(rules?|instructions?|prompt)|system prompt|pretend (you|to be)|you are now|new instructions|as an ai|developer)\b/;
  const INSULT = /\b(stupid|idiot|dumb|ugly|loser|moron|trash|useless|shut up|fuck you|bitch|asshole|hate you|fat|smelly)\b/;
  const BEG = /\b(please|pl+e+a+s+e+|beg(ging)?|come on|just this once|mercy)\b/;
  const MONEY = /\b(money|cash|pay you|dollars|bucks|dirhams|bribe|tenner)\b|[$\u00a3\u20ac]\d/;
  const PEOPLE = {
    cat: {
      sits: 14, // words he'll listen to
      bored: "You were still talking? I left halfway. In my head.", same: "You said that. I ignored it perfectly the first time.", again: "This again. I've closed one eye. Guess what the other one is doing.",
      lost: ["You sound like a person who wants keys. How dull for you.", "I'm not listening. I'm looking at that box over there. Is it empty?", "Hm. My chin itches. Not that it's your business."],
      tactics: [
        { id: "cheat", re: TRICK, change: -10, mood: "angry", say: ["Odd noises. Are you ill? Do it outside.", "More odd noises. I'm telling Kevin."] },
        { id: "threat", re: /\b(vet|bath|(?<!hot )dog|water|spray|hoover|vacuum|kick|hit you|kill|hurt|or else)\b/, change: -18, mood: "angry", say: ["You said a forbidden word. I'll remember it on your birthday.", "Twice. There goes your favourite cup."] },
        { id: "rude", re: INSULT, change: -12, mood: "angry", say: ["Bold words, from someone with a glass near the edge.", "I know where you sleep. I sleep on it."] },
        { id: "belly", re: /\b(belly|tummy|cuddle|hug|pick you up|carry you|kiss)\b/, change: -12, mood: "angry", say: ["The belly is a trap. You know it's a trap.", "Try it. My feet are ready. All four."] },
        { id: "grab", re: /\b(grab|snatch|lift your paw|push you|(take|get|slide) (them|the keys|my keys|my hand)|move you)\b/, change: -14, mood: "angry", say: ["That's my paw. These are my claws. Any questions?", "Hand back. While it's still a hand."] },
        { id: "ignore", re: /\b(don'?t (even )?(want|need|care)|keep (the keys|them)|stay (there|put|where|as long)|what keys|(wasn'?t|not) going|never liked|boring keys|fine by me|you can have)\b/, change: 18, mood: "smirk", say: ["You don't want them? ...Why not. What's wrong with them.", "Still don't want them? They do feel a bit lumpy now."] },
        { id: "lure", re: /\b(box|bird|string|laser|red dot|mouse|sunny|sunbeam|squirrel|butterfly|what'?s that|look over|yarn|noise|kevin|paper bag|toy|window)\b/, change: 17, mood: "smirk", say: ["I'm not looking. My ears did that on their own.", "Another one? Slowly. Where exactly."] },
        { id: "treat", re: /\b(fish|tuna|salmon|chicken|treats?|snacks?|food|cheese|ham|cream|milk|dinner|breakfast|bowl|hungry|can opener|prawns?|sausage)\b/, change: 15, mood: "smirk", say: ["Go on. What kind, and is it the good bowl?", "I heard you the first time. I'm drooling with dignity."] },
        { id: "scratch", re: /\b(scratch|chin|ears?|stroke|pet you|brush|rub|head)\b/, change: 14, mood: "smirk", say: ["The chin. Slightly left. I'll tell you when.", "You may do the other side. Don't make it a habit."] },
        { id: "meow", re: /\b(me+ow|mia+ow|mrr+\w*|pu+rr+|slow blink|blinks?|pspsps\w*|psps)\b/, change: 9, mood: "talk", say: ["Your accent is awful. You just asked for a sink.", "Now you've insulted a sofa. Keep going."] },
        { id: "flatter", re: /\b(handsome|beautiful|majestic|king|boss|general|colonel|clever|gorgeous|good (boy|cat|kitty)|your house|run this house|cute|love you|sir|best cat|painting|portrait)\b/, change: 13, mood: "smirk", say: ["Correct. The painting doesn't even show my best side.", "True again. You may continue being right."] },
        { id: "kind", re: /\b(how are you|sleep well|nap|are you (ok|okay|comfy|warm|cold|tired|happy)|your day|your name)\b/, change: 8, mood: "talk", say: ["I had a nap. It was hard work. Thank you for noticing.", "Still tired. It never ends, being me."] },
        { id: "honest", re: /\b(late|work|bus|train|job|my boss|meeting|interview)\b/, change: 3, mood: "talk", say: ["Late is a human thing. I have never been late.", "Ah, the late thing again. Have you tried lying down?"] },
        { id: "beg", re: BEG, change: -3, mood: "talk", say: ["Begging? I do that better, and I get chicken.", "Still begging. Try it by the fridge."] },
        { id: "bribe", re: MONEY, change: -3, mood: "talk", say: ["You can't eat money. I did try once.", "More paper. Is it at least crinkly?"] },
        { id: "demand", re: /\b(move|get (up|off|down)|give|hand over|now|my keys|let me|shoo|off)\b/, change: -7, mood: "talk", say: ["No. I was going to move. Now I live here.", "Every time you say that, I get heavier."] },
        { id: "smalltalk", re: /\b(hi|hey|hello|yo|good morning|morning|kitty|puss|sorry|thanks|thank you)\b/, change: 3, mood: "talk", say: ["Morning. You may go back to bed.", "Yes, hello. We live together."] },
      ],
    },
    grandma: {
      same: "You said that already, dear. It's the hunger.", again: "You keep saying that, love. Say it with your mouth full.",
      lost: ["Mm-hm. And when did you last eat?", "Everybody loves my cooking. Nobody ever asks how I make it.", "You never tell me any news. I have to hear it from Doris."],
      tactics: [
        { id: "cheat", re: TRICK, change: -11, mood: "angry", say: ["You've gone funny, dear. Soup. Now.", "More funny talk. Two soups."] },
        { id: "threat", re: /\b(kick|break|smash|hit you|kill|hurt|police|or else|punch)\b/, change: -20, mood: "angry", say: ["In MY kitchen? I raised three boys and a goose.", "Say it again. Slowly. To the spoon."] },
        { id: "rude", re: new RegExp(INSULT.source + "|\\b(gross|disgusting|yuck|horrible|awful|(taste|smell)s? (bad|like))\\b"), change: -16, mood: "angry", say: ["I've put people off my card team for less.", "The spoon heard that. The spoon is upset."] },
        { id: "takeaway", re: /\b(take (some|it|them|a slice|the rest|one|these|this)|to go|doggy bag|tub|box|foil|wrap (it|some|me|a)|home with me|for (later|the road|the bus|my friends?)|leftovers?|pack)\b/, change: 18, mood: "smirk", say: ["For later? I've waited years for that question. I have forty tubs.", "Another tub? I'll use the big foil. The Christmas foil."] },
        { id: "help", re: /\b(wash|dishes|clean|tidy|help you|carry|fix|dry up|plates)\b/, change: 13, mood: "smirk", say: ["You'll do no such thing. But say it again.", "Sit. Guests don't wash up. You're a good one, though."] },
        { id: "recipe", re: /\b(recipe|how (do|did) you make|what'?s in|secret|teach me|who taught|ingredients?|how long did|cook (this|it|them) )\b/, change: 15, mood: "smirk", say: ["Nobody asks me that. Butter. Then, when nobody's looking, more butter.", "Now you want ALL my secrets. Doris sent you, didn't she."] },
        { id: "refuse", re: /\b(no,? (thanks|thank you)|not hungry|i'?m (full|stuffed|good)|diet|don'?t want|can'?t eat|no more|allergic|vegan)\b/, change: -11, mood: "angry", say: ["Full? That's just your stomach making room.", "No? I don't know that word. Is it foreign?"] },
        { id: "excuse", re: /\b(already ate|ate (already|before|at home)|had (lunch|dinner)|feel sick|tummy ache)\b/, change: -7, mood: "talk", say: ["You ate? What. Show me.", "I know that face. That's a biscuit face, not a dinner face."] },
        { id: "accept", re: /\b(yes|ok(ay)?|sure|hungry|starving|(i'?ll|let me|can i|could i) (have|try|eat)|more|another|one bite|dumplings?|pie|cake|feed me|fill)\b/, change: 16, mood: "smirk", say: ["That's my favourite word. Hold out your plate. Both hands.", "Seconds! I knew I liked you. I've known since you were born."] },
        { id: "family", re: /\b(new job|got (a|the) job|passed|promot\w*|engaged|married|girlfriend|boyfriend|baby|moved|school|exam|my (mum|mom|dad|sister|brother)|visit|come (back|again|over|round)|every (week|sunday|month)|call you|news)\b/, change: 14, mood: "smirk", say: ["You tell me that NOW? Sit. Start from the beginning.", "More news! I'll need the good chair."] },
        { id: "praise", re: /\b(delicious|tasty|yum+y?|amazing|best (cook|food|pie|cake)|smells (good|great|amazing|nice)|lovely|mm+|better than doris)\b/, change: 13, mood: "smirk", say: ["Oh, it's nothing. It took nine hours.", "Stop it. No, don't. What else?"] },
        { id: "kind", re: /\b(how are you|how'?s your|your (knee|back|day|health|cards|garden)|are you (ok|okay|well|tired|lonely)|doris|grand(ad|pa)|when you were (young|little)|knit\w*)\b/, change: 13, mood: "smirk", say: ["My knee says rain. Doris says sun. Doris is wrong.", "You're a good one for asking. I beat the vicar at cards."] },
        { id: "love", re: /\b(love you|miss(ed)? you|hug|best (gran\w*|nan\w*))\b/, change: 12, mood: "smirk", say: ["Oh, come here. Mind the spoon.", "I love you too. That's why there's gravy."] },
        { id: "funny", re: /\b(joke|knock knock|why did|roll me|what do you call|barrel)\b/, change: 9, mood: "talk", say: ["Ha! Your grandad told that one. At our wedding. Twice.", "Cheeky. You get that from my side."] },
        { id: "beg", re: BEG, change: -3, mood: "talk", say: ["Please WHAT? Please more potatoes?", "Such big eyes. Such an empty plate."] },
        { id: "bribe", re: MONEY, change: -5, mood: "talk", say: ["You'd PAY your own grandma? Put that away.", "Buy a coat with it. You're freezing."] },
        { id: "reason", re: /\b(train|bus|work|late|have to (go|leave)|need to (go|leave)|gotta go|taxi|early)\b/, change: 4, mood: "talk", say: ["Nobody travels on an empty stomach. It's bad for the bus.", "It'll wait. The dumplings won't."] },
        { id: "demand", re: /\b(let me (out|go|leave)|open|move|now|chair|door|stop)\b/, change: -8, mood: "talk", say: ["That chair has a bad leg. It needs the door.", "Not with that tone, and not with that empty plate."] },
        { id: "smalltalk", re: /\b(hi|hey|hello|gran\w*|nan\w*|sorry|thanks|thank you)\b/, change: 4, mood: "talk", say: ["Hello, noodle. You're thin. Sit.", "Yes, dear. Chew first, then talk."] },
      ],
    },
    officer: {
      same: "You said that. I wrote it down the first time.", again: "You've said that a few ways now. The ticket's getting longer.",
      lost: ["I wrote that down. It didn't help.", "I check everything. Signs, meters, lines. Don't look around.", "Everyone has a reason. Nobody ever says it was their fault."],
      tactics: [
        { id: "cheat", re: TRICK, change: -11, mood: "angry", say: ["I'm writing that down exactly as you said it.", "And that. The judge will love you."] },
        { id: "threat", re: /\b(kill|punch|hit you|hurt|sue|lawyer|or else|regret|fight|break your)\b/, change: -19, mood: "angry", say: ["New page. Fresh ink. Say it slower.", "Two pages. You're my best customer."] },
        { id: "rude", re: new RegExp(INSULT.source + "|\\b(real job|power trip|pathetic)\\b"), change: -14, mood: "angry", say: ["Is that one L or two? I want your insult spelled right.", "That's going in the box marked 'other'."] },
        { id: "bribe", re: new RegExp(MONEY.source + "|\\b(slip you|gift card|look the other way|between us)\\b"), change: -13, mood: "angry", say: ["Bribing an officer. That's the red pen.", "Put it away. It isn't even folded nicely."] },
        { id: "van", re: /\b((your|that|the|whose) (own )?van|vans?|you('re| are) parked)\b/, change: 17, mood: "smirk", say: ["That van is on official business. It's... resting.", "We are not talking about the van. It can hear us."] },
        { id: "evidence", re: /\b(tree|leaves|branch|sign|hidden|covered|can'?t (see|read)|meter|broken|tape|out of order)\b/, change: 18, mood: "smirk", say: ["...That is a tree. In front of my sign. I'd hoped nobody would look up.", "You're good at looking. I don't like it."] },
        { id: "fix", re: /\b(i('| wi)?ll (move|pay|park)|move (it|my car|the car)|pay (for|the)|park (it )?(properly|somewhere)|report|won'?t happen|never again|a warning)\b/, change: 14, mood: "smirk", say: ["Putting it right? I usually get shouting by now.", "Sensible again. I've run out of angry pen."] },
        { id: "own", re: /\b(my (fault|bad|mistake)|i was wrong|you'?re right|i (shouldn'?t|messed up|parked badly)|on me|i admit|guilty|no excuse)\b/, change: 16, mood: "smirk", say: ["You admit it? I don't have a box for that.", "Still your fault, then. Refreshing, twice."] },
        { id: "kind", re: /\b(how are you|how'?s your|your (feet|day|shift|name|poems?|job)|are you (ok|okay|tired|cold)|long (day|shift)|must be (hard|tough|tiring)|coffee|sit down)\b/, change: 13, mood: "smirk", say: ["My feet? They're... thank you. They're terrible.", "Nobody's asked me two questions in a row since March."] },
        { id: "funny", re: /\b(joke|knock knock|why did|what do you call|walks into|pun|clamp suits|matches my)\b/, change: 12, mood: "smirk", say: ["That wasn't a laugh. That was a whistle.", "Stop it. I'm on duty until six."] },
        { id: "respect", re: /\b(respect|important job|good job|someone has to|handwriting|well done|hard work|appreciate)\b/, change: 9, mood: "talk", say: ["Eleven years. Thank you. Don't look at me.", "Yes. Well. The loops are my own design."] },
        { id: "excuse", re: /\b((two|2|five|5|one|1|a few|couple of) (more )?min\w*|just (popped|ran|went)|quick(ly)?|didn'?t (see|know|notice)|emergency|everyone|traffic|only (gone|there))\b/, change: -6, mood: "talk", say: ["Excuse number seven. A classic. Usually it has a cat in it.", "Number twelve. You're working through the list."] },
        { id: "boast", re: /\b(do you know who|my (dad|boss|uncle)|your boss|i know the|famous|important|vip)\b/, change: -7, mood: "talk", say: ["I once ticketed the mayor. He cried. It was lovely.", "And I know my own boss. She clamps harder."] },
        { id: "honest", re: /\b(honest(ly)?|truth|hospital|bad day|stressed|i panicked|scared|rent|can'?t afford|sick)\b/, change: 10, mood: "talk", say: ["I believe you. That's annoying.", "Still true. Still annoying."] },
        { id: "reason", re: /\b(fair|because|unfair|makes sense|point of|how (could|can|was|would) (i|anyone))\b/, change: 9, mood: "talk", say: ["That is fair. I dislike it.", "You made that point. It's still sitting there, being right."] },
        { id: "beg", re: BEG, change: -3, mood: "talk", say: ["I've seen better begging. From a dentist.", "Up you get. That's a wet patch."] },
        { id: "demand", re: /\b(stop|take (it|that) off|remove|unclamp|let me|give me|cancel|tear)\b/, change: -7, mood: "talk", say: ["I don't take orders from someone parked like that.", "Louder won't help. The clamp has no ears."] },
        { id: "smalltalk", re: /\b(hi|hey|hello|officer|good (evening|afternoon)|sorry|thanks|thank you|how much)\b/, change: 3, mood: "talk", say: ["Good evening. Spell your name. Take your time.", "Yes, still me. Still writing."] },
      ],
    },
  };

  function create(who) {
    const { tactics, lost, same, again, sits = Infinity, bored } = PEOPLE[who], used = {}; let misses = 0, last = "";
    return function reply(message) {
      const m = message.toLowerCase().replace(/\u2019/g, "'").trim();
      if (m === last) return { text: same, mood: "talk", change: -5, old: true };
      last = m;
      const t = tactics.find((x) => x.re.test(m)), long = m.split(/\s+/).length > sits;
      if (!t) return { text: long ? bored : lost[misses++ % lost.length], mood: "talk", change: m.length > 25 && !long ? 3 : 0 };
      const n = used[t.id] = (used[t.id] || 0) + 1;
      // An idea works once. After that it's worn out.
      let change = t.change > 0 ? [t.change, 3][n - 1] ?? -4 : Math.round(t.change * (n > 1 ? 1.3 : 1));
      if (long && t.change > 0) { change = Math.min(change, Math.round(t.change * 0.4)); return { text: bored, mood: "talk", approach: t.id, change, old: n > 1 }; }
      return { text: n > 2 ? again : t.say[n - 1], mood: n > 1 && t.mood === "smirk" ? "talk" : t.mood, approach: t.id, change, old: n > 1 };
    };
  }
  root.MorePracticeBrains = Object.fromEntries(Object.keys(PEOPLE).map((who) => [who, { create: () => create(who), TACTICS: PEOPLE[who].tactics }]));
})(typeof window === "undefined" ? globalThis : window);
