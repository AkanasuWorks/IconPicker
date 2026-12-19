/* Stable, decorative Tabler icons for the catalog's labels. */
(function (root) {
  const categories = new Map(Object.entries({
    生活:"home", 社会:"building-community", 文化:"palette", 科学:"atom", 数学:"function",
    メディア:"photo-video", 情報:"devices", 矢印:"arrows-diagonal", 地理:"world",
    形状:"shape", 生命:"leaf", 表現:"message", 製品:"box", 無分類:"folder-question",
  }));
  const sections = new Map(Object.entries({
    実験:"flask", 自然:"leaf", 動物:"paw", 気象:"cloud", 天文:"planet", 電気:"circuit-resistor",
    地図:"map", 建物:"building", 金融:"coins", 医療:"medical-cross", 権利:"scale",
    証明:"id", 表彰:"trophy", その他:"dots", ブランド:"tags", 端末:"devices", ファイル:"file",
    書式:"typography", 開発:"code", バージョン管理:"git-branch", データベース:"database",
    インターネット:"world", セキュリティ:"shield-lock", アイコン:"icons",
    画面レイアウト:"layout-dashboard", プログラミング言語:"code-dots", 開発基盤:"server",
    人間:"users", 表情:"mood-smile", 服飾:"shirt", 飲食:"tools-kitchen-2", 住宅:"home",
    買い物:"shopping-cart", 移動:"car", 道具:"tools", 対話:"messages", 日時:"calendar",
    再生:"player-play", 編集:"edit", 音響:"volume", 映像:"video", 写真:"camera",
    描画:"brush", 数字:"numbers", 計算:"calculator", 平面:"square", 立体:"cube", 図表:"chart-bar",
    構造:"sitemap", 矢印:"arrow-right", 囲い:"square-arrow-right", 複数:"arrows-right",
    線:"arrow-bar-right", 始終点:"arrow-loop-right", その他形状:"arrow-wave-right-up",
    無分類:"folder-question", 文字:"letter-a", 文書:"file-text", 運動:"run",
    娯楽:"device-gamepad-2", 宗教:"building-church", 武具:"shield", 回路:"circuit-resistor",
    交通:"car", 施設:"building", 図形:"shape", グラフ:"chart-bar", ネットワーク:"network",
    電子部品:"circuit-resistor", 天気:"cloud", 住まい:"home", 人物:"users",
  }));
  const api = {
    forCategory: (name, library, layout) =>
      library.get(Object.hasOwn(layout?.categoryIcons ?? {}, name) ? layout.categoryIcons[name] : undefined) ??
      library.get(categories.get(name)) ?? library.get("folders"),
    forSection: (section, library) => library.get(section.iconId) ?? library.get(sections.get(section.name)) ??
      library.get(section.families?.[0]?.ids?.[0]) ?? library.get("folder"),
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.IconPickerSectionIcons = api;
})(typeof window !== "undefined" ? window : this);
