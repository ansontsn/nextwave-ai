# 法律闖關 V2

限時蒐證的法律冒險遊戲。純前端靜態網站，不需要編譯、不需要安裝套件。

## 檔案結構

```
index.html            頁面骨架
css/styles.css        全站樣式（配色、字體、動畫都在最上面的 :root）
js/main.js            進入點
js/engine.js          遊戲引擎：蒐證、諮詢、候診、拼圖、結局、案情卡
js/character.js       角色與頭像（SVG）
js/util.js            小工具
js/scenes/index.js    場景清單（新增場景要在這裡註冊）
js/scenes/deposit.js  場景一：租屋押金被扣光
js/scenes/wage.js     場景二：打工薪水被拖欠
故事規劃.md           四個場景的故事設計
```

## 本機預覽

用了 ES modules，**不能直接雙擊 index.html 開啟**，要用本機伺服器：

```powershell
npx http-server@14.1.1 . -p 5174 -c-1
```

然後打開 http://localhost:5174

## 部署

整個資料夾直接丟上任何靜態網站服務即可：Vercel、Netlify、Cloudflare Pages、GitHub Pages。不需要設定 build 指令，輸出目錄就是這個資料夾。

## 新增場景

1. 複製 `js/scenes/wage.js` 成新檔，改掉劇情資料（蒐證點、證據、律師問題、要件、路線、結局、案情卡）。
2. 在 `js/scenes/index.js` 匯入並註冊，`on` 設成 `1`。
3. 想要專屬機制，可以用 `events`（到某個分鐘觸發事件）和動作上的 `until`（過了某個分鐘就失效）。

## 外部資源

字體來自 Google Fonts，圖示來自 Phosphor Icons（unpkg CDN），需要網路。
