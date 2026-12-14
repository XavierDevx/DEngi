import { useState, type ChangeEvent } from 'react';
import styles from './BackupPanel.module.css';

export interface BackupPanelProps {
  ultimaExportacion: string | null;
  mostrarRecordatorio: boolean;
  onExportar: () => Promise<void>;
  onImportar: (contenidoJson: string) => Promise<void>;
  onClose: () => void;
}

export function BackupPanel({
  ultimaExportacion,
  mostrarRecordatorio,
  onExportar,
  onImportar,
  onClose,
}: BackupPanelProps) {
  const [estado, setEstado] = useState<{ tipo: 'ok' | 'error'; mensaje: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const handleExport = async () => {
    setOcupado(true);
    setEstado(null);
    try {
      await onExportar();
      setEstado({ tipo: 'ok', mensaje: '[PASS] Respaldo JSON exportado correctamente.' });
    } catch (err) {
      setEstado({
        tipo: 'error',
        mensaje: `[ERROR] ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setOcupado(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setOcupado(true);
    setEstado(null);
    try {
      const texto = await file.text();
      await onImportar(texto);
      setEstado({
        tipo: 'ok',
        mensaje: '[PASS] Progreso y apuntes restaurados desde el respaldo.',
      });
    } catch (err) {
      setEstado({
        tipo: 'error',
        mensaje: `[ERROR] ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setOcupado(false);
    }
  };

  return (
    <section className={styles.panel} aria-label="Respaldo e importación de progreso">
      <div className={styles.inner}>
        <div className={styles.topRow}>
          <div>
            <h2 className={styles.title}>Respaldo local (IndexedDB ↔ JSON v1)</h2>
            <span className={styles.meta}>
              Última exportación:{' '}
              {ultimaExportacion
                ? new Date(ultimaExportacion).toLocaleString('es-CL')
                : 'Aún no has exportado un respaldo'}
            </span>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            Cerrar
          </button>
        </div>

        {mostrarRecordatorio && (
          <div className={styles.reminder} role="status">
            Han pasado 7 días o más desde tu última exportación. Descarga un respaldo JSON para
            proteger tu progreso FSRS y tus apuntes locales.
          </div>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => void handleExport()}
            disabled={ocupado}
          >
            Exportar progreso (.json)
          </button>

          <label className={styles.fileLabel}>
            Importar respaldo (.json)
            <input
              type="file"
              accept="application/json,.json"
              className={styles.fileInput}
              onChange={(e) => void handleFileChange(e)}
              disabled={ocupado}
            />
          </label>
        </div>

        {estado && (
          <p
            className={estado.tipo === 'ok' ? styles.statusOk : styles.statusError}
            role={estado.tipo === 'error' ? 'alert' : 'status'}
          >
            {estado.mensaje}
          </p>
        )}
      </div>
    </section>
  );
}
