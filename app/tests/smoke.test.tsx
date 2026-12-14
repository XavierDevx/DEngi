import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PYODIDE_CDN_URL, PYODIDE_VERSION } from '../src/engines/pyodideSmoke';
import { App } from '../src/ui/App';

describe('Fase 0 — Página de humo DEngi (DuckDB WASM + Pyodide)', () => {
  it('fija la versión y URL de CDN oficial de Pyodide', () => {
    expect(PYODIDE_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(PYODIDE_CDN_URL).toBe(`https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`);
  });

  it('renderiza ambos botones de prueba y muestra [PASS] con 42 al ejecutar DuckDB WASM', async () => {
    const runSqlSmoke = vi.fn().mockResolvedValue({
      value: '42',
      initMs: 320,
      execMs: 12,
      engineLabel: 'DuckDB WASM (eh)',
    });
    const runPythonSmoke = vi.fn().mockResolvedValue({
      value: '2',
      initMs: 850,
      execMs: 5,
      engineLabel: `Pyodide v${PYODIDE_VERSION}`,
    });

    render(<App engines={{ runSqlSmoke, runPythonSmoke }} />);

    expect(screen.getByRole('button', { name: /SELECT 42/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /1 \+ 1/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /SELECT 42/i }));

    await waitFor(() => {
      expect(screen.getByTestId('sql-console')).toHaveTextContent('[PASS]');
      expect(screen.getByTestId('sql-console')).toHaveTextContent('42');
    });
    expect(runSqlSmoke).toHaveBeenCalledTimes(1);
  });

  it('muestra [PASS] con 2 al ejecutar Pyodide y muestra error legible si un motor falla', async () => {
    const runSqlSmoke = vi.fn().mockRejectedValue(new Error('WASM bloqueado por política'));
    const runPythonSmoke = vi.fn().mockResolvedValue({
      value: '2',
      initMs: 910,
      execMs: 4,
      engineLabel: `Pyodide v${PYODIDE_VERSION}`,
    });

    render(<App engines={{ runSqlSmoke, runPythonSmoke }} />);

    fireEvent.click(screen.getByRole('button', { name: /1 \+ 1/i }));
    await waitFor(() => {
      expect(screen.getByTestId('python-console')).toHaveTextContent('[PASS]');
      expect(screen.getByTestId('python-console')).toHaveTextContent('2');
    });

    fireEvent.click(screen.getByRole('button', { name: /SELECT 42/i }));
    await waitFor(() => {
      expect(screen.getByTestId('sql-console')).toHaveTextContent('WASM bloqueado por política');
    });
  });
});
