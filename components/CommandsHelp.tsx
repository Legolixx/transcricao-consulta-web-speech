// Ajuda recolhível: comandos de pontuação, seções e termos da
// especialidade ativa. Fica fechada para a tela principal ficar limpa.

import type { SpecialtySetup } from "@/lib/specialties";

const BASE_COMMANDS: { say: string; does: string }[] = [
  { say: "vírgula", does: "insere ," },
  { say: "ponto final", does: "insere ." },
  { say: "ponto e vírgula", does: "insere ;" },
  { say: "dois pontos", does: "insere :" },
  { say: "ponto de interrogação", does: "insere ?" },
  { say: "nova linha", does: "quebra a linha" },
  { say: "apagar última frase", does: "remove a frase anterior" },
  { say: "nome do paciente", does: "insere [paciente]" },
];

export default function CommandsHelp({ setup }: { setup: SpecialtySetup }) {
  return (
    <details className="card help-card">
      <summary>Comandos de voz e termos — {setup.label}</summary>

      <h3>Pontuação e edição</h3>
      <div className="chip-row">
        {BASE_COMMANDS.map((command) => (
          <span key={command.say} className="chip chip-command" title={command.does}>
            “{command.say}” <small>{command.does}</small>
          </span>
        ))}
      </div>

      <h3>Seções</h3>
      <ul className="help-list">
        {setup.sections.map((section) => (
          <li key={section.say}>
            <strong>“{section.say}”</strong>
            <span>
              {section.title} — {section.prompt}
            </span>
          </li>
        ))}
      </ul>

      <h3>Termos de referência</h3>
      <div className="chip-row">
        {setup.terms.map((item) => (
          <span key={item.term} className="chip chip-term" title={item.hint}>
            {item.term} <small>{item.hint}</small>
          </span>
        ))}
      </div>
    </details>
  );
}
