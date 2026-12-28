// Correções de vocabulário clínico e unidades.
// A Web Speech API não aceita vocabulário customizado de verdade,
// então corrigimos o texto depois do reconhecimento.

export interface Correction {
  pattern: RegExp;
  replacement: string;
}

export const MEDICAL_CORRECTIONS: Correction[] = [
  // Pressão arterial: "120 por 80" -> "120/80 mmHg"
  { pattern: /\b(\d{2,3})\s+por\s+(\d{2,3})\b/g, replacement: "$1/$2 mmHg" },
  { pattern: /\bmmhg\b/gi, replacement: "mmHg" },
  { pattern: /\bmilímetros de mercúrio\b/gi, replacement: "mmHg" },

  // Unidades de dose
  { pattern: /\bmiligramas?\b/gi, replacement: "mg" },
  { pattern: /\bmicrogramas?\b/gi, replacement: "mcg" },
  { pattern: /\bgramas?\b/gi, replacement: "g" },
  { pattern: /\bmililitros?\b/gi, replacement: "mL" },
  { pattern: /\blitros?\b/gi, replacement: "L" },
  { pattern: /\bgraus celsius\b/gi, replacement: "°C" },
  { pattern: /\bbatimentos por minuto\b/gi, replacement: "bpm" },
  { pattern: /\brespirações por minuto\b/gi, replacement: "irpm" },
  { pattern: /\bsaturação de oxigênio\b/gi, replacement: "SpO2" },

  // Siglas frequentes em consulta
  { pattern: /\bpressão arterial\b/gi, replacement: "PA" },
  { pattern: /\bfrequência cardíaca\b/gi, replacement: "FC" },
  { pattern: /\bfrequência respiratória\b/gi, replacement: "FR" },
  { pattern: /\btemperatura corporal\b/gi, replacement: "Tax" },
  { pattern: /\bqueixa principal\b/gi, replacement: "QP" },
  { pattern: /\bhistória da doença atual\b/gi, replacement: "HDA" },
  { pattern: /\bexame físico\b/gi, replacement: "EF" },
  { pattern: /\bdiagnóstico\b/gi, replacement: "diagnóstico" },

  // Erros comuns de reconhecimento em termos clínicos
  { pattern: /\bhipertensão arterial sistêmica\b/gi, replacement: "HAS" },
  { pattern: /\bdiabetes mellitus\b/gi, replacement: "DM" },
  { pattern: /\bdipirona\b/gi, replacement: "dipirona" },
  { pattern: /\bparacetamol\b/gi, replacement: "paracetamol" },
  { pattern: /\bibuprofeno\b/gi, replacement: "ibuprofeno" },
  { pattern: /\bamoxicilina\b/gi, replacement: "amoxicilina" },
];

/** Termos clínicos exibidos como referência rápida na tela. */
export const MEDICAL_TERMS: { term: string; hint: string }[] = [
  { term: "120/80 mmHg", hint: 'diga "cento e vinte por oitenta"' },
  { term: "500 mg", hint: 'diga "quinhentos miligramas"' },
  { term: "SpO2 98%", hint: 'diga "saturação de oxigênio noventa e oito por cento"' },
  { term: "PA / FC / FR", hint: "pressão arterial, frequência cardíaca/respiratória" },
  { term: "QP / HDA / EF", hint: "queixa principal, história da doença atual, exame físico" },
  { term: "HAS / DM", hint: "hipertensão arterial sistêmica, diabetes mellitus" },
];

/**
 * Aplica as correções gerais + as extras da especialidade escolhida
 * (lib/specialties.ts) a um trecho de texto.
 */
export function applyMedicalCorrections(
  text: string,
  extraCorrections: Correction[] = []
): string {
  let result = text;
  for (const { pattern, replacement } of [...MEDICAL_CORRECTIONS, ...extraCorrections]) {
    result = result.replace(pattern, replacement);
  }
  // "98 por cento" -> "98%" (depois da regra de PA, para não conflitar)
  result = result.replace(/\b(\d+)\s+por\s+cento\b/gi, "$1%");
  return result;
}
