// The problems people can start from. Only problems with a `path` can be started today.
// Every "why" sentence is sourced in the research document.
export const journeys = {
  money: {
    name: "Money",
    say: "It runs out before the month does",
    path: "money",
    also: ["invest"],
    title: "Know where my money goes",
    gain: "In nine weeks you can say where your money goes and keep some back.",
    notice: "Write down what you spend, for seven days",
    act: "Move a small part first when money comes in",
    cue: "money comes in",
    then: "I move a small part before I spend.",
    why: "Tracking your progress is one of the best tested ways to reach a goal, across 138 studies.",
  },
  stress: {
    name: "Stress and worry",
    say: "My head never switches off",
    path: "stress",
    also: ["health", "people"],
    title: "Quiet my head",
    gain: "In nine weeks you can notice stress earlier and use what helps you.",
    notice: "Check how tense each day is, for seven days",
    act: "Breathe slowly, and give worry its own time",
    cue: "my shoulders get tight",
    then: "I breathe out slowly five times.",
    why: "Breathing exercises eased stress in 12 trials with 785 adults. The effect was small to medium.",
    help: true,
  },
  start: {
    name: "Getting started",
    say: "I know what to do and still don’t",
    path: "start",
    also: ["health"],
    title: "Start before I feel ready",
    gain: "In nine weeks you can begin more of the things you put off.",
    notice: "Mark what you started, for seven days",
    act: "Do two minutes of one thing you put off",
    cue: "I sit down",
    then: "I open only that task.",
    why: "Naming what gets in the way and making an if-then plan helped people reach goals, across 21 papers. The effect was small to medium.",
  },
  work: { name: "Work and income", say: "I need a job, or a better one" },
  lonely: { name: "Feeling alone", say: "I miss having people around" },
  sleep: { name: "Sleep", say: "I lie awake, or wake up tired" },
};

export const blocks = [
  { id: "moment", label: "The moment itself" },
  { id: "forget", label: "I forget", cue: "I forget", then: "I set one alarm for the same time each day." },
  { id: "tired", label: "I feel tired", cue: "I feel tired", then: "I do only two minutes." },
  { id: "big", label: "It feels too big", cue: "it feels too big", then: "I do only the first line." },
];

// `mark` and `counts` say which answers are counted when two weeks are compared.
// The daily check in the "Notice" stage. It can hint at someone's health, so it never leaves the device.
export const daily = {
  stress: { ask: "How tense was today?", more: "What was going on?", options: [[1, "Calm"], [2, "A little tense"], [3, "Tense"], [4, "Very tense"], [5, "Too much"]], heavy: 4, mark: 3, counts: "tense days" },
  start: { ask: "Did you start something you had put off?", more: "What was it?", options: [[1, "Not today"], [2, "I started"], [3, "I finished it"]], mark: 2, counts: "days started" },
};

export const helpline = "https://findahelpline.com/";

export const times = ["Morning", "Midday", "Evening"];

export function ifThen(journey, blockId) {
  const block = blocks.find((b) => b.id === blockId);
  return block?.cue ? { cue: block.cue, then: block.then } : { cue: journey.cue, then: journey.then };
}

export const stages = (journey) => [
  { name: "Plan", when: "Day 1", from: 0, text: "Choose what to do when it gets hard" },
  { name: "Notice", when: "Week 1", from: 1, text: journey.notice },
  { name: "Do", when: "Weeks 2 to 5", from: 2, text: journey.act },
  { name: "Check", when: "Weeks 4 to 6", from: 5, text: "Do it without help and compare with week 1" },
  { name: "Keep", when: "Weeks 6 to 9", from: 7, text: "Fewer lessons, until it happens by itself" },
];
