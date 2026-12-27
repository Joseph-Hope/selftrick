// People to learn from, by their own YouTube channels. The key matches src/content/greats.js.
// A channel is used only if its name matches `name` and it is large, so a copycat or a wrong address finds nothing.
export const people = {
  buffett: { handles: ["CNBCtelevision", "CNBC"], name: /^cnbc/i, title: /buffett/i, search: "Warren Buffett advice" },
  hormozi: { handles: ["AlexHormozi"], name: /hormozi/i, search: "how to start and grow a business" },
  doac: { handles: ["TheDiaryOfACEO"], name: /diary of a ceo/i, search: "advice habits discipline business" },
  sanchez: { handles: ["CodieSanchezCT"], name: /codie sanchez/i, search: "how to buy or start a small business" },
  cardone: { handles: ["GrantCardone"], name: /grant cardone/i, search: "how to sell sales tips" },
  betdavid: { handles: ["VALUETAINMENT"], name: /valuetainment|bet-david/i, search: "Patrick Bet-David entrepreneur advice" },
};
