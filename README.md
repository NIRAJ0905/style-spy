# Style Spy – Chrome Extension

## Features
- Scans visible page elements and ranks frequently used text, background and border colours.
- Lists commonly used font families, weights and sizes.
- Click a colour or font row to copy its details.
- Saves named design kits locally using Chrome Storage.
- Exports the current kit as CSS variables.
- Does not upload scanned page data to a server.

## Install in Google Chrome
1. Extract `style-spy.zip` into a folder.
2. Open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the extracted `style-spy` folder.
6. Open a normal website, click the Style Spy extension icon, then click **Scan current website**.

## Test checklist
- [ ] Scan at least five different websites.
- [ ] Compare the displayed colours with the websites manually.
- [ ] Click a colour and confirm it is copied.
- [ ] Click a font row and confirm its details are copied.
- [ ] Save a kit, close and reopen Chrome, and confirm it remains saved.
- [ ] Export CSS variables and open the downloaded CSS file.
- [ ] Paste the CSS variables into a test page and check that the values are valid.

## Notes / limitations
- Chrome internal pages such as `chrome://extensions` cannot be scanned.
- Colour ranking is an estimate based on visible DOM elements, not pixel-by-pixel screenshot analysis.
- The extension scans up to 5,000 page elements to keep the popup responsive.
- Fonts are reported from computed styles; a site's fallback font stack may differ from the font actually rendered on a particular device.
