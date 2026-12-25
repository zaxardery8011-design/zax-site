import { Card, CTAButton, SectionHeader } from "@/app/components";
import {
  EMAIL,
  LINE_PERSONAL_URL,
  PACKAGES_META_DESCRIPTION,
  ServicePackages,
} from "@/app/components/ServicePackages";
import { pageMetadata } from "@/app/lib/metadata";

export const metadata = pageMetadata({
  title: "聯絡與服務方案 | ZAX",
  description: PACKAGES_META_DESCRIPTION,
  path: "/contact",
});

export default function Contact() {
  return (
    <main id="main" className="flex flex-col w-full overflow-x-hidden">
      <ServicePackages />

      {/* ── Contact ── */}
      <section
        id="contact"
        className="px-5 sm:px-6 pt-12 pb-20 max-w-5xl mx-auto w-full"
      >
        <SectionHeader
          badge="CONTACT"
          title="把最煩的一件事寄給我。我回你這件事能不能做。"
          titleClassName="mb-6"
        />
        <Card className="p-6 max-w-2xl">
          <div className="text-sm">
            <div className="flex items-baseline gap-3">
              <span className="text-[color:var(--fg-2)] w-20 text-xs">Email</span>
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex min-h-11 items-center text-[color:var(--link)] hover:underline"
              >
                {EMAIL}
              </a>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-[color:var(--fg-2)] w-20 text-xs">GitHub</span>
              <a
                href="https://github.com/zaxardery8011-design"
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center text-[color:var(--link)] hover:underline"
              >
                @zaxardery8011-design
              </a>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-[color:var(--fg-2)] w-20 text-xs">LINE 個人</span>
              <a href="https://line.me/R/ti/p/~zaxvip888" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-[color:var(--link)] hover:underline">~zaxvip888</a>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-[color:var(--fg-2)] w-20 text-xs">LINE 實驗室</span>
              <a href="https://line.me/R/ti/p/@395jcpsb" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-[color:var(--link)] hover:underline">@395jcpsb</a>
            </div>
            <div className="flex min-h-11 items-center gap-3">
              <span className="text-[color:var(--fg-2)] w-20 text-xs">所在</span>
              <span>台灣</span>
            </div>
          </div>
          <div className="mt-6 pt-5 border-t border-[color:var(--border)] flex flex-col gap-3 sm:flex-row">
            <CTAButton
              href={`mailto:${EMAIL}?subject=ZAX%20%E5%8F%B0%E7%81%A3%E9%9A%8A%20%E8%AB%AE%E8%A9%A2`}
              className="text-center"
            >
              寄信給 ZAX
            </CTAButton>
            <CTAButton
              href={LINE_PERSONAL_URL}
              target="_blank"
              variant="ghost"
              className="text-center"
            >
              加 LINE 直接問
            </CTAButton>
          </div>
        </Card>
      </section>
    </main>
  );
}
