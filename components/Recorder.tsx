"use client";

// Botão grande de gravar/parar + status + texto provisório (interim).
// Enquanto ouve, o botão pulsa e aparecem barrinhas animadas de "áudio".

interface RecorderProps {
  isSupported: boolean | null;
  isListening: boolean;
  interimText: string;
  error: string | null;
  specialtyLabel: string;
  onStart: () => void;
  onStop: () => void;
}

export default function Recorder({
  isSupported,
  isListening,
  interimText,
  error,
  specialtyLabel,
  onStart,
  onStop,
}: RecorderProps) {
  return (
    <section className="card recorder-card">
      <div className="recorder-row">
        <button
          type="button"
          className={`mic-button${isListening ? " is-listening" : ""}`}
          onClick={isListening ? onStop : onStart}
          disabled={isSupported === false}
          aria-pressed={isListening}
          aria-label={isListening ? "Parar ditado" : "Iniciar ditado"}
        >
          <span className="mic-icon" aria-hidden="true">
            {isListening ? "■" : "🎙"}
          </span>
          <span>{isListening ? "Parar" : "Iniciar ditado"}</span>
        </button>

        <div className="recorder-status">
          <span
            className={`chip ${isListening ? "chip-live" : "chip-soft"}`}
            aria-live="polite"
          >
            <span className="status-dot" aria-hidden="true" />
            {isSupported === null && "Verificando suporte…"}
            {isSupported === false && "Sem suporte neste navegador"}
            {isSupported && !isListening && "Pronto para ditar"}
            {isListening && "Ouvindo em pt-BR"}
          </span>
          <p className="muted recorder-hint">
            Setup ativo: <strong>{specialtyLabel}</strong>. Fale naturalmente e
            use os comandos de pontuação e de seção.
          </p>
          {isListening && (
            <div className="equalizer" aria-hidden="true">
              <span /><span /><span /><span /><span />
            </div>
          )}
        </div>
      </div>

      {isListening && (
        <p className="interim" aria-live="polite">
          {interimText || "…"}
        </p>
      )}

      {error && <p className="error">{error}</p>}
    </section>
  );
}
