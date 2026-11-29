# Wedding invitation — quick guide

**Open `index.html`** in a browser (or upload the whole folder to any static host: Netlify Drop, GitHub Pages, Cloudflare Pages…).

## Which file to edit
| To change… | Edit |
|---|---|
| Names, date, venue, events, message, phone, RSVP, share text, music volume | `config.js` (the only file with couple details) |
| Colours, fonts sizes, spacing, animations | `css/style.css` |
| Behaviour (countdown, petals, mandala, share logic) | `js/main.js` |
| Page structure / section order | `index.html` |

Dates: `YYYY-MM-DD` hides the time; `YYYY-MM-DDTHH:MM:SS+05:30` shows it. Any text set to `""` hides its line. Remove all events from `events: []` and the Festivities section disappears. Set `expiresOn` (e.g. `"2027-01-25"`) to switch to the “With gratitude” screen after that date.

**Link previews:** WhatsApp doesn't run JavaScript, so the `<title>` and `og:` tags in `index.html` are plain text — change them by hand if names change. Previews need the site hosted online.

## Replace the music
Put your licensed track at `assets/music.mp3` (the file there is an empty placeholder), or point `music.src` in `config.js` to another filename. Music starts only after the seal is tapped.

## Change the colours
Top of `css/style.css`, the `:root` block: `--maroon`, `--maroon-deep`, `--gold`, `--gold-deep`, `--ivory`, `--champagne`, `--gold-grad`. Also update `<meta name="theme-color">` in `index.html`.

## Event icons
`icon` in each event takes a [Lucide](https://lucide.dev/icons) name, e.g. `sun`, `music`, `flower-2`, `heart`, `utensils`.
