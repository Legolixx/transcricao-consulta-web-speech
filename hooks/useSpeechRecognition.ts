"use client";

// Hook da Web Speech API, focado em qualidade do ditado contínuo:
// - interim processado ao vivo (seções/pontuação já aparecem na prévia)
// - maxAlternatives=3: escolhe a alternativa com comando de seção/termo
//   clínico quando o reconhecedor hesita entre "seção" e "sessão"
// - finais deduplicados por índice da sessão + texto repetido no restart
// - restart automático com pequena espera, sem apagar a prévia interim
// - ao parar, a prévia pendente é aproveitada se nenhum final chegou

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  SpeechRecognitionLike,
  SpeechRecognitionResultLike,
} from "@/types/speech";
import { removeLastSentence } from "@/lib/punctuationCommands";
import { getSpecialty, type SpecialtyId } from "@/lib/specialties";
import { processTranscript } from "@/lib/textPipeline";

interface UseSpeechRecognitionOptions {
  lang?: string;
  specialtyId: SpecialtyId;
  anonymizeEnabled: boolean;
  onAnonymized?: (replacements: number) => void;
  onFinalText: (processedText: string) => void;
  onDeleteLastSentence: () => void;
}

const SECTION_HINT = /\b(se[cç][aã]o|sess[aã]o|secao|sessao)\b/i;

/** Escolhe a melhor alternativa: comando de seção e confiança pesam. */
function bestAlternative(result: SpeechRecognitionResultLike): string {
  let best = result[0]?.transcript ?? "";
  let bestScore = (result[0]?.confidence ?? 0) + (SECTION_HINT.test(best) ? 2 : 0);
  for (let i = 1; i < result.length; i++) {
    const alt = result[i];
    if (!alt?.transcript) continue;
    const score = (alt.confidence ?? 0) + (SECTION_HINT.test(alt.transcript) ? 2 : 0);
    if (score > bestScore) {
      best = alt.transcript;
      bestScore = score;
    }
  }
  return best;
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
  const shouldListenRef = useRef(false);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const processedFinalsRef = useRef<Set<number>>(new Set());
  const lastFinalRef = useRef<{ text: string; at: number }>({ text: "", at: 0 });
  const interimRawRef = useRef("");
  const callbacksRef = useRef({ onFinalText, onDeleteLastSentence, onAnonymized });
  callbacksRef.current = { onFinalText, onDeleteLastSentence, onAnonymized };
  const settingsRef = useRef({ specialtyId, anonymizeEnabled });
  settingsRef.current = { specialtyId, anonymizeEnabled };

  useEffect(() => {
    setIsSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
  }, []);

  const emitFinal = useCallback((raw: string) => {
    const setup = getSpecialty(settingsRef.current.specialtyId);
    const processed = processTranscript(raw, setup, settingsRef.current.anonymizeEnabled);
    if (processed.deleteLastSentence) callbacksRef.current.onDeleteLastSentence();
    if (processed.anonymizedReplacements > 0) {
      callbacksRef.current.onAnonymized?.(processed.anonymizedReplacements);
    }
    if (processed.text) callbacksRef.current.onFinalText(processed.text);
  }, []);

  const createRecognition = useCallback((): SpeechRecognitionLike | null => {
    const Constructor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Constructor) return null;
    const recognition = new Constructor();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      processedFinalsRef.current = new Set(); // nova sessão, índices zeram
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = bestAlternative(result);
        if (result.isFinal) {
          if (processedFinalsRef.current.has(i)) continue; // já entregue
          processedFinalsRef.current.add(i);
          const normalized = transcript.trim().toLowerCase();
          const now = Date.now();
          // Restart do Chrome às vezes reentrega o último final.
          if (normalized && normalized === lastFinalRef.current.text && now - lastFinalRef.current.at < 3000) continue;
          lastFinalRef.current = { text: normalized, at: now };
          interimRawRef.current = "";
          emitFinal(transcript);
        } else {
          interim += transcript;
        }
      }
      interimRawRef.current = interim;
      // Prévia já processada: seção/pontuação aparecem enquanto fala.
      if (interim.trim()) {
        const setup = getSpecialty(settingsRef.current.specialtyId);
        setInterimText(processTranscript(interim, setup, false).text);
      } else {
        setInterimText("");
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setError("Permissão de microfone negada. Libere o microfone no navegador.");
        shouldListenRef.current = false;
        setIsListening(false);
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        setError(`Erro de reconhecimento: ${event.error}`);
      }
    };

    recognition.onend = () => {
      if (shouldListenRef.current) {
        // Restart sem apagar a prévia: o próximo interim a substitui.
        restartTimerRef.current = setTimeout(() => {
          if (!shouldListenRef.current) return;
          try {
            recognition.start();
          } catch {
            setIsListening(false);
          }
        }, 250);
      } else {
        // Parou de vez: aproveita a prévia pendente, se houver e se ela
        // não for o último final já entregue.
        const pending = interimRawRef.current.trim();
        if (pending && pending.toLowerCase() !== lastFinalRef.current.text) {
          emitFinal(pending);
        }
        interimRawRef.current = "";
        setInterimText("");
        setIsListening(false);
      }
    };

    return recognition;
  }, [lang, emitFinal]);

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
    } catch {
      setIsListening(true); // já estava escutando
    }
  }, [createRecognition]);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
    recognitionRef.current?.stop(); // onend aproveita a prévia pendente
  }, []);

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      recognitionRef.current?.abort();
    };
  }, []);

  return { isSupported, isListening, interimText, error, start, stop };
}

export { removeLastSentence };
