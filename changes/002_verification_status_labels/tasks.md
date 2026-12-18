# 任務
- [x] 讀任務、precheck、bus README、基底 AGENTS 與原工作區 CONSTITUTION/SPEC。依賴：無。驗證：Get-Content 與 git ls-tree。
- [x] 先建立本目錄四份文件。依賴：讀流程。驗證：檔案存在。
- [x] 補九項三段標示、證據界線，併進 SPEC.md。依賴：四份文件。驗證：git diff --check 與來源範圍核對。
- [x] 執行 npm run build、確認 lint script。依賴：程式。缺依賴不安裝。驗證：命令與退出碼。
- [ ] 本機預覽並截圖 _preview_cases.png。依賴：可運作的已安裝依賴。驗證：頁面逐卡檢查、圖片大小。
- [x] 繁中 commit、只推功能分支、開 PR。依賴：差異審閱。驗證：git show、gh pr view。

實際：build 與 dev 均 exit 1（next 不存在）；無 lint script；未截圖。不將執行命令記為驗收通過。靜態檢查通過，詳 verify.md。

已提交並只推 feat/verification-status-labels-20261218；Draft PR：https://github.com/zaxardery8011-design/zax-site/pull/11。未合併、未開 auto-merge。預覽截圖仍未完成。
