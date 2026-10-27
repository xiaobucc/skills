# AI Development Skills

可按项目需要选装的 Agent Skills 仓库。每个 Skill 解决一类重复任务，不把某个项目的业务规则、机器地址或工具假设复制到所有项目。

**项目开始时先看下面的选型表：不必全装，也不必每次把全部 Skill 都加载进上下文。** 当前共 9 项：原有风险守卫 + 7 项通用流程 + 1 项前端实现模式库。

## 1. 每个 Skill 适合什么场景

| Skill | 什么项目值得安装 | 什么时候使用 / 典型请求 | 主要产出 | 什么情况不用 |
| --- | --- | --- | --- | --- |
| [model-escalation-guard](<skills/model-escalation-guard/SKILL.md>) | 软件工程项目，尤其涉及架构、数据、权限或生产风险 | 开发开始做轻量风险检查；高风险不确定、反复无进展时暂停 | 升级建议、证据交接或人工接管报告 | 普通明确的小改动不应频繁触发暂停；不能自动切模型 |
| [evidence-based-work-report](<skills/evidence-based-work-report/SKILL.md>) | 需要日报、周报、阶段总结或向非技术人员汇报的项目 | “按上海时区汇总本周进展，200 字以内，可发微信” | 有证据的简报，区分实现、验证、提交、部署与阻塞 | 无汇报需求可不装；不负责发送消息或维护任务总账 |
| [project-document-governance](<skills/project-document-governance/SKILL.md>) | 有 PRD、架构决策、计划、运行手册或文档索引的长期项目 | “记录这个决策”“整理文档”“检查文档与基线冲突” | 更新后的文档/ADR/索引，或只读审查报告 | 一次性脚本不必建设整套文档；不代替用户裁决需求 |
| [project-context-memory](<skills/project-context-memory/SKILL.md>) | 跨会话、跨人员、多阶段任务，容易丢失上下文的项目 | “继续上次工作”“保存上下文”“交给另一位 Agent” | 经现场复核的当前视图、交接摘要、决策引用 | 单次短任务可不装；不承诺自动保存，不复制第二套 Issue 待办 |
| [evidence-driven-change-verification](<skills/evidence-driven-change-verification/SKILL.md>) | 有代码、配置、接口、迁移或部署变更的工程项目 | “验证这个修复”“合并前检查”“测试够不够” | 风险匹配的验证清单、实际结果、未覆盖风险 | 不强制所有项目跑同一套命令；不替代 CI 和人工验收 |
| [safe-external-api-operator](<skills/safe-external-api-operator/SKILL.md>) | 经常通过 API/CLI/MCP 管理外部平台、资源或运维系统 | “查资源”“批量创建测试对象”“调用管理接口” | 授权范围内的操作记录、业务结果与恢复信息 | 只开发本地接口而不操作外部系统时可不装；不绕过权限 |
| [browser-release-smoke](<skills/browser-release-smoke/SKILL.md>) | 有 Web 页面和浏览器用户流程，需要发布/升级验收 | “验一下新版本”“页面没反应”“跑核心页面冒烟” | 绑定目标版本的逐项通过/失败/跳过与截图/网络证据 | 无 Web UI 不装；不替代固定 CI E2E，不默认发消息、写库或调用付费模型 |
| [api-contract-source-of-truth](<skills/api-contract-source-of-truth/SKILL.md>) | 提供/消费 API、维护 OpenAPI/IDL/共享 schema，或多端协同 | “新增接口”“字段不一致”“这次是否破坏兼容” | 来源判定、契约差异、兼容性分析与同步清单 | 无接口边界的项目可不装；只查询一个明确接口时不必做全面契约审计 |
| [frontend-ui-patterns](<skills/frontend-ui-patterns/SKILL.md>) | 有 Web 前端交互实现需求、希望复用已沉淀交互模式与踩坑经验的项目 | “内容区要能像对话应用那样拖边缘调宽”“侧栏可拖宽”“两栏比例可调”；新增/改进已收录的前端模式 | 按基座流程侦察 → 选模式实现 → 浏览器行为验收；示例代码与经验清单 | 纯后端、纯样式微调、项目已有可复用同类组件时不用；不替代项目设计系统 |

## 2. 项目启动时怎么选

### 先回答六个问题

1. **要改代码或配置吗？** 通常选 [变更验证](<skills/evidence-driven-change-verification/SKILL.md>)；希望持续识别风险停滞时加 [风险守卫](<skills/model-escalation-guard/SKILL.md>)。
2. **会跨会话继续吗？** 加 [上下文记忆](<skills/project-context-memory/SKILL.md>)。
3. **有需求基线、决策或长期文档吗？** 加 [文档治理](<skills/project-document-governance/SKILL.md>)。
4. **有 Web UI 或 API 吗？** 分别加 [浏览器冒烟](<skills/browser-release-smoke/SKILL.md>)、[API 契约](<skills/api-contract-source-of-truth/SKILL.md>)；要实现交互型前端组件时加 [前端 UI 模式](<skills/frontend-ui-patterns/SKILL.md>)。
5. **要让 Agent 实际操作外部资源吗？** 加 [安全 API 操作](<skills/safe-external-api-operator/SKILL.md>)；安装不等于授予生产写权限。
6. **要定期汇报吗？** 加 [工作汇报](<skills/evidence-based-work-report/SKILL.md>)。

### 常见项目的推荐组合

下表是起点，不是强制依赖。每项都可单独安装。

| 项目类型 | 建议起步 | 按需要加装 | 通常可不装 |
| --- | --- | --- | --- |
| 一次性 CLI / 自动化脚本 / 小型库 | [变更验证](<skills/evidence-driven-change-verification/SKILL.md>)；高风险时加 [守卫](<skills/model-escalation-guard/SKILL.md>) | 跨会话用 [记忆](<skills/project-context-memory/SKILL.md>)；操作外部平台用 [API 操作](<skills/safe-external-api-operator/SKILL.md>) | 浏览器冒烟；无长期文档时不装文档治理 |
| 长期后端服务 / 多服务系统 | [验证](<skills/evidence-driven-change-verification/SKILL.md>) + [守卫](<skills/model-escalation-guard/SKILL.md>) + [API 契约](<skills/api-contract-source-of-truth/SKILL.md>) + [记忆](<skills/project-context-memory/SKILL.md>) + [文档](<skills/project-document-governance/SKILL.md>) | [汇报](<skills/evidence-based-work-report/SKILL.md>)、[API 操作](<skills/safe-external-api-operator/SKILL.md>) | 无页面时不装浏览器冒烟 |
| Web 全栈产品 / 管理后台 | [验证](<skills/evidence-driven-change-verification/SKILL.md>) + [守卫](<skills/model-escalation-guard/SKILL.md>) + [浏览器冒烟](<skills/browser-release-smoke/SKILL.md>) + [API 契约](<skills/api-contract-source-of-truth/SKILL.md>) | 长期开发加 [记忆](<skills/project-context-memory/SKILL.md>)、[文档](<skills/project-document-governance/SKILL.md>)；按职责加 [API 操作](<skills/safe-external-api-operator/SKILL.md>)、[汇报](<skills/evidence-based-work-report/SKILL.md>)；实现交互组件时加 [前端 UI 模式](<skills/frontend-ui-patterns/SKILL.md>) | 不做远端资源管理时不装 API 操作 |
| 静态网站 / 纯展示前端 | [验证](<skills/evidence-driven-change-verification/SKILL.md>) + [浏览器冒烟](<skills/browser-release-smoke/SKILL.md>) | 长期迭代加 [记忆](<skills/project-context-memory/SKILL.md>)；涉及真实后端再加 [契约](<skills/api-contract-source-of-truth/SKILL.md>)；实现交互组件时加 [前端 UI 模式](<skills/frontend-ui-patterns/SKILL.md>) | 无 API 时不装两项 API Skill |
| 运维自动化 / 平台资源管理 | [守卫](<skills/model-escalation-guard/SKILL.md>) + [验证](<skills/evidence-driven-change-verification/SKILL.md>) + [API 操作](<skills/safe-external-api-operator/SKILL.md>) | 有版本差异加 [契约](<skills/api-contract-source-of-truth/SKILL.md>)；长期维护加 [文档](<skills/project-document-governance/SKILL.md>)、[记忆](<skills/project-context-memory/SKILL.md>) | 不验 Web 页面时不装浏览器冒烟 |
| 文档 / 方案 / 研究协作 | [文档治理](<skills/project-document-governance/SKILL.md>) + [上下文记忆](<skills/project-context-memory/SKILL.md>) | 定期对外汇报加 [工作汇报](<skills/evidence-based-work-report/SKILL.md>) | 无代码、页面和接口时不装对应工程类 Skill |

## 3. 相似 Skill 如何分工

- **[文档治理](<skills/project-document-governance/SKILL.md>) vs [上下文记忆](<skills/project-context-memory/SKILL.md>)：** 前者管理长期契约、决定与索引；后者负责恢复工作和精简当前状态。记忆引用 ADR，不另造一套决策；项目用 Issue 管理进度时沿用 Issue。
- **[工作汇报](<skills/evidence-based-work-report/SKILL.md>) vs [上下文记忆](<skills/project-context-memory/SKILL.md>)：** 前者按时间范围面向读者汇总，只读取证；后者面向下一位执行者恢复现场，获准才写记忆。汇报不是自动保存上下文。
- **[变更验证](<skills/evidence-driven-change-verification/SKILL.md>) vs [浏览器冒烟](<skills/browser-release-smoke/SKILL.md>)：** 前者选验证层级并汇总结果；后者专门提供浏览器真实交互证据。已有 E2E 可以复用，不重复建套件。
- **[安全 API 操作](<skills/safe-external-api-operator/SKILL.md>) vs [API 契约](<skills/api-contract-source-of-truth/SKILL.md>)：** 前者关注“能否安全操作、如何确认结果”；后者关注“接口究竟是什么、变化是否兼容”。普通查询只需操作流程，契约有漂移或要改字段时再组合。
- **[前端 UI 模式](<skills/frontend-ui-patterns/SKILL.md>) vs [浏览器冒烟](<skills/browser-release-smoke/SKILL.md>)：** 前者负责**实现**某类交互（规格、示例代码、经验清单与该交互的行为用例）；后者负责发布后对已运行应用做探索式验收。实现完成后的上线验收仍走浏览器冒烟。
- **[风险守卫](<skills/model-escalation-guard/SKILL.md>)：** 横切以上工程流程，只有条件成立才暂停。升级后仍无进展时转人工接管/证据补齐，不无限推荐切换模型。

组合示例：修改公开 API 时先确定契约 → 在授权范围实现 → 按风险验证 → 若页面受影响再做浏览器冒烟 → 获准后更新文档/记忆 → 用户需要时生成汇报。**这些步骤不会自动赋予提交、推送、部署、发送消息或生产数据写入权限。**

## 4. 安装与调用

### 安装前

1. 按上表选最小组合，检查项目内和全局已有同类 Skill，优先复用或明确边界，避免同时装多个重复版本。
2. 核实当前 Agent 版本支持的发现目录和调用语法。Codex 项目常用 `.agents/skills/<name>/SKILL.md`；Claude Code 项目常用 `.claude/skills/<name>/SKILL.md`。其他工具以其实际目录和发现结果为准。
3. 复制所选 Skill 的**整个目录**，保留入口和未来可能增加的附属资源。遇到同名目录先比较差异，不覆盖项目定制。

### 复制示例（Bash，Codex 项目）

以下示例安装“验证 + 守卫 + 记忆”；请替换两个绝对路径并按需调整名单。运行前确认目标项目正确；示例遇到已存在目录会停止，不做覆盖或清理。

```bash
set -euo pipefail
SOURCE_REPO=/absolute/path/to/ai-dev-skills
PROJECT_ROOT=/absolute/path/to/your-project
[[ "$SOURCE_REPO" = /* && "$PROJECT_ROOT" = /* ]]
test -d "$SOURCE_REPO/skills"
test -d "$PROJECT_ROOT"
printf '来源：%s\n目标：%s\n' "$SOURCE_REPO" "$PROJECT_ROOT"

selected=(evidence-driven-change-verification model-escalation-guard project-context-memory)
DEST="$PROJECT_ROOT/.agents/skills"
for name in "${selected[@]}"; do
  test -f "$SOURCE_REPO/skills/$name/SKILL.md"
  if [ -e "$DEST/$name" ] || [ -L "$DEST/$name" ]; then
    printf '目标已存在，请先比较：%s\n' "$DEST/$name" >&2
    exit 1
  fi
done
mkdir -p "$DEST"
for name in "${selected[@]}"; do
  cp -R "$SOURCE_REPO/skills/$name" "$DEST/"
done
```

安装到 Claude Code 时，将示例的 `DEST` 改成项目的 `.claude/skills`；不要假定其他工具也读取这个目录。

若使用 Git Submodule，注意本仓库还有一层 `skills/`：把整个仓库直接放进发现目录可能形成错误嵌套。应按具体 Agent 支持的目录映射/复制方式暴露各入口，并实际验证发现结果；不承诺递归扫描或软链接在所有平台可用。

### 激活与验证

- 重新打开会话或按工具要求刷新技能列表，确认所选名称可见；只把文件放进目录不等于已经加载。
- 在支持的 Codex 环境可显式调用，例如 `$evidence-driven-change-verification`；Claude Code 通常使用 `/evidence-driven-change-verification`，以实际版本的命令列表为准。
- 也可以明确说“读取本项目已安装的 evidence-driven-change-verification，先列验证计划，不执行有副作用操作”。工具无法发现 Skill 时按实际路径读取入口，报告发现失败，不谎称自动生效。
- 先做一次低风险调用，确认 Agent 能识别输入、输出和停止边界。这里的说明不是各平台加载兼容性测试结论。

## 5. 项目集成模板与适配信息

按需采用 [项目 Skill 选用与路由模板](<templates/project-skills.snippet.md>)：只保留已安装的条目，并填写该项目的文档/记忆入口、验证命令来源、API 契约来源、浏览器目标和预算。不要将任何真实凭据填进模板。

[原风险守卫引导](<templates/AGENTS.md.snippet.md>)仍可单独使用，语义未改变。它要求工程任务开始做风险检查；其他 Skill 按场景调用，不建议会话一开始无差别加载所有全文。

两份模板都是待人工合入项目规则的片段，本仓库不会自动改写其他项目配置，也不会自动安装 hook、切换模型或配置权限。

## 6. 仓库维护与使用边界

维护规范见 [AGENTS.md](<AGENTS.md>)。Skill 默认中文、独立目录、包含 `name` 与可判别的 `description`；新增后同步本索引和适用场景。

本轮七项 Skill 是对工作汇报、文档/记忆管理、工程验证和 API 操作实践的流程化重新编写；未搬运来源项目的脚本、凭据、私有地址或第三方 Skill 全文。现阶段采用最小的单入口实现，不需要安装专用运行时；使用时所需 Git、浏览器、HTTP 客户端、测试器等由目标项目提供。后续只有确定性操作反复出现时才增加辅助脚本。

Skill 是指导文件，不是权限隔离或强制执行器。生产、数据库迁移、费用和不可逆操作仍需要工具权限、测试、备份及必要的人工审批。只有实际执行的检查才能报告通过；跳过、不适用、环境缺失与尚未验收都应明确说明。
