# 美拉C

美拉C 是美拉（MEETAR）的可操作網頁示範。美拉是連結者社交中心：幫不同語言的人建立和維持關係，翻譯用來支援跨語言聊天。

第一版使用本地模擬資料。好友、對話與翻譯都在瀏覽器裡產生，沒有連接後端，也不需要金鑰。重新整理頁面後會回到內建的示範對話。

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
- 我的：示範個人資料，以及私隱政策、兒童安全標準

「我的」與首頁底部連結到上一層目錄的 `../meetar-privacy.html` 與 `../meetar-child-safety.html`。開發伺服器會一併提供這兩頁，方便從美拉C 直接打開。
