# PocketLab · Texas Hold’em Trainer

[简体中文](./README.md) · **English**

[Play PocketLab](https://tanhjk728.github.io/pocketlab/)

Practice no-limit Texas Hold’em in your browser with play chips. Select **New Game** (新牌局) to start a cash game or tournament with 2–10 players, including you. Pick your opponents from a roster of 10 or let PocketLab seat them at random.

The game interface is in Chinese. The labels in parentheses below match the controls at the table.

- Show your opponents’ names and avatars or practice anonymously. During play, you see your own hole cards, the board, and any cards revealed at showdown.
- The **Equity Calculator** (胜率助手) estimates your share of the pot against random hands. Explore all 169 starting hand classes and see how likely you are to finish with each hand type.
- Review your decisions and pot odds after each hand. Select **End Session** (结束本场) to see every player’s hole cards, opponent profiles, and which bets were bluffs.

## How opponents adapt

The table opens in light mode. The moon or sun button switches themes and remembers your choice on this browser. Dealing, chip transfers and character reactions respect your reduced motion preference.

Each opponent keeps 15 personality traits. The learning model uses public actions and normal showdowns. It runs locally without an AI service. Each agent sees only its own hole cards during a hand.

| Model | Opponents | What they learn |
| --- | --- | --- |
| A · Experience | Hugo, Nora, Max, Leo | Tendencies such as how often you fold to their bets |
| B · Inference | Mia, Kai, Iris | Patterns by position, betting round, board and size, with broader estimates when samples are small |
| C · Mind game | Theo, Luna, Zoe | How you might respond to their public image, compared with your usual play and your responses to others |

Theo tests whether you call him down more often. Luna adjusts traps to her table image. Zoe varies bet sizes to make hand strength harder to infer. They can misread you. When betting after the flop, agents compare legal sizes from roughly a third of the pot to 135% using a one-step estimate of what happens if the opponent folds or continues.

### Inside Their Mind

End a session, then select **Decision Review** (读心复盘) in the summary, an opponent profile, or an individual hand. Try a heads-up table with Theo to see all three views. Compare **Original** (原始性格) and **Memory** (交手记忆) for every opponent. Tier C adds **Mind Game** (心理博弈). The last view available for that opponent is the one used in play.

The comparisons share the same game state, equity estimate and temporary mood. Each decision saves a compact probability snapshot. These probabilities describe the bot's strategy. Hypothesis weights show how well competing explanations fit observations. A new opponent may have too little evidence to change its play. Older reviews stay readable without the new comparisons.

Choose a memory mode under **New Game** (新牌局).

| Mode | How opponents use past hands |
| --- | --- |
| Gradual forgetting (渐进遗忘, default) | Recent hands count more. Every 40 hands you play with an opponent, the weight of that opponent’s earlier observations drops by half. |
| Permanent memory (永久记忆) | All observations count equally. This mode shares local statistics with gradual forgetting and retains them until you clear the data. |
| Session only (单场记忆) | Opponents learn only from the current session. Starting a new table resets this memory. These hands do not affect cross-session statistics. |

## Local storage

Refreshing or closing the page ends an active session. Long-term opponent memory stores only summary statistics and hypothesis scores and updates after each hand. Saved session reviews include all hole cards and actions. Players who use the same browser profile share these records.

Open **Review History** (复盘记录) to check estimated storage use, turn off saving new reviews, or clear reviews and opponent memory independently. PocketLab limits saved reviews to about 1 MB. If a new review would exceed that limit, existing reviews stay intact and the latest session is available temporarily on the current page. Clearing opponent memory gives you a fresh start. Opponents never rebuild their memory from saved reviews.

To keep a practice session temporary, choose **Session only** and turn off **Save new reviews** (保存新复盘).

The game has no accounts, ads, or third-party analytics scripts. The hosting provider handles ordinary web requests.

## Local preview

Run this command from the repository root, then [open the local table](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

## Publishing updates

GitHub Pages publishes the `docs/` directory from the `main` branch. No dependencies or build step are required.

| File | Contents |
| --- | --- |
| `docs/index.html` | Page structure and resource loading policy |
| `docs/style.css`, `docs/room.css`, `docs/room.js` | Table layout, themes and animation |
| `docs/engine.js` | Hand evaluation, precomputed equities and dealing |
| `docs/bots.js`, `docs/learning.js` | Strategy, bet sizing and public observations |
| `docs/mind.js`, `docs/mind.css` | Decision snapshots and review styles |
| `docs/pocketlab.js` | Session management, interface, local storage and reviews |

The deterministic checks use fixed examples. Run `node tests/bots.cjs`, `node tests/learning.cjs` and `node tests/mind.cjs`.

Preview changes locally and inspect `git diff`. Stage only files you intend to publish. After pushing to `main`, check the repository’s **Actions** tab for deployment progress.

```sh
git add -- docs tests README.md README.en.md
git diff --cached --stat
git commit -m "Update PocketLab"
git push origin main
```
