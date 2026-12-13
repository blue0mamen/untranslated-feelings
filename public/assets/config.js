/* ============================================================
   Untranslated Feelings — SITE-WIDE SETTINGS (edit only this file)
   All external links, product names and CTA copy live here.
   ============================================================ */
window.UF_CONFIG = {
  // Public URL without trailing slash. "__SITE_URL__" is a placeholder:
  // replace it in this file, index.html, robots.txt and sitemap.xml once the URL is fixed
  // (see README: one PowerShell / sed command does all four).
  SITE_URL: "__SITE_URL__",

  SITE_NAME: { en: "Untranslated Feelings", ja: "名もなき感情の処方箋" },

  // Hashtags appended to share text (without #).
  HASHTAGS: { en: ["UntranslatedFeelings"], ja: ["名もなき感情", "UntranslatedFeelings"] },

  // Paid products (Gumroad etc.). Order = display order in the "For quieter nights" section.
  // url: replace the example.gumroad.com links with your real product pages.
  PRODUCTS: [
    {
      id: "feeling-log",
      url: "https://example.gumroad.com/l/feeling-log",
      price: "$7",
      icon: "☾",
      name: { en: "30-Night Feeling Log", ja: "30夜の感情ログ" },
      desc: {
        en: "A printable PDF + Notion template to collect a month of feelings, one quiet line per night, and see the patterns that emerge.",
        ja: "1日1行、夜に気持ちを書きとめるだけ。1か月分の感情を集めて、自分のパターンを見つけるPDF＋Notionテンプレート。"
      },
      cta: { en: "Get the Feeling Log", ja: "感情ログを手に入れる" }
    },
    {
      id: "night-questions",
      url: "https://example.gumroad.com/l/night-questions",
      price: "$5",
      icon: "✦",
      name: { en: "Night Reflection Questions", ja: "夜の振り返り質問集" },
      desc: {
        en: "60 gentle questions for the end of the day — for when you want to look inward without being hard on yourself.",
        ja: "一日の終わりに、自分を責めずに内側を見つめるための、やさしい問いかけ60問。"
      },
      cta: { en: "Get the Questions", ja: "質問集を手に入れる" }
    }
  ],

  // Product shown as the small link right under the generated card.
  CARD_LINK_PRODUCT: "feeling-log",
  CARD_LINK_TEXT: {
    en: "Keep tonight’s feeling in a 30-night log →",
    ja: "今夜の気持ちを、30夜の感情ログに残す →"
  }
};
