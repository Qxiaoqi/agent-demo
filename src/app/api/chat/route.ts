/**
 * Chat API Route - 处理聊天请求
 */

import { NextRequest, NextResponse } from "next/server"
import { Agent } from "@/lib/agent"
import type { ChatRequest, ChatResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json()
    const { message, history = [] } = body

    const apiKey = process.env.OPENROUTER_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: "请设置 OPENROUTER_API_KEY 环境变量" },
        { status: 500 }
      )
    }

    const agent = new Agent({
      apiKey,
      model: process.env.MODEL || "gemini-2.5-flash",
      siteUrl: process.env.SITE_URL || "http://localhost:3000",
      siteName: process.env.SITE_NAME || "Agent Demo",
    })

    const result = await agent.run(message, history)

    const response: ChatResponse = {
      response: result.response,
      steps: result.steps,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Chat API Error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "请求处理失败" },
      { status: 500 }
    )
  }
}
