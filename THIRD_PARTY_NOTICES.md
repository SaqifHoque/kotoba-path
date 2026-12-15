# Third-party data notices

This application includes and derives data from the following projects.

## Kanji Alive

Kanji language data and radical character images are by the Kanji Alive team and licensed under the Creative Commons Attribution 4.0 International License. Source: <https://github.com/kanjialive/kanji-data-media>. The application excludes the project's stroke-order and animation material.

## nihongo dataset collection

The supplied `nihongo` archive combines sources under several licenses. Its original project material is CC BY-SA 4.0. Included component mappings are attributed by that project to Kanji Bakuhatsu (GPL-3.0), word translations to JMdict/EDRDG (CC BY-SA 3.0), component names to Kanji Alive (CC BY 4.0), and Wordlex frequency data to Gimenes & New (2015). Source and detailed attribution are preserved in `datasets/nihongo/ATTRIBUTION.md`.

JLPT bands shown by this application are clearly marked estimates derived from the educational grade field because neither supplied archive provides an official current JLPT mapping. Frequency rank is derived from first appearance in the supplied Wordlex ordering.

## WanaKana

Reading-input conversion uses WanaKana 5.3.1 by its contributors, distributed under
the MIT License. Source and API: <https://github.com/WaniKani/WanaKana> and
<https://wanakana.com/>. The package includes its copyright and license notice in
`node_modules/wanakana/LICENSE`. Builds publish that complete notice at
`licenses/wanakana/LICENSE` alongside the app.
