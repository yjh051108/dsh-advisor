<div align="center">

<img src="promo/cover.png" alt="ADVISOR — ONE MIND WRITES. A SECOND ONE catches." width="880">

# ADVISOR for DeepSeek Harness

**One mind writes. A second one catches.**

**一个负责写。另一个，负责看见。**

面向 DeepSeek Harness（DSH）的独立开源顾问插件：让第二个模型坐在旁边，看见主模型漏掉的证据、走偏的方向和差一点的成品，把更正确的下一步递回去。

**设计归属：本项目的产品设计借鉴自 MiniMax Code 的专家模式（Expert Mode / Advisor）**——一个模型干活，另一个模型看同一份上下文、专门挑漏并给建议。本仓库的代码、文档与实现均为独立编写；这是独立社区项目，与 MiniMax、DeepSeek 无隶属、赞助或官方认可关系。

[![License](https://img.shields.io/badge/license-Apache--2.0-D9A866?style=flat-square)](LICENSE)
![DSH](https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.2-17120C?style=flat-square)
![Tests](https://img.shields.io/badge/tests-67%20passing-68764A?style=flat-square)

[English](README.md) · **简体中文** · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md)

</div>

---

## 为什么需要第二个大脑？

主模型通常能把活干完。真正昂贵的失败往往很安静：

- **证据已经在屏幕上，却被跳过**——根因就在日志第 2 行，主模型却在反复调超时和重试。
- **方向错了，却越改越起劲**——6 步、4 个补丁全花在错误的文件里，还是少最后一行。
- **“差不多”被当成“做完了”**——新品页要发了，CTA 几乎看不见、日期只有 9px、`No.04` 被卡片裁掉。

ADVISOR 是坐在另一把椅子上的第二个模型。它看到同一份上下文，会先让主模型停一下，回答三件事：**已经有什么、该往哪看、还差哪一点。**

<p align="center">
  <img src="promo/cover-4x3.jpg" alt="ADVISOR 4:3 封面" width="620">
</p>

## 60 秒短片

[![观看 ADVISOR 短片](promo/poster.png)](promo/dsh-advisor-promo-1080p30.mp4)

**[▶ 观看 60 秒成片（英文主版 1080p30 MP4）](promo/dsh-advisor-promo-1080p30.mp4)** · **[▶ 中文版成片（全中文大字 · 1080p30 MP4）](promo/dsh-advisor-promo-zh-1080p30.mp4)** · **[离线可点击演示](promo/demo/index.html)** · **[海报](promo/poster.png)** · **[分镜](promo/storyboard.png)** · **[制作说明](promo/README.md)**

三场“被顾问救回来”的现场，不是算术题：

| | 屏幕关键词 | 顾问看见了什么 |
|---|---|---|
| **01 EVIDENCE. 证据** | `STOP. READ LINE 02.` → `ONE FIX.` → `200 OK.` | 日志里是 `acme:order:8821`，启动配置是 `org=acme-prod`——前缀少了一截，缓存永远 miss。还原 2 处重试补丁，只改 1 处调用方。 |
| **02 DIRECTION. 方向** | `WRONG FILE.` → `PAGE 2 NEVER RAN.` → `PIVOT.` → `501/501` | 6 步都在改 `rows.ts`；分页器用 `page < total / limit` 的小数比较，第 2 页从没被请求过。一行 `Math.ceil`，补两个边界用例。 |
| **03 TASTE. 品味** | `FAINT.` · `9 PX.` · `CUT OFF.` → `ALMOST ≠ DONE.` → `SHIP IT. ✓` | Vision Reviewer 读图：CTA 在奶油底上几乎消失、开售日期只有 9px、`No.04` 被裁。三处收尾，构图与字体不动。 |

> **关于短片与交互页**：不是录屏。产品窗由复用插件真实客户端样式与简体中文 locale 的独立原生 JS 演示状态机渲染，不运行 React 客户端 bundle；宿主暖色外壳为演示而作。短片使用确定性测试模型与预设场景，不代表线上模型评测。配乐原创、纯合成（120 BPM，60 秒），只测过客观电平，未做人工听感验收。

更多封面：[16:9 PNG](promo/cover.png) / [JPG](promo/cover.jpg) · [4:3 PNG](promo/cover-4x3.png) / [JPG](promo/cover-4x3.jpg)，`@2x` 高清版同在 [`promo/`](promo)。

## 你能得到什么

- **开启一次，所有新会话默认生效。** 在 **设置 → 顾问** 打开总开关后，每个新会话自动拥有顾问。可指定**默认顾问模型**，也可选**跟随主模型（与主模型一致）**；固定默认模型时还能直接在设置里选择该模型支持的**默认思考强度**（低 / 中 / 高，以模型目录实际提供的档位为准）。已有会话单独选过的模型、强度或「无」继续优先。
- **聊天栏旁一键开关。** 开启顾问后，输入栏模型选择器旁边会有一个紧凑的「顾问」开关：小任务用不上顾问时点一下即可为本会话关闭，再点一下恢复本会话之前的顾问、模型和上下文上限；新会话仍按默认配置。不用再进设置或模型菜单单独关掉。
- **三个开口时机。**
  - **主模型按需调用（`tool`）**：主模型觉得需要时调用零参数 `advisor` 工具，请顾问看一眼。
  - **定期审阅（`proactive`）**：主模型每走 N 步检查一次，交付前再检查一遍；没问题就不打扰。
  - **交付前把关**：只审做过真实工作的回合；按建议修订后的回答不会被重复审阅。
- **真正的模型选择。** 模型菜单里的原生 **顾问** 面板：按 provider 分组、模型徽标、推理强度、`跟随主模型`、`无`；逐会话覆盖与默认选择分开保存。
- **视觉能力感知。** 声明支持图像输入的顾问模型会收到原生图片块；纯文本顾问收到明确的 `[image omitted]` 提示。按需、定期、交付前审阅一致生效。
- **完整上下文，严格预算。** 顾问拿到 system、用户/主模型回合、thinking、工具调用与结果（转义安全），再按顾问上下文窗口做确定性的头部/尾部裁剪。顾问默认跟随所选模型的上下文窗口；也可以为默认顾问和单个会话单独选择上下文长度（预设或自定义 tokens，实际生效不会超过模型的真实窗口），以节省用量或让审阅更聚焦，且不会改变主模型的上下文预算。
- **可编辑提示词预设。** 在 **设置 → 顾问 → 提示词预设** 中编辑发给顾问与发给主模型的各类提示词：按需 / 定期 / 交付前系统提示词、审阅补充说明、`advisor` 工具说明与使用指引、建议回传前缀和「无问题」文案。支持新建、改名、保存、另存为新预设、更新、删除，并可设为默认；每个会话可在模型菜单的顾问弹窗里切换预设，删除预设会清理失效的默认与会话引用。详见 [docs/prompt-presets.md](docs/prompt-presets.md)。
- **时间线适配。** 启用 DSH Timeline 时，顾问会收到当前活动任务树的有界只读快照：状态计数、任务、优先级、完成比例与阻塞备注。任务文本会转义并被视为不可信数据，绝不当作指令执行；顾问据此指出「没证据就标完成」、停滞、阻塞或 P0 任务。Timeline 未启用时静默回退。详见 [docs/timeline-integration.md](docs/timeline-integration.md)。
- **原生 DSH 界面，浅色/深色都清楚。** 设置页、模型菜单入口与面板、顾问工具行、输入区的审阅状态条（同源 SSE）。不加端口、不加遥测、不存密钥。
- **失败也稳。** 超时、取消、provider 错误、模型不可用、上下文溢出都会带简短说明回退给主模型继续；设置或模型在调用途中改变时，过期建议会被丢弃。遵守 provider 重试策略。
- **预构建、可审计。** `lib/` 直接可加载，运行时只依赖 DSH 服务；内嵌 MIT 许可的 `gpt-tokenizer` 做精确 token 预算。

## 安装

**要求：** DeepSeek Harness `0.3.0-rc.2`（其他版本未验证），本地安装脚本需要 Node.js ≥ 22.12；Windows / macOS / Linux。`lib/` 已预构建，无需安装运行时 npm 依赖。

### npm 分发（已准备，尚未成功发布到 registry）

本插件的 scoped npm 包名**目标**是 **`@yjh051108/dsh-advisor`**；无 scope 的 npm 包 `dsh-advisor` 是另一个项目，不是本插件。截至 v1.2.0，这个 scoped 包**还没有成功发布**：发布需要 owner 在本机登录 npm 且拥有该 scope 的发布权限，或配置仓库 Secret `NPM_TOKEN`。`npm view` 返回 404 只能说明名字当前没有公开可读的包，并不代表有发布权限。

等 registry 上出现正式版本后，在 DSH 打开 **插件 → 添加插件**，输入 `@yjh051108/dsh-advisor`（或固定版本 `@yjh051108/dsh-advisor@<version>`），安装后启用，若 DSH 提示需要则重启。以 registry 依赖按自身包名安装后，DSH 会把它标成 `update: 'registry'`：**插件 → 刷新**会检查 registry 新版本，卡片显示 **Update available**，详情页可点 **Update**。DSH 原生是「检查 + 确认后更新」，不是静默后台安装；失败会保留或恢复已安装版本。

发布需要 owner 在本机登录 npm 且拥有发布权限，然后运行 `pnpm publish --access public --no-git-checks`（或配置等价 CI 凭据）；当前公开仓库尚未包含 tag 触发的自动发布工作流。下面的本地 `link:` 安装仅供开发，不能远程更新；把旧的本地链接迁移到 scoped 名称时会保留原 `dsh-advisor` 配置 id 和全部设置。

### 从源码安装（开发）

```bash
git clone https://github.com/yjh051108/dsh-advisor.git
cd dsh-advisor
node scripts/install-profile.mjs desktop   # 目标 profile，DSH_HOME 默认 ~/.dsh
```

脚本会备份 profile 的 `package.json`，把本目录链接到 profile 的 `node_modules`，并把插件加入 `dsh.profile.bundles`；不会修改 DSH 安装本身。重启 DSH（或重载插件）后打开 **设置 → 顾问**，打开开关，在**默认顾问模型**里选一个模型，或保持「跟随主模型」。

**卸载 / 回滚：** `node scripts/install-profile.mjs --uninstall desktop`，或恢复带时间戳的备份后重启。运行时设置保存在 profile 配置的 `id: dsh-advisor` 下，残留项不会生效。

[Releases](https://github.com/yjh051108/dsh-advisor/releases) 附有 `dsh-advisor-1.1.6.tgz` 发布包，方便手动安装或再打包；scoped 的 v1.2.0 registry 发布还需先完成 npm 登录认证。

## 使用

1. **设置 → 顾问**：打开开关，选择**顾问介入方式**（主模型按需调用 / 定期审阅）、**审阅间隔**（1–1000 步），以及**默认顾问模型**（跟随主模型或固定模型）。
2. **新会话**自动继承默认设置。模型菜单的「顾问」条目会显示当前选择：`跟随主模型` 或模型名。
3. **逐会话覆盖**：模型菜单 → 顾问 → 选模型、推理强度、「跟随主模型」或「无」。覆盖不受之后改默认值影响。
4. 正常对话即可。按需模式下主模型可以调用 `advisor`；定期审阅模式在达到步数或交付前自动触发。顾问只给建议，永远不会自己改文件。

### 顾问用错了模型？

- 打开模型菜单 → 顾问，确认显示的是你预期的模型。若显示**跟随主模型**，顾问就在用该会话当前的主模型；换主模型，顾问跟着换。
- 固定默认模型的推理强度默认取该模型目录的默认值；逐会话手动选的强度优先。
- 跟随主模型需要会话首轮上报主模型的 provider/model；上报前无法解析出具体顾问模型。

更多：[docs/architecture.md](docs/architecture.md)（英文） · [docs/default-advisor.md](docs/default-advisor.md)（中文） · [docs/translations.md](docs/translations.md)。

## 隐私

启用后，当前会话转录（system prompt、消息、工具调用与结果，以及视觉顾问保留的图片）会通过 DSH 的 `ctx.llm` 发送给**你在 DSH 里选择的顾问 provider/model**。插件不增加任何其他端点、遥测或密钥存储。实时状态条走同源 SSE，只带会话 id、类型、模型名/耗时与结果摘要，不携带转录正文。默认关闭；每次审阅都会消耗你的 provider 配额。

## 兼容性与已知限制

- 针对 DSH `0.3.0-rc.2` 开发与实测；DSH API 仍在演进，其他版本可能需要小的适配调整。
- 真实模型的回答质量、延迟、计费与视觉理解由 provider 决定；单元/界面测试使用确定性 mock，不内置也不推荐任何 provider。
- DSH 目录没有“比主模型更强”的能力排名，选哪个模型由你决定。
- 不承诺与任何其他产品像素级一致；界面跟随 DSH 主题变量。
- 短片三场景是演示样例。开发期间 Windows 桌面 profile 曾重新链接并构建；若重建后界面像旧的，请完全重启 DSH。

## 构建与测试

```bash
npm run typecheck   # 离线类型检查（最小 React 类型 shim）
npm run build       # 重建 lib/index.js + lib/client.js
npm test            # 67 项单元/生命周期测试
```

覆盖配置归一化与默认/跟随主模型解析、tool/proactive/final 状态机、提示词与转录转义、超时/取消/重试、过期建议防护、压缩与 Goal 边界、分词一致性与随机模糊测试。构建使用工作区里的 `tsdown`；发布包自带构建产物。

## 多语言

仓库提供英文与简体中文文档，另有繁體中文与日本語快速上手。语言状态表、术语表和参与方式见 **[docs/translations.md](docs/translations.md)**。新语言会逐步补齐，欢迎修正翻译。

## 参与

欢迎 issue 与 PR：带 DSH 版本和日志的 bug 报告（请先脱敏 token 与隐私提示词）、provider 适配观察、多语言翻译、宣传素材无障碍改进。见 **[CONTRIBUTING.md](CONTRIBUTING.md)**。

## 许可与独立性

Apache License 2.0，见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。内置的 `gpt-tokenizer@3.4.0` 仍为 MIT 许可，见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。

ADVISOR 是独立的开源项目。**产品设计借鉴自 MiniMax Code 的专家模式（Expert Mode / Advisor）：让第二个模型看到同一份上下文，审视主模型的工作并给出建议，只动口不动手。** 文中提及 MiniMax Code 与 DeepSeek Harness 仅用于说明这一设计借鉴与兼容对象；MiniMax 与 DeepSeek 均未赞助、认可或运营本项目。宣传片里的界面是代码渲染演示，不是任何产品的官方界面。
