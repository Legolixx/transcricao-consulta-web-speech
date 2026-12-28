"use client";

// Barra de seções da especialidade: mostra o comando de voz de cada seção
// e, clicando, insere o título manualmente (plano B se o ditado falhar).

import type { SpecialtySetup } from "@/lib/specialties";

interface SectionBarProps {
  setup: SpecialtySetup;
  onInsertSection: (title: string) => void;
}

export default function SectionBar({ setup, onInsertSection }: SectionBarProps) {
  return (
    <section className="card section-bar">
      <div className="section-bar-header">
        <h2>Seções — {setup.label}</h2>
        <p className="muted">
          Diga <strong>“seção queixa”</strong> (vale “sessão” também) ou clique
          para inserir o título.
        </p>
      </div>
      <div className="chip-row">
        {setup.sections.map((section) => (
          <button
            key={section.say}
            type="button"
            className="chip chip-section"
            title={`${section.title} — ${section.prompt}`}
            onClick={() => onInsertSection(section.title)}
          >
            “{section.say}”
          </button>
        ))}
      </div>
    </section>
  );
}
