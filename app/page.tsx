"use client";

// Página principal: junta os componentes e guarda o estado da sessão.
// A lógica de reconhecimento fica em hooks/useSpeechRecognition.ts,
// as regras (pontuação, correções, anonimização, especialidades) em lib/,
// e a interface em components/.

import { useCallback, useEffect, useMemo, useState } from "react";
import Recorder from "@/components/Recorder";
import TranscriptEditor from "@/components/TranscriptEditor";
import CommandsHelp from "@/components/CommandsHelp";
import MedicalTerms from "@/components/MedicalTerms";
import SpecialtySelect from "@/components/SpecialtySelect";
import MetricsBar from "@/components/MetricsBar";
import { useSpeechRecognition, removeLastSentence } from "@/hooks/useSpeechRecognition";
import { getSpecialty, type SpecialtyId } from "@/lib/specialties";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [specialtyId, setSpecialtyId] = useState<SpecialtyId>("psiquiatria");
  const [anonymizeEnabled, setAnonymizeEnabled] = useState(true);
  const [anonymizedCount, setAnonymizedCount] = useState(0);
  const [listeningSeconds, setListeningSeconds] = useState(0);

  const setup = getSpecialty(specialtyId);

  // Anexa um trecho final ditado, respeitando quebras de linha/seções.
  const handleFinalText = useCallback((processedText: string) => {
    setTranscript((previous) => {
      if (!previous) return processedText;
      if (previous.endsWith("\n")) return previous + processedText;
      // Trecho que abre seção já vem com "\n\nTítulo:" — não cola na frase.
      if (processedText.includes("\n")) return `${previous}\n${processedText}`;
      return `${previous} ${processedText}`;
    });
  }, []);

  const handleDeleteLastSentence = useCallback(() => {
    setTranscript((previous) => removeLastSentence(previous));
  }, []);

  const handleAnonymized = useCallback((replacements: number) => {
    setAnonymizedCount((previous) => previous + replacements);
  }, []);

  const { isSupported, isListening, interimText, error, start, stop } =
    useSpeechRecognition({
      lang: "pt-BR",
      specialtyId,
      anonymizeEnabled,
      onFinalText: handleFinalText,
      onDeleteLastSentence: handleDeleteLastSentence,
      onAnonymized: handleAnonymized,
    });

  // Cronômetro do ditado (só conta enquanto está ouvindo).
  useEffect(() => {
    if (!isListening) return;
    const timer = setInterval(
      () => setListeningSeconds((previous) => previous + 1),
      1000
    );
    return () => clearInterval(timer);
  }, [isListening]);

  const wordCount = useMemo(
    () => (transcript.trim() ? transcript.trim().split(/\s+/).length : 0),
    [transcript]
  );
  const sentenceCount = useMemo(
    () => transcript.split(/[.!?]+/).filter((part) => part.trim()).length,
    [transcript]
  );

  return (
    <main
      className="container"
      style={
        {
          "--accent": setup.accent,
          "--accent-soft": setup.accentSoft,
        } as React.CSSProperties
      }
    >
      <header className="hero">
        <div className="hero-text">
          <span className="hero-badge">Web Speech API · pt-BR · Next.js</span>
          <h1>Transcrição de consulta médica</h1>
          <p className="hero-subtitle">
            Dite a evolução e receba o texto organizado por seções, com
            correções clínicas da especialidade e nomes automaticamente
            mascarados como <code>[paciente]</code>.
          </p>
          <div className="chip-row hero-chips">
            <span className="chip chip-hero">Setup: {setup.label}</span>
            <span className="chip chip-hero">
              Anonimização {anonymizeEnabled ? "ligada" : "desligada"}
            </span>
            <span className="chip chip-hero">Chrome / Edge</span>
          </div>
        </div>
        <div className="hero-panel" aria-hidden="true">
          <span className="hero-panel-label">Exemplo de ditado</span>
          <p>{setup.example}</p>
        </div>
      </header>

      <MetricsBar
        listeningSeconds={listeningSeconds}
        wordCount={wordCount}
        sentenceCount={sentenceCount}
        anonymizedCount={anonymizedCount}
        specialtyLabel={setup.label}
        isListening={isListening}
      />

      <SpecialtySelect
        value={specialtyId}
        onChange={setSpecialtyId}
        anonymizeEnabled={anonymizeEnabled}
        onToggleAnonymize={setAnonymizeEnabled}
        anonymizedCount={anonymizedCount}
      />

      <div className="layout">
        <div className="layout-main">
          <Recorder
            isSupported={isSupported}
            isListening={isListening}
            interimText={interimText}
            error={error}
            specialtyLabel={setup.label}
            onStart={start}
            onStop={stop}
          />
          <TranscriptEditor
            value={transcript}
            onChange={setTranscript}
            onAnonymized={handleAnonymized}
          />
        </div>
        <aside className="layout-side">
          <CommandsHelp setup={setup} />
          <MedicalTerms setup={setup} />
        </aside>
      </div>

      <footer className="footer">
        Protótipo para validar o fluxo de ditado. Revise sempre a transcrição
        antes de usar — reconhecimento de voz e anonimização automática
        podem errar.
      </footer>
    </main>
  );
}
