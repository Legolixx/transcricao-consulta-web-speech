"use client";

// Área de texto editável com a transcrição + ações:
// copiar, baixar .txt, anonimizar o texto inteiro e limpar.

import { useState } from "react";
import { anonymizeText } from "@/lib/anonymize";

interface TranscriptEditorProps {
  value: string;
  onChange: (value: string) => void;
  /** Avisa a página quantos nomes foram mascarados ao anonimizar tudo. */
  onAnonymized: (replacements: number) => void;
}

export default function TranscriptEditor({
  value,
  onChange,
  onAnonymized,
}: TranscriptEditorProps) {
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

  // Roda a anonimização no texto já escrito (útil se ditou com a regra
  // desligada, ou colou um texto de outro lugar).
  function handleAnonymizeAll() {
    const { text, replacements } = anonymizeText(value);
    onChange(text);
    if (replacements > 0) onAnonymized(replacements);
  }

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const charCount = value.length;

  return (
    <section className="card editor-card">
      <div className="editor-header">
        <h2>Transcrição</h2>
        <div className="chip-row">
          <span className="chip chip-soft">{wordCount} palavras</span>
          <span className="chip chip-soft">{charCount} caracteres</span>
        </div>
      </div>

      <textarea
        className="editor"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={
          "O texto ditado aparece aqui, já organizado por seções.\n" +
          "Você também pode digitar e corrigir manualmente."
        }
        rows={16}
      />

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={handleCopy} disabled={!value}>
          {copied ? "Copiado!" : "Copiar"}
        </button>
        <button type="button" className="btn" onClick={handleDownload} disabled={!value}>
          Baixar .txt
        </button>
        <button type="button" className="btn" onClick={handleAnonymizeAll} disabled={!value}>
          Anonimizar texto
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
