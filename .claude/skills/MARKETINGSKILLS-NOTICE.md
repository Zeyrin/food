# Marketing skills (third-party)

The marketing skill folders in this directory come from
[coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills)
by Corey Haines, MIT licensed (see `LICENSE-marketingskills`).

- Upstream commit: `0e8a5183e8c9837db26a5645cdb536912c548ceb` (2026-12-10), plugin version 2.14.59.
- 51 of the 53 upstream skills are included.

## Changes from upstream

- Removed `reverse-engineer-marketing` and `conversion-tracking`: both are built around helper
  scripts (Node/Python) and, for conversion-tracking, JavaScript snippets to paste into a website.
- Removed every `scripts/` folder (`ai-seo/scripts/check-ai-crawlers.mjs`, `cro/scripts/screen-counts.mjs`)
  and rewrote the two lines that called them so the skills work without running code.
- Removed every `evals/` folder (upstream test data, not used by the skills).
- The upstream `tools/` folder (CLIs and integration notes) is not copied. Skills link to it on GitHub.

Some reference files mention upstream "Verified Partners" (marked ◆, e.g. Ploy, Omnia, AXL).
Those are the upstream author's sponsors, not recommendations for FFFood.

The skills look for a product context file at `.agents/product-marketing.md` or
`.claude/product-marketing.md`. The `product-marketing` skill can write one for FFFood.

To update: re-copy `skills/` from upstream and re-apply the changes above.
