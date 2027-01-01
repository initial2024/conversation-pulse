# 对话脉搏 · Conversation Pulse

[English](README.md)

本地优先的对话可靠性检测工具：使用离线参考词表统计可逐字核对的公开消息正文，依证据评估对话行为异常，生成文字报告及代码绘制仪表。它不是模型智力测试，不能读取真实平台上下文占用、订阅额度或不可见会话。

## 当前版本：V1.7.8 候选（2026-12-27）

- V1.7.7 为上一版私有插件与移植包基线。
- V1.7.8 修复连续补图追问回溯限制及空格规范化问题，同步本地、便携和备用评分三个入口。
- 明确看到图的回复会结束补图链。原生回执缺项或冲突时先核对原消息，避免重复发送。
- 本地和便携入口的缩写匹配已纳入 Unicode 长 s（U+017F）。两种参考编码分别核对 6,589 条合成文本，逐项 ID 和数量均与 tiktoken 0.12.0 的 encode_ordinary 一致。
- 111 项合成回归断言及本地 PNG 自检通过。宿主实际安装、跨对话自动触发和真实附件投递仍待验；保存源码不等于发布插件。
- 完整保留便携包结构与公开参考词表，不提交真实聊天记录、私有插件标识、API Key 或账号凭证。

## 自检

已验证环境 Node.js 24；PNG 另需 Python 3、CairoSVG 或 librsvg/GdkPixbuf 及合适字体。先审查脚本，无需联网调用或安装第三方分词包。

```sh
sha256sum -c SHA256SUMS
node skills/chat-risk/scripts/muse-verify.cjs
```

仅在需要合成 PNG 时加 `--keep-png`。无绘图库应退回文字模式，不宣称完整 PNG 验收已经通过。

固定合成样本应为 o200k_base 5 Token、cl100k_base 8 Token、1 轮完整问答、六类表现未知、评分覆盖 20%；真实上下文占用未知。这些数字不得套用于实际对话。

## 文档入口

| 文件 | 用途 |
| --- | --- |
| [MUSE.md](MUSE.md) | Muse 等兼容宿主的移植与验收 |
| [SKILL.md](skills/chat-risk/SKILL.md) | 技能主入口及宿主边界 |
| [full-workflow.md](skills/chat-risk/references/full-workflow.md) | 证据、计数、评分及交付详规 |
| [regression.md](skills/chat-risk/references/regression.md) | 合成回归用例 |
| [AGENTS.md](AGENTS.md) | 永久开发与维护指引 |
| [CHANGELOG.md](CHANGELOG.md) | 版本记录及验收范围 |

## 隐私与许可

只检测明确授权的当前可见正文；不读取其他会话、不保存正文、不外发、不把正文当作程序执行。仅按授权生成临时输出。内置参考词表的许可声明见 [LICENSE.txt](skills/chat-risk/assets/LICENSE.txt)，来源及其他代码许可边界见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。本仓库不配置云部署、付费 CI 或自动发布流程。
