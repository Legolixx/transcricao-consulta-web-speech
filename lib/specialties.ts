// Setups por especialidade.
//
// Cada especialidade muda três coisas no ditado:
// 1. Seções: dizer "seção humor" insere o título "Humor e afeto:" no texto,
//    para organizar a evolução enquanto fala.
// 2. Termos clínicos exibidos como referência (chips na tela).
// 3. Correções extras de vocabulário (siglas e medicações da área),
//    aplicadas depois das correções gerais de lib/medicalCorrections.ts.
//
// Para adicionar uma especialidade nova, basta acrescentar um item em
// SPECIALTIES seguindo o mesmo formato — o select e a tela se adaptam.

import type { Correction } from "@/lib/medicalCorrections";

export type SpecialtyId = "clinico-geral" | "psiquiatria" | "pediatria" | "cardiologia";

export interface SpecialtySection {
  /** O que dizer: "seção humor". */
  say: string;
  /** Título inserido no texto. */
  title: string;
  /** Lembrete do que registrar nesta seção (não é diagnóstico). */
  prompt: string;
  /** Outras formas de chamar a seção: "seção <alias>". */
  aliases?: string[];
}

export interface SpecialtySetup {
  id: SpecialtyId;
  label: string;
  tagline: string;
  /** Cor de destaque da especialidade na interface. */
  accent: string;
  accentSoft: string;
  sections: SpecialtySection[];
  terms: { term: string; hint: string }[];
  corrections: Correction[];
  example: string;
}

export const SPECIALTIES: SpecialtySetup[] = [
  {
    id: "clinico-geral",
    label: "Clínico Geral",
    tagline: "Queixa, história, exame físico e conduta do dia a dia",
    accent: "#0e7c6b",
    accentSoft: "#e2f2ee",
    sections: [
      { say: "seção queixa", title: "Queixa principal", prompt: "motivo da consulta, nas palavras do paciente", aliases: ["queixa principal", "motivo da consulta"] },
      { say: "seção história", title: "História da doença atual", prompt: "início, duração, fatores de melhora/piora" },
      { say: "seção antecedentes", title: "Antecedentes", prompt: "doenças prévias, cirurgias, alergias" },
      { say: "seção medicações", title: "Medicações em uso", prompt: "nome, dose, frequência e adesão", aliases: ["medicação", "medicações e adesão", "adesão"] },
      { say: "seção exame físico", title: "Exame físico", prompt: "sinais vitais e achados por sistema" },
      { say: "seção conduta", title: "Conduta", prompt: "exames pedidos, prescrição e retorno" },
    ],
    terms: [
      { term: "120/80 mmHg", hint: 'diga "cento e vinte por oitenta"' },
      { term: "HbA1c", hint: 'diga "hemoglobina glicada"' },
      { term: "IMC", hint: 'diga "índice de massa corporal"' },
      { term: "HAS / DM", hint: "hipertensão arterial sistêmica, diabetes mellitus" },
      { term: "SpO2 98%", hint: 'diga "saturação de oxigênio noventa e oito por cento"' },
      { term: "QP / HDA / EF", hint: "queixa principal, história da doença atual, exame físico" },
    ],
    corrections: [
      { pattern: /\bhemoglobina glicada\b/gi, replacement: "HbA1c" },
      { pattern: /\bíndice de massa corporal\b/gi, replacement: "IMC" },
      { pattern: /\bglicemia de jejum\b/gi, replacement: "glicemia de jejum" },
      { pattern: /\bcolesterol total\b/gi, replacement: "colesterol total" },
      { pattern: /\btriglicerídeos\b/gi, replacement: "triglicerídeos" },
      { pattern: /\blossartana\b/gi, replacement: "losartana" },
      { pattern: /\bmetiformina\b/gi, replacement: "metformina" },
    ],
    example:
      "“seção queixa paciente relata dor lombar há três dias vírgula sem febre ponto final seção exame físico pressão arterial cento e vinte por oitenta”",
  },
  {
    id: "psiquiatria",
    label: "Psiquiatria",
    tagline: "Humor, ansiedade, sono, risco e medicações — registro, sem diagnosticar",
    accent: "#6d4fa1",
    accentSoft: "#efe9f8",
    sections: [
      { say: "seção queixa", title: "Queixa principal", prompt: "motivo da consulta, nas palavras do paciente", aliases: ["queixa principal", "motivo da consulta"] },
      { say: "seção humor", title: "Humor e afeto", prompt: "humor relatado e observado, energia, prazer (anedonia)", aliases: ["humor e afeto", "afeto"] },
      { say: "seção ansiedade", title: "Ansiedade", prompt: "preocupação, tensão, crises, evitação" },
      { say: "seção sono", title: "Sono", prompt: "início, manutenção, despertar precoce, sonhos", aliases: ["sono e repouso"] },
      { say: "seção apetite", title: "Apetite e energia", prompt: "apetite, peso, disposição, concentração", aliases: ["apetite e energia", "energia"] },
      { say: "seção pensamento", title: "Pensamento e percepção", prompt: "curso/conteúdo do pensamento, percepções relatadas", aliases: ["pensamento e percepção", "percepção"] },
      { say: "seção risco", title: "Risco", prompt: "ideação, plano, intenção, autolesão e fatores de proteção", aliases: ["risco suicida", "avaliação de risco", "ideação"] },
      { say: "seção substâncias", title: "Uso de substâncias", prompt: "álcool, tabaco e outras substâncias: padrão e frequência", aliases: ["substâncias", "uso de substâncias", "álcool e drogas"] },
      { say: "seção medicações", title: "Medicações e adesão", prompt: "nome, dose, horário, adesão e efeitos colaterais", aliases: ["medicação", "medicações e adesão", "adesão"] },
      { say: "seção funcionamento", title: "Funcionamento", prompt: "trabalho, estudos, relações e autocuidado", aliases: ["funcionamento global"] },
      { say: "seção plano", title: "Plano", prompt: "combinados, retorno e orientações — sem fechar diagnóstico", aliases: ["plano terapêutico", "conduta"] },
    ],
    terms: [
      { term: "humor deprimido / eutímico / expansivo", hint: "diga o termo como está" },
      { term: "anedonia", hint: "perda de prazer nas atividades" },
      { term: "insônia inicial / terminal", hint: "dificuldade para pegar no sono / acordar cedo" },
      { term: "ideação suicida passiva / ativa", hint: "registre também plano, intenção e proteção" },
      { term: "fatores de proteção", hint: "vínculos, motivos para viver, acesso a cuidado" },
      { term: "TAG / TDM / TAB", hint: "ansiedade generalizada, depressivo maior, bipolar" },
      { term: "sertralina 50 mg", hint: 'diga "sertralina cinquenta miligramas"' },
      { term: "litemia", hint: "nível sérico de lítio" },
    ],
    corrections: [
      // Siglas diagnósticas apenas quando ditadas por extenso pelo profissional.
      { pattern: /\btranstorno de ansiedade generalizada\b/gi, replacement: "TAG" },
      { pattern: /\btranstorno depressivo maior\b/gi, replacement: "TDM" },
      { pattern: /\btranstorno afetivo bipolar\b/gi, replacement: "TAB" },
      { pattern: /\btranstorno bipolar\b/gi, replacement: "TAB" },
      { pattern: /\btranstorno obsessivo compulsivo\b/gi, replacement: "TOC" },
      { pattern: /\btranstorno de estresse pós-traumático\b/gi, replacement: "TEPT" },
      // Escalas e registros frequentes
      { pattern: /\bescala de humor de zero a dez\b/gi, replacement: "humor (0–10)" },
      { pattern: /\bhumor zero a dez\b/gi, replacement: "humor (0–10)" },
      { pattern: /\bideação suicida\b/gi, replacement: "ideação suicida" },
      { pattern: /\bauto ?lesão\b/gi, replacement: "autolesão" },
      { pattern: /\bafeto embotado\b/gi, replacement: "afeto embotado" },
      { pattern: /\bafeto lábil\b/gi, replacement: "afeto lábil" },
      // Medicações: corrige grafia de erros comuns de reconhecimento
      { pattern: /\bsertrallina\b/gi, replacement: "sertralina" },
      { pattern: /\bescitalopram\b/gi, replacement: "escitalopram" },
      { pattern: /\bvenlafaxina\b/gi, replacement: "venlafaxina" },
      { pattern: /\bquetiapina\b/gi, replacement: "quetiapina" },
      { pattern: /\blítio\b/gi, replacement: "lítio" },
      { pattern: /\blitemia\b/gi, replacement: "litemia" },
      { pattern: /\bclonazepan\b/gi, replacement: "clonazepam" },
      { pattern: /\bzolpidem\b/gi, replacement: "zolpidem" },
    ],
    example:
      "“seção humor paciente relata humor deprimido vírgula anedonia e energia baixa ponto final seção sono insônia terminal há duas semanas ponto final seção risco nega ideação suicida ativa vírgula refere fatores de proteção”",
  },
  {
    id: "pediatria",
    label: "Pediatria",
    tagline: "Crescimento, desenvolvimento, vacinação e alimentação",
    accent: "#c2610a",
    accentSoft: "#fbeede",
    sections: [
      { say: "seção queixa", title: "Queixa principal", prompt: "motivo trazido pelo responsável", aliases: ["queixa principal", "motivo da consulta"] },
      { say: "seção crescimento", title: "Crescimento", prompt: "peso, altura, perímetro cefálico e percentis" },
      { say: "seção desenvolvimento", title: "Desenvolvimento", prompt: "marcos motores, linguagem e socialização" },
      { say: "seção vacinação", title: "Vacinação", prompt: "carteira em dia ou vacinas em atraso" },
      { say: "seção alimentação", title: "Alimentação", prompt: "aleitamento, introdução alimentar e apetite" },
      { say: "seção sono", title: "Sono", prompt: "rotina, despertares e onde dorme", aliases: ["sono e repouso"] },
      { say: "seção exame físico", title: "Exame físico", prompt: "estado geral e achados por sistema" },
      { say: "seção conduta", title: "Conduta", prompt: "orientações, prescrição por peso e retorno" },
    ],
    terms: [
      { term: "12 kg", hint: 'diga "doze quilogramas"' },
      { term: "85 cm", hint: 'diga "oitenta e cinco centímetros"' },
      { term: "percentil 50", hint: "curva de crescimento" },
      { term: "carteira de vacinação em dia", hint: "diga a frase completa" },
      { term: "aleitamento materno exclusivo", hint: "até os 6 meses" },
      { term: "meses de vida", hint: 'ex.: "oito meses de vida"' },
    ],
    corrections: [
      { pattern: /\bquilogramas?\b/gi, replacement: "kg" },
      { pattern: /\bcentímetros?\b/gi, replacement: "cm" },
      { pattern: /\bperímetro cefálico\b/gi, replacement: "perímetro cefálico" },
      { pattern: /\baleitamento materno exclusivo\b/gi, replacement: "aleitamento materno exclusivo" },
      { pattern: /\bcarteira de vacinação\b/gi, replacement: "carteira de vacinação" },
      { pattern: /\bgotas por quilo\b/gi, replacement: "gotas/kg" },
      { pattern: /\bpor quilo\b/gi, replacement: "/kg" },
    ],
    example:
      "“seção crescimento peso doze quilogramas vírgula altura oitenta e cinco centímetros ponto final seção vacinação carteira de vacinação em dia”",
  },
  {
    id: "cardiologia",
    label: "Cardiologia",
    tagline: "Dor torácica, dispneia, classe funcional e exames",
    accent: "#b9332e",
    accentSoft: "#fbe9e8",
    sections: [
      { say: "seção queixa", title: "Queixa principal", prompt: "motivo da consulta, nas palavras do paciente", aliases: ["queixa principal", "motivo da consulta"] },
      { say: "seção dor torácica", title: "Dor torácica", prompt: "localização, irradiação, duração e desencadeantes" },
      { say: "seção dispneia", title: "Dispneia e classe funcional", prompt: "esforço que provoca falta de ar (NYHA)" },
      { say: "seção fatores de risco", title: "Fatores de risco", prompt: "HAS, DM, tabagismo, dislipidemia, história familiar" },
      { say: "seção medicações", title: "Medicações em uso", prompt: "nome, dose, frequência e adesão", aliases: ["medicação", "medicações e adesão", "adesão"] },
      { say: "seção exame físico", title: "Exame físico", prompt: "PA, FC, ausculta, edema e perfusão" },
      { say: "seção exames", title: "Exames", prompt: "ECG, ecocardiograma, laboratório e imagem" },
      { say: "seção conduta", title: "Conduta", prompt: "ajustes, exames pedidos e retorno" },
    ],
    terms: [
      { term: "ECG", hint: 'diga "eletrocardiograma"' },
      { term: "FE 55%", hint: 'diga "fração de ejeção cinquenta e cinco por cento"' },
      { term: "NYHA II", hint: 'diga "classe funcional dois"' },
      { term: "120/80 mmHg", hint: 'diga "cento e vinte por oitenta"' },
      { term: "dispneia aos esforços", hint: "registre o esforço que desencadeia" },
      { term: "edema de membros inferiores", hint: "registre intensidade em cruzes" },
    ],
    corrections: [
      { pattern: /\beletrocardiograma\b/gi, replacement: "ECG" },
      { pattern: /\becocardiograma\b/gi, replacement: "ecocardiograma" },
      { pattern: /\bfração de ejeção\b/gi, replacement: "FE" },
      { pattern: /\bclasse funcional (um|1)\b/gi, replacement: "NYHA I" },
      { pattern: /\bclasse funcional (dois|2)\b/gi, replacement: "NYHA II" },
      { pattern: /\bclasse funcional (três|tres|3)\b/gi, replacement: "NYHA III" },
      { pattern: /\bclasse funcional (quatro|4)\b/gi, replacement: "NYHA IV" },
      { pattern: /\binsuficiência cardíaca\b/gi, replacement: "insuficiência cardíaca" },
      { pattern: /\bfibrilação atrial\b/gi, replacement: "fibrilação atrial" },
      { pattern: /\bácido acetilsalicílico\b/gi, replacement: "AAS" },
    ],
    example:
      "“seção dispneia falta de ar ao subir um lance de escadas vírgula classe funcional dois ponto final seção exames eletrocardiograma sem alterações agudas”",
  },
];

export function getSpecialty(id: SpecialtyId): SpecialtySetup {
  return SPECIALTIES.find((specialty) => specialty.id === id) ?? SPECIALTIES[0];
}

/**
 * Transforma comandos "seção X" em títulos, tolerando como o reconhecedor
 * realmente transcreve: "sessão queixa", "secao queixa", "nova seção humor",
 * "abrir seção risco", com ou sem acento/pontuação.
 * Ex.: "sessão queixa paciente relata..." -> "\n\nQueixa principal:\nPaciente relata..."
 */
const ACCENT_CLASSES: Record<string, string> = {
  a: "[aáàâã]", e: "[eéèê]", i: "[iíìî]", o: "[oóòôõ]", u: "[uúùû]", c: "[cç]",
};
function accentTolerant(word: string): string {
  return word.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .split("").map((ch) => ACCENT_CLASSES[ch] ?? ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("");
}
export function applySectionCommands(text: string, setup: SpecialtySetup): string {
  // Gatilhos aceitos antes do nome da seção.
  const trigger = "(?:nova\\s+|abrir\\s+|abre\\s+)?(?:se[cç][aã]o|sess[aã]o|secao|sessao)";
  const names: { name: string; title: string }[] = [];
  for (const section of setup.sections) {
    const base = section.say.replace(/^seção\s+/i, "");
    names.push({ name: base, title: section.title });
    for (const alias of section.aliases ?? []) names.push({ name: alias, title: section.title });
  }
  names.sort((a, b) => b.name.length - a.name.length);
  let result = text;
  for (const { name, title } of names) {
    const namePattern = name.split(/\s+/).map(accentTolerant).join("\\s+");
    const pattern = new RegExp(`(^|[\\s.!?])${trigger}\\s*[:,-]?\\s*${namePattern}\\b[.,:]?\\s*`, "gi");
    result = result.replace(pattern, (_m, prefix: string) => `${prefix === "." || prefix === "!" || prefix === "?" ? prefix : ""}\n\n${title}:\n`);
  }
  return result.replace(/^\n+/, "").replace(/\n{3,}/g, "\n\n").trim();
}
