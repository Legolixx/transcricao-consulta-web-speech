// Pipeline único de processamento do ditado (final e prévia interim).
// Ordem importa:
// 1. Seções primeiro — "sessão queixa" vira título antes de qualquer
//    pontuação/correção mexer no comando.
// 2. Comandos de pontuação ("vírgula", "ponto final"...).
// 3. Correções clínicas gerais + da especialidade.
// 4. Anonimização, protegendo as linhas de título de seção
//    (senão "Humor e afeto:" poderia ser mascarado como nome próprio).
// 5. Capitalização das frases.

import {
  applyPunctuationCommands,
  capitalizeSentences,
} from "@/lib/punctuationCommands";
import { applyMedicalCorrections } from "@/lib/medicalCorrections";
import { anonymizeText } from "@/lib/anonymize";
import { applySectionCommands, type SpecialtySetup } from "@/lib/specialties";

export interface ProcessedText {
  text: string;
  deleteLastSentence: boolean;
  anonymizedReplacements: number;
}

export function processTranscript(
  raw: string,
  setup: SpecialtySetup,
  anonymizeEnabled: boolean
): ProcessedText {
  const sectioned = applySectionCommands(raw, setup);
  const { text: punctuated, deleteLastSentence } =
    applyPunctuationCommands(sectioned);
  // Correções e anonimização linha a linha, pulando títulos de seção
  // (senão "Queixa principal:" vira "QP:" e "Humor e afeto:" pode ser
  // mascarado como nome próprio).
  const titles = new Set(setup.sections.map((s) => `${s.title}:`));
  let anonymizedReplacements = 0;
  const processed = punctuated
    .split("\n")
    .map((line) => {
      if (titles.has(line.trim())) return line;
      let result = applyMedicalCorrections(line, setup.corrections);
      if (anonymizeEnabled) {
        const anonymized = anonymizeText(result);
        anonymizedReplacements += anonymized.replacements;
        result = anonymized.text;
      }
      return result;
    })
    .join("\n");

  // Linha em branco antes de cada título (exceto o primeiro).
  const withSpacing = processed
    .split("\n")
    .flatMap((line, index) =>
      index > 0 && titles.has(line.trim()) ? ["", line] : [line]
    )
    .join("\n");
  const finalText = capitalizeSentences(withSpacing)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { text: finalText, deleteLastSentence, anonymizedReplacements };
}
