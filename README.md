# FOLKUAI 官網

FOLKUAI 的 GitHub Pages 靜態網站。正式網址為 [folkuai.com](https://folkuai.com/)，公開信箱為 [folkuaisupport@gmail.com](mailto:folkuaisupport@gmail.com)。正式環境不需 Node.js、付費 API、資料庫或追蹤服務。

## 本機預覽

使用 Node.js 20 或更新版本。進入本目錄後執行下列指令。無須安裝套件。

```sh
node build.mjs
node preview.mjs 4173
```

開啟 [本機首頁](http://127.0.0.1:4173/)，結束時按 Ctrl+C。網址從網站根目錄開始，請使用本機伺服器預覽。儲存修改後重新執行 `node build.mjs` 並重新整理瀏覽器。

## 首頁語言

造訪 `/` 時，先讀取訪客在語言選單中手動選過的語言（`localStorage` 的 `folkuai.lang`）。沒有有效選擇時，依瀏覽器偏好順序採用第一個支援的語言。中文各地區版本顯示繁體中文，日文顯示日文，英文顯示英文。找不到支援的語言或停用 JavaScript 時使用英文。自動偵測只在瀏覽器內進行，結果不會存為手動偏好。

分享指定語言的首頁可使用 `/?lang=en`、`/zh-tw/` 或 `/ja/`。這些網址及所有內頁均保留指定語言。自動跳轉會保留網址參數和頁內錨點。停用本機儲存時仍可手動切換，但無法記住選擇。測試首次造訪可使用全新的無痕視窗或清除本站的 `folkuai.lang`。

## 目錄與編輯方式

- `data/games.json` 控制遊戲順序、平台、介面語言、商店、狀態和可用的宣傳素材。
- `locales/en.json`、`locales/zh-TW.json`、`locales/ja.json` 管理導覽、簡介、頁面描述、狀態、按鈕、圖片說明等。遊戲文字使用 `games` 下的遊戲代號。短介 `short` 也用作該頁搜尋摘要。`intro` 為詳細介紹，`features` 每筆含標題和一段內文，`shots` 順序需與截圖一致，`art` 描述主視覺。
- `build.mjs` 控制共用版型、官方信箱、Steam 開發者頁、正式網址、三語頁面、404、robots.txt 與 sitemap.xml。產生的 HTML 一併提交。不要直接修改產生的頁面。
- `css/site.css` 定義響應式排版。`js/language.js` 處理語言偏好，`js/site.js` 管理手機選單、信箱複製、截圖燈箱及錯誤頁語言。
- `assets/brand/` 為 FOLKUAI 標誌、字標及預覽圖。Manrope 字型以 SIL OFL 1.1 授權，詳見 `assets/fonts/OFL.txt`。品牌及遊戲圖文的權利由各自權利人保留。
- `games/`、`about/`、`press/`、`contact/` 與兩個翻譯目錄是可直接部署的 HTML。`.nojekyll` 保留原始檔案結構。

## 新增遊戲及商店設定

1. 複製 `data/games.json` 中一筆資料並設定唯一的 `id`。限小寫英數字與連字號，名稱將成為網址的一部分。確認平台及單人遊玩資訊。若推出多人作品，請同步擴充 `build.mjs` 的遊玩人數欄位。
2. 在三份語言檔加入相同 `id` 的翻譯。遊戲介面語言與官網語言分開設定。增加新語言代碼時，請補齊三份 `langNames`。
3. 尚無可公開素材時使用 `"art": false`、`"screens": 0`、`"video": null`、`"press": false`。沒有截圖時 `shots` 使用空陣列。可用下方規則逐項啟用。
4. `status` 可用 `development`、`soon` 或 `released`。尚無公開商店時 `steam` 必須為 `null`。請先用未登入視窗確認網址直接顯示正確商品，再填 `https://store.steampowered.com/app/數字識別碼/`。僅在願望清單開放時使用未發售連結，確認已能取得正式版後才改為 `released`。
5. 重新建置、檢查三語列表與詳細頁、商店連結、首頁及分享摘要。若移除遊戲或換代號，需另外檢查舊 HTML、素材與網址。

## 宣傳素材與媒體包

僅使用已授權公開的副本。先清除私人路徑和中繼資料，在專案之外保留來源紀錄與原始檔。

| 開關 | 位置及檔案 |
|---|---|
| `art` | `assets/<id>/hero.webp` 使用約 3840∶1240 的寬圖。每個語言資料夾放置 `cover.webp`（1232×706）、`cover-sm.webp`（寬 720）、`social.jpg`（寬 1200）和透明 `logo.webp`。 |
| `screens` | 設定實機截圖數量。各語言目錄由 `screen-1.webp` 起連續編號，另存 `screen-1-sm.webp` 縮圖。建議使用 1920×1080 及 768×432。 |
| `video` | `localized` 使用各語言的 `trailer.mp4` 與 `poster.webp`。只有繁中版本時可設定 `zh-TW`。影片使用 H.264、AAC 和 faststart。 |
| `press` | `assets/press/<id>-<語言>.zip`，各語言各一包。品牌包為 `assets/press/folkuai.zip`。 |

素材資料夾的語言代號為 `en`、`zh-TW`、`ja`，大小寫須完全相符。下載包只放獲准分發的標誌、封面、實機截圖、作品文字、正式官網與官方信箱。可用作業系統的 ZIP 功能打包選定檔案。逐包解壓檢查，再重新建置取得正確檔案大小。不要壓縮整個來源資料夾。停用素材開關後，未公開檔案也應移出部署目錄。

## 檢查與部署

先用桌面與手機確認三語、選單、圖片、影片、截圖、下載、信箱及 404。確認 `git status` 列出的檔案均可公開，包含 ZIP 內的每個檔案。提交姓名及電子郵件會公開，使用已確認的公開身分或 GitHub noreply 信箱。

```sh
node build.mjs
git status --short
git add -p
git diff --cached --stat
git diff --cached --check
git commit -m "Update FOLKUAI website"
git push origin main
```

新增的 HTML、JSON 與已審查素材用 `git add -- <檔案路徑>` 個別加入。避免提交內部文件、私人資料、遊戲原始碼、執行檔或憑證。正式儲存庫為 [FOLKUAI/folkuai.github.io](https://github.com/FOLKUAI/folkuai.github.io)。在 [Settings → Pages](https://github.com/FOLKUAI/folkuai.github.io/settings/pages) 選 Deploy from a branch、`main` 與 `/ (root)`。由 Pages 自動部署已提交的靜態檔。使用 `gh api repos/FOLKUAI/folkuai.github.io/pages` 與 Actions 頁檢查部署狀態。

## 網域與 HTTPS

首次啟用先驗收 [Pages 網址](https://folkuai.github.io/)。在 [Organization Settings → Pages](https://github.com/organizations/FOLKUAI/settings/pages) 驗證 `folkuai.com`，使用 GitHub 當次產生的 TXT 名稱與內容，通過後持續保留。先取得網域管理者同意，再變更 DNS。設定 Repository Pages 的 Custom domain 並確認根目錄 `CNAME` 唯一一行為 `folkuai.com`。如果 GitHub 代為提交，使用 `git pull --ff-only` 同步。

Namecheap 使用 BasicDNS 時，於 Advanced DNS 核對 Host Records。先確認權威 DNS 及現有用途，保留無關的 MX、SPF、TXT 等記錄。移除確實衝突的停放頁與轉址，勿使用萬用字元。

| 類型 | Host | 值 | TTL |
|---|---|---|---|
| A | @ | 185.199.108.153 | Automatic |
| A | @ | 185.199.109.153 | Automatic |
| A | @ | 185.199.110.153 | Automatic |
| A | @ | 185.199.111.153 | Automatic |
| CNAME | www | folkuai.github.io | Automatic |

可用 `nslookup -type=A folkuai.com` 與 `nslookup -type=CNAME www.folkuai.com` 確認解析。若 Pages DNS check 失敗，先檢查權威 DNS、舊 A 和 AAAA、ALIAS、CAA、轉址與快取。待憑證完成後啟用 Enforce HTTPS。以 `curl -IL --max-redirs 5` 檢查 HTTP、HTTPS 及兩種主機名稱，確認皆抵達 `https://folkuai.com/`、TLS 有效且最終回應 200。不要停用憑證驗證。

參閱 [GitHub 網域驗證](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)、[自訂網域](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) 與 [HTTPS 設定](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)。
