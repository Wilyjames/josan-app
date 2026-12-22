// ============================================================
//  PLANSPIEL 1215 · SCÈNE DU BANC NAVIGATEUR (planspiel-1215-browser.test.js). « Mein Zwilling » d'hier remplacé par un
//  bloc témoin (l'écran réel lit le serveur) ; la porte, la ville et la feuille de l'app sont les vraies.
//  ?an=1 : clé AN ; ?pult=1 : clé du pupitre AN ; ?live=1 : clé du pouls AN ; ?bau=1 : clé des Baustellen AN (semaines, projets, carnet inventés) ; ?design=1 : clé du design premium AN ; ?innen=1 : clés des intérieurs AN ; ?montage=1 : Zentrale, Quartiere et tampon des sources AN ; ?zeit=1 : le Zeitregler de la ville AN (avec la clé q6 du Leitstand) ; ?ablauf=1 (avec ?innen=1) : l'intérieur d'un Ablauf AN ; ?p=<profil> : le profil de la connexion ; ?dark=1 : sombre. DONNÉES INVENTÉES (l'Übungswelt de la ville).
//  ?seit=1 : le journal « Seit deinem letzten Blick » AN (FIL 1218 · E3, Verlauf inventé) ; ?seit=leer : aucune entrée ; ?seit=aus : journal éteint.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo, sSet } from "../../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { mitPlanspiel } from "../../PlanspielTor.jsx";
import { INNEN_SCHALTER } from "../../innen.js";
// I157e (A61) : la porte kern/appTor.js remplie comme dans l'app — « import * as » des trois modules qui s'y déposent, puis
// dépôt explicite (alerte I149) ; le banc lit window.__porteA61() (faul, hatRecht, meineProfile : des fonctions).
import { createElement as __torH } from "react";
import * as __faulModul from "../../../../../components/FaulerBildschirm.jsx";
import * as __rechteModul from "../../../../../lib/rechte.js";
import * as __sichtModul from "../../../../../lib/fixProfileSicht1216.js";
import { appTorSetzen as __torSetzen, appTorTeil as __torTeil } from "../../../../v2/kern/appTor.js";
__torSetzen({ faul: __faulModul.faul, h: __torH, hatRecht: __rechteModul.hatRecht, meineProfile: __sichtModul.meineProfile });
window.__porteA61 = () => ["faul", "hatRecht", "meineProfile"].map((k) => typeof __torTeil(k));

const q = new URLSearchParams(location.search);
// ?innen=1 (INTÉRIEURS 1218) : la clé du moteur (planspiel:innen_ansicht_1218) et les 18 clés de domaine AN ; le carnet des
// Stammdaten porte alors aussi trois Mitarbeiter (inventés) ; ?innenAus=<domaine> laisse ce domaine AUS
// ?ablauf=1 (ABLÄUFE 1218) : la clé de l'intérieur d'un Ablauf (planspiel:ablauf_innen_1218) aussi ; absente, la scène d'hier
const INNEN_KARTE = Object.fromEntries(["planspiel:innen_ansicht_1218", ...Object.values(INNEN_SCHALTER).filter((k) => k !== `planspiel:innen_${q.get("innenAus")}_1218` && (k !== INNEN_SCHALTER.ablauf || q.get("ablauf") === "1"))].map((k) => [k, "an"]));
// ?montage=1 (MONTAGES 1218) : la Zentrale (E6), les Quartiere (E5, avec concept:v2_echte_daten_1217) et le tampon des sources
const MONTAGE_KARTE = Object.fromEntries(["planspiel:quartier_autopilot_1218", "planspiel:quartiere_echt_1218", "concept:v2_echte_daten_1217", "concept:v2_quellen_1218"].map((k) => [k, "an"]));
// ?zeit=1 (ZEIT 1218) : le Zeitregler du Leitstand pour la ville (planspiel:zeit_1218) et les semaines du curseur (zwilling:q6_konzept_1213)
const ZEIT_KARTE = { "planspiel:zeit_1218": "an", "zwilling:q6_konzept_1213": "an" };
// ?seit=1 (FIL 1218 · E3) : la clé du journal « Seit deinem letzten Blick » (planspiel:seit_blick_1218)
// ?tempo=1 (TEMPO 1222) : planspiel:tempo_1222 AN, avec dix-huit semaines inventées de l'historique (zwilling_kette_woche)
const TEMPO = q.get("tempo") === "1", TEMPO_KARTE = { "planspiel:tempo_1222": "an", ...(q.get("plan") === "1" ? { "planspiel:plan_konzept_1222": "an" } : {}) };   // &plan=1 : avec la ville du plan 1222
const SEIT = q.get("seit"), SEIT_KARTE = { "planspiel:seit_blick_1218": "an" };
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
// ?pult=1 (PUPITRE 1217) : clé planspiel:pupitre_1217 AN aussi — Steuerpult sous la ville, ville sans les anciens Abläufe (app.ohneAlt)
// ?live=1 (JUMEAU LIVE 1218 · E2) : clé planspiel:jumeau_live_1218 AN aussi — le pouls et son bandeau
// ?prod=1 (HOTFIX 19.12.) : les clés du Planspiel et du Leitstand AN dans la carte de prod (read_from relevé par COORD le 19.12. 00:50Z,
//   scripts/visuel-v2-1219/ist-prod-1219-0050.json de l'essai) : concept:planspiel_1215, planspiel:autopilot_netz_1217,
//   planspiel:soll_gesten_1217, zwilling:q6_konzept_1213
const PROD_KARTE = { "planspiel:autopilot_netz_1217": "an", "planspiel:soll_gesten_1217": "an", "zwilling:q6_konzept_1213": "an" };
const karte = q.get("an") === "1" ? { "concept:planspiel_1215": "an", ...(TEMPO ? TEMPO_KARTE : {}), ...(q.get("prod") === "1" ? PROD_KARTE : {}), ...(q.get("pult") === "1" ? { "planspiel:pupitre_1217": "an" } : {}), ...(q.get("live") === "1" ? { "planspiel:jumeau_live_1218": "an" } : {}), ...(q.get("bau") === "1" ? { "planspiel:baustellen_1218": "an" } : {}), ...(q.get("design") === "1" ? { "planspiel:design_premium_1218": "an" } : {}), ...(q.get("innen") === "1" ? INNEN_KARTE : {}), ...(q.get("montage") === "1" ? MONTAGE_KARTE : {}), ...(q.get("zeit") === "1" ? ZEIT_KARTE : {}), ...(SEIT ? SEIT_KARTE : {}) } : {};
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const Gestern = () => <section className="tb-modul tb-mz" data-anker="mein-zwilling"><h2>Mein digitaler Zwilling</h2><p className="tb-hinweis">Was heute über deine Funktionen bei dir liegt.</p></section>;
// les pas « lus » : inventés (?schritte=0 : aucun ; ?schritte=fehler : lecture en échec)
const SCHRITTE = [{ name: "Wochenplan-Bestätigung", nr: 2, anzahl: 5, titel: "Wochenplan senden", frist: "2026-12-16" }, { name: "Krankmeldung oder Absage", nr: 1, anzahl: 4, titel: "Ersatz vorschlagen", frist: "2026-12-15" }];
// les lectures existantes : inventées (Gesamt-Soll 88 %, Selbstständigkeit Stufe 2, les droits du serveur selon le profil)
const PROFIL = q.get("p") || "einsatzleiter", LEITUNG = PROFIL === "chefin" || PROFIL === "master";
// ?bau=1 (BAUSTELLEN 1218) : quatre semaines du plan autour d'aujourd'hui (Baustellen et personnes inventées), un projet pour la
// Leitung, le carnet des Stammdaten (deux noms ; les adresses ne doivent jamais apparaître dans la ville)
const BAU = q.get("bau") === "1";
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const montag = (k) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + k * 7); return iso(d); };
const tagLeer = (sid, uhrzeit) => ({ uhrzeit, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid });
const block = (kw, nr, titel, tage, personen) => ({ titles: Array.from({ length: 7 }, (_, i) => (tage.includes(i) ? titel : "")), days: Array.from({ length: 7 }, (_, i) => tagLeer(`${kw}-${nr}-${i}`, tage.includes(i) ? "07:00-15:30" : "")),
  pers: personen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, t) => (tage.includes(t) ? { gemeldet: n, funktion: "150" } : { funktion: "", gemeldet: "", abgerechnet: "" })) })) });   // comme App.jsx : un tableau de 7 jours
const PERS = ["Person A (erfunden)", "Person B (erfunden)", "Person C (erfunden)"];
const woche = (k) => { const kw = `W${k + 3}`, b = [];
  b.push(block(kw, 0, "Nordring 12 (erfunden)", [0, 1, 2], PERS.slice(0, 2)));
  if (k === 0) { b.push(block(kw, 1, "Westhafen (erfunden)", [3], PERS.slice(2))); for (let n = 1; n <= 18; n += 1) b.push(block(kw, n + 1, `Baustelle ${String(n).padStart(2, "0")} (erfunden)`, [n % 5], [PERS[n % 3]])); }
  if (k === -2 || k === 1) b.push(block(kw, 30, "Ostbrücke (erfunden)", [1, 2], PERS.slice(1)));
  // SCÈNE SANS woche.js (19.12, browser/_szeneWoche.js) : la semaine porte aussi ses Schichten DÉJÀ DÉBALLÉES (`__einsaetze`), que
  // le module de banc rend à la place de woche.js sous le surveillant de paie. Mêmes données inventées : un jour × une personne d'un
  // bloc = une Schicht 07:00–15:30 (480 min nettes, valeur de la scène), planifiée et bestätigt. Le vrai woche.js ignore ce champ.
  const tag = `${kw}-erfunden`, __einsaetze = b.flatMap((bl, bi) => bl.titles.flatMap((titel, t) => (titel ? bl.pers.flatMap((p, pi) => {
    const d = p.perDay[t]; return d && d.gemeldet ? [{ id: `${kw}-${bi}-${t}-${pi}`, weekTag: tag, block: bi, tag: t, name: d.gemeldet, baustelle: titel,
      funktion: d.funktion, net: 480, uhrzeit: bl.days[t].uhrzeit, durchgefuehrt: false, unbestaetigt: false, __geplant: true }] : []; }) : [])));
  return { tag, monday: montag(k), blocks: b, __einsaetze }; };
const LEITSTAND = BAU ? { weeks: [-2, -1, 0, 1].map(woche), projekte: LEITUNG ? [{ id: "p1", titel: "Projekt Nord (erfunden)", baustellen: ["Nordring 12 (erfunden)", "Südtor (erfunden)"] }] : [], lvMeldungen: LEITUNG ? [] : null } : null;
if (BAU) sSet("app:stammdaten", { baustellenAdr: { "Nordring 12 (erfunden)": "Musterweg 1, 12345 Musterstadt (erfunden)", "Altstadt (erfunden)": "Beispielplatz 2 (erfunden)" }, lohnsaetze: { 150: 99.99 },
  ...(q.get("innen") === "1" ? { mitarbeiter: PERS.map((name, i) => ({ id: `m${i + 1}`, name, stundenlohn: 99.99, adresse: "Geheimweg 9 (erfunden)" })) } : {}) });
// ?fakezahlen=1 (HOTFIX 19.12.) : la carte lue par le Planspiel (quellen.karte, comme quellenLesen en prod) porte
// fix:planspiel_keine_fakezahlen_1219 AN ; ?fakezahlen=0 : la même carte, clé absente (AUS)
const FAKE = q.get("fakezahlen"), FAKE_KARTE = FAKE ? { karte: { ...karte, ...(FAKE === "1" ? { "fix:planspiel_keine_fakezahlen_1219": "an" } : {}) } } : {};
// (fenêtre de chargement, 07:27Z) la clé est AUSSI dans la carte globale, comme en prod où quellen.karte EST cette carte
// (quellenLesen : karte = readFromKarte) : l'hôte la lit avant les lectures. ?langsam=<ms> : les lectures arrivent <ms> plus tard
// (une lecture Supabase lente) — la ville est déjà peinte et cliquable pendant ce temps.
if (FAKE === "1") karte["fix:planspiel_keine_fakezahlen_1219"] = "an";
// ?boden=1 (BODEN 1219) : clé fix:planspiel_boden_1219 AN, dans la carte globale ET dans la carte lue (laden().karte, que
// p1b-app.js PL.bodenFix lit dans PL_APP._q.karte, comme en prod) ; sans ?boden : la scène d'hier, inchangée.
const BODEN_KARTE = q.get("boden") === "1" ? { karte: { ...karte, ...(FAKE_KARTE.karte || {}), "fix:planspiel_boden_1219": "an" } } : {};
if (q.get("boden") === "1") karte["fix:planspiel_boden_1219"] = "an";
const LANGSAM = Math.max(0, Number(q.get("langsam")) || 0);   // ?kaputt=1 : la lecture échoue (appDatenLaden : quellen = null)
const TEMPO_ZEILEN = Array.from({ length: 18 }, (_, i) => i - 18).flatMap((k) => { const b = 400 + ((k * 37) % 90), a = [1, 0.97, 0.95, 0.93, 0.8 + (((k + 40) * 7) % 13) / 100]; return a.map((x, i) => ({ montag: montag(k), glied: i + 1, stunden: Math.round(b * x * 10) / 10 })); });
const laden = async () => (LANGSAM ? await new Promise((ok) => setTimeout(ok, LANGSAM)) : null, q.get("kaputt") === "1" ? (() => { throw new Error("Lesen gescheitert (Szene)"); })() : null, {
  ...FAKE_KARTE,
  ...BODEN_KARTE,
  ...(BAU ? { leitstand: TEMPO ? { ...LEITSTAND, historie: { zeilen: TEMPO_ZEILEN }, soll: { soll: [{ ziel: "gesamt", wert: 0.88, einheit: "anteil" }], darf_regeln: LEITUNG } } : LEITSTAND } : {}),
  soll: { soll: [{ ziel: "gesamt", wert: 0.88, einheit: "anteil" }], darf_regeln: LEITUNG },
  regler: { fristen: [], matrix: [], darf_regeln: LEITUNG },
  selbst: { global: 2, bereiche: [], darf: PROFIL === "chefin" },
  meinZwilling: q.get("schritte") === "fehler" ? null : { schritte: q.get("schritte") === "0" ? [] : SCHRITTE },
});
// ?seit=… : le Verlauf de la scène (inventé ; dans l'app : tabelleLesen({ von, max: 200 }), porte verlauf_seite) — huit entrées de
// la dernière heure sur des bâtiments de la ville, dont une de la paie (jamais montrée) ; « leer » : aucune ; « aus » : journal
// éteint (« Verlauf nicht gelesen »). Aucun stockage (chaque ouverture est une première fois). `von` demandé : window.__SEIT_VON.
const vor = (min) => new Date(Date.now() - min * 60000).toISOString();
const VERLAUF = [
  { id: "v1", ts: vor(5), domaene: "plan", aktion: "bestaetigt", akteur: "Person A (erfunden)", rolle: "einsatzleiter", ref: { baustelle: "Nordring 12 (erfunden)" } },
  { id: "v2", ts: vor(12), domaene: "fuhrpark", aktion: "uebergeben", akteur: "Person B (erfunden)", rolle: "fuhrpark", ref: { kennzeichen: "XX-0 7 (erfunden)" } },
  { id: "v3", ts: vor(20), domaene: "unterkunft", aktion: "gebucht", rolle: "dispo", ref: { unterkunft: "Haus am See (erfunden)" } },
  { id: "v4", ts: vor(31), domaene: "material", aktion: "ausgegeben", rolle: "lager", ref: { artikel: "Kabel (erfunden)" } },
  { id: "v5", ts: vor(38), domaene: "verwaltung", aktion: "geaendert", rolle: "verwaltung" },
  { id: "v6", ts: vor(42), domaene: "zwilling", aktion: "stufe_geaendert", rolle: "chefin" },
  { id: "v7", ts: vor(50), domaene: "chat", aktion: "nachricht", rolle: "dispo" },
  { id: "v8", ts: vor(55), domaene: "lohnfreigabe", aktion: "freigegeben", rolle: "lohn" },
];
if (SEIT) laden.filPorten = { lesbar: async () => SEIT !== "aus", lesen: async ({ von }) => { window.__SEIT_VON = von; return { eintraege: SEIT === "leer" ? [] : VERLAUF, abgeschnitten: false }; },
  speicher: () => null, jetzt: () => new Date().toISOString(), sichtbar: () => true };
// ?tempo=1 : le journal d'UNE semaine demandée (von inclus), inventé — cinq jours, neuf gestes par jour, une correction tardive le mercredi,
// une ligne de la paie (jamais montrée). Rien d'autre n'est lu.
if (TEMPO) laden.verlaufPorten = { lesbar: async () => true, lesen: async ({ von, bis }) => {
  const t0 = Date.parse(von), E = [["05:40", "plan", "bestaetigt"], ["06:10", "fuhrpark", "uebergeben"], ["07:30", "material", "ausgegeben"], ["09:10", "plan", "bestaetigt"], ["11:20", "unterkunft", "gebucht"], ["13:05", "verwaltung", "geaendert"], ["14:15", "lohnfreigabe", "freigegeben"], ["15:40", "material", "ausgegeben"], ["17:30", "plan", "bestaetigt"]];
  const L = [0, 1, 2, 3, 4].flatMap((d) => E.map(([z, domaene, aktion], i) => ({ id: `w${d}-${i}`, ts: new Date(t0 + d * 86400000 + (Number(z.slice(0, 2)) * 60 + Number(z.slice(3))) * 60000).toISOString(), domaene, aktion, rolle: "dispo" })));
  L.push({ id: "k1", ts: new Date(t0 + 2 * 86400000 + 10 * 3600000).toISOString(), domaene: "plan", aktion: "geaendert", rolle: "dispo", ref: { korrigiert: "w0-0" }, vorher: "offen", nachher: "bestaetigt" });
  window.__VERLAUF_VON = von; return { eintraege: L.filter((e) => e.ts <= bis), abgeschnitten: false }; } };
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: PROFIL }), laden });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" data-szene="bereit" style={{ padding: 24 }}><Tor /></main></div>);
