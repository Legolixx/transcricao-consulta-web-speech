// Ajuda rápida dos comandos de voz de pontuação.

const COMMANDS: { say: string; does: string }[] = [
  { say: "vírgula", does: "insere ," },
  { say: "ponto final", does: "insere ." },
  { say: "ponto e vírgula", does: "insere ;" },
  { say: "dois pontos", does: "insere :" },
  { say: "ponto de interrogação", does: "insere ?" },
  { say: "nova linha", does: "quebra a linha" },
  { say: "apagar última frase", does: "remove a frase anterior" },
];

export default function CommandsHelp() {
  return (
    <section className="card">
      <h2>Comandos de voz</h2>
      <ul className="help-list">
        {COMMANDS.map((command) => (
          <li key={command.say}>
            <strong>“{command.say}”</strong>
            <span>{command.does}</span>
          </li>
        ))}
      </ul>
      <p className="muted">
        Exemplo: “paciente relata dor vírgula febre ponto final” vira “Paciente relata
        dor, febre.”
      </p>
    </section>
  );
}
