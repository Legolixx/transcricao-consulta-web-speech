"use client";

// Barra superior enxuta: especialidade (psiquiatria é o foco/padrão,
// as outras ficam como opção secundária) + anonimização.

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
    <section className="card toolbar">
      <label className="toolbar-field">
        <span>Especialidade</span>
        <select
          className="select"
          value={value}
          onChange={(event) => onChange(event.target.value as SpecialtyId)}
        >
          {SPECIALTIES.map((specialty) => (
            <option key={specialty.id} value={specialty.id}>
              {specialty.label}
              {specialty.id === "psiquiatria" ? " (foco)" : ""}
            </option>
          ))}
        </select>
      </label>

      <label className="switch-label">
        <input
          type="checkbox"
          checked={anonymizeEnabled}
          onChange={(event) => onToggleAnonymize(event.target.checked)}
        />
        <span>
          Anonimizar nomes → <code>[paciente]</code>
        </span>
      </label>

      <span className="chip chip-soft" aria-live="polite">
        {anonymizedCount} {anonymizedCount === 1 ? "nome mascarado" : "nomes mascarados"}
      </span>
    </section>
  );
}
