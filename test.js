const assert = require("node:assert/strict"), { test } = require("node:test");
const D = require("./data.js"), E = require("./engine.js");
const zero = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
test("题目每型 5 题、每维度 3 题", () => {
  for (const k of E.KEYS) assert.equal(D.INTEREST_Q.filter(q => q[0] === k).length, 5);
  for (const d of ["EI", "SN", "TF", "JP"]) assert.equal(D.STYLE_Q.filter(q => q[0] === d).length, 3);
});
test("职业数据完整", () => {
  const f = D.FIELDS.map(x => x[0]);
  for (const j of D.JOBS) {
    assert.match(j.code, /^\d\d-\d{4}\.\d\d$/, j.zh); assert.match(j.r, /^[RIASEC]{1,3}$/, j.zh);
    assert.ok(f.includes(j.f), j.zh); assert.equal(j.skills.length, 5, j.zh); assert.equal(j.duties.length, 3, j.zh); assert.ok(j.proof, j.zh);
  }
  assert.equal(new Set(D.JOBS.map(j => j.zh)).size, D.JOBS.length);
});
test("典型画像得到合理的方向", () => {
  assert.equal(E.match({ ...zero, R: 20, I: 13, C: 9 }, [])[0].job.f, "eng");
  assert.ok(E.match({ ...zero, S: 20, I: 12 }, ["care"])[0].job.f === "care");
  assert.equal(E.match({ ...zero, E: 20, C: 14 }, ["product"])[0].job.zh, "项目经理");
});
test("全选同一个答案不会崩，并能识别", () => {
  const s = E.interest(Array(30).fill(2)); assert.ok(E.isFlat(s)); assert.ok(E.match(s, []).every(m => !Number.isNaN(m.r)));
});
test("性格四字母，平局看第一题", () => {
  assert.equal(E.style(Array(12).fill(-1)), "ESTJ"); assert.equal(E.style(Array(12).fill(2)), "INFP");
  assert.equal(E.style([-2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1])[0], "E");
});
test("所有职业和选项组合都能生成 JD 与建议", () => {
  for (const j of D.JOBS) for (const stage in E.STAGES) for (const type in E.TYPES) for (let age = 0; age < 5; age++) {
    const p = { stage, type, age, salary: 40 };
    const t = E.jdText(j, E.jd(j, p)) + JSON.stringify(E.advice(j, p, "INTJ", []));
    assert.ok(!/undefined|NaN|null/.test(t), j.zh + stage + type);
  }
});
test("分享链接可还原，坏链接被拒绝", () => {
  const s = { R: 0, I: 20, A: 5, S: 11, E: 9, C: 3 };
  assert.deepEqual(E.decode(E.encode(s, "ENFP", ["tech", "craft"])), { scores: s, type: "ENFP", fields: ["tech", "craft"] });
  for (const x of ["", "<script>", "zzzzzz-INTJ-0", "123456-ABCD-0"]) assert.equal(E.decode(x), null);
});
test("随机作答时，每个职业都有机会进前三", () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, seen = new Set();
  for (let i = 0; i < 20000; i++) {
    const s = {}; E.KEYS.forEach(k => s[k] = Math.floor(rnd() * 21));
    E.match(s, [D.FIELDS[Math.floor(rnd() * 11)][0]]).slice(0, 3).forEach(m => seen.add(m.job.zh));
  }
  assert.deepEqual(D.JOBS.filter(j => !seen.has(j.zh)).map(j => j.zh), []);
});
