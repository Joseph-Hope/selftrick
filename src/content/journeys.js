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
  stress: { name: "Stress and worry", say: "My head never switches off" },
  start: { name: "Getting started", say: "I know what to do and still don’t" },
  work: { name: "Work and income", say: "I need a job, or a better one" },
  lonely: { name: "Feeling alone", say: "I miss having people around" },
  sleep: { name: "Sleep", say: "I lie awake, or wake up tired" },
};

export const blocks = [
  { id: "moment", label: "The moment itself" },
  { id: "forget", label: "I forget", cue: "I forget", then: "I put it next to my toothbrush." },
  { id: "tired", label: "I feel tired", cue: "I feel tired", then: "I do only two minutes." },
  { id: "big", label: "It feels too big", cue: "it feels too big", then: "I do only the first line." },
];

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
