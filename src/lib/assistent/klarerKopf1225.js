// S2, 25.12.2026 — VOR DEM DOPPELPUNKT STEHT DER AUFTRAG, DANACH DIE WORTE DER PERSON. « Schick Max eine Nachricht: Kannst du morgen kommen? » las die Grammatik als Frage (« kannst »),
// « Erinner mich am 20.01. an: Audit-Termin » als Auftrag für den Kalender. Beide gingen nie hinaus. Der Kopf des Satzes entscheidet. PUR.
const FORM = [["schick", /^(?:bitte\s+)?(?:schick|send)\p{L}*\s[^:]*\bnachricht\b[^:]*:\s/iu], ["erinnere", /^(?:bitte\s+)?erinner\p{L}*\s+mich\b[^:]*(?::\d\d[^:]*)*:\s/iu]];
export function klarerKopf(satz, lesart) {
  const f = lesart && FORM.find(([, re]) => re.test(String(satz || "").trim())); if (!f || (lesart.verb === f[0] && !lesart.objekt)) return lesart;
  return { ...lesart, verb: f[0], objekt: null, objekte: [] };
}
