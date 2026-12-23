# 蜂巢拾色 · Pollen Pop

**G16642 · 1.0.0 · 休闲小品 · 同类可供量 1 套**

解压后直接用 Chrome 或 Edge 打开 [index.html](index.html)，点击「开始游戏」。不需要联网、账号、服务器、构建工具或浏览器插件。请保留子目录。游戏声音在第一次交互后启用。浏览器允许时，最高分保存在本机。

## 怎样玩

让最上方的空格接住下落的花粉。黄色圆心、粉色爱心和青色星芒分别代表三种颜色。右边的「接下来」按从左到右的顺序预告后续三颗。首局直接按空格即可得到 40 分。

| 操作 | 键盘 | 屏幕 |
| --- | --- | --- |
| 转动一格 | ←、→ 或 A、D | 点左右箭头，也可在蜂巢上横向滑动 |
| 立即接住 | 空格或 ↓ | 快速落下 |
| 暂停和继续 | P 或 Esc | 暂停按钮、继续游戏 |
| 从头开始 | 暂停后选择重新开始 | 结束后点再玩一局 |
| 查看规则、开关声音 | Tab 选中后按 Enter | 右上角问号、喇叭 |

沿环相邻至少四颗同色一起消除，每颗 10 分。空格会截断连续段。消除后从消除段起点顺时针紧凑补位，若再次消除则按层数加倍计分，第 2 层每颗 20 分，第 3 层每颗 30 分。每次新落下一颗都重新从第一层开始计分。落到已占格损失 2 秒，旧花粉保留。90 秒有效接球时间用完，或补位后十二格填满，本局结束。消除、落定和暂停期间不走接球倒计时。80、180、320 分各点亮一星。

## 文件与格式

| 位置 | 用途 |
| --- | --- |
| index.html、src/style.css | 入口、按钮、宽屏和窄屏布局 |
| src/rules.js | 60 Hz 规则、种子发球、环形匹配、计分和状态快照 |
| src/game.js | Canvas 2D 绘制、输入、动画、对话框和本地最高分 |
| assets/ | 图形与合成音效的可编辑 JavaScript 源素材 |
| design/ | Markdown 玩法草案、格位图与定稿说明 |
| tests/rules.cjs、tests/browser.cjs | Node.js 规则测试、双浏览器实测与截图 |
| tests/scenes.html | 可直接打开的两个手动验收场景入口 |
| history/game.bundle、VERSIONS.md | 可克隆的 Git 历史、提交号、变动文件和原因 |
| evidence/index.html | 离线验收图册，按操作查看帧号、时刻和结果 |
| evidence/source/、evidence/restored/ | 源目录和独立还原目录的 JPEG 截图及 UTF-8 JSON 报告 |
| evidence/REVIEW.md、evidence/rules.txt | 按版本和场景记录的自测结论与规则测试输出 |
| RIGHTS.md、SHA256SUMS.txt | 来源、授权范围、包内文件校验值 |

所有文本使用 UTF-8。解压后的交付包包含验收附件。Git 历史保存可运行源码、设计与测试程序，版本清单、历史包、实测输出和校验表在定版后单独生成。

## 如何验收

1. 正常打开游戏，在两种浏览器各试一次开始、左右转动、落下、暂停、继续和重玩。
2. 打开 [场景入口](tests/scenes.html)。场景 A 开始后在四秒内按空格。场景 B 先接一颗，暂停并重新开始，再按空格、左键、空格，每步相隔约半秒。分别应得到空盘 40 分和黄粉两格 0 分。
3. 打开 [验收图册](evidence/index.html) 对应场景。图册按固定逻辑帧显示关键画面。JSON 的 inputFrame、inputMs 表示操作发生时刻，frame、timeMs 表示抓拍时刻，ticks 为两者之间的逻辑步数。slots 按物理格号 00 至 11 排列，top 指向当前入口。0 为空，1 黄、2 粉、3 青。score 和 removed 为本局累计值。消除效果开始时规则已结算，动画结束后盘面与快照一致。
4. 在解压根目录执行以下命令，在一个不存在的新目录还原工程。核对还原提交号与 VERSIONS.md，打开还原后的 index.html 即可重玩。

```sh
git clone history/game.bundle ../G16642-replay
git -C ../G16642-replay rev-parse HEAD
git -C ../G16642-replay log --oneline
```

## 可选自动复验

仅运行游戏不需要以下工具。规则测试使用 Node.js，浏览器测试另需本机 Chrome、Edge 和可由 Node.js 加载的 Playwright。实测版本见报告，浏览器测试使用独立临时配置和离线模式。可在还原目录安装测试依赖，准备依赖时可能需要网络。

```sh
node tests/rules.cjs
npm install --no-save --package-lock=false playwright@1.62.1
node tests/browser.cjs ../G16642-local-test
```

第三条命令会在指定目录写出报告和截图。若要比对，还可在末尾追加原始 evidence/source/report.json 的完整路径。测试按真实按键及按钮发出操作，使用 step=1 将逻辑时钟交给测试程序，无需修改格位或得分。普通游戏入口采用实时运行。测试不向外部服务发送数据。
