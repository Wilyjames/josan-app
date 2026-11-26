// ============================================================
//  TAGESBERICHT · D3 — LES PROJECTIONS DE LA VERTRETUNG (pures : aucune requête, aucun état, aucune horloge).
//
//  L'adaptateur de l'étape D est UN SEUL : celui de D2 (repository.js `vertretungRepository`, hooks.js
//  `useVertretung`, `useVertretungsplan`, `useFensterSchreiben`, `useKannNicht`), au contrat de D1
//  (20261125200000, docs/tagesbericht/VERTRAG-STUFE-A.md §D). Ce fichier ne fait que PROJETER ce que D1 rend
//  vers ce que les écrans montrent :
//    · meineZeitraum(datum, heute)                      → la période lue, bornée aux limites du serveur ;
//    · meineProjizieren(vertretung, { bericht, heute }) → la vue « Meine Vertretung » ;
//    · planProjizieren(plan, { heute })                 → la vue « Vertretungsplan » de la leitung ;
//    · kontenNamen(konten)                              → { profil_id: nom } (la liste des comptes de la maison).
//
//  NON-FUITE (T3 §2.6, concept v7 §4 D) — défense en profondeur côté client : chaque projection est une LISTE
//  BLANCHE de clés. Un statut (krank, urlaub…), une `quelle` de fenêtre (sauf au plan de la leitung), un id de
//  titulaire, une date de pose ne passent pas, même si la source les mettait par erreur. AUCUN NOM de personne
//  ne vient du serveur pour la Vertretung (N1) : les noms se lisent sur la liste des comptes, côté client.
//  PAIE : aucun lien (aucun import de lohn/, abwesenheit/, zeitbefund/).
// ============================================================
import { berlinTagPlus } from "../../lib/dates.js";
import { nameAusEmail, nameSauber } from "../../lib/roles.js";
import { tageVonBis, werktagRP } from "./traegerAm.js";

export const ROLLEN = Object.freeze(["zu_vertreten", "nicht_dran", "abgemeldet"]);
export const ZELL_ARTEN = Object.freeze(["gehalten", "vertreten", "ungedeckt"]);
export const HINWEIS_ARTEN = Object.freeze(["ungedeckt", "konflikt", "ohne_ende"]);
export const QUELLEN = Object.freeze(["selbst", "leitung"]);
/** Les bornes du serveur (D1) : une lecture ≤ 62 jours ; « zu vertreten » dans [heute − 7 ; heute + 90]. */
export const LESEN_MAX_TAGE = 62;
export const ZURUECK_TAGE = 7;
export const VORAUS_TAGE = 90;

const DATUM_RE = /^\d{4}-\d{2}-\d{2}$/;
const datum = (x) => (typeof x === "string" && DATUM_RE.test(x) ? x : null);
const text = (x) => (typeof x === "string" ? x : null);
const ganz = (x) => (Number.isInteger(x) ? x : null);
const liste = (x) => (Array.isArray(x) ? x : []);
const aus = (x, erlaubt) => (erlaubt.includes(x) ? x : null);
const gilt = (z, d) => !!z && !!datum(z.gueltig_ab) && z.gueltig_ab <= d && (z.gueltig_bis == null || z.gueltig_bis >= d);
const ueberlappt = (z, von, bis) => !!z && !!datum(z.gueltig_ab) && z.gueltig_ab <= (bis || "9999-12-31") && (z.gueltig_bis == null || z.gueltig_bis >= von);

/** La période que « Meine Vertretung » lit pour le jour affiché, BORNÉE des deux côtés aux limites du serveur :
 *  jamais avant heute − 7, jamais après heute + 90, jamais plus de 62 jours (sinon 22023). Le jour affiché y est
 *  tant qu'il est dans [heute − 7 ; heute + 90] ; hors de ces bornes, le serveur ne rend de toute façon rien pour lui. */
export function meineZeitraum(datumAnzeige, heute) {
  const lo = berlinTagPlus(heute, -ZURUECK_TAGE), hi = berlinTagPlus(heute, VORAUS_TAGE);
  const d = datum(datumAnzeige) || heute;
  const anker = d < lo ? lo : d > hi ? hi : d;
  let von = anker < heute ? anker : heute;
  if (von < lo) von = lo;
  let bis = berlinTagPlus(anker, 28);
  if (bis > hi) bis = hi;
  if (berlinTagPlus(von, LESEN_MAX_TAGE) < bis) von = berlinTagPlus(bis, -LESEN_MAX_TAGE);
  return { von, bis };
}

/** { profil_id: nom } depuis la liste des comptes de la maison (dispoKontenLesen) : nom, sinon tiré de l'adresse. */
export function kontenNamen(konten) {
  const out = {};
  for (const k of liste(konten)) {
    if (!k || !k.id) continue;
    const e = String(k.email || "").trim();
    const n = nameSauber(k.name) || nameAusEmail(e) || e;
    if (n) out[k.id] = n;
  }
  return out;
}

/**
 * La vue d'UNE personne (« Meine Vertretung »), depuis la Vertretung de D1 et le Bericht (noms des fonctions, ses
 * affectations et leur rang). Liste blanche ; rien d'autre ne passe.
 *  · tage[].funktionen[{ funktion_id, name, rolle, rang }] :
 *      zu_vertreten = D1 `zu_vertreten` ; abgemeldet = ses « Kann nicht » ; nicht_dran = remplaçant en vigueur ce jour
 *      ouvré (dans [heute − 7 ; heute + 90]) sans être appelé — le serveur ne dit jamais pourquoi (non-fuite) ;
 *  · fenster[{ id, von, bis, version, rueckwirkend, vertretung:[{ funktion_id, name, vertreter:[{ profil_id, rang }],
 *      ungedeckt }] }] : pour chaque fonction qu'il TIENT pendant la fenêtre, l'affectation de ses remplaçants (D1
 *      `vertreter`), jamais qui porte tel jour ; aucun remplaçant = « noch niemand » ;
 *  · uebergaben / rueckgaben : D1 n'en rend pas (Übergabe-/Rückgabe-Notiz : point ouvert) — listes vides, sans nom (N1).
 */
export function meineProjizieren(v, { bericht = null, heute } = {}) {
  if (!v || typeof v !== "object") return null;
  const von = datum(v.von), bis = datum(v.bis);
  if (!von || !bis) return null;
  const funktionen = liste(bericht && bericht.funktionen);
  const name = (id) => { const f = funktionen.find((x) => x && x.id === id); return text(f && f.name) || text(id); };
  const zuordnungen = liste(bericht && bericht.zuordnungen);
  const zuV = liste(v.zu_vertreten).filter((x) => x && datum(x.datum) && text(x.funktion_id));
  const kann = liste(v.kann_nicht).filter((x) => x && datum(x.datum) && text(x.funktion_id));
  const lo = datum(heute) ? berlinTagPlus(heute, -ZURUECK_TAGE) : von, hi = datum(heute) ? berlinTagPlus(heute, VORAUS_TAGE) : bis;
  const tage = [];
  for (const d of tageVonBis(von, bis)) {
    const out = [];
    const schon = new Set();
    for (const x of zuV.filter((y) => y.datum === d)) {
      schon.add(x.funktion_id);
      out.push({ funktion_id: x.funktion_id, name: name(x.funktion_id), rolle: "zu_vertreten", rang: ganz(x.rang) });
    }
    for (const x of kann.filter((y) => y.datum === d)) {
      if (schon.has(x.funktion_id)) continue;
      schon.add(x.funktion_id);
      const z = zuordnungen.find((y) => y && y.funktion_id === x.funktion_id && y.art === "vertretung" && gilt(y, d));
      out.push({ funktion_id: x.funktion_id, name: name(x.funktion_id), rolle: "abgemeldet", rang: ganz(z && z.rang) });
    }
    if (werktagRP(d) && d >= lo && d <= hi) {
      for (const z of zuordnungen) {
        if (!z || z.art !== "vertretung" || !gilt(z, d) || schon.has(z.funktion_id)) continue;
        // titulaire ET remplaçant de la même fonction ce jour : il la tient, il ne la remplace pas
        if (zuordnungen.some((h) => h && h.art === "haupt" && h.funktion_id === z.funktion_id && gilt(h, d))) continue;
        schon.add(z.funktion_id);
        out.push({ funktion_id: text(z.funktion_id), name: name(z.funktion_id), rolle: "nicht_dran", rang: ganz(z.rang) });
      }
    }
    if (out.length) tage.push({ datum: d, funktionen: out });
  }
  const vertreter = liste(v.vertreter).filter((x) => x && text(x.funktion_id) && text(x.profil_id));
  const fenster = liste(v.fenster).filter((f) => f && datum(f.von) && f.archiviert !== true).map((f) => {
    const fb = datum(f.bis);
    const meine = [...new Set(zuordnungen.filter((z) => z && z.art === "haupt" && ueberlappt(z, f.von, fb)).map((z) => z.funktion_id))];
    return {
      id: text(f.id), von: f.von, bis: fb, version: ganz(f.version), rueckwirkend: f.rueckwirkend === true,
      vertretung: meine.map((fid) => {
        const vv = vertreter.filter((x) => x.funktion_id === fid).map((x) => ({ profil_id: x.profil_id, rang: ganz(x.rang) }));
        return { funktion_id: text(fid), name: name(fid), vertreter: vv, ungedeckt: vv.length === 0 };
      }),
    };
  });
  return { von, bis, heute: datum(heute), tage, fenster, uebergaben: [], rueckgaben: [] };
}

/**
 * Le plan de la leitung, depuis le Plan de D1. Liste blanche aussi (jamais un statut ; la `quelle` d'une fenêtre, oui).
 * INDEXÉ PAR JOUR : `funktionen[].zellen[datum]` et `last[].je_tag[datum]` — chaque colonne est lue par sa date,
 * un jour sans cellule (fonction pas encore / plus en vigueur) reste vide, jamais décalé.
 *  · tage : les jours ouvrés RP de la période (le serveur dit `werktag`) ;
 *  · zellen : haupt → gehalten, vertretung → vertreten (rang), ungedeckt (konflikt : deux titulaires sans « geteilt ») ;
 *  · last : par personne, le nombre de fonctions portées chaque jour ouvré ;
 *  · hinweise : ungedeckt (jour ouvré, à partir d'aujourd'hui), konflikt, absence sans fin.
 */
export function planProjizieren(p, { heute } = {}) {
  if (!p || typeof p !== "object") return null;
  const von = datum(p.von), bis = datum(p.bis);
  if (!von || !bis) return null;
  const roh = liste(p.tage).filter((t) => t && datum(t.datum) && text(t.funktion_id));
  const werktage = new Set(roh.filter((t) => t.werktag === true).map((t) => t.datum));
  const tage = tageVonBis(von, bis).filter((d) => werktage.has(d) || (!roh.some((t) => t.datum === d) && werktagRP(d)));
  const imPlan = new Set(tage);
  const funktionen = liste(p.funktionen).filter((f) => f && text(f.id));
  const lastMap = new Map();
  const last = (pid) => { if (!lastMap.has(pid)) lastMap.set(pid, {}); return lastMap.get(pid); };
  const hinweise = [];
  const konfliktGemeldet = new Set();
  const zeilen = funktionen.map((f) => {
    const zellen = {};
    for (const t of roh.filter((x) => x.funktion_id === f.id && imPlan.has(x.datum))) {
      const art = t.konflikt === true || t.art === "ungedeckt" ? "ungedeckt" : t.art === "vertretung" ? "vertreten" : "gehalten";
      const traeger = text(t.traeger) ? [{ profil_id: t.traeger, rang: ganz(t.rang) }] : [];
      zellen[t.datum] = { art: aus(art, ZELL_ARTEN), konflikt: t.konflikt === true, traeger };
      if (traeger.length) { const l = last(t.traeger); l[t.datum] = (l[t.datum] || 0) + 1; }
      if (t.konflikt === true && !konfliktGemeldet.has(f.id)) {
        konfliktGemeldet.add(f.id);
        hinweise.push({ art: "konflikt", funktion_id: f.id, name: text(f.name), profil_id: null, datum: t.datum });
      } else if (art === "ungedeckt" && t.konflikt !== true && (!datum(heute) || t.datum >= heute)) {
        hinweise.push({ art: "ungedeckt", funktion_id: f.id, name: text(f.name), profil_id: null, datum: t.datum });
      }
    }
    return { funktion_id: f.id, name: text(f.name), geteilt: f.geteilt === true, zellen };
  });
  const fenster = liste(p.fenster).filter((f) => f && datum(f.von) && text(f.profil_id) && f.archiviert !== true).map((f) => ({
    id: text(f.id), profil_id: f.profil_id, von: f.von, bis: datum(f.bis), quelle: aus(f.quelle, QUELLEN), version: ganz(f.version),
    rueckwirkend: f.rueckwirkend === true,
  }));
  for (const f of fenster) if (!f.bis) hinweise.push({ art: "ohne_ende", funktion_id: null, name: null, profil_id: f.profil_id, datum: f.von });
  const personen = new Set([...lastMap.keys(), ...fenster.map((f) => f.profil_id),
    ...liste(p.raenge).filter((r) => r && text(r.profil_id)).map((r) => r.profil_id)]);
  return {
    von, bis, heute: datum(heute), tage,
    funktionen: zeilen,
    last: [...personen].map((pid) => {
      const je = lastMap.get(pid) || {};
      const je_tag = {};
      for (const d of tage) je_tag[d] = je[d] || 0;
      return { profil_id: pid, je_tag, max: Math.max(0, ...Object.values(je_tag)) };
    }),
    fenster,
    raenge: liste(p.raenge).filter((r) => r && text(r.funktion_id) && text(r.profil_id))
      .map((r) => ({ funktion_id: r.funktion_id, profil_id: r.profil_id, rang: ganz(r.rang) })),
    hinweise,
  };
}

/**
 * D1 · la tuile « Ungedeckt » du Cockpit (clés tagesbericht:vertretung ET tagesbericht:design) : depuis la projection
 * du plan (planProjizieren), les fonctions NON COUVERTES aujourd'hui et cette semaine — la personne qui porte la fonction
 * est absente et personne ne la remplace (cellule « ungedeckt » SANS konflikt : deux titulaires non partagés, ce n'est pas
 * une absence). « Cette semaine » = les jours ouvrés de la KW de `heute` (lundi–dimanche), à partir d'aujourd'hui.
 * PAR FONCTION, jamais par personne : { heute:n, woche:n, funktionen:[{ funktion_id, name, heute:bool, tage:[datum] }] }
 * (seulement les fonctions ungedeckt au moins un de ces jours, dans l'ordre du plan). Sans plan : null.
 */
export function ungedecktJeFunktion(daten, heute) {
  if (!daten || !datum(heute)) return null;
  const wt = (new Date(heute + "T12:00:00Z").getUTCDay() + 6) % 7;
  const sonntag = berlinTagPlus(heute, 6 - wt);
  const tage = liste(daten.tage).filter((d) => d >= heute && d <= sonntag);
  const funktionen = [];
  for (const f of liste(daten.funktionen)) {
    const z = (f && f.zellen) || {};
    const offen = tage.filter((d) => z[d] && z[d].art === "ungedeckt" && z[d].konflikt !== true);
    if (offen.length) funktionen.push({ funktion_id: f.funktion_id, name: text(f.name) || f.funktion_id, heute: offen.includes(heute), tage: offen });
  }
  return { heute: funktionen.filter((f) => f.heute).length, woche: funktionen.length, funktionen };
}
