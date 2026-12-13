# Indicator data and attribution

The build reads local snapshots so a change to an upstream dataset cannot silently alter a published chart. The ten cases were selected for their scale, persistence, and connections to other systems. Their order is editorial.

| Case | Global indicator | Years shown | Source |
| --- | --- | --- | --- |
| Climate change | CO₂ from fossil fuels and industry (Gt) | 1990–2024 | [Global Carbon Budget (2026) via Our World in Data](https://ourworldindata.org/grapher/annual-co2-emissions-per-country) |
| Extreme poverty | People living below $3 a day (2021 PPP) (%) | 1990–2023 | [World Bank Poverty and Inequality Platform (2026) via Our World in Data](https://ourworldindata.org/grapher/share-of-population-in-extreme-poverty) |
| Food insecurity | Population undernourished (%) | 2000–2024 | [Food and Agriculture Organization of the United Nations (2026) via Our World in Data](https://ourworldindata.org/grapher/prevalence-of-undernourishment) |
| Water insecurity | People using safely managed drinking water (%) | 2000–2024 | [WHO and UNICEF via World Bank](https://data.worldbank.org/indicator/SH.H2O.SMDW.ZS) |
| Deforestation | Land covered by forest (%) | 1990–2024 | [Food and Agriculture Organization of the United Nations and historical sources via Our World in Data](https://ourworldindata.org/grapher/forest-area-as-share-of-land-area) |
| Energy poverty | Population with electricity access (%) | 1998–2024 | [Data compiled from multiple sources by the World Bank via Our World in Data](https://ourworldindata.org/grapher/share-of-the-population-with-access-to-electricity) |
| Air pollution | Population-weighted outdoor PM₂.₅ (µg/m³) | 1998–2024 | [SatPM, Atmospheric Composition Analysis Group, Washington University in St. Louis (2026) via Our World in Data](https://ourworldindata.org/grapher/pm25-air-pollution) |
| Housing insecurity | Urban residents living in slums (%) | 2000–2024 | [United Nations Human Settlements Programme via Our World in Data](https://ourworldindata.org/grapher/share-of-urban-population-living-in-slums) |
| Child mortality | Deaths before age five per live birth (%) | 1990–2024 | [Gapminder (2015), UN IGME (2025) via Our World in Data](https://ourworldindata.org/grapher/child-mortality) |
| Sanitation gaps | People using at least basic sanitation (%) | 2000–2024 | [WHO/UNICEF Joint Monitoring Programme for Water Supply, Sanitation and Hygiene (2025) via Our World in Data](https://ourworldindata.org/grapher/share-of-population-with-improved-sanitation-facilities) |

## Reading the files

- Each Our World in Data series is a JSON array with year and value columns. Its companion `*.meta.json` contains the source attribution and chart definition. The build scales fossil CO₂ from tonnes to gigatonnes. It ends the extreme poverty chart in 2023 to exclude later projections.
- [water.json](water.json) holds the [World Bank indicator response](https://api.worldbank.org/v2/country/WLD/indicator/SH.H2O.SMDW.ZS?format=json&per_page=100) for the world. The build skips missing values and orders observations by year.
- The [case studies](../studio/cases/) describe what the [cited research](../studio/references.json) measured and where it applies. Study references restart in each case.
- A global indicator can move for several reasons. The map and scenario comparisons are hypotheses to test locally. A wide flow ribbon means more routes through the displayed graph. It gives no estimate of causal impact or intervention cost.

The app includes DM Sans and Manrope from Fontsource and icons from Lucide. The HTML contains their license notices. Consult each linked source for dataset terms and citation requirements.
