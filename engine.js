// 纯计算，不碰页面，方便测试。
(function (root) {
  var D = typeof module !== "undefined" ? require("./data.js") : root;
  var KEYS = ["R", "I", "A", "S", "E", "C"];
  var STAGES = { student: "在校学生", fresh: "应届毕业生", junior: "工作 1–3 年", mid: "工作 3–5 年", senior: "工作 5 年以上", switcher: "正在转行" };
  var TYPES = { intern: "实习", full: "全职", part: "兼职", free: "自由职业" };
  var AGES = ["18–22 岁", "23–26 岁", "27–30 岁", "31–35 岁", "36 岁以上"];

  // answers: 30 个 0–4 → 每型 0–20 分
  function interest(answers) {
    var s = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    D.INTEREST_Q.forEach(function (q, i) { s[q[0]] += answers[i]; });
    return s;
  }
  // answers: 12 个 -2 -1 1 2（负数靠左）→ 四个字母
  function style(answers) {
    var sum = {}, first = {};
    D.STYLE_Q.forEach(function (q, i) {
      if (first[q[0]] === undefined) first[q[0]] = answers[i];
      sum[q[0]] = (sum[q[0]] || 0) + answers[i];
    });
    return ["EI", "SN", "TF", "JP"].map(function (d) { return (sum[d] || first[d]) < 0 ? d[0] : d[1]; }).join("");
  }
  function top3(s) {
    return KEYS.slice().sort(function (a, b) { return s[b] - s[a] || KEYS.indexOf(a) - KEYS.indexOf(b); }).slice(0, 3).join("");
  }
  // 兴趣代码越靠前权重越高，没写到的型记 1
  function jobVector(code) {
    return KEYS.map(function (k) { var i = code.indexOf(k); return i < 0 ? 1 : [7, 5, 3.5][i]; });
  }
  function corr(a, b) {
    var n = a.length, ma = 0, mb = 0, i, x = 0, y = 0, z = 0;
    for (i = 0; i < n; i++) { ma += a[i] / n; mb += b[i] / n; }
    for (i = 0; i < n; i++) { var p = a[i] - ma, q = b[i] - mb; x += p * q; y += p * p; z += q * q; }
    return y && z ? x / Math.sqrt(y * z) : 0;
  }
  function isFlat(s) {
    var v = KEYS.map(function (k) { return s[k]; });
    return Math.max.apply(null, v) - Math.min.apply(null, v) <= 2;
  }
  // 相关系数排序；选中的领域加 0.25；前三名里同一领域最多两个
  function match(s, fields) {
    var u = KEYS.map(function (k) { return s[k]; });
    // 同领域、同兴趣代码的职业分数必然相同，用答卷分数决定从哪一个开始排，同一份答卷结果固定
    var n = D.JOBS.length, turn = u.reduce(function (h, v) { return (h * 31 + v) % 9973; }, 7) % n;
    var all = D.JOBS.map(function (j) {
      var r = corr(u, jobVector(j.r));
      return { job: j, r: r, rank: r + (fields.indexOf(j.f) >= 0 ? 0.25 : 0) };
    }).sort(function (a, b) { return b.rank - a.rank || (a.job.id + turn) % n - (b.job.id + turn) % n; });
    var top = [], count = {};
    all.forEach(function (m) {
      if (top.length < 3 && (count[m.job.f] || 0) < 2) { top.push(m); count[m.job.f] = (count[m.job.f] || 0) + 1; }
    });
    return top.concat(all.filter(function (m) { return top.indexOf(m) < 0; }));
  }
  function fitWord(r) { return r >= 0.8 ? "很吻合" : r >= 0.5 ? "比较吻合" : "可以了解"; }

  function money(n) { return Math.round(n).toLocaleString("en-US"); }
  function pay(p) {
    var y = p.salary * 10000, top = p.salary >= 100 ? "以上" : "";
    if (p.type === "intern") return "约 " + money(y / 12 / 21.75) + " 元／天" + top + "（由年薪 " + p.salary + " 万折算）";
    if (p.type === "part" || p.type === "free") return "约 " + money(y / 12 / 21.75 / 8) + " 元／小时" + top + "（由年薪 " + p.salary + " 万折算）";
    return "年薪 " + p.salary + " 万" + top + "，约 " + money(y / 12) + " 元／月（12 薪）";
  }
  var LEVEL = {
    student: ["在校可投，能保证稳定的到岗时间", "有课程项目、社团或自学作品"],
    fresh: ["应届毕业，专业不限或相关专业优先", "有一段实习或一个完整作品"],
    junior: ["1–3 年相关经验", "能独立完成分内任务，并说清结果"],
    mid: ["3–5 年相关经验", "独立负责过完整项目，能带一到两位新人"],
    senior: ["5 年以上相关经验", "带过团队或复杂项目，能为结果负责"],
    switcher: ["接受跨行业背景", "有能证明新技能的作品，原行业经验是加分项"]
  };
  var LEAD = "在带教同事的指导下完成：";

  function jd(job, p) {
    var lead = p.type === "intern" || ["student", "fresh", "switcher"].indexOf(p.stage) >= 0 ? LEAD : "";
    var title = (p.type === "intern" ? "" : p.stage === "senior" ? "资深" : p.stage === "mid" ? "高级" : "") + job.zh + (p.type === "intern" ? "实习生" : "");
    var duties = job.duties.slice();
    if ((p.stage === "mid" || p.stage === "senior") && p.type !== "intern") duties.push("指导新同事，沉淀可以复用的方法");
    var need = LEVEL[p.stage].slice();
    if (job.gate) need.unshift(job.gate);
    return { title: title, type: TYPES[p.type], pay: pay(p), lead: lead, duties: duties, need: need, skills: job.skills };
  }

  function advice(job, p, type, have) {
    var gap = job.skills.filter(function (s) { return have.indexOf(s) < 0; });
    var T = D.STYLE_TEXT, L = type.split("");
    var plan = [
      ["第 1 周", "搜 10 份真实的“" + job.zh + "”招聘，圈出反复出现的要求，和这份 JD 对一遍。"],
      ["第 2 周", gap.length ? "先补“" + gap.slice(0, 2).join("”和“") + "”，每天一小时，边学边做笔记。" : "五项技能你都会了，给每一项找一个能拿出来的证据。"],
      ["第 3 周", "动手做作品：" + job.proof + "。"],
      ["第 4 周", "把作品写进简历，投 10 个岗位，再约一位从业者聊 20 分钟。"]
    ];
    var tips = [];
    if (job.gate) tips.push("先确认门槛：" + job.gate + "。以当地最新要求为准。");
    if (p.type === "intern") tips.push("实习一般按天谈钱。先看带教和能不能留下作品，再看日薪。");
    if (p.type === "full") tips.push("谈薪时问清发几个月、奖金怎么算。年薪 " + p.salary + " 万，按 13 薪是每月约 " + money(p.salary * 10000 / 13) + " 元，按 15 薪是约 " + money(p.salary * 10000 / 15) + " 元。");
    if (p.type === "part") tips.push("兼职先写清每周时长、交付内容和结算日，再开始干活。");
    if (p.type === "free") tips.push("自由职业没有带薪假和公司社保，报价要高于同等全职的时薪。先收一部分定金。");
    if ((p.stage === "student" || p.stage === "fresh") && p.salary >= 40) tips.push("起步就期望 " + p.salary + " 万，竞争会很激烈。拿三份真实招聘核对，再准备一个保底数字。");
    if (p.stage === "switcher") tips.push("别从零讲起。挑一段旧经历，说明它怎么帮你做好“" + job.zh + "”。");
    if (p.stage === "senior" || p.stage === "mid") tips.push("简历少写做过什么，多写结果：规模、周期、你负责的部分、前后变化。");
    tips.push(["这个年纪试错成本低，优先选能快速学到东西的岗位。", "尽量让头两份工作指向同一个方向，简历会好讲很多。", "想清楚接下来要深耕专业还是带人，两条路的准备不同。", "把行业经验和稳定交付摆到最前面，这是比新人强的地方。", "多走熟人推荐，把过往资源和判断力讲具体。"][p.age]);
    return {
      gap: gap, plan: plan, tips: tips,
      fit: L.map(function (c) { return T[c].fit; }),
      say: "您好，我想应聘" + job.zh + "。" + L.map(function (c) { return T[c].say; }).slice(1).join("；") + "。最近我做了一件相关的事：[换成你的作品和结果]。"
    };
  }

  function jdText(job, d) {
    function list(a) { return a.map(function (x) { return "- " + x; }).join("\n"); }
    return d.title + "\n" + job.en + "（O*NET-SOC " + job.code + "）\n\n类型：" + d.type + "\n期望薪酬：" + d.pay +
      "\n\n工作内容\n" + (d.lead ? d.lead + "\n" : "") + list(d.duties) + "\n\n任职要求\n" + list(d.need) + "\n\n需要的技能\n" + list(d.skills);
  }

  // 分享链接只带分数、类型和领域，不带年龄和薪资
  function encode(s, type, fields) {
    return KEYS.map(function (k) { return s[k].toString(36); }).join("") + "-" + type + "-" +
      fields.map(function (f) { return D.FIELDS.findIndex(function (x) { return x[0] === f; }).toString(36); }).join("");
  }
  function decode(t) {
    var m = /^([0-9a-k]{6})-([EI][SN][TF][JP])-([0-9a]{0,3})$/.exec(t || "");
    if (!m) return null;
    var s = {}; KEYS.forEach(function (k, i) { s[k] = parseInt(m[1][i], 36); });
    return { scores: s, type: m[2], fields: m[3].split("").map(function (c) { return D.FIELDS[parseInt(c, 36)][0]; }) };
  }
  var api = { KEYS, STAGES, TYPES, AGES, interest, style, top3, match, fitWord, isFlat, jd, advice, jdText, encode, decode };
  root.Engine = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
