import { pageMetadata } from "@/app/lib/metadata";
import { Card, CTAButton, SectionHeader } from "@/app/components";
import { CopyInstallPrompt } from "./CopyInstallPrompt";

const REPO_URL = "https://github.com/zaxardery8011-design/aiwff-runtime";
const INSTALL_DOC_URL =
  "https://github.com/zaxardery8011-design/aiwff-runtime/blob/master/docs/zh-TW/install.md";
const USAGE_DOC_URL =
  "https://github.com/zaxardery8011-design/aiwff-runtime/blob/master/docs/zh-TW/usage.md";
const ISSUES_URL =
  "https://github.com/zaxardery8011-design/aiwff-runtime/issues";
const LINE_URL = "https://line.me/R/ti/p/@395jcpsb";

const installPrompt = `你是我的本機 coding agent。請幫我安裝並驗證 aiwff-runtime。

目標：
- clone 官方 repo 到本機工作資料夾
- 只跑 mock demo
- 不接 Telegram、LINE、Claude OAuth、Task Scheduler
- 不讀取、上傳或修改我的私人檔案
- 安裝完成後啟動 WebUI，並回報可開啟的 localhost URL

步驟：
1. git clone https://github.com/zaxardery8011-design/aiwff-runtime
2. cd aiwff-runtime
3. 檢查 Node.js 與 npm：node --version；npm --version。Node.js 必須 >= 18。
4. npm install
5. npm run doctor
6. MOCK_WORKER=1 npm run demo
7. npm run verify-demo
8. npm run web
9. 回報：demo task id / artifact path / verifier verdict / localhost URL

如果任何一步失敗，不要亂改系統、不要接 Telegram/OAuth、不要改 Task Scheduler；先停下來回報錯誤與你已執行的命令。`;

const installCommands = `git clone https://github.com/zaxardery8011-design/aiwff-runtime
cd aiwff-runtime
# 對你的 AI coding agent 說：「照 INSTALL_AI.md 幫我裝好」`;

// 路線 B 的命令逐字照官方安裝手冊 docs/zh-TW/install.md §2 步驟 1-8,
// 不是另外寫一套。npm install 標「可選」是因為這專案 package.json 沒有 dependencies。
const manualCommands = `git clone https://github.com/zaxardery8011-design/aiwff-runtime
cd aiwff-runtime

# 確認 Node 版本,要 >= v18
node --version

# 建 .env(Windows PowerShell)
Copy-Item .env.example .env
# bash / macOS / Linux 用 cp .env.example .env

# 可選,本專案零外部相依
npm install

# 自檢
npm run doctor

# 跑一次完整任務
npm run demo

# 驗證產出
npm run verify-demo

# 開 http://127.0.0.1:3100
npm run web`;

const scenarioCards = [
  {
    title: "全在你本機",
    label: "LOCAL FILES",
    body: "待辦、進度和結果在你看得到的資料夾裡。你可以打開那些檔。",
  },
  {
    title: "預設 mock 不需要 API key",
    label: "MOCK MODE",
    body: "要叫 Claude CLI 真的跑，要用你自己的 Claude 帳號。",
  },
  {
    title: "改文字檔就改個性",
    label: "TEXT FIRST",
    body: "想改它的做事方式，就改幾個文字檔，不用先寫程式，也不用先接一堆服務。",
  },
  {
    title: "可選接 Telegram",
    label: "OPTIONAL CHAT",
    body: "想用手機傳訊息丟任務、收結果就接；不想接也能只用瀏覽器。本體是純 Node.js 18+。",
  },
] as const;

const docLinks = [
  {
    title: "安裝手冊 install.md",
    href: INSTALL_DOC_URL,
    body: "一步步把它裝起來、跑通第一次。預設 mock 不需要 API key。要叫 Claude CLI 真的跑，要用你自己的 Claude 帳號。",
  },
  {
    title: "使用手冊 usage.md",
    href: USAGE_DOC_URL,
    body: "學會怎麼用、產出在哪、怎麼調個性。",
  },
  {
    title: "GitHub repo",
    href: REPO_URL,
    body: "想看細節、設定欄位和架構，就看原始碼。",
  },
  {
    title: "GitHub Issues",
    href: ISSUES_URL,
    body: "卡住請到 GitHub Issues 留問題，我們在那邊追。",
  },
] as const;

export const metadata = pageMetadata({
  title: "本機任務引擎 | aiwff-runtime",
  description:
    "本機任務引擎（aiwff-runtime）是每個「做完了」都要留收據的 agent runtime，裝在自己電腦上。預設 mock 不需要 API key。要叫 Claude CLI 真的跑，要用你自己的 Claude 帳號。",
  path: "/minibrain",
});

function BillingCallout({ tone = "light" }: { tone?: "light" | "dark" }) {
  const classes =
    tone === "dark"
      ? "border-amber-300/30 bg-amber-300/10 text-amber-100"
      : "border-amber-300/40 bg-amber-300/12 text-amber-100";

  return (
    <div className={`rounded-lg border p-4 leading-relaxed ${classes}`}>
      <p className="text-base">
        預設 mock 不需要 API key。要叫 Claude CLI 真的跑，要用你自己的 Claude 帳號。
      </p>
    </div>
  );
}

export default function MiniBrainPage() {
  return (
    <main id="main" className="flex flex-col w-full overflow-x-hidden">
      <section className="px-5 sm:px-6 pt-20 pb-14 md:pt-28 md:pb-20 max-w-5xl mx-auto w-full">
        <div className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div>
            <div className="text-xs tracking-[0.3em] text-[color:var(--label)] mb-5">
              開源 · MIT · 全在你本機
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-6">
              幫自己裝一台 <span className="steel-text">本機任務引擎</span>
            </h1>
            <p className="text-base md:text-lg text-[color:var(--fg-1)] leading-relaxed max-w-3xl mb-6">
              把一件事丟給它，它會在你電腦裡跑，做完把結果交回來；你也能用瀏覽器看進度。待辦、進度和結果是你電腦上的檔。你可以打開、備份、搬走。
            </p>
            <p className="text-base md:text-lg text-[color:var(--fg-1)] leading-relaxed max-w-3xl mb-6">
              引擎。預設 mock，不叫任何模型。要真的跑，設 ENABLE_REAL_CLAUDE_WORKER=1。這版用 CLAUDE_CMD 啟動 Claude CLI，參數帶 --print。另外有一條 OpenAI 相容端點，預設關閉，沒有工具，只把回覆寫成檔。Gemini 與 Codex 在 README 寫成以後再加。這版沒把它們接成 worker。
            </p>
            <p className="text-base text-[color:var(--fg-1)] leading-relaxed mb-6">
              不會寫程式？先從{" "}
              <a href="#line-lab" className="text-[color:var(--link)] underline underline-offset-4">
                LINE 實驗室
              </a>{" "}
              開始，不用安裝。
            </p>
            <BillingCallout />
          </div>

          <div className="flex flex-col gap-4">
            <CTAButton href="#install" className="block w-full text-center sm:w-fit">
              看怎麼裝（兩條路）
            </CTAButton>
            <CTAButton
              href="#docs"
              variant="ghost"
              className="block w-full text-center sm:w-fit"
            >
              先讀安裝手冊
            </CTAButton>
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-6 py-16 max-w-5xl mx-auto w-full">
        <SectionHeader badge="WHAT IT DOES" title="它能幫你做什麼">
          待辦、進度和結果在你看得到的資料夾裡。你可以打開那些檔。
        </SectionHeader>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {scenarioCards.map((item) => (
            <Card key={item.title} className="p-5" interactive={false}>
              <div className="text-xs tracking-[0.24em] text-[color:var(--label)] mb-4">
                {item.label}
              </div>
              <h2 className="text-xl font-bold mb-3 text-[color:var(--fg-0)]">
                {item.title}
              </h2>
              <p className="text-sm text-[color:var(--fg-1)] leading-relaxed">
                {item.body}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section id="line-lab" className="px-5 sm:px-6 py-16 max-w-5xl mx-auto w-full">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center rounded-xl border border-[color:var(--label)]/30 bg-[color:var(--label)]/10 p-6 sm:p-8">
          <div>
            <div className="text-xs tracking-[0.3em] text-[color:var(--label)] mb-3">
              TRY FIRST
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
              不想自己裝？先玩玩看
            </h2>
            <p className="text-[color:var(--fg-1)] leading-relaxed max-w-3xl">
              不確定合不合用、或懶得碰命令列，可以先到 LINE 實驗室，跟一個跑起來的 LINE 分身聊，體驗過再決定要不要自己裝。
            </p>
          </div>
          <CTAButton
            href={LINE_URL}
            target="_blank"
            className="w-full justify-center sm:w-fit"
          >
            加 LINE 實驗室
          </CTAButton>
        </div>
      </section>

      <section
        id="install"
        className="px-5 sm:px-6 py-16 max-w-5xl mx-auto w-full"
      >
        <SectionHeader badge="INSTALL" title="開始裝：兩條路，挑一條">
          硬需求只有兩個：Node.js 18 以上、git。裝完你會拿到一個可開的本機網址，預設是{" "}
          <code>http://127.0.0.1:3100</code>。有 coding agent 就走路線 A 讓它代勞；
          手邊沒有、或想自己看著每一步跑，走路線 B 把命令貼進終端機。
          <span className="text-[color:var(--fg-0)]">
            兩條路跑完是同一個結果，B 不是簡化版。
          </span>
        </SectionHeader>

        <div className="flex flex-wrap gap-2 mb-5">
          <span className="text-xs px-3 py-1.5 rounded border border-[color:var(--label)]/30 bg-[color:var(--label)]/10 text-[color:var(--label)]">
            MIT 開源，可先審再跑
          </span>
          <span className="text-xs px-3 py-1.5 rounded border border-[color:var(--label)]/30 bg-[color:var(--label)]/10 text-[color:var(--label)]">
            零外部相依 · 純 Node.js 18+
          </span>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener"
            className="relative text-xs px-3 py-1.5 rounded border border-[color:var(--border)] text-[color:var(--fg-0)] hover:text-[color:var(--link)] transition before:absolute before:inset-x-0 before:-inset-y-2 before:content-['']"
          >
            看原始碼 repo
          </a>
        </div>

        {/* grid-cols-1：lg 以下要明寫欄寬上限，否則 pre 裡不能斷的長網址／命令會用 min-content
            把整欄撐出 320px 畫面外（被 body 的 overflow-x-clip 裁掉、量不到捲軸）。 */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
          <Card className="p-5 sm:p-7 flex flex-col" interactive={false} glow="primary">
            <div className="text-xs tracking-[0.24em] text-[color:var(--label)] mb-4">
              路線 A · 讓 AI 幫你裝
            </div>
            <h3 className="text-xl font-bold mb-3 text-[color:var(--fg-0)]">
              把 prompt 貼給 coding agent
            </h3>
            <p className="text-sm text-[color:var(--fg-1)] leading-relaxed mb-5">
              手邊有 Codex、Claude Code 這類 coding agent 的話，兩步就好：clone 下來，
              然後把下面那段 prompt 整段貼給它。
            </p>

            <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-[color:var(--border)] bg-[color:var(--metal-ink)] on-ink p-4 text-sm leading-relaxed text-[color:var(--fg-0)]">
              <code>{installCommands}</code>
            </pre>

            <details className="mt-5 rounded-lg border border-[color:var(--border)] bg-[color:var(--metal-ink)] on-ink p-4">
              <summary className="-my-3 cursor-pointer py-3 text-sm font-semibold text-[color:var(--link)]">
                展開看它會請 AI 做哪些步驟，包含失敗時怎麼處理
              </summary>
              <pre className="mt-4 max-h-[34rem] overflow-x-auto whitespace-pre-wrap text-sm leading-relaxed text-[color:var(--fg-1)]">
                <code>{installPrompt}</code>
              </pre>
            </details>

            <div className="mt-5">
              <CopyInstallPrompt promptText={installPrompt} />
            </div>
          </Card>

          <Card className="p-5 sm:p-7 flex flex-col" interactive={false} glow="secondary">
            <div className="text-xs tracking-[0.24em] text-[color:var(--label)] mb-4">
              路線 B · 自己貼命令
            </div>
            <h3 className="text-xl font-bold mb-3 text-[color:var(--fg-0)]">
              會開終端機就夠，不用有 AI
            </h3>
            <p className="text-sm text-[color:var(--fg-1)] leading-relaxed mb-5">
              整段照抄就會跑完。這幾行跟{" "}
              <a
                href={INSTALL_DOC_URL}
                target="_blank"
                rel="noopener"
                className="relative whitespace-nowrap text-[color:var(--link)] underline underline-offset-4 before:absolute before:inset-x-0 before:-inset-y-[13px] before:content-['']"
              >
                官方安裝手冊 §2
              </a>{" "}
              是同一套，不是另外寫的簡版。
            </p>

            <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-[color:var(--border)] bg-[color:var(--metal-ink)] on-ink p-4 text-sm leading-relaxed text-[color:var(--fg-0)]">
              <code>{manualCommands}</code>
            </pre>

            <p className="mt-5 text-sm text-[color:var(--fg-1)] leading-relaxed">
              複製出來的 <code>.env</code> 不用改任何一行，
              <code>MOCK_WORKER=1</code> 已經是預設值。{" "}
              <span className="text-[color:var(--fg-0)]">跑到 demo 那步就算成功了：</span>
              它會印出 Task ID 與 Artifact 路徑，那個檔案就在你電腦上，打開看得到內容。
              <code>npm run verify-demo</code> 是拿它去對驗，不是我說跑完了。
            </p>

            <div className="mt-5">
              <CopyInstallPrompt
                promptText={manualCommands}
                label="複製這幾行命令"
                copiedLabel="已複製命令"
                copiedHint="已複製，可以貼進 PowerShell 或終端機。"
              />
            </div>
          </Card>
        </div>

        <div className="mt-5">
          <BillingCallout tone="dark" />
        </div>

      </section>

      <section
        id="docs"
        className="px-5 sm:px-6 py-16 max-w-5xl mx-auto w-full"
      >
        <SectionHeader badge="DOCS / GITHUB" title="想深入？看手冊與原始碼">
          安裝、使用、架構與支援入口都放在公開 repo；技術支援走 GitHub Issues，完整版或客製再找 zax.com.tw。
        </SectionHeader>
        <div className="grid gap-4 md:grid-cols-2">
          {docLinks.map((item) => (
            <Card
              as="a"
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener"
              className="p-5 flex flex-col min-h-48"
            >
              <h2 className="text-xl font-bold mb-3 text-[color:var(--fg-0)]">
                {item.title}
              </h2>
              <p className="text-sm text-[color:var(--fg-1)] leading-relaxed mb-5">
                {item.body}
              </p>
              <span className="mt-auto text-sm text-[color:var(--link)]">
                開啟連結 →
              </span>
            </Card>
          ))}
        </div>
      </section>

      <section className="px-5 sm:px-6 py-16 max-w-5xl mx-auto w-full">
        <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--metal-ink-raise)] p-6 sm:p-8 text-center">
          <div className="text-xs tracking-[0.3em] text-[color:var(--label)] mb-3">
            FULL AIWFF / CUSTOM
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            想要完整版 / 客製化？
          </h2>
          <p className="mx-auto max-w-3xl text-[color:var(--fg-1)] leading-relaxed mb-6">
            本機任務引擎是開源最小版本。若你要多台機器一起跑、要規則控管、要接進你自己的流程，或想要有人幫你導入客製，聊聊。
          </p>
          <CTAButton href="/contact" className="inline-flex w-full justify-center sm:w-fit">
            聯絡 zax.com.tw
          </CTAButton>
        </div>
      </section>
    </main>
  );
}
