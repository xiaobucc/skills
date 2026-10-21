# AI Development Skills

这是一个可持续扩展的 Agent Skills 仓库。每项 skill 独立维护在 `skills/<skill-name>/SKILL.md`，项目通过复制、子模块或其他分发方式安装所需的 skill。


## 仓库维护

仓库根目录的 `AGENTS.md` 是维护本仓库的工作规范，涵盖新建 Skill、从项目提炼通用 Skill、质量检查、敏感信息与项目边界处理。新增或修改 Skill 前应先读取并遵守该文件。

每项 Skill 应以 `skills/<skill-name>/SKILL.md` 为入口；完成新增或实质性修改后，应同步检查本 README 的索引、安装说明和相关模板。

## 当前 skills

- `model-escalation-guard`：软件开发中识别高风险决策、反复排查无进展、根因不明和修改范围失控；先触发模型升级与交接，若升级后仍无法推进，则转入终局阻塞报告、证据补齐和人工接管流程。

## 推荐仓库结构

```text
ai-dev-skills/
├── README.md
├── skills/
│   ├── model-escalation-guard/
│   │   └── SKILL.md
│   ├── another-skill/
│   │   └── SKILL.md
└── templates/
    └── AGENTS.md.snippet.md
```

## 安装到 Codex 项目

在目标项目仓库根目录下放置 skill：

```text
<project-root>/
├── AGENTS.md
└── .agents/
    └── skills/
        └── model-escalation-guard/
            └── SKILL.md
```

可以从本仓库复制 `skills/model-escalation-guard/` 到项目的 `.agents/skills/` 目录。也可以使用 Git Submodule，但要确保最后的目录结构仍然是 `.agents/skills/model-escalation-guard/SKILL.md`。

## 为什么仍建议在 AGENTS.md 中保留很短的引导

Skill 的 `description` 用于帮助 Agent 决定是否加载技能；仅把 skill 文件放进仓库并不能保证每一次任务都自动加载。这个 skill 的用途是监控整个编码任务，因此推荐将 `templates/AGENTS.md.snippet.md` 中的短引导复制到项目 `AGENTS.md`，明确要求在所有软件工程任务开始时调用该 skill。

在支持 Codex skills 的环境中，通常可以通过 `$model-escalation-guard` 显式调用技能。不同 Agent 的发现目录、显式调用语法可能不同；请按具体工具文档调整安装路径和调用方式。不要假设所有工具都使用同一目录。

## 升级后的终局处理

此 Skill 不假定更强模型一定能够解决问题。如果接手模型仍无有效进展、关键证据缺失或风险不可控，应停止无效修改，整理已确认事实与未知项，提出最小化复现、受控诊断、补充资料或人工审查等下一步，并等待用户决定。不得无限建议切换模型。

## 使用边界

Skill 是模型行为指令，不是运行时硬中断器。即使安装成功，模型仍可能错误判断或未遵守指令。对生产环境、数据库迁移、权限和不可逆操作，应配合测试、权限控制、备份和人工审批流程。
