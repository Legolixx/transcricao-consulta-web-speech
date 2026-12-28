// Referência rápida de termos clínicos e como ditá-los.
// Os dados vêm de lib/medicalCorrections.ts, junto das regras de correção.

import { MEDICAL_TERMS } from "@/lib/medicalCorrections";

export default function MedicalTerms() {
  return (
    <section className="card">
      <h2>Termos clínicos</h2>
      <ul className="help-list">
        {MEDICAL_TERMS.map((item) => (
          <li key={item.term}>
            <strong>{item.term}</strong>
            <span>{item.hint}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
