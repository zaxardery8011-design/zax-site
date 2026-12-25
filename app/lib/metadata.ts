import type { Metadata, Route, Viewport } from "next";
import type { LayoutContent } from "@/content/schema";

export const SITE_URL = "https://www.zax.com.tw";

/** 站內路徑轉絕對網址（"/" → SITE_URL，與 canonical 同形）；已是絕對網址就原樣回傳。 */
export function absoluteUrl(href: string): string {
  if (!href.startsWith("/")) return href;
  return href === "/" ? SITE_URL : `${SITE_URL}${href}`;
}

// hreflang：一頁同時有中英版時，兩語系都掛同一組 languages；x-default 指中文。
// 2026-12-25：參數收 Route（typedRoutes），canonical／hreflang 的路徑打錯或頁面被刪，next build 直接失敗。
// 這類錯誤在畫面上看不到（不會有 404 連結可點），只有搜尋引擎會收到錯的網址。
export function bilingualAlternates(zhPath: Route, enPath: Route) {
  return {
    "zh-Hant": zhPath,
    en: enPath,
    "x-default": zhPath,
  };
}

/**
 * 分享卡片的圖。八頁共用同一張(來源 scripts/og-cover.html)。
 *
 * 為什麼要在每一頁的 openGraph 裡明寫一次:Next 合併 metadata 時,
 * 頁面的 openGraph 物件是整塊蓋掉 layout 那份,不是逐欄合併 ——
 * 所以 layout 寫了 images 也救不了任何一個子頁面。同 siteName / locale 的處理。
 */
export const OG_IMAGE = {
  url: "/og-cover.png",
  width: 1200,
  height: 630,
  alt: "ZAX:讓 AI 真的把事做完,而且能證明它做了。",
} as const;

// /llms-full.txt 不在 sitemap、robots、llms.txt 裡,這條 <link rel="alternate"> 是站上唯一指向它的入口。
const LLMS_FULL_TYPES = { "text/plain": "/llms-full.txt" };

// 一頁的 <title> 與它分享出去的 og:title 必須是同一句話。
// 分開寫兩份,改一邊就會分岔 —— 而分享卡片那一份,自己在站上永遠看不到,錯了也不會被發現。
// 所以這裡只收一份文案,title / og:title / canonical / og:url 全部從它長出來。
export function pageMetadata({
  title,
  description,
  path,
  languages,
  ogLocale = "zh_TW",
}: {
  title: string;
  description: string;
  /** 站內絕對路徑,例如 "/cases"。canonical 與 og:url 共用。Route 型別:打錯路徑 next build 失敗。 */
  path: Route;
  /** 有另一語系版本時傳 bilingualAlternates(...)，輸出 hreflang */
  languages?: Record<string, string>;
  ogLocale?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: languages
      ? { canonical: path, languages, types: LLMS_FULL_TYPES }
      : { canonical: path, types: LLMS_FULL_TYPES },
    // Next 合併 metadata 時,頁面這個 openGraph 物件會整塊蓋掉 layout 的那份
    // (不是逐欄合併),所以 siteName 與 locale 必須在這裡再寫一次,否則只有首頁有。
    openGraph: {
      title,
      description,
      url: path,
      siteName: "ZAX",
      locale: ogLocale,
      type: "website",
      images: [OG_IMAGE],
    },
  };
}

// 兩個 root layout 共用的 viewport。全站只有深色底（globals.css 的墨底 --metal-ink）:
// - themeColor:手機瀏覽器網址列跟著墨底,不會在深色頁面頂上亮出一條白。
// - colorScheme:宣告整頁是深色,原生的捲軸、輸入框、自動填入底色才會跟著變深;
//   沒宣告時是 normal,這些原生元件照淺色畫。
export const siteViewport: Viewport = {
  themeColor: "#101715",
  colorScheme: "dark",
};

// root layout 的預設 metadata（每一頁沒自己寫 metadata 時的退路）。
// metadataBase 一定要有:各頁的 canonical 與 og:url 用相對路徑寫,靠它組成絕對網址。
export function layoutMetadata(content: LayoutContent): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: content.meta.title,
    description: content.meta.description,
    alternates: { canonical: content.homeHref },
    openGraph: {
      title: content.meta.title,
      description: content.meta.description,
      url: content.homeHref,
      siteName: "ZAX",
      locale: content.ogLocale,
      type: "website",
      images: [OG_IMAGE],
    },
    // 有圖了就要用大圖卡:summary 只會擠出一張縮圖,1200x630 的字會小到看不見。
    twitter: {
      card: "summary_large_image",
    },
  };
}
