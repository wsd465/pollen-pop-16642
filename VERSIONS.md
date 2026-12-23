# G16642 · 版本清单

定版 **v1.0.0** 对应 `8174978887d439ed414db611f361f1d2e2d4e425`。main 分支含以下顺序开发记录。提交号可在克隆后用 git show 核对。验收附件随 ZIP 放在源码之外的独立目录。

| 提交 | 涉及文件 | 修改原因 |
| --- | --- | --- |
| 0d34f91 | .gitignore、design/01-玩法草案.md | 先确定旋转方向、边界、玩法草图和验收标准 |
| e97f14e | src/rules.js、tests/rules.cjs | 将状态推进与绘制分开，保证可重复测试 |
| b099954 | assets/art.js、assets/chimes.js、assets/meadow.js | 离线绘制花田、蜂巢、花粉、蜜蜂，并合成音效 |
| 20638c7 | index.html、src/game.js、src/style.css | 首次接通开始、旋转、落下、得分、暂停及重玩 |
| f7a3b5a | src/game.js、src/style.css | 解决窄屏间距、提示可读性和占格反馈，加入滑动 |
| 515cb85 | src/game.js、src/rules.js、tests/rules.cjs、tests/browser.cjs | 补足 B 队列，修正触摸漏接，用双浏览器回归 |
| 8174978 | README.md、RIGHTS.md、design/02-规则与美术定稿.md、src/game.js、tests/browser.cjs、tests/gallery.cjs、tests/scenes.html | 补充授权和复验路径，记录输入与截图帧，提供离线查看界面 |

打包时先创建 history/game.bundle，再从该包克隆新目录复测。evidence/ 内保存两套同版本实测证据。SHA256SUMS.txt 记录除自身外所有交付文件的 SHA-256 值。
