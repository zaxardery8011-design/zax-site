import type { MetadataRoute } from "next";
import { SITE_URL } from "@/app/lib/metadata";

// robots.txt（2026-09-24，隊長：「現在所有的網站應該都是讓 AI 找到」）。
// Next 16 metadata route：node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/robots.md
// 全站開放；主要 AI 爬蟲另外逐一點名 Allow，讓「歡迎」是明寫的，不是靠 * 推論。
// 名稱拼法依各家官方文件（2026-09-24 查）：
// - OpenAI  https://developers.openai.com/api/docs/bots
// - Anthropic https://support.claude.com/en/articles/8896518
// - Perplexity https://docs.perplexity.ai/guides/bots
// - Google-Extended https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers
// - Applebot-Extended https://support.apple.com/en-us/119829
// - CCBot https://commoncrawl.org/ccbot
// - Bytespider：ByteDance 無可連的官方文件，名稱取自它 UA 字串裡的 token（compatible; Bytespider; ...）
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Bytespider",
];

// 2026-12-21：/go/ 和 /csp-report 不是內容頁，不給爬蟲抓。
// - /go/<repo> 只是記一筆 go_click 再轉去 GitHub；爬蟲順著站內連結打進來，每次都多一筆 bot 點擊，
//   導流計數要自己濾，log 也白白變多。真人點擊不受影響（robots.txt 只管守規矩的爬蟲）。
// - /csp-report 只收 POST，爬蟲 GET 只會拿到 405。
// 每個群組都要寫：爬蟲只照「最符合自己名字的那一組」走（RFC 9309 2.2.1），
// 點名的 AI 爬蟲不會再去看 * 那組，只寫在 * 裡它們看不到。
// /go/ 帶結尾斜線，只擋 /go/ 底下，不會誤擋開頭剛好是 /go 的其他網址。
const NON_CONTENT = ["/go/", "/csp-report"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: NON_CONTENT },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: NON_CONTENT },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
