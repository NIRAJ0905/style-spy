## 3. Style Spy — Section C, Project 13

### Prompt 1 — Plan the Chrome extension
Build a Chrome Manifest V3 extension called **Style Spy**. When the user clicks the extension on a website, inspect visible page elements and collect the main colours and typography. Keep processing local in the browser. Explain the permissions and file structure before coding.

### Prompt 2 — Extract colours
Read computed styles from visible elements. Collect background colours, text colours, and border colours; count their frequency and show the most-used colours first. Ignore transparent values and avoid counting invisible elements. Display colour swatches and HEX values.

### Prompt 3 — Extract typography
Collect font families, font sizes, font weights, and line heights from visible text elements. Group repeated combinations and show useful examples such as heading and body styles.

### Prompt 4 — Copy and save kits
Let the user click a colour or font value to copy it. Allow a design kit to be saved with a user-provided name. Persist saved kits using Chrome local storage so they survive a browser restart.

### Prompt 5 — Export CSS variables
Add a button that exports the selected kit as CSS custom properties, for example `--color-primary` and `--font-body`. Let the user copy the CSS. Test the exported variables on a plain HTML page.

### Prompt 6 — Verify on websites
Test the extension on five different websites. Compare the detected colours and fonts with browser developer tools. Handle pages where styles cannot be read, restricted browser pages, and empty results gracefully.
