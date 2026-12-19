const fs = require("node:fs");
const metadata = require("@tabler/icons");
const styles = {
  outline: require("@tabler/icons/tabler-nodes-outline.json"),
};
const categories = {
  Animals: "動物",
  Arrows: "矢印",
  Badges: "バッジ",
  Brand: "ブランド",
  Buildings: "建物",
  Charts: "グラフ",
  Communication: "コミュニケーション",
  Computers: "コンピューター",
  Currencies: "通貨",
  Database: "データベース",
  Design: "デザイン",
  Development: "開発",
  Devices: "機器",
  Document: "文書",
  "E-commerce": "買い物",
  Electrical: "電気",
  Extensions: "拡張",
  Food: "食べ物",
  Games: "ゲーム",
  Gender: "性別",
  Gestures: "ジェスチャー",
  Health: "健康",
  Laundry: "洗濯",
  Letters: "文字",
  Logic: "論理",
  Map: "地図",
  Math: "数学",
  Media: "メディア",
  Mood: "表情",
  Nature: "自然",
  Numbers: "数字",
  Photography: "写真",
  Shapes: "図形",
  Sport: "スポーツ",
  Symbols: "記号",
  System: "システム",
  Text: "テキスト",
  Vehicles: "乗り物",
  "Version control": "バージョン管理",
  Weather: "天気",
  Zodiac: "星座",
};
const ja = {
  book: "本 書籍 読書 辞典",
  user: "人物 人 ユーザー",
  users: "集団 人々 グループ",
  building: "建物 組織 学校 大学 会社",
  star: "星 お気に入り",
  heart: "ハート 心",
  calendar: "日付 暦 カレンダー",
  link: "リンク 鎖",
  world: "地球 世界",
  sun: "太陽",
  moon: "月",
  bolt: "雷 稲妻",
  flask: "実験 科学 魔法",
  shield: "盾 防御",
  key: "鍵",
  clock: "時計 時間",
  notes: "メモ 文書",
  music: "音楽",
  photo: "写真 画像",
  folder: "フォルダ",
  flag: "旗",
  tag: "タグ",
  checkbox: "チェックボックス",
};
const icons = [];
const aliases = {};
// The organizer highlights only styles added after the last reviewed release.
const reviewedTablerVersion = [3, 60, 0];
const recentIds = [];
function addedAfterPreviousBundle(version = "") {
  if (!/^\d+\.\d+(?:\.\d+)?$/.test(version)) return false;
  const [major, minor, patch = 0] = version.split(".").map(Number);
  const current = [major, minor, patch];
  const firstDifference = current.findIndex((part, index) => part !== reviewedTablerVersion[index]);
  return firstDifference !== -1 && current[firstDifference] > reviewedTablerVersion[firstDifference];
}
for (const [style, nodes] of Object.entries(styles)) {
  // Upstream includes deprecated names in the node table but not the metadata.
  // Index exact aliases for compatibility without listing them as separate icons.
  const canonicals = new Map();
  for (const [name, shape] of Object.entries(nodes)) {
    if (!metadata[name]?.styles?.[style]) continue;
    const key = JSON.stringify(shape);
    const matches = canonicals.get(key) ?? [];
    matches.push(name);
    canonicals.set(key, matches);
  }
  for (const [name, shape] of Object.entries(nodes)) {
    const meta = metadata[name];
    if (!meta?.styles?.[style]) {
      const matches = canonicals.get(JSON.stringify(shape));
      if (matches?.length === 1)
        aliases[`tabler:${style}:${name}`] = `tabler:${style}:${matches[0]}`;
      continue;
    }
    const id = "tabler:" + style + ":" + name;
    if (addedAfterPreviousBundle(meta.styles[style].version)) recentIds.push(id);
    icons.push({
      id,
      name,
      style,
      category: categories[meta.category] ?? meta.category ?? "その他",
      search: [
        name,
        ...(meta.tags ?? []),
        categories[meta.category] ?? "",
        ...Object.entries(ja)
          .filter(([k]) => name === k || name.startsWith(k + "-"))
          .map(([, v]) => v),
      ]
        .join(" ")
        .toLowerCase(),
      nodes: shape,
    });
  }
}
const names = new Set(icons.map((i) => i.name));
const groups = [
  {
    id: "life",
    name: "人・生き物",
    icon: "user",
    categories: ["動物", "性別", "表情", "ジェスチャー"],
  },
  {
    id: "places",
    name: "場所・移動",
    icon: "map-pin",
    categories: ["建物", "地図", "乗り物"],
  },
  {
    id: "nature",
    name: "自然・科学",
    icon: "leaf",
    categories: ["自然", "天気", "星座", "健康", "電気"],
  },
  { id: "time", name: "時間・予定", icon: "calendar", categories: [] },
  {
    id: "information",
    name: "文書・情報",
    icon: "book",
    categories: [
      "文書",
      "テキスト",
      "文字",
      "データベース",
      "コミュニケーション",
      "バージョン管理",
    ],
  },
  {
    id: "actions",
    name: "操作・状態",
    icon: "adjustments",
    categories: ["矢印", "論理", "バッジ", "拡張", "システム"],
  },
  {
    id: "tools",
    name: "道具・活動",
    icon: "tools",
    categories: [
      "機器",
      "コンピューター",
      "ゲーム",
      "スポーツ",
      "食べ物",
      "買い物",
      "洗濯",
      "写真",
      "メディア",
      "開発",
      "デザイン",
      "ブランド",
    ],
  },
  {
    id: "symbols",
    name: "記号・装飾",
    icon: "shapes",
    categories: ["図形", "数字", "記号", "数学", "通貨"],
  },
];
function classification(i) {
  if (
    /^(calendar|clock|alarm|hourglass|stopwatch|timeline|watch)(-|$)/.test(
      i.name,
    )
  )
    return [
      "time",
      /^calendar/.test(i.name)
        ? "カレンダー"
        : /^(clock|watch)/.test(i.name)
          ? "時計"
          : "予定・期限",
    ];
  if (/^(link|unlink|external-link|world-www)(-|$)/.test(i.name))
    return ["information", "リンク"];
  if (/^(user|users|man|woman|baby|friends|gender|mood|hand)(-|$)/.test(i.name))
    return [
      "life",
      /^(user|users|man|woman|baby|friends)/.test(i.name)
        ? "人物・集団"
        : i.category,
    ];
  if (/^(lock|key|shield|password|fingerprint)(-|$)/.test(i.name))
    return ["actions", "セキュリティ"];
  if (
    /^(check|circle-check|alert|exclamation|ban|x|circle-x)(-|$)/.test(i.name)
  )
    return ["actions", "確認・警告"];
  if (/^(arrow|arrows|chevron|chevrons|caret|direction)(-|$)/.test(i.name))
    return ["actions", "矢印・方向"];
  if (/^(layout|window|browser|app|apps|menu|sidebar)(-|$)/.test(i.name))
    return ["actions", "画面・レイアウト"];
  if (/^(file|files|folder|folders)(-|$)/.test(i.name))
    return ["information", "ファイル・フォルダ"];
  if (/^(book|books|notebook|notes|note|clipboard)(-|$)/.test(i.name))
    return ["information", "本・メモ"];
  if (
    /^(align|spacing|text|indent|list|typography|bold|italic|underline)(-|$)/.test(
      i.name,
    )
  )
    return ["information", "文章の書式"];
  if (/^(mail|message|messages|phone|address)(-|$)/.test(i.name))
    return ["information", "連絡・会話"];
  if (/^(music|piano|guitar|headphones|microphone)(-|$)/.test(i.name))
    return ["tools", "音楽・音声"];
  if (/^(player|video|movie|cast|screen)(-|$)/.test(i.name))
    return ["tools", "映像・再生"];
  if (/^(chart|graph|trending)(-|$)/.test(i.name)) return ["symbols", "グラフ"];
  const g = groups.find((g) => g.categories.includes(i.category)) ?? groups[7];
  return [g.id, i.category === "システム" ? "操作・状態" : i.category];
}
for (const i of icons) {
  const bits = i.name.split("-");
  i.family = i.name;
  for (let n = 1; n < bits.length; n++) {
    const prefix = bits.slice(0, n).join("-");
    if (names.has(prefix)) {
      i.family = prefix;
      break;
    }
  }
}
const byName = new Map(icons.map((i) => [i.name, i]));
for (const i of icons) {
  const base = byName.get(i.family);
  [i.group, i.section] = classification(base);
  i.search += " " + groups.find((g) => g.id === i.group).name + " " + i.section;
}
fs.writeFileSync(
  "assets/tabler-icons.js",
  "/* Tabler Icons — MIT; see tabler-icons-LICENSE.txt */\nvar IconPickerIcons = (()=>{const icons=" +
    JSON.stringify(icons) +
    ";const aliases=" +
    JSON.stringify(aliases) +
    ";const index=new Map(icons.map(i=>[i.id,i]));return {icons,recentIds:" +
    JSON.stringify(recentIds) +
    ",groups:" +
    JSON.stringify(groups) +
    ',get(key){if(typeof key!=="string")return;const id=key.startsWith("tabler:")?key:"tabler:outline:"+key;return index.get(id)||index.get(aliases[id]);}};})();\n',
);
fs.copyFileSync(
  require("node:path").join(require("node:path").dirname(require.resolve("@tabler/icons")), "LICENSE"),
  "assets/tabler-icons-LICENSE.txt",
);
console.log(`Bundled ${icons.length} Tabler icons`);
