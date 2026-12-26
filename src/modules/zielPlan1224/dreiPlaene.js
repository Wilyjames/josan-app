// ============================================================
//  ZIEL → PLAN · zielPlan1224/dreiPlaene.js (ZWILLING-SMART-4, 24.12.2026) — T4 : UN BUT, TROIS PLANS COMPLETS.
//  Clé zwilling:ziel_drei_plaene_1224, livrée AUS (`dreiPlaeneAn()` faux : aucun écran ne l'appelle, rien n'est calculé).
//  « Baustelle X, 12 Leute, KW 2 » devient un mandat du jumeau inversé (concept 8.1) : une Schicht par jour de la KW pour le
//  chantier demandé, posée dans l'état du plan réel. AUCUN deuxième moteur — la chaîne est celle de « Ziel suchen » :
//    appStand() → ziel/lesen/realZustand.js (plan, personnes, registre, absences)
//      → ziel/rbPruefer.js (repos de 11 Std., absences, titres, plan tenu : le juge du personnel)
//      → la recherche de la maison (`sucheFuer()`, ziel/varianten.js `zielSuche`) : « Sparsam », « Robust »
//      → le même calcul avec un départage `mandat.vorzug` (ziel/vorzugRang.js) : « Fahrzeug zuerst », « Gleichmäßig verteilt »
//      → anschluss/gesamtEcht.js `gesamtRechnen` : véhicule, lit et matériel jugés avec l'équipe de CHAQUE plan
//      → ziel/rahmen.js `betraegeFuer` : les montants seulement pour qui les voit.
//  Les plans montrés sont les trois premiers DIFFÉRENTS (autre équipe). S'il y en a moins, c'est dit ; rien n'est inventé.
//  Ce qui n'est pas saisi dans le but (heures, jours, fonctions) est pris du plan lu et rendu comme « Annahme », modifiable.
//  PUR : aucune horloge (`heute` est passé), aucun réseau, aucune écriture ; `schreibt: false`. Aucun nom : identifiants seulement.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { realZustand } from "../v2/ziel/lesen/realZustand.js";
import { rbPruefer } from "../v2/ziel/rbPruefer.js";
import { serviceMinuten } from "../v2/ziel/suche.js";
import { angespanntesteNacht } from "../v2/ziel/angespannt.js";
import { betraegeFuer } from "../v2/ziel/rahmen.js";
import { sucheFuer } from "../v2/ansicht/haus/hausSchalter.js";
import { betraegeDarf, betragRolle } from "../v2/ansicht/inverse/reelSchalter.js";
import { mittelImHorizont, echtMitAllem, fahrerVorzug } from "../v2/ansicht/inverse/alleQuellen1224.js";
import { echteQuellen } from "../v2/ansicht/inverse/kriseReserve1222.js";
import { funktionsCode, normFunktion } from "../../lib/funktionen.js"; import { kastenZiel } from "./dossierZiel.js"; import { gebrauchtAus, hypothesenLernen } from "./gebraucht.js"; import { montagVon } from "./montag.js"; import { daSatz, nochGesucht, schonDaJeTag } from "./platz.js"; import { wocheEntpacken } from "../v2/ziel/lesen/wocheEntpacken.js"; import { hypothesenMitLehre } from "../../lib/erfahrung/lehreWirkt1224.js"; import { lehreAmOrt } from "../erfahrung/lehreOrt1224.js"; import { stundenZeile } from "./planStunden1225.js";
import { anfahrtDesPlans, spritDesPlans } from "./anfahrt.js"; import { uhrVon } from "./uhr.js";
import { haeufigsteSchicht } from "../v2/ansicht/inverse/neueBaustelleTermin1224.js";
import { gesamtRechnen } from "../v2/anschluss/gesamtEcht.js"; import { mitNachweisen, nachweisSatz, abgelaufenIm } from "./nachweise1226.js";
import { plusTage, berlinTeile, schichtSegment, isoWoche, istIsoTag, dauer, stundenText } from "../v2/kern/index.js";

export const DREI_PLAENE_SCHALTER = "zwilling:ziel_drei_plaene_1224";
/** T6 : les hypothèses apprises ne jouent que si la mémoire unique est allumée (zwilling:ein_gedaechtnis_1224). */
const lernenAn = () => schalterAn("zwilling:ein_gedaechtnis_1224") === true;
export const dreiPlaeneAn = (an = schalterAn) => { try { return an(DREI_PLAENE_SCHALTER) === true; } catch { return false; } };
/** Le profil dont le droit des montants vaut pour l'acteur (reelSchalter.js `betragRolle`), pour les appelants qui ne chargent que ce fichier. */
export const betragRolleFuer = (akteur) => betragRolle(akteur);
export const NICHT_GELADEN = "nicht gelesen: der Wochenplan dieser Woche ist noch nicht geladen.";
export const BUCHSTABEN = Object.freeze(["A", "B", "C"]);
const WOCHENTAG = Object.freeze(["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]);
const WORT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
export const datumText = (iso) => { const [j, m, t] = String(iso).split("-"); return `${t}.${m}.${j}`; };
const istNeu = (id) => txt(id).startsWith("neu:");
const tagVon = (id) => txt(id).slice(4);

/** Le lundi (Berlin) de la KW `kw` de l'année ISO `jahr` : le 4 janvier est toujours en KW 1. */
export function montagDerKw(kw, jahr) { return plusTage(isoWoche(`${jahr}-01-04`).montag, 7 * (Math.trunc(kw) - 1)); }

/** La KW demandée sans année : la prochaine KW de ce numéro à partir de la semaine de `heute` (KW 2 dit le 24.12.2026 → 2027). */
export function kwAb(kw, heute) {
  const jetzt = isoWoche(heute).montag, jahr = Number(heute.slice(0, 4));
  for (const j of [jahr - 1, jahr, jahr + 1]) { const m = montagDerKw(kw, j); if (m >= jetzt && isoWoche(m).montag === m) return { montag: m, jahr: Number(plusTage(m, 3).slice(0, 4)) }; }
  return { montag: montagDerKw(kw, jahr + 1), jahr: jahr + 1 };
}

/** Le lundi d'une semaine de l'app, lu en heure de Berlin (même lecture que reelWelt.js `wochenGelesen`). */
function geladen(weeks) {
  const out = new Set();
  for (const w of liste(weeks)) {
    const m = w && w.monday; let tag = null;
    if (typeof m === "string" && istIsoTag(m)) tag = m;
    else if (m) { const d = new Date(m); if (!Number.isNaN(d.getTime())) tag = berlinTeile(Math.floor(d.getTime() / 60000)).tag; }
    if (!tag) { const t = txt(w && w.tag).slice(0, 10); if (istIsoTag(t)) tag = t; }
    if (tag) out.add(isoWoche(tag).montag);
  }
  return out;
}

/**
 * « 12 Leute » sans fonctions : les 12 places sont partagées comme l'équipe la plus fréquente du plan (plus forts restes ;
 * à égalité, l'ordre des fonctions). Rendu comme hypothèse, modifiable à l'écran. Aucune fonction du plan → [].
 */
export function teamVerteilen(anzahl, muster) {
  const n = Math.max(0, Math.trunc(Number(anzahl) || 0)), m = liste(muster).filter((p) => p && txt(p.funktion) && p.anzahl > 0);
  const summe = m.reduce((s, p) => s + p.anzahl, 0);
  if (!n || !summe) return [];
  const roh = m.map((p) => ({ funktion: txt(p.funktion), genau: (n * p.anzahl) / summe }));
  const out = roh.map((p) => ({ funktion: p.funktion, anzahl: Math.floor(p.genau), rest: p.genau - Math.floor(p.genau) }));
  let fehlt = n - out.reduce((s, p) => s + p.anzahl, 0);
  for (const p of [...out].sort((a, b) => b.rest - a.rest || (a.funktion < b.funktion ? -1 : 1))) { if (fehlt <= 0) break; p.anzahl += 1; fehlt -= 1; }
  return out.filter((p) => p.anzahl > 0).map(({ funktion, anzahl }) => ({ funktion, anzahl }));
}

/** Les minutes déjà tenues au plan par chaque personne (le départage « Gleichmäßig verteilt » : d'abord qui a le moins d'heures). */
function minutenJePerson(bestehend) {
  const je = new Map();
  for (const z of liste(bestehend)) if (z && z.ressourceId && z.segment) je.set(z.ressourceId, (je.get(z.ressourceId) || 0) + dauer(z.segment));
  return je;
}

/** Le repos d'une personne autour d'une Schicht du plan : la plus courte pause avant et après, contre le plan tenu et ce plan lui-même. */
function ruheUm(z, alle) {
  let davor = null, danach = null;
  for (const x of alle) {
    if (x === z || x.ressourceId !== z.ressourceId || !x.segment) continue;
    if (x.segment.bis <= z.segment.von) { const d = z.segment.von - x.segment.bis; if (davor == null || d < davor) davor = d; }
    else if (x.segment.von >= z.segment.bis) { const d = x.segment.von - z.segment.bis; if (danach == null || d < danach) danach = d; }
  }
  return { davor, danach };
}

/** Le titre d'une personne pour sa fonction sur le segment : « gültig » seulement si le registre le couvre en entier. */
function nachweisVon(r, rolle, seg) {
  const f = r && r.eigenschaften && r.eigenschaften.funktionen;
  if (!f || Array.isArray(f)) return "extern";
  const q = f[rolle];
  if (!q) return "offen";
  return liste(q.gueltig).some((s) => s.von <= seg.von && s.bis >= seg.bis) ? "gueltig" : "offen";
}

const MITTEL = Object.freeze([["fahrzeug", "Fahrzeug", "Fahrzeuge"], ["bett", "Unterkunft", "Unterkunft"], ["material", "Material", "Material"]]);
const teamSignatur = (v) => liste(v && v.zuteilungen).filter((z) => istNeu(z.engagementId)).map((z) => `${z.ressourceId}|${z.engagementId}|${z.rolle}`).sort().join(";");

/**
 * Véhicule, lit et matériel des Schichten du chantier neuf, jugés par le moteur avec l'équipe du plan (même montage que
 * neueBaustelleTermin1224.js `fahrzeugJeTag`). → null : les sources ne sont pas lues.
 */
export function mittelDesPlans(mittel, engagements, variante, rechnen) {
  if (!mittel || !mittel.lesung || !mittel.quellen || !MITTEL.some(([, , q]) => mittel.quellen[q] === "gelesen")) return null;
  try {
    const e0 = mittel.lesung.eingabe, nur = new Set(liste(variante.abgedeckt));
    const bedarfe = engagements.filter((e) => nur.has(e.engagementId)).map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, segment: { ...e.segment }, posten: e.posten.map((p) => ({ ...p })) }));
    const bekannt = new Set(liste(e0.ressourcen).map((r) => r.id));
    const zuteilungen = liste(variante.zuteilungen).filter((z) => nur.has(z.engagementId) && bekannt.has(z.ressourceId)).map((z) => ({ ressourceId: z.ressourceId, engagementId: z.engagementId, segment: { ...z.segment }, rolle: z.rolle }));
    const a2 = { ...mittel.lesung, eingabe: { ...e0, bedarfe: [...liste(e0.bedarfe), ...bedarfe], zuteilungen: [...liste(e0.zuteilungen), ...zuteilungen] } };
    const je = new Map();
    for (const x of rechnen(a2, mittel.stand, mittel.opt).g.jeEngagement || []) {
      if (!nur.has(x.engagementId)) continue;
      const d = x.domaene || {};
      je.set(x.engagementId, { fahrzeug: d.fahrzeug ? d.fahrzeug.zustand : null, bett: d.bett ? d.bett.zustand : null, material: d.material ? d.material.zustand : null });
    }
    return je;
  } catch { return null; }
}

/** Une ligne par domaine pour tout le plan : « Fahrzeug: 4 bereit, 1 zu bestätigen » ; non lu → « nicht gelesen » ; rien à juger → « nichts eingetragen ». */
export function mittelZeilen(je, quellen, schichten) {
  return MITTEL.map(([k, name, quelle]) => {
    if (!je || !quellen || quellen[quelle] !== "gelesen") return { art: k, name, gelesen: false, text: `${name}: nicht gelesen` };
    const z = { bereit: 0, zu_bestaetigen: 0, nicht_moeglich: 0 }; let n = 0;
    for (const x of je.values()) if (x[k] && z[x[k]] != null) { z[x[k]] += 1; n += 1; }
    if (!n) return { art: k, name, gelesen: true, leer: true, text: `${name}: für diese Baustelle nichts eingetragen` };
    const teile = ["bereit", "zu_bestaetigen", "nicht_moeglich"].filter((s) => z[s]).map((s) => `${z[s]} ${WORT[s]}`);
    return { art: k, name, gelesen: true, zahl: z, zustand: z.nicht_moeglich ? "nicht_moeglich" : z.zu_bestaetigen ? "zu_bestaetigen" : "bereit", text: `${name}: ${teile.join(", ")} (${n} von ${schichten} Schichten)` };
  });
}

/**
 * @param stand          appStand() ou null
 * @param o.heute        « AAAA-MM-JJ » (Berlin)
 * @param o.ziel         { baustelle, anzahl?, posten?: [{ funktion, anzahl }], kw?, jahr?, montag?, tage?: [0..6], von?, bis? }
 *                         zusaetzlich : vrai = ces personnes viennent EN PLUS de celles déjà eingeteilt ; sinon celles-ci comptent
 *                       — `tage` : jours de la semaine (0 = lundi) ; `von`/`bis` : heures « HH:MM » de la Schicht
 * @param o.rolle        profil qui regarde (montants)
 * @param o.suche        la recherche (défaut : celle de la maison) ; o.rechnen : le moteur véhicule/lit/matériel (essais)
 */
export function dreiPlaene(stand, o = {}) { let r = null; for (const x of dreiPlaeneSchritte(stand, o)) r = x; return r; }

/** La semaine que le but veut dire ; le week-end, sans jour dit : la semaine qui vient. → { montag, jahr } */
export function wocheDesZiels(z, heute) {
  return z.montag && istIsoTag(z.montag) ? { montag: isoWoche(z.montag).montag, jahr: Number(plusTage(isoWoche(z.montag).montag, 3).slice(0, 4)) }
    : Number.isFinite(Number(z.kw)) && Number(z.kw) >= 1 && Number(z.kw) <= 53 ? (z.jahr ? { montag: montagDerKw(z.kw, z.jahr), jahr: Number(z.jahr) } : kwAb(Number(z.kw), heute))
      : ((m) => ({ montag: m, jahr: Number(plusTage(m, 3).slice(0, 4)) }))(!liste(z.tage).length && heute > plusTage(isoWoche(heute).montag, 4) ? plusTage(isoWoche(heute).montag, 7) : isoWoche(heute).montag);
}

/**
 * Le même calcul, pas à pas : rend un résultat après chaque plan trouvé (`fertig: false`), puis le résultat entier (`fertig: true`).
 * L'écran en fait un pas par tour : le plan A se voit pendant que B et C se cherchent. Mêmes entrées, même dernier résultat que `dreiPlaene`.
 */
export function* dreiPlaeneSchritte(stand, { heute, uhrJetzt = uhrVon(heute), ziel = {}, rolle = null, suche = sucheFuer(), rechnen = gesamtRechnen, mittelAn = () => true, lernen = lernenAn(), anfahrt = null, darfBetraege = betraegeDarf, lehren = null, erfahrung = null, nachweise = null } = {}) {
  const ende1 = (x) => Object.freeze({ ...x, fertig: true }), auftrag = arguments[1] || {};
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return yield ende1({ gelesen: false, grund: NICHT_GELADEN, schreibt: false });
  const roh = ziel || {}, dos = roh.kaesten ? kastenZiel([...stand.weeks].map(wocheEntpacken).filter(Boolean).find((w) => montagVon(w) === roh.montag), roh, { heute, uhrJetzt }) : null, z = dos ? { ...roh, ...dos.ziel } : roh, baustelle = txt(z.baustelle) || "Neue Baustelle";
  const wo = wocheDesZiels(z, heute);
  const kw = isoWoche(wo.montag).woche, bis = plusTage(wo.montag, 7);
  const wocheText = `KW ${kw} (${datumText(wo.montag)} bis ${datumText(plusTage(wo.montag, 6))})`;
  if (!geladen(stand.weeks).has(wo.montag)) return yield ende1({ gelesen: false, grund: NICHT_GELADEN, schreibt: false, fehlt: [wo.montag], woche: { montag: wo.montag, kw, jahr: wo.jahr, text: wocheText } });

  //  venu d'un dossier : les Schichten choisies n'ont plus de place à remplir ; rien n'est cherché (dossierZiel.js)
  if (dos && dos.satz) return yield ende1({ gelesen: true, schreibt: false, kopie: true, dossier: { satz: "", weg: true }, plaene: [], woche: { montag: wo.montag, kw, jahr: wo.jahr, text: wocheText }, satz: dos.satz });

  // 1. le plan lu, sur la semaine du but (un jour de marge de chaque côté : le repos se juge contre la veille et le lendemain)
  const von = plusTage(wo.montag, -1), ende = plusTage(bis, 1);
  const lesen = (m) => { const v = echtMitAllem(stand, echteQuellen(stand), m); return realZustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von, bis: ende, mitRichter: false, echt: v.echt, mittelQuellen: v.mittelQuellen }); };
  let rz = lesen(null);   // d'abord le plan seul : le but et sa semaine n'ont pas besoin des véhicules ni des lits (~1,5 s), et une semaine déjà passée ne les calcule jamais
  const annahmen = z.gerutscht ? [{ feld: "woche", text: `Annahme: ${wocheText}, denn in dieser Woche ist es dafür schon zu spät.` }] : [];

  // 2. le but : heures, jours, équipe — ce qui n'est pas dit vient du plan lu, et se nomme
  const eigene = rz.zustand.engagements.filter((e) => txt(e.baustelle) === baustelle);
  const muster = haeufigsteSchicht(eigene.length ? eigene : rz.zustand.engagements);
  const uhr = /^\d{2}:\d{2}$/;
  // T6 : ce que le chantier a vraiment demandé la dernière fois corrige les hypothèses (jamais ce que la personne a dit elle-même)
  const zeitGesagt = uhr.test(txt(z.von)) && uhr.test(txt(z.bis)), tageGesagt = liste(z.tage).length > 0, teamGesagt = liste(z.posten).length > 0;
  //  le dernier plan pris par « Ja » pour ce chantier (planErfahrung1225.js) : sa semaine compte aussi quand l'écran ne l'a pas chargée ; pas encore tout abgerechnet : ni Team ni jours n'en sont tirés
  const e = lernen ? erfahrung : null, g0 = lernen ? gebrauchtAus(stand.weeks, baustelle, heute) : null, g1 = e && e.gebraucht && (!g0 || e.montag >= g0.montag) ? e.gebraucht : g0;
  const g = g1 && e && e.offen && g1.montag === e.montag ? { ...g1, personen: null, tage: [] } : g1;
  const gelesen0 = hypothesenLernen(g, { gesagt: { personen: teamGesagt ? liste(z.posten).reduce((n, p) => n + (Math.trunc(Number(p && p.anzahl)) || 0), 0) : z.anzahl != null ? Number(z.anzahl) : null, tage: tageGesagt, zeit: zeitGesagt },
    plan: { personen: muster ? muster.posten.reduce((n, p) => n + p.anzahl, 0) : null, tage: [0, 1, 2, 3, 4], von: muster ? muster.von : null, bis: muster ? muster.bis : null } });
  // A1 (erfahrung:lehre_wirkt_1224) : une leçon écrite pour ce Kunde passe avant ce qui a tourné, jamais avant ce que la personne vient de dire ; sans `lehren` : rien
  const L = lehren && lehren.length ? hypothesenMitLehre(gelesen0, lehreAmOrt(lehren, [...stand.weeks].map(wocheEntpacken).filter(Boolean).sort((a, b) => txt(montagVon(b)).localeCompare(txt(montagVon(a)))), baustelle, { tage: tageGesagt ? liste(z.tage) : null }),
    { gesagt: { personen: teamGesagt ? liste(z.posten).reduce((n, p) => n + (Math.trunc(Number(p && p.anzahl)) || 0), 0) : z.anzahl != null ? Number(z.anzahl) : null, zeit: zeitGesagt } }) : gelesen0;
  const zuletzt = e && (!g1 || e.montag >= g1.montag) ? stundenZeile(e, L.gelernt) : null, gelerntAlle = zuletzt ? [zuletzt, ...L.gelernt] : L.gelernt;
  const lern = (feld) => L.gelernt.find((x) => x.feld === feld && x.gilt);
  const sVon = zeitGesagt ? txt(z.von) : lern("zeit") ? L.von : uhr.test(txt(z.von)) ? txt(z.von) : muster ? muster.von : null, sBis = zeitGesagt ? txt(z.bis) : lern("zeit") ? L.bis : uhr.test(txt(z.bis)) ? txt(z.bis) : muster ? muster.bis : null;
  if (!sVon || !sBis) return yield ende1({ gelesen: true, schreibt: false, kopie: true, plaene: [], woche: { montag: wo.montag, kw, jahr: wo.jahr, text: wocheText }, satz: "Keine Schichtzeit: im geladenen Plan steht keine Schicht, sag die Uhrzeit dazu." });
  for (const x of gelerntAlle) annahmen.push({ feld: x.feld + (x.gilt ? "_gelernt" : "_gesagt"), text: x.text, gelernt: true });
  if (!lern("zeit") && (!uhr.test(txt(z.von)) || !uhr.test(txt(z.bis)))) annahmen.push({ feld: "zeit", text: `Annahme: ${sVon}–${sBis} Uhr, ${eigene.length ? "wie die häufigste Schicht dieser Baustelle" : "wie die häufigste Schicht im Plan"}.` });
  const wt = liste(z.tage).map((d) => Math.trunc(d)).filter((d) => d >= 0 && d <= 6);
  const tageAlle = wt.length ? [...new Set(wt)].sort((a, b) => a - b) : lern("tage") ? L.tage : [0, 1, 2, 3, 4];
  if (!wt.length && !lern("tage")) annahmen.push({ feld: "tage", text: "Annahme: Montag bis Freitag." });
  //  on ne planifie pas ce qui est passé : un jour d'hier, ou la Schicht d'aujourd'hui qui a déjà commencé
  const vorbei = (d) => { const t = plusTage(wo.montag, d); return t < heute || (t === heute && !!uhrJetzt && sVon <= uhrJetzt); }, weg = tageAlle.filter(vorbei), tageIdx = tageAlle.filter((d) => !vorbei(d));
  if (weg.length && tageIdx.length) annahmen.push({ feld: "vorbei", text: `Schon vorbei, nicht mehr geplant: ${weg.map((d) => WOCHENTAG[d]).join(", ")}.` });
  const funktionen = [...new Set(rz.zustand.engagements.flatMap((e) => liste(e.posten).map((p) => txt(p.funktion))))].filter(Boolean).sort();
  //  « 100 SI » et « 100 » sont la même Funktion : le juge ne connaît que l'écriture du plan lu ; sinon personne ne conviendrait et tout serait dit « extern »
  const imPlan = (f) => (funktionen.includes(f) ? f : funktionen.find((x) => (normFunktion(x) || x) === (normFunktion(f) || f)) || funktionsCode(f) || f);
  const gegeben = liste(z.posten).map((p) => ({ funktion: imPlan(txt(p && p.funktion)), anzahl: Math.trunc(Number(p && p.anzahl) || 0) })).filter((p) => p.funktion && p.anzahl > 0);
  const team = gegeben.length ? gegeben : teamVerteilen(z.anzahl != null ? z.anzahl : lern("team") ? L.personen : muster ? muster.posten.reduce((s, p) => s + p.anzahl, 0) : 0, muster ? muster.posten : []);
  if (!gegeben.length && team.length) annahmen.push({ feld: "team", text: `Annahme: ${team.map((p) => `${p.anzahl} × ${p.funktion}`).join(", ")}, verteilt wie das häufigste Team ${eigene.length ? "dieser Baustelle" : "im Plan"}.` });
  const kopf = { baustelle, woche: { montag: wo.montag, kw, jahr: wo.jahr, text: wocheText }, tage: tageIdx.map((d) => ({ index: d, tag: plusTage(wo.montag, d), name: WOCHENTAG[d] })),
    schicht: { von: sVon, bis: sBis, text: `${sVon}–${sBis} Uhr` }, team, personenJeSchicht: team.reduce((s, p) => s + p.anzahl, 0), funktionen, annahmen, gelernt: gelerntAlle, ...(e && e.material ? { material: e.material } : {}) };
  //  aucune semaine dite, et celle-ci n'a plus rien à planifier (vendredi après le début, « Montag » dit un jeudi) : la suivante, et la page le dit
  if (!tageIdx.length && !dos && !z.montag && !z.kw) return yield* dreiPlaeneSchritte(stand, { ...auftrag, ziel: { ...roh, montag: plusTage(wo.montag, 7), gerutscht: true } });
  if (!tageIdx.length) return yield ende1({ gelesen: true, schreibt: false, kopie: true, ziel: kopf, plaene: [], satz: "Die gewählten Tage dieser Woche sind schon vorbei: wähle eine spätere Woche." });
  if (!team.length) return yield ende1({ gelesen: true, schreibt: false, kopie: true, ziel: kopf, plaene: [], satz: "Kein Posten gewählt: sag, wie viele Personen gebraucht werden." });

  // 2b. qui est déjà là compte (COORD, 25.12) : « 12 Leute » avec 10 déjà eingeteilt = chercher 2 ; « 12 zusätzliche » (ziel.zusaetzlich) garde le compte entier
  const wocheDa = [...stand.weeks].map(wocheEntpacken).filter(Boolean).find((w) => montagVon(w) === wo.montag), da = schonDaJeTag(wocheDa, { baustelle, uhrzeit: `${sVon}-${sBis}`, tage: tageIdx });
  const jeTag = new Map(tageIdx.map((d) => [d, dos ? (dos.jeTag[d] || []).map((p) => ({ ...p, funktion: imPlan(p.funktion) })) : z.zusaetzlich === true ? team : nochGesucht(team, da.get(d), gegeben.length ? null : kopf.personenJeSchicht)])), satzDa = daSatz(da, jeTag);
  if (dos) { kopf.dossier = { satz: [satzDa, dos.dazu].filter(Boolean).join(" ") }; kopf.kaesten = dos.kaesten; }
  else if (satzDa) { kopf.schonDa = { satz: z.zusaetzlich === true ? `${satzDa.split(",")[0].replace(/\. Noch.*$/, "")}. Das neue Team kommt dazu.` : satzDa, zusaetzlich: z.zusaetzlich === true }; }
  if ([...jeTag.values()].every((l) => !l.length)) return yield ende1({ gelesen: true, schreibt: false, kopie: true, ziel: kopf, plaene: [], satz: `Hier fehlt niemand: an ${tageIdx.length === 1 ? "diesem Tag" : "allen gewählten Tagen"} sind schon genug Personen eingeteilt.` });
  kopf.gesucht = Object.fromEntries([...jeTag].map(([d, l]) => [d, l]));

  const mittel = mittelImHorizont(stand, von, ende, { an: mittelAn }); if (mittel) rz = lesen(mittel);

  // 3. le mandat : une Schicht par jour, équipe entière ; le plan tenu reste en place (le juge refuse qui est pris ou sans repos)
  const neu = kopf.tage.filter(({ index }) => jeTag.get(index).length).map(({ tag, index }) => ({ engagementId: `neu:${tag}`, baustelle, segment: schichtSegment(tag, sVon, sBis), posten: jeTag.get(index).map((p) => ({ ...p, pflicht: true })), fest: false }));
  const gesucht = new Set(neu.flatMap((e) => e.posten.map((p) => p.funktion)));
  const personen0 = rz.zustand.ressourcen.filter((r) => r && r.typ === "person" && !txt(r.id).startsWith("extern:") && r.eigenschaften && r.eigenschaften.funktionen
    && !Array.isArray(r.eigenschaften.funktionen) && Object.keys(r.eigenschaften.funktionen).some((f) => gesucht.has(f)));
  //  zwilling:ziel_nachweise_1226 (`nachweise` posé par hintergrund.js) : qui n'a pas le Nachweis exigé ce jour-là n'est pas proposé ; une Schicht de nuit touche aussi le lendemain
  const NW = nachweise ? mitNachweisen(personen0, stand, { medizin: nachweise.medizin, funktionen: [...gesucht], tage: [...new Set(neu.flatMap((e) => { const t = tagVon(e.engagementId); return sBis <= sVon && sBis !== "00:00" ? [t, plusTage(t, 1)] : [t]; }))] }) : null, personen = NW ? NW.personen : personen0;
  // le levier « externe Verstärkung », comme realZustand le pose pour un poste ouvert : jamais sûr, prix « nicht erfasst »
  const extern = [];
  for (const e of neu) for (const p of e.posten) for (let k = 0; k < p.anzahl; k += 1) extern.push({ typ: "person", id: `extern:${e.engagementId}:${p.funktion}:${k}`, verfuegbar: [{ ...e.segment }],
    eigenschaften: { funktionen: [p.funktion], zulaessig: [e.engagementId], hebel: "verstaerkung", bestaetigt: false, fiktiv: true, kosten: { betrag: null, quelle: "auftrag.fremdPreise (nicht erfasst)" } } });
  const pruefer = rbPruefer({ engagements: neu, ressourcen: personen, zuteilungen: rz.zustand.bestehend, quellen: rz.zustand.quellen, regeln: rz.zustand.regeln });
  const zustand = { engagements: neu, ressourcen: [...personen, ...extern], bestehend: rz.zustand.bestehend, quellen: rz.zustand.quellen, regeln: rz.zustand.regeln, pruefer };
  const nacht = angespanntesteNacht({ ...rz.zustand, engagements: [...rz.zustand.engagements, ...neu] }, { von: wo.montag, tage: 7 });
  const mandat = { id: `ziel:${baustelle}:${wo.montag}`, ziel: { neue: neu.map((e) => e.engagementId) }, geschuetzt: [], hebel: ["intern", "verstaerkung"],
    robustheit: nacht.stoerung ? [nacht.stoerung] : [], empfaenger: { entscheider: "Geschäftsführung" } };

  // 4. les calculs : la recherche de la maison, puis la même avec un départage
  const std = minutenJePerson(rz.zustand.bestehend);
  const fahrer = fahrerVorzug(stand, ende, { an: () => true });
  const gleich = (zt) => (txt(zt && zt.ressourceId).startsWith("extern:") ? 0 : -(std.get(zt.ressourceId) || 0) / 60);
  // « Festes Team » : d'abord qui peut tous les jours du but (le juge l'admet sur chaque Schicht) — la même équipe toute la semaine
  const kannTage = new Map();
  for (const r of personen) { let n = 0; for (const e of neu) if (e.posten.some((p) => r.eigenschaften.funktionen[p.funktion] && pruefer.person(r, e, { art: "person", funktion: p.funktion }).ok)) n += 1; kannTage.set(r.id, n); }
  //  le rang est fixe (jours possibles, puis moins d'heures au plan, puis identifiant) : la recherche reprend donc les mêmes personnes chaque jour
  const festRang = new Map([...personen].sort((a, b) => kannTage.get(b.id) - kannTage.get(a.id) || (std.get(a.id) || 0) - (std.get(b.id) || 0) || (a.id < b.id ? -1 : 1)).map((r, i) => [r.id, personen.length - i]));
  const fest = (zt) => festRang.get(zt && zt.ressourceId) || 0;
  // « Erfahren » : d'abord qui porte cette fonction le plus souvent dans le plan lu, et qui connaît déjà ce chantier
  const getragen = new Map(), amOrt = new Set(eigene.map((e) => e.engagementId));
  for (const b of liste(rz.zustand.bestehend)) { const k = `${b.ressourceId}|${txt(b.rolle)}`; getragen.set(k, (getragen.get(k) || 0) + 1 + (amOrt.has(b.engagementId) ? 5 : 0)); }
  const erfahren = (zt) => getragen.get(`${zt && zt.ressourceId}|${txt(zt && zt.rolle)}`) || 0;
  const lauf = (m) => { try { return suche(m, zustand, { analyse: false }); } catch { return null; } };
  const basis = lauf(mandat);
  // les départages sont essayés l'un après l'autre et seulement jusqu'à trois plans différents (chaque essai est une recherche entière)
  const quellen = [
    () => basis && basis.sparsam && { art: "sparsam", titel: "Sparsam", bevorzugt: "möglichst wenig Kosten und Abhängigkeiten", roh: basis, v: basis.sparsam },
    () => basis && basis.robust && { art: "robust", titel: "Robust", bevorzugt: "hält auch, wenn in der engsten Nacht jemand ausfällt", roh: basis, v: basis.robust },
    () => { const x = lauf({ ...mandat, vorzug: fest }); return x && x.sparsam && { art: "fest", titel: "Festes Team", bevorzugt: "zuerst Personen, die an allen Tagen können", roh: x, v: x.sparsam }; },
    () => { const x = fahrer ? lauf({ ...mandat, vorzug: fahrer }) : null; return x && x.sparsam && { art: "fahrzeug", titel: "Fahrzeug zuerst", bevorzugt: "zuerst Personen, die ein Fahrzeug mitbringen", roh: x, v: x.sparsam }; },
    () => { const x = lauf({ ...mandat, vorzug: gleich }); return x && x.sparsam && { art: "gleichmaessig", titel: "Gleichmäßig verteilt", bevorzugt: "zuerst Personen mit den wenigsten Stunden im Plan", roh: x, v: x.sparsam }; },
    () => { const x = lauf({ ...mandat, vorzug: erfahren }); return x && x.sparsam && { art: "erfahren", titel: "Erfahren", bevorzugt: "zuerst Personen, die diese Funktion am häufigsten tragen", roh: x, v: x.sparsam }; },
  ];
  // 5. chaque plan, complet
  const rid = new Map(zustand.ressourcen.map((r) => [r.id, r])), gefragt = neu.reduce((s, e) => s + serviceMinuten(e), 0);
  const altAm = (id, tag) => { const s = NW.erinnern.get(id); return !!s && (s.has(tag) || (sBis <= sVon && sBis !== "00:00" && s.has(plusTage(tag, 1)))); };
  const planBauen = (k, i) => {
    const sicht = betraegeFuer(k.roh, { rolle, darf: darfBetraege }), v = k.v, vSicht = (sicht && sicht[v.key]) || v;
    const ab = new Set(v.abgedeckt), zt = v.zuteilungen.filter((x) => istNeu(x.engagementId)), alle = [...rz.zustand.bestehend, ...zt];
    const je = mittelDesPlans(mittel, neu, v, rechnen);
    const tage = neu.map((e) => {
      const tag = tagVon(e.engagementId), m = je && je.get(e.engagementId);
      const leute = zt.filter((x) => x.engagementId === e.engagementId).map((x) => {
        const ext = txt(x.ressourceId).startsWith("extern:"), ruhe = ext ? { davor: null, danach: null } : ruheUm(x, alle);
        return { id: ext ? null : x.ressourceId, extern: ext, rolle: x.rolle, nachweis: nachweisVon(rid.get(x.ressourceId), x.rolle, x.segment), ...(!ext && NW && altAm(x.ressourceId, tag) ? { abgelaufen: true } : {}), ruheDavor: ruhe.davor, ruheDanach: ruhe.danach,
          ruheText: ext ? null : ruhe.davor == null ? "Ruhe davor: keine Schicht in dieser Woche" : `Ruhe davor: ${stundenText(ruhe.davor)}` };
      }).sort((a, b) => (a.rolle < b.rolle ? -1 : a.rolle > b.rolle ? 1 : 0) || (a.extern ? 1 : 0) - (b.extern ? 1 : 0) || (txt(a.id) < txt(b.id) ? -1 : 1));
      return { tag, datum: datumText(tag), name: WOCHENTAG[(new Date(`${tag}T12:00:00Z`).getUTCDay() + 6) % 7], besetzt: ab.has(e.engagementId), personen: leute, ...(m ? { mittel: m } : {}) };
    });
    const intern = new Set(zt.filter((x) => !txt(x.ressourceId).startsWith("extern:")).map((x) => x.ressourceId));
    const externPosten = zt.filter((x) => txt(x.ressourceId).startsWith("extern:")).length;
    const nachweisOffen = tage.reduce((s, t) => s + t.personen.filter((p) => !p.extern && p.nachweis !== "gueltig").length, 0);
    const besetzt = tage.filter((t) => t.besetzt).length;
    const mz = mittelZeilen(je, mittel ? mittel.quellen : null, besetzt);
    const minuten = neu.filter((e) => ab.has(e.engagementId)).reduce((s, e) => s + serviceMinuten(e), 0);
    return { buchstabe: BUCHSTABEN[i], art: k.art, titel: k.titel, bevorzugt: k.bevorzugt, minuten, stunden: stundenText(minuten), schichten: besetzt, schichtenGefragt: neu.length,
      personen: intern.size, externPosten, nachweisOffen, ...(NW ? abgelaufenIm(tage, NW) : {}), zustand: v.zustand, widersteht: liste(v.widersteht).length > 0,
      anfahrt: ((a) => (sicht && sicht.betraegeVerborgen ? a : { ...a, sprit: spritDesPlans(a, stand.sd) }))(anfahrtDesPlans(tage, anfahrt)),
      kosten: vSicht.kosten && vSicht.kosten.text ? vSicht.kosten.text : null, betraegeVerborgen: !!(sicht && sicht.betraegeVerborgen),
      mittel: mz, tage, abgedeckt: [...v.abgedeckt], zuteilungen: zt.map((x) => ({ ressourceId: x.ressourceId, engagementId: x.engagementId, segment: { ...x.segment }, rolle: x.rolle })),
      satz: `${stundenText(minuten)} von ${stundenText(gefragt)} besetzt, ${besetzt} von ${neu.length} Schichten mit ganzem Team. ${intern.size} eigene Personen${externPosten ? `, ${externPosten} Posten mit externer Verstärkung` : ""}.` };
  };
  const ergebnis = (plaene, fertig) => {
  const wortZahl = ["Kein Plan", "Ein Plan", "Zwei Pläne", "Drei Pläne"][plaene.length];
  const satz = !plaene.length ? !fertig ? "" : `Für ${baustelle} in KW ${kw} geht kein ganzes Team: an keinem der ${neu.length} Tage sind ${Math.max(...[...jeTag.values()].map((l) => l.reduce((s, p) => s + p.anzahl, 0)))} Personen frei, auch nicht mit Verstärkung.`
    : `${wortZahl} für ${baustelle}, KW ${kw}: ${kopf.personenJeSchicht} ${kopf.personenJeSchicht === 1 ? "Person" : "Personen"} je Schicht, ${neu.length} ${neu.length === 1 ? "Schicht" : "Schichten"}.${fertig && plaene.length < 3 ? " Mehr verschiedene Pläne hat die Suche nicht gefunden." : ""}`;
  return Object.freeze({ fertig, gelesen: true, schreibt: false, kopie: true, planUnveraendert: true, ziel: kopf, plaene, satz, gefragtMinuten: gefragt,
    nacht: nacht.angespannt ? { text: nacht.text } : null,
    quellenFehlen: Object.entries(rz.zustand.quellen || {}).filter(([, q]) => q !== "gelesen").map(([n]) => n).sort(),
    hinweise: basis ? liste(basis.hinweise) : [],
    ...(NW ? { nachweis: nachweisSatz(NW, nachweise.ungeprueft) } : {}),
    grenzen: [...(typeof anfahrt === "function" ? ["Anfahrt: einfache Strecke von der Startadresse jeder Person zur Baustelle, aus früheren genehmigten Tankanfragen, sonst aus der Entfernungs-Matrix. Die Fahrzeit ist geschätzt: 50 km/h im Schnitt."] : ["Anfahrt: die Entfernungs-Matrix ist hier nicht gelesen."]), "Der Wochenplan bleibt unverändert, bis du einen Plan mit Ja übernimmst."] });
  };
  const gesehen = new Set(), plaene = [];
  for (const q of quellen) {
    const k = q(); if (!k) continue;
    const sg = teamSignatur(k.v); if (!sg || gesehen.has(sg)) continue;
    gesehen.add(sg); plaene.push(planBauen(k, plaene.length));
    if (plaene.length === 3) break;
    yield ergebnis([...plaene], false);
  }
  yield ergebnis(plaene, true);
}
