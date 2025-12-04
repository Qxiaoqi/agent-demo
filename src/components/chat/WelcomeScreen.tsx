import styles from "./WelcomeScreen.module.css"

const TOOLS = [
  { icon: "🕐", name: "获取当前时间" },
  { icon: "🔢", name: "数学计算器" },
  { icon: "🌤️", name: "天气查询" },
]

const EXAMPLES = ["现在几点了？", "计算 sqrt(144) + 10", "北京天气怎么样？"]

export function WelcomeScreen() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.icon}>✨</div>
        <h1 className={styles.title}>Agent Demo</h1>
        <p className={styles.subtitle}>
          一个简单的 AI Agent 演示，展示工具调用的基本原理
        </p>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>支持的工具</h2>
          <div className={styles.toolList}>
            {TOOLS.map((tool) => (
              <div key={tool.name} className={styles.toolItem}>
                <span className={styles.toolIcon}>{tool.icon}</span>
                <span>{tool.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>试试这些问题</h2>
          <div className={styles.examples}>
            {EXAMPLES.map((example) => (
              <div key={example} className={styles.example}>
                &ldquo;{example}&rdquo;
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

