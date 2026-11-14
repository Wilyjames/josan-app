// 30.10.2026 · K3-REPARATUR (Audit 09-K5) — la logique du geste « Zuordnen & beantworten »
// (le composant vit dans components/AnfrageZuordnen.jsx).

export function anfrageZuordnenAntwort(fahrzeug) {
  const kz = fahrzeug ? `${fahrzeug.kennzeichen}${fahrzeug.name ? " · " + fahrzeug.name : ""}` : "";
  return `Dir wurde das Fahrzeug ${kz} zugeordnet.`;
}

/** Zuordnen, dann die Anfrage schließen. Scheitert das Zuordnen, bleibt die Anfrage offen. */
export async function anfrageZuordnen({ fp, anfrage, fahrzeug, akteur }) {
  await fp.zuordnen({ fahrzeugId: fahrzeug.id, mitarbeiterId: anfrage.maId, mitarbeiterName: anfrage.maName,
    akteur, erwartetMaId: fahrzeug.mitarbeiterId || null });
  await fp.fahrzeugAnfrageErledigen({ id: anfrage.id, antwort: anfrageZuordnenAntwort(fahrzeug) });
}
