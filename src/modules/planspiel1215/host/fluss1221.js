// ============================================================
//  PLANSPIEL FLUX 21.12.2026 (Chef : « on ne voit aucune interaction entre les éléments ») — les FLUX de la ville.
//  Ce module pur dit à la ville QUI parle à QUI, à partir de données RÉELLES déjà lues par l'hôte ou déjà dans l'app :
//   1 · netz     : le Verlauf du Netz-Motor (q.netzVerlauf = steuerungRepository.verlauf(28)) — chaque Vorschlag d'un Draht,
//                  chaque Vorgang ouvert ou fermé, chaque Aktion exécutée, avec son heure. Une ligne = une pastille qui va
//                  du quartier qui émet au quartier qui reçoit (profil du pas, profil du pas suivant). Pas lu → null.
//   2 · draehte  : les Drähte VIVANTS (catalogue de l'écran « Verbindungen » × décisions lues q.draehte ; vivant = « ja »
//                  et Stufe ≥ 1, comme regelkreis.js drahtZahlen) : un fil qui coule en continu de sa source à son Ablauf.
//                  Décisions pas lues → null (aucun fil inventé).
//   3 · katalog  : le catalogue 1217 du Steuerpult (pupitre.gen.json, 700 Abläufe) : les suites `f` qui passent d'un
//                  domaine à l'autre et les profils qui reçoivent le signal `sig.an` — la carte réelle des liens configurés.
//  Les bouts : un profil (« einsatzleiter »), un domaine (« d:plan ») ou un organe de la ville (« @sinne », « @zeit »,
//  « @tuerme », « @haende », « @netz », « @gedaechtnis ») ; la ville (p1b-app.js) les pose sur ses bâtiments.
//  Lohn : jamais (profil lohn, domaine lohn, signal protégé : la ligne est sautée). Pur : ni React, ni réseau, ni horloge
//  (l'instant est passé). Donné à la ville par un accesseur NON énumérable (flussAnlegen) : Object.keys(PL_APP) inchangé.
// ============================================================
import { pupitreGen, KATALOG_D1_QUELLEN } from "../lesen/katalogD1Schalter1222.js";   // fix:planspiel_katalog_d1_1222 (AUS) : le pupitre d'hier, à l'octet ; AN : D1 réassemblé
import V2_1216 from "../lesen/ablaeufeV2_1216.gen.json";
import ENTSPRECHUNG from "../../../lib/zwilling/entsprechung1216.gen.json";
import { motorId } from "../../../lib/zwilling/motorId1217.js";
import { draehteMitEntscheidung } from "../../../lib/zwilling/verdrahtungKern.js";
import { drahtKatalogFuer, FIX_DRAEHTE_KATALOG_SCHALTER } from "../lesen/regelkreis.js";

export const FLUSS_TAGE = 7;
const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const txt = (x) => (typeof x === "string" ? x.trim() : x == null ? "" : String(x));
const SCHUTZ = /(lohn|paie|vorschuss|abwesen|krank|urlaub)/i;
const zeit = (iso) => { const t = Date.parse(txt(iso)); return Number.isFinite(t) ? t : null; };
const profilOk = (p) => !!p && p !== "lohn";

// ---------- qui tient quel pas : catalogue V2 1216 (ids moteur) puis la correspondance de l'ancien catalogue ----------
const SCHRITT = new Map();   // `${ablauf}#${nr}` → profil ; `${ablauf}` → { name, nrMax }
const ABLAUF = new Map();
for (const a of (V2_1216 && Array.isArray(V2_1216.ablaeufe) ? V2_1216.ablaeufe : [])) {
  const id = motorId(txt(a.id)); if (!id) continue; let nrMax = 0;
  for (const s of Array.isArray(a.schritte) ? a.schritte : []) { if (!Number.isInteger(s.nr)) continue; nrMax = Math.max(nrMax, s.nr); const p = txt(s.profil) || txt(a.profil); if (p) SCHRITT.set(`${id}#${s.nr}`, p); }
  ABLAUF.set(id, { name: txt(a.name) || id, nrMax, alt: false });
}
for (const z of (ENTSPRECHUNG && Array.isArray(ENTSPRECHUNG.zeilen) ? ENTSPRECHUNG.zeilen : [])) {
  const m = /^([a-z0-9_]+)#(\d+)$/.exec(txt(z.alt)); if (!m) continue; const nr = Number(m[2]);
  const p = (Array.isArray(z.profile) ? z.profile : []).find(profilOk) || null; const k = `${m[1]}#${nr}`;
  if (z.status === "lohn") { SCHRITT.set(k, "lohn"); continue; }   // la paie : le pas reste protégé, jamais dessiné
  if (p && !SCHRITT.has(k)) SCHRITT.set(k, p);
  const alt = ABLAUF.get(m[1]); if (!alt) ABLAUF.set(m[1], { name: txt(z.altAblauf) || m[1], nrMax: nr, alt: true }); else if (alt.alt && alt.nrMax < nr) alt.nrMax = nr;
}

/** Le profil qui tient le pas `nr` de l'Ablauf (id du code ou id moteur) ; null inconnu ; "lohn" protégé. */
export function schrittProfil(ablauf, nr) {
  const id = motorId(txt(ablauf)); if (!id) return null; if (/lohn|paie/i.test(id)) return "lohn";   // un Ablauf de la paie : jamais
  if (Number.isInteger(nr) && SCHRITT.has(`${id}#${nr}`)) return SCHRITT.get(`${id}#${nr}`);
  for (let n = 1; n <= 12; n += 1) if (SCHRITT.has(`${id}#${n}`)) return SCHRITT.get(`${id}#${n}`);
  return null;
}
const ablaufName = (id) => { const a = ABLAUF.get(motorId(txt(id))); return a ? a.name : null; };

// ---------- 1 · le Verlauf du Netz en trajets datés ----------
/** → { von, bis, tage, ereignisse: [{ t, art, von, nach, name, nr }] } trié par heure ; null si pas lu. */
export function netzFluesse(verlauf, { jetzt = null, tage = FLUSS_TAGE, drahtQuelle = null } = {}) {
  if (!obj(verlauf) || verlauf.fehler || !Number.isFinite(jetzt)) return null;
  if (!Array.isArray(verlauf.vorgaenge) && !Array.isArray(verlauf.aktionen) && !Array.isArray(verlauf.vorschlaege)) return null;
  const bis = jetzt, von = jetzt - tage * 86400000, E = [];
  const dazu = (t, art, a, b, abl, nr) => { if (t == null || t < von || t > bis) return; if (!a || !b || a === b || a === "lohn" || b === "lohn") return; E.push({ t, art, von: a, nach: b, name: ablaufName(abl), nr: Number.isInteger(nr) ? nr : null }); };
  for (const v of Array.isArray(verlauf.vorschlaege) ? verlauf.vorschlaege : []) {   // un Draht a tiré : sa source → le profil du pas
    if (!obj(v) || SCHUTZ.test(txt(v.quelle))) continue; const p = schrittProfil(v.ablauf_id, v.nr); if (!profilOk(p)) continue;
    dazu(zeit(v.erstellt_am), "vorschlag", (drahtQuelle && drahtQuelle.get(motorId(txt(v.ablauf_id)))) || "@sinne", p, v.ablauf_id, v.nr);
  }
  for (const v of Array.isArray(verlauf.vorgaenge) ? verlauf.vorgaenge : []) {   // le Netz ouvre un Vorgang au pas nr ; fermé : le pas passe au suivant
    if (!obj(v) || SCHUTZ.test(txt(v.signal))) continue; const p = schrittProfil(v.ablauf_id, v.nr); if (!profilOk(p)) continue;
    dazu(zeit(v.eroeffnet_am), "vorgang", "@netz", p, v.ablauf_id, v.nr);
    if (v.stand !== "offen") { const a = ABLAUF.get(motorId(txt(v.ablauf_id))), n2 = Number.isInteger(v.nr) ? v.nr + 1 : null, q = n2 && a && n2 <= a.nrMax ? schrittProfil(v.ablauf_id, n2) : null;
      dazu(zeit(v.geschlossen_am), "erledigt", p, profilOk(q) && q !== p ? q : "@gedaechtnis", v.ablauf_id, v.nr); }
  }
  for (const a of Array.isArray(verlauf.aktionen) ? verlauf.aktionen : []) {   // une Aktion exécutée : les Hände → le profil du pas
    if (!obj(a) || a.simuliert === true || SCHUTZ.test(txt(a.signal)) || !a.erledigt_am) continue; const p = schrittProfil(a.ablauf_id, a.nr); if (!profilOk(p)) continue;
    dazu(zeit(a.erledigt_am), "aktion", "@haende", p, a.ablauf_id, a.nr);
  }
  E.sort((x, y) => x.t - y.t);
  return { von, bis, tage, ereignisse: E };
}

// ---------- 2 · les Drähte vivants ----------
function drahtVon(von) {
  const s = txt(von), i = s.indexOf(":"), art = i < 0 ? s : s.slice(0, i), rest = i < 0 ? "" : s.slice(i + 1);
  if (art === "schritt") { const m = /^([^#]+)#(\d+)$/.exec(rest); return m ? schrittProfil(m[1], Number(m[2])) : null; }
  if (art === "ende") return schrittProfil(rest, null);
  if (art === "kalender") return "@zeit";
  if (art === "kette") return "@tuerme";
  if (art === "glocke" || art === "regel" || art === "ereignis") return SCHUTZ.test(rest) ? null : "@sinne";
  return null;
}
/** → { katalog, lebend, wege: [{ von, nach, n }], quelle: Map(ablauf → bout source) } ; null si les décisions ne sont pas lues. */
export function drahtFluesse(q) {
  if (!obj(q) || !Array.isArray(q.draehte)) return null;
  let katalog = []; try { katalog = drahtKatalogFuer(obj(q.karte) && q.karte[FIX_DRAEHTE_KATALOG_SCHALTER] === "an" ? q.karte : q.schalter); } catch { return null; }
  const r = draehteMitEntscheidung(katalog, q.draehte.filter(obj)); if (!r.gelesen) return null;
  const stufe = new Map(q.draehte.filter(obj).map((z) => [txt(z.draht_id), Number(z.stufe)]));
  const W = new Map(), quelle = new Map(); let lebend = 0;
  for (const d of r.geltend) {
    if (!(stufe.get(txt(d.id)) >= 1)) continue; lebend += 1;
    const a = drahtVon(d.von), b = schrittProfil(d.nach, 1) || "@netz";
    if (!a || !profilOk(a) || !profilOk(b) || a === b) continue;
    const k = `${a}>${b}`; W.set(k, (W.get(k) || 0) + 1); if (!quelle.has(motorId(txt(d.nach)))) quelle.set(motorId(txt(d.nach)), a);   // garde:null-ok compteur interne (nombre de liens), jamais affiché vide
  }
  return { katalog: katalog.length, lebend, wege: [...W.entries()].map(([k, n]) => { const [von, nach] = k.split(">"); return { von, nach, n }; }).sort((x, y) => y.n - x.n || (x.von + x.nach).localeCompare(y.von + y.nach)), quelle };
}

// ---------- 3 · le catalogue 1217 : suites d'un domaine à l'autre, signaux vers les profils ----------
const KATALOG = new Map();   // une fois par fichier du pupitre (fix:planspiel_katalog_d1_1222 : hier ou aujourd'hui)
export function katalogFluesse(gen = pupitreGen()) {
  if (KATALOG.has(gen)) return KATALOG.get(gen);
  const A = obj(gen) && obj(gen.ablaeufe) ? gen.ablaeufe : {}, W = new Map(), S = new Map(); let n = 0;
  for (const [, a] of Object.entries(A)) {
    if (!obj(a)) continue; n += 1; if (a.d === "lohn") continue;
    for (const f of Array.isArray(a.f) ? a.f : []) { const b = A[f]; if (!obj(b) || !b.d || b.d === a.d || b.d === "lohn") continue; const k = `d:${a.d}>d:${b.d}`; W.set(k, (W.get(k) || 0) + 1); }   // garde:null-ok compteur interne (nombre de liens), jamais affiché vide
    for (const p of obj(a.sig) && Array.isArray(a.sig.an) ? a.sig.an : []) { if (!profilOk(p)) continue; const k = `d:${a.d}>${p}`; S.set(k, (S.get(k) || 0) + 1); }   // garde:null-ok compteur interne (nombre de liens), jamais affiché vide
  }
  const liste = (M) => [...M.entries()].map(([k, z]) => { const [von, nach] = k.split(">"); return { von, nach, n: z }; }).sort((x, y) => y.n - x.n || (x.von + x.nach).localeCompare(y.von + y.nach));
  const out = { ablaeufe: n, folgen: liste(W), signale: liste(S) };
  if (gen === KATALOG_D1_QUELLEN.PUPITRE_GESTERN || gen === KATALOG_D1_QUELLEN.PUPITRE_NEU) KATALOG.set(gen, out);
  return out;
}

/** Tout ce que la ville fait circuler, depuis les lectures `q` déjà faites par l'hôte. */
export function flussAus(q, { jetzt = null, tage = FLUSS_TAGE } = {}) {
  const d = drahtFluesse(q);
  return { netz: netzFluesse(obj(q) ? q.netzVerlauf : null, { jetzt, tage, drahtQuelle: d ? d.quelle : null }), draehte: d ? { katalog: d.katalog, lebend: d.lebend, wege: d.wege } : null, katalog: katalogFluesse() };
}

/** Pose sur `app` (PL_APP) l'accesseur `fluss`, NON énumérable (Object.keys(app) inchangé), calculé une fois par lecture. */
export function flussAnlegen(app, uhr = () => Date.now(), { fix = false } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "fluss")) return app;
  let zuvor = null, wert = null;
  Object.defineProperty(app, "fluss", { enumerable: false, configurable: true, get() {
    // HOTFIX fix:planspiel_flux_lesen_1221 (host/flussLesen1221.js ; AUS : fix = false, la ligne d'hier) : les sources déposées dès leur lecture
    const q = app._q || (fix ? app._flussQ || null : null); if (q !== zuvor || !wert) { zuvor = q; try { wert = flussAus(q, { jetzt: uhr() }); if (fix && wert) wert.stand = { fix: true, gelesen: !!q }; } catch { wert = null; } }
    return wert;
  } });
  return app;
}
