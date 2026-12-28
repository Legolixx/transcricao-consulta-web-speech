// Referência rápida de termos clínicos da especialidade ativa.
// Os dados vêm de lib/specialties.ts, junto das correções da área.

import type { SpecialtySetup } from "@/lib/specialties";

export default function MedicalTerms({ setup }: { setup: SpecialtySetup }) {
  return (
    <section className="card help-card">
      <h2>Termos de {setup.label}</h2>
      <p className="muted">{setup.tagline}.</p>
      <div className="chip-row">
        {setup.terms.map((item) => (
          <span key={item.term} className="chip chip-term" title={item.hint}>
            {item.term}
          </span>
        ))}
      </div>
      <ul className="help-list">
        {setup.terms.map((item) => (
          <li key={item.term}>
            <strong>{item.term}</strong>
            <span>{item.hint}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
