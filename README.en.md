# IconPicker

[日本語](README.md)

Search Tabler Icons and compare related variants in a radial menu. Embed IconPicker in your app's WebView or a browser iframe. Color selection is optional: the host app decides whether to enable it and supplies its own color dialog and available colors. When enabled, the square button to the right of the selected icon opens that dialog.

<p>
  <img src="https://raw.githubusercontent.com/AkanasuWorks/IconPicker/c1d8ace06c0b110f366efedd928e65cccfeaa935/docs/images/icon-catalog.png" alt="Icon catalog with categories and a color-coded selection history" width="360">
  <img src="https://raw.githubusercontent.com/AkanasuWorks/IconPicker/c1d8ace06c0b110f366efedd928e65cccfeaa935/docs/images/radial-menu.png" alt="Radial menu showing calendar icon variants" width="360">
</p>

## Try it

With Node.js 26, run:

```sh
npm ci
npm start
```

Open the preview (`http://127.0.0.1:4173/preview`). To try the picker in English, open the English preview (`http://127.0.0.1:4173/preview?lang=en`). To edit the classification, open the organizer (`http://127.0.0.1:4173/organizer`) on the same development server. In the classification list, click the icon beside a category or section name to change it.

## Embed in an app

```sh
npm run build:distribution
```

`dist/picker.html` is a self-contained picker with its styles and SVG icons. `dist/layout.json` contains the classification, direction, and arrangement data. When the picker sends `ready`, the host loads the JSON and sends it to the picker.

```js
const loadMessage = {
  type: "load",
  layout, // data from layout.json
  selected: "tabler:outline:star",
  locale: "en",
  colorPicker: true,           // false to disable; off by default for new integrations
  selectedColor: "blue",        // optional host-defined ID
  selectedColorValue: "#568ee0", // optional preview swatch
};
```

| Message from IconPicker | Meaning |
| --- | --- |
| `{ type: "ready" }` | Send the initial data. |
| `{ type: "open-color-picker", requestId, id, colorId, anchor }` | Open the host's color dialog. The anchor is `{ x, y, width, height }` in the picker viewport. |
| `{ type: "selected", id, colorId?, colorValue? }` | The icon is confirmed; the default color omits the color fields. |
| `{ type: "clear-history" }` | The user confirmed clearing selection history; clear the host’s saved history. |
| `{ type: "cancel" }` | Close IconPicker. |

The host owns the color dialog and defines the color IDs. Set `colorPicker: true` to show a square color button next to the selected icon. Reply with the same request ID: `{ type: "color-picker-result", requestId, color: { id: "blue", value: "#568ee0" } }`. The six-digit hex value is optional and used to preview the selected color. Send `color: null` to reset to the default, or omit `color` to cancel without changing the selection. To show color previews in history, pass entries like `{ id, colorId, colorValue }` in `history`. To disable color explicitly, set `colorPicker: false`; existing integrations that omit `colorPicker` and still pass `palette` continue to work.

Send replies with `webview.postMessage(message)` for VS Code, or `iframe.contentWindow.postMessage(message, pickerOrigin)` for an iframe. For iframe messages, verify both `event.source === iframe.contentWindow` and `event.origin === pickerOrigin` on receipt. Add the iframe's position to the anchor when placing a color dialog in the parent viewport.

Set `locale: "en"` to show picker controls and built-in section and category names in English. Japanese is the default. Custom names are kept as entered, and both Japanese and English built-in names can be searched.

A host that persists selection history should remove it on `clear-history`. Optionally reply with `{ type: "history-cleared" }`; if removal fails, send `{ type: "clear-history-failed" }` to restore the history and show an error.

When serving assets separately during development, the Node.js API also supports `renderPage("picker", options)`.

## Development

Run `npm test` to run the test suite. Run `npm run build` to regenerate the Tabler icon bundle and HTML templates.

The organizer highlights only icons added after `reviewedTablerVersion` in `scripts/build-icons.cjs`. After reviewing and classifying a release, advance this baseline and run `npm run build` to dismiss its badges and filter.

## License

The bundled Tabler Icons are provided under the MIT License. When redistributing them, include the [copyright and full license text](licenses/Tabler-MIT.txt). IconPicker itself is distributed under the [MIT License](LICENSE).
