// Every path is a row of lessons from easy to hard. The feed plays the lesson a person has reached.
//
// title  what the person will do
// tip    the action, in one or two short sentences
// can    completes the sentence "You can now ..."
// words  the three parts of the opening scene: big, small sticker, big
// say    two more scenes, one short sentence each
// notes  piano lessons only: the keys to press, in order
// breath true for the breathing circle, in place of the scenes
// tool   "spend" opens the spending notes, "log" the daily check, "with" the companion
// did    true when the lesson is an action in real life, so the button says "I did it"
export const paths = {
  money: {
    name: "Money",
    journey: true,
    lessons: [
      { title: "Write down today’s spending", tip: "One number and one word for each thing you bought. Nothing to fix yet.", can: "see what you spent today", words: ["Write", "it", "down"], say: ["Small spending is easy to forget by night.", "Today you only look. You change nothing."], tiny: "Write one number.", tool: "spend", did: true },
      { title: "Give it a fixed moment", tip: "Choose something you do every night, like brushing your teeth. Write your spending right after it.", can: "remember to look at your money", words: ["Same", "time", "daily"], say: ["A new habit holds on better to an old one.", "After I brush my teeth, I write my spending."], tiny: "Say out loud what you will do it after.", tool: "spend", did: true },
      { title: "Mark what you needed", tip: "Look at today’s list. Say “need” or “want” for each thing. Both answers are fine.", can: "tell a need from a want", words: ["Need", "or", "want?"], say: ["Lunch is a need. The second drink may be a want.", "You are sorting, not judging."], tiny: "Do it for one thing only.", tool: "spend", did: true },
      { title: "Find what repeats", tip: "Look back over your notes. Which thing did you buy more than once?", can: "spot a spending habit", words: ["Small", "adds", "up"], say: ["One small thing a day is about thirty a month.", "Find yours. Do the sum for one month."], tiny: "Find one thing that appears twice.", tool: "spend", did: true },
      { title: "Notice the moment before", tip: "Think of one thing you did not plan to buy. Where were you, and how did you feel?", can: "notice what makes you spend", words: ["Stop", "then", "look"], say: ["Tired, bored and rushed are common ones.", "Knowing the moment helps you plan for it."], tiny: "Name the place you were in.", tool: "spend", did: true },
      { title: "Know your next bill", tip: "Write down the next thing you must pay, how much it is and the date.", can: "see the next bill coming", words: ["What", "is", "next?"], say: ["Rent, school, power, transport. Which is first?", "A date on paper is easier than a worry in your head."], tiny: "Name the next bill. Leave the amount for later.", did: true },
      { title: "Add up your week", tip: "Open your notes and look at the total. Then choose one thing you want to spend less on next week.", can: "say where your money went this week", words: ["Seven", "days,", "one number"], say: ["This number is your starting point, not a grade.", "Later you will compare a new week with this one."], tiny: "Open your notes and read the total.", tool: "spend", did: true },
    ],
  },
  stress: {
    name: "Stress and worry",
    journey: true,
    lessons: [
      { title: "Breathe slowly for two minutes", tip: "Follow the circle. If you feel dizzy, stop and breathe as you normally do.", can: "slow your breathing down", breath: true, tiny: "Take one slow breath out.", tool: "log", did: true },
      { title: "Find where it starts", tip: "Think of the last tense moment. Where were you, and what did your body do first?", can: "notice when stress starts", words: ["Where", "does it", "begin?"], say: ["Jaw, shoulders, stomach. Which one goes first?", "The earlier you notice, the sooner you can act."], tiny: "Name one place in your body that feels tight.", tool: "log", did: true },
      { title: "Put the worry on paper", tip: "Write each worry in one line. Stop at five. You do not have to solve them.", can: "get a worry out of your head", words: ["Out", "of your", "head"], say: ["A worry goes round and round.", "On paper, it has to stay still."], tiny: "Write one worry in three words.", tool: "log", did: true },
      { title: "Ask if you can act on it", tip: "Take one worry. If you can do something this week, write the first move. If not, write “not mine today”.", can: "sort one worry", words: ["Can I", "do", "a thing?"], say: ["“I owe rent” has a next move.", "“What if it rains in June?” does not."], tiny: "Say yes or no for one worry.", tool: "log", did: true },
      { title: "Give worry a time", tip: "Choose 15 minutes later today, not close to bedtime. When a worry comes, tell it that time.", can: "put a worry off until later", words: ["Not", "now,", "at six"], say: ["You are not pushing it away. You are booking it.", "This helped some people in small studies. See if it helps you."], tiny: "Choose the time and say it out loud.", tool: "log", did: true },
      { title: "Tell one person", tip: "Send or say one honest sentence to someone you trust. “This week is heavy” is enough.", can: "tell someone how you are", words: ["Say it", "to", "someone"], say: ["You do not need the right words.", "You can also say, “I don’t need advice.”"], tiny: "Choose the person. Write it later.", tool: "log", did: true },
      { title: "Look back at your week", tip: "Open your daily checks. Which day was calmest, and what was different about it?", can: "see what calms you", words: ["Which", "day was", "calm?"], say: ["You are looking for a clue, not a score.", "Take one thing from that day into next week."], tiny: "Find the calmest day.", tool: "log", did: true },
    ],
  },
  start: {
    name: "Getting started",
    journey: true,
    lessons: [
      { title: "Do two minutes of it", tip: "Pick one thing you keep putting off. Do it for two minutes. Then you may stop.", can: "start before you feel ready", words: ["Two", "minutes", "only"], say: ["You do not have to finish it.", "Two minutes counts, even if you stop there."], tiny: "Touch the thing you need for it.", tool: "with", did: true },
      { title: "Find the first small move", tip: "Write the very first move, so small it feels silly. “Open the letter” is enough.", can: "make a big task small", words: ["Small", "then", "smaller"], say: ["“Do my taxes” is not a move.", "“Find last year’s form” is."], tiny: "Finish this: first, I open the...", tool: "log", did: true },
      { title: "Choose when and where", tip: "Say it out loud: “After lunch, at the table, I open only that task.” Use your own words.", can: "plan when to start", words: ["After", "lunch,", "at the table"], say: ["“Later” has no place and no time.", "A clear moment is easier to notice when it comes."], tiny: "Choose only the place.", tool: "log", did: true },
      { title: "Clear the way", tip: "Put what you need in front of you. Put your phone in another room for ten minutes.", can: "make starting easier", words: ["Less", "in the", "way"], say: ["What do you always have to look for first?", "Put it out now, for later."], tiny: "Put one thing you need on the table.", tool: "log", did: true },
      { title: "Name what puts you off", tip: "Is it boring, hard, unclear or scary? Choose one word for the task you avoid.", can: "say why you put it off", words: ["Boring?", "or is it", "scary?"], say: ["Unclear needs a question. Hard needs a smaller step.", "Scary may need company. It is not laziness."], tiny: "Choose one of the four words.", tool: "log", did: true },
      { title: "Work beside someone", tip: "Start ten minutes with the quiet companion, or send a friend the private link.", can: "start with company", words: ["You", "do not", "do it alone"], say: ["You each do your own thing.", "Some people love this. Some feel watched. Find out which you are."], tiny: "Start five minutes with the companion.", tool: "with", did: true },
      { title: "Count your starts", tip: "Open your daily checks and count the days you started something. Which moment worked best?", can: "count starting as a win", words: ["Every", "start", "counts"], say: ["Count what you started, not only what you finished.", "Use the moment that worked again next week."], tiny: "Find one day you started.", tool: "log", did: true },
    ],
  },
  piano: {
    name: "Piano",
    area: "Skills",
    line: "From your first key to your first tune",
    lessons: [
      { title: "Find middle C", tip: "Look for two black keys together. C sits just left of them. Tap it.", can: "find middle C", notes: ["C"] },
      { title: "Play C, D, E", tip: "Three white keys in a row. Tap them from left to right.", can: "play C, D, E", notes: ["C", "D", "E"] },
      { title: "Walk up to G", tip: "Five keys, five fingers. Go slowly and keep them close.", can: "play five notes", notes: ["C", "D", "E", "F", "G"] },
      { title: "Play your first tune", tip: "E, D, C, D, E, E, E. You may know this one.", can: "play a tune", notes: ["E", "D", "C", "D", "E", "E", "E"] },
    ],
  },
  invest: {
    name: "Investing",
    area: "Wealth",
    line: "Ideas to understand before you buy anything",
    lessons: [
      { title: "Price is not value", tip: "Name one thing you own that is worth more to you than it cost.", can: "tell price from value", words: ["Price", "is not", "value"], say: ["Price is what you pay.", "Value is what you get."] },
      { title: "A share is a business", tip: "Think of a shop you know well. Would you want to own a small part of it? Say why.", can: "explain what a share is", words: ["A share", "is part of", "a shop"], say: ["You own a small part of a real company.", "If the company does badly, your part is worth less."] },
      { title: "Fees grow too", tip: "Find the yearly fee on one money product you use.", can: "spot a hidden fee", words: ["Small fee", "becomes", "big cost"], say: ["A small yearly fee is taken again every year.", "Over many years it can cost a lot."] },
      { title: "Do not bet on one thing", tip: "Think of your income. If one part stopped, what would carry you?", can: "explain why people spread risk", words: ["One egg", "per", "basket"], say: ["If one goes wrong, the others can help carry you.", "It lowers the risk. It does not remove it."] },
      { title: "Know what one month costs", tip: "Add up rent, food, transport and bills for one month. That is a first number to keep aside.", can: "say what one month costs you", words: ["Save", "for a", "bad day"], say: ["A broken phone or a lost job does not wait.", "Money kept aside means you do not have to sell in a hurry."], did: true },
      { title: "Look at costly debt", tip: "Find the yearly interest on one debt. Would an investment have to grow faster than that?", can: "weigh a debt against investing", words: ["Debt", "can grow", "faster"], say: ["Interest you no longer owe is a sure saving.", "What an investment earns is never sure."] },
      { title: "Growth on top of growth", tip: "Try it: 100 grows by 10 percent, three years in a row. What do you have? About 133.", can: "explain compound growth", words: ["Growth", "on top of", "growth"], say: ["Year one gives 110. Year two gives 121.", "It is only a sum. Real years go up and down."] },
      { title: "Match money to time", tip: "Name one thing you must pay for in the next three years. Could that money wait if prices fell?", can: "match your money to time", words: ["How", "long can", "it wait?"], say: ["Prices can fall just when you need the money.", "Money for soon and money for later are not the same."] },
      { title: "“Guaranteed” is a warning", tip: "Find one message that promises big, sure profit. What does it not tell you?", can: "spot a money scam", words: ["Sure", "profit?", "Stop."], say: ["Every investment carries some risk.", "A promise of high, sure returns is a common sign of fraud."] },
      { title: "Check who is asking", tip: "Look up a firm with the public regulator before you send money. Kenya has the Capital Markets Authority. South Korea has the Financial Supervisory Service.", can: "check a money firm", words: ["Look", "them", "up first"], say: ["A nice website proves nothing.", "Find the regulator’s site yourself. Do not use a link they send."], did: true },
    ],
  },
  business: {
    name: "Business",
    area: "Wealth",
    line: "Test an idea before you spend on it",
    lessons: [
      { title: "Sell it before you build it", tip: "Describe your idea to one person and ask if they would pay for it.", can: "test an idea", words: ["Sell it", "before you", "build it"], say: ["Building first can cost months.", "Asking first costs one conversation."], did: true },
      { title: "Ask, then stay quiet", tip: "Ask one person what they do today about the problem. Do not pitch. Write down their words.", can: "interview a customer", words: ["Ask.", "then", "listen"], say: ["People are polite about ideas.", "What they already do tells you more."], did: true },
      { title: "Set your first price", tip: "Write three prices. Say the middle one out loud to someone.", can: "name your price", words: ["Name", "your", "price"], say: ["A price you cannot say is hard to sell.", "You can change it later."], did: true },
    ],
  },
  health: {
    name: "Health",
    area: "Health",
    line: "Small ways to rest and move",
    lessons: [
      { title: "Walk without your phone", tip: "Ten minutes is enough. Notice three sounds on the way.", can: "switch off for a while", words: ["Phone", "down,", "walk"], say: ["No music, no messages.", "What can you hear?"], did: true },
      { title: "Choose your bedtime", tip: "Pick a time for tonight and tell someone.", can: "plan your rest", words: ["Lights", "out at", "when?"], say: ["Choose a time you can keep tomorrow too.", "Telling someone makes it easier to keep."], did: true },
    ],
  },
  people: {
    name: "People",
    area: "Relationships",
    line: "Get closer to the people you care about",
    lessons: [
      { title: "Send one voice note", tip: "Pick someone you miss. Say one thing you remember.", can: "reach out first", words: ["Say it", "with your", "voice"], say: ["It does not have to be long.", "Start with “I was thinking about the time we...”"], did: true },
      { title: "Ask one real question", tip: "Try “What was the best part of today?” Then listen.", can: "start a real talk", words: ["Ask", "and", "listen"], say: ["“How are you?” often gets “fine”.", "A smaller question gets a real answer."], did: true },
    ],
  },
};

export const film = {
  title: "Inside the Berkshire meetings",
  tip: "Warren Buffett answers shareholders’ questions for hours. Pick any question that interests you.",
  act: "Write one sentence about what you would have asked.",
  can: "ask better questions",
  owner: "CNBC",
  url: "https://buffett.cnbc.com/",
};

export const skillIds = Object.keys(paths).filter((id) => !paths[id].journey);

export const buffett = [
  { title: "Price is not value", text: "What you pay and what you get are two different things." },
  { title: "Stay inside what you understand", text: "Know which businesses you can explain, and stop there." },
  { title: "Think like an owner", text: "Ask if you would be glad to own the whole business." },
  { title: "Let time do the work", text: "Good decisions often need years, not days." },
];
