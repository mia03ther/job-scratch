// 只改这个文件就能换成你自己的信息。留空的项不会显示。
var CONFIG = {
  name: "MIA_Ether",
  twitter: "MIA03ther",
  github: "https://github.com/mia03ther",
  blog: "https://mia03ther.github.io",
  intro: "AI、Web3、数据，三条线我同时在开工。别人还在写计划，我已经把东西开源了。你刚刮完的这张票，也是我做的。",
  projects: [
    { name: "agent-savepoint", what: "给长任务 AI Agent 用的存档点，崩了能接着跑", url: "https://github.com/mia03ther/agent-savepoint" },
    { name: "dafeiyu-wechat", what: "大肥鱼，能群聊能私聊的微信机器人", url: "https://github.com/mia03ther/dafeiyu-wechat" }
  ],
  // 社群：填 url（邀请链接）或 qr（二维码图片路径，如 "qr.png"）。都空着时，会引导大家去推特私信你进群。
  // until 是二维码最后有效日，过了这天页面会自动藏起二维码。换新码：替换 qr.png，再改 until。
  community: { name: "迈阿醚 TML 后台", url: "", qr: "qr.png", until: "2026-12-30" },
  // 发布后填正式网址，会印在分享图上，例如 "https://mia03ther.github.io/job-scratch/"
  siteUrl: "https://mia03ther.github.io/job-scratch/"
};
if (typeof module !== "undefined") module.exports = CONFIG;
