// Ajuda de comandos de voz: pontuação (sempre) + seções da especialidade
// ativa + comando de anonimização. Os dados vêm de lib/specialties.ts.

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
    <section className="card help-card">
      <h2>Comandos de voz</h2>
      <div className="chip-row">
        {BASE_COMMANDS.map((command) => (
          <span key={command.say} className="chip chip-command" title={command.does}>
            “{command.say}” <small>{command.does}</small>
          </span>
        ))}
      </div>

      <h3>Seções de {setup.label}</h3>
      <p className="muted">
        Diga o comando para abrir a seção no texto, sem parar de ditar.
      </p>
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

      <p className="example-box">
        <strong>Exemplo ({setup.label}):</strong> {setup.example}
      </p>
    </section>
  );
}
