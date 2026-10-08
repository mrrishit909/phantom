# PHANTOM

Virtual film production, cinematography and previsualization studio (blueprint 04, Advanced Engineering Build Book Vol. VIII). Cinematic production. The public site is static; the Blender asset is scripted.

- Build the asset: `npm run model` (needs Blender 4.5 at ~/Applications). Then `node scripts/copy-assets.ts`.
- Data: `npm run seed` (deterministic, synthetic). Tests: `npm test` (domain + API), `npm run e2e` after `npm run build`.
- Scroll drives dolly motion through a shot list; each chapter is a shot, not a content section.
- Multi-agent is the DEVELOPMENT process (see .claude/agents); the product contains no agents.
- Everything in the UI is a synthetic shot list. Do not present it as a real production.
