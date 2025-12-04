/**
 * Agent 核心实现 - 基于 OpenRouter API
 */

import OpenAI from "openai"
import { TOOLS, TOOL_FUNCTIONS } from "./tools"
import type { ChatMessage, AgentStep, AgentResult } from "./types"

const SYSTEM_PROMPT = `你是一个有帮助的 AI 助手。你可以使用以下工具来帮助用户：
1. get_current_time - 获取当前时间
2. calculator - 进行数学计算
3. get_weather - 查询天气

请根据用户的问题，合理使用这些工具来提供准确的回答。`

// OpenRouter 默认配置
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

// 支持 Function Calling 的模型
// 参考: https://openrouter.ai/docs#tool-calls
export const AVAILABLE_MODELS = {
  // Google 系列（推荐，无地区限制）
  "gemini-2.5-flash": "google/gemini-2.5-flash-preview",
  "gemini-2.0-flash": "google/gemini-2.0-flash-001",
  "gemini-pro": "google/gemini-pro-1.5",
  // Anthropic 系列
  "claude-3.5-sonnet": "anthropic/claude-3.5-sonnet",
  "claude-3-haiku": "anthropic/claude-3-haiku",
  // OpenAI 系列（部分地区不可用）
  "gpt-4o-mini": "openai/gpt-4o-mini",
  "gpt-4o": "openai/gpt-4o",
  // 开源模型
  "llama-3.1-70b": "meta-llama/llama-3.1-70b-instruct",
} as const

export type ModelKey = keyof typeof AVAILABLE_MODELS

export interface AgentConfig {
  apiKey: string
  model?: ModelKey | string
  siteUrl?: string // 用于 OpenRouter 统计
  siteName?: string // 用于 OpenRouter 排行榜
}

export class Agent {
  private client: OpenAI
  private model: string

  constructor(config: AgentConfig) {
    const {
      apiKey,
      model = "gemini-2.5-flash",
      siteUrl = "http://localhost:3000",
      siteName = "Agent Demo",
    } = config

    // 解析模型名称
    this.model =
      model in AVAILABLE_MODELS ? AVAILABLE_MODELS[model as ModelKey] : model

    this.client = new OpenAI({
      apiKey,
      baseURL: OPENROUTER_BASE_URL,
      defaultHeaders: {
        "HTTP-Referer": siteUrl,
        "X-Title": siteName,
      },
    })
  }

  /**
   * 运行 Agent
   * @param userMessage 用户消息
   * @param history 历史消息
   * @returns Agent 执行结果
   */
  async run(
    userMessage: string,
    history: ChatMessage[] = []
  ): Promise<AgentResult> {
    const messages: ChatMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history,
      { role: "user", content: userMessage },
    ]

    const steps: AgentStep[] = []

    // Agent 循环 - 持续执行直到得到最终响应
    while (true) {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: messages as OpenAI.ChatCompletionMessageParam[],
        tools: TOOLS as OpenAI.ChatCompletionTool[],
        tool_choice: "auto",
      })

      const assistantMessage = response.choices[0].message

      // 检查是否有工具调用
      if (
        assistantMessage.tool_calls &&
        assistantMessage.tool_calls.length > 0
      ) {
        // 记录 assistant 消息到历史
        messages.push({
          role: "assistant",
          content: assistantMessage.content,
          tool_calls: assistantMessage.tool_calls.map((tc) => ({
            id: tc.id,
            type: "function" as const,
            function: {
              name: tc.function.name,
              arguments: tc.function.arguments,
            },
          })),
        })

        // 执行每个工具
        for (const toolCall of assistantMessage.tool_calls) {
          const funcName = toolCall.function.name
          // 安全解析参数，处理空值情况
          const argsString = toolCall.function.arguments || "{}"
          const funcArgs = JSON.parse(argsString)

          const step: AgentStep = {
            type: "tool_call",
            tool: funcName,
            args: funcArgs,
          }

          // 执行工具函数
          if (funcName in TOOL_FUNCTIONS) {
            step.result = TOOL_FUNCTIONS[funcName](funcArgs)
          } else {
            step.result = `未知工具: ${funcName}`
          }

          steps.push(step)

          // 添加工具结果到消息历史
          messages.push({
            role: "tool",
            content: step.result,
            tool_call_id: toolCall.id,
          })
        }
      } else {
        // 没有工具调用，返回最终响应
        const finalResponse = assistantMessage.content || ""

        steps.push({
          type: "response",
          content: finalResponse,
        })

        return {
          response: finalResponse,
          steps,
        }
      }
    }
  }
}
