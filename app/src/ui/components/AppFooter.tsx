import styles from './AppFooter.module.css';

export function AppFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <span className={styles.brand}>DEngi</span>
          <span>
            © 2026 Javier Pastén Salinas · Uso libre con fines educativos (código abierto). Tu
            progreso y apuntes viven 100% en tu navegador (IndexedDB).
          </span>
        </div>
        <div className={styles.links}>
          <a
            href="https://github.com/XavierDevx/DEngi"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            GitHub: XavierDevx/DEngi
          </a>
        </div>
      </div>
    </footer>
  );
}
