# 驗證紀錄

基底：origin/master 3f17292。模式：implementation。任務原工作區只讀；只在指定 worktree 修改。

## 命令、預期、實際、通過
所有下列專案命令的 cwd：D:\AIWFF_work\zax_site_verify_labels_20261218。

| 命令 / 項目 | 預期 | 實際 | 通過 |
| --- | --- | --- | --- |
| git -C D:\AIWFF_work\zax_site_verify_labels_20261218 diff --check | exit 0 | exit 0，無輸出 | 是 |
| node -（下方完整 stdin） | exit 0 | exit 0，TSX 語法、九組標示、九項 TODO、原文未刪全部通過 | 是，僅靜態檢查 |
| npm.cmd --prefix D:\AIWFF_work\zax_site_verify_labels_20261218 run build | exit 0 | exit 1，next 找不到 | 否 |
| 檢查 package.json scripts.lint | 有則執行 | 沒有 lint script，未執行 lint | 不適用 |
| npm.cmd --prefix D:\AIWFF_work\zax_site_verify_labels_20261218 run dev -- --hostname 127.0.0.1 --port 3198 | 本機頁面啟動 | exit 1，next 找不到 | 否 |
| _preview_cases.png | 真實案例頁截圖且 >10000 bytes | 未產生；預覽無法啟動 | 否 |

build 與 dev 實際由 Python subprocess 在上述 cwd 執行 npm.cmd run build / npm.cmd run dev -- --hostname 127.0.0.1 --port 3198；上表 --prefix 為等價重現命令。依任務限制未安裝依賴。原工作區雖有依賴，Next 是 16.3.8，與本分支宣告 16.4.5 不同，未借用。未完成 build、全專案型別檢查、視覺與互動驗證。

## 靜態檢查的完整 stdin
透過 node - 執行，TypeScript 僅讀原工作區既有套件，沒有安裝或修改原工作區：

```js
const ts = require('C:/Users/User/Desktop/AIWORK/zax-site/node_modules/typescript');
const fs = require('fs');
const cp = require('child_process');
const root = 'D:/AIWFF_work/zax_site_verify_labels_20261218';
const name = 'app/(zh)/cases/page.tsx';
const source = fs.readFileSync(`${root}/${name}`, 'utf8');
const result = ts.transpileModule(source, {fileName: name, compilerOptions: {jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2020}, reportDiagnostics: true});
const errors = result.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error);
if(errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(errors,{getCanonicalFileName: f=>f,getCurrentDirectory:()=>root,getNewLine:()=> '\n'}));
const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let count = 0;
function visit(n) {
  if(ts.isPropertyAssignment(n) && n.name.getText(file)==='verification') count++;
  if(ts.isJsxSelfClosingElement(n) && n.tagName.getText(file)==='VerificationStatusLine' && n.attributes.properties.some(a=>ts.isJsxAttribute(a) && a.name.getText(file)==='status')) count++;
  ts.forEachChild(n,visit);
}
visit(file);
if(count!==9) throw new Error(`Expected nine status groups, got ${count}`);
if((source.match(/TODO\(隊長確認\)/g)||[]).length!==9) throw new Error('Expected nine TODOs');
const before=cp.execFileSync('git',['show',`HEAD:${name}`],{cwd:root,encoding:'utf8'});
const removed=cp.execFileSync('git',['diff','--unified=0','--',name],{cwd:root,encoding:'utf8'}).split('\n').filter(l=>l.startsWith('-')&&!l.startsWith('---'));
if(removed.length) throw new Error('Original source lines changed: '+removed.join('\n'));
console.log('PASS: TSX syntax (transpile only, not project typecheck); nine status groups; nine TODOs; zero original lines removed.');
```

## Build 原文（不足 20 行，以下全部）

```text

> zax-site@0.1.0 build
> next build

'next' is not recognized as an internal or external command,
operable program or batch file.
```

## 文件差異與未完成事項
基底沒有 CONSTITUTION.md、SPEC.md。已只讀原工作區兩檔以確認流程；四份文件先於程式建立。SPEC.md 只記本單結果，不複製舊分支全站斷言。任務指定 changes/002 的 artifact 路徑，因此留原處且不宣稱歸檔。九項 TODO 需隊長確認；依賴、build、截圖待主腦接手。PR 應維持 Draft，不合併、不 auto-merge。

## GitHub 回讀
命令：`gh pr view 11 --repo zaxardery8011-design/zax-site --json url,state,isDraft,baseRefName,headRefName,autoMergeRequest,files,commits`。
exit 0；PR https://github.com/zaxardery8011-design/zax-site/pull/11，OPEN、isDraft=true、base=master、head=feat/verification-status-labels-20261218、autoMergeRequest=null；六個檔案均在任務範圍。建立與狀態回讀通過；build 與截圖驗收仍未通過。
