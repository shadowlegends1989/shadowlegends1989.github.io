# 影子傳奇劇團官網｜AI 交接說明（請先讀完再動手）

> 最後更新：2026-12-08（網站已搬到劇團 GitHub 帳號 `shadowlegends1989`，見 §1、§9、§13）

> 這份文件是給接手維護的 AI（Claude）與負責人看的。
> 使用方式：把本檔放在專案根目錄（檔名保持 `CLAUDE.md`），Claude Code 開啟專案時會自動讀取；
> 若用其他 AI 或網頁版，請在對話一開始把整份貼給它。

---

## 0. 給 AI 的最重要規則（務必遵守）

1. **一律用繁體中文（臺灣用語）回覆**，禁止出現簡體字。
2. 使用者多半**不懂程式**。給操作步驟時要一步一步、用白話，說明按哪個按鈕。
3. **每次只改需要改的檔案**，改完告訴使用者「哪幾個檔案有變動」，多個檔案請打包給他。
4. 改完一定要自己檢查：HTML 沒有破版、五種語言切換正常（見第 4 節）、沒有殘留的舊文字。
5. 使用者要求的是什麼就做什麼，**不要順手大改版型、配色、檔名**。想建議的事，做完後用一兩句話提出即可。
6. 不確定的資訊（日期、價格、地點、報名連結）**先問使用者**，不要自己編造。
7. 臺灣地名用「臺」：臺北、臺灣、臺中、臺南、臺東、新臺幣；但「舞台、戲台、練習台、台電」等一般詞彙不改。
8. 不要刪除使用者的圖片或頁面檔案；要「隱藏」就用註解隱藏（見 §6.6）。

---

## 1. 專案是什麼

- 網站：**影子傳奇劇團**（臺灣皮影戲劇團，成立於 1997 年，位於臺北艋舺／龍山寺一帶）的官方網站。
- 原本在 Weebly，現已改成**純靜態網站（HTML + CSS + JavaScript）**，沒有資料庫、沒有後台、沒有框架、不需要編譯或安裝套件。
- **正式網址（新）：`https://shadowlegends1989.github.io/`**（劇團 GitHub 帳號 `shadowlegends1989`，專案名稱 `shadowlegends1989.github.io`，網站在網域根目錄，後面沒有專案路徑）
- 原始碼庫（GitHub，新）：`https://github.com/shadowlegends1989/shadowlegends1989.github.io`（公開專案）
- 舊網站（原製作者私人帳號，**已停止維護，不要再改**）：`https://pochen1112.github.io/shadow-legends-site/`；舊專案 `Pochen1112/shadow-legends-site` 暫時保留作備份，確認新站穩定後再由使用者決定是否處理。
- 程式碼裡的所有網址（canonical、og、JSON-LD、sitemap、robots）**已於 2026-12-08 換成新網址**，並已新增 `robots.txt`。
- 多語言：**中文（預設）、English、日本語、한국어、Français**，右上角語言按鈕切換。
- 部署方式：**GitHub Pages**。只要把檔案推到 `main` 分支，約 1～2 分鐘後網站自動更新。

---

## 2. 檔案結構

```
shadow-legends-site/
├── index.html      首頁（關於我們、FAQ）
├── news.html       最新消息（重點活動卡片 + 劇團精彩紀錄清單）
├── booking.html    校園／團體 預約活動
├── photo.html      活動劇照
├── product.html    文創品 商品一覽（含價格）
├── contact.html    聯絡（地圖、信箱、Facebook 私訊、社群連結）
├── game.html       「玩皮影」組裝皮影戲偶小遊戲
├── hakka.html      【回憶泡影】客家皮影戲劇（已從選單隱藏，頁面保留）
├── sitemap.xml     給搜尋引擎的網站地圖
├── robots.txt
├── css/
│   ├── style.css   全站樣式（含手機版、漢堡選單、TOP 按鈕）
│   └── game.css    遊戲頁專用樣式
├── js/
│   ├── i18n.js     多語言字典（共用部分）+ 切換語言 + 漢堡選單 + TOP 按鈕
│   ├── main.js     聯絡表單（開啟使用者的郵件軟體）
│   └── game.js     遊戲程式
└── images/
    ├── logo.png / logo2.png（橫式完整 LOGO）/ og-share.png（連結分享預覽圖 1200×630）
    ├── 首頁/ 最新消息/ 預約活動/ 文創商品/ 聯絡/ 回憶泡影/ photo/（各頁圖片）
```

導覽列順序：首頁 → 最新消息 → 校園/團體預約活動 → 活動劇照 → 文創品 → 聯絡 → 玩皮影（【回憶泡影】目前註解隱藏）。
**導覽列在每個 HTML 檔裡各寫一份**（頁首與頁尾各一份），新增或改名選單項目時，所有頁面都要改。

---

## 3. 日常維護流程（使用者的操作方式）

使用者不用指令，用 **GitHub Desktop**（或 GitHub 網頁版）：

1. 開始前先按 **Fetch origin**；若出現 **Pull origin** 就按（避免兩台電腦互相覆蓋）。
2. AI 改好檔案 → 使用者把檔案覆蓋進專案資料夾（路徑要對，例如 `css/style.css`）。
3. GitHub Desktop 左下角 **Summary** 寫一句說明 → **Commit to main** → **Push origin**。
4. 等 1～2 分鐘，網站按 **Ctrl+F5** 強制重新整理才看得到新版。
5. 手機（尤其 LINE 內建瀏覽器）快取較頑固，可在網址後加 `?v=2` 測試。

**GitHub Desktop 在新電腦／新帳號的注意事項（實際踩過的坑）**
- 登入時預設瀏覽器若已登入別人的帳號，登入會跳錯帳號：複製登入網址，貼到**無痕視窗**再登入。
- 把專案推到新專案時：Repository → Repository settings → Remote，**要填完整網址** `https://github.com/shadowlegends1989/shadowlegends1989.github.io.git`（只填 `owner/repo` 簡寫會驗證失敗）。
- 推送時若跳出「Repository account」視窗，選 `shadowlegends1989` 再按 Use account。
- 若仍出現 Authentication failed：File → Options → Accounts 登出再登入；Windows「認證管理員 → Windows 認證」刪除含 `github.com` 的項目。
- Commit 作者名稱／信箱是另外設定的：File → Options → Git。**舊 Commit 的作者仍是 POCHEN（Pochen1112），這是歷史紀錄，改不掉也無害**。
- 專案資料夾內曾出現一個**多餘的巢狀 `shadow-legends-site/shadow-legends-site/` 資料夾**（打包壓縮時多出來的，未被 Git 追蹤）。請使用者刪掉「裡面那個」；絕對不要刪外層。
- 使用共用電腦後務必 Sign out。

**沒有安裝軟體時**：用瀏覽器開 GitHub 專案頁 → **Add file → Upload files**（拖曳檔案或資料夾，同名自動覆蓋）→ Commit directly to main。
小修改也可點進檔案按鉛筆圖示直接編輯。
**共用電腦用完務必登出**（GitHub Desktop：File → Options → Accounts → Sign out）。

---

## 4. 多語言機制（改文字前必讀，最容易出錯）

- 頁面上凡是有 `data-i18n="某某key"` 的元素，**切換語言時整個內容會被字典的文字用 `innerHTML` 覆蓋**。
  - HTML 裡寫的中文只是「預設值」；實際顯示以字典為準。
  - **所以改一段有 data-i18n 的文字，必須「HTML 預設值」和「五種語言的字典」都改**，否則切換語言後會變回舊的。
  - 不要在有 `data-i18n` 的元素裡放 iframe、圖片或按鈕，語言切換時會被洗掉。
- 字典位置：
  - **共用字典**（選單名稱、頁尾、品牌名）：`js/i18n.js` 的 `COMMON`，鍵名如 `nav_home`、`nav_game`。
  - **各頁字典**：每個 HTML 檔最底部 `<script>` 的 `window.PAGE_I18N = { zh:{...}, en:{...}, ja:{...}, ko:{...}, fr:{...} }`。
- 語言記在瀏覽器 `localStorage('site-lang')`，函式是 `window.setSiteLang(code)`。
- 翻譯慣例：
  - 法文的 `? ! : ;` 前面要用 `&nbsp;`；特殊字元用 HTML 實體（`&rsquo;`、`&eacute;` 等）。
  - 字典是 JS 字串，**單引號 `'` 要寫成 `\'`**，否則整頁腳本壞掉、全部文字消失。
  - 日韓法文目前是 AI 翻譯，**尚未請母語者校對**；使用者之後可能請人審稿。
- **改完字典必做檢查**：用 Node 或瀏覽器確認 `PAGE_I18N` 語法沒壞（括號、逗號、引號）。一個逗號漏掉，整頁多語言就失效。

---

## 5. 各頁面的設計說明與「怎麼改」

### 5.1 最新消息 `news.html`（最常改）
分兩區：

**(A) 重點活動卡片**（`<div class="card">`，左文右圖）——放「正在報名／即將舉行」的活動。
- 目前只有一張：`event1_*`（【艋舺光影聚落】皮影親子工作坊）。
- 新增一張：複製整個 `<div class="card">…</div>`，貼在最後一張後面；`data-i18n` 的 key 改成沒用過的（`event2_title / event2_desc / event2_time / event2_audience / event2_place`…），**並到最底下 `PAGE_I18N` 的五種語言各補一組**（英日韓法若尚未翻譯，可先請 AI 翻譯，或暫放中文並告知使用者）。
- 報名按鈕：`<a class="btn" href="報名連結">`，Accupass 連結要使用者提供。
- 卡片圖片：放 `images/最新消息/`，建議 **1080×540（2:1）**；程式已設定「依寬度等比縮放、不裁切」，換別的比例也會完整顯示。
- **活動結束後**：刪掉該卡片整塊，**同時刪掉該活動在 `PAGE_I18N` 五種語言的 key**，再到 (B) 新增一筆歷史紀錄。

**(B) 劇團精彩紀錄**（`<div class="news-log">`）——一行一筆，新到舊。
- 格式：`<p>▲ 2026.09.01《活動名稱》地點或說明</p>`，貼在清單**最上面**。
- 這一區**只有中文**，不需要動 data-i18n（刻意設計）。
- 得獎等重要訊息用 `<strong>…</strong>` 加粗，並可加 🎉。
- 日期格式固定 `yyyy.mm.dd`；「▲」符號保持一致。

### 5.2 文創品 `product.html`
- 每項商品是一個區塊，價格行形如 `<p class="price" data-i18n="p1_price">…</p>`。
- 改價格 = **HTML 預設值 + 五種語言字典（共 6 處）全部改**。幣別寫法：英文 `NT$1,380`、日文 `1,380元`、韓文 `1,380원(대만달러)`、法文 `1&nbsp;380&nbsp;NTD`。
- 目前「皮影戲偶 DIY 材料盒」：定價 1600 元，推廣優惠價 1380 元。
- 改完請用搜尋確認舊價格沒有殘留。

### 5.3 預約活動 `booking.html`
- 「揪團／校園」兩種活動介紹，各有主圖與小圖（`images/預約活動/揪團小圖1~4.jpg`、`校園小圖1~4.jpg`；主圖目前用「小圖1」）。
- 換圖：同檔名覆蓋最簡單；改檔名就要同步改 HTML 的 `src`。

### 5.4 活動劇照 `photo.html`
- 圖片在 `images/photo/1.jpg…N.jpg`，新增圖片請沿用編號，並在 HTML 增加對應的 `<img>`（複製既有一張的寫法，記得寫 `alt`）。

### 5.5 聯絡 `contact.html`
- 信箱：`js/main.js` 內的 `mailto:nai_cheng@msn.com`（表單送出會開啟訪客的郵件軟體，**沒有後端**，不會直接寄出）。
- Facebook 私訊：`https://m.me/pecstory1989`；粉絲頁／YouTube／Instagram 連結在頁面下方。
- 兩個 Google 地圖用 `<iframe src="https://www.google.com/maps?q=地址&output=embed&hl=zh-TW">`：
  - 皮影文化館：臺北市萬華區西園路一段145號B2
  - 教育館：108臺北市萬華區艋舺大道389號
  - **iframe 不可放在有 data-i18n 的元素內。**
- 聯絡海報：`images/聯絡/聯絡.png`。

### 5.6 首頁 `index.html`
- 「關於我們」三段文字 key：`about_p1 ~ about_p3`（五種語言）。得獎名稱有加粗並用 `inline-block` 避免斷行。
- 有 **FAQ 區**（key：`faq_*`），同時也是 AEO（讓 AI 搜尋引用）的內容，使用者決定保留。
- 得獎資訊：**教育部第13屆《藝術教育貢獻獎－績優團體獎》**（已獲獎，12/18 頒獎）；使用者要求**不需特別標註頒獎日**。

### 5.7 【回憶泡影】`hakka.html`
- 已從選單隱藏（避免誤導，因為演出已結束），頁面檔案保留。
- 重新顯示：每個頁面的頁首、頁尾各有一行被註解的 `<a href="hakka.html" ...>`，拿掉註解符號即可（所有頁面都要改）。

---

## 6. 版面與共用功能（一般不用動，出問題時再看）

- **RWD 斷點**：≤1100px 導覽列變漢堡選單；≤640px 為手機版。漢堡選單與右下角 **TOP 回頂端**按鈕，是由 `js/i18n.js` 動態插入的（HTML 不用寫）。
- **頁首**（`.header-inner`）為滿版：LOGO 靠最左、語言按鈕靠最右。頁面內容 `max-width:1080px` 置中。
- 色彩與字體變數在 `css/style.css` 開頭的 `:root`。
- 新增頁面時：複製既有頁面（如 `contact.html`）的頁首／頁尾／`<head>`，並同步：全站導覽列、`js/i18n.js` 的 `COMMON`（五語言選單名）、`sitemap.xml`。

---

## 7. 小遊戲「玩皮影」（`game.html` + `js/game.js` + `css/game.css`）

- 玩家選角色，把零件拖（或「先點零件，再點舞台上閃爍的框」）到對的位置，一層一層疊成皮影戲偶；全部放好可「點燈」，關節會擺動；可下載 PNG。
- **兩個角色**（設計是暫代版，使用者之後會匯入劇團真正的皮影美術）：
  - 人物（側面朝左）：頭 → 裝飾手 → 後腳 → 身體 → 前腳 → 上手臂 → 前手臂 → 手掌。腳拆成前後腳，把身體夾在中間。
  - 龍（傳統風格，朝左）：頭 + 身體 1~4 節；兩隻手不分節，畫進身體第 1、3 節裡。
- **程式結構**（`js/game.js` 檔首有完整註解）：`CHARS` 陣列，每個角色有 `viewBox`、`mirror`、`base`、`parts[]`（`slot` 位置、`ghost` 虛線提示、`svg` 圖形）、`tree`（由下到上的疊放順序＋關節連動，`pivot/amp/delay`）。
- **換成真實去背圖片**：把零件的 `svg` 改成 `<image href="images/遊戲/xxx.png" x y width height/>`（尺寸對齊該零件的 `slot`）；若圖片本身已朝左，把該角色的 `mirror` 設為 `false`。
- 零件名稱、提示文字的多語言在 `game.html` 底部 `PAGE_I18N`（key：`p_head`、`p_body`…、`status_*`、`char_*`）。
- **手機注意事項**（已處理，改動時不要破壞）：直式時舞台固定在畫面上方、零件盤緊貼其下，確保同一畫面可操作；感應區域已放寬；LINE／通訊軟體內建瀏覽器拖曳易偏移，所以提供「點選後點框」的替代操作；拖曳中的零件大小等於舞台上的實際大小。
- 使用者計畫：之後匯入真實皮影圖；遊戲入口目前已放進導覽列「玩皮影」。

---

## 8. SEO／AEO／分享預覽現況

- 每頁都有 `<title>`、`description`、`canonical`、`og:*` 標籤；首頁與聯絡頁有 JSON-LD（劇團 TheaterGroup、FAQPage、LocalBusiness/Place）。
- **所有 `canonical`、`og:url`、`og:image`、`sitemap.xml`、`robots.txt`、JSON-LD 裡的網址都是寫死的，目前是 `https://shadowlegends1989.github.io/`。日後網站換網域或換 GitHub 帳號時必須全部替換**（用全專案搜尋目前的網域名稱）。
- 連結分享預覽圖：`images/og-share.png`（1200×630，LOGO 置中米色底）。LINE／Facebook 會快取舊圖；Facebook 可用「分享偵錯工具」重新擷取，LINE 可在網址後加 `?v=2` 另開新快取。
- **使用者決定：SEO 的進階作業（Search Console 登錄、送 sitemap）先暫停，等使用者提醒再做。** 沒被要求就不要主動做。但「把寫死的網址換成新網址」屬於搬家必要工作，見 §9。
- 因為新網站現在在**網域根目錄**，`robots.txt` 與 `sitemap.xml` 放在專案最外層就會生效：`https://shadowlegends1989.github.io/robots.txt`、`/sitemap.xml`。注意：使用者目前 GitHub 專案裡**可能還沒有 `robots.txt`**（先前沒被 commit），請確認並補上。

---

## 9. 帳號／網域搬家（2026-12-08 已搬到劇團帳號）

**已完成**
- 劇團 GitHub 帳號 `shadowlegends1989` 建立專案 `shadowlegends1989.github.io`，電腦裡的專案已把 origin 改指向它並推送成功（含完整 Commit 歷史）。
- GitHub Pages：Settings → Pages → Deploy from a branch → `main` / `(root)`。

**已完成：** 新站已由使用者確認可正常開啟；舊網址已全數替換為新網址（2026-12-08），`robots.txt` 已新增。

**後續待辦**
1. （已完成）新站可開啟。
2. （已完成，下列為當時的替換範圍，日後再次搬家時可沿用）**全專案搜尋並替換舊網址** `https://pochen1112.github.io/shadow-legends-site/` → `https://shadowlegends1989.github.io/`，範圍包含：各 HTML 的 `canonical`、`og:url`、`og:image`、JSON-LD（`url`、`@id`、`image`、`logo`）、`sitemap.xml`、`robots.txt` 的 Sitemap 行、以及本文件。
   - 注意 og:image 路徑中含中文時是 URL 編碼的（`%E9%A6%96...`），替換時只換網域與專案路徑部分。
   - 替換後再搜尋一次 `pochen1112`，確認沒有殘留（本文件的歷史說明除外）。
3. 連結預覽圖 LINE／Facebook 會快取：用 Facebook「分享偵錯工具」重新擷取；LINE 在網址後加 `?v=2` 測試。
4. 已分享出去的舊連結：由使用者決定是否在舊站放轉址頁（舊專案 `index.html` 放一個 `<meta http-equiv="refresh" content="0;url=https://shadowlegends1989.github.io/">` 即可），或通知相關單位換新連結。**沒有使用者同意不要動舊專案。**
5. 之後若買自訂網域（例如 .tw）：Pages 設定 Custom domain、新增 `CNAME` 檔，再全專案替換一次網址。

## 10. 暫緩中／待辦（沒被要求就不要做）

- ~~圖片壓縮~~：**已於 2026-12-08 完成**（92 張，12.6MB → 9.4MB，JPG 長邊≤1600、品質 80，PNG 與 LOGO 維持原檔）。圖片本來就是網頁尺寸（最長邊約 1330px），再壓效益很低；新增圖片時建議先縮到長邊 1600px 以內、JPG 品質約 80。
- SEO 進階作業（見 §8）。
- 日／韓／法文請母語者校對。
- 買自訂網域（見 §9 第 5 點）。換帳號已完成。
- 「回憶泡影」是否重新上架。
- 遊戲換成劇團真實皮影美術。

---

## 11. 常見地雷（改之前再看一次）

| 狀況 | 原因 / 作法 |
|---|---|
| 改了文字，切語言後又變舊的 | 只改了 HTML，沒改 `PAGE_I18N`（§4） |
| 整頁文字突然全部消失或不能切語言 | `PAGE_I18N` 語法壞了（少逗號、字串內有沒跳脫的 `'`） |
| 圖片沒顯示 | 檔名／路徑大小寫或中文資料夾名不符；GitHub Pages 區分大小寫 |
| 推上去網站沒變 | 等 1～2 分鐘 + Ctrl+F5；手機加 `?v=2` |
| 新增選單項目只有部分頁面有 | 導覽列每頁各有一份，頁首與頁尾都要加 |
| 地圖、按鈕在切語言後消失 | 放在有 `data-i18n` 的元素裡了，移到外面 |
| 兩台電腦修改衝突 | 開始前先 Fetch/Pull；避免兩處同時改同一檔 |

---

## 12. 聯絡與外部連結（供更新用）

- 劇團信箱：nai_cheng@msn.com
- Facebook：`facebook.com/pecstory1989`；Messenger：`m.me/pecstory1989`
- Instagram：`instagram.com/shadow_legend_1989`
- YouTube：`youtube.com/channel/UC4b33gPXLMQVzNujwVgEPaA`
- 報名平台：Accupass（各活動連結由使用者提供）
- 地址：影子傳奇皮影文化館（臺北市萬華區西園路一段145號B2，龍山寺捷運站連通）；教育館（108臺北市萬華區艋舺大道389號）

---

## 13. 目前狀態與檢查表（接手第一件事：逐項確認）

**已完成（截至 2026-12-08）**
- 最新消息：已刪除過期的【泰雅射日傳說】活動卡片，只剩【艋舺光影聚落】皮影親子工作坊；歷史紀錄清單保留。
- 文創品：「皮影戲偶 DIY 材料盒」推廣優惠價 **1380 元**（定價 1600）。
- 導覽列已加入「玩皮影」；遊戲頁手機版已修正（舞台固定、點選放入、感應區放寬）。
- 頁首滿版（LOGO 靠左）；連結預覽圖改用 LOGO（`images/og-share.png`）。
- 全站圖片已壓縮（見 §10）。
- 網站已搬到劇團 GitHub 帳號並確認可開啟；程式內網址、sitemap、robots 已換新（見 §1、§9）。

**接手時請檢查（可以請使用者協助看畫面）**
- [x] 新站首頁能開（使用者已確認 2026-12-08）；各頁圖片、語言切換、遊戲請接手時再抽查。
- [x] 程式碼內舊網址已換成新網址（搜尋 `pochen1112` 應無結果）。
- [x] `robots.txt`、`sitemap.xml` 已在專案最外層且網址正確（需使用者把這批檔案推上去後才生效）。
- [ ] 專案根目錄沒有多餘的巢狀 `shadow-legends-site/` 資料夾。
- [ ] GitHub Desktop 的 Git 作者名稱／信箱已設為劇團身分（可選）。
- [ ] 使用者已知道：舊站（pochen1112.github.io）不再更新。

**後續常見請求，建議這樣回應**
- 「新增／刪除活動」→ §5.1。「改價格」→ §5.2。「換信箱／社群連結」→ §5.5、§12。
- 「想在 Google 找得到我們」→ 先確認 §9 網址已全部替換，再做 §8 的 Search Console 登錄與 sitemap 送出（使用者要求才做）。
- 「網站打不開／推不上去」→ §3 的踩坑清單。
- 使用者換電腦或換人操作 → 先 Clone（不要自己 `git init`），開始前先 Fetch／Pull（§3）。

**不要做的事**
- 不要主動大改設計、配色、檔名、頁面結構。
- 不要在沒有使用者同意下刪除舊專案、轉移專案或更動 GitHub 設定。
- 不要在文件或程式碼裡放任何密碼、權杖或個人帳號資訊。
