import type { NextConfig } from "next";

// 資安盾牌（2026-09-24）：全站安全標頭。
// 借鏡：Next.js 官方 headers / CSP 指南、OWASP Secure Headers Project、vercel/next.js examples/with-strict-csp。
// 全站是靜態預渲染頁，nonce 需要動態渲染，所以不走 proxy + nonce，直接在這裡掛固定標頭。

// CSP 先用 Report-Only：只回報、不擋。允許清單依站上實際外部資源盤出來：
// - script-src gc.zgo.at：GoatCounter 的 count.js（SiteShell）
// - script-src 'unsafe-inline'：靜態頁的 Next/React 內嵌啟動腳本（__next_f）與 GoatCounter 訪客數 inline 腳本，無 nonce 可用
// - connect-src zaxtw.goatcounter.com：count.js 的 /count beacon 與首頁訪客數 /counter/*.json
// - img-src zaxtw.goatcounter.com：count.js 在不支援 sendBeacon 時退回用圖片打點
// - style-src 'unsafe-inline'：React style 屬性與 Next 注入的 inline style
// - font-src 'self'：next/font/google 在 build 時自託管字型，不向 Google 取
// - form-action app.kit.com：電子報表單 POST 到 Kit（NewsletterSignup）
// 轉 enforce 前再加 upgrade-insecure-requests（Report-Only 會忽略它，只會吵 console）。
// 2026-12-19 加回報端點 /csp-report（app/csp-report/route.ts）：Report-Only 少了它，違規只印在訪客的 console，
// 我們一筆都收不到。只掛 report-uri，不掛 report-to：Chrome 看到 report-to 就不送 report-uri，
// 而本機 headless Chrome 實測帶 report-to（相對、絕對網址都試過）一筆都沒送出，只掛 report-uri 才收得到；
// Firefox／Safari 本來就只認 report-uri。report-uri 雖標為舊寫法，三家瀏覽器都還支援。
const cspReportOnly = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://gc.zgo.at",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://zaxtw.goatcounter.com",
  "font-src 'self'",
  "connect-src 'self' https://zaxtw.goatcounter.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://app.kit.com",
  "frame-ancestors 'none'",
  "report-uri /csp-report",
].join("; ");

const securityHeaders = [
  // 不加 preload：preload 進瀏覽器內建清單後很難撤回，要隊長另外決定。
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // 只關站上用不到的功能。clipboard-write 不關：/minibrain 的「複製安裝提示」要用。
  // 2026-12-14 拿掉 browsing-topics=()：Chrome 已把 Topics API 連同這個 policy 名稱移除
  // （blink-dev「Intent to Deprecate and Remove: Topics API」：M144 棄用、M150 移除），
  // 新版 Chrome 看不懂這個名稱，每一頁都在 console 報「Unrecognized feature: 'browsing-topics'」；
  // Firefox／Safari 從來沒實作。留著沒有任何保護作用，只會每頁多一條警告。
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), bluetooth=(), midi=(), magnetometer=(), gyroscope=(), accelerometer=(), display-capture=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Content-Security-Policy-Report-Only", value: cspReportOnly },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // 2026-12-24：站內 <Link href> 改成 build 時型別檢查，打錯路徑或刪掉頁面忘了改連結，next build 直接失敗，
  // 不會等上線變 404。只影響型別檢查，不改產出。動態字串要包 Route（import type { Route } from "next"）。
  typedRoutes: true,
  // 兩個 root layout（app/(zh)、app/en）沒有共用的頂層 layout，對不上任何路由的網址
  // 只能拿到 Next 內建的白底 404；開這個旗標後改由 app/global-not-found.tsx 接。
  experimental: {
    globalNotFound: true,
    // 2026-12-23：Vercel 沿用打包快取，CSS 改了線上仍是舊樣式檔（3f6ccb3），所以每次重新打包。
    turbopackFileSystemCacheForBuild: false,
  },
  async redirects() {
    return [
      { source: "/live1227", destination: "/live1227.html", permanent: false },
      { source: "/tw", destination: "/products", permanent: true },
      { source: "/tw/product", destination: "/products", permanent: true },
      { source: "/tw/product/:path*", destination: "/products", permanent: true },
      { source: "/tw/products/:path*", destination: "/products", permanent: true },
      { source: "/tw/:path*", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
