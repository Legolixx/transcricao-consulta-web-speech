"use client";

// Barra de métricas da sessão: tempo de ditado, palavras, frases e
// nomes mascarados. Puramente visual — os números vêm da página.

interface MetricsBarProps {
  listeningSeconds: number;
  wordCount: number;
  sentenceCount: number;
  anonymizedCount: number;
  specialtyLabel: string;
  isListening: boolean;
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function MetricsBar({
  listeningSeconds,
  wordCount,
  sentenceCount,
  anonymizedCount,
  specialtyLabel,
  isListening,
}: MetricsBarProps) {
  const metrics = [
    { label: "Tempo de ditado", value: formatTime(listeningSeconds) },
    { label: "Palavras", value: String(wordCount) },
    { label: "Frases", value: String(sentenceCount) },
    { label: "Nomes mascarados", value: String(anonymizedCount) },
    { label: "Especialidade", value: specialtyLabel },
    { label: "Status", value: isListening ? "Ouvindo" : "Pausado" },
  ];

  return (
    <section className="metrics" aria-label="Métricas da sessão">
      {metrics.map((metric) => (
        <div key={metric.label} className="metric">
          <strong>{metric.value}</strong>
          <span>{metric.label}</span>
        </div>
      ))}
    </section>
  );
}
