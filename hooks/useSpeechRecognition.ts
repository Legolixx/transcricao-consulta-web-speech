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
import { anonymizeText } from "@/lib/anonymize";
import {
  applySectionCommands,
  getSpecialty,
  type SpecialtyId,
} from "@/lib/specialties";

interface UseSpeechRecognitionOptions {
  lang?: string;
  /** Especialidade ativa: define seções, termos e correções extras. */
  specialtyId: SpecialtyId;
  /** Quando ligado, nomes próprios viram "[paciente]" (lib/anonymize.ts). */
  anonymizeEnabled: boolean;
  /** Chamado com quantas substituições de anonimização foram feitas. */
  onAnonymized?: (replacements: number) => void;
  /** Chamado a cada trecho final já processado, pronto para anexar. */
  onFinalText: (processedText: string) => void;
  /** Chamado quando o usuário fala "apagar última frase". */
  onDeleteLastSentence: () => void;
}

export function useSpeechRecognition({
  lang = "pt-BR",
  specialtyId,
  anonymizeEnabled,
  onFinalText,
  onDeleteLastSentence,
  onAnonymized,
}: UseSpeechRecognitionOptions) {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldListenRef = useRef(false); // intenção do usuário (para auto-restart)
  const callbacksRef = useRef({ onFinalText, onDeleteLastSentence, onAnonymized });
  callbacksRef.current = { onFinalText, onDeleteLastSentence, onAnonymized };
  // Especialidade/anonimização em refs: trocar no meio do ditado não
  // precisa recriar o reconhecimento, o próximo trecho já usa o novo setup.
  const settingsRef = useRef({ specialtyId, anonymizeEnabled });
  settingsRef.current = { specialtyId, anonymizeEnabled };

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
          // Trecho final, nesta ordem:
          // 1. comandos de pontuação ("vírgula", "ponto final"...)
          // 2. seções da especialidade ("seção humor" -> "Humor e afeto:")
          // 3. correções clínicas gerais + da especialidade
          // 4. anonimização: nomes próprios viram "[paciente]"
          const { text, deleteLastSentence } = applyPunctuationCommands(transcript);
          if (deleteLastSentence) callbacksRef.current.onDeleteLastSentence();
          const setup = getSpecialty(settingsRef.current.specialtyId);
          let processed = applySectionCommands(text, setup);
          processed = applyMedicalCorrections(processed, setup.corrections);
          if (settingsRef.current.anonymizeEnabled) {
            const anonymized = anonymizeText(processed);
            processed = anonymized.text;
            if (anonymized.replacements > 0) {
              callbacksRef.current.onAnonymized?.(anonymized.replacements);
            }
          }
          processed = capitalizeSentences(processed);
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
