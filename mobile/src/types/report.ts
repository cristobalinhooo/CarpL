/**
 * Mirror en TypeScript de `docs/technical-spec/contracts/report-json.schema.ts`
 * (v1.1.0, fuente de verdad del shape de `reportJson`) — no hay forma de
 * importar `docs/` directamente desde `mobile/`, mismo criterio que ya
 * usa el propio backend (`AiReportContent` en
 * `backend/src/ai/ai-provider.interface.ts` es su propio mirror del
 * mismo contrato). Sin lógica de mapeo a español ni de UI acá — eso es
 * de una fase futura.
 *
 * `Report` tipa además la fila completa que devuelve la API: confirmado
 * leyendo `backend/src/reports/reports.controller.ts` y
 * `reports.service.ts` que no hay ningún DTO/interceptor transformando
 * la respuesta — el controller devuelve el modelo Prisma `Report` tal
 * cual. Los nombres de campo son camelCase (los `@map(...)` de
 * `schema.prisma` solo renombran la columna en la base de datos, no la
 * propiedad del objeto), y `generatedAt` llega como string ISO 8601
 * (serialización JSON estándar de un `DateTime` de Prisma), no como
 * `Date`.
 *
 * Reglas no negociables reflejadas acá (Decisions Log):
 * - D-001: nunca un porcentaje/número de confianza expuesto — por eso
 *   no existe ningún campo `confidence` en este archivo.
 * - D-014: sin ningún campo de PDF/descarga/exportación.
 * - `compatibility`/`urgency.level` quedan como los enums tal cual el
 *   backend los define — la traducción a texto/emoji es de UI, no de
 *   este tipo.
 */

export type UrgencyLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export type EvidenceCompatibility =
  | 'VERY_COMPATIBLE'
  | 'COMPATIBLE'
  | 'PARTIALLY_COMPATIBLE'
  | 'LOW_COMPATIBILITY'
  | 'INSUFFICIENT_EVIDENCE';

export type EvidenceFileType = 'IMAGE' | 'VIDEO' | 'AUDIO';

export interface EvidenceReference {
  evidenceId: string | null;
  description: string;
}

export interface ReportHypothesis {
  hypothesisId: string;
  name: string;
  whatIsIt: string;
  whyItMightBeHappening: string;
  compatibility: EvidenceCompatibility;
  supportingEvidence: EvidenceReference[];
  contradictingEvidence: EvidenceReference[];
  missingInformation: string[];
  likelyPartsInvolved: string[];
}

export interface EvidenceConsidered {
  vehicle: {
    brand: string;
    model: string;
    year: number;
    autoRetrieved: boolean;
  };
  symptoms: string[];
  filesAnalyzed: {
    evidenceId: string;
    type: EvidenceFileType;
    summary: string | null;
  }[];
  identifiedVariables: { name: string; value: string }[];
}

export interface CostEstimate {
  available: boolean;
  approximateRange?: { min: number; max: number; currency: string };
  relativeLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  disclaimer?: string;
}

export interface RepairTimeEstimate {
  available: boolean;
  approximateRange?: { min: number; max: number; unit: 'hours' };
  relativeLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  disclaimer?: string;
}

export interface ReferencedDocument {
  documentId: string;
  chunkId: string;
  title: string;
  sourceType: string;
  citedIn: string;
}

export interface ReportJson {
  schemaVersion: string;
  summary: string;
  urgency: {
    level: UrgencyLevel;
    explanation: string;
    safetyWarning?: string;
  };
  hypotheses: ReportHypothesis[];
  evidenceConsidered: EvidenceConsidered;
  whatToCheckFirst: string[];
  costEstimate: CostEstimate;
  estimatedRepairTime: RepairTimeEstimate;
  limitations: string[];
  referencedDocuments: ReferencedDocument[];
  simplifiedExplanation: string;
  flags: {
    insufficientEvidence: boolean;
    contradictoryEvidence: boolean;
    multipleIndependentProblems: boolean;
  };
  /** Duplica report_version/generated_at (ya columnas propias de
   *  `Report`, ver más abajo) para que el JSON sea auto-descriptivo si
   *  se exporta o comparte suelto — intencional, no redundancia a
   *  limpiar (ver comentario del schema fuente). */
  traceability: {
    generatedByModel: string;
    generatedAt: string;
    reportVersion: number;
  };
}

/** Fila completa de `Reports` (modelo Prisma `Report`,
 *  `backend/prisma/schema.prisma`). */
export interface Report {
  id: string;
  investigationId: string;
  reportVersion: number;
  reportJson: ReportJson;
  generatedByModel: string;
  generatedAt: string;
  isLatest: boolean;
}
