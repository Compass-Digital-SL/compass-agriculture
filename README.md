# Selion: field science and precision agriculture

Landing page for a fictional international agricultural innovation company, by Compass Digital. Its research journal is called Fieldwork. Static HTML, CSS and JavaScript with no build step or dependencies.

Live: https://compass-agriculture.vercel.app

## Run locally
Serve the folder with any static server, for example `npx serve .`

## What is real and what isn't
- Selion, its papers and its articles are fictional, and the page says so.
- The farm map, crop readings and charts are invented in `script.js` (`FIELDS`, `RAIN`, `TEMP`). No satellite, sensor, AI service or live farm is connected.
- The photographs are real. Sources and licences are in `CREDITS.md` and in the page footer. Keep both when you reuse the images.

## Connecting the forms
The contact and newsletter forms validate in the browser and send nothing. Both say so after a valid entry. To go live:

1. In `script.js`, replace the result step of each `submit` handler with a request to your form service. Show success only after the server confirms.
2. Add server-side validation and spam protection.
3. Publish a privacy policy that covers the details you collect.

See `DESIGN.md` for the visual system.
