// ============================================================
//  C2-INTERIEURS-2 · 21.12.2026 — LES SOURCES RÉELLES QUE LE DESSIN PERDAIT (clé fix:planspiel_innen_bild_quellen_1221, AUS).
//  Banc du chemin AFFICHÉ (host/__tests__/innen-angezeigt-1221.test.jsx : innenMotorBauen#lesen → ansichtFuer en « nur Bild ») :
//  les lectures 1220 arrivent bien dans le MODÈLE, mais le dessin (universModell.js) en jetait une partie :
//   · Baustelle : le matériel de chaque Schicht (fix:planspiel_innen_bau_material_1220) — baustelleObjekte ne dessinait que
//     Schichten, Unterkunft, Tagesberichte, LN ; et ses ids (« tagesbericht:0 ») n'étaient pas ceux des Abläufe (« tagesbericht:<datum> ») ;
//   · Mitarbeiter : LN (fix:planspiel_innen_ma_ln_1220), Tagesberichte, Unterkunft, Fahrgemeinschaft de la personne — l'adaptateur ne
//     dessinait que Tankanfragen et Anträge ;
//   · Profile (16 sur 17) : le tableau du catalogue (« Zusammenarbeit laut Ablauf ») au lieu des objets de leurs domaines.
//  PUR : ni lecture, ni React. Rien d'inventé : un objet = une entrée lue ; une source non lue = « nicht gelesen », jamais 0.
//  Paie : aucune règle ici (ordre du Chef 21.12).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const BILD_QUELLEN_SCHALTER = "fix:planspiel_innen_bild_quellen_1221";
export const NG = "nicht gelesen";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => (v == null ? "" : String(v).trim());
const tagText = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(typeof d === "string" ? d : ""); return m ? `${m[3]}.${m[2]}.${m[1]}` : null; };
const liste = (v) => (Array.isArray(v) ? v.filter(istObj) : []);

/** Vrai seulement si la carte dit « an » ; toute erreur = AUS. `an` : le lecteur de clés de l'hôte (bancs). */
export function bildQuellenAn(an = schalterAn) {
  try { return typeof an === "function" && an(BILD_QUELLEN_SCHALTER) === true; } catch { return false; }
}

/** Les domaines d'un profil (d'après son Schwerpunkt, lesen/innen/profil/*.js) : leurs intérieurs donnent les maisons du profil.
 *  Kraftstoff : déjà réel (fix:innen_real_1220). Un domaine éteint ou refusé au regardeur : « nicht gelesen » / « kein Zugriff ». */
export const PROFIL_DOMAENEN = Object.freeze({
  chefin: Object.freeze(["antraege", "finanzen", "qm", "signale"]),
  einsatzleiter: Object.freeze(["wochenplan", "berichte"]),
  teamleiter: Object.freeze(["wochenplan", "kommunikation", "signale"]),
  verwaltung: Object.freeze(["verwaltung", "antraege"]),
  master: Object.freeze(["signale", "kommunikation"]),
  statistiker: Object.freeze(["finanzen", "berichte"]),
  fuhrpark: Object.freeze(["fuhrpark"]),
  lohn: Object.freeze(["berichte", "antraege"]),
  material: Object.freeze(["material"]),
  lnb: Object.freeze(["berichte"]),
  projektmanager: Object.freeze(["baustelle", "finanzen"]),
  unterkunft: Object.freeze(["unterkunft"]),
  fahrgemeinschaft: Object.freeze(["fahrgemeinschaft"]),
  qm: Object.freeze(["qm"]),
  mitarbeiter: Object.freeze(["antraege", "kraftstoff"]),
});
/** Maisons d'un domaine dans la maison du profil (le reste est compté, il est dans l'intérieur du domaine). */
export const PROFIL_JE_DOMAENE = 12;

/** La source des gestes d'un objet (ce que la fiche « In der App erledigen » lit) : le modèle de SON domaine, réduit. */
const quelleVon = (m) => ({ domaene: txt(m.domaene), ablaeufe: m.ablaeufe, gesten: m.gesten });

/**
 * L'hôte (profil, clé AN) : les intérieurs lus des domaines du profil → le champ `bild1221` du modèle du profil.
 * @param {Array<{ domaene: string, r: object|null }>} teile  r = la réponse de innenLesen pour ce domaine
 * → { domaenen: [{ domaene, titel, zustand: "gelesen"|"verweigert"|"nicht gelesen", anzahl }], objekte: [...] }
 */
export function profilBild1221(teile) {
  const domaenen = [], objekte = [];
  for (const t of Array.isArray(teile) ? teile : []) {
    const d = txt(t && t.domaene); if (!d) continue;
    const r = t.r;
    if (istObj(r) && r.art === "verweigert") { domaenen.push({ domaene: d, titel: titelVon(r, d), zustand: "verweigert", anzahl: null }); continue; }
    const m = istObj(r) && r.art === "innen" && istObj(r.modell) ? r.modell : null;
    if (!m || !Array.isArray(m.objekte)) { domaenen.push({ domaene: d, titel: titelVon(m || r, d), zustand: NG, anzahl: null }); continue; }
    const alle = m.objekte.filter(istObj);
    domaenen.push({ domaene: d, titel: titelVon(m, d), zustand: "gelesen", anzahl: alle.length });
    const q = quelleVon(m);
    for (const o of alle.slice(0, PROFIL_JE_DOMAENE)) objekte.push({ ...o, id: `${d}|${txt(o.id)}`, art: `bereich:${d}`, handelnId: txt(o.id), handelnQuelle: q, bereichTitel: titelVon(m, d) });
  }
  return { domaenen, objekte };
}
const titelVon = (m, d) => (istObj(m) && txt(m.titel)) || d.charAt(0).toUpperCase() + d.slice(1);

/** Les maisons du profil sous clé AN : les objets de ses domaines, puis ses écrans (chacun avec le geste « öffnen » vers l'écran). */
export function profilObjekte1221(I, schirmHaeuser) {
  const B = istObj(I) && istObj(I.bild1221) ? I.bild1221 : null;
  if (!B) return null;
  const schirme = (Array.isArray(schirmHaeuser) ? schirmHaeuser : []).map((s) => {
    const v = txt(s.id).replace(/^schirm:/, ""); if (!v) return s;
    const link = `/?ort=${encodeURIComponent(`/${v}`)}`;
    return { ...s, handelnQuelle: { domaene: "profil", ablaeufe: [], gesten: [{ titel: `${txt(s.titel) || "Bildschirm"} öffnen`, link, fuer: [s.id] }] } };
  });
  return [...liste(B.objekte), ...schirme];
}

/** Le texte sous le dessin du profil : un mot par domaine (lu, nombre, non lu, refusé), jamais 0 pour une source non lue. */
export function profilDomaenenText(I) {
  const B = istObj(I) && istObj(I.bild1221) ? I.bild1221 : null;
  if (!B || !Array.isArray(B.domaenen)) return null;
  return B.domaenen.map((x) => x.zustand === "gelesen" ? `${x.titel}: ${x.anzahl.toLocaleString("de-DE")} ${x.anzahl === 1 ? "Eintrag" : "Einträge"}`
    : x.zustand === "verweigert" ? `${x.titel}: kein Zugriff` : `${x.titel}: nicht gelesen`);
}

/** Baustelle (clé AN) : en plus des maisons d'hier, le matériel de chaque Schicht ; chaque maison porte l'id de l'Ablauf (handelnId)
 *  et le lien du Kasten dans le Wochenplan (l'objet lui-même). `basis` = sortie de baustelleObjekte (les mêmes maisons, dans l'ordre). */
export function baustelleBild1221(I, basis) {
  if (!Array.isArray(basis) || !istObj(I) || !istObj(I.objekte)) return basis;
  const o = I.objekte;
  const sch = liste(o.schichten), unt = liste(o.unterkunft), tb = liste(o.tagesberichte), ln = liste(o.ln);
  const sid = (s) => `schicht:${s.datum}-${s.kasten == null ? "x" : s.kasten}`;
  const linkVon = new Map(sch.map((s) => [sid(s), typeof s.link === "string" && s.link.startsWith("/") ? s.link : null]));
  const zaehler = { unterkunft: 0, tagesbericht: 0, ln: 0 };
  const quelle = { unterkunft: unt, tagesbericht: tb, ln };
  const out = basis.map((h) => {
    if (!istObj(h)) return h;
    if (h.art === "schicht") { const l = linkVon.get(h.id); return { ...h, handelnId: h.id, ...(l ? { link: l, linkTitel: "Kasten im Wochenplan öffnen" } : {}) }; }
    if (Object.prototype.hasOwnProperty.call(zaehler, h.art)) {
      const i = zaehler[h.art]++, z = quelle[h.art][i];
      const id = !z ? null : h.art === "unterkunft" ? `unterkunft:${z.von || i}` : `${h.art}:${z.datum || i}`;
      return id ? { ...h, handelnId: id } : h;
    }
    return h;
  });
  sch.forEach((s) => {
    if (!Array.isArray(s.material)) return;
    s.material.filter(istObj).forEach((m, i) => {
      const menge = typeof m.menge === "number" && Number.isFinite(m.menge) ? `${m.menge.toLocaleString("de-DE")}${m.einheit ? ` ${m.einheit}` : ""}` : null;
      out.push({ id: `material:${s.datum}-${s.kasten == null ? "x" : s.kasten}:${i}`, art: "material",
        titel: [txt(m.name) || "Material", menge, tagText(s.datum)].filter(Boolean).join(" · "),
        zustand: m.ausLager ? "bereit" : "offen", zustandText: m.ausLager ? "aus dem Lager" : "ohne Lagerartikel",
        werte: { menge: menge || NG, kasten: s.kasten == null ? NG : s.kasten }, innen: null, handelnId: sid(s), ...(linkVon.get(sid(s)) ? { link: linkVon.get(sid(s)), linkTitel: "Kasten im Wochenplan öffnen" } : {}) });
    });
  });
  return out;
}

/** Mitarbeiter (clé AN) : en plus des Tankanfragen et Anträge, les LN, Tagesberichte, Unterkunft et Fahrgemeinschaft LUES de la
 *  personne (une source « nicht gelesen » : aucune maison). Les ids gardent la forme d'hier (« <personne>:<art>:<i> »). */
export function mitarbeiterBild1221(I, basis) {
  if (!Array.isArray(basis) || !istObj(I) || !Array.isArray(I.objekte)) return basis;
  const out = [...basis];
  I.objekte.filter(istObj).forEach((p, pi) => {
    const lies = (k, art, titel, zustand) => { if (!Array.isArray(p[k])) return; p[k].filter(istObj).forEach((z, i) => {
      const st = zustand(z);
      out.push({ id: `${pi}:${art}:${i}`, art, titel: titel(z), zustand: st || undefined, zustandText: st || undefined, werte: {}, innen: null });
    }); };
    lies("ln", "ln", (z) => ["Leistungsnachweis", tagText(z.datum)].filter(Boolean).join(" · "), (z) => txt(z.status));
    lies("tagesberichte", "tagesbericht", (z) => ["Tagesbericht", tagText(z.datum)].filter(Boolean).join(" · "), (z) => txt(z.status));
    lies("unterkunft", "unterkunft", (z) => ["Unterkunft", [tagText(z.von), tagText(z.bis)].filter(Boolean).join("–")].filter(Boolean).join(" · "), () => "belegt");
    lies("fahrgemeinschaft", "fahrgemeinschaft", (z) => ["Fahrgemeinschaft", tagText(z.datum), z.rolle === "fahrer" ? "Fahrer" : z.rolle === "mitfahrer" ? "Mitfahrer" : null].filter(Boolean).join(" · "), () => "");
  });
  return out;
}

/** Les titres des groupes ajoutés (le reste : la table de la vue). */
export const ART_TITEL_1221 = Object.freeze({ material: "Material der Schichten", ln: "Leistungsnachweise", tagesbericht: "Tagesberichte",
  unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft" });
