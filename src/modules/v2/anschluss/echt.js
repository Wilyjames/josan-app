// ============================================================
//  V2 · ANSCHLUSS · echt.js (plan 1217, V2-RACCORD LOT 4) — CE QUE LES ÉCRANS V2 MONTRENT SUR LES DONNÉES RÉELLES.
//  Entrée : l'état déposé par le relais du Wochenplan (appStand.js). Lecture : `anschlussLesen` (16.7). Calcul : les
//  moteurs V2 en prod (personal `personalPruefen`, `koennenTeilen`). Chaque verdict passe par `mitDatenstand` :
//  une source obligatoire « nicht gelesen » → « zu bestätigen · Daten fehlen: … », jamais « bereit ».
//  Aucun nom inventé, aucun montant (aucun prix de renfort dans l'app : « nicht gemessen »), rien d'écrit ni d'envoyé.
//  Les verdicts gardent l'id du kern : le MÊME dans Lage, Wochenplan, Dossier et Vergleich.
//  PUR : aucune horloge (le jour « heute » est passé par l'écran).
// ============================================================
import { anschlussLesen } from "./lesen.js"; import "./namenSicht.js"; import "./baustelleSicht1220.js"; import { v2EchteDatenAn as ohneKopieWort } from "./schalter.js";   /* HOTFIX7b : clé echte_daten AN → aucun mot « Kopie » */ /* concept:v2_sicht_baustelle_1220 : pose la porte des droits par chantier (AUS : rien lu, rien calculé) */   // HOTFIX N1 (AUDIT-NOMS) : pose la porte des noms de sicht.js (fix:v2_namen_verdikt_1219 ; AUS : rien)
import { RICHTER_OHNE_LOHN, hfAbdeckungAn, serverSperreAn, sperrSchalterStand } from "./juges/richter.js";
import { mitDatenstand, zustandZeile, fehlendeQuellen } from "./datenFehlen.js";
import { koennenTeilen } from "../personal/fragen.js"; import { funktionsLabel, FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";   /* R2 (19.12) : écriture officielle des fonctions */
import { berlinTeile, plusTage, istIsoTag, stundenText as std } from "../kern/zeit.js";
import { grundOhneId } from "./dossierOhneId1220.js";   // fix:v2_dossier_ohne_id_1220 (AUS : le texte du moteur, même chaîne)
import { weltAusLesung, bueroVerdikte, v1Machbarkeit, v1Zeile, verdiktGesamt, pflichtDomaenen, SCHICHT_DOMAENEN, DOMAENE_NAME } from "./gesamtEcht.js";   // LOT 4f
import { v2Werkzeuge, v2WerkzeugVersion } from "./werkzeugTor.js"; import { fahrerEchtAn } from "./fahrerEchtSchalter1219.js"; import { v2ModellAn, modellLesung } from "../modell/schalter.js";   // F
import { gesamtPruefen } from "../szenario/gesamt.js"; import { neuBewertungMerken, neuberechnenEinrichten, V2_NEUBERECHNEN } from "../zeit/neuBewertung168.js"; import * as NEUBERECHNEN_MOTOR from "./neuberechnen.js"; import { schalterAn as schalterAn168 } from "../../../lib/schalterKarte.js"; neuberechnenEinrichten({ an: () => schalterAn168(V2_NEUBERECHNEN) === true, motor: NEUBERECHNEN_MOTOR });   // RACCORD C1 n° 19 (concept:v2_neuberechnen_1219 ; AUS : rien gardé, sortie de `lauf` identique)
import { teilOption, _teilLeeren } from "./teilRechnen1220.js"; import { rueckkehrEcranAn } from "./rueckkehrEcht1220.js";   // C3 n°70 lot 3 (concept:v2_rueckkehr_ecran_1220 ; AUS : rien)   // C3 n°70 lot 2 (concept:v2_teil_neuberechnung_1220, AUS : gesamtPruefen comme avant)
import { fehlDomaenen, domaenenAlleAn, mittelGruende } from "./domaenenAlle1219.js";   // K-R5 (concept:v2_domaenen_alle_1219, AUS : ["personal"] comme hier)
import { textOhneIds } from "./personalKeineId1220.js";   // fix:v2_personal_ohne_id_1220 (AUS : le texte du moteur, même chaîne)

const txt = (v) => (v == null ? "" : String(v)).trim();
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const zwei = (n) => String(n).padStart(2, "0");
const kurzId = (id) => `v2·${String(id || "").replace(/^v2-/, "").slice(0, 4)}`;

/** Le lundi (Berlin) d'une semaine de l'app (`monday` ISO ou Date). */
export function montagVon(w) {
  if (!w || !w.monday) return "";
  const d = new Date(w.monday);
  if (Number.isNaN(d.getTime())) return "";
  return berlinTeile(Math.floor(d.getTime() / 60000)).tag;
}

/** La semaine à montrer : celle affichée au plan, sinon celle qui contient `heute`, sinon la première. */
export function wocheWaehlen(stand, heute = "") {
  const weeks = stand && Array.isArray(stand.weeks) ? stand.weeks : [];
  const w = (stand && stand.week) || (istIsoTag(heute) && weeks.find((x) => { const m = montagVon(x); return m && m <= heute && heute <= plusTage(m, 6); })) || weeks[0] || null;
  const von = montagVon(w);
  return { week: w, von, bis: von ? plusTage(von, 6) : "" };
}

/** Le jour et l'heure d'un segment, en Berlin : « Di 15.12., 06–14 Uhr ». */
export function segmentText(s) {
  if (!s) return "";
  const a = berlinTeile(s.von), b = berlinTeile(s.bis);
  const [y, m, d] = a.tag.split("-");
  const wt = WT[new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay()];
  const uhr = (t) => (t.minute ? `${t.stunde}:${zwei(t.minute)}` : String(t.stunde));
  return `${wt} ${d}.${m}., ${uhr(a)}–${uhr(b)} Uhr`;
}

/** La lecture réelle de la semaine : → { a (anschlussLesen), von, bis, gelesen: boolean }. */
export function echtLesen(stand, opt = {}) {
  const l = lauf(stand, opt);
  const { a, von, bis, gelesen } = l;
  return { a, von, bis, gelesen, nichtGeprueft: nichtGeprueftText(l), v1: l.v1.text };   // LOT 4f : calculés
}

// LOT 6 (16.4, 16.7) — UN calcul par version de l'état et par jour, partagé par TOUS les consommateurs (écrans, Meine
// Signale, Josan) : même population, même calcul. Clé = les références des sources (l'app ne mute pas son état :
// une nouvelle version = un nouvel objet) + le jour. Petit cache (4 entrées) : rien ne s'accumule.
const CACHE = [];
let zaehler = 0;
const FELDER = ["weeks", "sd", "verf", "antraege", "qualis", "fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen", "vertretungsplan", "fuehrerscheine", "bestaetigungen"];   // + parts du relais (LOT 4b, 4c, 4f)
/** La lecture ET le calcul de la semaine, mémorisés : → { a, von, bis, gelesen, r, g, pruef, woche, buero, v1, welt }.
 *  LOT 4f : lu et calculé sur J−1 … J+1 (les Schichten au bord de la semaine comptent pour le repos, les doublons, le stock) ;
 *  `woche` = les Schichten de la semaine montrée (les seules affichées). `g` = gesamtPruefen (tous domaines), `r` = g.personal. */
export function lauf(stand, { heute = "" } = {}) {
  let v; try { v = laufVorbereiten(stand, { heute }); return v.hit ? v.hit.wert : laufAbschliessen(v, gesamtPruefen(v.welt, teilOption())); } catch { v = laufVorbereiten(null, { heute }); }   // R2 R-7 (19.12) : un état qui lève (semaine illisible) = « nicht gelesen », jamais une page cassée
  return v.hit ? v.hit.wert : laufAbschliessen(v, gesamtPruefen(v.welt, teilOption()));   // C3 n°70 lot 2 : concept:v2_teil_neuberechnung_1220 (AUS : {} → l'appel d'avant)
}
// PERF-LAUF (18.12, clé perf:lauf_worker_1218) : `lauf` en trois temps, SANS changer ce qu'il rend. ① laufVorbereiten (lecture,
// monde des domaines — les outils injectés sont appelés ICI, dans la page) ; ② gesamtPruefen(welt) : données seules, sans
// fonction — c'est le gros du calcul, il peut tourner dans un Worker (anschluss/laufHintergrund.js) ; ③ laufAbschliessen
// (assemblage + cache, la même clé). Clé AUS : `lauf` enchaîne les trois ici, dans le même ordre qu'avant.
const laufSchluessel = (s, heute, stand, von) => [...FELDER.map((f) => s[f] ?? null), String(heute || ""), !!stand, hfAbdeckungAn(), sperrSchalterStand(), v2WerkzeugVersion(), von, v2ModellAn(), fahrerEchtAn(), domaenenAlleAn(), rueckkehrEcranAn()];   // C3 n°70 lot 3 : la clé du retour change le calcul
/** Le résultat déjà calculé pour cet état et ce jour, sinon null (ne calcule RIEN). */
export function laufBereit(stand, { heute = "" } = {}) {
  const s = stand || {};
  let von; try { von = wocheWaehlen(stand, heute).von; } catch { return null; }   const k = laufSchluessel(s, heute, stand, von);   // R2 R-7 : état illisible → rien en cache, `lauf` dira « nicht gelesen »
  const hit = CACHE.find((e) => e.k.every((x, i) => x === k[i]));
  return hit ? hit.wert : null;
}
let VOR = null;   // PERF-LAUF AN seulement (`merken`) : la dernière préparation, partagée par le bandeau des sources et le Worker
/** ① → { k, hit } (déjà en cache) ou { k, s, stand, a, von, bis, week, W, welt, pruef } (welt : données seules). */
export function laufVorbereiten(stand, { heute = "", merken = false } = {}) {
  const s = stand || {};
  const abdeckungAn = hfAbdeckungAn();   // LOT 4d : hotfix:abdeckung_1214, carte read_from déjà lue (AN en prod)
  const { week, von, bis } = wocheWaehlen(stand, heute);
  // la semaine choisie entre par son lundi (Josan n'a pas `week`, les écrans l'ont : même semaine → même calcul)
  const k = laufSchluessel(s, heute, stand, von);
  const hit = CACHE.find((e) => e.k.every((x, i) => x === k[i]));
  if (hit) return { k, hit };
  if (merken && VOR && VOR.k.length === k.length && VOR.k.every((x, i) => x === k[i])) return VOR;
  const W = v2Werkzeuge();
  const a = anschlussLesen({ weeks: s.weeks ?? null, sd: s.sd ?? null, verf: s.verf ?? null, antraege: s.antraege ?? null, qualis: s.qualis ?? null,
    fuhrpark: s.fuhrpark ?? null, material: s.material ?? null, unterkuenfte: s.unterkuenfte ?? null, katalog: s.katalog ?? null, schulungen: s.schulungen ?? null,
    maDokumente: s.maDokumente ?? null, dokumentTypen: s.dokumentTypen ?? null, vertretungsplan: s.vertretungsplan ?? null, fuehrerscheine: fahrerEchtAn() ? s.fuehrerscheine ?? null : null, bestaetigungen: s.bestaetigungen ?? null },
  { von: von ? plusTage(von, -1) : "", bis: bis ? plusTage(bis, 1) : "", richter: RICHTER_OHNE_LOHN, abdeckungAn, serverSperreAn: serverSperreAn(), werkzeuge: W });   // LOT 4b juges sans paie ; 4d couverture ; 4f J−1/J+1 + outils
  const { welt: w0, pruef } = weltAusLesung(a, s, { werkzeuge: W, fahrerEcht: fahrerEchtAn(), ...(rueckkehrEcranAn() ? { stichtag: String(heute || "") } : {}) });   // LOT 4f : tous les domaines sur le même calendrier (= gesamtRechnen)
  const welt = v2ModellAn() ? { ...w0, modell: modellLesung({ von, bis }) } : w0;   // F : clé concept:v2_modell_1218
  const v = { k, hit: null, s, stand, a, von, bis, week, W, welt, pruef };
  if (merken) VOR = v;
  return v;
}
/** PERF-LAUF AN : ce que `echtLesen` rend, SANS le gros calcul (le bandeau des sources n'en lit rien) — même forme, mêmes textes. */
export function echtLesenVorab(stand, { heute = "" } = {}) {
  let v; try { v = laufVorbereiten(stand, { heute, merken: true }); } catch { v = laufVorbereiten(null, { heute }); stand = null; }   // R2 R-7 : état illisible → « nicht gelesen »
  if (v.hit) return echtLesen(stand, { heute });
  const { a, von, bis, s, week, W, pruef } = v;
  const woche = new Set(a.eingabe.bedarfe.filter((b) => { const t = berlinTeile(b.segment.von).tag; return !von || (t >= von && t <= bis); }).map((b) => b.engagementId));
  if (!v.buero) v.buero = bueroVerdikte(s, von, bis);   // gardés sur la préparation : laufAbschliessen ne les refait pas
  if (!v.v1) v.v1 = v1Machbarkeit(s, week, W);
  const l = { a, von, bis, gelesen: !!stand, pruef, woche, buero: v.buero, v1: v.v1 };
  return { a, von, bis, gelesen: l.gelesen, nichtGeprueft: nichtGeprueftText(l), v1: l.v1.text };
}
const naechsterTakt = () => new Promise((ok) => setTimeout(ok, 0));
/** PERF-LAUF AN : `echtLesenVorab` en deux tranches (lecture, puis V1), la main rendue entre les deux. → Promise. */
export async function echtLesenVorabSchritte(stand, { heute = "", pause = naechsterTakt } = {}) {
  await pause();
  let v; try { v = laufVorbereiten(stand, { heute, merken: true }); } catch { v = laufVorbereiten(null, { heute }); stand = null; }   // R2 R-7 : état illisible → « nicht gelesen »
  if (v.hit) return echtLesen(stand, { heute });
  await pause();
  return echtLesenVorab(stand, { heute });
}
/** ③ l'assemblage, à partir de `g` = gesamtPruefen(v.welt) (calculé ici ou dans le Worker) ; dépose dans le cache. */
export function laufAbschliessen(v, g) {
  const { k, s, stand, a, von, bis, week, W, welt, pruef } = v;
  if (VOR === v) VOR = null;
  const hit = CACHE.find((e) => e.k.every((x, i) => x === k[i]));   // arrivé entre-temps (autre demande) : le même objet pour tous
  if (hit) return hit.wert;
  const r = g.personal;
  const woche = new Set(a.eingabe.bedarfe.filter((b) => { const t = berlinTeile(b.segment.von).tag; return !von || (t >= von && t <= bis); }).map((b) => b.engagementId));
  zaehler += 1;
  const wert = Object.freeze({ a, von, bis, gelesen: !!stand, r, g, pruef, woche, welt, buero: v.buero || bueroVerdikte(s, von, bis), v1: v.v1 || v1Machbarkeit(s, week, W) });   // PERF-LAUF AN : déjà faits par le bandeau
  CACHE.unshift({ k, wert });
  CACHE.length = Math.min(CACHE.length, 4); neuBewertungMerken(wert);   // n° 19 : chaque calcul NEUF est comparé au précédent (16.8) ; AUS → null, rien gardé
  return wert;
}
// LOT 7 (16.4) : les calculs dérivés (Doppelbelegungen, Vergleich P1) sont faits UNE fois par résultat de `lauf`
// (Krise les relisait à chaque appel). Le résultat est partagé : ne pas le muter.
const ABGELEITET = new WeakMap();
function einmal(l, k, fn) {
  if (!ABGELEITET.has(l)) ABGELEITET.set(l, new Map());
  const m = ABGELEITET.get(l);
  if (!m.has(k)) m.set(k, fn());
  return m.get(k);
}
/** Pour les bancs : combien de calculs réels ont eu lieu (et remise à zéro). */
export const _laufZaehler = () => zaehler;
export function _laufLeeren() { CACHE.length = 0; zaehler = 0; _teilLeeren(); }

const DOMAENEN = ["personal"];
/** Avant LOT 4f, le texte fixe de ce qui n'était pas jugé ; gardé pour les lecteurs anciens. Les écrans lisent `nichtGeprueftText(l)`. */
export const NICHT_GEPRUEFT = "Fahrzeug, Unterkunft, Material, Büro und Katalog: in den Verdikten noch nicht geprüft (nur Personal).";

/** LOT 4f : ce qui n'est pas jugé CETTE semaine (calculé, jamais écrit en dur) ; null quand tout est jugé. */
export function nichtGeprueftText(l) {
  if (!l || !l.pruef) return NICHT_GEPRUEFT;
  const ids = [...l.woche];
  const teile = [];
  for (const d of SCHICHT_DOMAENEN) {
    const ja = ids.filter((id) => l.pruef[id] && l.pruef[id][d] && l.pruef[id][d].geprueft).length;
    if (ja === ids.length) continue;
    const gruende = [...new Set(ids.map((id) => l.pruef[id] && l.pruef[id][d] && !l.pruef[id][d].geprueft ? l.pruef[id][d].grund : null).filter(Boolean))];
    teile.push(ja === 0 && gruende.length && gruende.every((g) => / nicht gelesen$/.test(g)) ? `${DOMAENE_NAME[d]}: nicht geprüft (${gruende.join("; ")})` : `${DOMAENE_NAME[d]}: ${ja} von ${ids.length} Schichten geprüft (${gruende.join("; ")})`);   // R2 R-2 (19.12, COORD) : rien de lu → « nicht geprüft (… nicht gelesen) », jamais « 0 von n » (le vrai 0, jugé, reste)
  }
  if (!l.buero || !l.buero.gelesen) teile.push(`${DOMAENE_NAME.buero}: nicht geprüft (${l.buero ? l.buero.grund : "Vertretungsplan nicht gelesen"})`);
  teile.push("Katalog: in den Verdikten nicht geprüft");
  return `${teile.join(" · ")}.`;
}

/** Un verdict réel, prêt pour l'écran (forme de tranche172 `anzeige` + tag, team, zeile).
 *  `l` (LOT 4f) : le résultat de `lauf` ; avec lui, le verdict réunit tous les domaines jugés de la Schicht (même id) et
 *  porte la ligne V1 (Machbarkeit) à côté. Sans `l` : le verdict personnel seul (Dossier 17.2 « et si »). */
export function anzeigeEcht(v, a, bedarf = null, l = null) {
  const p = l && l.pruef ? l.pruef[v.engagementId] || null : null;
  const je = p && l.g ? l.g.jeEngagement.find((x) => x.engagementId === v.engagementId) || null : null;
  const artikel = l && l.welt && l.welt.material && Array.isArray(l.welt.material.artikel) ? l.welt.material.artikel : [];
  const vg = p ? verdiktGesamt(v, je, p, { artikelName: (id) => { const x = artikel.find((y) => y.id === id); return x ? x.name : null; }, mittel: mittelGruende(l, v.engagementId) }) : v;   // K-R5b : AUS → []
  const m = mitDatenstand(vg, a, p ? pflichtDomaenen(p) : DOMAENEN);
  const b = bedarf || (a.eingabe.bedarfe || []).find((x) => x.engagementId === v.engagementId) || null;
  return {
    id: m.id, kurz: kurzId(m.id), zustand: m.zustand, baustelle: txt(v.baustelle) || txt(b && b.baustelle) || "—",
    engagementId: v.engagementId, segment: v.segment ? { ...v.segment } : null,
    // « Quelle nicht gelesen: … » : les pastilles de sources le disent déjà, une fois
    gruende: m.gruende.filter((g) => g.code !== "QUELLE_NICHT_GELESEN").map((g) => grundOhneId(g, a.eingabe.bedarfe, segmentText)), fehlend: m.fehlend.map((f) => `${f.anzahl} × ${f.funktion}`), quellen: { ...m.quellen },
    tag: segmentText(v.segment), team: b ? `Team ${b.posten.map((p0) => funktionR2(p0.funktion)).join(" + ")}` : "",   /* R2 (COORD) : « Team 300 RV + 100 SI », l'écriture officielle */ zeile: zustandZeile(m),
    ...(a.bestaetigt && a.bestaetigt[v.engagementId] ? { bestaetigt: { ...a.bestaetigt[v.engagementId] } } : {}),
    ...(p ? { domaenen: { ...vg.domaenen }, v1: v1Zeile(l.v1, v.engagementId) } : {}), ...(v.detail && Array.isArray(v.detail.teams) ? { planTeams: v.detail.teams.map((t) => ({ posten: (Array.isArray(t && t.posten) ? t.posten : []).map((x) => ({ fest: !!(x && x.fest === true) })) })) } : {}),
    // JUMEAU-2 (24.12.2026) : le COMPTE du plan, à côté des équipes. Un rôle sans le détail des équipes (verdiktRolle1220.js retire `planTeams`) garde ces deux nombres :
    // la Lage disait « Posten im Plan: nicht gelesen » et « Bedarfsdeckung: nicht gemessen » alors que le plan est lu. Aucune équipe, aucune personne.
    ...(v.detail && Array.isArray(v.detail.teams) && v.detail.teams.every((t) => t && Array.isArray(t.posten)) ? { planZahl: { offen: v.detail.teams.flatMap((t) => t.posten).filter((x) => !(x && x.fest === true)).length, voll: v.detail.teams.flatMap((t) => t.posten).every((x) => x && x.fest === true) } } : {}),   // R2 R-6 : le plan de la Schicht pour la Lage (drapeaux « tenu par le plan » seulement, aucun nom)
  };
}
// SELBST (19.12, revue du delta R2) : aucun id ni code brut en texte. Tout ce fichier ne tourne que sous concept:v2_echte_daten_1217
// (AUS : rien n'est calculé) ; le funktionsLabel commun n'est PAS changé (il sert hors V2).
export const EINE_PERSON = "eine Person";
/** La fonction dans l'écriture officielle « 100 SI » ; un code hors catalogue → « eine Funktion » (jamais le code brut). */
export const funktionR2 = (code) => (FUNKTIONS_KATALOG.some((f) => f.code === String(code)) ? funktionsLabel(code) : "eine Funktion");
const inWoche = (l) => (v) => l.woche.has(v.engagementId);
const zeitOrdnung = (x, y) => (x.segment ? x.segment.von : 0) - (y.segment ? y.segment.von : 0) || (x.baustelle < y.baustelle ? -1 : 1);

/** Tous les verdicts réels de la semaine (sans les bords J−1 / J+1), dans l'ordre du temps. */
export function echteVerdikte(stand, opt = {}) {
  const l = lauf(stand, opt);
  return l.r.verdikte.filter(inWoche(l)).map((v) => anzeigeEcht(v, l.a, null, l)).sort(zeitOrdnung);
}

/** Le Wochenplan réel : une ligne par Schicht, avec ses postes (qui / offen) et son verdict. */
export function echterPlan(stand, opt = {}) {
  const l = lauf(stand, opt);
  const { a, von, bis, r } = l;
  const anzeige = new Map((a.eingabe.ressourcen || []).map((x) => [x.id, (x.eigenschaften && x.eigenschaften.anzeige) || EINE_PERSON]));   // SELBST (19.12) : jamais l'id en texte
  const zeilen = a.eingabe.bedarfe.filter(inWoche(l)).sort((x, y) => x.segment.von - y.segment.von || (x.baustelle < y.baustelle ? -1 : 1)).map((b) => {
    const v = r.verdikte.find((x) => x.engagementId === b.engagementId);
    // la case montre le PLAN (qui y est inscrit), jamais la proposition du moteur : le verdict dit si elle tient
    const im = (a.eingabe.zuteilungen || []).filter((z) => z.engagementId === b.engagementId && !z.zweitfunktion);
    const posten = [];
    for (const p of b.posten) for (let k = 0; k < p.anzahl; k += 1) {
      const z = im.filter((x) => x.rolle === p.funktion)[k];
      posten.push({ key: `${p.funktion}-${k}`, funktion: p.funktion, wer: z ? anzeige.get(z.ressourceId) || EINE_PERSON : null });
    }
    return { id: b.engagementId, baustelle: txt(b.baustelle) || "—", zeit: segmentText(b.segment), posten, verdikt: v ? anzeigeEcht(v, a, b, l) : null };
  });
  return { von, bis, zeilen, quellen: { ...a.quellen }, stand: a.stand, fehlend: fehlendeQuellen(a, fehlDomaenen()), nichtGeprueft: nichtGeprueftText(l),
    v1: l.v1.text, buero: bueroAnzeige(l) };
}

/** « Di 15.12. » pour un jour ISO. */
const tagText = (iso) => { const [y, m, d] = String(iso).split("-"); return y && m && d ? `${WT[new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay()]} ${d}.${m}.` : String(iso || ""); };
/** LOT 4f : le Büro de la semaine (fonction × jour), séparé des Schichten. */
export function bueroAnzeige(l) {
  if (!l.buero.gelesen) return { gelesen: false, text: `Büro: ${l.buero.grund}`, verdikte: [] };
  return { gelesen: true, text: null, verdikte: l.buero.verdikte.map((v) => ({ id: v.id, kurz: kurzId(v.id), domaene: "buero", zustand: v.zustand, baustelle: v.funktion,
    engagementId: v.engagementId, segment: { ...v.segment }, tag: tagText(v.datum), datum: v.datum, team: `Büro · ${v.funktion}`, gruende: v.gruende.map((g) => g.text),
    fehlend: v.fehlend.map((f) => `${f.anzahl} × ${f.funktion}`), quellen: { ...v.quellen }, zeile: zustandZeile(v) })) };
}

/** Le dossier 17.2 réel : chaque personne planifiée deux fois au même moment, et ce que la solution commune en dit. */
export function echteDoppelbelegungen(stand, opt = {}) {
  const l = lauf(stand, opt);
  return einmal(l, "doppelt", () => doppelbelegungenRechnen(l));
}
function doppelbelegungenRechnen(l) {
  const { a } = l;
  return { faelle: doppeltKonflikte(l).map((k) => doppeltFall(l, k)), quellen: { ...a.quellen }, fehlend: fehlendeQuellen(a, fehlDomaenen()) };
}
/** LOT 7 : les cas, un par un (pour le calcul par étapes de rechnen.js). LOT 4f : au moins une des Schichten dans la semaine. */
export const doppeltKonflikte = ({ r, woche }) => r.konflikte.filter((k) => k.code === "DOPPELT_EINGEPLANT" && k.engagementIds.length >= 2
  && (!woche || k.engagementIds.some((id) => woche.has(id))));
export function doppeltFall({ a }, k) {
  const anzeige = new Map((a.eingabe.ressourcen || []).map((x) => [x.id, (x.eigenschaften && x.eigenschaften.anzeige) || EINE_PERSON]));   // SELBST (19.12) : jamais l'id en texte
  const ids = k.engagementIds.slice(0, 2);
  const t = koennenTeilen(a.eingabe, { ressourceId: k.ressourceId, engagementIds: ids });
  const bed = ids.map((id) => a.eingabe.bedarfe.find((b) => b.engagementId === id));
  return {
    person: anzeige.get(k.ressourceId) || EINE_PERSON, ressourceId: k.ressourceId, zeit: segmentText(k.segment),
    baustellen: bed.map((b) => (b ? txt(b.baustelle) : "—")), antwort: t.antwort, satz: textOhneIds(t.text, a.eingabe.bedarfe),
    verdikte: t.gemeinsam.verdikte.map((v) => anzeigeEcht(v, a)),   // la question « et si » est une question de personnel
  };
}
/** LOT 7 : dépose un résultat dérivé calculé ailleurs (par étapes) pour que les écrans le relisent sans recalcul. */
export function abgeleitetSetzen(l, k, wert) { einmal(l, k, () => wert); }

/** Une Verstärkung FICTIVE par poste manquant d'une Schicht de la semaine (sur la copie ; aucun prix dans l'app). */
function verstaerkungen(verdikte) {
  const plus = [];
  for (const v of verdikte) v.fehlend.forEach((f, i) => {
    for (let k = 0; k < f.anzahl; k += 1) plus.push({ typ: "person", id: `verstaerkung:${v.engagementId}:${f.funktion}:${i}:${k}`, verfuegbar: [],
      eigenschaften: { funktionen: { [f.funktion]: { gueltig: [{ ...f.segment }] } }, sperren: [], nein: [], unsicher: [], baustellen: [v.baustelle], anzeige: ohneKopieWort() ? "Verstärkung (angenommen)" : "Verstärkung (Kopie)", fiktiv: true } });
  });
  return plus;
}

/** Une variante : verdicts de la semaine (tous domaines, ids du personnel), heures et équipes de la SEMAINE (sans les bords). */
const varianteZeile = (id, name, lx, zusatz) => {
  const ids = lx.woche;
  const pv = lx.r.verdikte.filter(inWoche(lx));
  const v = pv.map((x) => anzeigeEcht(x, lx.a, null, lx)).sort(zeitOrdnung);
  const rang = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
  const zustand = v.reduce((s, x) => (rang[x.zustand] > rang[s] ? x.zustand : s), v.length ? "bereit" : "zu_bestaetigen");
  const offen = v.filter((x) => x.zustand !== "bereit").length;
  const je = lx.g.jeEngagement.filter((x) => ids.has(x.engagementId));
  const gefordert = je.reduce((n, x) => n + x.minuten.gefordert, 0);
  const betroffen = je.reduce((n, x) => n + x.minuten.betroffen, 0);
  const teams = pv.flatMap((x) => (x.detail && x.detail.teams) || []);
  const posten = teams.flatMap((t) => t.posten || []);
  return {
    id, name, zustand, verdikte: v,
    grund: offen ? `${offen} von ${v.length} Schichten nicht bereit.` : v.length ? "Alle Schichten bereit." : "Keine Schicht gelesen.",   // R2 (COORD) : liste vide → jamais « Alle Schichten bereit »
    stunden: v.length ? std(Math.max(0, gefordert - betroffen)) : "nicht gelesen", gefordert: v.length ? std(gefordert) : "nicht gelesen",   // R2 (COORD) : liste vide → « nicht gelesen »
    teams: v.length ? `${teams.filter((t) => t.vollstaendig).length} von ${teams.length}` : "nicht gelesen", posten: v.length ? `${posten.filter((p) => p.ressourceId).length} von ${posten.length}` : "nicht gelesen",
    zusatz,
  };
};

/** Le Vergleich réel : P0 le plan tel que lu ; P1 le même plan avec une Verstärkung fictive par poste manquant (tous domaines). */
export function echterVergleich(stand, opt = {}) {
  const l = lauf(stand, opt);
  return einmal(l, "vergleich", () => vergleichRechnen(l));
}
/** PERF-LAUF AN : l'entrée du second calcul du Vergleich (P1), données seules ; null quand aucun poste n'est ouvert (P1 = P0). */
export function vergleichWelt(l) {
  const { welt } = l;
  const plus = verstaerkungen(l.r.verdikte.filter(inWoche(l)));
  return plus.length ? { ...welt, personal: { ...welt.personal, ressourcen: [...(welt.personal.ressourcen || []), ...plus] } } : null;
}
/** PERF-LAUF AN : le Vergleich assemblé avec `g1` calculé ailleurs (Worker) ; déposé une fois, comme echterVergleich. */
export const vergleichMit = (l, g1) => einmal(l, "vergleich", () => vergleichRechnen(l, g1));
function vergleichRechnen(l, g1fertig = null) {
  const { a, von, bis, welt } = l;
  const plus = verstaerkungen(l.r.verdikte.filter(inWoche(l)));
  const n = plus.length;
  // aucun poste ouvert : P1 = P0, même entrée, pas de second calcul
  const g1 = n ? (g1fertig || gesamtPruefen({ ...welt, personal: { ...welt.personal, ressourcen: [...(welt.personal.ressourcen || []), ...plus] } })) : l.g;
  const l1 = { ...l, g: g1, r: g1.personal };
  return {
    von, bis, quellen: { ...a.quellen }, fehlend: fehlendeQuellen(a, fehlDomaenen()), nichtGeprueft: nichtGeprueftText(l), v1: l.v1.text,
    varianten: [
      varianteZeile("P0", "P0 · Plan wie gelesen", l, "keine Änderung"),
      varianteZeile("P1", "P1 · mit Verstärkung je offenem Posten", l1, n ? `${n} Verstärkung${n === 1 ? "" : "en"} angenommen, nichts gespeichert · Kosten: nicht gemessen` : "kein offener Posten: nichts hinzugefügt"),
    ],
    kopie: true, schreibt: false,
  };
}

/** La Krise réelle : ce qui manque cette semaine, ce que cela pèse, les deux plans du Vergleich et le repli. */
export function echteKrise(stand, opt = {}) {
  const l = lauf(stand, opt);
  const vg = echterVergleich(stand, opt);
  const gelesen = !vg.fehlend.includes("Wochenplan");   // I158f (§9.5) : Wochenplan non lu → « nicht gelesen », jamais 0 ni « bereit »
  const ng = (p) => (gelesen ? p : { ...p, zustand: "zu_bestaetigen", stunden: "nicht gelesen", gefordert: "nicht gelesen", teams: "nicht gelesen", posten: "nicht gelesen", grund: "Wochenplan nicht gelesen." });
  const [p0, p1] = vg.varianten.map(ng);
  const doppelt = echteDoppelbelegungen(stand, opt).faelle;
  const buero = bueroAnzeige(l);
  const ereignisse = [
    ...p0.verdikte.filter((v) => v.zustand === "nicht_moeglich").map((v) => ({ art: "fehlt", text: `${v.baustelle} · ${v.tag}: ${v.fehlend.join(", ") || "Team unvollständig"}` })),
    ...doppelt.map((d) => ({ art: "fehlt", text: `${d.person} zweimal eingeplant · ${d.zeit} (${d.baustellen.join(" und ")})` })),
    ...buero.verdikte.filter((v) => v.zustand === "nicht_moeglich").map((v) => ({ art: "fehlt", text: `${v.team} · ${v.tag}: niemand hält die Funktion`, domaene: "buero" })),
    ...[...new Set([...vg.fehlend, ...p0.verdikte.flatMap((v) => Object.entries(v.quellen || {}).filter(([, z]) => z !== "gelesen").map(([q]) => q))])]   // LOT 4b : aussi ce qui bloque « bereit »
      .map((q) => ({ art: "offen", text: `Quelle nicht gelesen: ${q}` })),
    { art: "offen", text: nichtGeprueftText(l) },
    { art: "offen", text: l.v1.text },
  ];
  return {
    titel: !gelesen ? "Diese Woche: nicht gelesen." : ereignisse.some((e) => e.art === "fehlt") ? "Diese Woche fehlt etwas." : "Diese Woche fehlt nichts Gemessenes.",
    ereignisse,
    bedeutung: [
      { was: "Dienst-Std. im Plan (alle Posten)", wert: p0.gefordert },
      { was: "Std. möglich, wenn bestätigt", wert: p0.stunden },
      { was: "Teams vollständig", wert: p0.teams },
    ],
    plaene: { P0: p0, P1: p1 },
    rueckfall: "P0 · Plan wie gelesen: gilt, solange niemand eine Verstärkung zusagt.",
    quellen: vg.quellen, fehlend: vg.fehlend, kopie: true, schreibt: false,
  };
}

/** LOT 7 : le résultat dérivé `k` ("doppelt", "vergleich") est-il déjà calculé pour ce résultat de `lauf` ? */
export const abgeleitetDa = (l, k) => ABGELEITET.has(l) && ABGELEITET.get(l).has(k);
