// Planspiel 1215 · maquette — CONTRÔLE DU VRAI MOTEUR EMPAQUETÉ (aucun calcul ici : on appelle, on compare, on imprime).
// Charge le fichier GÉNÉRÉ docs/planspiel-1215/stadt/motor-echt.gen.js comme le navigateur le ferait (script classique, un faux
// « window » et RIEN d'autre : ni réseau, ni document, ni stockage), puis vérifie :
//   a) la Kette du monde d'exercice de zahlen.mjs = docs/planspiel-1215/daten.json (Lücke 69, Engpass 3, mêmes maillons) ;
//   b) le Netz lu hors ligne (nombre d'Abläufe) et, pour les 8 démarreurs de listen.json, l'Ablauf que le câblage propose ;
//   c) un Soll changé au maillon 3 (0,97 → 0,90) change les objectifs, par les vraies fonctions (avant / après) ;
//   d) l'aperçu de la Selbstständigkeit : ce qui est possible hors ligne, et pourquoi le reste ne l'est pas ;
//   e) ausfallWirkung pour la fonction « verwaltung » ;
//   f) Fristen, Vertretung, boucle de réglage, lecteur de l'autopilote ;
//   g) contre-épreuve : les mêmes appels sur les modules de l'app chargés directement dans node donnent le même résultat.
// Usage : TZ=UTC node scripts/planspiel-1215/motor-pruefen.mjs   puis   TZ=Europe/Berlin node scripts/planspiel-1215/motor-pruefen.mjs
// Les deux doivent finir par la même ligne « Empreinte ». Code de sortie ≠ 0 au moindre écart.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const DATEI = "docs/planspiel-1215/stadt/motor-echt.gen.js";
const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
const json = (f) => JSON.parse(lies(f));

const zeilen = []; let fehler = 0;
const zeige = (...t) => { const z = t.join(" "); zeilen.push(z); console.log(z); };
const pruef = (was, ok, detail = "") => { if (!ok) fehler += 1; zeige(`  ${ok ? "ok    " : "ÉCART "} ${was}${detail ? " — " + detail : ""}`); return ok; };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const kurz = (x, n = 300) => { const s = JSON.stringify(x); return s === undefined ? "undefined" : s.length > n ? s.slice(0, n) + " …" : s; };
const std = (x) => (x == null ? "nicht gemessen" : `${String(x).replace(".", ",")} Std.`);

// ---- charger le paquet comme la page
console.log(`Zone horaire : ${process.env.TZ || "(celle de la machine)"} · ${DATEI}`);
const code = lies(DATEI);
const kopf = code.split("\n")[0];
const window = {};
vm.runInContext(code, vm.createContext({ window }), { filename: DATEI });
const ZS = window.ZS_ECHT;
zeige("0) LE PAQUET");
pruef("première ligne : généré, par quel script, depuis quels fichiers, « ne pas éditer à la main »",
  /^\/\/ GÉNÉRÉ par scripts\/planspiel-1215\/motor-bauen\.mjs/.test(kopf) && kopf.includes("ne pas éditer à la main") && kopf.includes("src/modules/zwillingRegler/stundenKette.js"));
pruef("window.ZS_ECHT est posé, avec un faux window pour tout environnement", !!ZS && typeof ZS === "object");
pruef("taille sous 600 Ko", Buffer.byteLength(code, "utf8") < 600 * 1024);
pruef("script classique : ni import, ni export, ni import.meta, ni process.env", !/^\s*(import|export)\s/m.test(code) && !/import\.meta|process\.env/.test(code.replace(/\/\/[^\n]*/g, "")));
console.log(`  taille ${Buffer.byteLength(code, "utf8")} octets · construit le ${ZS.version.stand} · calendrier des jours ouvrés dans le paquet : ${ZS.version.kalender ? "oui" : "non"}`);
zeige("  API : " + Object.keys(ZS).map((k) => `${k}{${Object.keys(ZS[k]).length}}`).join(" "));

const N = ZS.schalter.NAMEN;
const alleAus = () => { for (const k of Object.keys(ZS.schalter.alle())) ZS.schalter.setzen(k, false); };
pruef("au départ, toutes les clés sont AUS", gleich(ZS.schalter.alle(), {}) && ZS.schalter.an(N.q1) === false);
zeige("  exemple schalter.setzen(\"" + N.q1 + "\", true) : " + kurz(ZS.schalter.setzen(N.q1, true)) + " · schalter.an(…) : " + ZS.schalter.an(N.q1) + " · puis setzen(…, false) : " + kurz(ZS.schalter.setzen(N.q1, false)) + " · schalter.an(…) : " + ZS.schalter.an(N.q1));
zeige("  schalter.NAMEN : " + kurz(N, 700));

// ---- le monde d'exercice : EXACTEMENT celui de scripts/planspiel-1215/zahlen.mjs (erfunden)
const STAND = "2026-12-14T05:30:00+01:00";
const g = (q, h) => ({ stunden: h, quelle: q, stand: STAND });
const Q = { 1: "Projekte · LV-Soll", 2: "Wochenplan", 3: "Bestätigung", 4: "Durchführung", 5: "Leistungsnachweise" };
const welt = (h) => ({ glieder: Object.fromEntries(h.map((x, i) => [i + 1, x == null ? {} : g(Q[i + 1], x)])) });
const WELT = {
  "Baustelle A (erfunden)": welt([127.5, 127.5, 76.5, null, null, null, null]),
  "Baustelle B (erfunden)": welt([72, 72, 72, null, null, null, null]),
  "Baustelle C (erfunden)": welt([81, 81, 63, null, null, null, null]),
};
const MONTAG = "2026-12-14";
const daten = json("docs/planspiel-1215/daten.json");
const listen = json("docs/planspiel-1215/listen.json");

// =====================================================================================================================
zeige("a) LA KETTE DU MONDE D'EXERCICE — ZS_ECHT.kette.summe(welt)");
const kette = ZS.kette.summe(WELT);
zeige(`  Lücke ${kette.luecke} · Engpass ${kette.engpass} · ${kette.glieder.map((x) => `${x.nr}:${x.stunden}/${x.verlust}`).join(" ")}`);
pruef("Lücke = 69", kette.luecke === 69);
pruef("Engpass = 3", kette.engpass === 3);
pruef("les 7 maillons = daten.json (kette.glieder), champ par champ", gleich(kette.glieder, daten.kette.glieder));
pruef("les 3 projets = daten.json (kette.projekte)", gleich(kette.projekte.map((p) => ({ projekt: p.projekt, luecke: p.luecke, engpass: p.engpass, basis: p.basis, ende: p.ende,
  glieder: p.glieder.map((x) => ({ nr: x.nr, stunden: x.stunden, wirksam: x.wirksam, verlust: x.verlust, gemessen: x.gemessen })) })), daten.kette.projekte));
pruef("GLIEDER = daten.json (glieder)", gleich(ZS.kette.GLIEDER, daten.glieder));
pruef("le poids des profils sans Soll = daten.json (gewichte.werte)", gleich(ZS.kette.profilGewichte(kette, {}, []), daten.gewichte.werte));
zeige("  exemple kette.summe → glieder[2] : " + kurz(kette.glieder[2], 420));
zeige("  exemple kette.rechnen(un projet) : " + kurz((({ glieder, ...rest }) => rest)(ZS.kette.rechnen(WELT["Baustelle A (erfunden)"]))));
zeige("  exemple kette.sollJeGlied(280.5, 0.97) : " + kurz(ZS.kette.sollJeGlied(280.5, 0.97)) + " · kette.messbareGlieder(kette) : " + kurz(ZS.kette.messbareGlieder(kette)));
zeige("  exemple kette.frische : " + kurz(ZS.kette.frische(STAND, "2026-12-14T09:30:00+01:00")) + " → « " + ZS.kette.frischeText(ZS.kette.frische(STAND, "2026-12-14T09:30:00+01:00")) + " »");

// =====================================================================================================================
zeige("b) LE NETZ HORS LIGNE ET LES 8 DÉMARREURS");
alleAus();
const n2811 = ZS.netz.bauen({ stichtag: MONTAG });
const q2811 = ZS.netz.katalogQuelle();
ZS.schalter.setzen(N.katalog1204, true);
const n1204 = ZS.netz.bauen({ stichtag: MONTAG });
zeige(`  Abläufe : ${n2811.ablaeufe.length} (clé ${N.katalog1204} AUS, instantané ${q2811}) · ${n1204.ablaeufe.length} (clé AN, instantané ${ZS.netz.katalogQuelle()})`);
zeige(`  Funktionen ${n1204.funktionen.length} · règles de signal routées ${n1204.signalRegeln.length} (registre : ${ZS.netz.signalRegister().length}) · chaînes ${n1204.ketten.length} · liens ${n1204.verknuepfungen.length} · non lu : ${n1204.nichtGelesen.join(", ") || "—"}`);
pruef("clé AUS : 48 Abläufe (instantané du 28.11)", n2811.ablaeufe.length === 48 && q2811 === "2811");
pruef("clé AN : 53 Abläufe = listen.json (mêmes ids, mêmes étapes, mêmes Fristen)", n1204.ablaeufe.length === listen.zaehler.ablaeufe.ist && n1204.ablaeufe.length === 53
  && gleich([...n1204.ablaeufe].sort((a, b) => a.id.localeCompare(b.id)).map((a) => ({ id: a.id, schritte: a.schritte.map((s) => ({ nr: s.nr, f: s.funktion_id, frist: s.frist_werktage })) })),
    [...listen.ablaeufe].sort((a, b) => a.id.localeCompare(b.id)).map((a) => ({ id: a.id, schritte: a.schritte }))));
pruef("17 Funktionen = listen.json", gleich(n1204.funktionen.map((f) => f.id).sort(), listen.funktionen.map((f) => f.id).sort()) && n1204.funktionen.length === 17);
pruef("46 signaux = listen.json", gleich(ZS.netz.signalRegister().map((s) => s.typ), listen.signale.map((s) => s.typ)) && ZS.netz.signalRegister().length === 46);
pruef("8 démarreurs = listen.json", gleich(ZS.netz.starter(), listen.starter) && ZS.netz.starter().length === 8);
const fakt = (s) => ({ quelle: s.quelle.slice(0, s.quelle.indexOf(":")), typ: s.quelle.slice(s.quelle.indexOf(":") + 1), objekt: "uebung-1", ...(s.art ? { art: s.art } : {}) });
const tun = (s) => (s.wirkung === "startet" ? "starten" : "beenden");
for (const s of listen.starter) ZS.schalter.setzen(s.schalter, true);
const vAn = ZS.netz.verdrahten({ stichtag: MONTAG });
zeige(`  câblage (clés des démarreurs AN) : ${vAn.startet.length} liens · empreinte ${vAn.fingerabdruck} · non lu : ${vAn.nichtGelesen.join(", ") || "—"}`);
for (const s of listen.starter) {
  const r = ZS.netz.reaktion(vAn, fakt(s));
  const treffer = r.vorschlaege.filter((x) => x.draht === s.draht && x.ablauf === s.ablauf && x.tun === tun(s));
  pruef(`${s.draht} ${s.quelle}${s.art ? " (" + s.art + ")" : ""} → ${tun(s)} ${s.ablauf}`, treffer.length === 1 && r.vorschlaege.length === 1 && r.schreibt === false,
    `niveau ${treffer[0] ? treffer[0].stufe : "?"} (voulu ${treffer[0] ? treffer[0].gewollt : "?"}) · clé ${s.schalter}`);
}
alleAus(); ZS.schalter.setzen(N.katalog1204, true);
const vAus = ZS.netz.verdrahten({ stichtag: MONTAG });
zeige("  clés des démarreurs AUS (l'app d'hier) : " + listen.starter.map((s) => `${s.draht}→[${ZS.netz.reaktion(vAus, fakt(s)).vorschlaege.map((x) => x.draht).join(",")}]`).join(" "));
pruef("clés AUS : chaque démarreur trouve quand même son Ablauf (le lien existe) ; sans la sorte, une demande touche aussi S08 et S10",
  listen.starter.every((s) => ZS.netz.reaktion(vAus, fakt(s)).vorschlaege.some((x) => x.draht === s.draht && x.ablauf === s.ablauf)));
const s17 = vAus.startet.find((d) => d.id === "S17"); const s12 = vAus.startet.find((d) => d.id === "S12");
zeige("  réglage du niveau d'un lien — netz.stufeVon(lien, { S17: n }) : " + [0, 1, 2, 3].map((n) => `${n}→${kurz(ZS.netz.stufeVon(s17, { S17: n }))}`).join(" "));
zeige("  lien protégé « person » — netz.stufeVon(S12, { S12: 3 }) : " + kurz(ZS.netz.stufeVon(s12, { S12: 3 })) + " · SCHUTZ " + kurz(ZS.netz.SCHUTZ) + " · STUFE_FREIGEGEBEN " + ZS.netz.STUFE_FREIGEGEBEN);
const fS17 = { quelle: "kette", typ: "erneuerung_nachweis", objekt: "uebung-1" };
pruef("niveau 0 sur S17 : plus aucune proposition ; niveau 3 : proposition au niveau 1, « nicht_freigegeben »",
  ZS.netz.reaktion(vAus, fS17, { einstellungen: { S17: 0 } }).vorschlaege.length === 0
  && gleich(ZS.netz.reaktion(vAus, fS17, { einstellungen: { S17: 3 } }).vorschlaege.map((x) => [x.stufe, x.gewollt, x.gruende]), [[1, 3, ["nicht_freigegeben"]]]));
pruef("un Ablauf déjà ouvert pour le même objet n'est pas proposé une seconde fois (laufend)",
  ZS.netz.reaktion(vAus, fS17, { laufend: [{ ablauf: "nachweis_ablauf", anlass: "erneuerung_nachweis:uebung-1" }] }).vorschlaege.length === 0);
zeige("  exemple netz.reaktion : " + kurz(ZS.netz.reaktion(vAus, fS17), 420));
zeige("  netz.bauen() rend : " + Object.entries(n1204).map(([k, v]) => `${k}${Array.isArray(v) ? "[" + v.length + "]" : v === null ? " null" : ""}`).join(" · "));
zeige("  exemple netz.bauen().ablaeufe[0] : " + kurz(n1204.ablaeufe[0], 360));
zeige("  exemple netz.bauen().signalRegeln[0] : " + kurz(n1204.signalRegeln[0]) + " · .ketten[0] : " + kurz(n1204.ketten[0]) + " · .kanten[0] : " + kurz(n1204.kanten[0]));
zeige("  exemple netz.signalRegister()[0] : " + kurz(ZS.netz.signalRegister()[0]) + " · états : " + kurz(ZS.netz.signalRegister().reduce((a, x) => { a[x.stand] = (a[x.stand] || 0) + 1; return a; }, {})));
zeige("  exemple netz.starter()[5] : " + kurz(ZS.netz.starter()[5]));
zeige("  exemple netz.modelle()[0] : " + kurz(ZS.netz.modelle()[0], 260) + " · netz.funktionen()[0] : " + kurz(ZS.netz.funktionen()[0]));
zeige("  exemple netz.draehte() : " + ZS.netz.draehte().length + " liens · le lien S09 : " + kurz(ZS.netz.draehte().find((d) => d.id === "S09"), 360));
zeige("  exemple netz.verdrahten().startet[0] : " + kurz(vAus.startet[0], 360));
zeige("  exemple netz.katalogSchritte(\"vorschuss\")[0] : " + kurz(ZS.netz.katalogSchritte("vorschuss")[0], 420) + ` (${ZS.netz.katalogSchritte("vorschuss").length} étapes)`);
zeige("  exemple netz.katalogKette / ausfuehrendeKette(\"abwesenheit_ersatz\") : " + kurz(ZS.netz.katalogKette("abwesenheit_ersatz")) + " · " + kurz(ZS.netz.ausfuehrendeKette(n1204, "abwesenheit_ersatz")));
const befunde = ZS.netz.pruefen(n1204);
zeige("  netz.pruefen(netz) — constats par code : " + kurz(befunde.reduce((a, b) => { a[b.code] = (a[b.code] || 0) + 1; return a; }, {})) + " · exemple : " + kurz(befunde.find((b) => b.code === "nicht_gelesen")));
zeige("  netz.stand(netz, { dossiers: null }) : " + kurz(ZS.netz.stand(n1204, { dossiers: null, todos: null, heute: MONTAG })));
const sim = ZS.netz.simNetz({ ketteStart: true });
zeige(`  netz.simNetz({ ketteStart: true }) : ${sim.ablaeufe.length} Abläufe · ${sim.verknuepfungen.length} liens (aucun lien protégé « paie ») · exemple : ${kurz(sim.verknuepfungen[0])}`);
if (ZS.version.kalender) {
  const r = ZS.netz.simuliereSignal(sim, { signal: "draht:S17", am: MONTAG });
  zeige(`  netz.simuliereSignal(sim, { signal: "draht:S17", am: "${MONTAG}" }) : gueltig ${r.gueltig} · fin ${r.ende} · ${r.zeitlinie.length} étapes · charge ${kurz(r.last)}`);
  for (const z of r.zeitlinie) zeige(`    ${z.tag} → ${z.faellig} · ${z.ablauf}#${z.nr} · ${z.funktion_id} · ${z.stand}`);
  zeige("    exemple d'une ligne : " + kurz(r.zeitlinie[0]) + " · hypothèses : " + kurz(r.annahmen));
  pruef("la simulation datée démarre l'Ablauf « nachweis_ablauf » et ne pose une étape que sur un jour ouvré", r.gueltig === true && r.zeitlinie.length > 0 && r.zeitlinie[0].ablauf === "nachweis_ablauf" && r.zeitlinie.every((z) => ZS.netz.istWerktag(z.tag) && ZS.netz.istWerktag(z.faellig)));
  const aus = ZS.netz.simuliereSignal(sim, { signal: "draht:S17", am: MONTAG, ausfall: [r.zeitlinie[0].funktion_id] });
  pruef("avec la fonction de la 1re étape en « ausfall », l'étape bloque et l'Ablauf n'a plus de fin", aus.blockiert.length === 1 && aus.zeitlinie[0].stand === "blockiert" && aus.zeitlinie.length === 1, kurz(aus.blockiert[0]));
  pruef("un signal inconnu ne démarre rien ; sans date, la simulation refuse", ZS.netz.simuliereSignal(sim, { signal: "draht:GIBT_ES_NICHT", am: MONTAG }).zeitlinie.length === 0 && ZS.netz.simuliereSignal(sim, { signal: "draht:S17" }).gueltig === false);
  zeige(`  netz.werktagePlus("2026-12-23", 2) : ${ZS.netz.werktagePlus("2026-12-23", 2)} · netz.istWerktag("2026-12-25") : ${ZS.netz.istWerktag("2026-12-25")} · netz.istWerktag("2026-12-24") : ${ZS.netz.istWerktag("2026-12-24")}`);
  pruef("les jours fériés légaux ne sont pas ouvrés : 23.12. + 2 jours ouvrés = 28.12. (24.12. ouvré ; 25.12., 26.12. fériés ; 27.12. dimanche)", ZS.netz.werktagePlus("2026-12-23", 2) === "2026-12-28" && ZS.netz.istWerktag("2026-12-25") === false && ZS.netz.istWerktag("2027-01-01") === false);
} else {
  pruef("sans le calendrier, la simulation datée n'est PAS exposée (ni simuliereSignal, ni istWerktag, ni werktagePlus)",
    ZS.netz.simuliereSignal === undefined && ZS.netz.istWerktag === undefined && ZS.netz.werktagePlus === undefined);
}

// =====================================================================================================================
zeige("c) UN SOLL CHANGÉ AU MAILLON 3 : 0,97 → 0,90");
// La semaine mesurée entre dans l'historique comme l'app le fait : wochenZeile (ce qui s'écrit) → lignes { montag, glied, stunden } → anteileAusHistorie.
const wz = ZS.kette.wochenZeile(MONTAG, kette);
const historie = Object.entries(wz.glieder).filter(([, h]) => h != null).map(([glied, stunden]) => ({ montag: wz.montag, glied: Number(glied), stunden }));
const leitung090 = [{ ziel: "glied:3", einheit: "anteil", wert: 0.9, stand: STAND, art: "gesetzt" }];
const lage = (serverSoll) => {
  const anteile = ZS.kette.anteileAusHistorie(historie);
  const soll = ZS.kette.sollJeGliederVoll(serverSoll, anteile, { gemessen: new Set(ZS.kette.messbareGlieder(kette)) });
  const ziele = ZS.kette.gliederZiele(anteile, soll);
  return { anteile, soll, ziele, g3: ziele.glieder.find((x) => x.nr === 3), gewicht: ZS.kette.profilGewichte(kette, soll, []), eng: ZS.kette.engpassNachSoll(kette, soll),
    budget: ZS.kette.verlustBudget(soll, kette.glieder[0].wirksam), mit: ZS.kette.mitSollEngpass(kette, soll) };
};
const sollZeile = (l) => [2, 3, 4, 5, 6, 7].map((nr) => `${nr}:${l.soll[nr].wert}(${l.soll[nr].quelle}${l.soll[nr].gedeckelt ? ", gedeckelt " + l.soll[nr].gedeckelt : ""})`).join(" ");
const zeigeLage = (titel, l) => {
  zeige(`  ${titel}`);
  zeige(`    Soll je Glied : ${sollZeile(l)}`);
  zeige(`    Glied 3 : Ist ${l.g3.ist} · Soll ${l.g3.soll} (${l.g3.quelle}) · Abstand ${l.g3.gapPkt} Punkte · ${l.g3.stand}${l.g3.engpass ? " · Engpass" : ""} · unter Soll : ${l.ziele.unter} von ${l.ziele.gemessen} gemessenen`);
  zeige(`    Einsatzleitung : Soll ${std(l.gewicht.einsatzleiter.soll_h)} · Ist ${std(l.gewicht.einsatzleiter.ist_h)} · Verlust ${std(l.gewicht.einsatzleiter.verlust_h)}${l.gewicht.einsatzleiter.budget_h != null ? " · erlaubter Verlust " + std(l.gewicht.einsatzleiter.budget_h) : ""}`);
  zeige(`    Engpass nach Soll : Glied ${l.eng.engpass} · ${std(l.eng.luecke_h)} unter dem Soll · erlaubter Verlust je Glied : ${kurz(l.budget)}`);
};
alleAus();
zeige("  historique (une semaine) : " + kurz(historie) + " → anteile " + kurz(ZS.kette.anteileAusHistorie(historie)));
const vor = lage([]); const nach = lage(leitung090);
zeigeLage("AVANT — aucun Soll réglé : le Startwert du concept (0,97), clé " + N.q1 + " AUS", vor);
zeigeLage("APRÈS — la Leitung règle le maillon 3 à 0,90 ({ ziel: \"glied:3\", einheit: \"anteil\", wert: 0.9 })", nach);
pruef("avant : Soll 0,97 (source « start ») ; après : 0,90 (source « leitung »)", vor.soll[3].wert === 0.97 && vor.soll[3].quelle === "start" && nach.soll[3].wert === 0.9 && nach.soll[3].quelle === "leitung");
pruef("l'écart du maillon 3 change : −21,6 → −14,6 points", vor.g3.gapPkt === -21.6 && nach.g3.gapPkt === -14.6);
pruef("le Soll de l'Einsatzleitung en heures change : 272,1 → 252,5 Std.", vor.gewicht.einsatzleiter.soll_h === 272.1 && nach.gewicht.einsatzleiter.soll_h === 252.5);
pruef("le goulot selon le Soll change : 60,6 → 41 Std. sous le Soll", vor.eng.engpass === 3 && vor.eng.luecke_h === 60.6 && nach.eng.engpass === 3 && nach.eng.luecke_h === 41);
ZS.schalter.setzen(N.q1, true);
const vorQ1 = lage([]); const nachQ1 = lage(leitung090);
zeigeLage("AVANT, clé " + N.q1 + " AN", vorQ1);
zeigeLage("APRÈS, clé " + N.q1 + " AN — la chaîne est cumulative : les maillons suivants sont plafonnés par le maillon 3", nachQ1);
pruef("clé AN : après, les maillons 4 à 7 sont plafonnés à 0,90 (gedeckelt 3 …) ; clé AUS : ils gardaient leur Startwert",
  [4, 5, 6, 7].every((nr) => nachQ1.soll[nr].wert === 0.9 && nachQ1.soll[nr].gedeckelt != null) && nach.soll[4].wert === 0.97 && nach.soll[5].wert === 0.95);
pruef("clé AN : le profil reçoit son budget de perte en heures (budget_h), absent clé AUS", nachQ1.gewicht.einsatzleiter.budget_h != null && nach.gewicht.einsatzleiter.budget_h === undefined);
zeige("  exemple kette.wochenZeile(\"" + MONTAG + "\", kette) : " + kurz(wz) + " · kette.sollLuecken(kette, soll) : " + kurz(ZS.kette.sollLuecken(kette, vor.soll)));
zeige("  exemple kette.sollJeGliederVoll(…)[3] : " + kurz(nach.soll[3]) + " · kette.gliederZiele(…).glieder[1] : " + kurz(nach.g3, 420));
zeige("  exemple kette.profilGewichte(kette, soll, []) : " + kurz(nachQ1.gewicht, 360));
zeige("  exemple kette.mitSollEngpass(kette, soll) ajoute : " + kurz({ engpass: nach.mit.engpass, engpassLuecke: nach.mit.engpassLuecke, sollLuecke: nach.mit.sollLuecke }));
zeige("  exemple kette.gesamtZiel(anteile, [{ ziel: \"gesamt\", einheit: \"anteil\", wert: 0.95 }]) : " + kurz(ZS.kette.gesamtZiel(vor.anteile, [{ ziel: "gesamt", einheit: "anteil", wert: 0.95 }])));
zeige("  exemple kette.gesamtAbgeleitet(0.95, STARTWERTE) : " + kurz(ZS.kette.gesamtAbgeleitet(0.95, ZS.kette.STARTWERTE)));
const vier = { 2: [1, 1, 1, 1], 3: [0.7, 0.74, 0.75, 0.754], 4: [0.69, 0.7, 0.72, 0.75] };
zeige("  exemple kette.querWirkung({ 4 semaines erfunden }, 3) : " + kurz(ZS.kette.querWirkung(vier, 3)) + " · gliedTrend : " + kurz(ZS.kette.gliedTrend(vier[3])) + " · sollBewertung([…], 0.75) : " + kurz(ZS.kette.sollBewertung(vier[3], 0.75)));
zeige("  exemple kette.sollAbleiten({ leitung: null, start: { wert: 0.97 } }) : " + kurz(ZS.kette.sollAbleiten({ leitung: null, start: { wert: 0.97 } })) + " · historienSoll([0.7,0.74,0.75,0.754]) : " + kurz(ZS.kette.historienSoll(vier[3])));
alleAus();

// =====================================================================================================================
zeige("d) LA SELBSTSTÄNDIGKEIT : L'APERÇU");
zeige("  IMPOSSIBLE hors ligne : le nombre d'actions par niveau (1, 2, 3, 4) sur les 1535 lignes du catalogue n'est pas calculé dans le code client.");
zeige("  Il est calculé au serveur, en SQL : zwilling_selbst_vorschau(), zwilling_selbst_stufe_mit(id, global) et zwilling_autonomie_grenze(id)");
zeige("  (supabase/migrations/20261214120200_autopilot_autonomie.sql), sur les tables zwilling_katalog, zwilling_anker, zwilling_autonomie et");
zeige("  zwilling_selbststaendigkeit. src/modules/zwillingRegler/selbst/selbst.js ne fait que LIRE ce résultat (porte zwilling_selbststaendigkeit_lesen)");
zeige("  et en écrire la phrase. Refaire ce calcul en JavaScript serait un second moteur : il n'est donc pas dans le paquet.");
const katalog = json("docs/planspiel-1215/katalog-1213.json").zeilen;
const aktionen = katalog.filter((z) => z.art === "aktion").length;
const reg = json("docs/planspiel-1215/zahlen-register.json").zeilen.find((z) => z.id === "Z-REG-01");
const vorschau = { allein: 661, bleiben: 104, warum: { lohn: 14, projekte: 40, eigene: 50 } };   // les nombres du registre Z-REG-01 (« rechnung »), pas un calcul
zeige(`  ce qui se compte sans moteur : ${katalog.length} lignes au catalogue, dont ${aktionen} actions (661 + 104 = ${661 + 104})`);
pruef("1535 lignes, 765 actions = 661 + 104 (registre Z-REG-01)", katalog.length === 1535 && aktionen === 765 && /661/.test(reg.gold.rechnung) && /Lohn 14 \+ Projekte 40 \+ eigene 50/.test(reg.gold.rechnung));
const satzAus = ZS.selbst.vorschauSatz(vorschau);
ZS.schalter.setzen("hotfix:lesbar_1215", true);
const satzAn = ZS.selbst.vorschauSatz(vorschau);
alleAus();
zeige(`  selbst.vorschauSatz(${kurz(vorschau)})`);
zeige(`    clé hotfix:lesbar_1215 AUS : « ${satzAus} »`);
zeige(`    clé hotfix:lesbar_1215 AN  : « ${satzAn} »`);
pruef("la phrase clé AUS = registre Z-REG-01 « prod_heute »", satzAus === reg.prod_heute);
pruef("la phrase clé AN = registre Z-REG-01 « gold »", satzAn === reg.gold.wert);
zeige("  selbst.STUFEN : " + ZS.selbst.STUFEN.map((s) => `${s.n} « ${s.satz} »`).join(" · "));
zeige("  selbst.BEREICHE : " + kurz(ZS.selbst.BEREICHE, 400));
pruef("5 niveaux, 10 Bereiche, la clé maîtresse AUS : selbst.an() = false", ZS.selbst.STUFEN.length === 5 && Object.keys(ZS.selbst.BEREICHE).length === 10 && ZS.selbst.an() === false);
// le lecteur commun (ce que le client sait du niveau d'un DOMAINE) : clé maîtresse, clé du domaine, niveaux posés
const leser = () => ZS.selbst.DOMAENEN.map((d) => `${d}:${ZS.selbst.domaeneAn(d) ? "an" : "aus"}/${ZS.selbst.stufe(d)}/${ZS.selbst.darf(d, 3) ? "ja3" : "nein3"}/${ZS.selbst.darf(d) ? "ja4" : "nein4"}`).join(" ");
ZS.selbst.stufenSetzen({ netz: 4, plan: 3, terrain: 2 });
zeige("  lecteur de l'autopilote, niveaux posés { netz: 4, plan: 3, terrain: 2 } — domaine : an/niveau/peut préparer (3)/peut agir seul (4)");
zeige("    tout AUS                       : " + leser());
pruef("clé maîtresse AUS : aucun domaine n'a de niveau", ZS.selbst.DOMAENEN.every((d) => ZS.selbst.stufe(d) === null && ZS.selbst.darf(d, 3) === false));
ZS.schalter.setzen(N.autopilot, true);
zeige("    clé maîtresse AN               : " + leser());
ZS.schalter.setzen(ZS.selbst.domaeneSchalter("plan"), true); ZS.schalter.setzen(ZS.selbst.domaeneSchalter("terrain"), true);
zeige("    + clés plan et terrain AN      : " + leser());
pruef("maîtresse AN : netz suit la maîtresse (4 : agit seul) ; plan 3 : prépare et attend un Ja ; terrain 2 : propose ; les autres : rien",
  ZS.selbst.stufe("netz") === 4 && ZS.selbst.darf("netz") === true && ZS.selbst.stufe("plan") === 3 && ZS.selbst.darf("plan", 3) === true && ZS.selbst.darf("plan") === false
  && ZS.selbst.stufe("terrain") === 2 && ZS.selbst.darf("terrain", 3) === false && ZS.selbst.stufe("geld") === null && ZS.selbst.an() === true);
pruef("la paie n'a pas de domaine : selbst.domaeneAn(\"lohn\") = false, toujours", ZS.selbst.domaeneAn("lohn") === false && ZS.selbst.stufe("lohn") === null);
ZS.selbst.stufenSetzen(null); alleAus();

// =====================================================================================================================
zeige("e) AUSFALLWIRKUNG — netz.ausfallWirkung(netz, \"verwaltung\")");
ZS.schalter.setzen(N.katalog1204, true);
const netzE = ZS.netz.bauen({ stichtag: MONTAG });
const aw = ZS.netz.ausfallWirkung(netzE, "verwaltung");
zeige(`  gelesen ${aw.gelesen} · ${aw.betroffen.length} Abläufe touchés (Ablauf#étape qui bloque +étapes retenues derrière) :`);
zeige("    " + aw.betroffen.map((b) => `${b.ablauf}#${b.nr}+${b.dahinter}`).join(" "));
zeige(`  signaux routés vers cette fonction (${aw.signale.length}) : ${aw.signale.join(", ")}`);
zeige("  exemple : " + kurz(aw.betroffen[0]));
pruef("la fonction existe, des Abläufe sont touchés, chaque ligne nomme l'étape qui bloque", aw.gelesen === true && aw.funktion === "verwaltung" && aw.betroffen.length > 0
  && aw.betroffen.every((b) => netzE.ablaeufe.find((a) => a.id === b.ablauf).schritte.find((s) => s.nr === b.nr).funktion_id === "verwaltung"));
pruef("une fonction inconnue ne touche rien", ZS.netz.ausfallWirkung(netzE, "gibt_es_nicht").betroffen.length === 0);
alleAus();

// =====================================================================================================================
zeige("f) FRISTEN, VERTRETUNG, BOUCLE DE RÉGLAGE");
const kat0 = ZS.fristen.katalog();
ZS.schalter.setzen(N.fristenF2b, true); const kat1 = ZS.fristen.katalog(); ZS.schalter.setzen(N.q1, true); const kat2 = ZS.fristen.katalog(); alleAus();
zeige(`  fristen.katalog() : ${kat0.length} Fristen (clés AUS) · ${kat1.length} (clé ${N.fristenF2b} AN) · ${kat2.length} (+ clé ${N.q1} AN) · ARTEN ${kurz(ZS.fristen.ARTEN)} · PORTEES ${kurz(ZS.fristen.PORTEES)}`);
zeige("  exemple fristen.katalog()[7] : " + kurz(kat0[7]));
pruef("11 Fristen connues clés AUS, 26 avec F2B, 29 avec Q1", kat0.length === 11 && kat1.length === 26 && kat2.length === 29);
const eigene = [{ art: "objektiv", element: "ln_3t", einheit: "werktage", wert: 5, portee: "firma", aktiv: true }, { art: "objektiv", element: "ln_3t", einheit: "werktage", wert: 2, portee: "profil", portee_ref: "lnb", aktiv: true }];
const w0 = ZS.fristen.wirkt("objektiv", "ln_3t", 3);
ZS.fristen.setzen(eigene, 0);
const w1 = ZS.fristen.wirkt("objektiv", "ln_3t", 3);
ZS.schalter.setzen(N.fristenWirken, true);
const w2 = ZS.fristen.wirkt("objektiv", "ln_3t", 3); const w3 = ZS.fristen.wirkt("objektiv", "ln_3t", 3, { profil: "lnb" }); const w4 = ZS.fristen.wirkt("objektiv", "ln_3t", 3, { einheit: "tage" });
zeige(`  fristen.wirkt("objektiv", "ln_3t", 3) : rien réglé ${w0} · réglé à 5 mais clé ${N.fristenWirken} AUS ${w1} · clé AN ${w2} · pour le profil lnb ${w3} · autre unité demandée ${w4}`);
pruef("la Frist réglée n'agit que clé AN ; la portée la plus précise gagne ; une autre unité rend la valeur d'hier", w0 === 3 && w1 === 3 && w2 === 5 && w3 === 2 && w4 === 3);
const fz = ZS.fristen.zeilen(eigene);
zeige(`  fristen.zeilen(liste) : ${fz.length} lignes, les réglées d'abord · exemple : ${kurz(fz[0], 420)}`);
pruef("fristen.zeilen : la Frist réglée vient en tête avec ses 2 réglages", fz[0].element === "ln_3t" && fz[0].eigene.length === 2 && fz[0].frei === true && ZS.fristen.stand().length === 2);
zeige("  exemple fristen.gefunden(\"objektiv\", \"ln_3t\", { profil: \"lnb\" }) : " + kurz(ZS.fristen.gefunden("objektiv", "ln_3t", { profil: "lnb" })));
ZS.fristen.setzen(null); alleAus();

zeige(`  vertretung.vorschlag({ profil: "einsatzleiter" }) : ${kurz(ZS.vertretung.vorschlag({ profil: "einsatzleiter" }))} · déjà réglée : ${kurz(ZS.vertretung.vorschlag({ profil: "einsatzleiter", vertretung: "qm" }))} · profil inconnu : ${kurz(ZS.vertretung.vorschlag({ profil: "gibt_es_nicht" }))}`);
const offen = ZS.vertretung.offene([{ profil: "einsatzleiter" }, { profil: "qm", vertretung: "verwaltung" }, { profil: "fuhrpark" }]);
zeige("  vertretung.offene([…3 lignes…]) : " + kurz(offen));
pruef("la proposition n'existe que si rien n'est réglé", ZS.vertretung.vorschlag({ profil: "einsatzleiter" }) === "teamleiter" && ZS.vertretung.vorschlag({ profil: "einsatzleiter", vertretung: "qm" }) === null && offen.length === 2);

// la boucle : écart au goulot → levier proposé → lancé → remesuré (wirkt / wirkt nicht / geschlossen). Horloge passée par l'appelant.
ZS.schalter.setzen(N.q1, true);
const T = (stunden) => new Date(Date.parse("2026-12-14T06:00:00Z") + stunden * 3600 * 1000);
const k097 = lage([]).mit; const k090 = lage(leitung090).mit;
const kZu = ZS.kette.mitSollEngpass(ZS.kette.summe({ "Baustelle B (erfunden)": WELT["Baustelle B (erfunden)"] }), lage([]).soll);
const schritt = (s) => `${s.stand} · Glied ${s.glied} · Lücke ${std(s.luecke)}${s.hebel ? " · Hebel « " + s.hebel.text + " » (Ansicht " + s.hebel.view + ", Katalog " + s.hebel.katalog + ")" : ""} · Messungen ${s.messungen.length}`;
const s0 = ZS.regelschleife.schritt(null, { kette: k097, aus: [], jetzt: T(0) });
const s1 = ZS.regelschleife.starten(s0, T(1));
const s2 = ZS.regelschleife.schritt(s1, { kette: k090, aus: [], jetzt: T(24) });
const s3 = ZS.regelschleife.schritt(s2, { kette: kZu, aus: [], jetzt: T(48) });
const t1 = ZS.regelschleife.schritt(s1, { kette: k097, aus: [], jetzt: T(24) });
const t2 = ZS.regelschleife.schritt(t1, { kette: k097, aus: [], jetzt: T(48) });
zeige(`  goulot mesuré (clé ${N.q1} AN) : Glied ${k097.engpass}, ${std(k097.engpassLuecke)} sous le Soll · après le Soll à 0,90 : ${std(k090.engpassLuecke)} · monde sans écart : ${kurz(kZu.engpass)}`);
zeige("  1 regelschleife.schritt(null, …)            : " + schritt(s0));
zeige("  2 regelschleife.starten(…)                  : " + schritt(s1));
zeige("  3 remesuré, l'écart a baissé                : " + schritt(s2));
zeige("  4 remesuré, plus d'écart                    : " + schritt(s3));
zeige("  3' remesuré le lendemain, même écart        : " + schritt(t1));
zeige("  4' encore un jour, même écart               : " + schritt(t2) + (t2.vorheriger ? " · levier d'avant « " + t2.vorheriger.text + " »" : ""));
pruef("vorschlag → laeuft → wirkt → geschlossen", s0.stand === "vorschlag" && s0.glied === 3 && s0.luecke === 60.6 && s1.stand === "laeuft" && s2.stand === "wirkt" && s2.luecke === 41 && s3.stand === "geschlossen");
pruef("deux mesures sans recul : wirkt_nicht, et un AUTRE levier est proposé", t1.stand === "laeuft" && t2.stand === "wirkt_nicht" && !!t2.hebel && t2.hebel.text !== s0.hebel.text && t2.gestartet === null);
zeige("  exemple regelschleife.schritt → " + kurz(s0, 520));
zeige("  regelschleife.gliedHebel(2) : " + kurz(ZS.regelschleife.gliedHebel(2)) + " · GLIED_VIEW " + kurz(ZS.regelschleife.GLIED_VIEW) + " · MESS_ABSTAND_MS " + ZS.regelschleife.MESS_ABSTAND_MS);
alleAus();

// =====================================================================================================================
zeige("g) CONTRE-ÉPREUVE : LE PAQUET = LES MODULES DE L'APP CHARGÉS DIRECTEMENT DANS NODE");
const echt = (f) => import(path.join(WURZEL, "src", f));
const FLAG = await echt("data/backendFlag.js");
const SK = await echt("modules/zwillingRegler/stundenKette.js");
const LK = await echt("modules/zwillingRegler/leitstand/kette.js");
const MV = await echt("modules/zwillingRegler/reglerPremium/modellVoll.js");
const Q1 = await echt("modules/zwillingRegler/q1Konzept/q1Konzept.js");
const RS = await echt("modules/zwillingRegler/q1Konzept/regelschleife.js");
const FW = await echt("modules/zwillingRegler/leitstand/fristenWirken.js");
const VK = await echt("lib/zwilling/verdrahtungKern.js");
const DV = await echt("lib/zwilling/drahtVorschlaege.js");
const SE = await echt("modules/zwillingRegler/selbst/selbst.js");
const VV = await echt("modules/zwillingRegler/vertretungVorschlag.js");
const beide = (karte) => { alleAus(); for (const [k, v] of Object.entries(karte)) ZS.schalter.setzen(k, v === "an" ? true : v); FLAG._readFromFuerBank({ ...karte }); };
const M1204 = json("src/lib/zwilling/katalogModelle-1204.gen.json"); const KERN = json("src/lib/zwilling/netzKern.gen.json");
let paare = 0;
const selbe = (was, paket, app) => { paare += 1; return pruef(was, gleich(paket, app), gleich(paket, app) ? "" : `paquet ${kurz(paket, 160)} ≠ app ${kurz(app, 160)}`); };
for (const karte of [{}, { [N.q1]: "an" }]) {
  beide(karte);
  const marke = Object.keys(karte).length ? `clé ${Object.keys(karte).join(", ")} AN` : "clés AUS";
  const kApp = SK.ketteSumme(WELT);
  selbe(`ketteSumme (${marke})`, ZS.kette.summe(WELT), kApp);
  for (const serverSoll of [[], leitung090]) {
    const anteile = LK.anteileAusHistorie(historie);
    const soll = LK.sollJeGliederVoll(serverSoll, anteile, { gemessen: new Set(LK.messbareGlieder(kApp)) });
    const l = lage(serverSoll); const titel = `${serverSoll.length ? "Soll 0,90" : "sans Soll"}, ${marke}`;
    selbe(`sollJeGliederVoll (${titel})`, l.soll, soll);
    selbe(`gliederZiele (${titel})`, l.ziele, MV.gliederZiele(anteile, soll));
    selbe(`profilSollAusGesamt (${titel})`, l.gewicht, LK.profilSollAusGesamt(kApp, soll, []));
    selbe(`engpassNachSoll + verlustBudget + ketteMitSollEngpass (${titel})`, [l.eng, l.budget, l.mit], [Q1.engpassNachSoll(kApp, soll), Q1.verlustBudget(soll, kApp.glieder[0].wirksam), Q1.ketteMitSollEngpass(kApp, soll)]);
  }
}
beide({ [N.q1]: "an" });
{
  const anteile = LK.anteileAusHistorie(historie); const kApp = SK.ketteSumme(WELT);
  const mitApp = (serverSoll) => Q1.ketteMitSollEngpass(kApp, LK.sollJeGliederVoll(serverSoll, anteile, { gemessen: new Set(LK.messbareGlieder(kApp)) }));
  const a0 = RS.schleifeSchritt(null, { kette: mitApp([]), aus: [], jetzt: T(0) }); const a1 = RS.schleifeStarten(a0, T(1));
  const a2 = RS.schleifeSchritt(a1, { kette: mitApp(leitung090), aus: [], jetzt: T(24) });
  const b1 = RS.schleifeSchritt(a1, { kette: mitApp([]), aus: [], jetzt: T(24) }); const b2 = RS.schleifeSchritt(b1, { kette: mitApp([]), aus: [], jetzt: T(48) });
  selbe("regelschleife : vorschlag, laeuft, wirkt, wirkt_nicht", [s0, s1, s2, t1, t2], [a0, a1, a2, b1, b2]);
}
beide({});
selbe("fristenKatalog, FRIST_ARTEN, FRIST_PORTEES, fristenZeilen", [ZS.fristen.katalog(), ZS.fristen.ARTEN, ZS.fristen.PORTEES, ZS.fristen.zeilen(eigene)], [FW.fristenKatalog(), MV.FRIST_ARTEN, MV.FRIST_PORTEES, MV.fristenZeilen(eigene)]);
selbe("vorschauSatz, SELBST_STUFEN, SELBST_BEREICHE, SELBST_TEXT", [ZS.selbst.vorschauSatz(vorschau), ZS.selbst.STUFEN, ZS.selbst.BEREICHE, ZS.selbst.TEXT], [SE.vorschauSatz(vorschau), SE.SELBST_STUFEN, SE.SELBST_BEREICHE, SE.SELBST_TEXT]);
selbe("vorschlagFuer pour les 15 profils + offeneVorschlaege", Object.keys(VV.VERTRETUNG_VORSCHLAG).map((p) => ZS.vertretung.vorschlag({ profil: p })).concat([offen]),
  Object.keys(VV.VERTRETUNG_VORSCHLAG).map((p) => VV.vorschlagFuer({ profil: p })).concat([VV.offeneVorschlaege([{ profil: "einsatzleiter" }, { profil: "qm", vertretung: "verwaltung" }, { profil: "fuhrpark" }])]));
for (const karte of [{ [N.katalog1204]: "an" }, Object.fromEntries([[N.katalog1204, "an"], ...listen.starter.map((s) => [s.schalter, "an"])])]) {
  beide(karte);
  const marke = Object.keys(karte).length > 1 ? "clés des démarreurs AN" : "clés des démarreurs AUS";
  const drApp = DV.drahtKatalog(false, DV.t2Schalter(karte), Object.fromEntries(Object.values(DV.DRAHT_T45_SCHALTER).map((k) => [k, karte[k] === "an"])));
  selbe(`les liens proposés : netz.draehte() = drahtKatalog(…) de l'app (${marke})`, ZS.netz.draehte(), drApp);
  const vApp = VK.verdrahten({ funktionen: M1204.funktionen, aufgaben: null, ablaeufe: M1204.modelle, draehte: drApp, stichtag: MONTAG, register: KERN.register });
  const vPak = ZS.netz.verdrahten({ stichtag: MONTAG });
  selbe(`verdrahten : même empreinte, mêmes liens, mêmes constats (${marke})`, [vPak.fingerabdruck, vPak.startet, vPak.befunde.length, vPak.nichtGelesen], [vApp.fingerabdruck, vApp.startet, vApp.befunde.length, vApp.nichtGelesen]);
  selbe(`reaktion pour les 8 démarreurs, niveaux 0 à 3 (${marke})`,
    listen.starter.flatMap((s) => [undefined, 0, 1, 2, 3].map((n) => ZS.netz.reaktion(vPak, fakt(s), n === undefined ? {} : { einstellungen: { [s.draht]: n } }))),
    listen.starter.flatMap((s) => [undefined, 0, 1, 2, 3].map((n) => VK.reaktion(vApp, fakt(s), n === undefined ? {} : { einstellungen: { [s.draht]: n } }))));
}
beide({});
zeige(`  ${paare} comparaisons paquet / app`);

// =====================================================================================================================
const abdruck = crypto.createHash("sha256").update(zeilen.join("\n")).digest("hex").slice(0, 16);
console.log(`Empreinte de tout ce qui est imprimé ci-dessus (hors 1re ligne et date de construction) : ${abdruck}`);
console.log(fehler ? `ÉCHEC : ${fehler} écart(s)` : "TOUT EST BON : aucun écart");
process.exit(fehler ? 1 : 0);
