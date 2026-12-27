# Selftrick

A web app that turns one hard problem into a nine-week journey of short lessons and small real actions. The feed follows what a person can do, not what they watch.

Everything is kept in the person's own browser. Signing in by email adds a copy in their account, so progress follows them to another device. AI help is on hold.

```
npm install
cp .env.example .env.local   # add the Supabase values, or leave them empty to run without accounts
npm run dev     # work on it
npm test        # check the feed, saving and privacy rules
npm run build   # make the version to publish
```

| Where | What |
| --- | --- |
| `src/content/` | Lessons, journeys and goal steps. Change words here. |
| `src/lib/engine.js` | The feed rules: what comes next, quick checks and the streak |
| `src/lib/store.jsx` | Saving in the browser, and day or night |
| `src/lib/sync.js` | What is saved to the account, and what happens when two devices differ |
| `src/lib/account.jsx` | Sign-in with Supabase |
| `src/lib/friend.js` | Working beside a friend by private link. Nothing is stored. |
| `supabase/migrations/` | The database table and its privacy rules |
| `supabase/functions/find-videos/` | Searches YouTube once a day for each lesson. `topics.js` holds the searches. |
| `src/pages/` | One file for each group of screens |

## Rules this app keeps

- The feed ends each day. No endless scroll.
- ADHD mode is open to everyone. The app never asks about a diagnosis and does not treat ADHD.
- ADHD mode, reading settings, daily checks and parked thoughts never go to the account, because they could hint at someone's health. The database refuses them too.
- Lessons about money explain ideas. They never say what to buy.
- Outside videos are shown only after an admin approves them. No AI is involved.
- No invented users, results or reviews.
