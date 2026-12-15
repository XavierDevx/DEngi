import { BrandLogo } from './BrandLogo';
import type { ThemeMode } from '../theme';
import styles from './AppHeader.module.css';

export type AppView = 'sesion' | 'sql' | 'python' | 'mapa' | 'glosario' | 'apuntes' | 'diagnostico';

export interface AppHeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  racha: number;
  mostrarRecordatorioExportacion: boolean;
  onToggleBackup: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const TABS: Array<{ id: AppView; label: string }> = [
  { id: 'sesion', label: 'Sesión de Hoy' },
  { id: 'sql', label: 'SQL Lab' },
  { id: 'python', label: 'Python Lab' },
  { id: 'mapa', label: 'Mapa DAG' },
  { id: 'glosario', label: 'Glosario' },
  { id: 'apuntes', label: 'Apuntes' },
  { id: 'diagnostico', label: 'Diagnóstico' },
];

export function AppHeader({
  activeView,
  onSelectView,
  racha,
  mostrarRecordatorioExportacion,
  onToggleBackup,
  theme,
  onToggleTheme,
}: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <BrandLogo height={28} />
        <nav className={styles.nav} aria-label="Navegación principal">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`${styles.tab} ${activeView === tab.id ? styles.tabActive : ''}`}
              aria-current={activeView === tab.id ? 'page' : undefined}
              onClick={() => onSelectView(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className={styles.right}>
        <span className={styles.streakBadge} title="Racha con 1 día de pausa permitido por semana">
          Racha: {racha} {racha === 1 ? 'día' : 'días'}
        </span>

        <button
          type="button"
          className={`${styles.actionButton} ${
            mostrarRecordatorioExportacion ? styles.actionButtonWarning : ''
          }`}
          onClick={onToggleBackup}
        >
          Respaldo JSON
          {mostrarRecordatorioExportacion && (
            <span
              className={styles.warningDot}
              aria-label="Recordatorio de exportación pendiente"
            />
          )}
        </button>

        <button
          type="button"
          className={styles.actionButton}
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {theme === 'dark' ? 'Tema: Dark' : 'Tema: Light'}
        </button>
      </div>
    </header>
  );
}
