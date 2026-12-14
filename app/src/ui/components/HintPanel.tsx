import { useEffect, useId, useState } from 'react';
import styles from './HintPanel.module.css';

export interface HintPanelProps {
  pistas: string[];
  itemId?: string;
}

export function HintPanel({ pistas, itemId }: HintPanelProps) {
  const inputId = useId();
  const [intento, setIntento] = useState('');
  const [reveladas, setReveladas] = useState(0);
  const [mostrarAviso, setMostrarAviso] = useState(false);

  useEffect(() => {
    setIntento('');
    setReveladas(0);
    setMostrarAviso(false);
  }, [itemId]);

  if (pistas.length === 0) {
    return null;
  }

  const todasReveladas = reveladas >= pistas.length;

  const handleVerPista = () => {
    if (intento.trim().length === 0) {
      setMostrarAviso(true);
      return;
    }
    setMostrarAviso(false);
    setReveladas((actual) => Math.min(actual + 1, pistas.length));
  };

  return (
    <section className={styles.panel} aria-label="Pistas graduadas">
      <div className={styles.header}>
        <h3 className={styles.title}>Pistas graduadas</h3>
        <span className={styles.counter}>
          {reveladas}/{pistas.length}
        </span>
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor={inputId} className={styles.label}>
          Tu intento (compromiso previo antes de pedir pista)
        </label>
        <textarea
          id={inputId}
          className={styles.textarea}
          value={intento}
          onChange={(e) => {
            setIntento(e.target.value);
            if (mostrarAviso && e.target.value.trim().length > 0) {
              setMostrarAviso(false);
            }
          }}
          placeholder="Escribe tu razonamiento o hipótesis antes de revelar una pista..."
        />
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={handleVerPista}
          disabled={todasReveladas}
        >
          {todasReveladas
            ? 'Todas las pistas reveladas'
            : `Ver pista ${reveladas + 1} de ${pistas.length}`}
        </button>
      </div>

      {mostrarAviso && (
        <p className={styles.warning} role="alert">
          Primero escribe un intento breve antes de revelar una pista.
        </p>
      )}

      {reveladas > 0 && (
        <ol className={styles.hintList}>
          {pistas.slice(0, reveladas).map((pista, indice) => (
            <li key={`${itemId ?? 'pista'}-${indice}`} className={styles.hintItem}>
              <span className={styles.hintTag}>Pista {indice + 1}</span>
              {pista}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
