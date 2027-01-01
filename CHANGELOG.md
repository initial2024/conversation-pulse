# Changelog · 版本记录

## Unreleased · 本地修复

- Include U+017F in case-insensitive contraction matching across all four tokenizer copies.
- 修复长 s 缩写分词，新增逐 ID 与消息计数回归，累计 111 项。两套词表和评分规则未变。
- Stop chart retries on positive acknowledgements. Treat empty or contradictory native receipts as uncertain.
- 确认看到图时停止补图，空回执或矛盾回执保持未核实。新增 7 项合成断言，共 109 项。宿主未核实。

## 1.7.8 — local candidate, 2026-12-27

- Fix recognition of repeated chart follow-ups without a two-request lookback cap.
- Normalize whitespace consistently in the preceding follow-up sequence.
- Stop at a different user topic; retain the original detection mode.
- Synchronize local, portable and fallback entry points.
- Regression suite: 99 previous synthetic assertions + 3 new assertions = 102; local PNG check at 840 × 960 passed. The original scoring and both tokenizer tables remain unchanged.
- Host installation, automatic triggering and actual attachment delivery remain unverified.
- Repository documentation and package manifest added; source hosting is not a plugin release.

## 1.7.7 — portable baseline

Previous owner-provided private plugin / Muse portable export. 99 synthetic regression assertions including tokenizer and delivery-boundary checks. No assumption of successful installation on another host.
