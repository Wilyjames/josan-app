// ============================================================
//  MA-3 · 24.12.2026 (F2) — DEUX APPAREILS, UN SEUL GESTE (clé ma:zwei_geraete_1224, éteinte : rien ne change).
//  Le geste fait sans réseau sur le premier téléphone repart au retour du réseau ; entre-temps la même personne l'a refait sur le second.
//  Mesuré au banc : la Krankmeldung, l'Urlaub et le Tankbeleg arrivaient DEUX fois ; la Zusage déjà arrivée restait en file pour toujours
//  (« 1 Änderung wartet … automatisch gesendet », cause « positionell »), avec elle toute réponse suivante.
//  Ici, seulement quand storage.js fusionne une saisie de la file (jamais un envoi direct) :
//   · une demande NEUVE de la file dont le serveur a, depuis la lecture, la jumelle exacte (même personne, même genre, mêmes jours ou même
//     Tankung et même montant, encore valable) et qui n'apporte rien de plus ne repart pas ; ses cloches et son avis d'arrivée non plus.
//     Une pièce jointe, une remarque ou un montant différent : les deux restent, rien ne se perd.
//   · une Zusage : par Schicht, au contenu (`v`), jamais à l'index. Même réponse des deux côtés : celle du serveur reste. Deux réponses de la
//     personne elle-même (quelle « app ») : la plus récente vaut, l'autre est tracée. Tout doute : null, la file garde sa règle d'hier.
//  PUR : aucune lecture, aucun appel. Banc : src/__tests__/nachsenden-doppelt-1224.test.js · fiche : docs/schalter/ma-zwei-geraete-1224.md
// ============================================================
import { schalterWertGemerkt } from "./schalterKarte.js";

export const ZWEI_GERAETE_SCHALTER = "ma:zwei_geraete_1224";
/** Sans carte lue (app rouverte, connexion), la dernière valeur du serveur gardée par l'appareil. */
export function zweiGeraeteAn() { try { return schalterWertGemerkt(ZWEI_GERAETE_SCHALTER) === "an"; } catch { return false; } }

const obj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const kanon = (x) => JSON.stringify(x, (k, v) => (obj(v) ? Object.fromEntries(Object.keys(v).sort().map((y) => [y, v[y]])) : v));
const gleich = (a, b) => kanon(a === undefined ? null : a) === kanon(b === undefined ? null : b);
const leer = (x) => x == null || x === "" || x === false || (Array.isArray(x) && !x.length) || (obj(x) && !Object.keys(x).length);
const liste = (x) => (Array.isArray(x) ? x.filter(obj) : []);
const wort = (x) => String(x == null ? "" : x).trim().toLowerCase();

const WEG = new Set(["abgelehnt", "zurueckgezogen", "zurückgezogen", "storniert", "hinfaellig", "hinfällig", "geloescht", "gelöscht"]);
const gilt = (x) => !x.geloescht && !WEG.has(wort(x.status));
const person = (x) => wort(x.maId || x.name);
/** Ce qui change d'un envoi à l'autre sans rien dire de neuf. */
const NEBEN = new Set(["id", "erstellt", "createdAt", "ts", "am", "status", "entwurfId", "clientRequestId", "sendeSchluessel", "eingereichtAm", "aktualisiertAm", "updatedAt", "version"]);
/** `x` dit-il quelque chose que `zwilling` ne dit pas ? */
const mehr = (x, zwilling, ausser) => Object.keys(x).some((k) => !NEBEN.has(k) && !ausser.has(k) && !leer(x[k]) && !gleich(x[k], zwilling[k]));

const ANTRAG_ARTEN = new Set(["krank", "urlaub", "unbezahlt", "fortbildung"]);
const ANTRAG_KENNT = new Set(["maId", "name"]);
const antragZwilling = (a) => (z) => gilt(z) && z.typ === a.typ && !!a.von && z.von === a.von && (z.bis || "") === (a.bis || "") && person(z) === person(a) && !mehr(a, z, ANTRAG_KENNT);
/** Le même reçu photographié deux fois : autre fichier, autre empreinte, même Tankung, même montant. Seulement si ce montant couvre toute la Tankung et tient
 *  en une pièce : deux reçus de 20 € pour 40 € sont deux vrais reçus. Un kilomètre, une station ou un trajet en plus : les deux restent. */
const BELEG_KENNT = new Set(["dateien", "dateiId", "dateienSha256", "teile", "ocrBetrag", "ocrStatus", "ocrTickets", "ocrNichtGelesen"]);
const einTeil = (b) => !Array.isArray(b.teile) || b.teile.length <= 1;
const belegZwilling = (b) => (z) => gilt(z) && !!b.transaktionId && z.transaktionId === b.transaktionId && Number(b.belegBetrag) > 0 && Number(z.belegBetrag) === Number(b.belegBetrag)
  && Number(b.betragGesendet) > 0 && Number(b.belegBetrag) >= Number(b.betragGesendet) && einTeil(b) && einTeil(z) && !mehr(b, z, BELEG_KENNT);

/** Retire de `wert` les éléments neufs de la file qui ont leur jumelle neuve au serveur. */
function ohneZwillinge(basis, meins, server, wert, passt) {
  const b = new Set(liste(basis).map((x) => String(x.id))), s = new Map(liste(server).map((x) => [String(x.id), x])), weg = [];
  const neuDort = [...s.values()].filter((x) => !b.has(String(x.id)));
  for (const x of liste(meins)) if (x.id != null && !b.has(String(x.id)) && !s.has(String(x.id)) && gilt(x) && neuDort.some(passt(x))) weg.push(String(x.id));
  return weg.length ? { wert: wert.filter((x) => !(x && weg.includes(String(x.id)))), weg } : null;
}

/** state:conf2, par Schicht. → { wert, konflikte } ou null (doute). */
export function zusagenFusion(basis, meins, server) {
  if (![basis, meins, server].every(obj)) return null;
  const wert = { ...server }, konflikte = [];
  if (Object.keys(basis).some((k) => !(k in meins))) return null;   // un retrait n'est pas une réponse
  for (const k of Object.keys(meins)) {
    if (gleich(meins[k], basis[k])) continue;
    const m = meins[k], b = obj(basis[k]) ? basis[k] : {}, s = obj(server[k]) ? server[k] : {};
    if (!obj(m) || !obj(m.schichten)) return null;
    const ms = m.schichten, bs = obj(b.schichten) ? b.schichten : {}, ss = obj(s.schichten) ? s.schichten : {}, neu = { ...ss };
    for (const f of Object.keys(bs)) if (!(f in ms) || !(f in ss) || !obj(bs[f]) || !obj(ss[f]) || !bs[f].v || bs[f].v !== ss[f].v) return null;   // une place a bougé : la Disposition a renuméroté, un index ne se devine pas
    for (const f of Object.keys(ms)) {
      if (gleich(ms[f], bs[f])) continue;
      if (gleich(ss[f], bs[f])) { neu[f] = ms[f]; continue; }
      const x = ms[f], y = ss[f];
      if (!obj(x) || !obj(y) || !x.v || x.v !== y.v) return null;
      if (x.st === y.st) continue;
      if (x.quelle !== "app" || y.quelle !== "app") return null;   // le bureau a répondu à sa place : une personne tranche
      const ich = String(x.ts || "") > String(y.ts || "");
      neu[f] = ich ? x : y; konflikte.push({ pfad: `${k}.schichten.${f}`, server: y, meins: x, gewinner: ich ? "meins" : "server" });
    }
    for (const f of Object.keys(m)) if (f !== "schichten" && f !== "ts" && !gleich(m[f], b[f]) && !gleich(m[f], s[f]) && !(f in s ? gleich(s[f], b[f]) : true)) return null;
    wert[k] = { ...m, ...s, ...Object.fromEntries(Object.keys(m).filter((f) => f !== "schichten" && f !== "ts" && !gleich(m[f], b[f])).map((f) => [f, m[f]])), ts: [m.ts, s.ts].filter(Boolean).sort().pop(), schichten: neu };
  }
  return { wert, konflikte };
}

/** Appelée par storage.js sur la valeur fusionnée. → null (rien à dire) ou { wert, weg, konflikte?, sicher? }. `sicher` : jugé au contenu, l'index ne la gare plus. */
export function nachsendenDoppelt(key, { basis, meins, server, wert } = {}) {
  if (!zweiGeraeteAn()) return null;
  if (key === "state:conf2") { const z = zusagenFusion(basis, meins, server); return z && { ...z, weg: [], sicher: true }; }
  if (key === "state:antraege" && [basis, meins, server, wert].every(Array.isArray)) return ohneZwillinge(basis, meins, server, wert, (a) => (ANTRAG_ARTEN.has(a.typ) ? antragZwilling(a) : () => false));
  if (key === "state:fuelreq" && [basis, meins, server, wert].every(obj)) {
    const z = ohneZwillinge(basis.belege, meins.belege, server.belege, liste(wert.belege), belegZwilling);
    return z && { wert: { ...wert, belege: z.wert }, weg: z.weg };
  }
  return null;
}

/** Les cloches d'un geste qui ne repart pas : `json` de state:notifv2 en file → le même sans elles, ou null (rien à retirer). */
export function glockenOhne(json, weg) {
  try {
    const l = JSON.parse(json), ids = (weg || []).filter((x) => String(x).length >= 6); if (!Array.isArray(l) || !ids.length) return null;
    const rest = l.filter((g) => !(g && ids.some((x) => String(g.id || "").includes(x))));
    return rest.length === l.length ? null : JSON.stringify(rest);
  } catch { return null; }
}
