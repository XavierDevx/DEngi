export interface SmokeRunResult {
  value: string;
  initMs: number;
  execMs: number;
  engineLabel: string;
  detail?: string;
}

export interface SmokeEngines {
  runSqlSmoke: () => Promise<SmokeRunResult>;
  runPythonSmoke: () => Promise<SmokeRunResult>;
}
