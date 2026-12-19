# IconPicker

Tabler Icons を検索し、似たアイコンを円形メニューで比較して選べるアイコンピッカーです。アプリのWebViewや、ブラウザのiframeに組み込めます。呼び出し元がパレットを渡すと、アイコンと一緒に色も選べます。

<p>
  <img src="https://raw.githubusercontent.com/AkanasuWorks/IconPicker/c1d8ace06c0b110f366efedd928e65cccfeaa935/docs/images/icon-catalog.png" alt="色付きの履歴とカテゴリ別のアイコン一覧" width="360">
  <img src="https://raw.githubusercontent.com/AkanasuWorks/IconPicker/c1d8ace06c0b110f366efedd928e65cccfeaa935/docs/images/radial-menu.png" alt="カレンダーの差分を比較できる円形メニュー" width="360">
</p>

## 試す

Node.js 26 で以下を実行し、[プレビュー](http://127.0.0.1:4173/preview)を開きます。

```sh
npm ci
npm start
```

分類を編集するときは、同じ開発サーバーの[整理画面](http://127.0.0.1:4173/organizer)を開きます。

## アプリに組み込む

```sh
npm run build:distribution
```

`dist/picker.html` にUI・スタイル・SVGを、`dist/layout.json` に分類・方向・配置のデータを出力します。ホストはHTMLを表示し、ピッカーが送る `ready` に応じてJSONを渡してください。

```js
const loadMessage = {
  type: "load",
  layout, // layout.json を読み込んだデータ
  selected: "tabler:outline:star",
  selectedColor: "blue",
  palette: [
    { id: "blue", label: "青", value: "#568ee0" },
    { id: "red", label: "赤", value: "#e15b64" },
  ],
};
```

VS CodeのWebViewでは `webview.postMessage(loadMessage)` を使います。iframeでは対象フレームへ `postMessage` で渡し、受信する際は送信元がそのiframeであることを確認します。

| ピッカーからのメッセージ | 意味 |
| --- | --- |
| `{ type: "ready" }` | 初期データを受け取れる状態 |
| `{ type: "selected", id: "tabler:outline:star", colorId: "blue" }` | 選択確定。既定色では `colorId` を省略 |
| `{ type: "cancel" }` | キャンセル |

パレットは任意です。色には6桁の16進表記を使います。色IDの意味と保存方法は呼び出し元が決めます。 履歴は `history` に `{ id, colorId }` の配列を渡すと、再選択時に色も復元されます。

開発中に個別のアセットを読み込む場合は、既存のNode.js API `renderPage("picker", options)` も使えます。

## 開発

`npm test` でテストを実行します。TablerアイコンやHTMLテンプレートの生成には `npm run build` を使います。

## ライセンス

同梱する Tabler Icons は MIT License です。再配布時は[著作権表示とライセンス全文](licenses/Tabler-MIT.txt)を同梱してください。IconPicker 本体も [MIT License](LICENSE) で公開します。
