"use client";

// Seletor de especialidade: um <select> + cartões clicáveis.
// Trocar a especialidade muda seções, termos e correções do ditado
// (ver lib/specialties.ts) e a cor de destaque da página.

import { SPECIALTIES, type SpecialtyId } from "@/lib/specialties";

interface SpecialtySelectProps {
  value: SpecialtyId;
  onChange: (id: SpecialtyId) => void;
  anonymizeEnabled: boolean;
  onToggleAnonymize: (enabled: boolean) => void;
  anonymizedCount: number;
}

export default function SpecialtySelect({
  value,
  onChange,
  anonymizeEnabled,
  onToggleAnonymize,
  anonymizedCount,
}: SpecialtySelectProps) {
  return (
    <section className="card specialty-card">
      <div className="specialty-header">
        <div>
          <h2>Especialidade</h2>
          <p className="muted">
            Cada especialidade tem seções, termos e correções próprias.
          </p>
        </div>
        <label className="select-label">
          <span className="sr-only">Escolher especialidade</span>
          <select
            className="select"
            value={value}
            onChange={(event) => onChange(event.target.value as SpecialtyId)}
          >
            {SPECIALTIES.map((specialty) => (
              <option key={specialty.id} value={specialty.id}>
                {specialty.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="specialty-grid" role="radiogroup" aria-label="Especialidades">
        {SPECIALTIES.map((specialty) => {
          const active = specialty.id === value;
          return (
            <button
              key={specialty.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={`specialty-option${active ? " is-active" : ""}`}
              style={
                {
                  "--option-accent": specialty.accent,
                  "--option-soft": specialty.accentSoft,
                } as React.CSSProperties
              }
              onClick={() => onChange(specialty.id)}
            >
              <strong>{specialty.label}</strong>
              <span>{specialty.tagline}</span>
            </button>
          );
        })}
      </div>

      <div className="anonymize-row">
        <label className="switch-label">
          <input
            type="checkbox"
            checked={anonymizeEnabled}
            onChange={(event) => onToggleAnonymize(event.target.checked)}
          />
          <span>
            Anonimizar nomes — nome falado vira <code>[paciente]</code>
          </span>
        </label>
        <span className="chip chip-soft" aria-live="polite">
          {anonymizedCount} {anonymizedCount === 1 ? "nome mascarado" : "nomes mascarados"}
        </span>
      </div>
      <p className="muted anonymize-hint">
        Diga <strong>“nome do paciente”</strong> no lugar do nome, ou dite
        normalmente: nomes próprios detectados são substituídos
        automaticamente. Revise o texto antes de usar.
      </p>
    </section>
  );
}
