# G16642 交付索引

《蜂巢拾色》为一套离线休闲游戏工程。可直接下载本仓库中的 [G16642.zip](G16642.zip)，解压后用 Chrome 或 Edge 打开 G16642/index.html。也可以克隆仓库，打开根目录的 index.html。无需联网、安装引擎或启动本地服务。

| 核对项 | 入口 |
| --- | --- |
| 可供量、结构、格式与操作 | [README.md](README.md) |
| 源码与可编辑图形、音效 | [src](src)、[assets](assets)、[入口](index.html) |
| 初稿与定稿 | [design](design) |
| 版本沿革 | [VERSIONS.md](VERSIONS.md)、[完整游戏开发历史](history/game.bundle) |
| 来源与训练、评测、改写许可 | [RIGHTS.md](RIGHTS.md) |
| 浏览器实测 | [场景入口](tests/scenes.html)、[离线图册](evidence/index.html)、[自测说明](evidence/REVIEW.md) |
| 逐帧采样 | [源工程报告](evidence/source/report.json)、[还原报告](evidence/restored/report.json) |

游戏开发版为 v1.0.0，提交 8174978887d439ed414db611f361f1d2e2d4e425。交付提交在此基础上补入 ZIP、版本历史、证据、清单和核对程序。两者的游戏源文件完全相同。仓库提供的 ZIP 内含 63 个文件，其中 62 个文件的摘要列在 SHA256SUMS.txt 中，另一个是清单本身。

## 在交付提交上复验

在仓库根目录运行，需 Git、Node.js、Chrome、Edge 和可被 Node.js 加载的 Playwright。测试使用浏览器的离线模式。依赖准备见 README.md。以下命令将新测试结果写到仓库外。

```sh
node tests/rules.cjs
node tests/browser.cjs ../G16642-run
node verify-release.cjs ../G16642-run
```

核对程序会确认交付文件均已纳入 Git，校验压缩包和清单，将本次报告的两组场景逐步与两份存档报告比较。可单独执行 node verify-release.cjs 复核已有材料。

## 从游戏开发版还原

开发版的两份历史报告严格绑定游戏提交号。需要按提交号和状态同时复验时，请从仓库根目录运行以下命令，使用两个尚不存在的输出目录。

```sh
git clone history/game.bundle ../G16642-replay
node ../G16642-replay/tests/browser.cjs ../G16642-recheck evidence/source/report.json
```

还原目录需要能加载 Playwright。测试依赖可在共同的上级目录安装，或分别安装到对应测试目录所属的工程。
