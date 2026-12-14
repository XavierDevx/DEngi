import { useEffect, useMemo, useState } from 'react';
import type { ConceptoContenido } from '../../content';
import { buscarApuntes, formatearApunteMarkdown, type RegistroApunte } from '../../storage';
import styles from './NotesView.module.css';

export interface NotesViewProps {
  conceptos: ConceptoContenido[];
  apuntes: RegistroApunte[];
  onGuardarApunte: (conceptoId: string, contenido: string) => Promise<void>;
}

function descargarMarkdown(nombreArchivo: string, contenido: string): void {
  const blob = new Blob([contenido], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo;
  link.click();
  URL.revokeObjectURL(url);
}

export function NotesView({ conceptos, apuntes, onGuardarApunte }: NotesViewProps) {
  const [consulta, setConsulta] = useState('');
  const [seleccionado, setSeleccionado] = useState<string>(conceptos[0]?.id ?? '');
  const [borrador, setBorrador] = useState('');
  const [guardado, setGuardado] = useState(false);

  const conceptosPorId = useMemo(
    () => new Map(conceptos.map((c) => [c.id, c])),
    [conceptos],
  );

  const apuntesPorId = useMemo(
    () => new Map(apuntes.map((a) => [a.conceptoId, a])),
    [apuntes],
  );

  const apuntesFiltrados = useMemo(() => buscarApuntes(apuntes, consulta), [apuntes, consulta]);

  const idsVisibles = useMemo(() => {
    if (consulta.trim().length === 0) {
      const todos = new Set<string>([
        ...conceptos.map((c) => c.id),
        ...apuntes.map((a) => a.conceptoId),
      ]);
      return Array.from(todos);
    }
    return apuntesFiltrados.map((a) => a.conceptoId);
  }, [consulta, conceptos, apuntes, apuntesFiltrados]);

  useEffect(() => {
    if (!seleccionado && idsVisibles.length > 0) {
      setSeleccionado(idsVisibles[0] ?? '');
    }
  }, [idsVisibles, seleccionado]);

  useEffect(() => {
    const actual = apuntesPorId.get(seleccionado);
    setBorrador(actual?.contenido ?? '');
    setGuardado(false);
  }, [seleccionado, apuntesPorId]);

  const conceptoActivo = conceptosPorId.get(seleccionado);
  const apunteActivo = apuntesPorId.get(seleccionado);

  const handleExportarUno = () => {
    if (!seleccionado) return;
    const registro: RegistroApunte = apunteActivo ?? {
      conceptoId: seleccionado,
      contenido: borrador,
      actualizadoEn: new Date().toISOString(),
    };
    const md = formatearApunteMarkdown(registro, conceptoActivo?.titulo);
    descargarMarkdown(`${seleccionado}.md`, md);
  };

  const handleExportarTodos = () => {
    if (apuntes.length === 0) return;
    const combinado = apuntes
      .map((a) => formatearApunteMarkdown(a, conceptosPorId.get(a.conceptoId)?.titulo))
      .join('\n---\n\n');
    descargarMarkdown('dengi-apuntes.md', combinado);
  };

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <h1 className={styles.title}>Apuntes personales (Markdown local)</h1>
        <button
          type="button"
          className={styles.exportBtn}
          onClick={handleExportarTodos}
          disabled={apuntes.length === 0}
        >
          Exportar todos (.md)
        </button>
      </div>

      <div className={styles.searchRow}>
        <input
          type="search"
          className={styles.searchInput}
          aria-label="Buscar en apuntes"
          placeholder="Buscar por concepto o palabra clave (ej. IS NULL, COUNT)..."
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
        />
      </div>

      <div className={styles.layout}>
        <div className={styles.list} role="list">
          {idsVisibles.length === 0 ? (
            <div className={styles.emptyMsg}>
              No se encontraron apuntes que coincidan con &ldquo;{consulta}&rdquo;.
            </div>
          ) : (
            idsVisibles.map((id) => {
              const concepto = conceptosPorId.get(id);
              const apunte = apuntesPorId.get(id);
              return (
                <button
                  key={id}
                  type="button"
                  className={`${styles.itemBtn} ${
                    seleccionado === id ? styles.itemBtnActive : ''
                  }`}
                  onClick={() => setSeleccionado(id)}
                >
                  <span className={styles.itemTitle}>
                    {concepto ? concepto.titulo : id}
                  </span>
                  <span className={styles.itemPreview}>
                    {apunte && apunte.contenido.trim().length > 0
                      ? apunte.contenido
                      : 'Sin apuntes aún'}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <section className={styles.editorCard} aria-label="Editor de apunte Markdown">
          <div className={styles.editorHeader}>
            <h2 className={styles.editorTitle}>
              {conceptoActivo ? `${conceptoActivo.titulo} (${seleccionado})` : seleccionado}
            </h2>
            <button
              type="button"
              className={styles.exportBtn}
              onClick={handleExportarUno}
              disabled={!seleccionado}
            >
              Exportar .md
            </button>
          </div>

          <textarea
            className={styles.editorArea}
            aria-label="Contenido Markdown del apunte"
            value={borrador}
            onChange={(e) => {
              setBorrador(e.target.value);
              setGuardado(false);
            }}
            placeholder="Escribe tus apuntes en Markdown. Viven solo en IndexedDB y en tus archivos exportados."
          />

          <div className={styles.editorFooter}>
            <button
              type="button"
              className={styles.saveBtn}
              onClick={async () => {
                if (!seleccionado) return;
                await onGuardarApunte(seleccionado, borrador);
                setGuardado(true);
              }}
              disabled={!seleccionado}
            >
              Guardar apunte
            </button>
            {guardado && <span className={styles.savedMsg}>[PASS] Guardado en IndexedDB</span>}
          </div>
        </section>
      </div>
    </div>
  );
}
