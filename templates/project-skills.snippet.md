## 项目 Skill 选用与路由

> 这是项目 `AGENTS.md` / `CLAUDE.md` 的可选片段。先删除未安装的条目并替换尖括号占位符；不要填写真实令牌、密码、私有 URL 或个人路径。
>
> Skill 是按任务调用的流程指引，不是自动授权或自动执行器。用户当前指令、项目契约和工具权限优先。

### 已安装 Skill

| 名称 | 本项目使用场景 | 本项目适配信息 |
| --- | --- | --- |
| `model-escalation-guard` | 所有工程任务的风险与进展检查 | 入口：`<实际安装路径>/model-escalation-guard/SKILL.md` |
| `evidence-driven-change-verification` | 修改代码、配置、迁移、接口或部署后验证 | 验证命令/CI 来源：`<README/Makefile/CI 路径>` |
| `project-context-memory` | 跨会话、交接、阶段暂停/恢复 | 当前视图：`<路径或 Issue>`；决策：`<ADR/决策路径>`；交接目录：`<路径>` |
| `project-document-governance` | 更新计划、ADR、运行手册、文档索引 | 权威基线：`<PRD/计划路径>`；文档索引：`<路径>` |
| `api-contract-source-of-truth` | 新增/修改/审查 API 与 schema | 契约模式：`<代码先行/规范先行>`；来源与生成/校验：`<路径或命令>` |
| `safe-external-api-operator` | 通过 API/CLI/MCP 查询或管理外部资源 | 目标环境判定：`<配置来源>`；写操作审批：`<规则或负责人>` |
| `browser-release-smoke` | Web 发布/升级验收、界面异常排查 | 入口/版本证据：`<来源>`；测试账号：`<受保护变量名>`；证据目录：`<gitignore 路径>` |
| `evidence-based-work-report` | 日报、周报、阶段汇报 | 时区：`<时区或项目约定>`；证据仓库/任务系统：`<位置>` |
| `frontend-ui-patterns` | 实现/修改交互型前端组件（如隐式边缘拖拽调宽） | 设计令牌：`<样式/令牌入口>`；偏好存储：`<store 路径>`；浏览器验收命令：`<命令>` |

### 调用路由

1. **实现/修复：** 先读取项目规则和当前状态；需要时调用 `model-escalation-guard`。修改后调用 `evidence-driven-change-verification`，只执行授权范围内的检查。
2. **跨会话继续：** 先调用 `project-context-memory` 恢复并复核现场；历史记录不继承提交、推送、部署或权限授权。
3. **需求、架构或文档决定：** 调用 `project-document-governance`；改变已确认基线、PRD、ADR 或用户可见文案前先请求授权。
4. **API 设计、字段或兼容性改动：** 先调用 `api-contract-source-of-truth` 判定当前契约来源；如果还要实际调远端 API，再调用 `safe-external-api-operator`。
5. **发布后的 Web 验收：** 调用 `browser-release-smoke`；共享或生产环境默认只读，模型调用、写库、发消息或计费请求必须另获批准。
6. **前端交互实现：** 调用 `frontend-ui-patterns`，先确认“页面 × 区域”作用对象，再按已收录模式实现，并用真实浏览器断言行为；新踩到的坑回写到该 Skill 的模式文档。
7. **向外汇报：** 调用 `evidence-based-work-report`；只陈述有证据的实现、验证、提交、部署和阻塞状态。

### 操作边界

- 只调查、只评审或用户说“不改代码”时保持只读；Skill 的“流程”不自动授权写文件、安装依赖、启动服务或写远端。
- 安装 Skill 不等于允许提交、推送、部署、数据库迁移、删除资源、发送消息或访问生产数据。
- 凭据只能从受保护的环境变量/凭据管理器使用，不写入本文、Skill、命令输出、日志或提交。
- 目标环境、资源归属、契约、预算或恢复方案不清楚时，暂停并请求澄清。
