// CSP 違規回報端點（2026-12-19）。
// 全站 CSP 從 09-24 起是 Report-Only，但一直沒有回報端點：瀏覽器擋到什麼都只印在訪客自己的 console，
// 我們收不到任何一筆，所以「能不能轉 enforce」一直沒有實際資料可看。這裡只負責收、記一行，不做任何封鎖。
// 記法跟 /go 一樣：console.log 一行 JSON，在 Vercel 的 runtime log 裡用 evt 欄位篩。
//
// next.config.ts 目前只掛 report-uri（原因寫在那邊），但兩種格式都收，之後改掛 report-to 不用動這裡：
// - report-uri：Content-Type application/csp-report，內容 { "csp-report": { ... } }，欄位是 kebab-case
// - report-to（Reporting API）：Content-Type application/reports+json，內容是陣列，
//   每筆 { type: "csp-violation", url, body: { ... } }，body 欄位是 camelCase
//
// 只記判斷要不要放行需要的欄位，網址去掉 query 與 fragment，避免把訪客網址上的參數寫進 log。
// 這個端點任何人都打得到，所以限制大小與筆數，格式不對就回 400，不記內容。

const MAX_BYTES = 16 * 1024;
const MAX_REPORTS = 20;
const MAX_FIELD = 200;

type Raw = Record<string, unknown>;

function str(v: unknown): string {
  return typeof v === "string" ? v.slice(0, MAX_FIELD) : "";
}

// 網址只留 origin＋path；"inline"、"eval"、"data" 這類關鍵字原樣保留。
function stripUrl(v: unknown): string {
  const s = str(v);
  if (!s.includes("://")) return s;
  try {
    const u = new URL(s);
    return (u.origin + u.pathname).slice(0, MAX_FIELD);
  } catch {
    return "";
  }
}

function fromLegacy(r: Raw) {
  return {
    directive: str(r["effective-directive"]) || str(r["violated-directive"]),
    blocked: stripUrl(r["blocked-uri"]),
    page: stripUrl(r["document-uri"]),
    source: stripUrl(r["source-file"]),
    line: typeof r["line-number"] === "number" ? r["line-number"] : null,
    disposition: str(r["disposition"]),
  };
}

function fromReportingApi(b: Raw) {
  return {
    directive: str(b.effectiveDirective),
    blocked: stripUrl(b.blockedURL),
    page: stripUrl(b.documentURL),
    source: stripUrl(b.sourceFile),
    line: typeof b.lineNumber === "number" ? b.lineNumber : null,
    disposition: str(b.disposition),
  };
}

function isObj(v: unknown): v is Raw {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export async function POST(request: Request) {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BYTES) return new Response(null, { status: 413 });

  const text = await request.text();
  if (text.length > MAX_BYTES) return new Response(null, { status: 413 });

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }

  const rows: ReturnType<typeof fromLegacy>[] = [];
  let format = "";
  if (isObj(data) && isObj(data["csp-report"])) {
    format = "report-uri";
    rows.push(fromLegacy(data["csp-report"]));
  } else if (Array.isArray(data)) {
    format = "report-to";
    for (const item of data.slice(0, MAX_REPORTS)) {
      if (isObj(item) && item.type === "csp-violation" && isObj(item.body)) {
        rows.push(fromReportingApi(item.body));
      }
    }
  }
  if (rows.length === 0) return new Response(null, { status: 400 });

  // 2026-12-20：只記本站頁面送來的報告。report-uri 是相對路徑，瀏覽器一定把報告送回頁面自己的網域，
  // 所以真報告的 page 網域會等於這個請求的網域；對不上（別站頁面、手打、page 空白）就是偽造或無關的，
  // 照收照回 204（不讓對方知道被丟掉），但不記，免得灌進 log 污染轉 enforce 的判斷資料。
  // 網域取 Host 標頭，不取 request.url：本機 next start 實測 request.url 的 host 跟瀏覽器打的網址對不上，
  // 連本站真報告都會被丟掉。這只擋別站頁面和隨手亂丟的請求；自己組 HTTP 請求的人仍能偽造，不是驗證。
  const host = request.headers.get("host") ?? "";
  const own = rows.filter((row) => {
    try {
      return new URL(row.page).host === host;
    } catch {
      return false;
    }
  });

  const ts = new Date().toISOString();
  for (const row of own) {
    console.log(JSON.stringify({ evt: "csp_violation", format, ...row, ts }));
  }
  return new Response(null, { status: 204 });
}
