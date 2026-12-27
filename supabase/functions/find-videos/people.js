// People to learn from, by their own YouTube channels. The key matches src/content/greats.js.
// A channel is used only if its name matches `name` and it has at least `min` subscribers (100,000 unless given),
// so a copycat or a wrong address finds nothing. With `auto`, videos go into the app without waiting for an admin, unless the
// title is on a sensitive subject. Health, food, law and film scenes always wait. `long` is YouTube's word for the length of
// the long videos: "medium" is 4 to 20 minutes and "long" is more than 20.
// `anyone` is a subject, not a person: it searches every channel, so it must never have `auto`.
export const people = {
  buffett: { handles: ["CNBCtelevision", "CNBC"], name: /^cnbc/i, title: /buffett/i, search: "Warren Buffett advice", auto: true },
  hormozi: { handles: ["AlexHormozi"], name: /hormozi/i, search: "how to start and grow a business", auto: true },
  doac: { handles: ["TheDiaryOfACEO"], name: /diary of a ceo/i, search: "advice habits discipline business", auto: true },
  sanchez: { handles: ["CodieSanchezCT"], name: /codie sanchez/i, search: "how to buy or start a small business", auto: true },
  cardone: { handles: ["GrantCardone"], name: /grant cardone/i, search: "how to sell sales tips", auto: true },
  betdavid: { handles: ["VALUETAINMENT"], name: /valuetainment|bet-david/i, search: "Patrick Bet-David entrepreneur advice", auto: true },
  squibb: { handles: ["SimonSquibb"], name: /simon squibb/i, search: "how to start a business with no money", auto: true },
  thembekwayo: { ids: ["UC_Ktic72t5bDX_3go_9u_pg"], name: /vusi thembekwayo/i, search: "business advice for entrepreneurs", auto: true },
  garyvee: { handles: ["garyvee"], name: /gary ?vee|vaynerchuk/i, search: "social media marketing advice", auto: true },
  patel: { handles: ["neilpatel"], name: /neil patel/i, search: "marketing tips for beginners", auto: true },
  hubspot: { handles: ["hubspotmarketing"], name: /hubspot/i, search: "marketing explained for beginners", auto: true },
  futur: { handles: ["thefutur"], name: /the futur/i, search: "how to price creative work and build a brand", auto: true },
  jeffsu: { handles: ["JeffSu"], name: /jeff su/i, search: "AI productivity tips", auto: true },
  wolfe: { handles: ["mreflow"], name: /matt wolfe/i, search: "AI tools explained", auto: true },
  futurepedia: { handles: ["futurepedia_io"], name: /futurepedia/i, search: "AI tools for beginners", auto: true },
  centonomy: { handles: ["centonomy101"], name: /centonomy/i, min: 20000, search: "how to save and manage money", auto: true },
  abdaal: { handles: ["aliabdaal"], name: /ali abdaal/i, search: "productivity habits tips", auto: true },
  robbins: { handles: ["melrobbins"], name: /mel robbins/i, search: "how to stop procrastinating and start", auto: true },
  // Public speaking
  vinh: { handles: ["askvinh"], name: /vinh giang/i, search: "how to speak with confidence", long: "medium", auto: true },
  charisma: { handles: ["Charismaoncommand"], name: /charisma on command/i, search: "how to be confident when you speak", long: "medium", auto: true },
  ted: { handles: ["TED"], name: /^ted$/i, search: "how to speak so people listen communication", long: "medium", auto: true },
  toastmasters: { handles: ["Toastmasters"], name: /toastmasters/i, min: 20000, search: "public speaking tips", long: "medium", auto: true },
  // Character
  stoic: { handles: ["DailyStoic"], name: /daily stoic/i, search: "discipline patience character stoic lesson", long: "medium", auto: true },
  sinek: { handles: ["simonsinek"], name: /simon sinek/i, search: "leadership trust purpose", long: "medium", auto: true },
  // Podcasts
  howes: { ids: ["UCKsP3v2JeT2hWI_HzkxWiMA"], name: /lewis howes/i, search: "habits confidence discipline lesson", auto: true },
  wisdom: { handles: ["ChrisWillx"], name: /chris williamson|modern wisdom/i, search: "life lessons discipline", auto: true },
  million: { ids: ["UCyaN6mg5u8Cjy2ZI4ikWaug"], name: /my first million/i, search: "business ideas lessons", auto: true },
  ferriss: { ids: ["UCznv7Vf9nBdJYvBagFdAHWw"], name: /tim ferriss/i, search: "learning habits lessons", auto: true },
  // Fitness, food, law and film scenes: an admin always checks these.
  adriene: { handles: ["yogawithadriene"], name: /yoga with adriene/i, search: "yoga for complete beginners", long: "medium" },
  blender: { handles: ["FitnessBlender"], name: /fitness ?blender/i, search: "beginner workout no equipment", long: "medium" },
  bodycoach: { handles: ["TheBodyCoachTV"], name: /body coach/i, search: "beginner home workout", long: "medium" },
  nippard: { handles: ["JeffNippard"], name: /jeff nippard/i, search: "how to start training for beginners", long: "medium" },
  limes: { handles: ["PickUpLimes"], name: /pick up limes/i, search: "easy healthy meals for beginners", long: "medium" },
  kylie: { handles: ["nutritionbykylie"], name: /nutrition by kylie/i, search: "easy balanced meals", long: "medium" },
  simple: { handles: ["NutritionMadeSimple"], name: /nutrition made simple/i, search: "healthy eating evidence explained", long: "medium" },
  eagle: { handles: ["LegalEagle"], name: /legal ?eagle/i, search: "contract law business law explained", long: "medium" },
  omwansa: { handles: ["omwansalawtalks"], name: /omwansa/i, min: 500, views: 100, search: "Kenya company law business law explained", long: "medium" },
  smallfirm: { handles: ["HTMASLF"], name: /manage a small law firm/i, min: 1000, views: 200, search: "how a law firm works and makes money", long: "medium" },
  smbteam: { handles: ["SMBTeamOfficial"], name: /smb team/i, min: 1000, views: 200, search: "how to grow a law firm", long: "medium" },
  company: { anyone: true, search: "company law explained directors shareholders", long: "medium" },
  firms: { anyone: true, search: "how law firms work partners associates explained", long: "medium" },
  suits: { ids: ["UCoSwRgn1R8fPBNI-c4yjWUw"], name: /^suits/i, min: 500000, search: "Harvey Specter negotiation deal contract scene", long: "medium" },
  movieclips: { handles: ["MOVIECLIPS"], name: /movieclips/i, search: "inspiring speech never give up scene", long: "medium" },
  sharktank: { ids: ["UCREgA-BmOocJ9Is_bZV6aJQ"], name: /shark tank/i, search: "best pitch how to pitch a business", long: "medium" },
};
