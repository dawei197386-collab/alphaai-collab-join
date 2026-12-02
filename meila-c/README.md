# 美拉C

美拉C 是美拉（MEETAR）的可操作網頁示範。美拉是連結者社交中心：幫不同語言的人建立和維持關係，翻譯用來支援跨語言聊天。

好友、對話與翻譯使用本地模擬資料，重新整理頁面後會回到內建的示範對話。指令會交給本機的 Node 服務，再由 Cursor 雲端 agent 執行；金鑰只放在服務端的環境變數。

介面為繁體中文。本目錄不會取代倉庫根目錄的 `index.html`（SYNAPSE 5D 公開頁）、`assets/`、`portraits/`、`meetar-privacy.html` 或 `meetar-child-safety.html`。

## 啟動

需要 Node.js 20.19 或以上。

```bash
cd meila-c
npm install
npm run dev
```

## 開發伺服器埠

`npm run dev` 預設使用連接埠 **5173**。

在瀏覽器打開 [http://localhost:5173/](http://localhost:5173/)。

若要建置並預覽靜態檔：

```bash
npm run build
npm run preview
```

`npm run preview` 預設使用連接埠 **4173**。

## 畫面

- 首頁：美拉C 是什麼
- 聊天：選擇朋友、送出訊息，並查看模擬翻譯
- 好友：不同語言的示範好友
- 指令：把一段繁體中文交給 Cursor 雲端 agent，並查看狀態與回覆摘要
- 我的：示範個人資料，以及私隱政策、兒童安全標準

「我的」與首頁底部連結到上一層目錄的 `../meetar-privacy.html` 與 `../meetar-child-safety.html`。開發伺服器會一併提供這兩頁，方便從美拉C 直接打開。

## 指令與 Cursor 雲端 agent

指令畫面只呼叫本機服務 `http://127.0.0.1:8787`。瀏覽器不會看到 `CURSOR_API_KEY`。服務再依官方 Cloud Agents API 建立一次 agent run：`POST https://api.cursor.com/v1/agents`。

### 設定 CURSOR_API_KEY

在啟動服務的同一個終端機設定環境變數。不要把金鑰寫進檔案後提交，也不要貼到前端。

```bash
export CURSOR_API_KEY='你的 Cursor API 金鑰'
```

若沒有設定，送出指令時畫面會顯示「尚未設定 CURSOR_API_KEY」。

模型預設留空，請求不會帶 `model`，由 Cursor 使用帳號預設。若要改成 Grok，在 `server/cursor-agent.mjs` 的 `buildCreateBody` 把 `modelId` 設為 `grok`（實際 id 以 `GET /v1/models` 回傳為準）。

預設不指定倉庫，agent 只依指令回覆。若要讓它在某個 git 倉庫工作，可再設定：

```bash
export CURSOR_AGENT_REPO='https://github.com/dawei197386-collab/alphaai-collab-join'
```

有設定倉庫時，服務不會自動開拉取請求。

### 同時啟動前端與服務

前端仍在 **5173**，指令服務在 **8787**。Vite 會把 `/api` 轉到 8787。

```bash
cd meila-c
npm install
npm run dev:all
```

也可以開兩個終端機，分別執行 `npm run server` 與 `npm run dev`。

### 試一條指令

1. 確認已經 `export CURSOR_API_KEY=...`，然後執行 `npm run dev:all`。
2. 打開 [http://localhost:5173/](http://localhost:5173/)，點底部的「指令」。
3. 輸入「用一句話說明美拉是什麼」，按送出。
4. 狀態會從「已送出」到「進行中」，結束時成為「完成」或「失敗」，下方是回覆摘要。

這次任務的編號只留在服務記憶體裡。重新啟動服務後，畫面上的舊任務會查不到。
