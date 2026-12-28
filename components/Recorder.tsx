"use client";

// Botão de gravar/parar + status da escuta + texto provisório (interim).

interface RecorderProps {
  isSupported: boolean | null;
  isListening: boolean;
  interimText: string;
  error: string | null;
  onStart: () => void;
  onStop: () => void;
}

export default function Recorder({
  isSupported,
  isListening,
  interimText,
  error,
  onStart,
  onStop,
}: RecorderProps) {
  return (
    <section className="card">
      <div className="recorder-row">
        <button
          type="button"
          className={isListening ? "btn btn-stop" : "btn btn-record"}
          onClick={isListening ? onStop : onStart}
          disabled={isSupported === false}
        >
          {isListening ? "■ Parar" : "● Iniciar ditado"}
        </button>
        <span className="status" aria-live="polite">
          {isSupported === null && "Verificando suporte do navegador…"}
          {isSupported === false && "Sem suporte à Web Speech API neste navegador."}
          {isSupported && !isListening && "Pronto para ditar em pt-BR."}
          {isListening && "Ouvindo em pt-BR… fale naturalmente."}
        </span>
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
