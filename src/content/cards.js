// Flash cards. Each deck is [question, answer, lesson]. The lesson is counted from 0 as in paths.js: a card joins
// a person's daily cards after that lesson. The place in the list is part of a card's id, so add new cards at the end.
export const decks = {
  money: {
    name: "Money",
    cards: [
      ["What is the difference between a need and a want?", "You cannot do without a need, such as rent or lunch. A want is something you would like. Both are fine.", 2],
      ["You buy one small thing every day. How do you see its real cost?", "Multiply it by 30. That is one month.", 3],
      ["What helps you plan for spending you did not intend?", "Knowing the moment before it: where you were and how you felt.", 4],
      ["What three things do you write down about your next bill?", "What it is, how much it is and the date.", 5],
      ["Why keep savings in a separate place?", "Money kept together gets spent together. Apart, you can see it grow.", 9],
      ["Money comes in. In what order do you save and spend?", "Move your saving part first. Then spend.", 10],
      ["You want something you did not plan. What do you do first?", "Write it down and decide tomorrow.", 12],
    ],
  },
  start: {
    name: "Getting started",
    cards: [
      ["You keep putting something off. How long do you try it for?", "Two minutes. Then you may stop.", 0],
      ["“Do my taxes” is too big. What would a first move sound like?", "“Find last year’s form.” One small thing you can do now.", 1],
      ["What makes a plan to start stronger than “later”?", "A clear time and place, such as “after lunch, at the table”.", 2],
      ["A task feels unclear. What does it need?", "A question. Ask one person one thing.", 4],
      ["A task feels hard. What does it need?", "A smaller step.", 4],
      ["What is body doubling?", "Doing your own task while someone else does theirs beside you.", 5],
      ["What do you write before you stop working?", "The very next move, so it is easy to come back.", 10],
    ],
  },
  stress: {
    name: "Stress and worry",
    cards: [
      ["Which places in the body often show stress first?", "For many people, the jaw, the shoulders or the stomach.", 1],
      ["What can you do with a worry that goes round and round?", "Write it down in one line.", 2],
      ["How do you sort a worry?", "Ask if you can do something about it this week. If yes, write the first move. If no, write “not mine today”.", 3],
      ["What is worry time?", "A set 15 minutes in the day for worries, not close to bedtime.", 4],
      ["You feel dizzy while breathing slowly. What do you do?", "Stop, and breathe as you normally do.", 0],
      ["What could you say to yourself instead of “I always fail”?", "What you would tell a friend. For example, “This is hard, and I am trying.”", 11],
    ],
  },
  invest: {
    name: "Investing",
    cards: [
      ["What is the difference between price and value?", "Price is what you pay. Value is what you get.", 0],
      ["What is a share?", "A small part of a company that you own.", 1],
      ["Why can a small yearly fee cost a lot?", "It is taken again every year, so it adds up over many years.", 2],
      ["What does spreading your money do to risk?", "It lowers the risk. It does not remove it.", 3],
      ["What is money for a bad day also called?", "An emergency fund.", 4],
      ["Why can paying off costly debt come before investing?", "The interest you no longer owe is a sure saving. What an investment earns is never sure.", 5],
      ["100 grows by 10 percent a year. What is it after two years?", "121. The second year also grows the 10 from the first year.", 6],
      ["Why keep money you need soon out of investments that move up and down?", "Prices may be low just when you need it.", 7],
      ["Someone promises a high, guaranteed profit. What is that?", "A common sign of fraud. Every investment carries some risk.", 8],
      ["How do you check a money firm?", "Look it up with the public regulator. Find the regulator’s site yourself, not through a link they send.", 9],
    ],
  },
  rich: {
    name: "Lessons from the rich",
    note: "Teaching, not advice on what to buy.",
    cards: [
      ["What is a portfolio?", "Everything you own, seen together.", 1],
      ["In a study of 2,484 American millionaires, how much of their invested money was in shares?", "About half. It was 53 percent on average.", 0],
      ["Why keep any single company small in a portfolio?", "If it fails, you still have the rest.", 2],
      ["What did people in the studies buy that went with being happier with life?", "Time. They paid to have fewer chores.", 4],
      ["Why can success stories mislead you?", "You hear from the winners. People who took the same risk and lost are not in the story.", 5],
      ["What should you ask before a big decision, as in chess?", "What is the best reply to this?", 8],
    ],
  },
  business: {
    name: "Business",
    cards: [
      ["What do you do before you build a product?", "Ask people if they would pay for it.", 0],
      ["What tells you more than a polite opinion about your idea?", "What people already do about the problem today.", 1],
      ["What do you do after you ask a customer a question?", "Stay quiet and listen.", 1],
      ["Revenue or profit: which is left after the costs?", "Profit. Revenue is all the money that comes in from sales.", 2],
      ["You buy at 60 and sell at 100. What is your gross margin?", "40 percent. You keep 40 of every 100, before other costs.", 2],
      ["What is cash flow?", "The money moving in and out of a business, and when it moves.", 2],
    ],
  },
  law: {
    name: "Company and law words",
    note: "General ideas, not legal advice. The exact rules differ between countries.",
    cards: [
      ["What is a contract?", "An agreement that the law can enforce."],
      ["What does limited liability mean?", "Owners can usually lose what they put in, but not their own house or savings. There are exceptions."],
      ["Who owns a company that has shares?", "Its shareholders."],
      ["What do directors do?", "They run the company, or watch over how it is run, and have legal duties to it."],
      ["What is a breach of contract?", "Not doing what the contract says you must do."],
      ["In a law firm, what is the difference between an associate and a partner?", "An associate is employed as a lawyer. A partner usually owns a share of the firm."],
      ["What is a billable hour?", "Time a lawyer spends on a client’s work and charges for."],
      ["What is a retainer?", "Often, money a client pays ahead so that a lawyer is available or can start work."],
      ["What is due diligence?", "Checking a business carefully before you buy it or invest in it."],
      ["What is a settlement?", "An agreement that ends a dispute without a judge deciding it."],
    ],
  },
  piano: {
    name: "Piano",
    cards: [
      ["Where is C on a piano?", "The white key just left of two black keys.", 0],
      ["Which note comes after D when you go right?", "E.", 1],
      ["Name five white keys going up from C.", "C, D, E, F, G.", 2],
      ["Which way do the notes get higher?", "To the right.", 1],
    ],
  },
};
