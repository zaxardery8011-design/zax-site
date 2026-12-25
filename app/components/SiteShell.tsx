import Link from "next/link";
import Script from "next/script";
import type { ReactNode } from "react";
import type { LayoutContent, Locale, SocialKind } from "@/content/schema";
import { contentRoute } from "@/app/lib/content-route";
import { enReady } from "@/app/lib/en-ready";
import { LangSwitch } from "./LangSwitch";
import { NavLink } from "./NavLink";

// 兩個 root layout（app/(zh)、app/en）共用的外殼：導覽、頁尾、GoatCounter。
// 字全部從 content/<locale>/layout.ts 來，這支只管版面。

const GOATCOUNTER_CODE = "zaxtw";
const GOATCOUNTER_ENDPOINT = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
      <path
        fill="currentColor"
        d="M13.5 21v-7.4h2.5l.4-2.9h-2.9V8.8c0-.8.2-1.4 1.4-1.4h1.6V4.8c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.1H7.8v2.9h2.6V21h3.1Z"
      />
    </svg>
  );
}

function LineIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
      <path
        fill="currentColor"
        d="M12 4C7.6 4 4 6.8 4 10.3c0 3.1 2.7 5.7 6.4 6.2.3.1.5.3.4.6l-.2 1.5c0 .4.4.7.7.5 4.2-2.1 6.7-4.7 7.7-6.5.6-.8 1-1.5 1-2.3C20 6.8 16.4 4 12 4Zm-3.4 8.1H6.9V8.6h1v2.6h.7v.9Zm1.8 0h-1V8.6h1v3.5Zm3.5 0h-.9l-1.3-1.9v1.9h-1V8.6h.9l1.3 1.9V8.6h1v3.5Zm3.2-2.6h-1.5v.5H17v.9h-1.4v.4h1.5v.8h-2.5V8.6h2.5v.9Z"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="M4.5 6.5h15v11h-15v-11Zm.7 1.1 6.8 5 6.8-5"
      />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
      <path
        fill="currentColor"
        d="M12 3.5a8.5 8.5 0 0 0-2.7 16.6c.4.1.5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.1-.9-1.1-.7-.5.1-.5.1-.5.8.1 1.3.9 1.3.9.7 1.2 1.9.8 2.3.6.1-.5.3-.8.5-1-1.8-.2-3.6-.9-3.6-3.8 0-.8.3-1.5.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.6 7.6 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.5 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3-1.8 3.6-3.6 3.8.3.3.6.8.6 1.6v2c0 .2.1.5.6.4A8.5 8.5 0 0 0 12 3.5Z"
      />
    </svg>
  );
}

function ContactIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="M5 6.5h14v10H8l-3 2.5V6.5Zm4 4h6m-6 3h4"
      />
    </svg>
  );
}

const socialIcon: Record<SocialKind, () => ReactNode> = {
  facebook: FacebookIcon,
  line: LineIcon,
  mail: MailIcon,
  github: GithubIcon,
  contact: ContactIcon,
};

// 發布閘（app/lib/en-ready.ts）：只有過了閘的英文頁才出現在切換鈕的目標裡（中文路徑）。
const EN_READY_PATHS = [
  ...(enReady.home ? ["/"] : []),
  ...(enReady.openSource ? ["/open-source"] : []),
];

// 跳到主要內容（WCAG 2.4.1）：鍵盤使用者不用每頁先 Tab 過整排導覽。
// 目標是每頁 <main id="main">；捲動位置由 globals.css 的 scroll-padding-top 讓開 sticky header。
// 字先放這裡：content/** 的 LayoutContent 沒有這個欄位，要搬進 content 由 A 決定。
const skipLinkLabel: Record<Locale, string> = {
  "zh-Hant": "跳到主要內容",
  en: "Skip to main content",
};

// 目前頁：顏色加底線，不只靠顏色分辨（WCAG 1.4.1）。
// 顏色要加 !：手機那排的 .btn-ghost 寫在 globals.css 沒進 layer，會蓋過 utilities。
const navCurrentClass =
  "aria-[current=page]:text-[color:var(--link)]! aria-[current=page]:underline aria-[current=page]:underline-offset-4";

// 頁尾社群鈕只有圖示、每頁 6 顆（LINE、寄信、聯絡頁都從這裡進）。
// 原本 h-9 w-9（36px），跟導覽同標準拉到 44px（1121 實量 11 頁 × 3 寬，每格 6 顆全部 36×36）。
const socialClass =
  "inline-flex h-11 w-11 items-center justify-center rounded-md btn-ghost transition";

export function SiteShell({
  children,
  content,
  locale,
  newsletter,
}: {
  children: ReactNode;
  content: LayoutContent;
  locale: Locale;
  /** 頁尾上方的電子報帶狀版；英文版沒有英文文案，不傳就不渲染 */
  newsletter?: ReactNode;
}) {
  const { footer } = content;
  // 中文頁的切換鈕在沒對應英文頁時會退回 /en，所以 /en 沒過閘就整顆不渲染。
  // 英文頁本身只有過閘才會渲染 SiteShell，切回中文永遠可用。
  const showLangSwitch = locale === "en" || enReady.home;

  return (
    <>
      <Script
        id="goatcounter-count-script"
        data-goatcounter={GOATCOUNTER_ENDPOINT}
        src="https://gc.zgo.at/count.js"
        strategy="afterInteractive"
      />
      <Script id="goatcounter-visitor-count" strategy="afterInteractive">
        {`
            (function () {
              fetch('https://zaxtw.goatcounter.com/counter/%2F.json')
                .then(function (response) {
                  if (!response.ok) {
                    throw new Error('GoatCounter request failed');
                  }
                  return response.json();
                })
                .then(function (data) {
                  var target = document.getElementById('goatcounter-visitor-count-target');
                  if (target && typeof data.count === 'string') {
                    target.textContent = data.count;
                  }
                })
                .catch(function () {
                  // Keep the placeholder when the counter is unavailable.
                });
            })();
          `}
      </Script>

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:px-4 focus:rounded-md btn-primary text-sm"
      >
        {skipLinkLabel[locale]}
      </a>

      {/* ── Top Nav ──
          觸控目標：導覽每一格 min-h-11（44px）。響應式基線量到舊版膠囊約 30px 高，是每頁 <44px 目標數的主因。
          11-23：再補 min-w-11。高度早就 44，但兩字項（開源／聯絡）只有 22～28px 寬、品牌字 41px 寬，
          33 格每格都有 1～4 顆因寬度不到 44 被算進 small44；兩字項置中，間距看起來仍跟 gap-5 接近。
          11-24：這排改成 lg（1024）才出現。768～820 寬塞不下（中文八項、英文七項），中文有 5 項、英文有 3 項加語言鈕斷成兩行（實量），
          lg 以下改走下面那排，sm 起一行放得下。CTA 維持 nowrap。 */}
      <header className="sticky top-0 z-20 w-full">
        <nav className="w-full px-5 sm:px-6 py-2 flex items-center gap-4 sm:gap-6 plate-ink border-b border-[color:var(--border)]">
          <Link
            href={contentRoute(content.homeHref)}
            className="inline-flex min-h-11 min-w-11 items-center font-bold tracking-widest text-lg steel-text"
          >
            {content.brand}
          </Link>
          <div className="hidden lg:flex gap-5 text-sm text-[color:var(--fg-1)] ml-4">
            {content.nav.map((link) => (
              <NavLink
                key={link.href}
                href={contentRoute(link.href)}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center hover:text-[color:var(--link)] ${navCurrentClass}`}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="grow" />
          {showLangSwitch && (
            <LangSwitch current={locale} bilingualPaths={EN_READY_PATHS} {...content.langSwitch} />
          )}
          <Link
            href={contentRoute(content.headerCta.href)}
            className="inline-flex min-h-11 items-center text-xs px-3 rounded-md btn-ghost transition whitespace-nowrap"
          >
            {content.headerCta.label}
          </Link>
        </nav>
      </header>

      {/* 手機與平板那排。上面那排在 lg 以下整個 hidden,沒有漢堡選單,
          等於窄螢幕只到得了首頁跟 /contact。這排補上。
          原本用橫向捲動,但捲軸是藏起來的:375px 下這排內容寬 535px、
          可視只有 373px,「關於 ZAX」跟「聯絡」被切在右邊界外,
          而畫面上沒有任何東西告訴你還能往右滑。改成換行,七項一次全在。
          放在 sticky header 外面:換行後這排有兩三行高,跟著黏住的話
          375×667 一直蓋掉 24% 畫面、320×568 蓋掉 36%(11-09 實量)。
          現在捲下去只留上面那排品牌＋CTA,這排跟內容一起捲走。 */}
      <nav
        aria-label={content.mobileNavLabel}
        className="lg:hidden w-full plate-ink border-b border-[color:var(--border)]"
      >
        <div className="flex flex-wrap gap-x-1.5 px-5 py-1 text-xs text-[color:var(--fg-1)]">
          {content.nav.map((link) => (
            <NavLink
              key={link.href}
              href={contentRoute(link.href)}
              className={`inline-flex min-h-11 items-center px-2.5 rounded-md btn-ghost transition whitespace-nowrap ${navCurrentClass}`}
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {children}

      {newsletter}

      {/* ── Footer ── */}
      <footer className="px-5 sm:px-6 py-10 mt-auto temper-rule-top text-xs text-[color:var(--fg-2)]">
        <div className="max-w-5xl mx-auto flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="steel-text font-bold tracking-widest">{footer.brand}</span>
            {footer.items.map((item) => (
              <span key={item}>{item}</span>
            ))}
            <span className="grow" />
            <span>{footer.copyright}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {footer.social.map((s) => {
              const Icon = socialIcon[s.kind];
              if (s.href.startsWith("/")) {
                return (
                  <Link
                    key={s.href}
                    href={contentRoute(s.href)}
                    aria-label={s.label}
                    title={s.label}
                    className={socialClass}
                  >
                    <Icon />
                  </Link>
                );
              }
              const external = s.href.startsWith("https://");
              return (
                <a
                  key={s.href}
                  href={s.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener" : undefined}
                  aria-label={s.label}
                  title={s.label}
                  className={socialClass}
                >
                  <Icon />
                </a>
              );
            })}
            <span className="grow" />
            <div className="flex min-h-9 items-center gap-2 text-[color:var(--fg-1)]">
              <span>{footer.visitorLabel}</span>
              <span
                id="goatcounter-visitor-count-target"
                className="inline-flex items-center text-[color:var(--label)]"
              >
                {footer.visitorPlaceholder}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
