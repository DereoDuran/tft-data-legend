/** Riot platform codes (the prefix of a match ID) and the server names players know them by. */
export const PLATFORMS: Record<string, string> = {
  BR1: "Brazil",
  EUN1: "Europe Nordic & East",
  EUW1: "Europe West",
  JP1: "Japan",
  KR: "Korea",
  LA1: "Latin America North",
  LA2: "Latin America South",
  ME1: "Middle East",
  NA1: "North America",
  OC1: "Oceania",
  RU: "Russia",
  SG2: "Southeast Asia",
  TR1: "Türkiye",
  TW2: "Taiwan",
  VN2: "Vietnam",
};

export function platformName(code: string): string {
  return PLATFORMS[code] ?? code;
}
