// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (parcours 002, P002-2) — Stunden : l'Ist que le Mitarbeiter a DÉCLARÉ (st « offen »
//  + meldung, le seul état qu'il écrit depuis AUD-D07-G2-005) et que personne n'a encore tamponné. `spiegelFuer` n'en
//  garde rien (istZeit seulement pour un relevé « ok ») : la ligne disait « Ist fehlt » et « Jetzt nachtragen » rouvrait
//  la même Schicht, sans fin. Ici : la plage déclarée, pour la ligne « wird geprüft ». Pur. Null sans déclaration.
// ============================================================
export function gemeldeteZeit(befund, e) {
  const roh = befund && typeof befund.istFuer === "function" ? befund.istFuer(e) : null;
  if (!roh || typeof roh !== "object" || !roh.meldung) return null;
  const m = typeof roh.meldung === "object" ? roh.meldung : {};
  const von = m.von || roh.von || "", bis = m.bis || roh.bis || "";
  return von && bis ? { von, bis } : null;
}
