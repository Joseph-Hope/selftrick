// People whose short videos can be approved. To add one, add them here and in supabase/functions/find-videos/people.js.
export const greats = {
  buffett: { name: "Warren Buffett", line: "Patience, value and owning good businesses", to: "/buffett" },
  hormozi: { name: "Alex Hormozi", line: "Offers, prices and getting customers" },
  doac: { name: "The Diary Of A CEO", line: "Steven Bartlett talks with people about work and life" },
  sanchez: { name: "Codie Sanchez", line: "Small, ordinary businesses" },
  cardone: { name: "Grant Cardone", line: "Selling and follow-up" },
  betdavid: { name: "Patrick Bet-David", line: "Building a company, from Valuetainment" },
};
/** The person a video row belongs to, or undefined for a lesson video. */
export const greatOf = (v) => (v.path.startsWith("by-") ? v.path.slice(3) : undefined);
