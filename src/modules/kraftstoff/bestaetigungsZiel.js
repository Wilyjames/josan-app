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

// HOTFIX 07.12.2026 — après la fin de la Schicht, le Mitarbeiter ne se confirme
// plus lui-même (bestaetigung/logic.js `selbstAntwortErlaubt`, befehle.js) :
// « erst bestätigen » l'envoyait vers un bouton qu'il n'a pas. Le texte dit QUI
// confirme ; `selbstBestaetigbar` vient de useMeineSchichten (absent = comme avant).
export const NICHT_BESTAETIGT_VORBEI_FEHLER = "Diese Schicht ist vorbei und NICHT bestätigt — nachträglich bestätigt nur die Einsatzleitung. Bitte bei der Einsatzleitung melden, dann Kraftstoff anfragen.";
export function nichtBestaetigtText(s) {
  return s && s.selbstBestaetigbar === false ? NICHT_BESTAETIGT_VORBEI_FEHLER : NICHT_BESTAETIGT_FEHLER;
}

export function bestaetigungsZiel(schichten, abgelehntId, heute) {
  const alle = (schichten || []).filter((s) => s && !s.bestaetigt);
  if (!alle.length) return null;
  // HOTFIX 07.12 : d'abord celles que le MA peut encore confirmer lui-même.
  const selbst = alle.filter((s) => s.selbstBestaetigbar !== false);
  const offen = selbst.length ? selbst : alle;
  if (abgelehntId) { const a = offen.find((s) => s.schichtId === abgelehntId); if (a) return a; }
  const h = tagIso(heute);
  return offen.find((s) => tagIso(s.datum) >= h) || offen[offen.length - 1];
}
