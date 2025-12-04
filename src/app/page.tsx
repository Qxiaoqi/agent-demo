"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import {
  ChatMessage,
  ChatInput,
  WelcomeScreen,
  LoadingIndicator,
} from "@/components/chat"
import type { UIMessage, ChatMessage as ChatMessageType } from "@/lib/types"
import styles from "./page.module.css"

export default function Home() {
  const [messages, setMessages] = useState<UIMessage[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput("")

    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setIsLoading(true)

    try {
      // 构建历史消息
      const history: ChatMessageType[] = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, history }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "请求失败")
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
          steps: data.steps,
        },
      ])
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `错误: ${
            error instanceof Error ? error.message : "未知错误"
          }`,
          isError: true,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [input, isLoading, messages])

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>🤖</span>
            <span className={styles.logoText}>Agent Demo</span>
          </div>
          <div className={styles.badges}>
            <span className={styles.badge}>NextJS</span>
            <span className={styles.badge}>TypeScript</span>
            <span className={styles.badge}>OpenRouter</span>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className={styles.main}>
        <div className={styles.chatContainer}>
          {messages.length === 0 ? (
            <WelcomeScreen />
          ) : (
            <div className={styles.messageList}>
              {messages.map((msg, idx) => (
                <ChatMessage key={idx} message={msg} />
              ))}
              {isLoading && <LoadingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </main>

      {/* Input */}
      <ChatInput
        value={input}
        onChange={setInput}
        onSend={sendMessage}
        disabled={isLoading}
      />
    </div>
  )
}
