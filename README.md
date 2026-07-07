# PIVOT — Sports Medicine Decision Atlas (Knee & Shoulder)

Evidence-graded, PubMed-linked decision support for sports medicine orthopaedic
surgeons. Organised **body part → condition → procedure/tool**, with three tool
types: risk calculators (failure of non-operative management), outcome predictors
(surgical results), and imaging measurements (anatomic factors).

> Clinical decision support, not a substitute for clinical judgement. Verify every
> threshold against the primary source before use.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy
Push to GitHub and import into **Vercel** (zero config for Next.js), or:
```bash
npm run build && npm start
```

## Live tools in this build
- **Knee / ACL** — non-operative coper screening; graft-failure risk profile
- **Knee / Patellofemoral** — Patellar Instability Severity Score; PF imaging worksheet
- **Shoulder / Instability** — ISIS score; glenoid track (on/off-track)

Everything else in the tree is scaffolded as a "SOON" node ready for its paper.

## Adding a paper / tool
All logic is in `components/Atlas.js`. See the `HOW TO ADD A PAPER` comment above
the `TAXONOMY` object:
1. Write a calculator component (copy an existing one as a template).
2. In the condition's `tools` array, replace `soon: 1` with `comp: YourComponent`.
3. Put the exact PMID in its `<Citation>` once the PDF is confirmed.

## Notes on evidence
- Citations currently link via **PubMed search** (not hard-coded PMIDs) so nothing
  points at the wrong paper. Upload the PDFs and each becomes a locked PMID.
- The ACL graft-failure tool is a **transparent factor profile**, not a validated
  absolute-probability nomogram — weights are placeholders pending calibration to
  your source paper.
