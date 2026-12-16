# EduLongView product direction

## Positioning

**EduLongView — Intelligent School Management, Monitoring & Analytics**

**Tagline:** See the progress. Understand the patterns. Support every learner.

EduLongView is an emerging EdTech platform intended to combine practical school-management workflows with longitudinal learner monitoring, understandable analytics and responsible AI-assisted decision support.

Its differentiator is school intelligence: helping educators interpret the evidence they already collect and decide where human review or support may be useful.

## Product pillars

1. **School management:** Organise school, class, subject, teacher and learner information.
2. **Academic monitoring:** Record assessment evidence and follow progress across terms.
3. **Attendance and engagement:** Bring attendance and relevant participation evidence into the learner context where supported by verified records.
4. **School intelligence:** Present understandable trends by grade, class, subject and reporting period.
5. **Explainable review indicators:** Surface evidence-linked prompts for educator review. Indicators are not diagnoses, fixed labels or automated decisions.
6. **Teacher-reviewed reporting:** Prepare drafts grounded in available evidence; educators remain responsible for review, approval and release.
7. **Parent/guardian engagement:** Develop secure, verified access and communication only after the required identity, consent and access controls are implemented.

## First release priorities

- Improve the existing vanilla HTML/CSS/JavaScript interface without replacing working workflows.
- Make the dashboard's reporting period, population and data context clear.
- Keep learner profiles, assessment records, imports and analytics coherent.
- Explain why a record is flagged for review and show the evidence behind it.
- Clearly distinguish recorded facts, calculated summaries and suggested actions.
- Improve accessibility, mobile navigation, validation and empty/error states.
- Keep synthetic demonstration data clearly labelled.
- Maintain the separate FastAPI backend and Supabase security foundation.

## Responsible-use and release boundaries

- The public browser demonstration uses synthetic data and LocalStorage; do not enter real learner information.
- Do not claim that provider-backed AI is live unless the provider is configured and the end-to-end workflow is tested.
- Do not describe the parent portal or secure multi-school persistence as complete until verified.
- AI-generated content remains a draft for teacher review.
- No automated high-stakes decisions, diagnoses or deterministic learner labels.
- Do not expose service-role keys or AI provider credentials in frontend code or repository files.

## Hosting

- Frontend: Netlify static hosting connected to GitHub.
- Backend: separate Python FastAPI service (Render blueprint currently in the repository).
- Identity and database foundation: Supabase.
- Netlify deploy previews and pull requests should be used to review changes before production promotion.
