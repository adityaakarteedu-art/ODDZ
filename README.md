# ODDZ

ODDZ is a daily comparison game. Each question gives you two choices and 15 seconds to decide which quantity or probability is higher. After you answer, the game reveals the values and shows how many points you earned.

## Play offline with one file

1. Sign in to GitHub with access to this private repository and open [ODDZ-Offline.html](ODDZ-Offline.html).
2. Click **Download raw file** above the file contents. Save it with the `.html` extension.
3. Double-click the downloaded file to open it in a modern browser. Select **Play today’s challenge**.

The file is **477,180 bytes** (under 1 MB). It includes Daily Five, all 200 Practice comparisons, fonts, artwork, sound effects, and a browser-local leaderboard. It runs without an internet connection, a server, or any other files. Reopen the same file in the same browser profile to resume your progress.

## Run with a shared leaderboard

Use a modern browser on Windows, macOS, or Linux. Install Node.js LTS to run the game with a leaderboard shared by players using the same server. The server uses built-in Node.js modules, so you can start it without `npm install` or a build step. [Download Node.js](https://nodejs.org/en/download)

1. Sign in to a GitHub account with access to the private repository. Choose **Code → Download ZIP**, then extract the entire archive. [Open the ODDZ repository](https://github.com/adityaakarteedu-art/ODDZ)
2. Open PowerShell or Terminal in the extracted folder that contains `server.cjs`.
3. Start the server.

   ```sh
   node server.cjs
   ```

4. Open [http://127.0.0.1:8080](http://127.0.0.1:8080) in your browser, select **Play today’s challenge**, and enter a display name on your first visit.

Keep the terminal open while playing. Press `Ctrl+C` in that terminal to stop the server.

### Get the files with Git

If you have Git installed, you can clone the repository and start the server from the same terminal. [Install Git](https://git-scm.com/install/)

```sh
git clone https://github.com/adityaakarteedu-art/ODDZ.git
cd ODDZ
node server.cjs
```

## How to play

1. **Daily Five.** Play five comparisons selected for your computer’s local calendar date. Players on the same calendar date get the same questions. A new round becomes available at local midnight.
2. **Choose A or B.** Click or tap the option with the higher number. On a keyboard, use `Tab` to focus a choice and `Enter` or `Space` to select it. The current question’s timer keeps running if you switch tabs or close the page.
3. **See the answer.** Review the revealed values, points earned, and running total. Select **Next comparison** to continue or **See results** after the last answer.
4. **Open Practice.** Finish Daily Five to unlock a shuffled deck of all 200 comparisons. The bank covers unusual facts, food and crops, space, and food systems and aquatic life. Practice progress is saved and can be restarted from the game.

### Scoring

| Event | Points |
| --- | --- |
| Correct answer | 120 |
| Time bonus for a correct answer | 4 per remaining second, rounded up, up to 60 |
| Streak bonus | 0, 10, 20, 30, then 40 for each consecutive correct answer |
| Incorrect answer or timeout | 0 and the streak resets |

Daily Five tops out at **1,000 points**. Practice uses the same scoring across its full deck.

### Progress and leaderboard

The browser saves your display name, Daily Five and Practice progress, and best daily score. Reopen the game in the same browser profile and at the same address to resume.

When you run `server.cjs`, the homepage leaderboard ranks the best Daily Five score submitted by each browser profile to that server. Ties favor the score earned first. The server saves entries to `.oddz-leaderboard.json` in the folder where you launched it unless you set `ODDZ_LEADERBOARD_FILE` to another path.

### If the game won’t open

- **`node` is missing.** Install Node.js LTS, then open a new terminal and run `node --version`.
- **Node can’t find `server.cjs`.** Open your terminal in the extracted project folder that contains the file.
- **Port 8080 is already in use.** Run `$env:PORT = '8081'; node server.cjs` in PowerShell, or `PORT=8081 node server.cjs` in a macOS or Linux shell. Then open [http://127.0.0.1:8081](http://127.0.0.1:8081).

## Rebuild the offline edition

From the root of a complete checkout, run `node scripts/build-offline.cjs`. The script embeds the game and its assets into `ODDZ-Offline.html` and enforces a strict limit of 1,000,000 bytes.

## Project files

| Path | Contents |
| --- | --- |
| [`ODDZ-Offline.html`](ODDZ-Offline.html) | Standalone offline game |
| [`index.html`](index.html) | Homepage, rules, and leaderboard |
| [`ODDZ-Playable.html`](ODDZ-Playable.html) | Daily Five and Practice screens, timer, and saved progress |
| [`brand/questions.js`](brand/questions.js) | 200 comparisons and daily question selection |
| [`brand/scoring.js`](brand/scoring.js) and [`brand/leaderboard.js`](brand/leaderboard.js) | Points calculation and browser-side leaderboard handling |
| [`server.cjs`](server.cjs) | Dependency-free Node.js server and leaderboard API |
| [`brand/`](brand/) and root MP3 files | Styles, fonts, branding, and audio cues |
| [`review.html`](review.html) and [`hero/`](hero/) | Design study and its 3D scene and assets |
| [`version/`](version/) and [`animbackgroundinspo/`](animbackgroundinspo/) | Earlier prototypes and background experiments |
| [Game design notes](ODDZ-GAME-DESIGN-7e7e99bd.md), [question library](oddz_question_library_sorted.txt), and [reference PDF](ODDZ.pdf) | Design and question authoring material |
