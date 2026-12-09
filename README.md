<p align="center">
  <img src="src/static/brand/banner.png" alt="TFT Data Legend: a 4 by 4 board drawn as a heatmap, with a knight's L-move lit up, next to the name and the tagline" width="100%"/>
</p>

# TFT Data Legend

*Data that makes you think, not data that thinks for you.*

TFT Data Legend is a project about understanding Teamfight Tactics through data, math and simulation. Rather than telling you what to play, it explores the systems, patterns and probabilities that shape the game. The goal is to look beyond the board and understand what lies beneath it.

## Why

Most TFT data tools answer one question: what is the best thing to do? Tier lists, comp rankings and overlays are useful, and this project has nothing against them. But a number that tells you what to do rarely tells you why, and when everyone follows the same numbers, the game gets narrower.

Back in 2020, I wrote [Let's Talk Statistics: The problem with data-based Tier Lists](https://www.reddit.com/r/CompetitiveTFT/comments/g68b6w/lets_talk_statistics_the_problem_with_databased/) on r/CompetitiveTFT, exploring survivorship bias and what average placement can hide. Many sets later, most stats are still calculated in much the same way. This project picks up from there.

## What to expect

- **Better metrics.** New ways of interpreting match data, including for things stats sites already cover, always with what each number can and cannot tell you.
- **How the game works.** The shop, the pool, the odds and the unlocks, explained from the ground up and checked against real matches.
- **Patch reviews.** A statistical look back at each patch.
- **Open code and aggregated data.** Enough to reproduce the analyses. 

The project's direction is still open. Questions will come from the community and from whatever the data turns out to reveal.

## What you won't find here

- Anything that plays, decides or advises for you during a match.
- Overlays or real-time data.
- A number without its caveats.

Everything here follows Riot's developer policies, which ask third-party tools to widen the range of decisions players make, not narrow it.

## How it's made

Created and maintained by [Dereo](https://www.reddit.com/user/atDereooo), with AI as a partner, not a replacement. The goal is to understand more, not to outsource understanding. AI can help explore ideas, write code and investigate problems, but the questions, reasoning and validation remain human responsibilities.

## License

- Code: [MIT](LICENSE).
- Aggregated data in `data/`: derived from the Riot Games API and not covered by the MIT License. See [data/NOTICE](data/NOTICE).
- The TFT Data Legend name and logo (`src/static/brand/`) are not covered by the MIT License.

---

<sub>TFT Data Legend isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</sub>
