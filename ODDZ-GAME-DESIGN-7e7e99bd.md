# Oddz game design

Oddz is a daily comparison game built for the 1 MB challenge. Everyone gets the same five rapid-fire questions for a given challenge date. Players choose which of two probabilities or quantities is higher, then get a score they can share and an answer recap. The entire game works offline.

## The daily round

1. **Welcome.** Show the Oddz name and a clear **Start today’s challenge** button. If today’s round is already complete, offer today’s result.
2. **Get ready.** Run a three-second countdown before revealing the first question. The countdown runs outside the answer timer.
3. **Compare.** Show two choices side by side, the question number, and the remaining time. Use **Which is higher?** for the first release. The player taps the higher probability or larger quantity. A timeout counts as incorrect. Advance through five questions.
4. **Review.** Show the total score and number correct. For each question, show both options, what the player picked or whether time expired, the correct answer, and the actual values or estimates. Keep the values hidden during play so the recap delivers the reveal.
5. **Share.** Provide a copyable result such as `Oddz #042 · 700 pts · 4/5 · 🟩🟩🟥🟩🟩`. Include the challenge identifier, score, and answer pattern so people can compare rounds without seeing the answers. No account or online leaderboard is required.
6. **Return tomorrow.** Save completion and the result locally. The next challenge unlocks at the daily rollover. Missing a day has no effect on which questions appear today.

One scored attempt per day is the working design. What happens when a player closes the game mid-round is still open.

## Timing and scoring

Each question has a **15-second timer**. Scoring uses integer points in Daily Five and Practice.

| Event | Points |
| --- | ---: |
| Correct answer | 120 |
| Time bonus for a correct answer | 4 per second remaining, rounded up, up to 60 |
| Consecutive correct answers | 0, 10, 20, 30, then 40 extra per answer |
| Incorrect answer or timeout | 0 and resets the streak |

A correct answer within the first second earns the full time bonus. The streak bonus stays at 40 from the fifth consecutive correct answer onward. Daily Five has a maximum of **1,000 points**. Saved answers from before the scoring update receive points for accuracy and streaks when the answer order is available. An old leaderboard entry with only a correct-answer count receives 120 points per correct answer.

After each answer, show the points earned, any time bonus included in those points, and the running total. Show Daily Five results out of 1,000 above the correct and incorrect cards.

## Question bank and difficulty

Start with around 50 entries. A bank of 100 is a possible expansion. Give each entry a stable identifier, a concise prompt, a comparison type, a comparable value, and an answer explanation. Keep source references and assumptions with the authoring data. Bundle the figures and context needed to understand each answer offline.

- Compare probabilities with probabilities. Define the event, population or timeframe, and relevant assumptions. Normalize values to a common scale.
- Compare quantities with compatible quantities and normalize units where needed. The number of ants on Earth and the number of stars in the Milky Way are both counts. The recap should identify estimated figures and give enough context to understand them.
- Remove exact ties and pairs whose ordering could reasonably reverse within the uncertainty of the estimates. Keep close comparisons when the ordering is defensible. Mix approachable and harder questions across the schedule.

### Existing question library

The playable bank contains 200 comparisons across four categories. Practice includes all 200. The expanded bank enters the Daily Five selection pool on December 1, 2026. The text library includes sources for the 100 new questions.

The project’s ODDZ.pdf contains 50 prewritten comparisons with an answer key and difficulty ratings. The four categories are The World Is Weird, Food & Crops, Space Is Ridiculous, and Food Systems & Aquatic Life. Use it as an editorial starting point. Fifty finished comparisons can fill up to 10 daily rounds before curation. The longer-run schedule needs a separate bank of reusable entries and validated pairs.

The library proposes two medium, two hard, and one very hard question per round. Treat that as a candidate difficulty mix and check that the curated schedule can support it. Verify each working figure, reference year, definition, source, and answer key before shipping. For example, the surface-gravity versus escape-velocity entry lists an answer that disagrees with the order of its displayed figures. Keep source URLs and verification dates in the authoring data, retain enough precision to distinguish close values, and refresh time-sensitive figures periodically.

## Fixed daily schedule

Bundle the schedule with the game. Each challenge date determines five specific pairs, their order, and which option appears on the left. Use each unordered pair at most once across the schedule. A fresh installation can derive today’s round from the bundled start date and the current date without needing local play history.

The 245-day and 990-day estimates assume every pair is eligible. Separate pools, incompatible units, and difficulty curation can all shorten the schedule.

| Entry mix | Eligible pairs before curation | Complete five-question days |
| --- | ---: | ---: |
| 50 mutually comparable entries | 1,225 | 245 |
| 25 probability entries and 25 mutually comparable quantity entries | 600 | 120 |
| 100 mutually comparable entries | 4,950 | 990 |
| 50 probability entries and 50 mutually comparable quantity entries | 2,450 | 490 |

Midnight UTC is the proposed rollover so the challenge changes at the same moment for everyone. The launch date, final mix of entries, and what the game shows after the last bundled round remain open.

## Visual and interaction direction

Visual quality is a first-release requirement. Oddz should feel like a finely typeset daily puzzle with a distinct identity. Put most of the design effort into the comparison screen, which players use five times per round. Use one expressive display typeface, highly legible question copy, a restrained palette, and generous spacing.

- **Welcome.** Give the wordmark and start button a strong composition. Keep the supporting copy brief.
- **Comparison.** Give both options equal visual weight and comfortable tap areas. Keep the timer and progress in predictable positions. Test with real prompts at narrow phone widths so long text stays readable under time pressure.
- **Motion.** Make the countdown crisp, register a tap instantly, and transition cleanly between questions. Keep the layout stable during feedback and respect reduced-motion preferences.
- **Results.** Give the score and the revealed comparison values visual weight. Distinguish correct answers, incorrect answers, and timeouts with symbols or text alongside color.
- **Controls.** Design for one-handed mobile play and support keyboard selection and visible focus on desktop.

## Offline release and size budget

A lightweight web game is the working delivery approach. Bundle the interface, question data, schedule, fonts, and visual assets. Playing the round, scoring, reviewing the answers, and unlocking tomorrow’s challenge must all work without network access once the player has the release. Store completion and results locally. Make the share summary available as plain text.

Aim for a **500 KB complete release**, with **under 1 MB** as the hard requirement. CSS, a bundled font, and small visual assets leave room to make the interface polished. The estimate of about 10 KB for 100 entries is provisional and depends on the wording and explanations that ship. Measure the actual release artifact with all dependencies and assets included. The delivery format and exact artifact to measure remain open.

## Possible addition

A streak across days could track participation, perfect rounds, or consecutive correct answers carried between rounds. Decide what behavior it should reward before adding it. The launch scoring already rewards consecutive correct answers within a single round.