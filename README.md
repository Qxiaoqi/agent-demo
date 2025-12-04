# Agent Demo

一个简单的 AI Agent 演示项目，基于 **NextJS 14 + TypeScript** 构建，使用 **OpenRouter** 调用大模型，展示 LLM 工具调用（Function Calling）的基本原理。

![Agent Demo](./public/agent-demo.png)

## 功能特性

- 🤖 基于 OpenRouter API 的 Agent 实现
- 🔄 支持多种大模型（GPT-4、Claude、Gemini、Llama 等）
- 🛠️ 支持多种工具调用：
  - **获取当前时间** - 查询系统时间
  - **数学计算器** - 支持基本运算和数学函数
  - **天气查询** - 查询城市天气（模拟数据）
- 💬 现代化的聊天界面
- 📝 可视化展示 Agent 的工具调用过程
- 🔷 完整的 TypeScript 类型支持

## 项目结构

```
agent-demo/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts       # Chat API Route
│   ├── globals.css            # 全局样式
│   ├── layout.tsx             # 根布局
│   ├── page.tsx               # 主页面
│   └── page.module.css        # 页面样式
├── components/
│   └── chat/
│       ├── ChatMessage.tsx    # 消息气泡组件
│       ├── ChatInput.tsx      # 输入框组件
│       ├── WelcomeScreen.tsx  # 欢迎页组件
│       ├── LoadingIndicator.tsx
│       └── index.ts           # 组件导出
├── lib/
│   ├── agent.ts               # Agent 核心逻辑
│   ├── tools.ts               # 工具定义和实现
│   └── types.ts               # TypeScript 类型定义
├── package.json
├── tsconfig.json
└── README.md
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 获取 OpenRouter API Key

1. 访问 [OpenRouter](https://openrouter.ai/)
2. 注册账号并登录
3. 在 [Keys](https://openrouter.ai/keys) 页面创建 API Key

### 3. 配置环境变量

在项目根目录创建 `.env.local` 文件：

```bash
# OpenRouter API Key（必填）
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxx

# 模型选择（可选，默认 gemini-2.5-flash）
# 推荐: gemini-2.5-flash, gemini-2.0-flash, claude-3.5-sonnet
MODEL=gemini-2.5-flash

# 站点信息（可选，用于 OpenRouter 统计）
SITE_URL=http://localhost:3000
SITE_NAME=Agent Demo
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 即可开始对话！

## 支持的模型

通过 OpenRouter，你可以使用多种支持 Function Calling 的模型：

| 模型简称            | 完整名称                            | 说明                       |
| ------------------- | ----------------------------------- | -------------------------- |
| `gemini-2.5-flash`  | `google/gemini-2.5-flash-preview`   | **推荐**，快速且无地区限制 |
| `gemini-2.0-flash`  | `google/gemini-2.0-flash-001`       | Gemini 2.0 快速版          |
| `gemini-pro`        | `google/gemini-pro-1.5`             | Gemini Pro                 |
| `claude-3.5-sonnet` | `anthropic/claude-3.5-sonnet`       | Claude 最新模型            |
| `claude-3-haiku`    | `anthropic/claude-3-haiku`          | Claude 快速版              |
| `gpt-4o-mini`       | `openai/gpt-4o-mini`                | 部分地区不可用             |
| `llama-3.1-70b`     | `meta-llama/llama-3.1-70b-instruct` | 开源大模型                 |

也可以直接使用 OpenRouter 完整模型名称，如 `google/gemini-2.5-flash-preview`。

## 使用示例

启动后，你可以尝试以下对话：

- "现在几点了？"
- "帮我计算 sqrt(144) + 10 \* 2"
- "北京今天天气怎么样？"
- "计算 2^10 是多少？"

## 技术栈

- **框架**: NextJS 14 (App Router)
- **语言**: TypeScript
- **前端**: React 18
- **后端**: NextJS API Routes
- **LLM API**: OpenRouter (支持多种模型)

## Agent 工作原理

```
用户输入 → LLM 分析 → 选择工具 → 执行工具 → 获取结果 → LLM 生成回答
                ↑__________________________|
                     (可能多轮工具调用)
```

1. 用户发送消息
2. LLM 分析用户意图，决定是否需要调用工具
3. 如果需要，Agent 执行对应的工具函数
4. 工具执行结果返回给 LLM
5. LLM 根据工具结果生成最终回答

## 添加自定义工具

在 `lib/tools.ts` 中添加新工具：

```typescript
// 1. 定义工具函数
function myTool(param: string): string {
  return `处理结果: ${param}`
}

// 2. 添加到 TOOLS 数组
export const TOOLS: ToolDefinition[] = [
  // ... 其他工具
  {
    type: "function",
    function: {
      name: "my_tool",
      description: "工具描述",
      parameters: {
        type: "object",
        properties: {
          param: { type: "string", description: "参数描述" },
        },
        required: ["param"],
      },
    },
  },
]

// 3. 添加到 TOOL_FUNCTIONS 映射
export const TOOL_FUNCTIONS: Record<string, ToolFunction> = {
  // ... 其他工具
  my_tool: (args) => myTool(args.param),
}
```

## 关于 OpenRouter

[OpenRouter](https://openrouter.ai/) 是一个 LLM API 聚合服务，优点包括：

- 🔄 **统一 API** - 一个 API Key 访问多种模型
- 💰 **按量付费** - 无需订阅，用多少付多少
- 🌍 **全球可用** - 无需代理即可访问
- 📊 **自动回退** - 某个模型不可用时自动切换

## License

MIT
