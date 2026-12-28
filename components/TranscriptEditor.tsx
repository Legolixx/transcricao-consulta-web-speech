"use client";

// Área de texto editável com a transcrição + ações de copiar/baixar/limpar.

import { useState } from "react";

interface TranscriptEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function TranscriptEditor({ value, onChange }: TranscriptEditorProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    const blob = new Blob([value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transcricao-consulta.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <section className="card">
      <div className="editor-header">
        <h2>Transcrição</h2>
        <span className="muted">{wordCount} palavras</span>
      </div>

      <textarea
        className="editor"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="O texto ditado aparece aqui. Você também pode digitar e corrigir manualmente."
        rows={14}
      />

      <div className="actions">
        <button type="button" className="btn" onClick={handleCopy} disabled={!value}>
          {copied ? "Copiado!" : "Copiar"}
        </button>
        <button type="button" className="btn" onClick={handleDownload} disabled={!value}>
          Baixar .txt
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => onChange("")}
          disabled={!value}
        >
          Limpar
        </button>
      </div>
    </section>
  );
}
