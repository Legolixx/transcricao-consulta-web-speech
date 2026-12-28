// Anonimização de nomes próprios no ditado.
//
// Objetivo: nenhum nome de paciente (ou de terceiros) deve ficar gravado na
// transcrição. Sempre que um nome próprio é detectado, ele é trocado pelo
// marcador "[paciente]".
//
// Como funciona (heurística, sem IA):
// 1. Comando de voz: dizer "nome do paciente", "anonimizar nome" ou
//    "ocultar nome" insere "[paciente]" no lugar — é a forma mais confiável.
// 2. Contextos explícitos: "paciente chamado João Silva", "senhora Maria",
//    "nome é Pedro" etc. têm o nome removido.
// 3. Sequências capitalizadas no meio da frase ("... conversou com João
//    Silva ontem") que não são termos clínicos/conhecidos viram "[paciente]".
// 4. Prenomes brasileiros comuns seguidos de sobrenome capitalizado.
// 5. Bônus: CPF, telefone e e-mail ditados também são mascarados.
//
// Limitação honesta: heurística erra. Nome falado todo em minúsculas, sem
// contexto ("joão relatou dor"), pode passar; e palavra comum capitalizada
// pode ser mascarada sem necessidade. Por isso a tela mostra quantas
// substituições foram feitas e o texto continua editável para revisão.

export const PATIENT_PLACEHOLDER = "[paciente]";

/** Frases faladas que viram o marcador, sem precisar dizer o nome. */
const ANONYMIZE_COMMANDS = [
  "nome do paciente",
  "nome da paciente",
  "anonimizar nome",
  "ocultar nome",
  "nome anonimizado",
];

/**
 * Palavras capitalizadas que NÃO são nomes de pessoas:
 * termos clínicos, siglas, dias/meses e medicações frequentes.
 * Compare sempre sem acento e em minúsculas.
 */
const WHITELIST = new Set([
  // dias e meses
  "segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo",
  "janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho",
  "agosto", "setembro", "outubro", "novembro", "dezembro",
  // siglas e termos clínicos
  "pa", "fc", "fr", "tax", "qp", "hda", "ef", "has", "dm", "spo2", "ecg",
  "hba1c", "tag", "tdm", "tab", "nyha", "imc", "uti", "sus",
  // medicações frequentes (todas as especialidades)
  "dipirona", "paracetamol", "ibuprofeno", "amoxicilina", "losartana",
  "metformina", "omeprazol", "sinvastatina", "atorvastatina", "aas",
  "sertralina", "fluoxetina", "escitalopram", "citalopram", "venlafaxina",
  "desvenlafaxina", "duloxetina", "amitriptilina", "nortriptilina",
  "quetiapina", "olanzapina", "risperidona", "aripiprazol", "haloperidol",
  "litio", "valproato", "lamotrigina", "carbamazepina", "clonazepam",
  "alprazolam", "diazepam", "zolpidem", "trazodona", "mirtazapina",
  "bupropiona", "metilfenidato", "lisdexanfetamina",
  "atenolol", "metoprolol", "carvedilol", "enalapril", "captopril",
  "anlodipino", "hidroclorotiazida", "furosemida", "espironolactona",
  "clopidogrel", "varfarina", "rivaroxabana", "apixabana",
  "salbutamol", "budesonida", "prednisolona", "dexametasona",
]);

/**
 * Prenomes brasileiros comuns. Usados para pegar nome mesmo quando o
 * reconhecimento não capitaliza direito ("maria silva relatou...").
 * Evitamos palavras ambíguas (clara, vitória, esperança) nesta lista:
 * elas só são mascaradas quando vêm capitalizadas no meio da frase.
 */
const FIRST_NAMES = new Set([
  "joao", "maria", "jose", "ana", "antonio", "francisco", "carlos", "paulo",
  "pedro", "lucas", "luiz", "marcos", "gabriel", "rafael", "daniel",
  "marcelo", "bruno", "eduardo", "felipe", "rodrigo", "fernando", "fabio",
  "leonardo", "gustavo", "guilherme", "thiago", "vinicius", "matheus",
  "luciana", "fernanda", "juliana", "camila", "amanda", "bruna", "leticia",
  "jessica", "aline", "patricia", "vanessa", "tatiane", "renata", "cristiane",
  "simone", "adriana", "carla", "daniela", "fabiana", "michele", "sandra",
  "claudia", "marcia", "rosana", "elaine", "viviane", "priscila", "debora",
  "beatriz", "mariana", "gabriela", "larissa", "isabela", "isabella",
  "sophia", "alice", "laura", "helena", "valentina", "lorenzo", "theo",
  "miguel", "arthur", "bernardo", "heitor", "davi", "samuel", "enzo",
  "roberto", "ricardo", "sergio", "andre", "jorge", "mario", "renato",
  "alexandre", "cesar", "claudio", "wagner", "rogerio", "adriano", "leandro",
  "diego", "igor", "caio", "otavio", "henrique", "murilo", "joaquim",
  "sebastiao", "raimundo", "valdir", "osvaldo", "edson", "nelson", "gilberto",
  "teresa", "tereza", "fatima", "aparecida", "conceicao", "socorro",
  "raquel", "sueli", "sonia", "vera", "lucia", "regina", "monica", "silvia",
  "andreia", "kelly", "karina", "bianca", "natalia", "carolina", "roberta",
]);

/** Remove acentos e baixa a caixa, só para comparar. */
function normalize(word: string): string {
  return word
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export interface AnonymizeResult {
  text: string;
  /** Quantas substituições foram feitas neste trecho. */
  replacements: number;
}

/**
 * Aplica a anonimização a um trecho já pontuado/corrigido.
 * Retorna o texto limpo e quantos nomes/dados foram mascarados.
 */
export function anonymizeText(input: string): AnonymizeResult {
  let text = input;
  let replacements = 0;
  const count = (matches: string[] | null) => {
    if (matches) replacements += matches.length;
  };

  // 1) Comando de voz: "nome do paciente" -> [paciente]
  for (const command of ANONYMIZE_COMMANDS) {
    const pattern = new RegExp(`\\b${command}\\b`, "gi");
    count(text.match(pattern));
    text = text.replace(pattern, PATIENT_PLACEHOLDER);
  }

  // 2) Documentos e contatos ditados (bônus de privacidade)
  const documentPatterns: { pattern: RegExp; placeholder: string }[] = [
    { pattern: /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, placeholder: "[documento]" }, // CPF
    { pattern: /(?:\(\d{2}\)\s?|\b\d{2}\s)9?\d{4}-?\d{4}\b/g, placeholder: "[telefone]" },
    { pattern: /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g, placeholder: "[e-mail]" },
  ];
  for (const { pattern, placeholder } of documentPatterns) {
    count(text.match(pattern));
    text = text.replace(pattern, placeholder);
  }

  // 3) Contexto explícito: "paciente chamado X Y", "senhora X", "nome é X".
  //    O nome capturado pode ter de 1 a 3 palavras capitalizadas (ou
  //    prenome conhecido + sobrenome).
  const nameToken = "(?:[A-ZÀ-Ú][a-zà-ú]+)";
  const contextPattern = new RegExp(
    `\\b(paciente|senhor|senhora|dona|seu|nome)\\s+` +
      `(?:chamado|chamada|de nome|é|eh)?\\s*` +
      `(${nameToken}(?:\\s+(?:de|da|do|dos|das)\\s+${nameToken}|\\s+${nameToken}){0,2})`,
    "g"
  );
  text = text.replace(contextPattern, (match, _context, name: string) => {
    if (WHITELIST.has(normalize(name.split(" ")[0]))) return match;
    replacements += 1;
    return match.replace(name, PATIENT_PLACEHOLDER);
  });

  // 4) Prenome conhecido (mesmo em minúsculas) + sobrenome capitalizado:
  //    "maria Silva relatou" -> "[paciente] relatou"
  text = text.replace(
    /\b([a-zà-ú]+)\s+([A-ZÀ-Ú][a-zà-ú]+)\b/g,
    (match, first: string, surname: string) => {
      if (!FIRST_NAMES.has(normalize(first))) return match;
      if (WHITELIST.has(normalize(surname))) return match;
      replacements += 1;
      return PATIENT_PLACEHOLDER;
    }
  );

  // 5) Sequências capitalizadas no meio da frase.
  //    Ignora a primeira palavra da frase (capitalização normal) e a whitelist.
  text = text.replace(
    /(^|[.!?\n]\s+|\s)([A-ZÀ-Ú][a-zà-ú]+(?:\s+(?:de|da|do|dos|das)\s+[A-ZÀ-Ú][a-zà-ú]+|\s+[A-ZÀ-Ú][a-zà-ú]+)*)(?![A-Za-zÀ-ú0-9])/g,
    (match, prefix: string, sequence: string) => {
      const isSentenceStart = prefix === "" || /[.!?\n]/.test(prefix);
      const words = sequence.split(/\s+/).filter((w) => !/^(de|da|do|dos|das)$/i.test(w));
      const allWhitelisted = words.every((w) => WHITELIST.has(normalize(w)));
      if (allWhitelisted) return match;
      // No início da frase, uma palavra só costuma ser capitalização normal,
      // a menos que seja prenome conhecido seguido de sobrenome.
      if (isSentenceStart && words.length === 1 && !FIRST_NAMES.has(normalize(words[0]))) {
        return match;
      }
      if (isSentenceStart && words.length === 1) return match;
      replacements += 1;
      return `${prefix}${PATIENT_PLACEHOLDER}`;
    }
  );

  // Limpeza: marcadores duplicados seguidos viram um só.
  text = text
    .replace(/(\[paciente\]\s*){2,}/g, `${PATIENT_PLACEHOLDER} `)
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  return { text, replacements };
}
