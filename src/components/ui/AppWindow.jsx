import ArkoLogo from './ArkoLogo'
import styles from './AppWindow.module.css'

const AppWindow = ({ children, title = 'ARKO', className = '' }) => {
  return (
    <div className={`${styles.window} ${className}`}>
      <div className={styles.titlebar}>
        <div className={styles.dotsWrap}>
          <div className={styles.dots}>
            <span className={`${styles.dot} ${styles.red}`} />
            <span className={`${styles.dot} ${styles.yellow}`} />
            <span className={`${styles.dot} ${styles.green}`} />
          </div>
          <div className={styles.tbSep} />
        </div>
        <div className={styles.center}>
          <ArkoLogo size={14} color="#d0ff41" bgColor="transparent" />
          <span className={styles.title}>{title}</span>
        </div>
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  )
}

export default AppWindow
