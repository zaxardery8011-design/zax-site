# Why
案例的部署狀態與操作驗收需要分開說明，避免把上線當作全面驗收。

# What
九項案例各補「狀態／已驗／還沒驗」，並新增本頁的證據界線。

# Scope
只改中文案例頁、新建 SPEC.md 與本目錄四份文件。不更動原工作區、英文頁、其他頁、設定及套件。只推功能分支、開 PR，不合併。

# Impact
只增加可見文字與共用呈現元件，不改資料抓取。

# Source / limitations
基底 origin/master 3f17292 沒有 CONSTITUTION.md、SPEC.md；已只讀原工作區兩檔，以其四份文件先行流程為參考。本分支只建立這次變更的 SPEC，不複製另一分支舊現況。任務明列 changes/002 路徑，因此本單留在該處，不做搬移歸檔。
worktree 未安裝依賴。原工作區 next 是 16.3.8，基底 package.json 要求 16.4.5，不能拿來宣稱本分支 build 通過。不執行 npm install。
