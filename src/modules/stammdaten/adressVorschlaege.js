// ============================================================
//  BAUSTELLEN OHNE ADRESSE · 23.12.2026 — CE QUE L'APP SAIT DÉJÀ, PROPOSÉ D'UN CLIC. PUR (le lecteur de clé est pur).
//  Clé `stammdaten:adress_vorschlag_1223` (AUS : rien de lu, rien de montré). Fiche : docs/schalter/stammdaten-adress-vorschlag-1223.md
//
//  L'Adressbuch est vide ; pourtant des adresses sont écrites ailleurs : le but d'une Tankanfrage, l'adresse du Kasten, un Treffpunkt.
//  Ce module les RASSEMBLE et dit d'où chacune vient. Il ne choisit rien et n'écrit rien : un humain dit oui, adresse par adresse
//  (AdressVorschlaege.jsx → mitBaustellenAdresse, la seule porte). Un nom de chantier n'est jamais pris pour une adresse.
//   · Tankanfrage : l'adresse du trajet appartient à la Baustelle principale (`primaer`). Sans elle et avec plusieurs Baustellen, on se tait.
//   · Une proposition a une PLZ et un Ort. Sans eux, le géocodeur devinerait.
//   · Un Treffpunkt n'est pas toujours la Baustelle : la source le dit, l'humain juge.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { adresseZerlegen, adresseZusammensetzen } from "../../lib/baustellen-adresse.js";
import { treffpunktTeile } from "../../lib/treffpunkt.js";

export const ADRESS_VORSCHLAG_1223 = "stammdaten:adress_vorschlag_1223";
export const adressVorschlagAn = () => { try { return schalterAn(ADRESS_VORSCHLAG_1223) === true; } catch { return false; } };

const L = (x) => (Array.isArray(x) ? x : []), txt = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
/** La norme du nom de la maison (baustellen-adresse.js) : casse, blancs, accents. */
export const nameNorm = (v) => txt(v).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
/** Deux écritures de la même adresse : « Bahnhofstr. 1, 12345 Ort » = « Bahnhofstraße 1 12345 Ort ». */
export const adresseNorm = (v) => nameNorm(v).replace(/ß/g, "ss").replace(/str(asse|\.)?(?=[\s\d,]|$)/g, "str").replace(/\b(deutschland|germany)\b/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Un texte devient une proposition seulement avec PLZ et Ort. */
function alsAdresse(text) {
  const f = adresseZerlegen(txt(text)); if (!/^\d{5}$/.test(f.plz) || !txt(f.ort)) return null;
  const felder = { strasse: f.strasse, plz: f.plz, ort: f.ort, land: f.land || "" }; return { felder, text: adresseZusammensetzen(felder) };
}
/** Les Einsätze de toutes les semaines, avec la date et l'adresse de leur Kasten. `lesen` : weekEinsaetze (lib/woche.js). */
export function einsaetzeAus(weeks, lesen) {
  return L(weeks).flatMap((w) => L(w && lesen(w)).map((e) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(w.monday)), kasten = L(w.blocks)[e.block];
    return { baustelle: e.baustelle, maId: e.maId, tp: e.tp, kastenAdresse: (kasten && kasten.addr) || "", datum: m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3] + (e.tag || 0))).toISOString().slice(0, 10) : "" };
  }));
}
const tagVon = (v) => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(txt(v)); return m ? m[1] : ""; };
const KARTE = /(^|\.)(maps\.app\.goo\.gl|goo\.gl|maps\.google\.[a-z.]+|google\.[a-z.]+)$/i;

/**
 * @param {{ zeilen: {name:string, status:string, einsaetze:number}[], einsaetze: object[], anfragen: object[]|null }} q
 *   zeilen : les lignes du panneau (adressZeilen) ; einsaetze : einsaetzeAus(weeks) ; anfragen null = pas lu
 * @returns {{ name:string, einsaetze:number, wahl:{ text:string, felder:object, n:number, zuletzt:string, quellen:{art:string,n:number}[], auchBei:number }[], links:string[] }[]}
 */
export function adressVorschlaege({ zeilen = [], einsaetze = [], anfragen = null } = {}) {
  const ziel = new Map(L(zeilen).filter((z) => z && z.status === "fehlt").map((z) => [nameNorm(z.name), { name: z.name, einsaetze: z.einsaetze || 0, je: new Map(), links: new Set() }]));
  const orte = new Map();   // la même adresse, à combien de Baustellen ? (un dépôt, un hôtel se reconnaît là)
  const dazu = (name, text, art, tag) => {
    const k = nameNorm(name), a = k && alsAdresse(text); if (!a) return;
    const n = adresseNorm(a.text); if (!orte.has(n)) orte.set(n, new Set()); orte.get(n).add(k);
    const z = ziel.get(k); if (!z) return;
    const v = z.je.get(n) || { ...a, n: 0, zuletzt: "", quellen: new Map() }; v.n += 1; v.quellen.set(art, (v.quellen.get(art) || 0) + 1); if (tag > v.zuletzt) v.zuletzt = tag; z.je.set(n, v);
  };
  for (const a of L(anfragen)) {
    const b = L(a && a.baustellen), b0 = b.find((x) => x && x.primaer === true) || (b.length === 1 ? b[0] : null); if (!b0) continue;
    dazu(typeof b0 === "object" ? b0.baustelle || b0.name : b0, a.zielAdresse, "tankanfrage", tagVon((a.schichtInfo && a.schichtInfo.datum) || a.datum || a.ts));
  }
  const gesehen = new Set();
  for (const e of L(einsaetze)) {
    if (!e) continue; const k = nameNorm(e.baustelle); if (!k) continue;
    const kasten = txt(e.kastenAdresse), tp = treffpunktTeile(e.tp), tag = tagVon(e.datum), einmal = (w) => { const s = `${k}|${w}`; if (gesehen.has(s)) return false; gesehen.add(s); return true; };
    if (kasten && einmal(`k|${kasten}`)) dazu(e.baustelle, kasten, "wochenplan", tag);
    if (tp.text && einmal(`t|${tp.text}`)) dazu(e.baustelle, tp.text.replace(/^Treffpunkt(?:\s*:\s*|\s+)/i, ""), "treffpunkt", tag);
    if (tp.url && KARTE.test(tp.host) && ziel.has(k)) ziel.get(k).links.add(tp.url);
  }
  return [...ziel.values()].map((z) => ({ name: z.name, einsaetze: z.einsaetze, links: [...z.links].slice(0, 3),
    wahl: [...z.je].map(([n, v]) => ({ text: v.text, felder: v.felder, n: v.n, zuletzt: v.zuletzt, quellen: [...v.quellen].map(([art, m]) => ({ art, n: m })), auchBei: orte.get(n).size - 1 }))
      .sort((a, b) => a.auchBei - b.auchBei || b.n - a.n || b.zuletzt.localeCompare(a.zuletzt) || a.text.localeCompare(b.text, "de")) }))
    .filter((z) => z.wahl.length || z.links.length).sort((a, b) => b.einsaetze - a.einsaetze || a.name.localeCompare(b.name, "de"));
}

const deutsch = (iso) => (iso ? iso.split("-").reverse().join(".") : "");
const ART = { tankanfrage: ["einer Tankanfrage", "Tankanfragen"], wochenplan: ["dem Wochenplan", "dem Wochenplan"], treffpunkt: ["einem Treffpunkt", "Treffpunkten"], kartenlink: ["dem Kartenlink im Treffpunkt", "dem Kartenlink im Treffpunkt"] };
/** D'où vient la proposition, en une phrase : « aus 4 Tankanfragen, zuletzt 12.12.2026 ». */
export function herkunft(w) {
  const q = L(w && w.quellen).map(({ art, n }) => { const a = ART[art] || [art, art]; return art === "tankanfrage" || art === "treffpunkt" ? (n === 1 ? a[0] : `${n} ${a[1]}`) : a[0]; });
  return `aus ${q.join(" und ")}${w && w.zuletzt ? `, zuletzt ${deutsch(w.zuletzt)}` : ""}${w && w.auchBei > 0 ? `. Achtung: dieselbe Adresse steht auch bei ${w.auchBei === 1 ? "einer anderen Baustelle" : `${w.auchBei} anderen Baustellen`}` : ""}`;
}

/** Une adresse trouvée par le géocodeur derrière un lien de carte → la même forme de proposition. */
export function wahlAusPunkt(adresse) {
  const a = adresse || {}, felder = { strasse: txt([a.strasse, a.hausnummer].filter(Boolean).join(" ")), plz: txt(a.plz), ort: txt(a.ort), land: "" };
  return /^\d{5}$/.test(felder.plz) && felder.ort ? { felder, text: adresseZusammensetzen(felder), n: 1, zuletzt: "", quellen: [{ art: "kartenlink", n: 1 }], auchBei: 0 } : null;
}

/** Les personnes déjà planifiées sur cette Baustelle, avec leur adresse de départ : seules leurs distances servent maintenant. */
export function personenDer(name, { einsaetze = [], mitarbeiter = [] } = {}) {
  const k = nameNorm(name), da = new Set(L(einsaetze).filter((e) => e && nameNorm(e.baustelle) === k).map((e) => txt(e.maId)).filter(Boolean));
  const l = L(mitarbeiter).filter((m) => m && da.has(txt(m.id))); return { mit: l.filter((m) => txt(m.start || m.adresse)), ohne: l.filter((m) => !txt(m.start || m.adresse)).length };
}
