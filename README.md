# AI-Native Factory — 可复用的 AI 自主研发流水线模板

> **核心理念：Build the system that builds the app（先造一套专门造产品的系统）。**  
> 人类负责**定意图、定优先级、审关键节点、点 Merge**；专业分工的 AI Agents 负责**写 Spec、拆计划、写代码、跑质检、多角色评审、修 CI、提炼经验**。

---

## 这个模板仓里有什么？

本仓库是一个**开箱即用、可一键复用**的 GitHub Template Repository，包含完整的 5 件套：

1. **治理与上下文底座（`AGENTS.md` + `docs/`）**
   - 给所有 AI Agent 提供统一的项目地图、架构边界、编码准则与硬护栏（禁止直推 `main`、禁止 Agent 自行 Approve/Merge PR）。
2. **8 个专业分工的专家 Agent（`.github/agents/` + `.github/agent-memory/`）**
   - 每个 Agent 只盯自己最擅长的领域，并拥有独立的跨会话记忆库：
     - `product-spec-critic`（产品需求与验收标准把关）
     - `architecture-advocate`（架构模块化与严格类型安全）
     - `security-advocate`（安全漏洞、XSS、敏感信息防泄漏）
     - `performance-advocate`（性能与包体积预算）
     - `unit-testing-advocate`（测试质量与边界条件）
     - `ux-a11y-guardian`（交互体验、无障碍与明暗主题一致性）
     - `docs-update`（文档同步与防失效链接）
     - `debugger`（根因定位与最小复现）
3. **15 个覆盖全生命周期的 Copilot CLI Skills（`.github/skills/`）**
   - **Stage 1 · 提需求与拆计划**：`/start-feature`、`/grade-spec`、`/grade-plan`、`/create-poc`、`/file-issue`
   - **Stage 2 · 编码与提 PR**：`/implement-task`、`/implement-change`、`/auto-fix-issue`、`/push`
   - **Stage 3 · 多角色评审与自动盯盘**：`/code-review`、`/deliberate`（多 Agent 投票裁决 `KEEP / WITHDRAW / ESCALATE`）、`/pr-babysit`、`/fix-ci`
   - **Stage 4 · 复盘沉淀与巡检**：`/pr-learn`（从已合并 PR 提炼规则并经人审批写回文档和记忆）、`/sweep-bugs`
4. **强确定性 CI 门禁 + 视觉回归 + Harness 自检（`.github/workflows/` + `scripts/`）**
   - 格式化检查、ESLint、TypeScript 严检、文档断链 & Harness 结构校验、单测 **≥ 80% 覆盖率**、构建产物体积预算、Playwright 功能 E2E + 明/暗主题视觉截图回归、高风险改动 **HITL（人工确认）门禁**，以及专门检测 Agent/Skill 退化的 `eval:harness`。
5. **可运行示范应用（`AI-Native Factory Board`）**
   - 一个简洁的 React + TypeScript + Vite 任务流转看板（支持明/暗主题切换、任务录入、阶段流转、搜索筛选），让你第一天就能在浏览器里亲手验收效果。

---

## 3 分钟快速上手（不懂代码也能跑）

👉 完整大白话操作指南请直接看：**[docs/PM-QUICKSTART.zh-CN.md](docs/PM-QUICKSTART.zh-CN.md)**

### 方式一：用它开一个全新项目

1. 点击 GitHub 页面右上角的 **Use this template** → 创建你的新仓库，并 clone 到本地。
2. 安装依赖并启动示范页面看效果：
   ```bash
   npm install
   npm run dev
   ```
3. 在项目目录启动 **GitHub Copilot CLI**（或在 **Paseo** 中打开该目录），直接输入：
   ```text
   /start-feature 给看板加一个按优先级筛选和导出 CSV 的功能
   ```
4. 按提示走完 4 步闭环：
   - 你审批 Spec 和执行计划 → AI 自动建 Issue
   - `/implement-task` 或 `/auto-fix-issue <Issue号>` → AI 写代码、写测试、过本地门禁、开 PR
   - `/code-review <PR号>` + `/pr-babysit <PR号>` → 专家组评审、投票过滤噪音、自动修绿 CI
   - 你在浏览器验收并点击 **Merge** → 运行 `/pr-learn <PR号>` 让系统越用越聪明

### 方式二：把这套 AI 研发框架一键装进你已有的老项目

在 PowerShell 中运行：

```powershell
.\scripts\bootstrap-harness.ps1 -TargetPath "C:\path\to\your-existing-repo"
```

脚本会自动把 `.github/agents`、`.github/skills`、`.github/agent-memory`、`AGENTS.md` 和基础治理文档复制到目标仓库（已存在的同名文件默认不覆盖）。

---

## 本地一键质检命令

```bash
npm run validate      # 一键跑全套门禁（格式/Lint/类型/Harness校验/80%+单测覆盖率/构建/包体积）
npm run test:e2e      # 跑 Playwright 浏览器功能测试 + 明/暗主题视觉截图对比
npm run eval:harness  # 跑 Harness 自身回归评估
```

---

## 详细文档导航

- [PM 零代码上手指南（中文）](docs/PM-QUICKSTART.zh-CN.md)
- [AI-Native 流水线架构设计](docs/harness-design.md)
- [应用分层架构规范](docs/architecture.md)
- [编码与 TypeScript 黄金准则](docs/golden-principles.md)
- [分支、PR 与多 Agent 评审流程](docs/pr-workflow.md)
- [单测、E2E 与视觉截图回归规范](docs/testing.md)
