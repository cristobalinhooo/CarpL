import { apiFetch } from './client';
import type { Report } from '@/types/report';

// Re-exportado tal cual desde `@/types/report` (mirror del contrato,
// ver ese archivo) para no romper a quienes ya importan estos tipos
// desde `@/api/reports` (`use-reports-api.ts`, `report.tsx`).
export type {
  UrgencyLevel,
  EvidenceCompatibility,
  EvidenceFileType,
  EvidenceReference,
  ReportHypothesis,
  EvidenceConsidered,
  CostEstimate,
  RepairTimeEstimate,
  ReferencedDocument,
  ReportJson,
  Report,
} from '@/types/report';

export interface RequestAnalysisResult {
  jobId: string;
}

/**
 * Tipado 1:1 contra `backend/src/reports/reports.controller.ts`, las 2
 * rutas que el mapa de pantallas usa hoy (D-025/D-032) — sin
 * `listReports`/`getReportVersion`: esa superficie (historial de
 * versiones) se decidió explícitamente no construirla (D-025 punto 1),
 * y se agregó por error en una tarea previa sin revisar esa decisión.
 * Ninguna de las dos hace manejo especial de un 404: mismo criterio que
 * el resto de `mobile/src/api/*.ts` (p. ej. `investigations.ts
 * findOne`) — un 404 esperado (sin informe todavía) se propaga igual
 * que cualquier otro estado no-ok, como `ApiError`. Distinguir
 * "esperado" de "error real" es responsabilidad de quien llama, no de
 * esta capa (ningún archivo de `api/` hoy hace ese chequeo por
 * `statusCode` — solo los hooks `use-*-api.ts` lo hacen, y únicamente
 * para 401 → logout).
 */
export function requestAnalysis(
  investigationId: string,
  accessToken: string,
): Promise<RequestAnalysisResult> {
  return apiFetch(`/investigations/${investigationId}/report`, {
    method: 'POST',
    accessToken,
  });
}

export function getLatest(
  investigationId: string,
  accessToken: string,
): Promise<Report> {
  return apiFetch(`/investigations/${investigationId}/report`, { accessToken });
}
