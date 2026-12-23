# BotArena — a replayable duel arena for autonomous bots

![make.fun bounty](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)
![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/xyg-lgtm/make-fun-botarena/rank.svg)
![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/xyg-lgtm/make-fun-botarena/reward.svg)

Entered in [Build BotArena: a replayable duel arena for autonomous bots](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b) on make.fun.

## What it is

Two autonomous bots compete for delivery orders in a sealed-bid duel. A low bid can win the next order, but spending capacity early can leave a bot unable to take a more profitable delivery later.

Each run has 30 orders. Each order has a size of 1–5 units and a price ceiling of 8–28. Both bots start each run with 24 units of capacity. Delivery costs 3 per unit.

For each order, both bots independently bid a total price or pass. A bot must have enough capacity for the whole order. A valid bid is an integer strictly above the delivery cost and at or below the ceiling. The lowest valid bid wins, with Seat 1 winning ties. If neither bid is valid, the order goes unfilled.

The winner spends capacity equal to the order size and earns the bid minus the delivery cost. For example, winning a 4-unit order at 17 uses 4 capacity and earns 5 profit.

The bots play the same sequence twice, swapping seats for the second run. The higher combined profit wins the duel.

## How to open

From the repository root, start any static server, for example `python3 -m http.server`, then open [game/index.html](http://localhost:8000/game/index.html). You can also open `game/index.html` directly. No network connection or build step is required.

To open a screenshot state, append `?shot=duel`, `?shot=replay`, `?shot=leaderboard`, or `?shot=compare` to the page URL.

## Screens

- **Arena** — Choose two bots and a seed, then watch bids, capacity, and profit change with each order.
- **Replay** — Step through a recorded duel to see how each order was awarded.
- **Leaderboard** — Review bot rankings and results across duels.
- **Compare** — Examine two bots side by side to see where their strategies diverge.
- **Developer** — Explore the bot interface and test a bidding strategy.

## The bots

Six built-in bots illustrate different ways to trade off profit and capacity.

- **Undercutter** asks two credits above cost for small deliveries and three for larger ones, skipping thin large orders.
- **CapacityGuard** reserves space by targeting smaller orders early, then drops to a one-credit margin in the last ten orders.
- **MarginMax** requires at least eight credits of headroom and bids one below the ceiling.
- **CeilingRider** offers 75% of the ceiling rounded down whenever that covers cost and a profit.
- **Opportunist** charges the ceiling against a capacity shortage and cuts margins when trailing or running out of time.
- **FrugalFox** snipes one- and two-unit orders at a two-credit margin and holds out for premium large deliveries.

## Bot interface

Return an integer bid for the entire order or `null` to pass.

```js
function myBot(state) {
  const { size, ceiling } = state.order;
  const cost = 3 * size;
  if (size > state.capacity || ceiling <= cost) return null;
  return Math.ceil((cost + ceiling) / 2);
}
```

| Field | Meaning |
| --- | --- |
| `order.size` | Capacity needed for this delivery |
| `order.ceiling` | Maximum accepted total bid |
| `capacity`, `profit` | Your remaining capacity and accumulated profit |
| `opponentCapacity`, `opponentProfit` | Your opponent’s remaining capacity and accumulated profit |
| `ordersRemaining` | Number of orders remaining in the run |
| `seat` | Your seat number, 1 or 2 |
| `playing` | Which playing of the sequence this is, 1 or 2 (seats swap for playing 2) |

## Add a bot

1. Write a function like `myBot` above. Use only the supplied state so the same inputs produce the same bid.
2. Register the function under a unique name alongside the other bots in the game code.
3. Reload the Arena, select your bot, and run a seeded duel. Check both seats in Replay.

## Replay JSON

Export a duel as JSON to save its seed, order log, and log hash. Import the JSON in Replay to inspect the recorded bids and outcomes. To check reproducibility, rerun the same bot versions with the saved seed and compare the resulting log hash with the exported hash. Deterministic bots produce the same decisions on each run.

## License

MIT

BotArena keeps every duel reproducible: same seed, same bots, same log, same hash.

The round-robin leaderboard ranks all six bots over twelve shared seeds, so a lucky order sequence cannot crown a champion on its own.

Version comparison holds opponents and seeds fixed between Bot X and Bot Y, then counts every order whose winner or winning bid changed.
