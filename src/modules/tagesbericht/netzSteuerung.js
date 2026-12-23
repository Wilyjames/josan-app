// ============================================================
//  TAGESBERICHT · NETZ — « STEUERUNG DES NETZES » : la vue PURE de la centrale de réglages (M9, 01.12 ; concept §8 ;
//  serveur 20261201003100_netz_steuerung.sql ; jumeau src/lib/zwilling/reglerSimulation.js ; écran
//  components/NetzSteuerung.jsx, monté DANS « Vorschläge des Netzes », Leitung seule, clé client zwilling:steuerung_1201).
//
//  LE CYCLE d'une modification : un brouillon (réglages global / signal / Ablauf / étape / fonction) + un MOTIF →
//  « Simulieren » (le jumeau rejoue 4 semaines avec l'ancien et le nouveau réglage ; la simulation est annoncée au
//  serveur) → « Übernehmen » (SEULEMENT pour le brouillon simulé, inchangé depuis ; le serveur le revérifie : 55000) →
//  l'historique des versions, chacune avec « Zurücksetzen ».
//  GARDE-FOUS §7 : un élément garde-fou n'offre que 0 et 1 (« max. Stufe 1 (Schutz) ») ; la paie n'offre que 0
//  (« Lohn: Stufe 0 (Schutz) »). Le serveur refuse de toute façon (22023).
//  Une ligne de niveau ne s'efface pas (aucun DELETE au serveur) : sans ligne, le choix « Standard » est affiché ; une
//  fois posée, seules 0–3 sont offertes.
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Ids et nombres, aucun nom de personne.
// ============================================================
import { AKTIONEN, PALIER_NAMEN, werteVon, elementSchutz } from "../../lib/zwilling/reglerSimulation.js";
import { leserAn, netzGrenzeMax } from "../../lib/vernetzung/leser.js"; import { nurAnsehen } from "../../lib/planspielRecht1223.js";   // VERNETZUNG V2 (17.12), clé vernetzung:leser_1217

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);

export const STUFE_TEXT = Object.freeze({ 0: "0 · Aus", 1: "1 · Vorschlagen", 2: "2 · Automatisch mit Einspruch", 3: "3 · Automatisch" });
export const AKTION_TEXT = Object.freeze({ starten: "Starten", schliessen: "Schließen", weitergeben: "Weitergeben", erinnern: "Erinnern" });
export const PALIER_TEXT = Object.freeze({ erinnerung: "Erinnerung (Träger)", vertretung: "Vertretung", leitung: "Leitung", gf: "Geschäftsführung" });
export const SCHUTZ_TEXT = Object.freeze({ paie: "Lohn", person: "Person", signatur: "Unterschrift", kunde: "Kunde", geld: "Geld",
  irreversibel: "nicht umkehrbar", extra: "zusätzlicher Schutz", plan: "Wochenplan", neu: "neu — noch nicht eingestuft" });   // M9 (02.12) netz-schutz-erweitert : + neu (serveur, clé netz:schutz_erweitert_1202 AN : élément non classé) (hier : sans)
export const GRUND_MIN = 3;
export const GRUND_MAX = 300;

export const STEUERUNG_TEXT = Object.freeze({
  kein_recht: "Nur die Geschäftsführung steuert das Netz.",
  aus: "Die Steuerung des Netzes ist ausgeschaltet.",
  konflikt: "Die Einstellungen wurden inzwischen geändert — neu geladen. Bitte erneut simulieren.",
  ohne_simulation: "Ohne aktuelle Simulation keine Übernahme — bitte erneut „Simulieren“.",
  ungueltig: "Angabe ungültig.",
  schutz: "Schutz: dieses Element bleibt höchstens auf Stufe 1.",
  nicht_gespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  gelesen_nicht: "Die Steuerung konnte nicht geladen werden.",
  grund_fehlt: "Bitte einen Grund angeben (3–300 Zeichen).",
  uebernommen: "Übernommen — neue Version",
  zurueck: "Zurückgesetzt — neue Version",
  zurueck_simulieren: "Diese Version hebt Stufen oder Einstellungen an: zuerst „Zurücksetzen simulieren“.",   // M9 (01.12) netz-steuerung-4 (3)
  stand_neu: "Der Stand des Netzes hat sich seit der Simulation geändert — neu geladen. Bitte erneut simulieren.",   // M9 (01.12) netz-steuerung-4 (2)
  zahlen_browser: "Berechnet vom Zwilling im Browser, nicht vom Server: der Server prüft nur den Stand des Netzes (Prüfsumme), nicht diese Zahlen.",   // M9 (01.12) netz-steuerung-5 (b) : condition de M3 (hier : sans)
  zahlen_browser_versionen: "Zahlen der Simulationen in den Versionen: berechnet vom Zwilling im Browser, nicht vom Server.",   // M9 (01.12) netz-steuerung-5 (b) (hier : sans)
});

/** La réponse d'erreur d'un dépôt ({ fehler, code }) en mots ; { text, gesperrt, neuLaden }. */
export function steuerungFehler(r) {
  const code = txt(r && r.code); const f = txt(r && r.fehler);
  if (code === "42501") return { text: nurAnsehen(STEUERUNG_TEXT.kein_recht), gesperrt: true, neuLaden: false };
  if (code === "PT409" && /Stand des Netzes/.test(f)) return { text: STEUERUNG_TEXT.stand_neu, gesperrt: false, neuLaden: true };   // M9 (01.12) netz-steuerung-4 (2) ; netz-steuerung-5 : testé AVANT le PT409 générique, sinon jamais atteint (hier : après lui, texte stand_neu jamais affiché)
  if (code === "PT409") return { text: STEUERUNG_TEXT.konflikt, gesperrt: false, neuLaden: true };
  if (code === "55000" && (/hebt/.test(f) || (r && r.hebt === true))) return { text: STEUERUNG_TEXT.zurueck_simulieren, gesperrt: false, neuLaden: false, zurueckSimulieren: true };   // M9 (01.12) netz-steuerung-4 (3) (hier : sans) ; M9 (02.12) netz-cockpit-1202 r2 : + r.hebt (fehlerAus ne rend pas le message du serveur ; hier : /hebt/ seul, jamais vrai par un dépôt)
  if (code === "55000" && /Simulation/.test(f)) return { text: STEUERUNG_TEXT.ohne_simulation, gesperrt: false, neuLaden: false };
  if (code === "55000") return { text: STEUERUNG_TEXT.aus, gesperrt: true, neuLaden: false };
  if (code === "22023" && /Schutz/.test(f)) return { text: STEUERUNG_TEXT.schutz, gesperrt: false, neuLaden: false };
  if (code === "22023" && /Grund/.test(f)) return { text: STEUERUNG_TEXT.grund_fehlt, gesperrt: false, neuLaden: false };
  if (code === "22023") return { text: f || STEUERUNG_TEXT.ungueltig, gesperrt: false, neuLaden: false };
  return { text: f || STEUERUNG_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: false };
}

/** Le plafond d'un élément (garde-fou) : { max, text }. */
export function stufenGrenze(schutz) {
  if (leserAn()) return stufenGrenzeVernetzt(schutz);   // VERNETZUNG V2 : le plafond du lecteur unique, même texte
  if (schutz === "paie") return { max: 0, text: "Lohn: Stufe 0 (Schutz)" };
  if (schutz) return { max: 1, text: `max. Stufe 1 (Schutz${SCHUTZ_TEXT[schutz] ? `: ${SCHUTZ_TEXT[schutz]}` : ""})` };
  return { max: 3, text: "" };
}
/** VERNETZUNG V2 (17.12) : le plafond vient de src/lib/vernetzung (V3 le rendra réglable) ; le texte suit la valeur. */
function stufenGrenzeVernetzt(schutz) {
  const max = netzGrenzeMax(schutz);
  if (max === 0 && schutz === "paie") return { max, text: "Lohn: Stufe 0 (Schutz)" };
  if (max === 0) return { max, text: `max. Stufe 0 (Schutz${SCHUTZ_TEXT[schutz] ? `: ${SCHUTZ_TEXT[schutz]}` : ""})` };
  if (max < 3) return { max, text: `max. Stufe ${max} (Schutz${SCHUTZ_TEXT[schutz] ? `: ${SCHUTZ_TEXT[schutz]}` : ""})` };   // V3 : un plafond réglé garde sa phrase
  return { max, text: "" };
}
/** Les choix offerts pour un élément : "" (Standard) seulement tant qu'aucune ligne n'existe ; jamais au-dessus du plafond. */
export function stufeOptionen(schutz, { hatZeile = false } = {}) {
  const { max } = stufenGrenze(schutz);
  const o = hatZeile ? [] : [{ wert: "", text: "Standard" }];
  for (let s = 0; s <= max; s += 1) o.push({ wert: String(s), text: STUFE_TEXT[s] });
  return o;
}

const zKey = (art, element, aktion = "alle") => `${art}|${element}|${aktion}`;

/** Les éléments réglables : signaux vus (verlauf), Abläufe et étapes (modèles), fonctions ; chacun avec sa ligne actuelle
 *  (aktion « alle »), son garde-fou, et pour une fonction ses étapes et ses jours sans porteur. */
export function steuerungElemente({ verlauf = {}, modelle = [], funktionen = [] } = {}) {
  const werte = werteVon(verlauf && verlauf.einstellungen && verlauf.einstellungen.werte);
  const zeilen = new Map((Array.isArray(verlauf.stufen) ? verlauf.stufen : []).map((z) => [zKey(z.art, z.element, z.aktion), z]));
  const andere = (art, element) => (Array.isArray(verlauf.stufen) ? verlauf.stufen : [])
    .filter((z) => z.art === art && z.element === element && z.aktion !== "alle").map((z) => ({ aktion: z.aktion, stufe: z.stufe }));
  const el = (art, element, titel) => {
    const z = zeilen.get(zKey(art, element));
    const schutz = elementSchutz(verlauf, werte, art, element);
    return { art, element, titel, schutz, grenze: stufenGrenze(schutz), stufe: z ? z.stufe : null, andere: andere(art, element) };
  };
  const signale = Object.keys(istObj(verlauf.schutz) ? verlauf.schutz : {}).filter((k) => k.startsWith("signal:") && !PSEUDONYM.test(k))   // M9 (01.12) netz-steuerung-4 (1) : un signal pseudonymisé (jeton de lecture) ne se règle pas (hier : tous)
    .map((k) => k.slice(7)).sort().map((s) => el("signal", s, s));
  const aktiv = (Array.isArray(modelle) ? modelle : []).filter((m) => m && m.id && !m.archiviert && !m.archiviert_am);
  const ablaeufe = aktiv.map((m) => ({ ...el("ablauf", m.id, txt(m.name) || m.id),
    schritte: (Array.isArray(m.schritte) ? m.schritte : []).filter((s) => s && Number.isInteger(s.nr))
      .map((s) => ({ ...el("schritt", `${m.id}#${s.nr}`, `${s.nr}. ${txt(s.titel) || s.funktion_id || ""}`), funktion_id: s.funktion_id || null })) }));
  const vf = new Map((Array.isArray(verlauf.funktionen) ? verlauf.funktionen : []).map((f) => [f.id, f]));
  const fn = (Array.isArray(funktionen) ? funktionen : []).filter((f) => f && f.id && !f.archiviert_am).map((f) => {
    const schritte = ablaeufe.flatMap((a) => a.schritte.filter((s) => s.funktion_id === f.id).map((s) => s.element));
    const v = vf.get(f.id);
    return { id: f.id, titel: txt(f.name) || f.id, schritte, ohneTraeger: v ? (v.ohne_traeger || []).length : null,
      ohneVertretung: v ? (v.ohne_vertretung || []).length : null };
  });
  return { werte, signale, ablaeufe, funktionen: fn };
}

/** Un brouillon vide. werte : { cle: valeur } ; stufen : { "art|element|aktion": 0–3 }. */
export const leererEntwurf = () => ({ werte: {}, stufen: {} });

/** Pose un niveau pour toutes les étapes d'une fonction (des lignes « schritt »). */
export function funktionSetzen(entwurf, funktion, stufe) {
  const s = { ...entwurf.stufen };
  for (const element of funktion.schritte) s[zKey("schritt", element)] = stufe;
  return { ...entwurf, stufen: s };
}

/** Le brouillon → { neu: { werte, stufen } pour le jumeau ; p_werte, p_stufen pour le serveur ; anzahl }.
 *  Seules les valeurs CHANGÉES partent ; une valeur égale à l'actuelle est ignorée. */
export function entwurfAuswerten(verlauf, entwurf) {
  const alt = { werte: werteVon(verlauf && verlauf.einstellungen && verlauf.einstellungen.werte), stufen: Array.isArray(verlauf && verlauf.stufen) ? verlauf.stufen : [] };
  const pWerte = {};
  for (const [k, v] of Object.entries((entwurf && entwurf.werte) || {})) {
    if (v === undefined || JSON.stringify(alt.werte[k]) === JSON.stringify(v)) continue;
    pWerte[k] = v;
  }
  const istZeile = new Map(alt.stufen.map((z) => [zKey(z.art, z.element, z.aktion), z.stufe]));
  const pStufen = [];
  for (const [k, st] of Object.entries((entwurf && entwurf.stufen) || {})) {
    if (!Number.isInteger(st) || st < 0 || st > 3 || istZeile.get(k) === st) continue;
    const [art, element, aktion] = k.split("|");
    pStufen.push({ art, element, aktion, stufe: st });
  }
  pStufen.sort((a, b) => a.art.localeCompare(b.art) || a.element.localeCompare(b.element) || a.aktion.localeCompare(b.aktion));
  const stufen = alt.stufen.map((z) => ({ ...z }));
  for (const p of pStufen) {
    const i = stufen.findIndex((z) => z.art === p.art && z.element === p.element && z.aktion === p.aktion);
    if (i >= 0) stufen[i] = { ...stufen[i], stufe: p.stufe }; else stufen.push({ ...p });
  }
  const neuWerte = { ...alt.werte, ...pWerte };
  if (istObj(pWerte.stufen_standard)) neuWerte.stufen_standard = { ...alt.werte.stufen_standard, ...pWerte.stufen_standard };
  if (istObj(pWerte.paliers)) neuWerte.paliers = { ...alt.werte.paliers, ...pWerte.paliers };
  return { alt, neu: { werte: neuWerte, stufen }, p_werte: pWerte, p_stufen: pStufen, anzahl: Object.keys(pWerte).length + pStufen.length };
}

/** L'empreinte d'un brouillon (pour savoir si la simulation porte encore sur lui). */
export const entwurfSchluessel = (a, grundOk = true) => JSON.stringify([a.p_werte, a.p_stufen, grundOk]);

/** Le résumé chiffré qui part au serveur avec la simulation (nombres seulement). */
export function ergebnisKurz(sim) {
  const k = (s) => ({ ausgefuehrt: s.ausgefuehrt, vorgeschlagen: s.vorgeschlagen, mit_einspruch: s.mit_einspruch, sofort: s.sofort,
    simuliert: s.simuliert, glocken: s.glocken.gesamt, wuerde_vorgeschlagen: s.wuerde_vorgeschlagen, gelaeutet: s.gelaeutet, wuerde_laeuten: s.wuerde_laeuten ?? 0, auto_geschlossen: s.schritte.auto_geschlossen, aus: s.blockiert.aus,   // M9 (01.12) gleichlauf motor-3 H : + wuerde_laeuten (hier : sans)
    mittel_stunden: s.dauer.mittel_stunden });
  return { von: sim.von, stichtag: sim.stichtag, alt: { ...k(sim.alt), gf: gfKurz(sim.alt) }, neu: { ...k(sim.neu), gf: gfKurz(sim.neu) }, hoch: sim.stufen.hoch.length, runter: sim.stufen.runter.length,   // M9 (01.12) netz-steuerung-4 (9) : + gf (hier : sans)
    geschuetzt: sim.stufen.geschuetzt.length, geaendert: sim.geaendert.length };
}

/** Les lignes de la différence, en mots : [{ text, alt, neu, diff }]. */
export function ergebnisZeilen(sim) {
  const a = sim.alt; const n = sim.neu;
  const z = (text, f) => { const x = f(a); const y = f(n); return { text, alt: x, neu: y, diff: typeof x === "number" && typeof y === "number" ? Math.round((y - x) * 10) / 10 : null }; };
  const zeilen = [
    z("Ausgeführte Gesten", (s) => s.ausgefuehrt),
    z("Vorgeschlagen (ein Mensch klickt)", (s) => s.vorgeschlagen),
    z("Automatisch mit Einspruch", (s) => s.mit_einspruch),
    z("Sofort automatisch", (s) => s.sofort),
    z("Nur simuliert (Testmodus)", (s) => s.simuliert),
    z("Würde vorgeschlagen (Stufe 1, keine Glocke)", (s) => s.wuerde_vorgeschlagen),
    z("Glocken geläutet (Empfänger)", (s) => s.gelaeutet),
    z("Würde läuten (Testmodus, Empfänger)", (s) => s.wuerde_laeuten ?? 0),   // M9 (01.12) gleichlauf motor-3 H : le compteur wuerde_laeuten du moteur (hier : sans)
    z("Blockiert: Stufe 0", (s) => s.blockiert.aus),
    z("Blockiert: Schutz (auf 1 begrenzt)", (s) => s.blockiert.schutz),
    z("Blockiert: Einspruch oder abgelehnt", (s) => s.blockiert.einspruch),
    z("Blockiert: kein Empfänger", (s) => s.blockiert.kein_empfaenger),
    z("Zurückgestellt (Obergrenze pro Lauf)", (s) => s.blockiert.gekappt),
    z("davon: Obergrenze je Empfänger und Tag", (s) => s.blockiert.pro_empfaenger),
    z("Glocken gesamt", (s) => s.glocken.gesamt),
    z("GF: Glocken pro Tag während des Rückstands (höchstens)", (s) => gfVon(s).max_pro_tag),   // M9 (01.12) netz-steuerung-4 (9) (hier : sans)
    z("GF: Tage mit Glocken während des Rückstands", (s) => gfVon(s).tage),
    z("davon Tage an der Obergrenze je Empfänger und Tag", (s) => gfVon(s).tage_am_limit),
    ...[1, 2, 3, 4].map((p) => z(`Glocken · ${PALIER_TEXT[PALIER_NAMEN[p - 1]]}`, (s) => s.glocken.pro_palier[p])),
    z("Schritte automatisch geschlossen", (s) => s.schritte.auto_geschlossen),
    z("Schritte offen am Stichtag", (s) => s.schritte.offen_am_ende),
    z("davon überfällig", (s) => s.schritte.ueberfaellig_am_ende),
    z("Mittlere Dauer eines Schritts (Stunden)", (s) => s.dauer.mittel_stunden),
  ];
  const fs = new Set([...Object.keys(a.glocken.pro_funktion), ...Object.keys(n.glocken.pro_funktion)]);
  for (const f of [...fs].sort()) zeilen.push(z(`Glocken · Funktion ${f}`, (s) => s.glocken.pro_funktion[f] || 0));
  const ds = new Set([...Object.keys(a.dauer.pro_funktion), ...Object.keys(n.dauer.pro_funktion)]);
  for (const f of [...ds].sort()) zeilen.push(z(`Dauer · Funktion ${f} (Stunden)`, (s) => (s.dauer.pro_funktion[f] ? s.dauer.pro_funktion[f].mittel_stunden : null)));
  return zeilen;
}

/** Les éléments qui changent de niveau, en mots. */
export function wechselZeilen(sim) {
  const t = (x) => `${x.element} · ${AKTION_TEXT[x.aktion] || x.aktion}`;
  return {
    hoch: sim.stufen.hoch.map((x) => ({ text: t(x), von: x.alt, nach: x.neu })),
    runter: sim.stufen.runter.map((x) => ({ text: t(x), von: x.alt, nach: x.neu })),
    geschuetzt: sim.stufen.geschuetzt.map((x) => ({ text: t(x), gewollt: x.gewollt, nach: x.neu, grenze: stufenGrenze(x.schutz).text })),
  };
}

const ART_TEXT = Object.freeze({ ausgangslage: "Ausgangslage", anwenden: "Übernommen", zurueck: "Zurückgesetzt" });
/** L'historique des versions, en mots ; « Zurücksetzen » sur toute version autre que l'actuelle. */
export function versionZeilen(antwort) {
  const r = istObj(antwort) ? antwort : {};
  const akt = Number.isInteger(r.version) ? r.version : null;
  return (Array.isArray(r.liste) ? r.liste : []).map((v) => ({
    version: v.version,
    art: ART_TEXT[v.art] || v.art,
    zurueckAuf: v.zurueck_auf ?? null,
    grund: txt(v.grund),
    am: txt(v.geaendert_am),
    von: v.von_ich ? "ich" : txt(v.von_rolle) || "—",
    stufen: Array.isArray(v.stufen) ? v.stufen.length : 0,
    aktuell: v.version === akt,
    kannZurueck: v.version !== akt,
  }));
}

/** Les réglages globaux offerts, dans l'ordre de l'écran. */
export const GLOBAL_FELDER = Object.freeze([
  { key: "testmodus", text: "Testmodus (alles nur simuliert)", art: "bool" },
  { key: "stufe_max", text: "Höchste erlaubte Stufe", art: "stufe" },
  { key: "einspruch_stunden", text: "Einspruchsfrist Stufe 2 (Stunden, 1–168)", art: "zahl", min: 1, max: 168 },
  { key: "max_aktionen_pro_lauf", text: "Höchstens Gesten pro Lauf (0–500)", art: "zahl", min: 0, max: 500 },
  { key: "max_glocken_pro_lauf", text: "Höchstens Glocken-Empfänger pro Lauf (0–200)", art: "zahl", min: 0, max: 200 },
  ...AKTIONEN.map((a) => ({ key: `stufen_standard.${a}`, text: `Standardstufe · ${AKTION_TEXT[a]} (global höchstens 1; 2/3 je Element)`, art: "stufe01" })),
  ...PALIER_NAMEN.map((p) => ({ key: `paliers.${p}`, text: `Eskalation · ${PALIER_TEXT[p]} nach Werktagen (1–60)`, art: "zahl", min: 1, max: 60 })),
]);
/** La valeur actuelle d'un champ global (clé pointée). */
export function globalWert(werte, key) {
  const [a, b] = key.split(".");
  return b ? (werte[a] || {})[b] : werte[a];
}
/** Pose un champ global dans le brouillon (les objets imbriqués : la clé seule).
 *  M9 (02.12) netz-echt-anwenden R2 : `nurSchluessel` (stufen_standard sous la décision du 02.12) — le brouillon ne garde
 *  QUE les clés changées (une clé remise à sa valeur actuelle en sort) : le serveur fusionne clé par clé (20261202000510)
 *  et refuserait (22023) l'objet entier, dont les 3 de la décision (hier : l'objet entier, recopié des valeurs actuelles). */
export function globalSetzen(entwurf, werte, key, wert, { nurSchluessel = false } = {}) {
  const [a, b] = key.split(".");
  const w = { ...entwurf.werte };
  if (b && nurSchluessel) {   // M9 (02.12) netz-echt-anwenden R2 (hier : la branche suivante seule)
    const o = { ...(istObj(w[a]) ? w[a] : {}) };
    if ((werte[a] || {})[b] === wert) delete o[b]; else o[b] = wert;
    if (Object.keys(o).length) w[a] = o; else delete w[a];
  } else if (b) w[a] = { ...(istObj(w[a]) ? w[a] : werte[a] || {}), [b]: wert };
  else w[a] = wert;
  return { ...entwurf, werte: w };
}

/** M9 (02.12) netz-echt-anwenden R2 : la décision du 02.12 est-elle en vigueur ? (verlauf.schalter.standard_frei, 20261202000500) */
export const standardFrei = (verlauf) => !!(verlauf && istObj(verlauf.schalter) && verlauf.schalter.standard_frei === true);
/** M9 (02.12) netz-echt-anwenden R2 : le libellé d'un champ global — sous la décision, la Standardstufe dit la vérité (F2 : le 3 ne vaut que pour les éléments classés « frei »). */
export function globalFeldText(f, frei) {
  if (!frei || f.art !== "stufe01") return f.text;
  const a = f.key.split(".")[1];
  return `Standardstufe · ${AKTION_TEXT[a] || a} (Entscheidung 02.12: Stufe 3 nur für als „frei“ eingestufte Elemente; hier nur senken)`;
}
/** M9 (02.12) netz-echt-anwenden R2 : les choix d'un menu de niveau — Standardstufe : 0 et 1, plus la valeur EN VIGUEUR si elle
 *  est plus haute (3 sous la décision : affichée, on ne peut que descendre). */
export function globalOptionen(f, ist, frei = false) {
  if (f.art !== "stufe01") return [0, 1, 2, 3];
  return frei && Number.isInteger(ist) && ist > 1 ? [0, 1, ist] : [0, 1];
}

/** M9 (01.12) netz-steuerung-4 (1) : un jeton de lecture du verlauf (uuid pseudonymisé, 20261201003300). */
export const PSEUDONYM = /pt_[0-9a-f]{12}/;

/** M9 (01.12) netz-steuerung-4 (9) : le régime de la GF pendant un arriéré (summe.glocken.gf du jumeau). */
function gfVon(s) {
  const g = s && s.glocken && istObj(s.glocken.gf) ? s.glocken.gf : {};
  return { tage: g.tage ?? 0, max_pro_tag: g.max_pro_tag ?? 0, tage_am_limit: g.tage_am_limit ?? 0, limit: g.limit ?? null };
}
const gfKurz = (s) => { const g = gfVon(s); return { tage: g.tage, max_pro_tag: g.max_pro_tag, tage_am_limit: g.tage_am_limit }; };

/** M9 (01.12) netz-steuerung-4 (9) : la phrase pour la propriétaire — la GF pendant un arriéré, ou null s'il n'y sonne rien. */
export function gfSatz(sim) {
  const n = gfVon(sim && sim.neu);
  if (!n.tage) return null;
  return `GF: Glocken pro Tag während des Rückstands — bis zu ${n.max_pro_tag} pro Tag, an ${n.tage} ${n.tage === 1 ? "Tag" : "Tagen"}`
    + (n.tage_am_limit ? ` (${n.tage_am_limit} davon an der Obergrenze von ${n.limit} je Empfänger und Tag)` : "") + ".";
}

/** M9 (01.12) netz-steuerung-4 (3) : le réglage visé par « Zurücksetzen » sur la version `eintrag` (netz_steuerung_versionen),
 *  pour le jumeau et pour l'annonce au serveur : p_werte / p_stufen = l'instantané de la version, tel quel (le serveur le
 *  hache tel quel) ; neu = ce que le serveur posera (valeurs de la version, schutz_extra réunis ; ses niveaux ; une ligne
 *  née après ramenée au niveau sûr si elle est au-dessus). */
export function zurueckZiel(verlauf, eintrag) {
  const v = istObj(verlauf) ? verlauf : {};
  const e = istObj(eintrag) ? eintrag : {};
  const altWerte = werteVon(v.einstellungen && v.einstellungen.werte);
  const zielWerte = werteVon(istObj(e.werte) ? e.werte : {});
  const extra = [...new Set([...(Array.isArray(zielWerte.schutz_extra) ? zielWerte.schutz_extra : []), ...(Array.isArray(altWerte.schutz_extra) ? altWerte.schutz_extra : [])])];
  const zielStufen = Array.isArray(e.stufen) ? e.stufen : [];
  const imZiel = new Set(zielStufen.map((z) => zKey(z.art, z.element, z.aktion)));
  const spaeter = (Array.isArray(v.stufen) ? v.stufen : []).filter((z) => !imZiel.has(zKey(z.art, z.element, z.aktion)))
    .map((z) => ({ ...z, stufe: Math.min(z.stufe, z.schutz === "paie" ? 0 : 1) }));
  return { neu: { werte: { ...zielWerte, schutz_extra: extra }, stufen: [...zielStufen.map((z) => ({ ...z })), ...spaeter] },
    p_werte: istObj(e.werte) ? e.werte : {}, p_stufen: zielStufen };
}

// M9 (01.12) netz-simulationsbericht : le rapport « jours × rôles » du jumeau (simuliereEinstellung(…).bericht), en mots.
const WOCHENTAG = Object.freeze(["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"]);
const UUID_TEXT = /[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}/g;
const tagText = (tag) => { const [y, m, d] = String(tag).split("-").map(Number); return `${WOCHENTAG[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.`; };
const modusSatz = (k) => (k && k.modus === "test" ? "Testmodus: gezählt wird, was läuten würde (Stufe 2 und 3)" : "gezählt werden Glocken, die geläutet hätten");

/** M9 (01.12) netz-simulationsbericht : la table de l'écran — colonnes = rôles (jamais une personne), lignes = jours de la
 *  fenêtre ; chaque case { alt, neu } ; null sans rapport. `funktionen` : [{ id, name }] pour un libellé lisible. */
export function berichtTabelle(sim, funktionen = []) {
  const b = sim && istObj(sim.bericht) ? sim.bericht : null;
  if (!b || !Array.isArray(b.empfaenger) || !Array.isArray(b.glockenProTag)) return null;
  const namen = new Map((Array.isArray(funktionen) ? funktionen : []).filter((f) => f && f.id).map((f) => [f.id, txt(f.name)]));
  const fName = (f) => namen.get(f) || (f == null ? "?" : String(f).replace(UUID_TEXT, "?"));
  const rolleText = (e) => (e.art === "gf" ? "Geschäftsführung" : e.art === "leitung" ? "Leitung"
    : `${e.art === "vertretung" ? "Vertretung" : "Träger"} · ${fName(e.funktion)}`);
  const spalten = b.empfaenger.map((e) => ({ rolle: e.rolle, text: rolleText(e), alt: e.alt, neu: e.neu, diff: e.diff }));
  const zeilen = b.glockenProTag.map((t) => ({ tag: t.tag, text: tagText(t.tag), werktag: t.werktag !== false,
    zellen: spalten.map((s) => ({ alt: (t.alt || {})[s.rolle] || 0, neu: (t.neu || {})[s.rolle] || 0 })), summe: t.summe }));
  const satz = `Glocken je Tag und Empfänger-Rolle (keine Personen; die Geschäftsführung zählt als eine Glocke). Neu: ${modusSatz(b.neu)}`
    + (b.alt && b.neu && b.alt.modus !== b.neu.modus ? `; bisher: ${modusSatz(b.alt)}` : "") + ".";
  return { von: b.von, bis: b.bis, spalten, zeilen, gesamt: b.gesamt, satz };
}

// M9 (01.12) netz-simulationsbericht (echt) : les trois vues du rapport — Testmodus (würde läuten), Echtbetrieb (simuliert) sous
// l'hypothèse « keiner angenommen », puis « jeder angenommen » — chacune la table jours × rôles de berichtTabelle.
export const BERICHT_ECHT_TEXT = Object.freeze({
  simulation: "Simulation: nichts wird gesendet, nichts gespeichert. So hätte der Echtbetrieb in diesen vier Wochen geläutet — mit denselben Grenzen wie der Server (je Lauf, je Empfänger und Tag, Weitergaben eingeschlossen).",
  keine: "Annahme: kein Vorschlag wird angenommen. Vorschläge (Stufe 1) bleiben offen und läuten nicht; die Erinnerung steigt dort nicht weiter.",
  alle: "Annahme: jeder Vorschlag wird angenommen, kurz nach dem Lauf. Ein „Ja“ läutet sofort (ohne Lauf-Grenze, wie am Server) und zählt für die Grenze je Empfänger und Tag.",
  offen: "Am Ende unbeantwortete Vorschläge",
  // M9 (01.12) netz-simulationsbericht-2 (1) : les limites, À L'ÉCRAN et à l'impression, en allemand simple (hier : seulement dans la demande bus)
  grenzen_titel: "Grenzen dieser Simulation",
  grenzen: Object.freeze([
    "„Wenn jeder Vorschlag angenommen wird“ ist eine obere Grenze: angenommen wird ein „Ja“ eine Minute nach jedem Lauf. In Wirklichkeit läutet es eher weniger.",
    "Gesten, die noch warten, werden nicht im Voraus angenommen.",
    "Angenommen wird: der Stufen-Schalter ist an.",
    "Nicht nachgespielt: wieder geöffnete Schritte, Stufen ohne Tür, neue Bedingungen für das Ende eines Schritts.",
    "Kommen mehrere „Ja“ gleichzeitig, kann die Reihenfolge am Server anders sein.",
  ]),
  takt: "Angenommen wird: der Server läuft genau alle 15 Minuten. Läuft er unregelmäßig, kann jede Ansicht um eine Glocke zu hoch liegen.",
  fehler: "Der Echtbetrieb konnte nicht simuliert werden. Gezeigt wird nur der Testmodus — bitte nicht auf dieser Grundlage über den Echtbetrieb entscheiden.",
});

/** M9 (01.12) netz-simulationsbericht (echt) : [{ id, titel, satz?, offen?, tabelle }] — la vue « test » (le rapport de la
 *  simulation, `sim.bericht`), puis, si `echt` (simuliereEchtbetrieb) est là, « keine » et « alle ». Jamais une personne. */
export function berichtAnsichten(sim, echt, funktionen = []) {
  const erste = berichtTabelle(sim, funktionen);
  if (!erste) return [];
  const test = sim.bericht && sim.bericht.neu && sim.bericht.neu.modus === "test";
  const liste = [{ id: "test", titel: test ? "Testmodus (würde läuten)" : "Wie eingestellt", tabelle: erste }];
  for (const [id, titel] of [["keine", "Echtbetrieb (simuliert) — wenn keiner angenommen wird"], ["alle", "Echtbetrieb (simuliert) — wenn jeder Vorschlag angenommen wird"]]) {
    const b = istObj(echt) && istObj(echt[id]) ? echt[id] : null;
    const tabelle = b ? berichtTabelle({ bericht: b }, funktionen) : null;
    if (tabelle) liste.push({ id, titel, satz: BERICHT_ECHT_TEXT[id], offen: id === "keine" && istObj(b.offen_vorschlaege) ? b.offen_vorschlaege : null, tabelle });
  }
  return liste;
}
