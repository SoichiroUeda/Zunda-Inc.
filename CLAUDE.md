# CLAUDE.md

The latest work is on the branch `claude/gallant-keller-2fl9wv` (fast-forwarded from `claude/nifty-euler-ys73hn` on 2026-11-06; nothing is on `main`). If a session is given a different branch, start it from `claude/gallant-keller-2fl9wv`.

Planning repository for ぷらぐら's sleep-protecting task management app project, **Rism**.
Documents are mostly in Japanese; write new documents in Japanese unless asked otherwise.

## Rule 1: Never delete files — keep every old version in `trash/`

No file in this repository is ever deleted, and no old version is ever lost. This includes files Claude created earlier in the same session.

- Do **not** use `rm`, `git rm`, `rmdir`, `unlink`, `git clean`, or any other command that removes files.
- **Before any change to an existing file — even a one-character typo fix:**
  1. Move the current file with `git mv <path> trash/<YYYY-MM-DD>_<name>` (use the date of the move; if the file has a `版` line, keep the version in the name, e.g. `trash/2026-10-16_project_v2.md`).
  2. If that name already exists in `trash/`, append `_2`, `_3`, … before the extension.
  3. Write the new version at the original path. If the file has a `版` line, bump it (v2 → v3 …).
  4. Add a row to the table in `trash/README.md` (date, trashed path, original path, reason, replaced by).
- When a file is no longer needed at all, do step 1 and step 4 only.
- Files in `trash/` are never edited, renamed, or deleted. The only exception: `trash/README.md` may be appended to (new rows only) without trashing it first.
- If a task seems to require deletion (e.g. the user explicitly says "完全に削除して"), confirm with the user before doing anything.

## Rule 2: Confidentiality

`owner_notes.md`, `dev_survey_results.md`, `handoff.md`, and `payments.md` are for ぷらぐら only (`payments.md` is the reward ledger; never write payment destinations such as PayPay IDs, phone numbers, or bank accounts in it; `dev_survey_results.md` holds members' individual answers; `handoff.md` summarizes the current state, including confidential items).

Refer to members by initials (e.g. KY, IH, FT, IT) in this repository, not by full names.

**Never in member-facing material:**
- ずんだ社 / "ずんだ" / "Zunda" and any plan to start a company
- Who owns the business, and that profits are kept by the owner and not shared
- The owner's overall budget or plans beyond December (except the general aim of a public release, below)

**OK to tell members** (ぷらぐら decided to share these):
- Members may be paid if the project goes well (conditions to be presented later)
- The owner pays for paid AI tools (Claude Code etc.) used for the project
- The owner may lend MacBooks for development
- The project aims to release the app to the general public eventually (announced to the member group LINE on 2026-12-10). The timing, pricing, and any company plans stay owner-only

Member-facing material: `project.md`, `dev_survey.md`, `kickoff.md`, `feature_discussion.md`, `alpha_spec.md`, `marketing_alpha.md`, `beta_invite.md`, `beta_agreement.md`, `beta_spec.md`, `beta2_invite.md`, `beta2_recruit.md`, `beta2_agreement.md`, `beta2_features.md`, `beta2_spec.md`, `beta_consent_draft.md`, `beta_recruit_draft.md`, `beta_end_survey.md`, `beta2_tester_recruit.md`, `app_repo_drafts/`, `recruit*`, and anything written for project members or for the app's codebase. If unsure whether something is member-facing, ask.

## Rule 3: Source priority

- Decisions ぷらぐら has made in conversation take priority over everything else; reflect them in the documents.
- For roles and activity conditions, the recruiting materials (`recruit.md`, `recruitdocument.pdf`, `recruitslide.pdf`) take priority over brainstorm notes.

## Files

| Path | Purpose |
| --- | --- |
| `project.md` | Project overview (member-facing) |
| `kickoff.md` | Kickoff meeting agenda and proposed December goals (member-facing) |
| `dev_survey.md` | Survey for developer applicants, LINE-ready (member-facing) |
| `feature_discussion.md` | Feature comparison with Structured and new feature ideas, for discussion (member-facing) |
| `alpha_spec.md` | Alpha development spec for developers: screens, logic, AI I/O, tasks, flow (member-facing; copy to the app repo to share) |
| `marketing_alpha.md` | Alpha-week work plan for marketing members (member-facing) |
| `beta_invite.md` | Beta invitation: goals, schedule, roles, reward conditions, what to reply. Given to members when asking whether they continue (member-facing) |
| `beta_agreement.md` | One-page agreement for members who continue into the beta: reward, rights to deliverables, confidentiality, leaving (member-facing) |
| `beta2_invite.md` | Invitation to beta2 for people who showed interest in Rism after the 12-10 announcement, including November members (2026-12-14 to 2027-01-24): goal, development and marketing work, schedule (new testers from 01-04, updates on 01-11 and 01-18), roles, reward summary, what to reply by 12-14 (member-facing). Sent together with `beta2_agreement.md` |
| `beta2_recruit.md` | Wider recruitment for beta2 members (OK to post to the club group LINE or outside the club): a short plain-text post, then details (what Rism is, history, goal, work, schedule 12-21 to 01-24, reward, support, how to apply by 12-18). No November reward talk (member-facing) |
| `beta2_agreement.md` | Agreement for members who join the development from 2026-12-14 to 2027-01-24 ("beta2"; members may stop after any week): work via Issues, owner owns all files, 24-hour first reply, 4,000 yen per qualifying week, rights, confidentiality, leaving (member-facing). Do not write what beta2 is for (e.g. a public beta) in member-facing material |
| `beta2_features.md` | Feature list for beta2: what the private beta already has, features F1–F18 with importance, difficulty and timing (the 01-04 build, the 01-11 and 01-18 updates, later), what beta2 does not do, UX vs visual design, schedule (feature cutoff 12-29) (member-facing; no pricing). Draft until the owner decides it before 12-20, reviewed after the 12-20 survey |
| `beta2_spec.md` | beta2 development spec (member-facing; goes to the app repo as `docs/beta2_spec.md`, from which the app repo's Claude writes Issues). Builds on `beta_spec.md` (v23) except where it says it replaces it. v2 (2026-12-12) covers all of beta2: the 01-04 build (F2, F3, F4, F5 incl. 6th period and Saturday, F9, and F8 if possible), the 01-11 update (F6, F7, F10, F11, F15 stage 1), the 01-18 update (F12, F13, F14) and later work (F16, F17, F15 stage 2, F18). v5 (2026-12-14) added the AI comparison test (3.7: Gemini vs Claude, the owner decides by 12-22 whether to switch). Revised again if the 12-20 survey changes things. Master copy is here, same flow as `beta_spec.md`. v9 and v10 (2026-12-21: the negotiation AI switches to Claude Haiku 5.5 from the 01-04 build; a safety build 11/12 on 12-25 to 12-26 before builds 13/14 on 12-30; consent text v10) were written in the app repo; v10 was copied here on 12-23 unchanged. Before editing, check the app repo's version line |
| `beta_spec.md` | Beta development spec for developers: what to build, owners, schedule, data, rules (member-facing; copy to the app repo to share). **v12–v17 were edited only in the app repo (v17 is copied to `trash/2026-12-10_beta_spec_v17.md`; v12–v16 are not in this repo). From v18 (2026-12-10) the master copy is here again (v19 of 2026-12-10, written in the app repo, was copied here on 12-12; v20–v22 were also written in the app repo, and v22 was copied here on 12-14, kept as `trash/2026-12-14_beta_spec_v22.md`, before v23 was made here): edit it here, then the owner downloads it and has the app repo's Claude replace `docs/beta_spec.md` without changing a character. Before editing, ask the owner whether the app repo's version line still matches this copy's** |
| `beta_consent_draft.md` | Draft of the beta consent text (S0 screen), consent form, and privacy policy for testers (member-facing; IH checks the technical parts, then it goes to the app repo's `hosting/public/privacy.html`) |
| `beta_recruit_draft.md` | Draft of the beta tester recruitment: group LINE message for the club, application form items, individual follow-up with the tester number (member-facing; MH revises it; the group message goes to the 71-person club LINE, so nothing owner-only) |
| `beta_end_survey.md` | End-of-private-beta survey for testers (Google Form, made by the owner): purpose, schedule (send 12-24, deadline 12-28, tally 12-29, all email contact done by 12-30 because tester emails are deleted by 12-31), form settings (tester number, no email), questions, the email to testers, how to tally (tester-facing; no willingness-to-pay question, decided 12-23) |
| `app_repo_drafts/` | Drafts of files for the app repo (`app_CLAUDE.md` → `CLAUDE.md`, `app_AGENTS.md` → `AGENTS.md`, `app_README.md` → `README.md`). Member-facing. Prefixed with `app_` so they are not loaded as this repo's instructions. Keep `app_CLAUDE.md` and `app_AGENTS.md` identical except the title line |
| `payments.md` | Reward ledger: who, which weeks, amount, method, paid date (owner-only; no payment destinations) |
| `handoff.md` | Current-state summary for starting a new chat (owner-only). Read it right after this file. Update it when the state changes significantly |
| `owner_notes.md` | Owner-only notes (confidential) |
| `dev_survey_results.md` | Developer survey answers and analysis (owner-only) |
| `recruit.md`, `recruitdocument.pdf`, `recruitslide.pdf` | Recruiting materials |
| `share/` | PDFs for members, generated from `project.md` and `kickoff.md` (kickoff's owner checklist is left out) |
| `beta2_tester_recruit.md` | Recruitment of testers for the January test (01-04 to 01-24): the group LINE post (12-24), the new application form (deadline 12-29; asks for the December tester number to keep it), the tester-number email, what the 01-04 email holds, how to send (tester-facing; the post goes to the 71-person club LINE, so nothing owner-only; no names of 01-11/01-18 features) |
| `scripts/beta_tester_mail.gs` | Google Apps Script the owner pastes into the beta application form's response sheet: assigns 3-digit tester numbers and emails each applicant from the project Gmail (steps in `beta_recruit_draft.md` 5). No tester data in the repo |
| `scripts/beta2_tester_mail.gs` | The January version of the script above, for the new application form: numbers from 201, reuses a December number (101 to 199) if the applicant gives one, no "before" form (steps in `beta2_tester_recruit.md` 5). No tester data in the repo |
| `scripts/beta_end_survey_form.gs` | Google Apps Script that creates the end-of-private-beta survey form (sections and A3 branching) from `beta_end_survey.md` v4; the owner runs it at script.google.com from the project Gmail. Keep it in step with `beta_end_survey.md` |
| `scripts/build_share_pdfs.mjs` | Builds `share/`. Run: `NODE_PATH=/opt/node-tools/node_modules node scripts/build_share_pdfs.mjs` |
| `trash/` | Old versions and retired files. See `trash/README.md` |

## Regenerating `share/`

- After changing `project.md` or `kickoff.md`, offer to regenerate the PDFs.
- Rule 1 applies: before regenerating, move the existing PDFs to `trash/` with `git mv` and log them.
- Never put owner-only content in `share/`. After building, check the PDF text (`pdftotext`) for "ずんだ" / "Zunda" and for owner-only sections.
