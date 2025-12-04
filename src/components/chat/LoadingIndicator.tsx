import styles from "./LoadingIndicator.module.css"

export function LoadingIndicator() {
  return (
    <div className={styles.container}>
      <div className={styles.dots}>
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
      <span className={styles.text}>Agent 思考中...</span>
    </div>
  )
}

