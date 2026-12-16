<div align="center">

<img src="promo/cover.png" alt="ADVISOR — ONE MIND WRITES. A SECOND ONE catches." width="880">

# ADVISOR for DeepSeek Harness

**One mind writes. A second one catches.**

**一個負責寫。另一個，負責看見。**

[English](README.md) · [简体中文](README.zh-CN.md) · **繁體中文** · [日本語](README.ja.md)

</div>

> 這是繁體中文快速上手版；完整、持續維護的說明目前是 [English](README.md) 與 [简体中文](README.zh-CN.md)。我們會逐步補齊各語言版本，歡迎一起翻譯（見 [docs/translations.md](docs/translations.md)）。

**設計借鑑：本專案借鑑自 MiniMax Code 的專家模式（Expert Mode / Advisor）設計**——一個模型工作，另一個模型看同一份上下文、挑出漏掉的問題並給建議。所有程式碼與文件均為獨立編寫；本專案為獨立開源專案，與 MiniMax、DeepSeek 無隸屬、贊助或官方認可關係。

## 這是什麼

ADVISOR 是給 DeepSeek Harness（DSH）的獨立開源顧問插件：讓第二個模型坐在旁邊，看見主模型漏掉的證據、走偏的方向和差一點的成品，把更正確的下一步交還給主模型。顧問只給建議，不會自己改檔案。

**60 秒短片：** [▶ 觀看 1080p30 MP4](promo/dsh-advisor-promo-1080p30.mp4) · [離線可點擊示範](promo/demo/index.html) · [海報](promo/poster.png) · [分鏡](promo/storyboard.png) · [主視覺 16:9](promo/cover.png) / [4:3](promo/cover-4x3.png)

三場演示：`EVIDENCE.`（`acme ≠ acme-prod`，改 1 處就回 200）、`DIRECTION.`（`PAGE 2 NEVER RAN.`，6 步都改錯檔案）、`TASTE.`（`ALMOST ≠ DONE.`，Vision Reviewer 讀出 CTA／日期／裁切三處）。短片不是錄屏，示範使用確定性測試模型與預設場景。

## 核心功能

- **開啟一次，所有新會話預設啟用顧問。** **設定 → 顧問** 開啟總開關後，新會話自動帶顧問。可選 **預設顧問模型**，或選 **跟隨主模型（與主模型一致）**。
- **逐會話覆蓋**：模型選單 → 顧問，可選固定模型、推理強度、跟隨主模型或「無」。舊會話手動選過的優先於全域預設。
- **三種介入時機**：主模型按需呼叫零參數 `advisor` 工具；定期審閱（每 N 步＋交付前）；交付前把關。
- **視覺能力感知**：宣告支援影像輸入的顧問收到原生圖片區塊；純文字顧問收到明確的 `[image omitted]` 提示。
- **原生 DSH UI**：設定、模型選單、顧問工具列、輸入區狀態列；淺色／深色都清楚；同源 SSE，不另開埠、不存密鑰。
- **失敗回退**：逾時、取消、provider 錯誤或上下文溢出時，以簡短說明回退給主模型繼續；設定途中變更會丟棄過期建議。
- **提示詞預設（1.1）**：可編輯發給顧問與主模型的各類提示詞，儲存多個命名版本、選預設，並在會話的顧問彈窗切換。
- **時間線適配（1.1）**：DSH Timeline 啟用時，顧問收到目前任務樹的唯讀安全快照，協助指出假完成、阻塞或 P0 任務；未啟用時靜默回退。

## 安裝

需要 DSH `0.3.0-rc.2`（其他版本未驗證）與 Node.js ≥ 22.12；`lib/` 已預先建置，無執行期 npm 依賴。

```bash
git clone https://github.com/yjh051108/dsh-advisor.git
cd dsh-advisor
node scripts/install-profile.mjs desktop
```

腳本會備份 profile 的 `package.json`，把本目錄連結到 profile 的 `node_modules`，並加入 `dsh.profile.bundles`；不會改動 DSH 安裝本身。重新啟動 DSH，打開 **設定 → 顧問**，開啟開關，在 **預設顧問模型** 選擇模型或保持跟隨主模型。

移除：`node scripts/install-profile.mjs --uninstall desktop` 或還原時間戳備份。GitHub Releases 也附有 `.tgz` 手動安裝包。

## 為什麼顯示「跟隨主模型」？

表示該會話（或新會話預設）選擇跟隨主模型；顧問會使用這個會話目前的主模型，換主模型時顧問一起換。想固定更強的模型，在設定頁或模型選單的顧問面板指定即可。詳細規則：[docs/default-advisor.md](docs/default-advisor.md)（簡體中文）。

## 隱私與限制

啟用後，會話轉錄（system prompt、訊息、工具呼叫與結果、視覺顧問保留的圖片）只會透過 DSH 的 `ctx.llm` 傳送給你選擇的顧問 provider/model；不新增遙測、端點或金鑰儲存。預設關閉，每次審閱消耗你的 provider 配額。

真實模型的品質、延遲、計費與視覺理解依 provider 而異；單元／介面測試用確定性 mock。DSH 目錄沒有「比主模型更強」的排名。本專案的設計借鑑自 MiniMax Code 的專家模式（Expert Mode / Advisor）；MiniMax 與 DeepSeek 均未贊助、認可或營運本專案。

## 建置與測試

```bash
npm run typecheck
npm run build
npm test   # 53 項測試
```

## 多語言與參與

語言狀態與術語表：[docs/translations.md](docs/translations.md)。參與方式見 [CONTRIBUTING.md](CONTRIBUTING.md)。授權：Apache License 2.0（[LICENSE](LICENSE)）。
