// People whose short videos can be approved. Each person's approved videos are one short course.
// To add one, add them here and in supabase/functions/find-videos/people.js.
export const topics = ["Business", "Marketing", "AI and technology", "Money", "Everyday life"];
export const greats = {
  hormozi: { name: "Alex Hormozi", topic: "Business", line: "Offers, prices and getting customers" },
  sanchez: { name: "Codie Sanchez", topic: "Business", line: "Small, ordinary businesses" },
  betdavid: { name: "Patrick Bet-David", topic: "Business", line: "Building a company, from Valuetainment" },
  cardone: { name: "Grant Cardone", topic: "Business", line: "Selling and follow-up" },
  squibb: { name: "Simon Squibb", topic: "Business", line: "Starting something of your own" },
  thembekwayo: { name: "Vusi Thembekwayo", topic: "Business", line: "Business and leadership, from South Africa" },
  garyvee: { name: "Gary Vaynerchuk", topic: "Marketing", line: "Attention, content and brands" },
  patel: { name: "Neil Patel", topic: "Marketing", line: "Getting found online" },
  hubspot: { name: "HubSpot Marketing", topic: "Marketing", line: "Marketing basics, step by step" },
  futur: { name: "The Futur", topic: "Marketing", line: "Design, brands and pricing creative work" },
  jeffsu: { name: "Jeff Su", topic: "AI and technology", line: "AI and work tools, explained simply" },
  wolfe: { name: "Matt Wolfe", topic: "AI and technology", line: "New AI tools and what they do" },
  futurepedia: { name: "Futurepedia", topic: "AI and technology", line: "AI tools, tested" },
  buffett: { name: "Warren Buffett", topic: "Money", line: "Patience, value and owning good businesses", to: "/buffett" },
  centonomy: { name: "Centonomy", topic: "Money", line: "Money lessons from Kenya" },
  doac: { name: "The Diary Of A CEO", topic: "Everyday life", line: "Steven Bartlett talks with people about work and life" },
  abdaal: { name: "Ali Abdaal", topic: "Everyday life", line: "Doing more of what matters to you" },
  robbins: { name: "Mel Robbins", topic: "Everyday life", line: "Habits, worry and getting started" },
};
/** The person a video row belongs to, or undefined for a lesson video. */
export const greatOf = (v) => (v.path.startsWith("by-") ? v.path.slice(3) : undefined);
