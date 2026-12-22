# Design notes

**Direction:** Fieldwork, the digital agriculture journal. Documentary and scientific, laid out like a printed field report.

**Name:** a selion is an old word for one ploughed strip of an open field. It is still the size at which a new idea is tried: one strip, next to one left alone.

## Signature
The reverse-S curve left by ox ploughing. It draws the logo, cuts the hero photograph into five strips (some in colour, some in black and white, like a strip trial) and shapes every parcel on the field map. Use it only where it means a strip of land.

The two big headlines set every line to the same measure by changing the width of the letters, not their size. If you edit a line, re-measure its `--w` value in `index.html`.

## Colour
| Token | Hex | Use |
|---|---|---|
| straw | `#d4a937` | Header, hero, journal |
| paper | `#e9e4d6` | Reading surface |
| ink | `#17140f` | Text, landscape and sustainability sections |
| soil | `#38261b` | Field map |
| sage | `#98a585` | Technology |
| leaf | `#4c5a37` | Drawings |
| clay | `#983a24` | Contact, chart emphasis |

Each section takes one ground colour across its full width. There are no gradients on surfaces, shadows or rounded cards.

## Type
Archivo (variable, width axis 62 to 125) for headings, labels and data. STIX Two Text for reading and captions. Both are self-hosted under the SIL Open Font License.

## Charts
One measure per chart, one axis per chart. Green and clay look alike to many colour-blind readers, so no chart asks anyone to tell them apart. Soil types use line, hatch and dot patterns. A table view holds the same numbers.

## Images
Every figure is numbered and captioned with its real place and date where known. No photograph repeats. Black and white is reserved for comparison, archive and technical images.

## Motion
Photographs wipe open, headings settle to their final width, landscape scenes change on scroll and the pivot arm turns. All of it stops when the visitor asks for reduced motion.

## Breakpoints
1100px: menu button. 899px: single column, sticky half-height landscape photograph. 599px: field book and charts restack for a phone.
