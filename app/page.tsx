"use client";

// Página principal: junta os componentes e guarda o estado da transcrição.
// A lógica de reconhecimento fica em hooks/useSpeechRecognition.ts,
// as correções em lib/, e a interface em components/.

import { useCallback, useState } from "react";
import Recorder from "@/components/Recorder";
import TranscriptEditor from "@/components/TranscriptEditor";
import CommandsHelp from "@/components/CommandsHelp";
import MedicalTerms from "@/components/MedicalTerms";
import { useSpeechRecognition, removeLastSentence } from "@/hooks/useSpeechRecognition";

export default function Home() {
  const [transcript, setTranscript] = useState("");

  // Anexa um trecho final ditado, respeitando quebras de linha.
  const handleFinalText = useCallback((processedText: string) => {
    setTranscript((previous) => {
      if (!previous) return processedText;
      if (previous.endsWith("\n")) return previous + processedText;
      return `${previous} ${processedText}`;
    });
  }, []);

  const handleDeleteLastSentence = useCallback(() => {
    setTranscript((previous) => removeLastSentence(previous));
  }, []);

  const { isSupported, isListening, interimText, error, start, stop } =
    useSpeechRecognition({
      lang: "pt-BR",
      onFinalText: handleFinalText,
      onDeleteLastSentence: handleDeleteLastSentence,
    });

  return (
    <main className="container">
      <header>
        <h1>Transcrição de consulta médica</h1>
        <p className="subtitle">
          Protótipo em Next.js com Web Speech API, otimizado para português (pt-BR).
        </p>
      </header>

      <p className="warning">
        ⚠️ Aviso LGPD: no Chrome/Edge, o áudio pode ser enviado ao serviço de
        reconhecimento do navegador para ser transcrito. Não use com dados reais de
        pacientes sem avaliar consentimento, retenção e base legal. Para produção
        médica, considere Whisper em servidor próprio ou provedor com contrato
        adequado.
      </p>

      <Recorder
        isSupported={isSupported}
        isListening={isListening}
        interimText={interimText}
        error={error}
        onStart={start}
        onStop={stop}
      />

      <TranscriptEditor value={transcript} onChange={setTranscript} />

      <div className="grid">
        <CommandsHelp />
        <MedicalTerms />
      </div>
    </main>
  );
}
