// People to learn from, by their own YouTube channels. The key matches src/content/greats.js.
// A channel is used only if its name matches `name` and it has at least `min` subscribers (100,000 unless given),
// so a copycat or a wrong address finds nothing.
export const people = {
  buffett: { handles: ["CNBCtelevision", "CNBC"], name: /^cnbc/i, title: /buffett/i, search: "Warren Buffett advice" },
  hormozi: { handles: ["AlexHormozi"], name: /hormozi/i, search: "how to start and grow a business" },
  doac: { handles: ["TheDiaryOfACEO"], name: /diary of a ceo/i, search: "advice habits discipline business" },
  sanchez: { handles: ["CodieSanchezCT"], name: /codie sanchez/i, search: "how to buy or start a small business" },
  cardone: { handles: ["GrantCardone"], name: /grant cardone/i, search: "how to sell sales tips" },
  betdavid: { handles: ["VALUETAINMENT"], name: /valuetainment|bet-david/i, search: "Patrick Bet-David entrepreneur advice" },
  squibb: { handles: ["SimonSquibb"], name: /simon squibb/i, search: "how to start a business with no money" },
  thembekwayo: { ids: ["UC_Ktic72t5bDX_3go_9u_pg"], name: /vusi thembekwayo/i, search: "business advice for entrepreneurs" },
  garyvee: { handles: ["garyvee"], name: /gary ?vee|vaynerchuk/i, search: "social media marketing advice" },
  patel: { handles: ["neilpatel"], name: /neil patel/i, search: "marketing tips for beginners" },
  hubspot: { handles: ["hubspotmarketing"], name: /hubspot/i, search: "marketing explained for beginners" },
  futur: { handles: ["thefutur"], name: /the futur/i, search: "how to price creative work and build a brand" },
  jeffsu: { handles: ["JeffSu"], name: /jeff su/i, search: "AI productivity tips" },
  wolfe: { handles: ["mreflow"], name: /matt wolfe/i, search: "AI tools explained" },
  futurepedia: { handles: ["futurepedia_io"], name: /futurepedia/i, search: "AI tools for beginners" },
  centonomy: { handles: ["centonomy101"], name: /centonomy/i, min: 20000, search: "how to save and manage money" },
  abdaal: { handles: ["aliabdaal"], name: /ali abdaal/i, search: "productivity habits tips" },
  robbins: { handles: ["melrobbins"], name: /mel robbins/i, search: "how to stop procrastinating and start" },
};
