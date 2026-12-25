// ============================================================
//  ZIEL → PLAN · CE QUI ATTEND ENCORE SUR L'APPAREIL (ZWILLING-SMART-4, 25.12.2026).
//  Avant : quand le service Unterkunft ou Fahrgemeinschaft ne répondait pas, l'écriture restait dans la file de l'appareil (elle part toute seule),
//  mais la page disait « Reserviert » alors que le serveur n'avait aucun lit. Maintenant : « noch nicht gesendet » ; une fois la file vide, le serveur
//  est relu et lui seul fait dire « fertig » (une file vide peut aussi venir d'un refus).
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []);
export const DIENSTE = Object.freeze({ unterkunft: { name: "Unterkunft", keys: ["state:unterkunft"] }, fahrten: { name: "Fahrten", keys: ["state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft", "state:fahrgemeinschaften"] } });
export const GEHT_RAUS = "noch nicht gesendet, geht von selbst raus, sobald wieder Netz da ist";
export const FEHLT_WORT = "nicht auf dem Server angekommen, bitte dort nachsehen";
export const hausSchlange = async (keys) => (await import("../../lib/ehrlicheRueckmeldung.js")).wartetInSchlange(keys);

/** Le serveur a dit non (droit, contenu) : l'écriture reste sur l'appareil avec son motif et ne part plus seule. Ce n'est plus « geht von selbst raus ». */
export const hausAbgelehnt = async (keys) => { try { return (await import("../../lib/storage.js")).ausstehendeSchreibungen().some((x) => keys.includes(x.key) && /verweigert$/.test(x.grund)); } catch { return false; } };

/** Ce que ce « Ja » (ou ce « Rückgängig ») a écrit et qui n'est pas encore parti. → { unterkunft?: "wartet", fahrten?: "wartet" } ou null */
export async function wartetNoch({ betten, fahrten, mitfahrt }, schlange = hausSchlange) {
  const aus = {};
  if (L(betten).length && (await schlange(DIENSTE.unterkunft.keys))) aus.unterkunft = "wartet";
  if ((fahrten || (mitfahrt && L(mitfahrt.da).length)) && (await schlange(DIENSTE.fahrten.keys))) aus.fahrten = "wartet";
  return Object.keys(aus).length ? aus : null;
}
/** « Unterkunft: noch nicht gesendet, … ». */
export const wartetSatz = (w) => Object.entries(w || {}).filter(([, s]) => s !== "da").map(([d, s]) => `${DIENSTE[d].name}: ${s === "wartet" ? GEHT_RAUS : FEHLT_WORT}.`).join(" ");
/** L'état d'un service après le oui : null (parti), "wartet" ou "fehlt". */
export const standVon = (e, dienst) => { const s = e && e.wartet && e.wartet[dienst]; return s && s !== "da" ? s : null; };

const hausLesen = {
  frisch: async (keys) => (await import("../../lib/leseFehler.js")).zustandNeuLesen(keys),
  betten: async () => { const l = await (await import("../assistent/voll1224/haus-unterkunft.js")).UK_LESEN.unterkuenfte(); return l && new Set(l.flatMap((u) => L(u && u.belegungen).map((b) => b && b.id))); },
  vorschlaege: async () => { const l = await (await import("../fahrgemeinschaft/repository.js")).fgVorschlagRepository.liste(); return l && new Set(l.map((v) => v && v.id)); },
};
/** La file est-elle vide ? Alors le serveur est relu. → le nouvel état des services, ou null : ça attend encore, ou pas lisible. */
export async function nachsehen(ergebnis, { schlange = hausSchlange, abgelehnt = hausAbgelehnt, lesen = hausLesen, nachziehen = async (e) => (await import("../planspiel1215/host/plan1222/hand/index.js")).handNachziehen(e) } = {}) {
  const w = (ergebnis && ergebnis.wartet) || {}, neu = { ...w }; let anders = false, mitfahrt = ergebnis && ergebnis.mitfahrt;
  for (const d of Object.keys(w)) {
    if (w[d] === "wartet" && (await abgelehnt(DIENSTE[d].keys))) { neu[d] = "fehlt"; anders = true; continue; }
    if (w[d] !== "wartet" || (await schlange(DIENSTE[d].keys))) continue;
    try {
      await lesen.frisch(DIENSTE[d].keys); let da;
      if (d === "unterkunft") { const s = await lesen.betten(); if (!s) continue; da = L(ergebnis.betten).every((b) => L(b.neu).every((x) => s.has(x.id))); }
      else if (mitfahrt && mitfahrt.ergebnis) { const e = await nachziehen(mitfahrt.ergebnis); if (!e) continue; mitfahrt = { ...mitfahrt, ergebnis: e }; da = !L(e.schritte).some((x) => x.stand === "wartet" || x.stand === "nicht_bestaetigt"); }
      else { const s = await lesen.vorschlaege(); if (!s) continue; da = L(ergebnis.fahrten && ergebnis.fahrten.ziele).every((z) => L(z.ids).every((id) => s.has(id))); }
      neu[d] = da ? "da" : "fehlt"; anders = true;
    } catch { /* pas lisible : redemandé au tour suivant */ }
  }
  return anders ? { ...ergebnis, ...(mitfahrt ? { mitfahrt } : {}), wartet: neu } : null;
}
