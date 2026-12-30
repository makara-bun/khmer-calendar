# ប្រតិទិនហែក · Khmer tear-off day calendar

A day calendar in the style of the Japanese tear-off calendar (日めくり), made for Cambodia: one page a day with a new two-colour print, the Khmer lunar date, the animal year and the public holidays. You pull a page down to tear it off. It works on phones and computers and can be installed as an app (PWA).

```sh
pnpm install
pnpm dev        # http://localhost:5190 (also on your LAN, so you can open it on a phone)
pnpm test
pnpm build      # static site in dist/
```

## Hosting on GitHub Pages

`.github/workflows/deploy.yml` tests, builds and publishes the site on every push to `main` or `master`. In the GitHub repo, set **Settings → Pages → Source** to **GitHub Actions** once. The build uses relative paths, so it works under any repo name or on its own domain.

## Using it

- **Tear:** drag the page down (or down and sideways). The paper holds for a moment, then rips along the perforation. You can also click the folded corner, press **→** or Space, or tap **ហែក**.
- **Go back:** **←** or **ថ្ងៃមុន** puts the page back.
- **Today:** **T** or **ថ្ងៃនេះ**. The calendar picker jumps to any date from 1900 on.
- **Holidays:** **ថ្ងៃបុណ្យ** lists the year's holidays. Tap one to go to it.
- **Memo:** each day has a memo box, saved on this device (`localStorage`).
- The address keeps the date (`#2027-04-14`), so you can share a link to a day.

## How it works

| Part | File |
| --- | --- |
| Khmer lunar calendar (chhankitek: leap months, leap days, កើត/រោច, ថ្ងៃសីល, BE year) | `src/lib/lunar.ts` |
| Holidays (fixed dates, lunar dates, Khmer New Year) | `src/lib/holidays.ts` |
| Everything shown on one page | `src/lib/day.ts` |
| Artwork: drawing parts and scenes | `src/art/draw.ts`, `src/art/scenes.ts` |
| The pad: drag to tear, falling page, paper stack | `src/components/TearPad.vue`, `FallingSheet.vue` |
| One page | `src/components/DayPage.vue` |

**Artwork.** Every day gets its own print. The scene comes from the season (kites in the cool season, rain from June to October), a seeded random number from the date, and the moon. Full-moon days and most sila days are night scenes showing the real moon phase. Holidays have their own scenes: racing boats for the Water Festival, oxen and the royal parasol for the Royal Ploughing Ceremony, pagoda and rice balls for Pchum Ben, the Independence Monument, and others. Everything is drawn in code as SVG, so there are no image files.

**Holidays.** The lunar holidays (Visak Bochea, Royal Ploughing, Pchum Ben, Water Festival, Meak Bochea) are calculated, and the tests check them against the official dates for 2024 to 2027. Khmer New Year uses the official dates where they're known (2023 to 2027) and an estimate of the Songkran time for other years. The fixed holidays follow the 2026 and 2027 sub-decrees. If the government changes the list, edit `holidaysOfYear` in `src/lib/holidays.ts`.

**Proverbs.** The proverbs at the foot of each page are in `PROVERBS` in `src/lib/khmer.ts`. Check the Khmer wording and add more.
# khmer-calendar
