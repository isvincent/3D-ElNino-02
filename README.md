# 聖嬰現象的發生原因與影響

繁體中文 3D 互動教材。從太平洋上空觀察海氣變化，再到秘魯沿岸的虛構觀測站操作儀器與人物。無需編譯、API 金鑰或後端。

## 在本機執行

使用支援 WebGL 的現代瀏覽器。在含有 index.html 的資料夾開啟終端機，執行以下指令（需要 Python 3）。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

開啟 [本機網站](http://localhost:8000/)。也可用 VS Code Live Server。也可以直接雙擊 index.html，網站會改用已內嵌地球紋理的 standalone.js。請先解壓縮整包檔案。PWA 安裝與更新需要 HTTPS 或 localhost。

## 發布到 GitHub Pages

1. 解壓縮後，把下列檔案與 assets 整個目錄放在 GitHub 儲存庫根目錄。確認 index.html 沒有多包一層資料夾。工作區的 .test 只用於開發，無需上傳。
2. 將檔案提交到 main 分支。在儲存庫的 Settings → Pages 選擇 Deploy from a branch，指定 main 與 / (root)，儲存。
3. 等待部署完成，使用 Pages 顯示的 HTTPS 網址。網站採用相對路徑，可放在專案子路徑。
4. 首次連線開啟後等待資源快取完成，重新整理，再離線重開同一網址。支援安裝的瀏覽器可從選單安裝，iOS 可用 Safari 分享選單加入主畫面。

## 檔案配置

```text
.
├── index.html              首頁、操作列與對話框
├── style.css               桌機、平板與手機版面
├── app.js                  教材、逐句語音、章節、問答與儀表
├── scene.js                Three.js 場景、著色器、鏡頭與手勢
├── ocean.js               海洋剖面著色器、箭頭、粒子與溫躍層
├── build.cjs              重新產生雙擊版的工具
├── standalone.js          本機雙擊用的合併版
├── manifest.webmanifest    PWA 啟動與顯示設定
├── sw.js                   離線快取
├── icon.svg
├── 192.png
├── 512.png
├── README.md
└── assets/
    ├── three.js            Three.js r160 ES 模組
    ├── THREE-LICENSE.txt   MIT 授權
    ├── earth.jpg           地表底圖
    ├── cloud.png           雲層透明度
    └── mask.jpg            海陸遮罩
```

## 一堂課的操作順序

1. **現象概覽**　按「自動導覽」從目前章節朗讀至最後一章。語音按鈕只切換聲音，靜音時字幕仍會前進。暫停後可從當句繼續。「深入了解」提供整章文字。
2. **正常狀態**　看箭頭與光點向西移動。拖曳旋轉、滾輪縮放，手機用單指旋轉、雙指捏合。右側準星回到全景。底部箭頭或章節名稱可手動跳轉。
3. **信風減弱**　點右側圖層圖示，讀取模擬海溫距平、東風速度與東部溫躍層深度。按正常、過渡、聖嬰來回比較。按「看地球」可以返回地球圖層。
4. **海洋增暖**　觀察剖面右側的增暖，解釋東西溫差縮小如何反過來削弱東風。
5. **全球影響**　點選風險標記，比較西側偏乾和東側豪雨的條件。地點標記會隨旋轉移動，找不到時先回全景。
6. **沿岸觀測**　研究員會沿碼頭巡查並在兩端停步。「跟拍」切換近景，點研究員身體、標記或「詢問研究員」讓他揮手並回答問題。按準星回全景。可暫停巡查、隱藏標記，點浮標讀取水溫剖面，點調查船切換航行與停船，點觀測站了解雷達。

## 教材限制與維護

- 海溫、風、對流與儀表數值為概念示意。顏色表示相對於常年平均的偏差趨勢，無覆色處是底圖。圖例無法換算單一像素的精確溫度。各章為教學情境，並非特定年份的資料或預報。
- 沿岸建築、人物、儀器和船隻均為程式生成的簡化模型，位置與比例經過調整。可直接點人物、船、雷達和浮標，或使用標記互動。
- 語音使用 Web Speech API，優先尋找 zh-TW。瀏覽器需要使用者按下播放。裝置可能使用線上語音，建議事先安裝本機繁體中文語音。若合成失敗，改用文字導覽。外部參考資料需連線。
- 修改教材請編輯 app.js 的 lessons。新增必要資源時請同步更新 sw.js 的 files。每次發布更新請遞增 sw.js 的快取版本 v2，關閉舊分頁後重開以啟用新版。

## 資料與素材

- [NOAA National Ocean Service｜聖嬰與反聖嬰](https://oceanservice.noaa.gov/facts/ninonina.html)
- [NOAA PMEL｜太平洋海氣機制與觀測](https://www.pmel.noaa.gov/elnino/what-is-el-nino/)
- [Three.js](https://github.com/mrdoob/three.js/tree/r160) 的程式授權隨附於 assets。地球紋理取自 Three.js 範例的[地表](https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg)、[雲層](https://threejs.org/examples/textures/planets/earth_clouds_1024.png)及[海陸遮罩](https://threejs.org/examples/textures/planets/earth_specular_2048.jpg)。素材權利歸各原作者，另行使用前請確認使用條件。



## 第二版海洋剖面

第 2 至 4 章沿赤道由印尼向秘魯展示正常、過渡與聖嬰三種情境。全景左西右東，旋轉後以地名為準。白箭頭代表信風，淡黃色流線表示表層水運動或暖水異常向東延伸，淺色交界線標示溫躍層中心，青色箭頭表示深層冷水補充的強弱。剖面的橙藍色表示相對水溫，地球的色帶表示距平。東側溫躍層由約 50 公尺變為約 120 公尺是本教材的例子，不能當成所有事件的深度。剖面垂直比例經過誇大。

全程 72 段字幕，啟動語音後會自動切回適合講解的剖面。第 6 章含觀測儀器說明與互動問答。

網站從 HTTP 或 HTTPS 載入時直接使用原始模組。若修改了原始碼並要同步雙擊版，請在專案目錄以 Node.js 安裝 esbuild（npm install --no-save esbuild），再執行 node build.cjs。部署現有 ZIP 不需此步驟。



## Cloudflare Workers

執行 node publish.cjs 產生 public 目錄，再用 npx wrangler deploy 更新 3d-elnino-02。只複製網站需要的檔案。
