"use client";

// Página principal, enxuta e focada em psiquiatria:
// barra de especialidade/anonimização, gravador com prévia ao vivo,
// barra de seções clicáveis, editor e ajuda de comandos recolhível.
// Regras em lib/, reconhecimento em hooks/useSpeechRecognition.ts.

import { useCallback, useState } from "react";
import Recorder from "@/components/Recorder";
import TranscriptEditor from "@/components/TranscriptEditor";
import CommandsHelp from "@/components/CommandsHelp";
import SpecialtySelect from "@/components/SpecialtySelect";
import SectionBar from "@/components/SectionBar";
import { useSpeechRecognition, removeLastSentence } from "@/hooks/useSpeechRecognition";
import { getSpecialty, type SpecialtyId } from "@/lib/specialties";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [specialtyId, setSpecialtyId] = useState<SpecialtyId>("psiquiatria");
  const [anonymizeEnabled, setAnonymizeEnabled] = useState(true);
  const [anonymizedCount, setAnonymizedCount] = useState(0);

  const setup = getSpecialty(specialtyId);

  const handleFinalText = useCallback((processedText: string) => {
    setTranscript((previous) => {
      if (!previous) return processedText;
      if (previous.endsWith("\n")) return previous + processedText;
      if (processedText.includes("\n")) return `${previous}\n${processedText}`;
      return `${previous} ${processedText}`;
    });
  }, []);

  const handleInsertSection = useCallback((title: string) => {
    setTranscript((previous) =>
      previous.trim() ? `${previous.trimEnd()}\n\n${title}:\n` : `${title}:\n`
    );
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
      <header className="hero hero-compact">
        <span className="hero-badge">Web Speech API · pt-BR</span>
        <h1>Transcrição de consulta — {setup.label}</h1>
        <p className="hero-subtitle">
          Dite a evolução e o texto sai organizado por seções. Exemplo:{" "}
          {setup.example}
        </p>
      </header>

      <SpecialtySelect
        value={specialtyId}
        onChange={setSpecialtyId}
        anonymizeEnabled={anonymizeEnabled}
        onToggleAnonymize={setAnonymizeEnabled}
        anonymizedCount={anonymizedCount}
      />

      <Recorder
        isSupported={isSupported}
        isListening={isListening}
        interimText={interimText}
        error={error}
        specialtyLabel={setup.label}
        onStart={start}
        onStop={stop}
      />

      <SectionBar setup={setup} onInsertSection={handleInsertSection} />

      <TranscriptEditor
        value={transcript}
        onChange={setTranscript}
        onAnonymized={handleAnonymized}
      />

      <CommandsHelp setup={setup} />

      <footer className="footer">
        Protótipo para validar o fluxo de ditado. Revise sempre a transcrição
        antes de usar — reconhecimento de voz e anonimização automática
        podem errar.
      </footer>
    </main>
  );
}
