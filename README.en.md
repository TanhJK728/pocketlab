# PocketLab · Texas Hold’em Trainer

[简体中文](./README.md) · **English**

[Play PocketLab](https://tanhjk728.github.io/pocketlab/)

Practice no-limit Texas Hold’em in your browser with play chips. Select **New Game** (新牌局) to start a cash game or tournament with 2–10 players, including you. Pick your opponents from a roster of 10 or let PocketLab seat them at random.

The game interface is in Chinese. The labels in parentheses below match the controls at the table.

- Show your opponents’ names and avatars or practice anonymously. During play, you see your own hole cards, the board, and any cards revealed at showdown.
- The **Equity Calculator** (胜率助手) estimates your share of the pot against random hands. Explore all 169 starting hand classes and see how likely you are to finish with each hand type.
- Review your decisions and pot odds after each hand. Select **End Session** (结束本场) to see every player’s hole cards, opponent profiles, and which bets were bluffs.

## How opponents adapt

Each opponent has 15 fixed traits that shape their playing style. They adjust their strategy based on public actions they observe at your table. For example, if you often fold to one opponent’s flop continuation bets, that opponent becomes more likely to keep applying pressure. With fewer observations, the adjustments are smaller. After the session, open **Opponent Profiles** (对手档案) to see what changed.

Choose a memory mode under **New Game** (新牌局).

| Mode | How opponents use past hands |
| --- | --- |
| Gradual forgetting (渐进遗忘, default) | Recent hands count more. Every 40 hands you play with an opponent, the weight of that opponent’s earlier observations drops by half. |
| Permanent memory (永久记忆) | All observations count equally. This mode shares local statistics with gradual forgetting and retains them until you clear the data. |
| Session only (单场记忆) | Opponents learn only from the current session. Starting a new table resets this memory. These hands do not affect cross-session statistics. |

## Local storage

Refreshing or closing the page ends an active session. Long-term opponent memory stores only aggregate counts and updates after each hand. Saved session reviews include all hole cards and actions. Players who use the same browser profile share these records.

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
| `docs/style.css` | Table styling and mobile layout |
| `docs/pocketlab.js` | Hand evaluation, precomputed equity tables, dealing, opponent decisions, interface, and session reviews |

Preview changes locally and inspect `git diff`. Stage only files you intend to publish. After pushing to `main`, check the repository’s **Actions** tab for deployment progress.

```sh
git add -- docs/index.html docs/style.css docs/pocketlab.js
git diff --cached --stat
git commit -m "Update PocketLab"
git push origin main
```
