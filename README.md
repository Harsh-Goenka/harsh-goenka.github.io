# harsh-goenka.github.io

My portfolio: **[harsh-goenka.github.io](https://harsh-goenka.github.io/)**

![The top of the page, with my name on five ID cards](img/preview.jpg)

I'm a full-stack developer and project manager. The site shows my experience, three projects, and what I managed and built in each.

## Small details

- My name is on five ID cards. They turn over by themselves, or click one. The barcodes are real Code 39 and spell what is on the card.
- My name, the headings and the changing line under my name are built from pixels, dot by dot.
- A pixel cat wanders around the page. Click it and it jumps. To send it away, press Ctrl K and type "cat".
- Big, faint squares drift slowly on both sides of the page. The one under your cursor glows.
- Ctrl K searches sections, projects and links.
- Light and dark themes. People who ask their device for less motion get a still page.

## How it is made

Plain HTML, CSS and JavaScript. No framework and no build step.

| File | What it holds |
|---|---|
| `index.html` | All the content |
| `style.css` | Layout, themes and motion |
| `main.js` | ID cards, search, theme and copy button |
| `pixels.js` | The pixel lettering |
| `cat.js` | The cat, drawn in code |
| `grid.js` | The moving squares |

To run it, start any local server in this folder, such as `python -m http.server`, and open the address it shows.

Fonts: [Onest](fonts/onest-LICENSE.txt) and [Martian Mono](fonts/martian-mono-LICENSE.txt), under the SIL Open Font License.

Made by [Harsh Goenka](https://github.com/Harsh-Goenka)
