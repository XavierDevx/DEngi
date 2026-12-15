import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cargarContenidoPublicado, type ContenidoCompilado, type EjercicioContenido } from '../content';
import {
  actualizarRacha,
  dominioConcepto,
  formatearFechaDiaUtc,
  necesitaRecordatorioExportacion,
  revisar,
  sesionDeHoy,
  type Calificacion,
  type EstadoItem,
  type ItemEstudio,
} from '../domain';
import { runSqlSmoke as defaultRunSqlSmoke } from '../engines/duckdbSmoke';
import { runPythonSmoke as defaultRunPythonSmoke } from '../engines/pyodideSmoke';
import type { SmokeEngines } from '../engines/types';
import {
  abrirAlmacen,
  deserializarEstado,
  exportar,
  importar,
  type Almacen,
  type MetadatosUsuario,
  type RegistroApunte,
} from '../storage';
import { AppFooter } from './components/AppFooter';
import { AppHeader, type AppView } from './components/AppHeader';
import { BackupPanel } from './components/BackupPanel';
import { ConceptDagMap } from './components/ConceptDagMap';
import { DailySessionView, type ItemColaSesion } from './components/DailySessionView';
import { GlossaryView } from './components/GlossaryView';
import { NotesView } from './components/NotesView';
import { PythonLabView } from './components/PythonLabView';
import { SqlLabView } from './components/SqlLabView';
import { WasmDiagnosticsView } from './components/WasmDiagnosticsView';
import { applyTheme, getInitialTheme, subscribeThemeSync, toggleTheme, type ThemeMode } from './theme';
import styles from './App.module.css';

interface AppProps {
  engines?: SmokeEngines;
  contenidoInicial?: ContenidoCompilado;
  initialView?: AppView;
}

const defaultEngines: SmokeEngines = {
  runSqlSmoke: defaultRunSqlSmoke,
  runPythonSmoke: defaultRunPythonSmoke,
};

const META_VACIA: MetadatosUsuario = {
  fechasSesion: [],
  ultimaExportacion: null,
  disparadorHabito: '',
};

function construirColaDiaria(
  contenido: ContenidoCompilado,
  estados: Map<string, EstadoItem>,
  ahora: Date,
): ItemColaSesion[] {
  const disponibles = contenido.ejercicios.filter(
    (e) => e.tipo === 'pregunta' || e.tipo === 'sql' || e.tipo === 'python',
  );
  const ejerciciosPorId = new Map(disponibles.map((e) => [e.id, e]));
  const items: ItemEstudio[] = disponibles.map((e) => ({
    id: e.id,
    conceptoId: e.concepto,
    tipo: e.tipo,
  }));

  const sesion = sesionDeHoy(
    {
      conceptos: contenido.conceptos,
      items,
      estados,
    },
    ahora,
  );

  const cola: ItemColaSesion[] = [];
  for (const item of sesion.repasos) {
    const ej = ejerciciosPorId.get(item.id);
    if (ej) cola.push({ ejercicio: ej, categoria: 'Repaso' });
  }
  for (const item of sesion.ejercicios) {
    const ej = ejerciciosPorId.get(item.id);
    if (ej) cola.push({ ejercicio: ej, categoria: 'Ejercicio' });
  }
  for (const item of sesion.nuevos) {
    const ej = ejerciciosPorId.get(item.id);
    if (ej) cola.push({ ejercicio: ej, categoria: 'Nuevo' });
  }
  return cola;
}

function construirRondaExtra(
  contenido: ContenidoCompilado,
  estados: Map<string, EstadoItem>,
): ItemColaSesion[] {
  const disponibles = contenido.ejercicios.filter(
    (e) => e.tipo === 'pregunta' || e.tipo === 'sql' || e.tipo === 'python',
  );
  const noVistas: EjercicioContenido[] = [];
  const vistas: EjercicioContenido[] = [];

  for (const ej of disponibles) {
    if (!estados.has(ej.id)) {
      noVistas.push(ej);
    } else {
      vistas.push(ej);
    }
  }

  const ordenadas = [...noVistas, ...vistas].slice(0, 6);
  return ordenadas.map((ejercicio) => ({
    ejercicio,
    categoria: estados.has(ejercicio.id) ? 'Práctica extra' : 'Nuevo',
  }));
}

function descargarJson(nombreArchivo: string, contenido: string): void {
  const blob = new Blob([contenido], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo;
  link.click();
  URL.revokeObjectURL(url);
}

export function App({ engines, contenidoInicial, initialView }: AppProps) {
  const resolvedEngines = engines ?? defaultEngines;
  const resolvedInitialView: AppView = initialView ?? (engines ? 'diagnostico' : 'sesion');

  const contenido = useMemo(
    () => contenidoInicial ?? cargarContenidoPublicado(),
    [contenidoInicial],
  );

  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [activeView, setActiveView] = useState<AppView>(resolvedInitialView);
  const [backupOpen, setBackupOpen] = useState(false);

  const almacenRef = useRef<Almacen | null>(null);
  const [errorAlmacen, setErrorAlmacen] = useState<string | null>(null);
  const [cargando, setCargando] = useState(resolvedInitialView !== 'diagnostico');

  const [estados, setEstados] = useState<Map<string, EstadoItem>>(() => new Map());
  const [apuntes, setApuntes] = useState<RegistroApunte[]>([]);
  const [meta, setMeta] = useState<MetadatosUsuario>(META_VACIA);
  const [colaSesion, setColaSesion] = useState<ItemColaSesion[]>([]);
  const [completadosHoy, setCompletadosHoy] = useState(0);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => subscribeThemeSync(setTheme), []);

  const recargarDesdeAlmacen = useCallback(
    async (db: Almacen, reconstruirCola: boolean) => {
      const [listaEstados, listaApuntes, metaUsuario] = await Promise.all([
        db.listarEstados(),
        db.listarApuntes(),
        db.obtenerMeta(),
      ]);
      const mapaEstados = new Map<string, EstadoItem>();
      for (const reg of listaEstados) {
        mapaEstados.set(reg.id, deserializarEstado(reg.estado));
      }
      setEstados(mapaEstados);
      setApuntes(listaApuntes);
      setMeta(metaUsuario);
      if (reconstruirCola) {
        setColaSesion(construirColaDiaria(contenido, mapaEstados, new Date()));
      }
    },
    [contenido],
  );

  useEffect(() => {
    if (resolvedInitialView === 'diagnostico' && engines) {
      return;
    }

    let cancelado = false;
    void abrirAlmacen()
      .then(async (db) => {
        if (cancelado) {
          await db.cerrar();
          return;
        }
        almacenRef.current = db;
        await recargarDesdeAlmacen(db, true);
        if (!cancelado) {
          setCargando(false);
        }
      })
      .catch((err) => {
        if (!cancelado) {
          setErrorAlmacen(err instanceof Error ? err.message : String(err));
          setColaSesion(construirColaDiaria(contenido, new Map(), new Date()));
          setCargando(false);
        }
      });

    return () => {
      cancelado = true;
      if (almacenRef.current) {
        void almacenRef.current.cerrar();
        almacenRef.current = null;
      }
    };
  }, [contenido, engines, recargarDesdeAlmacen, resolvedInitialView]);

  const conceptosPorId = useMemo(
    () => new Map(contenido.conceptos.map((c) => [c.id, c])),
    [contenido.conceptos],
  );

  const apuntesPorConcepto = useMemo(
    () => new Map(apuntes.map((a) => [a.conceptoId, a.contenido])),
    [apuntes],
  );

  const dominiosPorConcepto = useMemo(() => {
    const ahora = new Date();
    const mapa = new Map<string, number>();
    for (const concepto of contenido.conceptos) {
      const ids = contenido.ejercicios
        .filter((e) => e.concepto === concepto.id)
        .map((e) => e.id);
      mapa.set(concepto.id, dominioConcepto(ids, estados, ahora));
    }
    return mapa;
  }, [contenido.conceptos, contenido.ejercicios, estados]);

  const ejerciciosSqlPublicados = useMemo(
    () => contenido.ejercicios.filter((e) => e.tipo === 'sql'),
    [contenido.ejercicios],
  );

  const ejerciciosPythonPublicados = useMemo(
    () => contenido.ejercicios.filter((e) => e.tipo === 'python'),
    [contenido.ejercicios],
  );

  const racha = useMemo(() => actualizarRacha(meta.fechasSesion, new Date()), [meta.fechasSesion]);

  const mostrarRecordatorioExportacion = useMemo(
    () => necesitaRecordatorioExportacion(meta.ultimaExportacion, new Date()),
    [meta.ultimaExportacion],
  );

  const handleCalificar = async (ejercicioId: string, nota: Calificacion) => {
    const ahora = new Date();
    const estadoPrevio = estados.get(ejercicioId) ?? null;
    const nuevoEstado = revisar(estadoPrevio, nota, ahora);

    const siguienteEstados = new Map(estados);
    siguienteEstados.set(ejercicioId, nuevoEstado);
    setEstados(siguienteEstados);
    setCompletadosHoy((prev) => prev + 1);

    const fechaHoy = formatearFechaDiaUtc(ahora);
    if (almacenRef.current) {
      await almacenRef.current.guardarEstadoItem(ejercicioId, nuevoEstado);
      const nuevaMeta = await almacenRef.current.registrarSesionHoy(fechaHoy);
      setMeta(nuevaMeta);
    } else {
      setMeta((prev) => ({
        ...prev,
        fechasSesion: Array.from(new Set([...prev.fechasSesion, fechaHoy])).sort(),
      }));
    }
  };

  const handleGuardarApunte = async (conceptoId: string, contenidoApunte: string) => {
    const ahora = new Date();
    if (almacenRef.current) {
      await almacenRef.current.guardarApunte(conceptoId, contenidoApunte, ahora);
      const actualizados = await almacenRef.current.listarApuntes();
      setApuntes(actualizados);
    } else {
      setApuntes((prev) => {
        const resto = prev.filter((a) => a.conceptoId !== conceptoId);
        return [
          ...resto,
          { conceptoId, contenido: contenidoApunte, actualizadoEn: ahora.toISOString() },
        ].sort((a, b) => a.conceptoId.localeCompare(b.conceptoId));
      });
    }
  };

  const handleGuardarHabito = async (texto: string) => {
    const nuevaMeta: MetadatosUsuario = { ...meta, disparadorHabito: texto };
    setMeta(nuevaMeta);
    if (almacenRef.current) {
      await almacenRef.current.guardarMeta(nuevaMeta);
    }
  };

  const handleExportar = async () => {
    const db = almacenRef.current;
    if (!db) {
      throw new Error('IndexedDB no está disponible para exportar.');
    }
    const ahora = new Date();
    const respaldo = await exportar(db, ahora);
    const fecha = formatearFechaDiaUtc(ahora);
    descargarJson(`dengi-progreso-${fecha}.json`, `${JSON.stringify(respaldo, null, 2)}\n`);
    const nuevaMeta = await db.registrarExportacion(ahora);
    setMeta(nuevaMeta);
  };

  const handleImportar = async (contenidoJson: string) => {
    const db = almacenRef.current;
    if (!db) {
      throw new Error('IndexedDB no está disponible para importar.');
    }
    await importar(db, contenidoJson);
    await recargarDesdeAlmacen(db, true);
  };

  const handleIniciarRondaExtra = () => {
    setColaSesion(construirRondaExtra(contenido, estados));
  };

  return (
    <div className={styles.shell}>
      <AppHeader
        activeView={activeView}
        onSelectView={setActiveView}
        racha={racha}
        mostrarRecordatorioExportacion={mostrarRecordatorioExportacion}
        onToggleBackup={() => setBackupOpen((prev) => !prev)}
        theme={theme}
        onToggleTheme={() => setTheme((curr) => toggleTheme(curr))}
      />

      {errorAlmacen && (
        <div
          role="alert"
          style={{
            padding: '0.75rem 1.25rem',
            borderBottom: '1px solid var(--brand-crimson)',
            background: 'color-mix(in srgb, var(--brand-crimson) 12%, var(--bg-canvas))',
            color: 'var(--brand-crimson)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.84rem',
          }}
        >
          [ERROR] {errorAlmacen}
        </div>
      )}

      {backupOpen && (
        <BackupPanel
          ultimaExportacion={meta.ultimaExportacion}
          mostrarRecordatorio={mostrarRecordatorioExportacion}
          onExportar={handleExportar}
          onImportar={handleImportar}
          onClose={() => setBackupOpen(false)}
        />
      )}

      <main>
        {activeView === 'diagnostico' && <WasmDiagnosticsView engines={resolvedEngines} />}

        {activeView === 'sesion' &&
          (cargando ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Cargando sesión de hoy...
            </div>
          ) : (
            <DailySessionView
              cola={colaSesion}
              conceptosPorId={conceptosPorId}
              dominiosPorConcepto={dominiosPorConcepto}
              apuntesPorConcepto={apuntesPorConcepto}
              racha={racha}
              completadosHoy={completadosHoy}
              disparadorHabito={meta.disparadorHabito}
              onCalificar={handleCalificar}
              onGuardarApunte={handleGuardarApunte}
              onGuardarHabito={handleGuardarHabito}
              onIniciarRondaExtra={handleIniciarRondaExtra}
              onIrAlMapa={() => setActiveView('mapa')}
            />
          ))}

        {activeView === 'sql' && (
          <SqlLabView
            ejerciciosSql={ejerciciosSqlPublicados}
            conceptosPorId={conceptosPorId}
            dominiosPorConcepto={dominiosPorConcepto}
            onCalificar={handleCalificar}
          />
        )}

        {activeView === 'python' && (
          <PythonLabView
            ejerciciosPython={ejerciciosPythonPublicados}
            conceptosPorId={conceptosPorId}
            dominiosPorConcepto={dominiosPorConcepto}
            onCalificar={handleCalificar}
          />
        )}

        {activeView === 'mapa' && (
          <ConceptDagMap
            conceptos={contenido.conceptos}
            ejercicios={contenido.ejercicios}
            estados={estados}
            dominios={dominiosPorConcepto}
          />
        )}

        {activeView === 'glosario' && <GlossaryView />}

        {activeView === 'apuntes' && (
          <NotesView
            conceptos={contenido.conceptos}
            apuntes={apuntes}
            onGuardarApunte={handleGuardarApunte}
          />
        )}
      </main>

      <AppFooter />
    </div>
  );
}
