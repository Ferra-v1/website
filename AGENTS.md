# Website rules

Team rules for every Ferra repo are in [Ferra-v1/docs AGENTS.md](https://github.com/Ferra-v1/docs/blob/main/AGENTS.md). These add to them.

- The live site, www.ferra.company and www.ferra.world, is the branch `site`. Every push to `site` deploys on Vercel within a minute.
- Ship only through `tools/ship.sh` in the site build folder (on Praj's Mac: `MRR Grind/research/yc-2026/website/hero-concepts/font-variants/`). It builds, runs the full gate and pushes `site:site` only when the gate passes. Never hand-push, never push `main`, never force-push.
- The build folder's `SPEED-RULES.md` and its design rules apply to every change.
- `main` holds only this placeholder.
- The live site still describes the robot business. It can stay as it is until there is a new offer to put on it.
