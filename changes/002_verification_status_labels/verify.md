# 驗證紀錄（r2）

模式：implementation。來源：C:\AIWFF\codex_bus\to_codex\20261218_1300_zax_site_verification_labels_r2.md，tle_075969。所有專案命令 cwd=D:\AIWFF_work\zax_site_verify_labels_20261218。

## 命令、預期、實際、通過

| 命令 / 項目 | 預期 | 實際 | 通過 |
| --- | --- | --- | --- |
| git -C D:\AIWFF_work\zax_site_verify_labels_20261218 diff --check | exit 0 | exit 0，無輸出 | 是 |
| C:\Program Files\Git\usr\bin\grep.exe -n "TODO" "app/(zh)/cases/page.tsx" | 0 筆 | exit 1，stdout/stderr 空 | 是 |
| C:\Program Files\Git\usr\bin\grep.exe -n "production" "app/(zh)/cases/page.tsx" | 列出剩餘處 | exit 1，stdout/stderr 空；移除 LINC STATUS 卡後無剩餘 | 是 |
| npm.cmd run build | exit 0 | exit 0，Next.js 16.4.5 production build 與 TypeScript 通過 | 是 |
| node node_modules/next/dist/bin/next start -p 3912 --hostname 127.0.0.1 | 可用預覽 | Ready，GET /cases HTTP 200 | 是 |
| python -（下方 Playwright stdin） | /cases 真實全頁圖 >10000 bytes | Edge headless，1440×7030，1,335,356 bytes；九組標示與指定文案檢查通過 | 是 |
| 視覺檢視 _preview_cases_r2.png | 完整頁面 | 已用 view_image 檢視；九項卡片與頁尾完整 | 是 |
| package.json scripts.lint | 有則執行 | 無 lint script | 不適用 |

兩個 grep 原始 stdout 都是空字串，stderr 也空；grep exit 1 表示沒有匹配，非執行錯誤。完整 build log：_build_r2.log。主腦已裝依賴，本輪沒有安裝任何套件，也未修改 lockfile。

第一次驗證包裝在 build 成功（exit 0）後，列印尾端 Unicode 字元時發生 cp950 UnicodeEncodeError，包裝 Python exit 1；不是 build 失敗。已用 Get-Content -LiteralPath _build_r2.log -Tail 20 讀回，未因列印錯誤重跑 build。最初讀 Next 指南誤用 page.mdx 路徑而失敗，已找到並讀取實際 page.md 後才改碼。

## 無頭瀏覽器命令

以 PowerShell here-string 傳給 `python -`，使用既有 Python Playwright 與已安裝 Edge，沒有下載瀏覽器或套件。實跑包括九組狀態及全部指定文字檢查；以下為相同啟動與截圖方式：

```python
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(r'D:\AIWFF_work\zax_site_verify_labels_20261218')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, device_scale_factor=1)
    response = page.goto('http://127.0.0.1:3912/cases', wait_until='networkidle')
    page.evaluate('document.fonts.ready')
    text = page.locator('main').inner_text()
    assert response.status == 200
    assert 'TODO' not in text and 'production' not in text and 'Live (login required)' not in text
    assert text.count('狀態：') == text.count('已驗：') == text.count('還沒驗：') == 9
    assert text.count('自用中') == 4
    assert '3 分鐘' not in text and '幾分鐘' not in text
    page.screenshot(path=str(root / '_preview_cases_r2.png'), full_page=True)
    assert (root / '_preview_cases_r2.png').stat().st_size > 10000
    browser.close()
```

本次只驗網站呈現；頁面所引 CI、LINE 入口與 LINC HTTP 530 依派工中的主腦當場實測，沒有重新測產品操作流程。

## 預覽原始結果
```json
{
  "url": "http://127.0.0.1:3912/cases",
  "http_status": 200,
  "status_groups": 9,
  "viewport": {
    "width": 1440,
    "height": 1000
  },
  "document_height": 7030,
  "screenshot_bytes": 1335356
}
```

## Build 原文末 20 行
```text
├ ○ /apple-icon.png
├ ○ /cases                   1h      1y
├ ○ /checklist
├ ○ /contact
├ ○ /en                      1h      1y
├ ○ /en/open-source          1h      1y
├ ƒ /go/[repo]
├ ○ /icon.svg
├ ○ /llms-full.txt
├ ○ /minibrain
├ ○ /open-source             1h      1y
├ ○ /products
├ ○ /robots.txt
├ ○ /services
└ ○ /sitemap.xml


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

```

## Git 交付
同分支 feat/verification-status-labels-20261218 更新 Draft PR #11；只提交中文案例頁、SPEC 與本目錄四份。截圖與 log 留 worktree 供取證，不放進網站部署。最終 commit 與遠端回讀見 bus r2 回件。
