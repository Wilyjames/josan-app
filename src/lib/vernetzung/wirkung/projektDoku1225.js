// ============================================================
//  FONCTIONS-1 · 25.12.2026 — DIE WOCHEN-DOKUMENTATION EINES PROJEKTS ENTSTEHT AM ENDE DER WOCHE (projekte.ablauf.projektDoku ; Schlüssel vernetzung:alle_tueren_1225).
//  Bis heute drückte jemand « Dokumentation erzeugen » und dann « Speichern », je Baustelle ; vergaß es jemand, fehlte das Blatt.
//  Hier : dieselbe Rechnung (dokuInhalt) und dieselbe Tür (projektDokuRepository.speichern) wie der Bildschirm, für die abgeschlossene Woche, nur wo gearbeitet wurde
//  und noch kein Blatt liegt. Es bleibt ein Entwurf : der Bildschirm rechnet ihn bis zur Unterschrift neu, unterschreiben kann ihn nur ein Mensch.
//  Eine gefallene Lesung ist kein leeres Blatt : dann wird nichts geschrieben.
// ============================================================
const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []);
const doku = () => Promise.all([import("../../../modules/projekte/projektDoku1214.js"), import("../../../modules/projekte/projektDokuRepository.js")]);

/** Darf diese Sitzung ein Blatt anlegen ? Dieselbe Antwort wie der Knopf des Bildschirms. */
export async function dokuDarf(drole) {
  const [[D], { rechteDienst }, { rechtOderStandard }] = await Promise.all([doku(), import("../../dienste.js"), import("../../rechteSpeicher.js")]);
  return D.projektDokuAn() && D.dokuRechte({ darf: rechteDienst.darf, recht: rechtOderStandard, drole }).erzeugen === true;
}

/** Die Baustellen eines Projekts, an denen in dieser Woche gearbeitet wurde. */
export function gearbeitet(D, projekt, kw, weeks) {
  return D.baustellenDesProjekts(projekt, weeks).filter((b) => { const i = D.dokuInhalt({ projekt, baustelle: b, kw, weeks }); return !!i && i.summe.schichten > 0; });
}
const VORHANDEN = new Set();   // ein Blatt verschwindet nicht : einmal gesehen, wird es in dieser Sitzung nicht mehr gefragt
/** Nur für die Bänke. */
export const _dokuVergessen = () => VORHANDEN.clear();
async function ohneBlatt(D, R, projekt, kw, weeks) {
  const offen = gearbeitet(D, projekt, kw, weeks).filter((b) => !VORHANDEN.has(`${projekt.id}|${b.id}|${kw}`)); if (!offen.length) return [];
  const da = await R.projektDokuRepository.lesen(projekt.id);
  return offen.filter((b) => { const s = D.dokuStand(da, { baustelle: b.id, kw }), hat = !!s.lebend || s.historie.length > 0; if (hat) VORHANDEN.add(`${projekt.id}|${b.id}|${kw}`); return !hat; });
}

/** @returns [{ id, kw }] : Projekte, denen für die abgeschlossene Woche mindestens ein Blatt fehlt. */
export async function dokuFehlt({ projekte, weeks, heute }) {
  const [D, R] = await doku(), K = D.kwVorwoche(heute), aus = []; if (!K) return aus;
  for (const p of L(projekte)) if (p.id && !p.archiviert && !p.geloescht && (await ohneBlatt(D, R, p, K.kw, weeks)).length) aus.push({ id: String(p.id), kw: K.kw });
  return aus;
}

/** Legt die fehlenden Blätter an. → wie viele. `quellen` : { hinweise, ln, nachtraege, bautagebuch(von, bis) }, alle gelesen. */
export async function dokuAnlegen({ projekt, kw, weeks, quellen }) {
  const [D, R] = await doku(), K = D.kwAusSchluessel(kw), offen = projekt && !projekt.archiviert && !projekt.geloescht && K ? await ohneBlatt(D, R, projekt, kw, weeks) : []; if (!offen.length) return 0;
  const bautagebuch = await quellen.bautagebuch(K.montag, K.sonntag), jetzt = new Date().toISOString(); let n = 0;
  for (const b of offen) {
    const inhalt = D.dokuInhalt({ projekt, baustelle: b, kw, weeks, nachtraege: quellen.nachtraege, hinweise: quellen.hinweise, ln: quellen.ln, bautagebuch, jetzt });
    await R.projektDokuRepository.speichern({ projektId: projekt.id, baustelle: b.id, kw, inhalt, zonen: D.zonenNorm(D.ZONEN_STANDARD) }); VORHANDEN.add(`${projekt.id}|${b.id}|${kw}`); n += 1;
  }
  return n;
}
