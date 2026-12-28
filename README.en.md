# PocketLab · Texas Hold’em Trainer

[简体中文](./README.md) · **English**

[Play PocketLab](https://tanhjk728.github.io/pocketlab/)

Practice no-limit Texas Hold’em in your browser with play chips. Select **New Game** (新牌局) to start a cash game or tournament with 2–10 players, including you. Pick your opponents from a roster of 10 or let PocketLab seat them at random.

The game interface is in Chinese. The labels in parentheses below match the controls at the table.

- Show your opponents’ names and avatars or practice anonymously. During play, you see your own hole cards, the board, and any cards revealed at showdown.
- The **Equity Calculator** (胜率助手) estimates your share of the pot against random hands. Explore all 169 starting hand classes and see how likely you are to finish with each hand type.
- Review your decisions and pot odds after each hand. Select **End Session** (结束本场) to see every player’s hole cards, opponent profiles, and which bets were bluffs.

## Five practice modes

Start anywhere. Going back to the lobby pauses your current table until you return on the same page.

| Mode | How it works |
| --- | --- |
| [Academy](https://tanhjk728.github.io/pocketlab/#academy) | Choose six beginner lessons or six advanced ones. Make one decision per lesson, read the explanation and retry. |
| [Detective](https://tanhjk728.github.io/pocketlab/#detective) | Read four anonymous teaching examples, identify a style, then assign fold, call and raise probabilities. The target averages the base strategy over 1,081 equally likely river holdings. Each percentage point you need to reassign costs one point. Style identification is scored separately. |
| [Rivalry](https://tanhjk728.github.io/pocketlab/#rivalry) | Pick any opponent. Play 20 hands heads-up with 5/10 blinds, 1,000 starting chips and automatic rebuys. Net chips decide the match. Leaving early preserves learning from completed hands without awarding a win. |
| [What If](https://tanhjk728.github.io/pocketlab/#whatif) | Try the example or select a decision in hand review. Compare actions on batches of 600 matched deals. Pause, add samples, enter a legal raise size or change the comparison baseline. |
| [Challenge](https://tanhjk728.github.io/pocketlab/#challenge) | Five shared decisions refresh at midnight UTC. First answers earn up to 20 points each. Practice keeps the first score intact. Share a date-only link or copy a score with the link and a correct-answer grid. |

What If uses only the information available before the decision. Unknown cards are uniform. Opponents take one of ten base profiles and your later actions use the balanced profile. Net chips are measured from that decision onward. ± indicates one standard error. The estimates depend on these assumptions and exclude tournament placement.

Progress stays on your device, including up to 30 daily sets. Rivalry has its own cross-session record and gradually decaying memory. In Review History, clear mode progress (including rivalry scores), saved reviews or agent memory (including rivalry memory) independently.

## How opponents adapt

The table opens in light mode. The moon or sun button switches themes and remembers your choice on this browser. Dealing, chip transfers and character reactions respect your reduced motion preference.

Each opponent keeps 15 personality traits. The learning model uses public actions and normal showdowns. It runs locally without an AI service. Each agent sees only its own hole cards during a hand.

| Model | Opponents | What they learn |
| --- | --- | --- |
| A · Experience | Hugo, Nora, Max, Leo | Tendencies such as how often you fold to their bets |
| B · Inference | Mia, Kai, Iris | Patterns by position, betting round, board and size, with broader estimates when samples are small |
| C · Mind game | Theo, Luna, Zoe | How you might respond to their public image, compared with your usual play and your responses to others |

After the flop, Tier C estimates how often you will fold, call or raise. If you fold less often, Theo distinguishes calls from raises, Luna adjusts when she slow-plays strong hands, and Zoe varies her bet sizes. Frequent folds can encourage more bluffs. Each opponent's personality and adaptability limit these changes.

Tier C can start learning from at least two eligible hands, including public responses to other bettors. Each agent estimates whether you will continue, then how often you will raise if you continue. When raising is unavailable, its probability is zero and that response is excluded from trend evidence.

The agent looks for a break between earlier habits and recent behavior. It compares similar prices and draws on a broader sample when evidence is sparse. Responses to other players help set prices. A read that you are specifically countering one agent requires direct evidence. Heads-up play supplies no new peer observations.

### Inside Their Mind

End a session, then select **Decision Review** (读心复盘) in the summary, an opponent profile, or an individual hand. Try a six-player table with Theo, Luna and Zoe to see all three views. Compare **Original** (原始性格) and **Memory** (交手记忆) for every opponent. Tier C adds **Mind Game** (心理博弈). The last view available for that opponent is the one used in play.

The comparisons share the same game state, equity estimate and temporary mood. Switch views to compare the opponent's action and sizing probabilities. With enough observations, Tier C shows how your recent play compares with earlier responses and your play against others. Where a heads-up bet or raise is legal, the review shows a reference price and how likely the agent thought you were to fold, call or raise. Evidence strength is a heuristic score. It does not measure predictive accuracy. Clearing memory leaves these decision-time snapshots intact. Table observations (同桌观察) shows how many hands came from each source and what would change if the agent ignored responses to other bettors. The session summary can jump to the decision most affected by peer evidence. New reviews highlight a clear shift only when the model finds a break and a single change explanation has at least 75% of the weight. Tier C compares responses to other bettors across the same breakpoint. If the middle period differs from both ends and recent play resembles the earlier pattern, the review shows all three periods and the prediction discounts the intervening play. Older reviews retain the explanations captured at the time.

Choose a memory mode under **New Game** (新牌局).

| Mode | How opponents use past hands |
| --- | --- |
| Gradual forgetting (渐进遗忘, default) | Recent hands count more. Every 40 hands you play with an opponent, the weight of that opponent’s earlier observations drops by half. |
| Permanent memory (永久记忆) | All observations count equally. This mode shares local statistics with gradual forgetting and retains them until you clear the data. |
| Session only (单场记忆) | Opponents learn only from the current session. Starting a new table resets this memory. These hands do not affect cross-session statistics. |

## Local storage

Refreshing or closing the page ends an active session. Opponent memory stores summary statistics and updates only after each hand. Tier C tracks three price bands, separating responses to the agent from those to other opponents. Two additional pooled summaries count a hand once across all prices, giving priority to direct interaction. Each series holds up to eight recent blocks and six older reference blocks of up to four eligible hands each. Existing summaries carry over. Missing reference blocks accumulate during future play. Saved session reviews include all hole cards and actions. Players who use the same browser profile share these records.

Open **Review History** (复盘记录) to check estimated storage use, turn off saving new reviews, or clear reviews and opponent memory independently. PocketLab limits saved reviews to about 1 MB. If a new review would exceed that limit, existing reviews stay intact and the latest session is available temporarily on the current page. Clearing opponent memory gives you a fresh start. Opponents never rebuild their memory from saved reviews.

To keep a classic table session temporary, choose **Session only** and turn off **Save new reviews** (保存新复盘).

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
| `docs/studio.js`, `docs/lessons.js`, `docs/detective.js`, `docs/whatif.js` | Lobby, rivalry records, courses, daily sets, detective cases and scenario comparisons |
| `docs/pocketlab.js` | Session management, interface, local storage and reviews |

For the new modes, run `node tests/studio.cjs`, `node tests/lessons.cjs`, `node tests/detective.cjs` and `node tests/whatif.cjs`.

The deterministic checks use fixed examples. Run `node tests/bots.cjs`, `node tests/learning.cjs`, `node tests/mind.cjs`, `node tests/adaptation.cjs` and `node tests/observation.cjs`.

Preview changes locally and inspect `git diff`. Stage only files you intend to publish. After pushing to `main`, check the repository’s **Actions** tab for deployment progress.

```sh
git add -- docs tests README.md README.en.md
git diff --cached --stat
git commit -m "Update PocketLab"
git push origin main
```
