/**
 * The keys of texto.md: each {{key}} in the text becomes its value here, already formatted.
 * Every value comes from numbers.ts, which reads data/collab-band.json, so no number is typed by hand.
 * A key the text uses and this list doesn't have fails the build (src/utils/texto.ts).
 * In the order the text uses them, under the heading where each first shows up.
 */
import { count, dateTime, longDate, pct } from "../../utils/analysis";
import { allOr, bandSizes, bands, champs, cmpBoards, cmpBoardsAfter, cmpRegulars, cmpSplit, cmpStrict, corr,
  drawHigh, drawLow, eighthUp, fact, firstUp, leastBuilt, leastBump, leastGain, meanBuilt, meanNatural,
  medianGain, minGames, moreShare, mostBuilt, mostBump, mostGain, names, oneBandMax, oneBandMin, oneBandWorse,
  oneShare, pValue, points, pooledEighth, pooledTop4, rankBottom, rankMinPlayedMore, rankMinWorse,
  rankShareTop, rankTop, regularsIfChampionWorse, rhoBumpPlay, rhoCostBuilt, rhoCostChange, rhoCostRatio,
  rhoDrawOneBand, rhoGainPlay, rhoNaturalBuilt, rhoNaturalWinner, rhoSonaBuilt, signed, sonaHigh, sonaLow,
  source, splitTime, switchWords, times, weightedPooled, weightedWorse, worse, worseClear } from "./numbers";

export const chaves = {
  // Why Collab
  n_bands: bands.length,
  band_sizes: bandSizes,

  // More people play it
  least_bump_champion: leastBump.champion,
  least_bump: times(leastBump.ratio),
  most_bump_champion: mostBump.champion,
  most_bump: times(mostBump.ratio),
  rho_bump_play: corr(rhoBumpPlay),
  least_gain: signed(leastGain.gain * 100, 1),
  least_gain_champion: leastGain.champion,
  most_gain: points(mostGain.gain),
  most_gain_champion: mostGain.champion,
  median_gain: signed(medianGain * 100, 1),
  rho_gain_play: corr(rhoGainPlay),
  first_up: allOr(firstUp),
  eighth_up: allOr(eighthUp),

  // The boards that play it place worse
  worse: worse,
  n_champs: champs.length,
  worse_clear: worseClear,
  boards_change: signed(cmpBoards.change, 3),
  boards_low: signed(cmpBoards.low, 3),
  boards_high: signed(cmpBoards.high, 3),
  pooled_top4: points(pooledTop4),
  pooled_eighth: points(pooledEighth),
  rho_cost_bump: corr(rhoCostRatio),
  rho_cost_change: corr(rhoCostChange),

  // Its regulars place the same
  regulars_min_share: pct(cmpRegulars.min_affinity),
  regulars_min_games: minGames,
  regulars_played_in: pct(cmpRegulars.played_in),
  regulars_played_out: pct(cmpRegulars.played_out),
  regulars_change: signed(cmpRegulars.change, 3),
  regulars_low: signed(cmpRegulars.low, 3),
  regulars_high: signed(cmpRegulars.high, 3),
  boards_change_unsigned: cmpBoards.change.toFixed(3),
  regulars_if_champion_worse: regularsIfChampionWorse.toFixed(3),
  strict_min_share: pct(cmpStrict.min_affinity),
  strict_change: signed(cmpStrict.change, 3),
  strict_low: signed(cmpStrict.low, 3),
  strict_high: signed(cmpStrict.high, 3),
  split_time: splitTime,
  split_change: signed(cmpSplit.change, 3),
  split_low: signed(cmpSplit.low, 3),
  split_high: signed(cmpSplit.high, 3),
  boards_after_change: signed(cmpBoardsAfter.change, 3),

  // The {{n_bands}} bands
  least_built_rate: pct(leastBuilt.collab3_rate, 1),
  least_built_champions: names(leastBuilt.champions),
  most_built_rate: pct(mostBuilt.collab3_rate, 1),
  most_built_champions: names(mostBuilt.champions),
  rho_cost_built: corr(rhoCostBuilt),
  mean_natural: pct(meanNatural, 1),
  mean_built: pct(meanBuilt, 1),
  rho_natural_built: corr(rhoNaturalBuilt),
  rho_natural_winner: corr(rhoNaturalWinner),
  sona_low: pct(sonaLow, 1),
  sona_high: pct(sonaHigh, 1),
  rho_sona_built: corr(rhoSonaBuilt),
  sona_rate: pct(fact("sona_rate"), 1),
  sona_avg_placement: fact("sona_avg_placement").toFixed(2),
  level10_avg_placement: fact("level10_avg_placement").toFixed(2),

  // Does it hold?
  rank_min_played_more: allOr(rankMinPlayedMore),
  rank_min_worse: rankMinWorse,
  rank_top: rankTop.label,
  rank_top_change: signed(rankTop.pooled),
  rank_bottom: rankBottom.label,
  rank_bottom_change: signed(rankBottom.pooled),
  weighted_change: signed(weightedPooled),
  weighted_worse: weightedWorse,
  one_band_share_round: pct(oneShare),
  one_band_bump_min: times(oneBandMin),
  one_band_bump_max: times(oneBandMax),
  one_band_worse: oneBandWorse,

  // How the band is found
  one_band_share: pct(oneShare, 1),
  more_bands_share: pct(moreShare, 1),
  band_list_url: source.band_list.url,
  band_list_date: longDate(source.band_list.dated),
  fake_no_band_min: pct(fact("fake_lists_no_band_min")),
  fake_no_band_max: pct(fact("fake_lists_no_band_max")),
  games_no_band: fact("games_no_band"),
  missing_band_games: count(Math.round(fact("missing_band_expected"))),
  deleted_board_same: pct(fact("deleted_board_same"), 1),
  deleted_board_more_bands: pct(fact("deleted_board_more_bands"), 1),
  deleted_board_switch: switchWords,
  p_rank: pValue(fact("balance_rank_p")),
  p_server: pValue(fact("balance_server_p")),
  p_day: pValue(fact("balance_day_p")),
  draw_low: pct(drawLow, 2),
  draw_high: pct(drawHigh, 2),
  p_draw_uniform: pValue(fact("draw_uniform_p")),
  rho_draw_one_band: corr(rhoDrawOneBand),

  // [!note] How the sample was made
  games: count(source.matches),
  window_from: dateTime(source.window.from),
  window_to: dateTime(source.window.to),
  servers: source.platforms,
  collected_until: dateTime(source.collected_until),
  games_with_bot: count(fact("games_with_bot")),
  rank_top_share: pct(rankShareTop),
  rank_snapshot_date: longDate(source.rank_snapshot.from.slice(0, 10)),
};
