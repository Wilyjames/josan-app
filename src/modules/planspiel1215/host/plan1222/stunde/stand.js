// ============================================================
//  PLANSPIEL · PLAN 1222 · STUNDE — L'ÉTAT RÉEL (forme : _vertrag.js ; clé planspiel:plan_konzept_1222, AUS : jamais chargé).
//  PUR : reçoit les lectures DÉJÀ faites par l'hôte (q.leitstand = leitstandLesen ; la file des cas), ne lit rien, n'écrit rien.
//  AUCUNE deuxième vérité : la chaîne, le Soll, le goulot, les poids et les conditions sortent de wocheQuelle →
//  leitstandRechnen (le modèle du Leitstand, celui de la Lage et de « Mein Zwilling »). Ici on ne fait que RANGER : l'origine
//  du Soll, la source et l'heure de l'Ist, la part de chaque projet et de chaque Schicht, et le reste nommé.
//  Lohn : le maillon 6 n'a de valeur que pour l'entreprise entière (statut de la Freigabe, comme le Leitstand), jamais par
//  projet ni par Schicht. Aucun nom de personne ne sort. Les textes des cas (qui peuvent nommer quelqu'un) ne sortent pas :
//  seul le texte général de la règle.
// ============================================================
import { dayDate, isoDay, berlinTagPlus } from "../../../../../lib/dates.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { regelVon } from "../../../../../lib/entscheidungen.js";
import { zeitraumHotfix } from "../../../../../lib/hotfixAnzeige1214.js";
import { einFensterAn } from "../../../../../lib/einFenster1222.js";
import { wocheQuelle } from "../../../../zwillingRegler/quelle/zahlenQuelle1216.js";
import { ketteVoll, wochenMessenVoll, verlusteJeGlied } from "../../../../zwillingRegler/leitstand/kette.js";
import { BEDINGUNGEN as BED_REGELN, faktTrifft } from "../../../../zwillingRegler/stundenKette.js";
import { SYSTEM_REGELN, q1KonzeptAn } from "../../../../zwillingRegler/q1Konzept/q1Konzept.js"; import { q1SollOptionen } from "../../../../zwillingRegler/q1Konzept/rechnen.js";
import { schichtWeg } from "../../../../zwillingRegler/kettePremium/wahrheit.js";
import { planSchichten } from "../../../../zwillingRegler/conceptReste/plan.js";
import { totzeitMessen } from "../../../../zwillingRegler/conceptReste/totzeit.js";
import { beobachterSchaetzen } from "../../../../zwillingRegler/q6/beobachter.js";
import { totzeitBestaetigung, totzeitGrund } from "./totzeit.js";
import { VERTRAG, GLIEDER, BEDINGUNGEN, PROFILE, messung, herkunft, addition, minuten, stundenAus, fensterText } from "./_vertrag.js";

const R1 = (x) => Math.round(x * 10) / 10;
const fin = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const LOHN = "Lohn: nur für das ganze Unternehmen";
const FAELLE = "Offene Fälle";
const QUELLE_FEHLT = { 1: "Wochenplan", 2: "Wochenplan", 3: "Bestätigungen", 4: "Durchführung", 5: "Leistungsnachweise", 6: "Freigabe der Zeiten", 7: "LV-Tracker" };
const REGEL_NAME = { pflicht_vor_einsatz: "Pflichten vor dem Einsatz", nachweis_laeuft_ab: "Nachweise", ma_nicht_planbar: "Planbarkeit", einweisung_fehlt: "Einweisung", fahrzeug_tuev_laeuft_ab: "TÜV", fuehrerschein_laeuft_ab: "Führerschein", fahrzeug_bedarf: "Fahrzeuge",
  fahrt_nach_planaenderung: "Fahrten", unterkunft_fehlt: "Betten", material_nicht_bereit: "Material bereit", material_rueckgabe_ueberfaellig: "Rückgaben", bestand_niedrig: "Bestand", kraftstoff_offen: "Kraftstoff", beleg_fehlt: "Belege" };
const regelName = (x) => REGEL_NAME[x] || (x === "konto_fehlt" ? "Konten der App" : "weitere Regel");
const montagVonWoche = (w) => { const d = w && w.monday ? dayDate(w.monday, 0) : null; return d ? isoDay(d) : ""; };
const summe = (l) => stundenAus(l.reduce((s, h) => s + minuten(h), 0));

/** Un total en dixièmes d'heure réparti sur des parts (plus grand reste) : la somme des parts EST le total. */
export function verteilen(gesamt, teile) {
  const ziel = Math.round(gesamt * 10), roh = teile.map((t) => t * 10), aus = roh.map((x) => Math.floor(x + 1e-9));
  let rest = ziel - aus.reduce((s, x) => s + x, 0);
  const folge = roh.map((x, i) => ({ i, r: x - aus[i] })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (let k = 0; rest > 0 && folge.length; k += 1, rest -= 1) aus[folge[k % folge.length].i] += 1;
  return aus.map((x) => x / 10);
}

/** Des minutes entières réparties selon des parts : la somme des morceaux EST le total. */
export function minutenTeilen(min, anteile) {
  const s = anteile.reduce((a, x) => a + x, 0); if (!(s > 0)) return anteile.map((_, i) => (i ? 0 : min));
  const roh = anteile.map((x) => (min * x) / s), aus = roh.map((x) => Math.floor(x + 1e-9)); let rest = min - aus.reduce((a, x) => a + x, 0);
  for (const { i } of roh.map((x, i) => ({ i, r: x - aus[i] })).sort((a, b) => b.r - a.r || a.i - b.i)) { if (rest <= 0) break; aus[i] += 1; rest -= 1; }
  return aus;
}

function totzeitVon(schleifen, nr) {
  const l = schleifen.filter((t) => t.glied === nr && (t.gemessen || t.wartend));
  if (!l.length) return null;
  const f = (t) => ({ medianStunden: t.medianH, p90Stunden: t.p90H, wartend: t.wartend, aeltesteStunden: t.aeltesteWartendH, beobachter: t.beobachter === true, text: t.label });
  return { ...f(l[0]), weitere: l.slice(1).map(f) };
}

/** Rien de lu : la forme entière, chaque valeur « nicht gelesen » (jamais un 0). */
export function leererStand({ gelesenAm = null, quelle = "Wochenplan", wirdGelesen = [] } = {}) {
  const m = () => messung({ nichtGelesen: quelle });
  const leer = { stunden: null, rest: null, gruende: [] };
  return {
    vertrag: VERTRAG, gelesenAm, kw: null, fenster: null,
    glieder: GLIEDER.map((g) => ({ ...g, messung: m(), verlustStunden: null, offenStunden: null, engpass: false, nochNichtFaellig: false, totzeit: null, totzeitFehlt: g.nr === 1 ? null : "nicht gelesen" })),
    bedingungen: BEDINGUNGEN.map((b) => ({ ...b, messung: m(), faelle: null, totzeit: null })),
    profile: PROFILE.map((key) => ({ key, label: DROLE_LABEL[key] || key, ...halt(key), messung: m(), faelle: null, gewicht: null, ziele: [], totzeit: null })),
    projekte: [], schichten: [], engpass: null,
    summe: { stunden: null, verlust: null, offen: null, projekte: leer, schichten: leer, organisation: { je: [], ohneSchicht: [], ...leer }, stimmt: null },
    nichtGelesen: [{ quelle, text: `${quelle} ${wirdGelesen.includes(quelle) ? "wird gelesen" : "nicht gelesen"}` }], wirdGelesen,
  };
}
/** Ce que tient un profil (concept § 2 : le Statistiker lit la Bilanz avec le Projektmanager ; les heures restent à celui-ci). */
function halt(key) {
  const b = BEDINGUNGEN.find((x) => x.profil === key);
  return { glieder: key === "statistiker" ? [7] : GLIEDER.filter((g) => g.profil === key).map((g) => g.nr), bedingung: b ? b.key : null };
}

/**
 * @param daten     q.leitstand (leitstandLesen) — null : rien de lu
 * @param faelle    la file des cas (celle que le Leitstand reçoit) ; null = pas lue
 * @param faelleAm  l'heure de lecture de la file (sinon celle du Leitstand)
 * @param heute     AAAA-MM-JJ (Berlin) ; jetzt : l'instant (temps mort, observateur)
 * @param conf2, wa state:conf2 et state:wa (réponses et envois du plan), pour le seul temps mort du maillon 3 ; null = pas lus
 * @param bestaetigungen false = la porte de confirmation (state:conf, state:conf2) n'est pas là ; wirdGelesen : les entrées encore en route (["Wochenplan", "Bestätigungen", "Offene Fälle"])
 * @param regelStand { [regel]: "leer" | "offen" } — les règles que l'app a vraiment mesurées (anschluss.js) ; absente = l'appelant garantit une file complète.
 *                  Une condition sans cas n'est « 0 » que si TOUTES ses règles sont mesurées et vides ; sinon « nicht gelesen » et pourquoi.
 * @param gemerkt   (name, fn) → fn() ; l'appelant qui demande plusieurs profils pour les MÊMES daten, heute, jetzt, conf2, wa peut garder ici ce qui ne dépend pas
 *                  de la file des cas (profilstand.js, une mémoire par passage) ; absent = tout est calculé, comme toujours
 * @param zeitraum  la position du Zeitregler ; absent = la semaine de départ du Leitstand
 */
export function standBauen({ daten = null, faelle = null, faelleAm = null, heute = "", jetzt = new Date(), zeitraum = null, conf2 = null, wa = null, regelStand = null, wirdGelesen = [], bestaetigungen = true, gemerkt = (_, fn) => fn() } = {}) {
  if (!daten || !Array.isArray(daten.weeks)) return leererStand({ gelesenAm: (daten && daten.stand) || null, wirdGelesen });
  // sans les confirmations, chaque Schicht passerait pour confirmée : aucun chiffre plutôt qu'un faux
  if (!bestaetigungen) return leererStand({ gelesenAm: daten.stand || null, quelle: "Bestätigungen", wirdGelesen });
  const fl = Array.isArray(faelle) ? faelle : null;
  const zr = zeitraum || zeitraumHotfix("woche", heute), jetztBis = einFensterAn();   // fix:ein_fenster_1222 : jusqu'à maintenant (Schichten finies) ; AUS : jours clos
  const w = wocheQuelle(daten, fl || [], heute, zr, { gemerkt });
  if (!w) return leererStand({ gelesenAm: daten.stand || null, wirdGelesen });
  const r = w.modell, k = r.kette, fenster = r.fenster, zeit = daten.stand || null;
  const gemessen = r.gemessen, basis = w.basis;
  const wochen = daten.weeks.filter((x) => montagVonWoche(x) === fenster.montag);
  const nichtGelesen = [];
  const fehlt = (quelle, text) => { if (!nichtGelesen.some((x) => x.text === text)) nichtGelesen.push({ quelle, text }); };

  // ── temps mort et observateur : les mêmes mesures que le Leitstand (conceptReste/totzeit.js, q6/beobachter.js) ──
  const durch = daten.wahr && daten.wahr.durch ? daten.wahr.durch : null;
  const gel = { durch: !!durch, ln: !!(daten.lnState && typeof daten.lnState === "object") };
  const schichtPlan = (ws) => planSchichten(ws, { lnState: daten.lnState, durchState: durch });
  const ab = berlinTagPlus(heute, -35);   // l'envoi et la réponse : les cinq dernières semaines et le plan à venir
  const t3 = gemerkt("t3", () => (conf2 && wa ? totzeitBestaetigung(wochenMessenVoll(daten.weeks.filter((x) => montagVonWoche(x) >= ab), { vorschau: true }).einsaetze.map((x) => ({ ...x.e, geplant: x.geplant })), { conf2, wa, jetzt }) : null));
  const schleifen = gemerkt("schleifen", () => [...totzeitMessen(schichtPlan(daten.weeks), { jetzt, gelesen: gel }), ...(t3 ? [t3] : [])]);
  const jeFenster = `${fenster.montag}|${fenster.bis || ""}|${!!fenster.vorschau}`;
  const beobachter = fenster.vorschau ? [] : gemerkt(`beobachter|${jeFenster}`, () => beobachterSchaetzen(schichtPlan(wochen), { jetzt, gelesen: gel, totzeit: schleifen.filter((x) => x.glied !== 3) }).zeilen);

  // ── les 7 maillons ──
  const sollZeile = (nr) => (r.soll && r.soll[nr] && fin(Number(r.soll[nr].wert)) != null ? r.soll[nr] : null);
  const sollHerkunft = (nr) => { const s = sollZeile(nr); return s ? { ...herkunft(s.quelle, { stand: s.stand || null, erreichbar: s.erreichbar ?? null }), anteil: Number(s.wert), wochen: s.wochen ?? null, nieErreicht: s.nieErreicht === true, ...(s.gedeckelt ? { gedeckelt: s.gedeckelt } : {}) } : null; };
  const sollStunden = (nr) => { const s = sollZeile(nr); return s && basis != null ? R1(basis * Number(s.wert)) : null; };
  // lu, mais aucune heure encore jugée (le Leitstand ne mesure pas le maillon) : les heures qui attendent, jamais « nicht gelesen »
  const magazin = { 4: gel.durch || gel.ln || !!(daten.wahr && (daten.wahr.ist || daten.wahr.anwesen)), 5: gel.ln, 6: !!daten.istState };
  const wartend = (nr) => (daten.wahr && !fenster.vorschau && magazin[nr] ? summe(r.einsaetze.filter((x) => x.stufen[nr] === true).map((x) => x.stunden)) : 0);
  let vorher = null;
  const glieder = k.glieder.map((g, i) => {
    const z = w.glieder[i];
    const offen = z.gemessen ? z.offen : 0;
    const b = beobachter.find((x) => x.glied === g.nr && x.schaetzungH != null) || null;
    const schaetzung = b ? { ist: vorher == null ? b.schaetzungH : Math.min(vorher, b.schaetzungH), von: b.spanne ? b.spanne[0] : null, bis: b.spanne ? b.spanne[1] : null, text: "geschätzt vom Beobachter (die Messung ist noch unterwegs)" } : null;
    const ausBeobachter = z.ist == null && schaetzung;   // aucune mesure du Leitstand : l'observateur, dit « geschätzt » ; il n'entre ni dans la perte ni dans le goulot
    if (z.gemessen) vorher = g.wirksam;
    const warten = z.ist == null ? wartend(g.nr) : 0;
    if (z.ist == null) fehlt(QUELLE_FEHLT[g.nr], `„${g.label}“ ${schaetzung ? "nur geschätzt" : warten ? "noch nicht erfasst" : "nicht gelesen"}`);
    return { nr: g.nr, key: g.key, label: g.label, profil: g.profil, engpass: k.engpass === g.nr, nochNichtFaellig: g.nr > 1 && basis > 0 && sollStunden(g.nr) === 0, totzeit: totzeitVon(schleifen, g.nr), totzeitFehlt: totzeitGrund(g.nr, totzeitVon(schleifen, g.nr), { gelesen: g.nr === 3 ? !!t3 : g.nr === 4 ? gel.durch : g.nr === 5 ? gel.ln : true }),
      verlustStunden: g.gemessen ? g.verlust : 0, offenStunden: z.gemessen ? offen : null, ...(schaetzung ? { schaetzung } : {}), ...(warten ? { nichtErfasstStunden: warten } : {}),
      messung: messung({ soll: sollStunden(g.nr), sollHerkunft: sollHerkunft(g.nr), offen,
        ist: ausBeobachter ? schaetzung.ist : z.ist, istQuelle: ausBeobachter ? "Beobachter" : g.quelle || QUELLE_FEHLT[g.nr], istZeit: (ausBeobachter ? null : g.stand) || zeit,
        geschaetzt: !!ausBeobachter || g.geschaetzt === true, nichtGelesen: QUELLE_FEHLT[g.nr] }) };
  });
  const verlust = summe(glieder.map((g) => g.verlustStunden));

  // ── les projets : la chaîne de chacun (kette.projekte), le Soll réparti exactement ──
  const roh = gemerkt(`roh|${jeFenster}`, () => wochenMessenVoll(wochen, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: fenster.bis, stand: daten.stand, vorschau: fenster.vorschau, wahr: daten.wahr || null }).jeProjekt);
  const sollJe = {};
  for (const g of glieder) if (g.messung.soll != null) sollJe[g.nr] = verteilen(g.messung.soll, k.projekte.map((p) => (p.glieder[0].wirksam || 0) * Number(sollZeile(g.nr).wert)));
  const wocheLaeuft = !fenster.vorschau && !!fenster.bis && fenster.bis < berlinTagPlus(fenster.montag, 6);   // l'enveloppe du contrat vaut pour la semaine entière : tant qu'elle court, aucun écart avec un Ist « bis jetzt »
  const idVon = (name) => { const m = roh[name]; return m && m.projektId != null ? String(m.projektId) : `baustelle:${name}`; };
  const projekte = k.projekte.map((p, pi) => {
    const m = roh[p.projekt] || { glieder: {} };
    const gl = p.glieder.map((g) => {
      const kopf = { nr: g.nr, key: g.key, label: g.label, profil: g.profil, engpass: k.engpass === g.nr };
      if (g.nr === 6) return { ...kopf, verlustStunden: 0, offenStunden: null, messung: messung({ nichtGelesen: LOHN }) };
      const offen = g.gemessen ? R1(Math.min((m.glieder[g.nr] && m.glieder[g.nr].offen) || 0, g.wirksam)) : 0;
      const huelle = g.nr === 1 && m.glieder[1] && m.glieder[1].huelle ? m.glieder[1].huelle : null;   // l'enveloppe du contrat de la semaine : le Soll du maillon 1 (rang 2)
      return { ...kopf, verlustStunden: g.verlust, offenStunden: g.gemessen ? offen : null, ...(huelle && wocheLaeuft ? { sollWoche: huelle.stunden } : {}),
        messung: messung({ soll: huelle ? (wocheLaeuft ? null : huelle.stunden) : sollJe[g.nr] ? sollJe[g.nr][pi] : null, sollHerkunft: huelle ? herkunft("vertrag") : sollHerkunft(g.nr), offen,
          ist: g.gemessen ? R1(g.wirksam - offen) : null, istQuelle: g.quelle || QUELLE_FEHLT[g.nr], istZeit: g.stand || zeit, geschaetzt: g.geschaetzt === true, nichtGelesen: QUELLE_FEHLT[g.nr] }) };
    });
    return { id: idVon(p.projekt), name: p.projekt, glieder: gl, stunden: gl[0].messung.ist, verlustStunden: summe(gl.map((g) => g.verlustStunden)),
      offenStunden: gl.reduce((s, g) => (g.offenStunden == null ? s : g.offenStunden), 0), schichten: [], rest: [] };
  });
  const jeName = new Map(k.projekte.map((p, i) => [p.projekt, projekte[i]]));
  // le Soll du maillon 1 (contrat) n'existe pour l'entreprise que si CHAQUE projet a son enveloppe
  if (projekte.length && projekte.every((p) => p.glieder[0].messung.soll != null)) {
    const alt = glieder[0].messung;
    glieder[0].messung = messung({ ...alt, soll: R1(projekte.reduce((s, p) => s + p.glieder[0].messung.soll, 0)), sollHerkunft: herkunft("vertrag") });
  }

  if (projekte.length && projekte.every((p) => p.glieder[0].sollWoche != null)) glieder[0].sollWoche = R1(projekte.reduce((s, p) => s + p.glieder[0].sollWoche, 0));

  // le Ziel du contrat reste dit, même si un autre rang commande ou si le plan ne l'atteint pas (concept ch. 4, rang 2)
  let vertrag = {}; try { vertrag = q1SollOptionen(daten, heute, r.einsaetze).vertrag || {}; } catch { vertrag = {}; }
  for (const g of glieder) {
    const v = vertrag[g.nr], h = g.nr === 1 ? g.sollWoche ?? (g.messung.sollHerkunft && g.messung.sollHerkunft.key === "vertrag" ? g.messung.soll : null) : v && v.wert != null && basis != null ? R1(basis * Number(v.wert)) : null;
    if (h != null) g.vertragsZiel = { stunden: h, woche: g.nr === 1, stand: (v && v.stand) || null };
  }

  // ── les conditions ──
  const regeln = (b) => (b.key === "system" ? (q1KonzeptAn() ? SYSTEM_REGELN : []) : (BED_REGELN.find((x) => x.key === b.key) || { regeln: [] }).regeln);
  const stumm = (b) => fl.some((f) => f && f.nichtGemessen && regeln(b).includes(f.regel));
  const fZeit = faelleAm || zeit;
  const regelGrund = (b) => { if (!regelStand) return null; const l = regeln(b), ohne = l.filter((x) => !regelStand[x]), offen = l.filter((x) => regelStand[x] === "offen");
    return ohne.length ? `noch nicht geprüft: ${ohne.map(regelName).join(", ")}` : offen.length ? `gemeldet, noch nicht in deiner Liste: ${offen.map(regelName).join(", ")}` : null; };
  const bedingungen = BEDINGUNGEN.map((b) => {
    const m = r.bed.find((x) => x.key === b.key) || {};
    const kopf = { key: b.key, label: b.label, profil: b.profil, totzeit: null };
    const grund = !fl ? FAELLE : m.gemessen === false || (b.key === "system" && !Array.isArray(daten.kontoFehltMa)) ? (b.key === "system" ? "Konten der App" : FAELLE) : !m.faelle && stumm(b) ? FAELLE : !m.faelle ? regelGrund(b) : null;
    if (grund) { fehlt(grund, `Bedingung „${b.label}“ nicht gelesen`); return { ...kopf, faelle: null, messung: messung({ nichtGelesen: grund }) }; }
    const inStunden = m.stunden != null || (!m.faelle && b.key !== "kraftstoff");
    const gw = r.gewichte[b.profil] || {};
    const leitung = inStunden && gw.blockiert_soll_quelle === "leitung";
    return { ...kopf, faelle: m.faelle, messung: messung({ soll: leitung ? gw.blockiert_soll_h : 0, sollHerkunft: herkunft(leitung ? "leitung" : q1KonzeptAn() ? "gesamt" : "start"), wenigerIstBesser: true,
      ist: inStunden ? m.stunden || 0 : m.faelle, einheit: inStunden ? "h" : "Fälle", istQuelle: FAELLE, istZeit: fZeit }) };   // garde:null-ok — zéro cas LU = 0 heure bloquée (Leitstand : « in Ordnung »)
  });

  // ── les Schichten : le chemin de chacune (schichtWeg, la règle du Leitstand), et ce qui la bloque ──
  const wq = daten.wahr && !fenster.vorschau ? { durch, ist: daten.wahr.ist || null, anwesen: daten.wahr.anwesen || null, ln: gel.ln ? daten.lnState : null, krank: daten.wahr.krank || null } : null;
  const jeBed = BEDINGUNGEN.map((b, i) => ({ key: b.key, gelesen: bedingungen[i].messung.ist != null, f: fl ? fl.filter((f) => f && !f.nichtGemessen && regeln(b).includes(f.regel)) : [] }));
  const tagHeute = fenster.bis || "";
  const schichtAus = (x, gezaehlt) => {
    const weg = gezaehlt && wq ? schichtWeg(x.e, x.e.weekTag, wq, x.iso) : null;
    const stufen = { 1: "ja", 2: null, 3: null, 4: null, 5: null, 6: null, 7: null };
    let verlorenAn = null, offenAn = null;
    for (const nr of [2, 3, 4, 5]) {
      if (verlorenAn != null || !(gezaehlt ? gemessen.has(nr) : nr <= 3)) continue;
      const s = weg ? weg[nr] : x.stufen[nr] ? "ja" : "nein";
      stufen[nr] = s;
      if (s === "nein") verlorenAn = nr; else if (s === "offen" && offenAn == null) offenAn = nr;
    }
    const p = jeName.get(x.projekt), name = String(x.e.name || "").trim(), id = String(x.e.id || "");
    return { id: id && !(name && id.includes(name)) ? id : `${x.e.weekTag}_${x.e.block}_${x.e.tag}_${x.e.pi}`, datum: x.iso, baustelle: x.baustelle, projekt: p ? p.id : idVon(x.projekt), stunden: stundenAus(minuten(x.stunden)),
      faellig: gezaehlt && !fenster.vorschau, gezaehlt, zeit: { von: x.e.von || null, bis: x.e.bis || null }, funktion: x.e.funktion || null, besetzt: x.geplant && !!name,
      stufen, verlorenAn, offenAn, verlustAn: [], bedingungen: Object.fromEntries(jeBed.map((b) => [b.key, !b.gelesen ? null : b.f.some((f) => faktTrifft(f, x)) ? "blockiert" : "frei"])) };
  };
  const schichten = r.einsaetze.map((x) => schichtAus(x, true));
  const platz = (e) => `${e.weekTag}_${e.block}_${e.tag}_${e.pi}`, schon = new Set(r.einsaetze.map((x) => platz(x.e)));
  if (!fenster.vorschau && tagHeute) for (const x of gemerkt(`plan|${jeFenster}`, () => ketteVoll(wochen, { lnState: daten.lnState, projekte: daten.projekte, stand: daten.stand, vorschau: true }).einsaetze)) if (x.iso > tagHeute || (jetztBis && !schon.has(platz(x.e)))) schichten.push(schichtAus(x, false));   // les Schichten du jour pas encore finies : montrées, pas comptées
  if (glieder[0].vertragsZiel && !fenster.vorschau) glieder[0].vertragsZiel.geplant = summe(schichten.filter((s) => s.besetzt).map((s) => s.stunden));   // la semaine entière du plan, face à l'enveloppe de la semaine
  const jeId = new Map(projekte.map((p) => [p.id, p]));
  for (const s of schichten) { const p = jeId.get(s.projekt); if (p) p.schichten.push(s.id); }

  // ── l'addition exacte : chaque reste porte son nom ──
  const verloren = schichten.filter((s) => s.gezaehlt && s.verlorenAn != null);
  const zellen = (ps) => 3 * Math.max(1, ps.reduce((n, p) => n + p.glieder.filter((g) => g.verlust > 0).length, 0));   // l'arrondi au dixième : 3 minutes par valeur au plus
  const lohnVerlust = (ps) => summe(ps.map((p) => p.glieder[5].verlust));
  const gruendeSchicht = (verlustJe, verl, tol) => {
    const g = [];
    if (verlustJe(6)) g.push({ text: "„Freigegeben“: nur für das ganze Unternehmen (Lohn)", stunden: verlustJe(6) });
    if (verlustJe(7)) g.push({ text: "„Bilanz“: nur je Projekt gemessen, nicht je Schicht", stunden: verlustJe(7) });
    for (const nr of [2, 3, 4, 5]) {
      const d = minuten(verlustJe(nr)) - verl.filter((s) => s.verlorenAn === nr).reduce((s, x) => s + minuten(x.stunden), 0);
      if (Math.abs(d) > tol) g.push({ text: `„${GLIEDER[nr - 1].label}“: ${nr === 2 && k.glieder[0].geschaetzt ? "Menge aus dem Vertrag, nicht je Schicht" : "nicht je Schicht zuordenbar"}`, stunden: stundenAus(d) });
    }
    return g;
  };
  k.projekte.forEach((p, i) => {
    const eigene = verloren.filter((s) => s.projekt === projekte[i].id), tol = zellen([p]);
    projekte[i].rest = addition(projekte[i].verlustStunden, eigene.map((s) => s.stunden), gruendeSchicht((nr) => (nr === 6 ? 0 : p.glieder[nr - 1].verlust), eigene, tol), tol).gruende;
  });
  const tol = zellen(k.projekte);
  const gruendeProjekt = [];
  if (lohnVerlust(k.projekte)) gruendeProjekt.push({ text: "„Freigegeben“: nur für das ganze Unternehmen (Lohn)", stunden: lohnVerlust(k.projekte) });
  for (const g of glieder) {
    const d = minuten(g.verlustStunden) - k.projekte.reduce((s, p) => s + minuten(p.glieder[g.nr - 1].verlust), 0);
    if (Math.abs(d) > tol) gruendeProjekt.push({ text: `„${g.label}“: nicht in jedem Projekt gemessen`, stunden: stundenAus(d) });
  }
  // l'organisation : la perte va à la cause (les cas, comme le détail du Leitstand : verlusteJeGlied), sinon au profil qui tient le maillon
  // chaque Schicht perdue est rangée une fois, à la minute (`verlustAn`) : l'arbre de l'organisation (organisation.js) en descend
  const einsatz = new Map(r.einsaetze.map((x, i) => [schichten[i].id, x]));
  for (const s of verloren) {
    const v = verlusteJeGlied(s.verlorenAn, [einsatz.get(s.id)], fl || [], gemessen), l = v && v.jeProfil.length ? v.jeProfil : [{ profil: GLIEDER[s.verlorenAn - 1].profil, stunden: 1 }];
    const m = minutenTeilen(minuten(s.stunden), l.map((x) => x.stunden));
    s.verlustAn = l.map((x, i) => ({ profil: x.profil, stunden: stundenAus(m[i]) })).filter((x) => x.stunden);
  }
  const je = new Map(); const dazu = (p, h) => { if (h) je.set(p, stundenAus(minuten(je.get(p) || 0) + minuten(h))); };
  let tolOrg = 0; const ohneSchicht = [];
  for (const g of glieder) {
    if (!g.verlustStunden) continue;
    const l = verloren.filter((s) => s.verlorenAn === g.nr);
    l.forEach((s) => s.verlustAn.forEach((x) => dazu(x.profil, x.stunden)));
    const d = minuten(g.verlustStunden) - l.reduce((s, x) => s + minuten(x.stunden), 0), t = 3 * Math.max(1, k.projekte.filter((p) => p.glieder[g.nr - 1].verlust > 0).length);
    if (Math.abs(d) > t) { dazu(g.profil, stundenAus(d)); ohneSchicht.push({ profil: g.profil, text: `„${g.label}“: nicht je Schicht gemessen`, stunden: stundenAus(d) }); } else tolOrg += t;   // une perte sans Schicht (contrat, Bilanz, Lohn) reste à celui qui tient le maillon
  }
  const orgJe = [...je].map(([profil, stunden]) => ({ profil, stunden })).sort((a, b) => b.stunden - a.stunden || a.profil.localeCompare(b.profil));
  const S = {
    stunden: basis, verlust, offen: [...glieder].reverse().find((g) => g.offenStunden != null)?.offenStunden ?? null,
    projekte: addition(verlust, projekte.map((p) => p.verlustStunden), gruendeProjekt, tol),
    schichten: addition(verlust, verloren.map((s) => s.stunden), gruendeSchicht((nr) => glieder[nr - 1].verlustStunden, verloren, tol), tol),
    organisation: { je: orgJe, ohneSchicht, ...addition(verlust, orgJe.map((x) => x.stunden), [], tolOrg) },
  };
  S.stimmt = ["projekte", "schichten", "organisation"].every((n) => !S[n].gruende.some((g) => g.text === "nicht zugeordnet"));

  // ── le goulot du moment, et pourquoi ──
  const ursacheProfil = (regel, halter) => { const f = fl.find((x) => x && x.regel === regel && x.verantwortlich), b = BEDINGUNGEN.find((x) => regeln(x).includes(regel)); return f ? f.verantwortlich : b ? b.profil : halter; };   // la même attribution que verlustAn (verlusteJeGlied)
  // sans cas dans la file, la cause est le fait lui-même : les Schichten perdues à ce maillon, et leurs jours
  const FAKT = { 2: "nicht besetzt", 3: "nicht bestätigt", 4: "nicht durchgeführt", 5: "ohne Nachweis" };
  const ohneFall = (nr) => { const l = verloren.filter((s) => { if (s.verlorenAn !== nr) return false; const v = verlusteJeGlied(nr, [einsatz.get(s.id)], fl || [], gemessen); return !v || v.jeRegel.every((x) => x.regel === "ohne_fall"); });
    if (!l.length || !FAKT[nr]) return "Kein Fall in der Liste";
    const tage = [...new Set(l.map((s) => s.datum))].sort(), de = (x) => `${x.slice(8, 10)}.${x.slice(5, 7)}.${x.slice(0, 4)}`;
    return `${l.length} ${l.length === 1 ? "Schicht" : "Schichten"} ${FAKT[nr]}: ${tage.slice(0, 3).map(de).join(", ")}${tage.length > 3 ? ` und ${tage.length - 3} weitere Tage` : ""}`; };
  let engpass = null;
  if (k.engpass) {
    const g = GLIEDER[k.engpass - 1];
    const e = w.engpass && w.engpass.nr === k.engpass ? w.engpass : null;
    const nachSoll = e ? e.regel === "unter_soll" : "engpassLuecke" in k;
    const v = fl ? verlusteJeGlied(g.nr, r.einsaetze, fl, gemessen) : null;
    engpass = { nr: g.nr, key: g.key, label: g.label, profil: g.profil, regel: nachSoll ? "unter_soll" : "verlust",
      stunden: e ? e.stunden : nachSoll ? k.engpassLuecke : k.glieder[g.nr - 1].verlust,
      satz: nachSoll ? `„${g.label}“ liegt am weitesten unter seinem Ziel.` : `„${g.label}“ verliert die meisten Stunden.`,
      wege: glieder.filter((x) => x.nr <= g.nr && x.verlustStunden > 0).map((x) => ({ nr: x.nr, label: x.label, stunden: x.verlustStunden })),
      ursachen: v ? v.jeRegel.map((x) => { const rg = x.regel === "ohne_fall" ? null : regelVon(x.regel); return { regel: x.regel, text: x.regel === "ohne_fall" ? ohneFall(g.nr) : (rg && rg.text) || "Offener Fall", profil: ursacheProfil(x.regel, g.profil), stunden: x.stunden }; }) : null };
  }

  // ── les 15 profils : leur dernier maillon ou leur condition (jamais une somme de maillons), leur poids du Leitstand ──
  const letztes = (nrs) => [...nrs].reverse().map((n) => glieder[n - 1]).find((g) => g.messung.ist != null) || glieder[Math.max(...nrs) - 1];
  const profile = PROFILE.map((key) => {
    const h = halt(key), gw = r.gewichte[key] || null, b = h.bedingung ? bedingungen.find((x) => x.key === h.bedingung) : null;
    let m, tz = null, faelleZahl = b ? b.faelle : null;
    if (key === "chefin") m = letztes([2, 3, 4, 5, 6, 7]).messung;   // le but général : ce qui arrive au bout de la chaîne
    else if (b) m = b.messung;
    else if (h.glieder.length) { const g = key === "projektmanager" ? glieder[6] : letztes(h.glieder); m = g.messung; tz = g.totzeit; }
    else m = fl && gw && fin(gw.blockiert_h) != null ? messung({ soll: gw.blockiert_soll_h || 0, sollHerkunft: herkunft("gesamt"), ist: gw.blockiert_h, istQuelle: FAELLE, istZeit: fZeit, wenigerIstBesser: true }) : messung({ nichtGelesen: FAELLE });
    return { key, label: DROLE_LABEL[key] || key, ...h, messung: m, faelle: faelleZahl, gewicht: fl ? (gw ? gw.gewicht : 0) : null, verlustStunden: fl ? je.get(key) || 0 : null, ziele: [], totzeit: tz };
  });
  if (!fl) fehlt(FAELLE, "Offene Fälle nicht gelesen");
  return { vertrag: VERTRAG, gelesenAm: zeit, kw: `KW ${w.kw}`, fenster: { montag: fenster.montag, bis: fenster.bis, vorschau: !!fenster.vorschau, text: fensterText(fenster, heute, jetztBis) }, glieder, bedingungen, profile, projekte, schichten, engpass, summe: S, nichtGelesen, wirdGelesen };
}
