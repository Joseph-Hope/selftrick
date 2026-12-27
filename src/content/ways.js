// Four ways to reach a goal. They are plain written rules, not AI.
// Each step has a smaller version for days when it feels like too much.
export const ways = {
  start: {
    label: "I don’t know where to start",
    title: "Ask someone first",
    gain: "a clear first step from someone who has done it.",
    asks: "one message to a person you may not know well.",
    steps: [
      ["Find one person who has already done this and ask what they did first.", "Write down one name. Send the message tomorrow."],
      ["Try the smallest version of it once, even badly.", "Set up what you need, and stop there."],
      ["Repeat what worked, and drop one thing that didn’t.", "Name one thing that worked."],
    ],
  },
  time: {
    label: "I never have enough time",
    title: "Make room first",
    gain: "time that is already set aside.",
    asks: "pausing something else for a month.",
    steps: [
      ["Choose something you will pause this month to make room.", "Name one thing that takes time and gives little back."],
      ["Put your sessions in the calendar before anything else gets there.", "Put in one session of ten minutes."],
      ["Protect the same slots every week, so you stop having to decide.", "Keep one slot."],
    ],
  },
  momentum: {
    label: "I start, then lose momentum",
    title: "Make it tiny",
    gain: "something you can keep doing on bad days.",
    asks: "being fine with small steps.",
    steps: [
      ["Decide the minimum that still counts on a bad day. Make it almost too easy.", "Cut your first idea in half."],
      ["Do the minimum on the days you planned, and stop while it still feels good.", "Do it once."],
      ["Tell one person what you are doing and send them an update every week.", "Tell one person."],
    ],
  },
  options: {
    label: "I have too many options",
    title: "Try two, keep one",
    gain: "a choice based on trying, not guessing.",
    asks: "putting the other ideas away for now.",
    steps: [
      ["Write down every option, then cross out all but two.", "Write down only the first two that come to mind."],
      ["Spend half your time on each of the two. Note which one you look forward to.", "Try one of them for ten minutes."],
      ["Commit to one and put the other away for a month.", "Say out loud which one you would miss more."],
    ],
  },
};

export const whens = ["Today", "This week", "This month"];
