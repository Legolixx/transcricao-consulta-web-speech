"use client";

// Hook que encapsula a Web Speech API (SpeechRecognition).
// Responsabilidades:
// - detectar suporte do navegador (Chrome/Edge funcionam melhor)
// - iniciar/parar a escuta em pt-BR, com resultados provisórios (interim)
// - reiniciar automaticamente quando o navegador encerra sozinho
// - entregar trechos finais já processados (pontuação + correções médicas)

import { useCallback, useEffect, useRef, useState } from "react";
import type { SpeechRecognitionLike } from "@/types/speech";
import {
  applyPunctuationCommands,
  capitalizeSentences,
  removeLastSentence,
} from "@/lib/punctuationCommands";
import { applyMedicalCorrections } from "@/lib/medicalCorrections";

interface UseSpeechRecognitionOptions {
  lang?: string;
  /** Chamado a cada trecho final já processado, pronto para anexar. */
  onFinalText: (processedText: string) => void;
  /** Chamado quando o usuário fala "apagar última frase". */
  onDeleteLastSentence: () => void;
}

export function useSpeechRecognition({
  lang = "pt-BR",
  onFinalText,
  onDeleteLastSentence,
}: UseSpeechRecognitionOptions) {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldListenRef = useRef(false); // intenção do usuário (para auto-restart)
  const callbacksRef = useRef({ onFinalText, onDeleteLastSentence });
  callbacksRef.current = { onFinalText, onDeleteLastSentence };

  // Detecta suporte só no cliente (window não existe no servidor).
  useEffect(() => {
    setIsSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
  }, []);

  const createRecognition = useCallback((): SpeechRecognitionLike | null => {
    const Constructor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Constructor) return null;

    const recognition = new Constructor();
    recognition.lang = lang;
    recognition.continuous = true; // escuta contínua, sem parar a cada frase
    recognition.interimResults = true; // texto provisório enquanto fala
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript;
        if (result.isFinal) {
          // Trecho final: aplica comandos de pontuação e correções médicas.
          const { text, deleteLastSentence } = applyPunctuationCommands(transcript);
          if (deleteLastSentence) callbacksRef.current.onDeleteLastSentence();
          const processed = capitalizeSentences(applyMedicalCorrections(text));
          if (processed.trim()) callbacksRef.current.onFinalText(processed.trim());
        } else {
          interim += transcript;
        }
      }
      setInterimText(interim);
    };

    recognition.onerror = (event) => {
      // "no-speech" e "aborted" são comuns e não precisam assustar o usuário.
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setError("Permissão de microfone negada. Libere o microfone no navegador.");
        shouldListenRef.current = false;
        setIsListening(false);
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        setError(`Erro de reconhecimento: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setInterimText("");
      // O Chrome encerra a escuta sozinho de tempos em tempos.
      // Se o usuário não pediu para parar, reiniciamos.
      if (shouldListenRef.current) {
        try {
          recognition.start();
        } catch {
          setIsListening(false);
        }
      } else {
        setIsListening(false);
      }
    };

    return recognition;
  }, [lang]);

  const start = useCallback(() => {
    setError(null);
    if (!recognitionRef.current) recognitionRef.current = createRecognition();
    if (!recognitionRef.current) {
      setError("Este navegador não suporta Web Speech API. Use Chrome ou Edge.");
      return;
    }
    shouldListenRef.current = true;
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch {
      // start() lança erro se já estiver escutando; ignoramos.
      setIsListening(true);
    }
  }, [createRecognition]);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    recognitionRef.current?.stop();
    setIsListening(false);
    setInterimText("");
  }, []);

  // Limpeza ao desmontar o componente.
  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      recognitionRef.current?.abort();
    };
  }, []);

  return { isSupported, isListening, interimText, error, start, stop };
}

// Reexporta para a página usar sem importar de dois lugares.
export { removeLastSentence };
