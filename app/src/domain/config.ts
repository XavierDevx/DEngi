/**
 * Constantes provisorias del motor de dominio y motores de ejecución.
 * Se ajustan con datos reales tras usar la aplicación en Fase 2+.
 */
export const UMBRAL_HABILITACION = 60;

export const CUOTA_SESION = {
  maxRepasos: 5,
  maxEjercicios: 1,
  maxNuevos: 1,
} as const;

export const DIAS_PAUSA_RACHA_POR_SEMANA = 1;
export const DIAS_RECORDATORIO_EXPORTACION = 7;
export const TOLERANCIA_NUMERICA_SQL = 1e-9;
export const TIEMPO_MAX_PYTHON_MS = 5000;

export const FSRS_CONFIG = {
  enable_fuzz: false,
} as const;
