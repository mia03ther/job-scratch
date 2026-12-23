# 职业刮刮乐

答一套不太正经的题，刮开你的职业方向，再生成一份能拿去对照招聘的 JD。

在线玩：https://mia03ther.github.io/job-scratch/

A scratch-card career quiz in Chinese, built on Holland's RIASEC model and O*NET occupation codes.

## 能做什么

- 30 道兴趣题加 12 道性格倾向题，测过 MBTI 的可以跳过后 12 道
- 从 O*NET-SOC 标准职业里匹配前三名，亲手刮开
- 按实习／全职／兼职／自由职业、阶段、年龄和期望年薪生成 JD
- 点选已经会的技能，得到 30 天计划、谈薪提醒和面试自我介绍底稿
- 保存票面图片，或复制结果链接（不含年龄和薪资）

纯静态网页，没有后端，也不收集数据。答案只存在使用者自己的浏览器里。

## 本地运行

双击 `index.html` 就能打开。测试：

```
node --test
```

## 改成你自己的

- `config.js`：名字、推特、GitHub、项目、社群链接或二维码
- `data.js`：题目和职业库
- `engine.js`：匹配算法和 JD 生成
- `art.js`：花纹、图标、六边形和刮层

## 依据和局限

- 理论来自 John Holland 的职业兴趣六型（RIASEC）。
- 职业代码、英文名和兴趣代码来自 O*NET。中文名、题目、JD、技能和建议是本项目编写的。
- 题目没有做过信效度检验，结果适合用来找方向，不适合用来筛人。
- 16 型倾向只影响文字建议，不影响职业排名。本项目与 MBTI® 官方无关。

This project includes information from the O*NET 31.1 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license. O*NET® is a trademark of USDOL/ETA. MIA_Ether has modified all or some of this information. USDOL/ETA has not approved, endorsed, or tested these modifications.

标题字体裁剪自 [得意黑 Smiley Sans](https://github.com/atelier-anchor/smiley-sans)，使用 [SIL OFL 1.1](fonts/OFL.txt)。改了题目或职业名后，用 `python tools/font.py <SmileySans-Oblique.ttf>` 重新裁剪。

代码使用 [MIT 许可证](LICENSE)。
