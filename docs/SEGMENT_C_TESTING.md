# Segment C manual checks

Owner: C. Prepared December 3, 2026. Deployed URL: pending.
All cases below are **pending**; no manual browser or deployed tests were executed.
Copy these cases into A's shared TESTING.md during integration without replacing
existing evidence. For each execution record URL, date, device, and actual result.

| ID | Steps | Expected result | Actual result |
| --- | --- | --- | --- |
| C01 | Finish five trials at a deployed URL | Five times, local median, real preview response | Pending |
| C02 | Click during WAIT | False-start count increases; trial repeats | Pending |
| C03 | Hold Space through a trial | No repeated transitions from key repeat | Pending |
| C04 | Use pointer then Space without releasing pointer | One action counted until release | Pending |
| C05 | Switch tabs during WAIT, then return | Trial cancelled; explicit retry needed | Pending |
| C06 | Switch tabs after GO, then return | Trial cancelled; previous valid results retained | Pending |
| C07 | Restart while waiting | Timer cleared; no stale GO appears | Pending |
| C08 | Wait over two seconds after GO before responding | Out-of-range explanation; no valid trial added | Pending |
| C09 | Finish while preview route returns error | Local result retained; readable error and retry | Pending |
| C10 | Retry verification after network recovery | Real response displayed; test payload preserved | Pending |
| C11 | Restart during slow verification | Old response cannot change the new test | Pending |
| C12 | Play at 375px phone width | No horizontal overflow; controls usable | Pending |
| C13 | Play at laptop width | Layout and trial list readable | Pending |
| C14 | Tab to play area and complete with Space/Enter | Focus visible; full flow accessible | Pending |
| C15 | Activate with a screen reader | Explicit WAIT/GO/result labels; button activation works | Pending |
| C16 | Finish practice as a guest | No account save claimed or performed | Pending |

Automated evidence: `tests/game.test.cjs` passed via Node REPL on December 3,
2026. This uses controlled clocks, simulated elements and mocked API responses.
It checks scoring/payload, false starts, range rejection, cancellation, duplicate
input prevention, verification failure and stale responses. It is not manual
deployed evidence. Browser preview was blocked by unavailable browser access host.
