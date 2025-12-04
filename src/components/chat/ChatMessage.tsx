"use client"

import { useState } from "react"
import type { UIMessage, AgentStep } from "@/lib/types"
import styles from "./ChatMessage.module.css"

interface ChatMessageProps {
  message: UIMessage
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user"
  const [showSteps, setShowSteps] = useState(false)

  const toolCalls = message.steps?.filter((s) => s.type === "tool_call") || []
  const hasToolCalls = toolCalls.length > 0

  return (
    <div
      className={`
        ${styles.bubble} 
        ${isUser ? styles.user : styles.assistant}
        ${message.isError ? styles.error : ""}
      `}
    >
      {!isUser && (
        <div className={styles.roleLabel}>
          <span className={styles.roleIcon}>🤖</span>
          <span>Agent</span>
        </div>
      )}

      <div className={styles.content}>{message.content}</div>

      {hasToolCalls && (
        <ToolCallsSection
          toolCalls={toolCalls}
          expanded={showSteps}
          onToggle={() => setShowSteps(!showSteps)}
        />
      )}
    </div>
  )
}

interface ToolCallsSectionProps {
  toolCalls: AgentStep[]
  expanded: boolean
  onToggle: () => void
}

function ToolCallsSection({
  toolCalls,
  expanded,
  onToggle,
}: ToolCallsSectionProps) {
  return (
    <div className={styles.toolSection}>
      <button className={styles.toggleBtn} onClick={onToggle}>
        <span className={styles.toggleIcon}>{expanded ? "▼" : "▶"}</span>
        <span>工具调用 ({toolCalls.length})</span>
      </button>

      {expanded && (
        <div className={styles.stepsContainer}>
          {toolCalls.map((step, idx) => (
            <ToolCallItem key={idx} step={step} />
          ))}
        </div>
      )}
    </div>
  )
}

interface ToolCallItemProps {
  step: AgentStep
}

function ToolCallItem({ step }: ToolCallItemProps) {
  return (
    <div className={styles.stepItem}>
      <div className={styles.stepHeader}>
        <span className={styles.stepIcon}>⚡</span>
        <span className={styles.stepName}>{step.tool}</span>
      </div>
      <div className={styles.stepDetail}>
        <div className={styles.stepRow}>
          <span className={styles.stepLabel}>参数</span>
          <code className={styles.stepCode}>{JSON.stringify(step.args)}</code>
        </div>
        <div className={styles.stepRow}>
          <span className={styles.stepLabel}>结果</span>
          <code className={styles.stepCode}>{step.result}</code>
        </div>
      </div>
    </div>
  )
}

