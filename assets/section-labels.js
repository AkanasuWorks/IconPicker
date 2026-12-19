/* Localize picker UI and bundled catalog labels, without changing saved names. */
(function (root) {
  const sections = {
    "catalog-32": {ja: "実験", en: "Experiments"},
    "catalog-65": {ja: "自然", en: "Nature"},
    "catalog-64": {ja: "動物", en: "Animals"},
    "catalog-54": {ja: "気象", en: "Weather"},
    "catalog-53": {ja: "天文", en: "Astronomy"},
    "catalog-31": {ja: "電気", en: "Electricity"},
    "catalog-61": {ja: "地図", en: "Maps"},
    "catalog-19": {ja: "建物", en: "Buildings"},
    "section-240815ea-32b1-4d77-9f44-1d428c4489f3": {ja: "金融", en: "Finance"},
    "catalog-27": {ja: "医療", en: "Healthcare"},
    "catalog-9": {ja: "権利", en: "Rights/Licenses"},
    "catalog-44": {ja: "証明", en: "Credentials"},
    "catalog-7": {ja: "表彰", en: "Awards"},
    "section-6c82919e-d789-47e7-8d67-ef3a05203a9b": {ja: "その他", en: "Miscellaneous"},
    "catalog-57": {ja: "ブランド", en: "Brands"},
    "catalog-23": {ja: "端末", en: "Devices"},
    "catalog-26": {ja: "ファイル", en: "Files"},
    "catalog-41": {ja: "書式", en: "Formatting"},
    "catalog-1": {ja: "開発", en: "Development"},
    "catalog-18": {ja: "バージョン管理", en: "Versioning"},
    "catalog-15": {ja: "データベース", en: "Databases"},
    "catalog-2": {ja: "インターネット", en: "Web/Networks"},
    "catalog-6": {ja: "セキュリティ", en: "Security"},
    "section-2991c688-a5f3-411b-a6f7-57c40fe63052": {ja: "アイコン", en: "Icons"},
    "catalog-4": {ja: "画面レイアウト", en: "Layouts"},
    "catalog-programming-languages": {ja: "プログラミング言語", en: "Languages"},
    "catalog-brand-11-2": {ja: "開発基盤", en: "Platforms"},
    "catalog-63": {ja: "人間", en: "People"},
    "catalog-47": {ja: "表情", en: "Expressions"},
    "catalog-38": {ja: "服飾", en: "Apparel"},
    "catalog-21": {ja: "飲食", en: "Food/Drink"},
    "catalog-20": {ja: "住宅", en: "Home/Furniture"},
    "catalog-60": {ja: "買い物", en: "Shopping"},
    "catalog-56": {ja: "移動", en: "Transportation"},
    "catalog-17": {ja: "道具", en: "Tools"},
    "catalog-13": {ja: "対話", en: "Communication"},
    "catalog-36": {ja: "日時", en: "Date/Time"},
    "section-5301f4a5-0003-4002-b427-313775f54135": {ja: "再生", en: "Playback"},
    "catalog-58": {ja: "編集", en: "Editing"},
    "catalog-28": {ja: "音響", en: "Sound"},
    "catalog-35": {ja: "映像", en: "Video"},
    "catalog-24": {ja: "写真", en: "Photography"},
    "catalog-16": {ja: "描画", en: "Drawing"},
    "catalog-66": {ja: "数字", en: "Numbers"},
    "catalog-22": {ja: "計算", en: "Calculation"},
    "catalog-39": {ja: "平面", en: "2D"},
    "section-49686948-317b-4d93-9a90-685ccbe53c22": {ja: "立体", en: "3D"},
    "catalog-0": {ja: "図表", en: "Charts"},
    "catalog-12": {ja: "構造", en: "Structures"},
    "catalog-62": {ja: "単一", en: "Single"},
    "section-2a395f08-c7c7-49f3-8757-4ec45eb352d3": {ja: "囲い", en: "Enclosed"},
    "section-84d11eca-e398-410a-880d-cbadf23330b9": {ja: "複数", en: "Multiple"},
    "section-3571f9ce-1ab3-44d3-811f-032c203c7eb9": {ja: "線", en: "Lines"},
    "section-67e9c6af-e3c6-4544-9fb4-00f69ad0fd44": {ja: "始終点", en: "Endpoints"},
    "section-52d72644-0454-49af-8cca-e3472d490584": {ja: "その他形状", en: "Other"},
    "unclassified": {ja: "無分類", en: "Unclassified"},
    "catalog-40": {ja: "文字", en: "Letters/Symbols"},
    "catalog-49": {ja: "文書", en: "Documents"},
    "catalog-59": {ja: "運動", en: "Sports"},
    "catalog-34": {ja: "娯楽", en: "Entertainment"},
    "catalog-42": {ja: "宗教", en: "Religion"},
    "catalog-14": {ja: "武具", en: "Arms/Armor"},
  };
  // A layout generated without a host-provided layout follows the older
  // classification table, whose section IDs depend on the icon traversal order.
  const generatedEnglishByName = {
    ...Object.fromEntries(Object.values(sections).map(({ja,en}) => [ja,en])),
    "矢印": "Arrows",
    "交通": "Transportation",
    "施設": "Facilities",
    "図形": "Shapes",
    "グラフ": "Charts",
    "ネットワーク": "Networks",
    "入力": "Input",
    "操作": "Controls",
    "検索": "Search",
    "画面": "Screens",
    "認証": "Authentication",
    "通信": "Connectivity",
    "通知": "Notifications",
    "人物": "People",
    "身体": "Body",
    "身振り": "Gestures",
    "ゲーム": "Games",
    "スポーツ": "Sports",
    "住まい": "Home/Furniture",
    "日用品": "Essentials",
    "錠前": "Locks",
    "防災": "Safety",
    "衣類": "Clothing",
    "区分": "Designations",
    "文化": "Culture",
    "階級": "Ranks",
    "天気": "Weather",
    "数学": "Mathematics",
    "研究": "Research",
    "電子部品": "Components",
    "制作": "Production",
    "配置": "Arrangement",
    "音楽": "Music",
    "ゲーム機": "Consoles",
    "電子機器": "Electronics",
  };
  const categories = {
    "地理": "Geography",
    "形状": "Shapes",
    "生命": "Life",
    "表現": "Expression",
    "製品": "Products",
    "生活": "Lifestyle",
    "社会": "Society",
    "文化": "Culture",
    "科学": "Science",
    "数学": "Mathematics",
    "メディア": "Media",
    "情報": "Technology",
    "矢印": "Arrows",
    "無分類": "Unclassified",
    "未分類": "Uncategorized",
  };

  function sectionEnglish(section, generated = false) {
    if (generated && Object.hasOwn(generatedEnglishByName, section.name))
      return generatedEnglishByName[section.name];
    const entry = Object.hasOwn(sections, section.id) ? sections[section.id] : undefined;
    return entry?.ja === section.name ? entry.en : undefined;
  }
  function categoryEnglish(name) {
    return Object.hasOwn(categories, name) ? categories[name] : undefined;
  }

  const copy = {
    search: ["検索…", "Search…"],
    searchIcons: ["アイコンを検索", "Search icons"],
    noSelection: ["未選択", "No selection"],
    confirm: ["確定", "Confirm"],
    cancel: ["キャンセル", "Cancel"],
    catalog: ["アイコン目次", "Icon catalog"],
    variants: ["差分を選択", "Choose a variant"],
    chooseLetter: ["文字を選択", "Choose a letter"],
    chooseNumber: ["数字を選択", "Choose a number"],
    closeLetters: ["文字を閉じる", "Close letters"],
    closeNumbers: ["数字を閉じる", "Close numbers"],
    switchAppearance: ["系統を切り替え", "Switch appearance"],
    emptyAppearance: ["空の系統", "Empty appearance"],
    chooseColor: ["色を選択", "Choose a color"],
    chooseIconColor: ["アイコンの色を選択", "Choose icon color"],
    defaultColor: ["既定色", "Default color"],
    defaultColorShort: ["既定", "Default"],
    noResults: ["一致するアイコンがありません", "No matching icons"],
    loadFailed: ["アイコンを読み込めませんでした。", "Could not load the icons."],
    selectionSaveFailed: ["選択履歴を保存できませんでした。", "Could not save the selection history."],
    history: ["履歴", "History"],
    clearHistory: ["履歴を消去", "Clear history"],
    clearHistoryConfirm: ["アイコンの選択履歴を消去しますか？", "Clear your icon selection history?"],
    historyCleared: ["履歴を消去しました。", "History cleared."],
    clearHistoryFailed: ["履歴を消去できませんでした。", "Could not clear the history."],
    preview: ["呼び出し元のボタンから開くプレビュー", "Preview the picker in a host app."],
    openPicker: ["アイコンを選択", "Choose an icon"],
    enableColor: ["色も選択する", "Enable color selection"],
    language: ["言語", "Language"],
  };
  const colors = {
    gray: ["灰", "Gray"], brown: ["茶", "Brown"], orange: ["橙", "Orange"], yellow: ["黄", "Yellow"],
    green: ["緑", "Green"], blue: ["青", "Blue"], purple: ["紫", "Purple"], pink: ["桃", "Pink"], red: ["赤", "Red"],
  };
  function text(locale, key) {
    return copy[key][locale === "en" ? 1 : 0];
  }
  function colorLabel(locale, id) {
    return Object.hasOwn(colors, id) ? colors[id][locale === "en" ? 1 : 0] : undefined;
  }

  const labels = {sectionEnglish, categoryEnglish, text, colorLabel};
  if (typeof module !== "undefined" && module.exports) module.exports = labels;
  else root.IconPickerSectionLabels = labels;
})(typeof window !== "undefined" ? window : this);
