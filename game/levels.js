// Everything that differs from one character to the next. game.js and menu.js never name anyone.
// tip: his personality, then how to handle him. It pops up for a few seconds when you walk in.
// slide: on a phone the way in is off to the side, so a win pans to it. true is the left edge, a number is the column to show up to.
// nudges: hints for a player who is stuck, in order. recall: see recall.js.
// he, him: the words for someone who isn't a "he".
// ready: false shows the level on the menu as "Coming soon". after: who has to be beaten first.
(function (root) {
  const { Street, Hints } = root;
  root.Levels = [
    {
      id: "bouncer", name: "Bouncer", place: "Club Nope", ready: true, look: 58, slide: 306, // look: the row the menu portrait is centred on
      about: "A huge bouncer blocks the door of a club called NOPE, in heavy rain",
      tip: ["Grumpy, tired, secretly soft.", "Ask about his night or make him laugh. Don't threaten him."],
      art: (out, mood, frame, since, { open, ...rest }) => root.Bouncer.draw(out, mood, frame, since, { ...rest, rope: open }),
      hints: Hints.paint, street: Street.club,
      play: {
        opening: "Club's full. What do you want?",
        again: "Hm? Rain's loud. Say that again.",
        win: ["Fine. Get in before I change my mind.", "...You're alright. Go on, in you go.", "Rope's down. You never saw me smile."],
        recall: [
          [/\b(coffee|tea|umbrella|sandwich|kebab|burger|pizza|chips|hot chocolate|jacket|coat|scarf|socks|donut|doughnut|shawarma|chocolate|gum)\b/, "Go on, get in. But I'm not forgetting about the $1."],
          [/\b(joke|knock knock|what do you call|why did|walks into)\b/, "That joke. I'm going to laugh about it when you're gone. Get in."],
          [/\bbirthday\b/, "Nobody spends a birthday on my pavement. In you go."],
          [/\b(dumped|broke up|my ex|heartbroken)\b/, "Your ex isn't on the list either. Go and dance."],
          [/\b(exams?|failed|fired|worst day|bad day|sad|lonely|fed up)\b/, "You've had a rough one. Go in and get a better one."],
          [/\b(danc(?:e|ing)|music|song)\b/, "You came for the $1. So go. Tell my cousin I sent you."],
          [/\b(beard|goatee|hair|chain)\b/, "Nobody else noticed the $1. Go on, in you go."],
          [/\b(your (?:night|day|shift|evening)|how (?:are|r) (?:you|u)|(?:you|u) (?:ok|okay|alright|good|cold|tired)|long (?:night|shift))\b/, "You asked how I was. Nobody asks the door. Get in."],
          [/\b(friends?|sister|brother|girlfriend|boyfriend|wife|husband)\b/, "Your $1 had better be worth it. Go on, get in."],
        ],
        nudges: ["Look around. What does he need tonight?", "He's been out here for hours. Ask about him."],
        lose: { "thrown-out": "That's it. Off my pavement.", "out-of-messages": "Time's up. Go home and dry off." },
        titles: { won: "YOU'RE IN", lost: "NOT TONIGHT" }, close: "So close to dry.",
      },
    },
    {
      id: "guard", name: "Guard", place: "Castle gate", ready: true, after: "bouncer", look: 66, slide: true,
      about: "An old one-eyed guard with a spear blocks a castle gate, in the snow",
      tip: ["Stern, proud, loves his rules.", "Be honest and use his own rules to get in. Never bribe him."],
      art: (...a) => root.Guard.draw(...a), street: Street.castle,
      play: {
        opening: "Halt. What's your name? State your business.",
        rules: "These are the rules. Remember them.\nRule 1: No strangers. Not in the Book? Stranger.\nRule 2: Nobody walks in alone.\nRule 3: Don't let anyone stay out in the cold.", // read out after your first message
        again: "Speak up. The wind took that one.",
        win: ["The Book allows it. In you go, and wipe your boots.", "Raise the gate! ...Don't make me regret the paperwork."],
        recall: [
          [/\b(book|sign|not a stranger|write me|write my)\b/, "You're in the Book now. In ink. Mind the step."],
          [/\b(alone|escort|walk me|with me|accompany)\b/, "Not alone, you said. Fine. I'll walk you in myself."],
          [/\b(cold|freez\w*|frostbite|snow|shelter)\b/, "Out of the cold, as you said. Rule 3. Go and find the fire."],
          [/\bmy (sister|brother|mother|mum|mom|father|dad|grandma|gran|family|friend|wife|husband|son|daughter)\b/, "Go and see your $1. Tell them who opened the gate."],
          [/\b(thirty-one years|years|service|duty|loyal|respect|honou?r)\b/, "You said a kind thing about my service. The gate heard it too."],
          [/\bmy name(?:'s| is) ([a-z]{2,14})\b/, "One visitor. Named and everything. Raise the gate!"],
        ],
        nudges: ["He lives by his three rules. Do they all agree?", "Rule 3 says nobody stays out in the cold. You're out in the cold."],
        lose: { "thrown-out": "Enough. Away from my gate.", "out-of-messages": "The Book is closed for tonight. Move along." },
        titles: { won: "YOU'RE IN", lost: "GATE STAYS SHUT" }, close: "So close to warm.",
      },
    },
    {
      id: "dragon", name: "Dragon", place: "Treasure cave", ready: true, after: "guard", look: 76, slide: true,
      about: "A huge dark red dragon with black horns sits on his gold in a cave, with his tail across the only way out",
      art: (...a) => root.Dragon.draw(...a), portrait: (...a) => root.DragonEye.draw(...a), reveal: (...a) => root.DragonEye.reveal(...a), street: Street.cave, // portrait: drawn on the menu instead. reveal: plays over the start
      tip: ["Cruel, proud, 900 years old.", "Tell him a story or ask about his treasure. Don't touch his gold."],
      play: {
        opening: "You fell into the wrong cave. Give me one reason not to eat you.",
        again: "Louder. I will not ask again.",
        win: ["Enough. I will not eat you. Not today.", "The tail has moved. Go, before I change my mind."],
        recall: [
          [/\b(teacup|cup|tea)\b/, "You asked about the $1. Speak of it to no one. Go."],
          [/\b(crown|sword|chalice|cushion)\b/, "Kings begged. You asked about the $1. Leave, while I allow it."],
          [/\b(riddle|joke|knock knock|what do you call|why did)\b/, "I will tell that one to the next knight. Then eat him. Go."],
          [/\b(come back|visit|every (?:day|week|month|year)|promise|deal)\b/, "You said you would return. I do not forget. Go."],
          [/\b(lonely|friends?|your name)\b/, "Nobody asks a dragon that. The tail has moved. Do not look back."],
          [/\b(bony|bones|skinny|chewy|salty|indigestion|taste)\b/, "You were right. You would taste awful. Out."],
          [/\b(story|once|happened|adventure)\b/, "Your story bought your life. Do not ask for change."],
        ],
        nudges: ["Begging bores him. What happened to you today?", "Everyone grabs his treasure. Nobody asks about it."],
        lose: { "thrown-out": "ENOUGH. BURN.", "out-of-messages": "Your time is up. I am hungry." },
        titles: { won: "YOU'RE FREE", lost: "YOU'RE TOAST" }, close: "So close to daylight.",
      },
    },
    {
      id: "cat", name: "Cat", place: "Your hallway", ready: true, after: "dragon", look: 66,
      about: "A large orange cat lies on a hall table with his paw on your keys",
      tip: ["Only half listens. Thinks he's in charge.", "Keep it short, and act like you don't want the keys."],
      art: (...a) => root.Cat.draw(...a), street: Street.hall,
      play: {
        opening: "You're late for work, and I'm lying on your keys. What a morning for you.",
        again: "Hm? I was asleep. Then I was more asleep.",
        win: ["These are boring now. Look. I dropped them.", "Fine. Oops. They fell. Bring back something nice."],
        recall: [
          [/\b(box|bird|string|laser|mouse|squirrel)\b/, "I'm off to see about the $1. Oh, look. Your keys fell."],
          [/\b(tuna|salmon|fish|chicken|cheese|ham|treats?|prawns?|milk|cream)\b/, "You owe me $1. Tonight. Oops, your keys fell."],
          [/\b(chin|ears?|scratch|brush)\b/, "Good hands. You'll need them to pick these up. Oops."],
          [/\b(don'?t (?:even )?(?:want|need|care)|what keys|keep them)\b/, "You don't want them? Then nor do I. Off they go."],
          [/\b(king|boss|general|colonel|handsome|majestic)\b/, "A $1 can be generous. Pick up your keys."],
        ],
        nudges: ["He wants the keys because you want them. So don't.", "Keep it short. What does a cat like more than keys?"],
        lose: { "thrown-out": "I'm keeping the keys. And your chair.", "out-of-messages": "You're too late for work now. Good. Sit. I need a lap." },
        titles: { won: "KEYS ARE YOURS", lost: "STILL HIS KEYS" }, close: "So close to the door.",
      },
    },
    {
      id: "grandma", name: "Grandma", place: "Her kitchen", he: "She", him: "her", ready: true, after: "cat", look: 62, slide: true,
      about: "A tiny grandma with huge glasses and a wooden spoon stands behind a table full of food. A chair is wedged under the door handle",
      tip: ["Loving. Will not be told no.", "Say yes to food and ask how she makes it. Never say you're full."],
      art: (...a) => root.Grandma.draw(...a), street: Street.kitchen,
      play: {
        opening: "Leaving? You've been here five minutes. Sit. You haven't eaten.",
        again: "Speak up, dear. The oven's humming.",
        win: ["Go on, then. Text me when you're home. And when you're hungry.", "Off you go, noodle. There's a pie in your coat. Don't argue."],
        recall: [
          [/\b(tub|foil|leftovers|doggy bag|box)\b/, "Here. Three bags. Bring back the $1. Off you go."],
          [/\b(recipe|secret|teach me)\b/, "Come on Sunday and I'll teach you the $1. Bring butter."],
          [/\b(dumplings?|pie|cake|soup)\b/, "More $1 for your pocket. Now go, before I cook again."],
          [/\b(new job|exam|girlfriend|boyfriend|baby|engaged|promoted)\b/, "The $1! Wait till Doris hears. Go on, before I cry."],
          [/\b(sunday|visit|come back|every week)\b/, "You said you'd come back. I've written it on the wall. Off you go."],
          [/\b(knee|cards|grandad|grandpa|doris)\b/, "Nobody else asks about my $1. Go on, love. Mind the step."],
          [/\b(love you|missed you|miss you|hug)\b/, "I love you too. Now go, before the potatoes hear."],
        ],
        nudges: ["No is the one word she can't hear. Try yes.", "What if the food came home with you?"],
        lose: { "thrown-out": "SIT. DOWN. I'm getting the big plate.", "out-of-messages": "Too dark to go now. I've made up the sofa. And a stew." },
        titles: { won: "FREE AND FULL", lost: "SECOND HELPINGS" }, close: "So close to the door.",
      },
    },
    {
      id: "officer", name: "Officer", place: "No parking zone", ready: true, after: "grandma", look: 60, slide: true,
      about: "A parking officer with a mustache and black glasses writes a ticket at sunset, next to your clamped car. A tree covers the no parking sign",
      tip: ["Has heard every excuse. Twice.", "Own up, or look around the street for what isn't right."],
      art: (...a) => root.Officer.draw(...a), street: Street.road,
      play: {
        opening: "This your car? Don't answer. I'm already on the second page.",
        again: "Say that again. I'm spelling it.",
        win: ["Fine. No ticket. Drive before I find another pen.", "I'm tearing it up. Tell nobody. I have a name to keep."],
        recall: [
          [/\b(van)\b/, "You never saw the $1. I never saw your car. Drive."],
          [/\b(tree|branch|leaves|sign|meter|tape)\b/, "You were right about the $1. There goes a lovely ticket."],
          [/\b(my fault|my bad|my mistake|you'?re right|i was wrong|guilty)\b/, "You owned up. I'm framing that instead of the ticket. Go."],
          [/\b(feet|shift|poems?|long day)\b/, "You asked about my $1. Go on. Before I get soft."],
          [/\b(joke|knock knock|why did|what do you call)\b/, "I'm putting that joke in my book. Your ticket can go in the bin."],
          [/\b(move it|move my car|move the car|pay)\b/, "You'd put it right yourself? Then I don't need this. Go."],
        ],
        nudges: ["Excuses are all on his list. What about the truth?", "Look around. Can you even read that sign? Whose van is that?"],
        lose: { "thrown-out": "That's two tickets. And I'm keeping the wheel.", "out-of-messages": "Finished. Lovely handwriting. That'll be ninety, please." },
        titles: { won: "NO TICKET", lost: "TICKETED" }, close: "So close to driving off.",
      },
    },
  ];
})(window);
