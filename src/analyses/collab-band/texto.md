<!-- grafico: band-chart -->

## In numbers

<!-- grafico: stats -->

## Why Collab

Collab is the one trait in Set 19 whose champions change from game to game. Each game draws one of {{n_bands}} preset bands of {{band_sizes}} champions (Mobalytics calls them combinations), and Sona is Collab in all of them. The band is set when the game starts, and in this data it doesn't depend on the lobby's rank, its server or the day (more on that at the end).

So for any champion there are games where it's in the band and games where it isn't, and chance decides which. That makes a fair test of what the band does to how often a champion is played and where it shows up. It isn't a fair test of how good the champion is, because the band also changes who plays it.

On the chart, a dot to the right of the vertical line is played more when it's in the band, and a dot above the horizontal line belongs to a champion whose boards place worse when it is. If the band changed nothing, every dot would sit where the two lines cross, give or take its interval.

## More people play it

Every champion is played more when it's in the band, from {{least_bump_champion}} at {{least_bump}} to {{most_bump_champion}} at {{most_bump}}. In relative terms the bump is bigger for champions that are rarely played otherwise (rank correlation of {{rho_bump_play}} with how often it's played out of the band). In points of play rate it's the other way around: the champions people already play gain more, from {{least_gain}} ({{least_gain_champion}}) to {{most_gain}} ({{most_gain_champion}}), with a median of {{median_gain}} (rank correlation of {{rho_gain_play}}).

The band also puts them on more boards at both ends of the lobby. With the champion in the band, {{first_up}} show up more often on the 1st place board, and {{eighth_up}} on the 8th place board.

## The boards that play it place worse

For {{worse}} of the {{n_champs}} champions, the boards that play it place worse when it's in the band. For {{worse_clear}} of them the whole 95% interval is above zero, and none is clearly better. Champions share bands and boards, so these aren't {{n_champs}} separate tests. The number to use is the pooled one: the change for each champion, averaged over all of them and weighted by their boards in the band. It's {{boards_change}} places (95% interval {{boards_low}} to {{boards_high}}), with {{pooled_top4}} in top 4 rate and {{pooled_eighth}} in 8th place rate. That's for this sample, which leans toward higher ranks, and the change is smaller in higher-rank lobbies (see below).

Cheaper champions tend to get both the bigger bump and the bigger drop. The rank correlation with cost is {{rho_cost_bump}} for the bump and {{rho_cost_change}} for the change in avg placement.

The boards on the two sides aren't the same group, though. In the band the champion isn't quite the same unit either: it gets Collab, which hands out copies of its champions and leads to Sona. If that changes anything, it should help the champion, not hurt it. What surely changes is who plays it. The band brings in players who wouldn't pick the champion otherwise, so its boards in the band are a different set from its boards out of the band.

## Its regulars place the same

The player IDs let me check this with the same draw. For each player and champion, I took the player's other games where the champion was out of the band. A player who had it on the board in at least {{regulars_min_share}} of {{regulars_min_games}} or more of those games counts as one of its regulars. The draw in one game has nothing to do with the player's other games, so comparing a regular's games with the champion in the band against their games with it out is as fair as the play numbers above.

The regulars play the champion a bit more when it's in the band, on {{regulars_played_in}} of their boards against {{regulars_played_out}}. And they place the same, whatever they end up playing: {{regulars_change}} places (95% interval {{regulars_low}} to {{regulars_high}}), pooled the same way. If the band made the champion itself {{boards_change_unsigned}} places worse, the regulars, who have it on about {{regulars_played_in}} of their boards, would place around {{regulars_if_champion_worse}} worse, and the interval rules that out.

The other cuts point the same way. Counting as regulars only the players at {{strict_min_share}} or more, the change is {{strict_change}} ({{strict_low}} to {{strict_high}}). Taking the regulars only from games before {{split_time}} and their placement only from the later games, after it, it's {{split_change}} ({{split_low}} to {{split_high}}), while the boards with the champion in those later games place {{boards_after_change}} worse.

<!-- grafico: comparisons-table -->

So the players who already play a champion don't place worse when it's in the band, and its boards do. The drop comes from the boards the band adds, from players who wouldn't have picked the champion otherwise.

## The {{n_bands}} bands

Bands differ a lot. The share of boards with 3 or more Collab, counting Sona, goes from {{least_built_rate}} with {{least_built_champions}} to {{most_built_rate}} with {{most_built_champions}}. The average cost of a band barely matters (rank correlation of {{rho_cost_built}}).

How well a band fits what people play anyway matters more. In games where a band wasn't drawn, its champions plus Sona would have made 3 or more Collab on {{mean_natural}} of boards on average, against {{mean_built}} when it is drawn. So almost all Collab is built on purpose, helped by the copies the trait hands out. Bands with a better natural fit get built more (rank correlation of {{rho_natural_built}}) and end up on the winning board more often ({{rho_natural_winner}}).

<!-- grafico: bands-chart -->

Sona unlocks from level 10 once Collab champions have been inspired 20 times in player combat. She follows the bands people build, from {{sona_low}} to {{sona_high}} of boards depending on the band (rank correlation of {{rho_sona_built}} with the share of boards with 3+ Collab). Overall she's on {{sona_rate}} of boards, and those boards place {{sona_avg_placement}} on average, against {{level10_avg_placement}} for all boards at level 10. The final level is a result of the game, since players who go out early never get there, so neither number says how strong Sona is.

## Does it hold?

I tried to break it three ways on the same games.

The first is lobby rank, using the median tier of the lobby, since a player's own tier already carries the result of the game. In every group {{rank_min_played_more}} champions get played more in the band and at least {{rank_min_worse}} place worse, with the pooled change smaller at {{rank_top}} ({{rank_top_change}}) than at {{rank_bottom}} ({{rank_bottom_change}}).

<!-- grafico: rank-table -->

The second keeps the boards where it's uncertain whether the champion was in the band, each weighted by the chance it was. The pooled change is {{weighted_change}}, with {{weighted_worse}} of the {{n_champs}} placing worse.

The third counts only the {{one_band_share_round}} of games where exactly one band fits. It's stricter, but it's no longer a clean draw: a game only ends up with a single band when people play that band's champions, so these games lean toward more play in the band. There the bump in play goes from {{one_band_bump_min}} to {{one_band_bump_max}}, and {{one_band_worse}} of the {{n_champs}} place worse.

## How the band is found

The API doesn't say which band a game drew, but every board shows how many Collab units it had. Sona is always Collab, so a band fits a game when, on each of the 8 boards, its champions on the board plus Sona add up to that board's Collab count. In these games exactly one band fits {{one_band_share}} of the time and two or more fit {{more_bands_share}}. When more than one fits, each gets the same weight. The list of bands is the one [Mobalytics published]({{band_list_url}}) on {{band_list_date}}.

I checked the list three ways on these same games. Five fake lists, with the same sizes and the same {{n_champs}} champions shuffled, fit no band in {{fake_no_band_min}} to {{fake_no_band_max}} of games, while the real list fails in {{games_no_band}}. If the game drew a band missing from the list, as often as the average band, about {{missing_band_games}} games would fit none, and there are {{games_no_band}}. Deleting one board at random from each game with a single band keeps the same band in {{deleted_board_same}} of them, leaves {{deleted_board_more_bands}} with more than one band and {{deleted_board_switch}}.

What the comparison needs from the draw is that the band a game gets has nothing to do with the lobby. I tested the band against the lobby's rank group, its server and the day it was played, splitting each game equally among the bands that fit it and taking the p-value from shuffling the labels across games. None comes close: p = {{p_rank}} for rank, {{p_server}} for server and {{p_day}} for day.

Whether all {{n_bands}} bands come up equally often is harder to test. The estimated shares go from {{draw_low}} to {{draw_high}} of games, a bit more spread than a fair 1 in {{n_bands}} draw gives (p = {{p_draw_uniform}} in simulated draws). But the shares follow how easy each band is to tell apart (rank correlation of {{rho_draw_one_band}} with the share of its games where it's the only band that fits), so the spread most likely comes from how the games with more than one band get split, not from the draw.

> [!note] How the sample was made
> {{games}} ranked games that started between {{window_from}} and {{window_to}}, on patch 19.1 after the Dec 2 mid-patch, which changed Collab and Sona, and before the Dec 7 one, from {{servers}} servers and all ranks. The collector still finds older games in players’ match histories, so this page stops at the games collected until {{collected_until}}, to keep the numbers from moving. Games with a board the API marks as BOT are left out ({{games_with_bot}} games), and so are the {{games_no_band}} games where no band fits. The base leans toward higher ranks, with {{rank_top_share}} of these lobbies at a median tier of Emerald or above, and player tiers come from the ranked ladder on {{rank_snapshot_date}}, not from the day of each game. The game has changed since, so this is 19.1 as it was in those days.

## How I got here

The questions behind this page, in the order they came up.

1. Can the data tell which band a game drew? Not from the boards alone, but with the list of {{n_bands}} bands the Collab counts on the 8 boards give it away in most games, and fake lists fail where the real one doesn't.
2. Does the band depend on the lobby? Not on its rank, its server or the day, so whether a champion is in the band comes down to chance.
3. What does the band do to a champion? It gets played more, all {{n_champs}} of them, and shows up more often on both the 1st and the 8th place board.
4. Why do its boards place worse, then? Because the band changes who plays it. The players who already play the champion place the same with it in the band.
5. Why do some bands get built more than others? The ones that fit what people already play get built more and win more.
6. Does it hold by lobby rank and with the uncertain games weighted in? It does, and it gets smaller at {{rank_top}}.
7. Are the numbers right? A second count written separately in SQL, from finding the band to the regulars' comparison, matched the first one for all {{n_champs}} champions and all {{n_bands}} bands, and a script checks every number on this page against the files it comes from.

### Notebook

- Started from the idea that Collab is an experiment Riot runs every game. The first try to read the band off the boards alone didn't work, and the list from Mobalytics is what made it possible.
- The first numbers, for a post image, used the calendar days Dec 3 to 7. This page uses the stretch of patch 19.1 between the two mid-patches instead, so a few hours at each end are out and games collected later are in, and the numbers moved a little.
- The first draft of this page said the data couldn't tell the extra players from the usual ones, and leaned on two weak hints: the 8th place board gaining more than the 1st, and a few champions getting 3-starred less. A second read of the draft pointed out that the player IDs can split them, and that became the regulars' comparison.
- What's still open is how the Dec 2 change moved Collab, and the handful of games where no band fits, which in the first count all had Lillia on the board that didn't add up.
