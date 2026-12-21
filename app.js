import { change, layer, interact, follow, patrol } from "./scene.js";
const $ = (s) => document.querySelector(s),
  D = $("dialog"),
  synth = window.speechSynthesis;
const paths = {
  sound: "M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19",
  mute: "M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M22 9L16 15",
  help: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12 M9 9C9 4 18 6 14 11L12 13V14 M12 17V17.2",
  full: "M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15",
  book: "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
  home: "M3 9V4H8 M16 4H21V9 M21 15V20H16 M8 20H3V15 M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12",
  layers: "M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17",
  mouse: "M5 9A7 7 0 0 1 19 9V15A7 7 0 0 1 5 15Z M12 6V10",
  back: "M15 5L8 12L15 19",
  next: "M9 5L16 12L9 19",
  play: "M6 4L20 12L6 20Z",
  pause: "M6 5H10V19H6Z M14 5H18V19H14Z",
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="' +
  (["pause", "play"].includes(k) ? "currentColor" : "none") +
  '"><path d="' +
  paths[k] +
  '"/></svg>';
document
  .querySelectorAll("i")
  .forEach((i) => (i.innerHTML = icon(i.dataset.i)));
const lessons = [
  [
    "現象概覽",
    "聖嬰現象",
    "赤道太平洋的海水為什麼會異常變暖？跟著洋流與信風，探索聖嬰現象的發生原因與全球影響。",
    "先看赤道附近的橙紅色帶。它代表海面比同一地點、同一季節的長期平均更暖，這個差值叫作距平。西太平洋即使實際水溫很高，距平仍可能是負值。",
    "聖嬰是聖嬰與南方振盪的暖相。海洋和大氣會一起變化，通常每隔二到七年不規則出現一次。一次事件常持續九到十二個月，也可能更長。",
  ],
  [
    "正常剖面",
    "信風與暖池",
    "平常，赤道附近的信風由東向西吹，把表層暖水推向亞洲，為西太平洋帶來豐沛的雨水。",
    "現在沿赤道把海洋切開。全景左端靠近印尼，右端靠近秘魯。這裡的暖色和藍色表示相對冷暖，跟剛才地球上顯示的距平不同。",
    "先看水面上方的白色信風，再看貼近海面的淡黃色流線。光點往西移動，表示風透過摩擦把動量傳給海水。",
    "沿著白色箭頭從南美洲往西看。暖水在印尼附近堆積，海面略高。暖濕空氣上升，水氣凝結放熱，形成旺盛的對流雲。空氣在高空向東流，再於東太平洋下沉，這稱為沃克環流。",
    "找出暖色和藍色之間的亮線。它標出溫躍層的中心，真實海洋裡這是一段有厚度的過渡帶。向上拖曳，從正面看它的傾斜程度。",
    "東邊的表水被帶走後，較冷、富含營養鹽的深層海水往上補充。這就是湧升流。上暖下冷之間，溫度隨深度快速改變的區域稱為溫躍層，平常西深東淺。",
  ],
  [
    "信風減弱",
    "風向的轉折",
    "當東風持續減弱，推向西方的力量變小。原本堆積在西邊的暖水開始向中、東太平洋擴展。",
    "比較上一章，白色信風箭頭縮短了。暖色水層往東延展，右端的亮線開始下沉，左端則逐漸抬升。這代表海水中的熱量重新分布。",
    "留意淡黃色箭頭現在朝東。它表示暖水異常向東擴展的趨勢，並不意味整個太平洋的洋流同時反轉。",
    "有些事件發展前，熱帶西太平洋會出現短暫的西風爆發。這會激發沿赤道向東傳播的下沉型克耳文波，讓東邊的溫躍層加深。波傳遞的是擾動，並非整團海水以波速橫越太平洋。",
    "溫躍層變深，湧升到表面的水也較暖，冷卻作用減少。一次西風爆發未必會引發聖嬰，海洋原先儲存的熱量和後續風場都很重要。",
  ],
  [
    "聖嬰剖面",
    "海氣正回饋",
    "中、東太平洋變暖，東西兩側的溫差縮小。信風因而更弱，讓暖水更容易向東擴展。",
    "請看剖面右側。以這組教學數值來說，東部溫躍層中心從水下五十公尺，降到一百二十公尺。垂直比例經過放大，方便比較。",
    "青色的上升箭頭變短了。即使海水仍在湧升，也可能只把上方的暖水帶到海面。深層冷水較難到達表面，因此冷卻和養分供應都可能減少。",
    "隨著暖水向東延伸，原本集中在西側的深對流也向東移動。東西兩端的氣壓差縮小，沃克環流減弱，進一步削弱近海面的東風。這個放大初始擾動的過程叫作比耶克尼斯正回饋。",
    "增暖不會無限持續。赤道海洋逐漸向外輸送熱量，海洋波動也能讓溫躍層再度變淺。當信風恢復，冷水更容易接近海面，事件便可能消退，甚至轉為反聖嬰。",
  ],
  [
    "全球影響",
    "雨帶的遷移",
    "熱帶降雨中心向東移動，改變了高空氣流。相隔數千公里的地方，可能一邊乾旱，一邊豪雨。",
    "印尼與澳洲部分地區可能偏乾，土壤水分減少，增加農作物缺水和野火風險。在強烈的東太平洋型事件中，秘魯北部與厄瓜多沿岸則可能出現豪雨、洪水和山崩。",
    "熱帶對流釋放的熱量會改變大氣波動和噴射氣流。北半球冬季，美國南部常較濕。各地的結果取決於季節、增暖位置和其他天氣系統，不能用聖嬰單獨預測某一場暴雨。",
  ],
  [
    "沿岸觀測",
    "走訪觀測站",
    "來到秘魯沿岸的模擬觀測站。點選研究員、浮標與調查船，看看科學家如何追蹤海洋變化。",
    "按下跟拍，可以近看研究員沿著碼頭巡查。點選他的身體，他會停下來和你打招呼。按右側準星回到全景。",
    "先看碼頭旁的小船。船尾有絞盤，能用纜繩把儀器降到不同深度。把同一位置的多次溫度剖面疊在一起，就能追蹤溫躍層是在上升還是下降。",
    "再看黃色浮標。浮標會隨浪上下移動，儀器長期記錄風和水溫。研究員要檢查儀器漂移，也要排除感測器故障造成的突跳。",
    "衛星提供廣闊的海表溫度分布，浮標補上海面風向、風速和水下不同深度的溫度。把多個月的資料放在一起，才能區分短暫天氣擾動和持續性的海氣變化。",
    "當湧升流帶來的營養鹽減少，浮游植物可能減少，魚群會改變分布，漁民的捕撈成本也可能上升。漁業管理者需要結合海溫、魚群調查和漁獲資料，調整作業安排。",
  ],
];
let section = false,
  moving = true;
let n = 0,
  playing = false,
  voice = !!synth,
  token = 0,
  timer,
  index = 0,
  flags = [true, true];
const num = (i) => "0" + (i + 1);
function show(title, html) {
  stop();
  $("article").innerHTML = "<h2>" + title + "</h2>" + html;
  D.showModal();
  D.scrollTop = 0;
}
const paras = (a) => a.map((p) => "<p>" + p + "</p>").join("");
function pin(j, label) {
  if (n === 5) interact(j);
  const texts =
    n === 5
      ? [
          "你好，我負責分析水溫剖面。考考你，當東太平洋的溫躍層變深，湧升到表面的水通常會怎樣？",
          "浮標利用太陽能供電，透過纜線上的溫度計測量各深度的水溫。模擬剖面顯示，表層下方仍有厚厚的暖水。",
          "點一次切換航行與停船。調查船會沿固定測線放下探測儀，測量導電度、溫度與壓力，再推算鹽度與深度。",
          "屋頂旋轉的是降雨雷達示意模型。雷達利用回波估計降雨分布，配合地面雨量計，可協助沿岸社區監測強降雨。",
        ]
      : [
          "西太平洋暖池是大片高溫海水聚集的地方。聖嬰期間暖池向東延伸，印尼上方的上升氣流可能隨之減弱。",
          "比較相同月份的多年平均，才能看出異常。切換正常狀態和海洋增暖兩章，觀察暖色區域的變化。",
          "秘魯外海的湧升流平時供應豐富的營養鹽。聖嬰期間，溫躍層加深，浮游植物取得的養分可能變少，連帶影響鯷魚與海鳥。",
        ];
  show(
    label,
    paras([texts[j]]) +
      (n === 5 && j === 0
        ? '<button id="warm">變暖</button><button id="cool">變冷</button><p id="answer"></p>'
        : n === 5 && j === 1
          ? "<h3>水深與水溫（模擬）</h3>0 m　28°C<br>50 m　26°C<br>150 m　17°C"
          : n !== 5 && j === 2
            ? '<button id="visit">進入沿岸觀測站</button>'
            : ""),
  );
  if ($("#visit"))
    $("#visit").onclick = () => {
      D.close();
      go(5);
    };
  if ($("#warm"))
    for (let k of ["warm", "cool"])
      $("#" + k).onclick = () =>
        ($("#answer").textContent =
          k === "warm"
            ? "答對了！冷水離海面更遠，湧升的冷卻效果減弱。"
            : "再想想，溫躍層以下的冷水現在離海面更遠了。");
}
function paint() {
  $("#auto").innerHTML =
    icon(playing ? "pause" : "play") +
    (playing ? "暫停導覽" : index ? "繼續導覽" : "自動導覽");
  $("#voice").innerHTML =
    icon(voice ? "sound" : "mute") +
    "<span>語音" +
    (voice ? "開啟" : "關閉") +
    "</span>";
  $("#voice").setAttribute("aria-pressed", voice);
}
function stop() {
  playing = false;
  token++;
  clearTimeout(timer);
  synth?.cancel();
  paint();
}
function go(i, run = false) {
  stop();
  n = (i + 6) % 6;
  index = 0;
  let [label, title, desc] = lessons[n];
  $("#chapter").textContent = num(n) + " / 06　" + label;
  $("h1").textContent = title;
  $("#desc").textContent = desc;
  section = n >= 1 && n <= 3;
  renderModes();
  flags = [true, n !== 4];
  layer(0, true);
  $("#pins").classList.remove("clear");
  change(n, pin);
  document
    .querySelectorAll("nav button")
    .forEach((b, j) => b.classList.toggle("active", j === n));
  paint();
  if (run) start();
}
function renderModes() {
  const bar = $("#modes");
  $("#scale").hidden = section || n === 5;
  bar.hidden = !((n >= 1 && n <= 3) || n === 5);
  bar.replaceChildren();
  const add = (text, action, on = false) => {
    let b = document.createElement("button");
    b.textContent = text;
    b.classList.toggle("chosen", on);
    b.onclick = action;
    bar.append(b);
  };
  if (n === 5) {
    add(moving ? "停止巡查" : "開始巡查", () => {
      moving = patrol();
      renderModes();
    });
    add("詢問研究員", () => pin(0, "研究員"));
    add("跟拍", follow);
    add("切換標記", () => $("#pins").classList.toggle("clear"));
  } else if (!bar.hidden) {
    add("正常", () => go(1), section && n === 1);
    add("過渡", () => go(2), section && n === 2);
    add("聖嬰", () => go(3), section && n === 3);
    add(section ? "看地球" : "看剖面", () => {
      stop();
      section = !section;
      flags = [true, true];
      layer(0, true);
      change(n, pin, section);
      renderModes();
    });
  }
}
function captions(a) {
  const chunks = [];
  for (const sentence of a.match(/[^。！？]+[。！？]?/g)) {
    let part = "";
    for (const phrase of sentence.match(/[^，、。！？]+[，、。！？]?/g)) {
      if (part && part.length + phrase.length > 45) {
        chunks.push(part);
        part = "";
      }
      part += phrase;
    }
    if (part) chunks.push(part);
  }
  return chunks;
}
function start() {
  if (!section && n >= 1 && n <= 3) {
    section = true;
    change(n, pin);
    renderModes();
  }
  playing = true;
  paint();
  const id = ++token;
  const lines = lessons[n].slice(2).flatMap(captions);
  function read() {
    if (id !== token) return;
    if (index >= lines.length) {
      if (n < 5) go(n + 1, true);
      else go(5);
      return;
    }
    const line = lines[index];
    $("#desc").textContent = line;
    let done = false;
    function advance() {
      if (done || id !== token) return;
      done = true;
      clearTimeout(timer);
      index++;
      timer = setTimeout(read, 550);
    }
    function silent() {
      clearTimeout(timer);
      timer = setTimeout(advance, Math.max(3600, line.length * 245));
    }
    if (!voice) return silent();
    let s = new SpeechSynthesisUtterance(line);
    s.lang = "zh-TW";
    s.rate = 0.96;
    const v = synth.getVoices().find((v) => /zh[-_]TW/i.test(v.lang));
    if (v) s.voice = v;
    s.onend = advance;
    s.onerror = () => {
      if (id === token && !done) {
        voice = false;
        paint();
        notice("中文語音無法播放，已切換字幕導覽");
        silent();
      }
    };
    timer = setTimeout(
      () => {
        synth.cancel();
        advance();
      },
      line.length * 550 + 6000,
    );
    synth.speak(s);
  }
  read();
}
let msg;
function notice(s) {
  let o = $("output");
  o.textContent = s;
  o.hidden = false;
  clearTimeout(msg);
  msg = setTimeout(() => (o.hidden = true), 4200);
}
$("#auto").onclick = () => (playing ? stop() : start());
$("#voice").onclick = () => {
  if (!synth) return notice("此瀏覽器不支援語音合成");
  let p = playing;
  stop();
  voice = !voice;
  paint();
  if (p) start();
};
lessons.forEach(([s], i) => {
  let b = document.createElement("button");
  b.innerHTML = "<b>" + num(i) + "</b>" + s;
  b.onclick = () => go(i);
  $("nav").append(b);
});
$("#prev").onclick = () => go(n - 1);
$("#next").onclick = () => go(n + 1);
$("#close").onclick = () => D.close();
$("#more").onclick = () =>
  show(
    lessons[n][1],
    paras(lessons[n].slice(2)) +
      '<a href="https://www.pmel.noaa.gov/elnino/what-is-el-nino/" target="_blank">NOAA 海氣研究資料 ↗</a>',
  );
$("#help").onclick = () =>
  show(
    "探索方式",
    paras([
      "拖曳或單指轉動，滾輪或雙指縮放。右側準星可回到全景，圖層按鈕可查看模擬儀表。點選地點標記開啟說明。",
      "按自動導覽會從目前章節開始，語音依裝置支援而定。暫停後可從當句重播。點章節或開啟說明會暫停播放。",
      "色帶表示海溫距平的概念分布，無覆色處是衛星底圖。白箭頭表示信風方向，數量與速度不代表風速。觀測站為縮尺示意。",
    ]) +
      '<a target="_blank" href="https://oceanservice.noaa.gov/facts/ninonina.html">NOAA 聖嬰與反聖嬰 ↗</a>',
  );
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement
        .requestFullscreen()
        .catch(() => notice("不支援全螢幕"));
if (!document.fullscreenEnabled) $("#full").hidden = true;
$("#layers").onclick = () => {
  show(
    "模擬觀測儀表",
    paras(["教學情境，非即時觀測。"]) +
      ["中太平洋海溫距平", "赤道東風速度", "東部溫躍層深度"]
        .map((s, j) => {
          let x = [
            [2, 0, 1, 2, 2, 2],
            [3, 8, 5, 3, 3, 3],
            [120, 50, 85, 120, 120, 120],
          ][j][n];
          return (
            "<p>" +
            s +
            "　" +
            x +
            [" °C", " m/s", " m"][j] +
            '<br><meter style="width:100%" max="' +
            [3, 10, 160][j] +
            '" value="' +
            x +
            '"></meter></p>'
          );
        })
        .join("") +
      (section
        ? "<p>剖面以橙色表示暖水、藍色表示冷水。白線是溫躍層中心，青色箭頭表示冷水湧升。深度與流速為示意。</p>"
        : n === 5
          ? ""
          : ["海溫距平", "信風箭頭"]
              .map(
                (s, j) =>
                  '<label><input type="checkbox" ' +
                  (flags[j] ? "checked" : "") +
                  ">" +
                  s +
                  "</label>",
              )
              .join("")),
  );
  document.querySelectorAll("input").forEach(
    (b, j) =>
      (b.onchange = () => {
        flags[j] = b.checked;
        layer(j, b.checked);
        $("#scale").hidden = !flags[0];
      }),
  );
};
go(0);
if (location.protocol !== "file:" && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js");
