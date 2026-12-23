(function () {
  var E = Engine, app = document.getElementById("app"), KEY = "job-scratch-v1";
  var NI = INTEREST_Q.length, NS = STYLE_Q.length;
  var PRIZE = ["头奖", "二等奖", "三等奖"];
  var blank = function () {
    return { view: "home", i: 0, a: [], st: [], known: "", fields: [], open: [], job: null, have: [],
      p: { stage: "student", type: "intern", age: 0, salary: 15 } };
  };
  var S = blank(), shared = null, busy = false;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function save() { if (!shared) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function $(q, r) { return (r || app).querySelector(q); }
  function all(q, fn) { Array.prototype.forEach.call(app.querySelectorAll(q), fn); }
  function on(q, fn) { all(q, function (el) { el.addEventListener("click", function () { fn(el); }); }); }
  function toast(t) { var el = document.getElementById("toast"); el.textContent = t; el.className = "on"; clearTimeout(toast.t); toast.t = setTimeout(function () { el.className = ""; }, 2200); }
  function copy(t, ok) {
    function old() { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); var r = document.execCommand("copy"); a.remove(); toast(r ? ok : "没复制成功，请长按文字手动复制"); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { toast(ok); }, old); else old();
  }
  function options(o, v) { return Object.keys(o).map(function (k) { return '<option value="' + k + '"' + (String(v) === k ? " selected" : "") + ">" + o[k] + "</option>"; }).join(""); }

  // 票据上的防伪花纹
  function rosette() {
    var out = "";
    for (var n = 0; n < 9; n++) {
      var d = "";
      for (var t = 0; t <= 360; t += 1) {
        var a = t * Math.PI / 180, r = 185 + 45 * Math.sin(a * 18 + n * .7);
        d += (t ? "L" : "M") + (250 + r * Math.cos(a)).toFixed(1) + " " + (250 + r * Math.sin(a)).toFixed(1);
      }
      out += '<path d="' + d + 'Z"/>';
    }
    return '<svg class="rosette" viewBox="0 0 500 500" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' + out + "</svg>";
  }

  // 刮层
  function coat(zone, label, done) {
    var c = document.createElement("canvas"), g = c.getContext("2d"), w = zone.clientWidth, h = zone.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
    c.width = w * k; c.height = h * k; c.setAttribute("aria-hidden", "true"); g.scale(k, k);
    g.fillStyle = "#aeb7ba"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#c3cacc"; g.lineWidth = 5;
    for (var x = -h; x < w; x += 16) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); }
    g.fillStyle = "#0b3f33"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 30px " + getComputedStyle(document.body).fontFamily; g.fillText(label, w / 2, h / 2);
    zone.appendChild(c);
    var last = null, fin = false;
    function finish() { if (fin) return; fin = true; c.className = "gone"; setTimeout(function () { c.remove(); }, 500); done(); }
    function pt(e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left) * w / b.width, (e.clientY - b.top) * h / b.height]; }
    function rub(e) {
      var p = pt(e); g.globalCompositeOperation = "destination-out"; g.lineWidth = 44; g.lineCap = "round";
      g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0] + .1, p[1]); g.stroke(); last = p;
    }
    function check() {
      if (!last) return; last = null;
      var d = g.getImageData(0, 0, c.width, c.height).data, clear = 0, n = 0;
      for (var i = 3; i < d.length; i += 160) { n++; if (d[i] < 40) clear++; }
      if (clear / n > .42) finish();
    }
    c.addEventListener("pointerdown", function (e) { last = pt(e); try { c.setPointerCapture(e.pointerId); } catch (x) {} rub(e); });
    c.addEventListener("pointermove", function (e) { if (last) rub(e); });
    c.addEventListener("pointerup", check); c.addEventListener("pointercancel", check);
    return finish;
  }

  function go(view) { S.view = view; save(); render(); scrollTo(0, 0); var h = $("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function total() { return NI + (S.known ? 0 : NS); }

  function home() {
    var types = { "": "没测过，一起测" };
    "EI".split("").forEach(function (a) { "SN".split("").forEach(function (b) { "TF".split("").forEach(function (c) { "JP".split("").forEach(function (d) { types[a + b + c + d] = a + b + c + d; }); }); }); });
    var begun = S.a.length + S.st.length > 0;
    app.innerHTML = '<div class="home"><div><h1>刮一刮，<br>你适合干哪行？</h1>' +
      '<p class="lead">先答几十道不太正经的题，再刮开属于你的职业。刮完会生成一份 JD，拿去对照真实招聘。</p>' +
      '<label>测过 MBTI 吗？测过就少答 12 题<select id="known">' + options(types, S.known) + "</select></label>" +
      '<div class="row"><button class="btn main" id="go">' + (begun ? "接着答题" : "开始答题") + "</button>" + (begun ? '<button class="btn" id="re">清空重来</button>' : "") + "</div></div>" +
      '<div class="ticket">' + rosette() + '<p class="ticket-name">职业刮刮乐</p><div class="zone"><div class="in"><b>手感不错。</b><span>答完题，这里就是你的职业。</span></div></div><p>结果由你的答案决定，不靠运气。答案只存在你自己的浏览器里。</p></div></div>';
    $("#known").onchange = function () { S.known = this.value; save(); };
    on("#go", function () { S.i = Math.min(S.a.length < NI ? S.a.length : NI + S.st.length, total() - 1); go("quiz"); });
    on("#re", function () { S = blank(); save(); render(); });
    coat($(".zone"), "先试刮一下", function () {});
  }

  function answer(v) {
    if (busy) return; busy = true;
    if (S.i < NI) S.a[S.i] = v; else S.st[S.i - NI] = v;
    save();
    all(".marks button", function (b) { b.setAttribute("aria-pressed", String(+b.dataset.v === v)); });
    setTimeout(function () {
      busy = false; if (S.view !== "quiz") return;
      if (S.i + 1 >= total()) return go("fields");
      S.i++; save(); render(); var b = $(".marks button"); if (b) b.focus({ preventScroll: true });
    }, 200);
  }
  function quiz() {
    var n = total(), done = S.a.length + (S.known ? 0 : S.st.length), cells = "", isI = S.i < NI, q = isI ? INTEREST_Q[S.i] : STYLE_Q[S.i - NI];
    for (var i = 0; i < n; i++) cells += '<button data-i="' + i + '" class="' + (i === S.i ? "now" : i < done ? "done" : "") + '"' + (i > done ? " disabled" : "") + ' aria-label="第 ' + (i + 1) + ' 题"></button>';
    var opts = isI ? [[0, "快跑"], [1, "不太想"], [2, "都行"], [3, "有点想"], [4, "这就去"]] : [[-2, "就是左边"], [-1, "偏左边"], [1, "偏右边"], [2, "就是右边"]];
    var cur = isI ? S.a[S.i] : S.st[S.i - NI];
    app.innerHTML = '<div class="slip"><p>第 ' + (S.i + 1) + " 题，共 " + n + ' 题</p><div class="cells">' + cells + "</div>" +
      '<p class="ask" id="ask">' + (isI ? "先不管会不会、赚不赚钱，这事你想干吗？" : "哪边更像你？") + "</p>" +
      (isI ? "<h1>" + q[1] + "</h1>" : '<div class="versus"><p>' + q[2] + "</p><p>" + q[3] + "</p></div>") +
      '<div class="marks' + (isI ? "" : " four") + '" role="group" aria-labelledby="ask">' + opts.map(function (o) { return '<button data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '"><i></i>' + o[1] + "</button>"; }).join("") + "</div>" +
      '<div class="row"><button class="btn" id="back">' + (S.i ? "上一题" : "回首页") + "</button></div></div>";
    on(".marks button", function (b) { answer(+b.dataset.v); });
    on(".cells button", function (b) { S.i = +b.dataset.i; save(); render(); });
    on("#back", function () { if (S.i) { S.i--; save(); render(); } else go("home"); });
  }
  document.addEventListener("keydown", function (e) {
    if (S.view !== "quiz" || shared || e.ctrlKey || e.metaKey || e.altKey) return;
    var b = app.querySelectorAll(".marks button")[+e.key - 1]; if (/^[1-5]$/.test(e.key) && b) b.click();
  });

  function fields() {
    app.innerHTML = '<div class="slip"><h1 style="min-height:0;margin-top:24px">最后一步：哪些领域，让你天天看也不烦？</h1><p style="margin-top:12px">选 1 到 3 个。</p><div class="picks">' +
      FIELDS.map(function (f) { return '<button data-f="' + f[0] + '" aria-pressed="' + (S.fields.indexOf(f[0]) >= 0) + '">' + f[1] + "</button>"; }).join("") +
      '</div><div class="row"><button class="btn main" id="done">出票</button><button class="btn" id="back">返回改答案</button></div></div>';
    var done = $("#done"); done.disabled = !S.fields.length;
    on(".picks button", function (b) {
      var k = S.fields.indexOf(b.dataset.f);
      if (k >= 0) S.fields.splice(k, 1); else if (S.fields.length < 3) S.fields.push(b.dataset.f); else return toast("最多选 3 个，先取消一个");
      b.setAttribute("aria-pressed", String(k < 0)); done.disabled = !S.fields.length; save();
    });
    on("#done", function () { S.open = []; S.job = null; S.have = []; go("result"); });
    on("#back", function () { S.i = total() - 1; go("quiz"); });
  }

  function outcome() {
    if (shared) return shared;
    return { scores: E.interest(S.a), type: S.known || E.style(S.st), fields: S.fields };
  }
  function link(o) { var base = CONFIG.siteUrl || (location.protocol === "file:" ? "" : location.origin + location.pathname); return base ? base + "#r=" + E.encode(o.scores, o.type, o.fields) : ""; }

  function result() {
    var o = outcome(), list = E.match(o.scores, o.fields), top = list.slice(0, 3), code = E.top3(o.scores);
    app.innerHTML = '<div class="top"><h1>' + (shared ? "朋友刮出的票" : "出票了，动手刮吧") + '</h1><div class="row">' +
      (shared ? '<button class="btn main" id="mine">我也刮一张</button>' : '<button class="btn" id="all">一键刮开</button><button class="btn" id="again">重新答题</button>') + "</div></div>" +
      (E.isFlat(o.scores) ? '<p class="note">你对六类事情的兴趣差不多，所以结果主要按你选的领域排。想要更准，可以回去把答案拉开一点。</p>' : "") +
      '<div class="ticket">' + rosette() + '<p class="ticket-name">职业刮刮乐</p><div class="prizes">' +
      top.map(function (m, i) { var j = m.job; return '<div class="zone" data-z="' + i + '"><div class="in" inert><strong>' + PRIZE[i] + "，" + E.fitWord(m.r) + "</strong><h2>" + j.zh + "</h2><p>" + j.en + "</p><small>业内常叫 " + j.abbr + "，O*NET-SOC " + j.code + (j.note ? "。" + j.note : "") + '</small>' + (i ? "" : '<div class="why"><b>为什么是它</b><p>' + j.r.split("").map(function (k) { return RIASEC[k].line; }).join("；") + '。</p><b>平时干什么</b><p>' + j.duties.join("；") + "。</p></div>") + '<button class="btn" data-job="' + j.id + '">看它的 JD</button></div></div>'; }).join("") +
      '</div><div class="mine"><div><h3>你的兴趣代码：' + code + "</h3>" +
      E.KEYS.map(function (k) { return '<div class="bar"><span>' + RIASEC[k].zh + " " + k + '</span><span><i style="width:' + o.scores[k] * 5 + '%"></i></span><b>' + o.scores[k] + "</b></div>"; }).join("") +
      "</div><div><h3>你的性格倾向：" + o.type + "</h3><p>" + RIASEC[code[0]].line + "。适合" + STYLE_TEXT[o.type[0]].fit + "，也适合" + STYLE_TEXT[o.type[3]].fit + "。</p></div></div></div>" +
      '<div class="row" style="margin-top:24px"><button class="btn main" id="img">保存票面图片</button><button class="btn" id="lnk">复制结果链接</button><a class="btn" id="tw" target="_blank" rel="noopener">发到推特</a></div>' +
      '<section id="claim"></section>' + me() + sources();

    var finish = [], left = top.length;
    function opened(i) {
      $('[data-z="' + i + '"] .in').inert = false; left--;
      if (S.open.indexOf(i) < 0) { S.open.push(i); save(); }
      if (!left) claim(list, o);
    }
    all("[data-z]", function (z) {
      var i = +z.dataset.z;
      if (shared || S.open.indexOf(i) >= 0) opened(i); else finish.push(coat(z, "刮开" + PRIZE[i], function () { opened(i); }));
    });
    on("#all", function () { finish.forEach(function (f) { f(); }); });
    on("#again", function () { if (confirm("重新答题会清掉这次的结果，确定吗？")) { S = blank(); go("home"); } });
    on("#mine", function () { history.replaceState(null, "", location.pathname); location.reload(); });
    on("[data-job]", function (b) { choose(+b.dataset.job, list, o); });
    var t = "我在职业刮刮乐刮出了头奖：" + top[0].job.zh + "（" + code + "，" + o.type + "）。你适合干哪行？ @" + CONFIG.twitter;
    $("#tw").href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(t) + (link(o) ? "&url=" + encodeURIComponent(link(o)) : "");
    on("#lnk", function () { var l = link(o); if (l) copy(l, "链接已复制，里面不含年龄和薪资"); else toast("本地打开时没有网址，发布上线后就能复制"); });
    on("#img", function () { picture(top, code, o.type); });
  }
  function choose(id, list, o) {
    if (S.job !== id) { S.job = id; S.have = []; }
    save(); claim(list, o); $("#claim").scrollIntoView();
  }

  function claim(list, o) {
    var box = $("#claim");
    if (S.job === null) S.job = list[0].job.id;
    var job = JOBS.filter(function (j) { return j.id === S.job; })[0], p = S.p, jobs = {};
    box.innerHTML = '<h2>兑奖：你的 JD</h2><p>选好你的情况，下面的 JD 和建议会跟着变。</p><div class="form">' +
      '<label>职业<select id="fj">' + list.map(function (m) { return '<option value="' + m.job.id + '"' + (m.job.id === S.job ? " selected" : "") + ">" + m.job.zh + "（" + E.fitWord(m.r) + "）</option>"; }).join("") + "</select></label>" +
      '<label>找什么工作<select id="ft">' + options(E.TYPES, p.type) + "</select></label>" +
      '<label>目前阶段<select id="fs">' + options(E.STAGES, p.stage) + "</select></label>" +
      '<label>年龄<select id="fa">' + options(E.AGES, p.age) + "</select></label>" +
      '<label class="pay">期望年薪<output id="fo"></output><input type="range" id="fp" min="5" max="100" step="1" value="' + p.salary + '"></label></div><div id="out"></div>';
    function draw() {
      var d = E.jd(job, p), a = E.advice(job, p, o.type, S.have), ul = function (x) { return "<ul><li>" + x.join("</li><li>") + "</li></ul>"; };
      $("#fo").textContent = p.salary + " 万" + (p.salary >= 100 ? "以上" : "");
      $("#out").innerHTML = '<article class="jd"><header><h3>' + d.title + "</h3><p>" + job.en + "，O*NET-SOC " + job.code + "</p><p>" + d.type + "，" + d.pay + "</p></header><h4>工作内容</h4>" + (d.lead ? "<p>" + d.lead + "</p>" : "") + ul(d.duties) + "<h4>任职要求</h4>" + ul(d.need) +
        '<h4>需要的技能（已经会的点一下）</h4><div class="skills">' + job.skills.map(function (s, i) { return '<button data-s="' + i + '" aria-pressed="' + (S.have.indexOf(s) >= 0) + '">' + s + "</button>"; }).join("") +
        '</div><div class="row"><button class="btn main" id="cj">复制 JD</button><button class="btn" id="ca">复制给 AI 继续问</button></div></article>' +
        '<div class="advice"><div><h3>' + (a.gap.length ? "还差 " + a.gap.length + " 项技能，30 天这样补" : "技能齐了，30 天这样投") + '</h3><dl class="plan">' + a.plan.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>"; }).join("") + '</dl></div><div class="tips"><h3>给你的建议</h3>' + ul(a.tips) + "</div>" +
        '<div><h3>面试自我介绍底稿</h3><p class="say">' + a.say + '</p><button class="btn" id="cs">复制底稿</button></div><div class="tips"><h3>面试时留意这样的环境</h3>' + ul(a.fit) + "</div></div>";
      on("[data-s]", function (b) { var s = job.skills[+b.dataset.s], k = S.have.indexOf(s); if (k < 0) S.have.push(s); else S.have.splice(k, 1); save(); draw(); $('[data-s="' + b.dataset.s + '"]').focus({ preventScroll: true }); });
      on("#cj", function () { copy(E.jdText(job, d), "JD 已复制"); });
      on("#cs", function () { copy(a.say, "底稿已复制"); });
      on("#ca", function () {
        copy("请当我的求职教练。下面是我的目标 JD 和情况，请先问我三个最关键的问题，再帮我改简历并模拟面试。不要编造我没有的经历。\n\n" + E.jdText(job, d) +
          "\n\n我的情况：" + E.STAGES[p.stage] + "，" + E.AGES[p.age] + "，兴趣代码 " + E.top3(o.scores) + "，性格倾向 " + o.type + "。\n已会：" + (S.have.join("、") || "暂无") + "\n待补：" + (a.gap.join("、") || "暂无"), "已复制，粘贴到你常用的 AI 里");
      });
    }
    $("#fj").onchange = function () { S.job = +this.value; S.have = []; job = JOBS.filter(function (j) { return j.id === S.job; })[0]; save(); draw(); };
    $("#ft").onchange = function () { p.type = this.value; save(); draw(); };
    $("#fs").onchange = function () { p.stage = this.value; save(); draw(); };
    $("#fa").onchange = function () { p.age = +this.value; save(); draw(); };
    $("#fp").oninput = function () { p.salary = +this.value; save(); draw(); };
    draw();
  }

  function me() {
    var c = CONFIG, g = Object.assign({}, c.community), ext = ' target="_blank" rel="noopener"';
    if (g.until && Date.now() > new Date(g.until + "T23:59:59+08:00").getTime()) g.qr = "";
    return '<section class="me"><h2>做这张票的人：' + c.name + "</h2><p>" + c.intro + "</p><ul>" +
      c.projects.map(function (p) { return '<li><a href="' + p.url + '"' + ext + "><b>" + p.name + "</b></a>：" + p.what + "</li>"; }).join("") + "</ul>" +
      '<p style="margin-bottom:20px">' + (g.url || g.qr ? "进微信群“" + g.name + "”，聊工作、聊 AI、纯吹水都行。满 18 岁再进。" + (g.qr ? "微信扫码，手机上可以长按识别。" : "") : "想进微信群“" + g.name + "”？推特私信我“刮刮乐”，我拉你。聊工作、聊 AI、纯吹水都行。满 18 岁再进。") + "</p>" +
      (g.qr ? '<img src="' + g.qr + '" alt="' + g.name + '二维码">' : "") + '<div class="row">' + (g.url ? '<a class="btn main" href="' + g.url + '"' + ext + ">进群</a>" : "") +
      '<a class="btn' + (g.url ? "" : " main") + '" href="https://x.com/' + c.twitter + '"' + ext + ">推特 @" + c.twitter + '</a><a class="btn" href="' + c.github + '"' + ext + ">GitHub</a>" + (c.blog ? '<a class="btn" href="' + c.blog + '"' + ext + ">个人主页</a>" : "") + "</div></section>";
  }
  function sources() {
    return '<section class="src"><h2>题目不正经，依据是正经的</h2><p>哪些来自权威资料，哪些是我自己的判断，这里分开写。</p><ul>' +
      '<li><b>理论：</b>心理学家约翰·霍兰德（John Holland）的职业兴趣理论，把兴趣分成 R、I、A、S、E、C 六型。</li>' +
      '<li><b>职业标准：</b>职业代码、英文名和每个职业的兴趣代码，来自美国劳工部支持的 <a href="https://www.onetonline.org/explore/interests/" target="_blank" rel="noopener">O*NET 职业数据库</a>。</li>' +
      "<li><b>我编的：</b>题目、中文职业名、JD、技能和建议。题目不是官方量表，也没有做过信效度检验。</li>" +
      "<li><b>怎么匹配：</b>把你的六型分数和每个职业的兴趣代码做相关性比较，越像排得越前。你选的领域会加分，前三名里同一领域最多两个。几个职业完全并列时，由你的答卷分数决定先后。</li>" +
      "<li><b>16 型怎么用：</b>只影响自我介绍和工作环境建议，不影响职业排名。它不适合用来判断一个人能不能胜任工作。本测评不是官方 MBTI® 测试。</li>" +
      "<li><b>薪资：</b>数字是你自己填的期望，不是市场行情。请拿真实招聘核对。</li></ul>" +
      '<p>This page includes information from the O*NET 31.1 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> license. O*NET® is a trademark of USDOL/ETA. ' + CONFIG.name + " has modified all or some of this information. USDOL/ETA has not approved, endorsed, or tested these modifications.</p></section>";
  }

  // 票面图片
  function picture(top, code, type) {
    var c = document.createElement("canvas"), g = c.getContext("2d"), f = getComputedStyle(document.body).fontFamily;
    c.width = 1080; c.height = 1440;
    function text(t, x, y, size, w) { g.font = (w || 900) + " " + size + "px " + f; while (g.measureText(t).width > 1080 - x - 110 && size > 18) { size -= 2; g.font = (w || 900) + " " + size + "px " + f; } g.fillText(t, x, y); }
    g.fillStyle = "#f6b8c6"; g.fillRect(0, 0, 1080, 1440);
    g.fillStyle = "#fff"; g.fillRect(60, 60, 960, 1320);
    g.fillStyle = "#f6b8c6"; for (var y = 90; y < 1380; y += 50) { g.beginPath(); g.arc(60, y, 14, 0, 7); g.arc(1020, y, 14, 0, 7); g.fill(); }
    g.fillStyle = "#0b3f33"; text("职业刮刮乐", 120, 190, 72); text("我刮出来的职业", 120, 260, 34, 400);
    [[300, 390], [710, 210], [940, 210]].forEach(function (b, i) {
      var j = top[i].job; g.fillStyle = "#ffd23f"; g.fillRect(120, b[0], 840, b[1]); g.fillStyle = "#0b3f33";
      text(PRIZE[i], 160, b[0] + 64, 32); text(j.zh, 160, b[0] + (i ? 128 : 200), i ? 54 : 108); text(j.en, 160, b[0] + (i ? 176 : 280), i ? 26 : 34, 400);
    });
    text("兴趣代码 " + code + "，性格倾向 " + type, 120, 1224, 38); text("推特 @" + CONFIG.twitter, 120, 1284, 32, 400);
    if (CONFIG.siteUrl) text(CONFIG.siteUrl.replace(/^https?:\/\//, ""), 120, 1332, 28, 400);
    var a = document.createElement("a"); a.download = "job-scratch.png"; a.href = c.toDataURL("image/png"); a.click(); toast("票面图片已保存");
  }

  function render() {
    if (shared) return result();
    var ok = S.a.length === NI && (S.known || S.st.length === NS);
    if ((S.view === "result" || S.view === "fields") && !ok) S.view = "home";
    ({ home: home, quiz: quiz, fields: fields, result: result }[S.view] || home)();
  }
  function hash() { shared = E.decode((location.hash.match(/^#r=(.+)$/) || [])[1]); if (shared) { S.job = null; S.have = []; } render(); }
  addEventListener("hashchange", hash); hash();
})();
