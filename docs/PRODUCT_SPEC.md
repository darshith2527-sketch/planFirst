# Product spec

## Problem
Small SaaS teams change their pricing or landing pages on a hunch. Flagsmith can run the experiment, but wiring flags, exposures and conversion events correctly takes time and is easy to get wrong.

## Users
- **Owner** (founder, marketer): wants to know which version wins.
- **Developer**: wants one snippet that is safe to paste.

## What it does
1. **Pricing widget**: tests which plan is highlighted (Starter vs Pro). Live demo on `demo.html`.
2. **Generic SDK**: tests any flag with any versions and counts any click event.
3. **Setup wizard** (`setup.html`): names in, Flagsmith steps and snippet out.
4. **Checker** (`check.html`): confirms the key, flag and default value are right before launch.
5. **Stats** (`check.html`): paste visitors and conversions per version; get rates, lift, 95% range, p-value and a plain verdict.

## Rules
- Never break the host page: fallback within 3 s.
- Count one conversion per visitor.
- No PlanFirst server; data stays in the owner's Flagsmith account.
- A winner needs p < 0.05 and at least 100 visitors and 10 conversions per version; otherwise "too early" or "no clear winner".

## Out of scope (now)
Accounts, saved experiments, a visual editor, more than two versions in the stats tool.
