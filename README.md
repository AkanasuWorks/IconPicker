# IconPicker

[English](README.en.md)

Tabler Icons を検索し、似たアイコンを円形メニューで比較して選べるアイコンピッカーです。アプリのWebViewや、ブラウザのiframeに組み込めます。色選択は任意です。使うかどうか、どの色を選べるか、どんな画面を開くかは、組み込むアプリ（呼び出し元）が設定します。有効にすると、選択したアイコンの右にある四角いボタンから、そのアプリの色選択画面を開けます。

<p>
  <img src="https://raw.githubusercontent.com/AkanasuWorks/IconPicker/c1d8ace06c0b110f366efedd928e65cccfeaa935/docs/images/icon-catalog.png" alt="色付きの履歴とカテゴリ別のアイコン一覧" width="360">
  <img src="https://raw.githubusercontent.com/AkanasuWorks/IconPicker/c1d8ace06c0b110f366efedd928e65cccfeaa935/docs/images/radial-menu.png" alt="カレンダーの差分を比較できる円形メニュー" width="360">
</p>

## 試す

Node.js 26 で以下を実行し、プレビュー（`http://127.0.0.1:4173/preview`）を開きます。

```sh
npm ci
npm start
```

英語で試す場合は、英語版のプレビュー（`http://127.0.0.1:4173/preview?lang=en`）を開きます。分類を編集するときは、同じ開発サーバーの整理画面（`http://127.0.0.1:4173/organizer`）を開きます。分類一覧では、大・小セクション名の左にあるアイコンをクリックすると変更できます。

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
  locale: "ja",           // "en" でピッカーの操作と標準分類名を英語に
  colorPicker: true,      // false で無効。新規連携で省略した場合も無効
  selectedColor: "blue",  // 任意。呼び出し元の色ID
  selectedColorValue: "#568ee0", // 任意。現在色の表示用
};
```

| ピッカーからのメッセージ | 意味 |
| --- | --- |
| `{ type: "ready" }` | 初期データを受け取れる状態 |
| `{ type: "open-color-picker", requestId, id, colorId, anchor }` | 呼び出し元で色選択ウィンドウを開く。 `anchor` はピッカー内のビューポート座標 `{ x, y, width, height }` |
| `{ type: "selected", id, colorId?, colorValue? }` | アイコン選択を確定。既定色では色の項目を省略 |
| `{ type: "clear-history" }` | ユーザーが履歴消去を確定。呼び出し元も保存した履歴を消去 |
| `{ type: "cancel" }` | アイコンピッカーを閉じる |

色選択から戻るときは、同じ `requestId` で `{ type: "color-picker-result", requestId, color: { id: "blue", value: "#568ee0" } }` を返します。 `value` はプレビュー用の任意の6桁カラーコードです。既定色に戻すなら `color: null`、色の変更をキャンセルした場合は `color` を省略して返してください。色ID・色選択画面・保存方法は呼び出し元が管理します。履歴の色を再表示する場合は `history` に `{ id, colorId, colorValue? }` を渡します。

VS Code WebViewには `webview.postMessage(message)` で返します。iframeには `iframe.contentWindow.postMessage(message, pickerOrigin)` で返し、受信時に `event.source === iframe.contentWindow` と `event.origin === pickerOrigin` を確認してください。親側に色選択を置く場合は、 `anchor` にiframeの表示位置を足して配置できます。

`locale` を `"en"` にすると、ピッカーの検索・履歴・色選択などの操作、標準のセクション・カテゴリ名が英語になります。独自の名前はそのまま表示され、標準の分類名は日本語・英語どちらでも検索できます。既存の `palette` を使う連携は、 `colorPicker` を省略すると引き続き動作します。

履歴を永続化する呼び出し元は、`clear-history` を受け取ったら保存した履歴を削除します。必要に応じて `{ type: "history-cleared" }` を、失敗した場合は `{ type: "clear-history-failed" }` を返すと、ピッカーは履歴を復元してエラーを表示します。

開発中に個別のアセットを読み込む場合は、既存のNode.js API `renderPage("picker", options)` も使えます。

## 開発

`npm test` でテストを実行します。TablerアイコンやHTMLテンプレートの生成には `npm run build` を使います。

整理画面の「追加」は `scripts/build-icons.cjs` の `reviewedTablerVersion` より新しいアイコンだけに付きます。追加分の分類が済んだら基準を確認済みのバージョンに進め、`npm run build` でバッジと絞り込みを非表示にします。

## ライセンス

同梱する Tabler Icons は MIT License です。再配布時は[著作権表示とライセンス全文](licenses/Tabler-MIT.txt)を同梱してください。IconPicker 本体も [MIT License](LICENSE) で公開します。
