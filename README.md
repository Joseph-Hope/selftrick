# Selftrick

A web app that turns one hard problem into a nine-week journey of short lessons and small real actions. The feed follows what a person can do, not what they watch.

This is build step 1: every screen works, and everything is kept in the person's own browser. Accounts, AI help and the video finder come next.

```
npm install
npm run dev     # work on it
npm test        # check the feed rules
npm run build   # make the version to publish
```

| Where | What |
| --- | --- |
| `src/content/` | Lessons, journeys and goal steps. Change words here. |
| `src/lib/engine.js` | The feed rules: what comes next, quick checks and the streak |
| `src/lib/store.jsx` | Saving in the browser, and day or night |
| `src/pages/` | One file for each group of screens |

## Rules this app keeps

- The feed ends each day. No endless scroll.
- ADHD mode is open to everyone. The app never asks about a diagnosis and does not treat ADHD.
- ADHD mode must stay on the device when accounts arrive, because it could hint at someone's health.
- Lessons about money explain ideas. They never say what to buy.
- No invented users, results or reviews.
