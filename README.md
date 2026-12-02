# Samanvay Read.md

Event operations and real-time incident response, for problem statement TX-MGT-02.
Plain HTML, CSS and JavaScript. no dependencies.

## Structure

```
samanvay-site/
  index.html      Home: the gap, features, FAQ
  desk.html       Help desk: report and track incidents (working demo)
  live.html       Live control room: simulated crowd zones and controls
  about.html      About us, pilot targets, contact form
  css/
    tokens.css    Colours, spacing, fonts, dark mode (shared)
    index.css  desk.css  live.css  about.css   Page styles
  js/
    theme.js      Light/dark toggle (shared)
    index.js  desk.js  live.js  about.js       Page behaviour
```
## Notes to remember

- Pages link to each other with relative links, so keep the folder structure as it is.
- Google Fonts load from the internet; system fonts are used if you are offline.
- Incidents, crowd data and the contact form are demo-only and reset on reload.
- To change colours, edit the variables at the top of `css/tokens.css`.
