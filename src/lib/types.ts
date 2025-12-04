/**
 * 类型定义
 */

// 消息角色
export type MessageRole = "system" | "user" | "assistant" | "tool"

// 聊天消息
export interface ChatMessage {
  role: MessageRole
  content: string | null
  tool_calls?: ToolCall[]
  tool_call_id?: string
}

// 工具调用
export interface ToolCall {
  id: string
  type: "function"
  function: {
    name: string
    arguments: string
  }
}

// 工具定义（OpenAI 格式）
export interface ToolDefinition {
  type: "function"
  function: {
    name: string
    description: string
    parameters: {
      type: "object"
      properties: Record<
        string,
        {
          type: string
          description: string
        }
      >
      required: string[]
    }
  }
}

// Agent 执行步骤
export interface AgentStep {
  type: "tool_call" | "response"
  tool?: string
  args?: Record<string, unknown>
  result?: string
  content?: string
}

// Agent 运行结果
export interface AgentResult {
  response: string
  steps: AgentStep[]
}

// Chat API 请求
export interface ChatRequest {
  message: string
  history?: ChatMessage[]
}

// Chat API 响应
export interface ChatResponse {
  response: string
  steps: AgentStep[]
}

// 前端消息（包含 UI 相关状态）
export interface UIMessage {
  role: "user" | "assistant"
  content: string
  steps?: AgentStep[]
  isError?: boolean
}

