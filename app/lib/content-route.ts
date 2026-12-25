import type { Route } from "next";

// typedRoutes（next.config.ts）開了之後，<Link href> 只收 Route 型別：寫死在元件裡的路徑打錯，next build 會直接失敗。
// 但 content/** 的 href 在 content/schema.ts 宣告成 string（內容歸 A 管，這裡不動），型別資訊進來就沒了，
// 只能在這裡標成 Route。經過這個函式的連結「還沒被型別檢查」；schema 把 href 改成 Route 之後，這支和呼叫點都可以拿掉。
export function contentRoute(href: string): Route {
  return href as Route;
}
