"""裁剪标题字体：只留网站用到的字。改了题目或职业名后重新运行。

用法：python tools/font.py SmileySans-Oblique.ttf
字体来自 https://github.com/atelier-anchor/smiley-sans （SIL OFL 1.1）。
许可证保留了原字体名，所以裁剪版改名为 Job Scratch Title。
"""
import sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent.parent
chars = {chr(c) for c in range(32, 127)}
for name in ("index.html", "app.js", "art.js", "data.js", "engine.js", "config.js"):
    chars |= {c for c in (root / name).read_text("utf-8") if c.isprintable()}
font = TTFont(sys.argv[1])
missing = sorted(c for c in chars if ord(c) not in font.getBestCmap())
opt = subset.Options()
opt.layout_features = ["kern", "liga", "palt", "calt"]
opt.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
opt.hinting = False
s = subset.Subsetter(opt)
s.populate(text="".join(chars))
s.subset(font)
for r in font["name"].names:
    if r.nameID in (1, 4): r.string = "Job Scratch Title"
    if r.nameID == 3: r.string = "JobScratchTitle-Subset"
    if r.nameID == 6: r.string = "JobScratchTitle"
if "CFF " in font: raise SystemExit("请用 .ttf 版本")
font.flavor = "woff"
out = root / "fonts" / "title.woff"
font.save(out)
print(len(chars), "字，", out.stat().st_size // 1024, "KB，缺字：", "".join(missing) or "无")
