import Link from "next/link";
import type { ReactNode } from "react";
import type { OpenSourceContent } from "@/content/schema";
import { contentRoute } from "@/app/lib/content-route";
import { fetchRepoMetas } from "@/app/lib/github";
import { goHref } from "@/app/lib/go";
import { prefixGap } from "@/app/lib/prefixGap";
import { Card } from "./Card";
import { PageHero } from "./PageHero";
import { SectionHeader } from "./SectionHeader";

// 開源頁版面（中英共用）。字全部從 OpenSourceContent 來。

// repo 卡的主要動作（GitHub →／看本機任務引擎 →）：原本只有一行字高 20px（1125 實量），拉到 44px 觸控高。
// 多出的 24px 上下各 12px：上面由佐證段 mb-4→mb-1 讓出，下面由 -mb-3 吃進卡片內距，字的位置和卡片高度都不變。
const repoLinkClass =
  "mt-auto -mb-3 flex min-h-11 items-center text-sm text-[color:var(--link)]";

function Badge({
  children,
  tone = "plain",
}: {
  children: ReactNode;
  tone?: "plain" | "primary";
}) {
  const cls =
    tone === "primary"
      ? "bg-[color:var(--label)]/15 text-[color:var(--label)] border-[color:var(--label)]/30"
      : "border-[color:var(--border)] text-[color:var(--fg-1)]";
  return (
    <span className={`text-xs px-2.5 py-1 rounded border ${cls}`}>
      {children}
    </span>
  );
}

export async function OpenSourceView({ content }: { content: OpenSourceContent }) {
  const { hero, reposSection, repos, labels, allRepos } = content;
  const metas = await fetchRepoMetas(repos.map((r) => r.repo));
  // The shared view receives localized content without a locale prop.
  const projectCount = /\p{Script=Han}/u.test(reposSection.title)
    ? `共 ${repos.length} 個公開專案`
    : `${repos.length} public projects`;

  return (
    <main id="main" className="flex flex-col w-full overflow-x-hidden">
      <PageHero
        badge={hero.badge}
        title={
          <>
            <span className="steel-text">{hero.titleEmphasis}</span>
            <br />
            {hero.titleRest}
          </>
        }
      >
        <p>
          {hero.body}
          {prefixGap(hero.body)}
          <span className="text-[color:var(--fg-0)]">{hero.bodyEmphasis}</span>
        </p>
      </PageHero>

      <section className="px-5 sm:px-6 py-20 max-w-5xl mx-auto w-full">
        <SectionHeader
          badge={reposSection.badge}
          title={reposSection.title}
          titleClassName="mb-4"
        >
          {projectCount}
        </SectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {repos.map((repo, i) => {
            const meta = metas[i];
            // 14 張卡的主要連結字都一樣（GitHub →），報讀器連結清單分不出是哪個 repo（1126）。
            // 用 aria-describedby 指回卡片 h3，報讀器會念「GitHub →，<repo 名>」；不動文案、不動外觀。
            const nameId = `repo-name-${repo.repo.replace(/[^A-Za-z0-9_-]/g, "-")}`;
            return (
              <Card
                key={repo.repo}
                className="p-5 flex flex-col"
                glow={repo.kind === "internal" ? "primary" : "none"}
              >
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {repo.kind === "internal" ? <Badge>{labels.featured}</Badge> : null}
                  {meta ? <Badge>★ {meta.stars}</Badge> : null}
                </div>
                <h3 id={nameId} className="text-xl font-bold mb-2 text-[color:var(--fg-0)]">
                  {repo.name}
                </h3>
                <div className="mb-3">
                  <Badge tone="primary">{repo.license}</Badge>
                </div>
                {meta ? (
                  <div className="text-xs text-[color:var(--fg-1)] mb-3">
                    {labels.updated}{" "}
                    <time dateTime={meta.pushedAt} className="font-mono">
                      {meta.pushedAt}
                    </time>
                  </div>
                ) : null}
                <p className="text-sm text-[color:var(--fg-1)] leading-relaxed mb-4">
                  {repo.pitch}
                </p>

                <div className="mb-4">
                  <div className="text-[11px] tracking-[0.2em] text-[color:var(--label)] mb-1.5">
                    {labels.quickStart}
                  </div>
                  <pre className="text-xs font-mono leading-relaxed rounded-lg border border-[color:var(--border)] bg-[color:var(--fg-0)]/5 p-3 overflow-x-auto whitespace-pre text-[color:var(--fg-1)]">
                    <code>{repo.start}</code>
                  </pre>
                  {repo.startNote ? (
                    <p className="text-[11px] text-[color:var(--fg-1)] mt-1.5 leading-relaxed">
                      {repo.startNote}
                    </p>
                  ) : null}
                </div>

                {/* 佐證連結原本點擊區只有一行字高 16px（1202 實量，14 張卡全是）。
                    行內元素的上下 padding 不改行高、不推版面，但算點擊區：上面借快速開始區塊的 mb-4（16px）拿 14px，
                    下面只拿 4px（mb-1），再多就會蓋到下方主要連結的 44px 區、搶走它的點擊。合計 34px，過 WCAG 2.5.8 的 24px。
                    1205：34px 還差 10px 才到 44。往上借會蓋到可橫向捲動的 pre，往下借會蓋到主要連結，
                    所以改成把段落下距 mb-1 加到 mb-[14px]，連結下 padding 同步 14px：14＋16＋14＝44，不跟任何東西重疊。
                    代價是每張卡高 10px（只在版面多 10px 空白，文字不動）。 */}
                <p className="text-xs text-[color:var(--fg-1)] mb-[14px]">
                  {labels.evidence}
                  {prefixGap(labels.evidence)}
                  <a
                    href={repo.evidence.href}
                    target={repo.evidence.href.startsWith("https://") ? "_blank" : undefined}
                    rel={repo.evidence.href.startsWith("https://") ? "noopener" : undefined}
                    className="pt-[14px] pb-[14px] underline underline-offset-2 text-[color:var(--link)]"
                  >
                    {repo.evidence.label}
                  </a>
                </p>

                {repo.kind === "internal" ? (
                  <Link href={contentRoute(repo.url)} className={repoLinkClass} aria-describedby={nameId}>
                    {labels.internalLink}
                  </Link>
                ) : (
                  <a
                    href={goHref(repo.url, "open-source")}
                    target="_blank"
                    rel="noopener"
                    className={repoLinkClass}
                    aria-describedby={nameId}
                  >
                    {labels.externalLink}
                  </a>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/*
        收尾若只有 GitHub 一張卡，技術訪客看完 repo 就整批被送出站；
        他們的下一個問題是「這些人是不是真的幫人做過事」，答案在 /cases。
        所以有 casesCard 時收尾是兩條路：往外看程式碼，往內看它們跑在誰的案子上。
      */}
      <section className="px-5 sm:px-6 py-20 max-w-5xl mx-auto w-full">
        <div className={content.casesCard ? "grid gap-4 lg:grid-cols-2" : undefined}>
          <Card
            as="a"
            href={allRepos.href}
            target="_blank"
            rel="noopener"
            className="p-6 sm:p-8 flex flex-col h-full"
            glow="primary"
          >
            <div className="text-xs tracking-[0.3em] text-[color:var(--label)] mb-3">
              {allRepos.badge}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">{allRepos.title}</h2>
            <p className="text-[color:var(--fg-1)] leading-relaxed max-w-3xl">{allRepos.body}</p>
          </Card>

          {content.casesCard ? (
            <Card
              as={Link}
              href={contentRoute(content.casesCard.href)}
              className="p-6 sm:p-8 flex flex-col h-full"
            >
              <div className="text-xs tracking-[0.3em] text-[color:var(--label)] mb-3">
                {content.casesCard.badge}
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">{content.casesCard.title}</h2>
              <p className="text-[color:var(--fg-1)] leading-relaxed">{content.casesCard.body}</p>
            </Card>
          ) : null}
        </div>

        {content.contactLine ? (
          <p className="mt-6 text-sm text-[color:var(--fg-1)] leading-relaxed">
            {content.contactLine.lead}
            {/* 18px line box + 13px ::before above/below = 44px hit area; the card grid sits 24px above (mt-6),
                so the extension never reaches it. Same pattern as the cases footer links. whitespace-nowrap keeps the
                link one fragment: at 375px it used to wrap, and an inline ::before split over two lines has no width. */}
            <Link
              href={contentRoute(content.contactLine.link.href)}
              className="relative whitespace-nowrap text-[color:var(--link)] hover:underline before:absolute before:inset-x-0 before:-inset-y-[13px] before:content-['']"
            >
              {content.contactLine.link.label}
            </Link>
          </p>
        ) : null}
      </section>
    </main>
  );
}
