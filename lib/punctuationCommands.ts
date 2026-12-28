// Comandos de pontuação falados durante o ditado.
// Ex.: "paciente relata dor vírgula febre ponto final" -> "Paciente relata dor, febre."

export type PunctuationAction =
  | { type: "append"; text: string } // acrescenta pontuação ao texto
  | { type: "newline" } // quebra de linha / parágrafo
  | { type: "deleteLastSentence" }; // apaga a última frase ditada

const COMMANDS: Record<string, PunctuationAction> = {
  "vírgula": { type: "append", text: "," },
  "virgula": { type: "append", text: "," },
  "ponto final": { type: "append", text: "." },
  "ponto": { type: "append", text: "." },
  "ponto e vírgula": { type: "append", text: ";" },
  "dois pontos": { type: "append", text: ":" },
  "ponto de interrogação": { type: "append", text: "?" },
  "ponto de exclamação": { type: "append", text: "!" },
  "nova linha": { type: "newline" },
  "novo parágrafo": { type: "newline" },
  "apagar última frase": { type: "deleteLastSentence" },
  "apaga última frase": { type: "deleteLastSentence" },
};

// Ordena do comando mais longo para o mais curto, para "ponto final"
// ser reconhecido antes de "ponto".
const SORTED_COMMANDS = Object.keys(COMMANDS).sort((a, b) => b.length - a.length);

/** Remove acentos e baixa a caixa, só para comparar comandos. */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

const NORMALIZED = new Map(
  SORTED_COMMANDS.map((cmd) => [normalize(cmd), COMMANDS[cmd]])
);

/**
 * Aplica os comandos de voz a um trecho final transcrito.
 * Retorna o texto já pontuado e uma flag se pediu para apagar a última frase.
 */
export function applyPunctuationCommands(raw: string): {
  text: string;
  deleteLastSentence: boolean;
} {
  let text = ` ${raw.trim()} `;
  let deleteLastSentence = false;

  for (const [normalizedCmd, action] of NORMALIZED) {
    // Monta um regex tolerante a acentos usando a forma normalizada
    // sobre uma cópia normalizada, mas aplica no texto original por posição
    // simples: como os comandos são palavras comuns, trocamos pela forma
    // escrita mais frequente e pela normalizada.
    const variants = [normalizedCmd];
    for (const variant of variants) {
      const pattern = new RegExp(`\\s${escapeRegExp(variant)}\\s`, "gi");
      if (action.type === "append") {
        text = text.replace(pattern, `${action.text} `);
      } else if (action.type === "newline") {
        text = text.replace(pattern, "\n");
      } else if (action.type === "deleteLastSentence") {
        if (pattern.test(text)) deleteLastSentence = true;
        text = text.replace(pattern, " ");
      }
    }
  }

  // Segunda passada com as formas acentuadas originais.
  for (const cmd of SORTED_COMMANDS) {
    const action = COMMANDS[cmd];
    const pattern = new RegExp(`\\s${escapeRegExp(cmd)}\\s`, "gi");
    if (action.type === "append") text = text.replace(pattern, `${action.text} `);
    else if (action.type === "newline") text = text.replace(pattern, "\n");
    else if (action.type === "deleteLastSentence") {
      if (pattern.test(text)) deleteLastSentence = true;
      text = text.replace(pattern, " ");
    }
  }

  // Limpeza: espaço antes de pontuação e espaços duplicados.
  text = text
    .replace(/\s+([,.;:?!])/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ *\n */g, "\n")
    .trim();

  return { text, deleteLastSentence };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Capitaliza a primeira letra de cada frase. */
export function capitalizeSentences(text: string): string {
  return text.replace(/(^\s*[a-zà-ÿ])|([.!?]\s+[a-zà-ÿ])|(\n\s*[a-zà-ÿ])/g, (match) =>
    match.toUpperCase()
  );
}

/** Apaga a última frase (até o ponto final anterior). */
export function removeLastSentence(text: string): string {
  const trimmed = text.trimEnd();
  const withoutLastPeriod = trimmed.replace(/[.!?]\s*$/, "");
  const lastBreak = Math.max(
    withoutLastPeriod.lastIndexOf(". "),
    withoutLastPeriod.lastIndexOf("! "),
    withoutLastPeriod.lastIndexOf("? "),
    withoutLastPeriod.lastIndexOf("\n")
  );
  if (lastBreak === -1) return "";
  return withoutLastPeriod.slice(0, lastBreak + 1).trimEnd() + " ";
}
