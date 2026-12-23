// ============================================================
//  P-INNEN-SIGNALE · 20.12.2026 (ordre COORD2 n°102, L2) — LA LECTURE « signale » COMMUNE DES INTÉRIEURS
//  (clé fix:planspiel_innen_signale_1220, AUS).
//  Relevé docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md : 13 intérieurs (Anträge, Baustelle, Berichte, Fahrgemeinschaft,
//  Finanzen, Fuhrpark, Kommunikation, Kraftstoff, Material, QM, Unterkunft, Verwaltung, Wochenplan) disaient « signale: nicht
//  gelesen » ; Mitarbeiter n'avait pas de section Signale lue.
//  LA SOURCE : celle que l'intérieur Signale lit déjà (lesen/innen/signale.js) — le catalogue V2 des signaux (du CODE,
//  signale1216/signalPlan.js) et les messages en attente de la Glocke de la personne connectée (`meldungen`, posée par l'hôte).
//  Aucune requête neuve ici : on DÉRIVE de `quellen.meldungen` déjà présente ; absente → rien n'est posé → le lecteur dit
//  « signale: nicht gelesen » (jamais 0, jamais inventé).
//  LA DÉRIVATION (la même règle que l'intérieur Signale) : un message → son type V2 (signalVon(typ) || neuVon("glocke:"+typ)) ;
//  paie (lohn, vorschuss, gehalt, ou destiné à lohn seul) : jamais ; bestätigt : n'est plus en attente ; absence (abwesen,
//  krank, urlaub) : JAMAIS reliée à quoi que ce soit (ni personne, ni Baustelle) — elle ne sort pas de cette lecture.
//  LUS : id, typ, an, created_at, gelesen_am, bestaetigt_am, et dans `ziel` SEULEMENT { art, id } / maId / baustelleKey
//  (des identifiants). JAMAIS : titel, text, details, daten (nom, ville, motif, montant possibles).
//  FILTRE PAR DOMAINE : un lecteur à liste SIGNALE reçoit les entrées de SES codes ; Mitarbeiter et Baustelle reçoivent une
//  section Signale construite ici (la personne / la Baustelle visée par l'identifiant du message).
//  AUS (clé absente, illisible, ≠ "an") : `innenSignaleQuellen` rend l'objet reçu lui-même, `innenSignaleSektion` le modèle
//  lui-même — rendu identique à l'octet (banc host/__tests__/innen-signale-1220.test.jsx).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { signalVon, neuVon } from "../../signale1216/signalPlan.js";
import { istPaie, erledigt } from "../lesen/innen/signale.js";
import { isoTag, baustellenIndex } from "../lesen/innen/_innen.js";

export const INNEN_SIGNALE_1220_SCHALTER = "fix:planspiel_innen_signale_1220";
export function innenSignaleAn(an = schalterAn) {
  try { return an(INNEN_SIGNALE_1220_SCHALTER) === true; } catch { return false; }
}

/** Les intérieurs à liste SIGNALE (Projekte depuis le 23.12.2026 : éteint quand la liste fut écrite) + les deux sections construites ici. */
export const SIGNALE_LISTE_DOMAENEN = Object.freeze(["antraege", "berichte", "fahrgemeinschaft", "finanzen", "fuhrpark", "kommunikation", "kraftstoff", "material", "projekte", "qm", "unterkunft", "verwaltung", "wochenplan"]);
export const SIGNALE_SEKTION_DOMAENEN = Object.freeze(["mitarbeiter", "baustelle"]);

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const PAIE = /lohn|vorschuss|gehalt/i;
const ABWESEND = /abwesen|krank|urlaub/i;

function planTyp(typ) {
  const t = txt(typ);
  if (!t || PAIE.test(t)) return null;
  const s = signalVon(t) || neuVon(`glocke:${t}`);
  return s && !istPaie(s) ? s : null;
}
/** La personne d'un message, par identifiant seulement : « ma:<id> », ziel.maId, ziel.objekt|ziel { art: "person", id }. */
function maVon(m) {
  const a = /^ma:(.+)$/.exec(txt(m.an));
  if (a) return a[1];
  const z = istObj(m.ziel) ? m.ziel : null;
  if (!z) return null;
  if (txt(z.maId)) return txt(z.maId);
  const o = istObj(z.objekt) ? z.objekt : z;
  return txt(o.art) === "person" && txt(o.id) ? txt(o.id) : null;
}
/** La Baustelle d'un message, par identifiant seulement : ziel.baustelleKey, ziel.objekt|ziel { art: "baustelle", id }. */
function bauVon(m) {
  const z = istObj(m.ziel) ? m.ziel : null;
  if (!z) return null;
  if (txt(z.baustelleKey)) return txt(z.baustelleKey);
  const o = istObj(z.objekt) ? z.objekt : z;
  return txt(o.art) === "baustelle" && txt(o.id) ? txt(o.id) : null;
}

/**
 * La file dérivée : [{ id, code, codes, titel, datum, ma?, baustelle? }] (une entrée par message en attente, hors paie, hors absence) ;
 * null si `meldungen` n'est pas lue.
 */
export function signaleAusMeldungen(meldungen, { baustellen = null } = {}) {
  if (!Array.isArray(meldungen)) return null;
  const idx = baustellenIndex(Array.isArray(baustellen) ? baustellen : null);
  const ids = new Set(Array.isArray(baustellen) ? baustellen.map((b) => txt(b && b.id)).filter(Boolean) : []);
  const bauId = (b) => (ids.has(b) ? b : idx ? idx(b) : null);   // l'id de l'hôte tel quel, sinon par la même norme que les maisons
  const out = [];
  for (const m of meldungen) {
    if (!istObj(m) || !txt(m.id)) continue;
    const s = planTyp(m.typ);
    if (!s) continue;
    if (erledigt(m)) continue;   // comme la cloche de l'app (C2-BLOCKADEN 23.12)
    if (ABWESEND.test(s.typ) || ABWESEND.test(txt(m.typ))) continue;   // jamais reliée, jamais montrée hors de l'intérieur Signale
    // les codes sous lesquels un lecteur peut connaître ce message : le type V2, le typ de la Glocke, les sources d'avant du type
    //  (« glocke:<x> », « regel:<x> » → x) — un lecteur qui nomme l'ancien code (ex. unterkunft_fehlt) le retrouve
    const codes = [...new Set([s.typ, txt(m.typ), ...(Array.isArray(s.vorher) ? s.vorher : []).map((v) => txt(v).replace(/^[a-z]+:/, ""))].filter((c) => c && !PAIE.test(c)))];
    const e = { id: `meldung:${txt(m.id)}`, code: s.typ, codes, titel: txt(s.name) || s.typ, datum: isoTag(m.created_at) || null };
    const ma = maVon(m); if (ma) e.ma = ma;
    const b = bauVon(m); const bid = b ? bauId(b) : null; if (bid) e.baustelle = bid;
    out.push(e);
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

/**
 * Les sources d'un intérieur avec `signale` posée (dérivée, filtrée par domaine). AUS, domaine hors liste, `signale` déjà là,
 * ou `meldungen` non lue → `quellen` lui-même.
 * @param {string} domaene  @param {object} quellen  @param {{ an?: Function, codes?: object }} o  codes = mod.SIGNALE du lecteur
 */
export function innenSignaleQuellen(domaene, quellen, { an = schalterAn, codes = null } = {}) {
  if (!innenSignaleAn(an) || !istObj(quellen) || quellen.signale !== undefined) return quellen;
  const liste = SIGNALE_LISTE_DOMAENEN.includes(domaene), sektion = SIGNALE_SEKTION_DOMAENEN.includes(domaene);
  if (!liste && !sektion) return quellen;
  const alle = signaleAusMeldungen(quellen.meldungen, { baustellen: quellen.baustellen });
  if (!alle) return quellen;
  const hat = (c) => istObj(codes) && Object.prototype.hasOwnProperty.call(codes, c);
  const meine = liste ? alle.map((e) => { const c = e.codes.find(hat); return c ? { ...e, code: c } : null; }).filter(Boolean)
    : domaene === "baustelle" ? alle.filter((e) => e.baustelle) : alle.filter((e) => e.ma);
  const out = { ...quellen, signale: meine };
  if (istObj(quellen.quellenAm) && quellen.quellenAm.meldungen) out.quellenAm = { ...quellen.quellenAm, signale: quellen.quellenAm.meldungen };
  return out;
}

const gruppe = (eintraege) => {
  const je = new Map();
  for (const e of eintraege) { if (!je.has(e.code)) je.set(e.code, { code: e.code, titel: e.titel, anzahl: 0, objekte: [] }); je.get(e.code).anzahl += 1; }
  return [...je.values()].sort((a, b) => a.code.localeCompare(b.code));
};

/**
 * La section Signale de Mitarbeiter et de Baustelle : [{ code, titel, anzahl, objekte: [] }] (aucun nom, aucun id de personne).
 *  · Mitarbeiter : les messages qui visent la personne ouverte (`ma`) ; sans `ma`, ceux qui visent une personne de la liste
 *    montrée (sinon rien : un compte qui ne voit que lui-même ne compte que lui) ;
 *  · Baustelle : les messages qui visent la Baustelle ouverte, de la KW montrée (le lecteur les a déjà filtrés : modell.signale).
 * AUS, domaine autre, modèle refusé, ou `signale` non posée dans les sources → le modèle lui-même.
 */
export function innenSignaleSektion(domaene, modell, quellen, { an = schalterAn, ma = null } = {}) {
  if (!innenSignaleAn(an) || !SIGNALE_SEKTION_DOMAENEN.includes(domaene) || !istObj(modell) || modell.verweigert === true) return modell;
  if (!istObj(quellen) || !Array.isArray(quellen.signale)) return modell;
  let eintraege;
  if (domaene === "baustelle") {
    if (!Array.isArray(modell.signale)) return modell;   // aperçu sans Baustelle, ou KW non lue : tel quel
    const ids = new Set(modell.signale.map((z) => txt(z && z.id)));
    eintraege = quellen.signale.filter((e) => ids.has(e.id));
  } else {
    const ziel = txt(ma);
    if (ziel) eintraege = quellen.signale.filter((e) => e.ma === ziel);
    else if (modell.namenSichtbar === true && Array.isArray(quellen.mitarbeiter)) { const alle = new Set(quellen.mitarbeiter.map((x) => txt(x && x.id))); eintraege = quellen.signale.filter((e) => alle.has(e.ma)); }
    else return modell;
  }
  const stand = istObj(modell.stand) ? { ...modell.stand, ...(istObj(modell.stand.quellen) ? { quellen: { ...modell.stand.quellen, signale: "gelesen" } } : {}) } : modell.stand;
  const nichtGelesen = Array.isArray(modell.nichtGelesen) ? modell.nichtGelesen.filter((x) => !(x && (x.id === "signale" || x === "signale"))) : modell.nichtGelesen;
  return { ...modell, signale: gruppe(eintraege), ...(stand !== undefined ? { stand } : {}), ...(nichtGelesen !== undefined ? { nichtGelesen } : {}) };
}
