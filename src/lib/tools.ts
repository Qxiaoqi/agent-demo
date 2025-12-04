/**
 * 工具定义 - Agent 可以调用这些工具
 */

import type { ToolDefinition } from "./types"

// ============ 工具实现 ============

/** 获取当前时间 */
function getCurrentTime(): string {
  console.log("【getCurrentTime】")
  const now = new Date()
  return now.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
}

/** 计算器 */
function calculator(expression: string): string {
  console.log("【calculator】")
  try {
    const mathFunctions: Record<string, unknown> = {
      sin: Math.sin,
      cos: Math.cos,
      tan: Math.tan,
      sqrt: Math.sqrt,
      abs: Math.abs,
      round: Math.round,
      floor: Math.floor,
      ceil: Math.ceil,
      log: Math.log,
      log10: Math.log10,
      pow: Math.pow,
      PI: Math.PI,
      pi: Math.PI,
      E: Math.E,
      e: Math.E,
    }

    // 支持 ^ 作为幂运算
    const safeExpression = expression.replace(/\^/g, "**")

    const func = new Function(
      ...Object.keys(mathFunctions),
      `return ${safeExpression}`
    )
    const result = func(...Object.values(mathFunctions))

    return String(result)
  } catch (error) {
    return `计算错误: ${error instanceof Error ? error.message : "未知错误"}`
  }
}

/** 获取天气（模拟） */
function getWeather(city: string): string {
  console.log("【getWeather】")
  const weatherData: Record<string, string> = {
    北京: "晴天，温度 15°C，空气质量良好",
    上海: "多云，温度 18°C，有轻微雾霾",
    广州: "小雨，温度 22°C，建议带伞",
    深圳: "晴天，温度 24°C，适合户外活动",
    杭州: "阴天，温度 16°C，体感舒适",
    成都: "多云，温度 14°C，有小雨预警",
  }
  return weatherData[city] || `${city}：晴天，温度 20°C（模拟数据）`
}

// ============ 工具定义（OpenAI Function Calling 格式） ============

export const TOOLS: ToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "get_current_time",
      description: "获取当前的日期和时间",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "calculator",
      description:
        "计算数学表达式，支持基本运算（+、-、*、/、^）和数学函数（sin、cos、sqrt、log 等）",
      parameters: {
        type: "object",
        properties: {
          expression: {
            type: "string",
            description:
              "要计算的数学表达式，例如 '2 + 3 * 4' 或 'sqrt(16)' 或 '2^10'",
          },
        },
        required: ["expression"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_weather",
      description: "获取指定城市的天气信息",
      parameters: {
        type: "object",
        properties: {
          city: {
            type: "string",
            description: "城市名称，例如 '北京'、'上海'",
          },
        },
        required: ["city"],
      },
    },
  },
]

// ============ 工具执行器 ============

type ToolArgs = Record<string, string>
type ToolFunction = (args: ToolArgs) => string

export const TOOL_FUNCTIONS: Record<string, ToolFunction> = {
  get_current_time: () => getCurrentTime(),
  calculator: (args) => calculator(args.expression || ""),
  get_weather: (args) => getWeather(args.city || ""),
}
