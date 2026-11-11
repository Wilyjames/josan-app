// BA-05 · E2E Tank (11.11) — « Zur Bestätigung » doit mener à une Schicht
// que le MA PEUT confirmer. Avant : la première non confirmée de la liste,
// donc la plus ANCIENNE (26.10, passée) — le Plan s'ouvrait sur une semaine
// « vorbei » sans bouton « Bestätigen » : impasse.
// Ordre : la Schicht que le MA vient de se voir refuser ; sinon la première
// non confirmée d'aujourd'hui ou plus tard ; sinon la dernière non confirmée.
const tagIso = (d) => {
  if (!d) return "";
  if (typeof d === "string") return d.slice(0, 10);
  const x = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(x.getTime())) return "";
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};

export const NICHT_BESTAETIGT_FEHLER = "Diese Schicht ist noch NICHT bestätigt — erst bestätigen, dann Kraftstoff anfragen.";

export function bestaetigungsZiel(schichten, abgelehntId, heute) {
  const offen = (schichten || []).filter((s) => s && !s.bestaetigt);
  if (!offen.length) return null;
  if (abgelehntId) { const a = offen.find((s) => s.schichtId === abgelehntId); if (a) return a; }
  const h = tagIso(heute);
  return offen.find((s) => tagIso(s.datum) >= h) || offen[offen.length - 1];
}
