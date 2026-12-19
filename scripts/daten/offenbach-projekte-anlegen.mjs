// ============================================================
//  04.12.2026 · M3 — ORDRE DE LA PROPRIÉTAIRE : LES 4 CHANTIERS OFFENBACH,
//  AVEC CE QUE LE NACHTRAG-MODELL (M11) LIT PAR PROJET.
//
//  Sources (bus, lues entières) : travail/M3/OFFENBACH-LN-MAIL-1203.md
//  (« Données propriétaire 03.12 : les 4 chantiers », compléments 11 et 12),
//  travail/M3/NACHTRAG-MODELL-1203.md (§1.1 Parameter, §5 LV, §7 D16),
//  travail/M11/PRUEFUNG-nachtrag-modell-1203.md ; code : projekte/repository.js
//  (anlegen), lvImport.js (forme d'un Los), nachtragModell.js /
//  trackerEinstellungen.js (ce que le modèle lit), ProjektLnModus.jsx.
//
//  OÙ VA LE NUMÉRO G0115130xx. C'est la « Projekt-Nr. » d'InfraGO : la colonne
//  D « Projekt-Nr. » de la feuille Parameter du classeur, que l'import du LV
//  range dans `los.projektNr` (lvImport.js), et le champ « Projekt-Nr. » du
//  projet (`pnr`, celui que le LN InfraGO imprime en b1_projektNr). Ce n'est
//  ni une A-Nummer (A + 6 chiffres, `anrs`) ni la SAP-Nr. FWD (`sap`). Le Los
//  porte le même numéro : einsatzProjektLos rattache un Einsatz au Los par lui.
//
//  CE QUI EST ÉCRIT (un projet = une entrée de state:projekte, forme d'anlegen) :
//    titel, kunde « Infrago », pnr, zeitraum (01.12.2026–31.12.2027, Parameter G),
//    ln_modus « infrago_buero » (comme ProjektLnModus ; unterschrift_vor_freigabe
//    absent = « ja », la case cochée par défaut), vertrag (Auftraggeber,
//    Vergabe-Nr., Maßnahme), et UN Los (id los_<G>, projektNr, kurz « Los 01x »,
//    Zeitraum, Bestell-Nr. — 0011/PQF/42636550 sur Marktplatz SEULEMENT — et
//    les 17 positions du LV « Sicherungsleistungen 2027 », prix et Menge LV du §5).
//  CE QUI N'EST PAS ÉCRIT (aucune valeur dans les sources, ou geste de la
//  Leitung) : voir LEER plus bas — l'outil les imprime.
//
//  IDEMPOTENT : un projet dont la Projekt-Nr. (ou le Los) existe déjà n'est
//  ni recréé ni modifié ; un titre déjà pris par un projet d'une AUTRE
//  Projekt-Nr. arrête tout (on ne devine pas).
//
//  NOMS. Complément (12) de la propriétaire : « Enlève UPVA » → par défaut
//  « BS FFM Mühlberg », « BS OFF Kaiserlei », … ; --mit-upva écrit les titres
//  « BS FFM UPVA Mühlberg », … (l'ordre du coordinateur du 04.12).
//
//  USAGE
//    node scripts/daten/offenbach-projekte-anlegen.mjs --welt=staging
//    node scripts/daten/offenbach-projekte-anlegen.mjs --welt=prod --akteur=<uuid> --anwenden
//    node scripts/daten/offenbach-projekte-anlegen.mjs --welt=prod --wiederherstellen=<ts> [--akteur=<uuid> --anwenden]
//    node scripts/daten/offenbach-projekte-anlegen.mjs --welt=prod --soll [--akteur=<uuid> --anwenden]
//    node scripts/daten/offenbach-projekte-anlegen.mjs --welt=prod --soll --wiederherstellen=<ts> [--akteur=<uuid> --anwenden]
//    node scripts/daten/offenbach-projekte-anlegen.mjs --welt=prod --baustellen [--akteur=<uuid> --anwenden]
//    node scripts/daten/offenbach-projekte-anlegen.mjs --welt=prod --baustellen --wiederherstellen=<ts> [--akteur=<uuid> --anwenden]
//    node scripts/daten/offenbach-projekte-anlegen.mjs --welt=prod --ln-setup [--akteur=<uuid> --anwenden]
//    node scripts/daten/offenbach-projekte-anlegen.mjs --welt=prod --ln-setup --wiederherstellen=<ts> [--akteur=<uuid> --anwenden]
//
//  --soll (04.12.2026) : REMPLIT LE BLOC SOLL des 4 projets EXISTANTS depuis le
//  LV ci-dessous, sous la forme exacte qu'écrit l'écran (ProjekteBereich.jsx :
//  budget.gesamt = nombre en €, sollStunden[code] et preise[code] = nombres) :
//    budget.gesamt = Σ LV net (732 600) ; « Einsatz Sicherungsaufsicht » →
//    code 150 (Sakra), « Einsatz Sicherungspersonal » → code 100
//    (Sicherungsposten), Menge LV en heures, prix LV en €/h.
//  Un champ n'est écrit que VIDE (absent, "", 0) ; une valeur différente déjà
//  saisie ARRÊTE ce projet (jamais d'écrasement de la saisie de la Leitung).
//  Rien d'autre ne change (titre, Los, positions, autres codes, `geaendert`).
//  Les autres positions (Zulagen, Sh2, Erdung) ne sont pas des heures de
//  fonction : elles restent au LV / Nachtrag-Modell (l'outil les liste).
//  Même patron : photo `backup:offenbach-projekte-soll:<ts>`, CAS (version KV
//  + alt par ligne + Wächter), trace Verlauf, retour --soll --wiederherstellen.
//  --baustellen (11.12.2026) : rattache les noms de Baustelle (projekt.baustellen,
//  lu par gehoertZuProjekt) aux 4 projets ; même patron (photo
//  `backup:offenbach-projekte-baustellen:<ts>`, CAS, trace, retour). Voir plus bas.
//  --ln-setup (11.12.2026) : la lettre de LN (ln_buchstabe F/K/L/M, unique parmi
//  les projets Büro) et nachtragModell: true ; même patron (photo
//  `backup:offenbach-projekte-ln-setup:<ts>`, CAS, trace, retour). Voir plus bas.
//  Codes : 0 plan imprimé / écrit / rien à faire ; 1 le monde a bougé ou une
//  écriture a échoué ; 2 arguments, accès ou données en cause, rien n'est touché.
// ============================================================
import { pathToFileURL } from "node:url";
import { bereich } from "../../src/lib/umzug/zeileA.js";
import { eingangPruefen, porteOeffnen, akteurPruefen, kvLesen, sicherungSchreiben, photoSchreiben, photoLesen,
  tuerAufruf, doBlock, doAusfuehren, spurBauen, spurProbe, spurSchreiben, laufen, refus, zeitstempel, lit } from "./_daten.mjs";

export const WERKZEUG = "offenbach-projekte-anlegen";
export const PHOTO_PREFIX = `backup:${WERKZEUG}:`;
const KEY = "state:projekte";
const KUNDE = "Infrago";
const ZEITRAUM = Object.freeze({ von: "2026-12-01", bis: "2027-12-31" });   // Parameter!G18:G21 « 01.12.2026 - 31.12.2027 »
export const VERTRAG = Object.freeze({ auftraggeber: "DB InfraGO AG", vergabeNr: "26FEI88159", massnahme: "SbaD uPVA - FFM und Offenbach" });

export const PROJEKTE = Object.freeze([
  { pnr: "G011513010", ort: "FFM", name: "Mühlberg", kurz: "Los 010", bestellNr: "" },
  { pnr: "G011513011", ort: "OFF", name: "Kaiserlei", kurz: "Los 011", bestellNr: "" },
  { pnr: "G011513012", ort: "OFF", name: "Ledermuseum", kurz: "Los 012", bestellNr: "" },
  { pnr: "G011513013", ort: "OFF", name: "Marktplatz", kurz: "Los 013", bestellNr: "0011/PQF/42636550" },
]);
export const titelVon = (p, mitUpva = false) => `BS ${p.ort} ${mitUpva ? "UPVA " : ""}${p.name}`;

/** NACHTRAG-MODELL-1203 §5 : le LV « Sicherungsleistungen 2027 », identique pour les 4 lots (nr sans point final, comme lvImport). */
export const LV = Object.freeze([
  ["01.01.0010", "h", "Einsatz Sicherungsaufsicht", 26, 13750],
  ["01.01.0020", "ZSS", "Zulage Sicherungsaufsicht, Nebenkosten", 30, 1375],
  ["01.01.0030", "h", "Zulage Sicherungsaufsicht, Nachtarbeit", 4.2, 4250],
  ["01.01.0040", "h", "Zulage Sicherungsaufsicht, Sonntag", 8.95, 1375],
  ["01.01.0050", "h", "Zulage Sicherungsaufsicht, gesetzlicher Feiertag", 26, 687.5],
  ["01.02.0010", "h", "Einsatz Sicherungspersonal", 25, 8750],
  ["01.02.0020", "ZSS", "Zulage Sicherungspersonal, Nebenkosten", 30, 875],
  ["01.02.0030", "h", "Zulage Sicherungspersonal, Nachtarbeit", 4.2, 2500],
  ["01.02.0040", "h", "Zulage Sicherungspersonal, Sonntag", 8.95, 875],
  ["01.02.0050", "h", "Zulage Sicherungspersonal, Feiertag", 25, 437.5],
  ["03.01.0010", "St", "Schutzhaltsignal (Sh2), auf- und abbauen", 10, 50],
  ["03.01.0020", "d", "Schutzhaltsignal (Sh 2), vorhalten und betreiben", 1, 500],
  ["03.01.0030", "St", "Schutzhaltsignal (Sh 2), umsetzen", 1, 100],
  ["03.01.0040", "St", "Schutzhaltsignal (Sh 2), außer/in Betrieb setzen", 4, 50],
  ["03.02.0010", "ZSS", "Zulage Bahnerdungsberechtigter", 20, 250],
  ["03.02.0020", "d", "Erdungsvorrichtung", 15, 250],
  ["03.02.0030", "d", "zusätzliches Erdungsseil einsetzen", 6, 250],
].map(([nr, einheit, text, preis, mengeLV]) => Object.freeze({ nr, kurztext: `[${einheit}] ${text}`, einheit, preis, mengeLV, mengeNT: 0 })));
/** Contrôle du §5 : 732 600,00 € net par lot. */
export const lvNettoCt = () => LV.reduce((s, p) => s + Math.round(p.preis * 100) * p.mengeLV, 0);

/** Ce qui reste VIDE, faute de valeur dans les sources ou parce que c'est un geste de la Leitung. */
export const LEER = Object.freeze([
  "Los.budgetNetto (budget net commandé par la DB) : inconnu — le modèle prend alors Σ LV (732 600,00 €)",
  "Los.bestellNr des Lose 010, 011, 012 : non vues sur les pièces (Marktplatz seul : 0011/PQF/42636550)",
  "projekt.ln_buchstabe (F/K/L/M proposées) : réglage de la Leitung dans l'écran Projekte (garde trg_18e)",
  "projekt.nachtragModell : la case « Nachtrag-Modell für dieses Projekt » est cochée par la Leitung (Prüfung M11, ligne 1)",
  "projekt.anrs (A-Nummern), sap, shareId : aucune valeur dans les pièces",
  "projekt.budget.gesamt : 0 (comme anlegen sans budget)",
  "Ansprechpartner InfraGO, téléphones, adresses : NON recopiés (règle « aucun nom ») — saisis par la Leitung",
  "Rahmenvertrag 0011/EIN/92370841 (zentral 4700005530), Kreditor 40143164 : aucun champ dans le projet ni dans le modèle",
  "Bahnhof, Besetzung, Schichten 06/14/22 : pas de champ projet (rattachement par les Kästen du plan)",
  "Registre des Nachträge, LN, factures : vides (classeur = gabarit vide ; tableau d'Einsatz marqué SIMULATION, rien importé)",
]);

const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase();
export const projektId = (pnr) => `offenbach-${pnr.toLowerCase()}`;

/** L'entrée complète d'un projet (forme de projekteRepository.anlegen + ln_modus + vertrag + lose). */
export function projektEintrag(p, { jetzt, mitUpva = false }) {
  const titel = titelVon(p, mitUpva);
  return {
    id: projektId(p.pnr), titel, kunde: KUNDE, pnr: p.pnr, shareId: "", sap: "", anrs: [],
    zeitraum: { ...ZEITRAUM }, budget: { gesamt: 0 },
    preise: {}, sollStunden: {}, sollMaterial: [], sollPersonal: "", anforderungen: "",
    angelegt: jetzt, von_wem: null,
    ln_modus: "infrago_buero",
    vertrag: { ...VERTRAG },
    lose: [{ id: `los_${p.pnr}`, projektNr: p.pnr, titel, kurz: p.kurz, zeitraum: { ...ZEITRAUM }, bestellNr: p.bestellNr,
      positionen: LV.map((x) => ({ ...x })), abrufe: [], rechnungsSchluessel: [] }],
  };
}

/** PUR : le plan contre la liste du monde. { neu: [eintrag], schon: [{pnr, id, abweichend:[feld]}], stop: [text] } */
export function projektePlan(liste, { jetzt, mitUpva = false }) {
  const alle = (Array.isArray(liste) ? liste : []).filter((x) => x && typeof x === "object");
  const neu = [], schon = [], stop = [];
  for (const p of PROJEKTE) {
    const soll = projektEintrag(p, { jetzt, mitUpva });
    const mitPnr = alle.filter((x) => norm(x.pnr) === norm(p.pnr) || (Array.isArray(x.lose) && x.lose.some((l) => l && norm(l.projektNr) === norm(p.pnr))));
    const titel = [titelVon(p, false), titelVon(p, true), `BS ${p.ort} uPVA ${p.name}`].map(norm);
    const mitTitel = alle.filter((x) => titel.includes(norm(x.titel)) && norm(x.pnr) !== norm(p.pnr));
    if (mitPnr.length > 1) { stop.push(`${p.pnr} : ${mitPnr.length} projets portent déjà ce numéro (${mitPnr.map((x) => x.id).join(", ")})`); continue; }
    if (mitTitel.length) { stop.push(`${p.pnr} : le titre « ${soll.titel} » est déjà pris par un projet d'une autre Projekt-Nr. (${mitTitel.map((x) => x.id).join(", ")})`); continue; }
    if (alle.some((x) => x.id === soll.id) && !mitPnr.length) { stop.push(`${p.pnr} : l'id ${soll.id} existe déjà sans ce numéro`); continue; }
    if (mitPnr.length === 1) {
      const ist = mitPnr[0];
      const abweichend = ["titel", "kunde", "pnr", "ln_modus"].filter((f) => JSON.stringify(ist[f] ?? null) !== JSON.stringify(soll[f]));
      if (!(Array.isArray(ist.lose) && ist.lose.some((l) => l && norm(l.projektNr) === norm(p.pnr)))) abweichend.push("lose");
      schon.push({ pnr: p.pnr, id: ist.id, abweichend });
      continue;
    }
    neu.push(soll);
  }
  return { neu, schon, stop };
}

// ============================================================
//  --soll : LE BLOC SOLL DES 4 PROJETS EXISTANTS, DEPUIS LE LV.
// ============================================================
export const WERKZEUG_SOLL = "offenbach-projekte-soll";
export const PHOTO_PREFIX_SOLL = `backup:${WERKZEUG_SOLL}:`;
/** LV → code de fonction (src/lib/funktionen.js : 150 = Sakra, 100 = Sicherungsposten). */
export const SOLL_ZUORDNUNG = Object.freeze([
  Object.freeze({ nr: "01.01.0010", code: "150", funktion: "Sakra (LV « Sicherungsaufsicht »)" }),
  Object.freeze({ nr: "01.02.0010", code: "100", funktion: "Sicherungsposten (LV « Sicherungspersonal »)" }),
]);

/** PUR : le SOLL voulu, tiré du LV. Nombres, comme l'écran (`+e.target.value`). */
export function sollAusLv(lv = LV) {
  const sollStunden = {}, preise = {};
  for (const z of SOLL_ZUORDNUNG) {
    const pos = lv.find((x) => x.nr === z.nr);
    if (!pos || pos.einheit !== "h") throw new Error(`LV : position ${z.nr} absente ou pas en heures`);
    sollStunden[z.code] = Number(pos.mengeLV);
    preise[z.code] = Number(pos.preis);
  }
  const gesamt = lv.reduce((s, p) => s + Math.round(p.preis * 100) * p.mengeLV, 0) / 100;
  const nichtZugeordnet = lv.filter((p) => !SOLL_ZUORDNUNG.some((z) => z.nr === p.nr)).map((p) => ({ nr: p.nr, kurztext: p.kurztext }));
  return { gesamt, sollStunden, preise, nichtZugeordnet };
}

const istLeer = (v) => v === undefined || v === null || v === "" || (typeof v !== "object" && Number(v) === 0);
const gleichWert = (v, soll) => typeof v !== "object" && v !== "" && Number(v) === soll;
const istObj = (o) => o !== null && typeof o === "object" && !Array.isArray(o);

/** PUR : le plan SOLL contre la liste du monde.
 *  { aendern: [{pnr, id, alt, neu, felder:[{feld, vorher, nachher}]}], schon: [{pnr, id}], stop: [text] } */
export function sollPlan(liste, soll = sollAusLv()) {
  const alle = (Array.isArray(liste) ? liste : []).filter((x) => x && typeof x === "object");
  const aendern = [], schon = [], stop = [];
  for (const p of PROJEKTE) {
    const treffer = alle.filter((x) => norm(x.pnr) === norm(p.pnr));
    if (treffer.length !== 1) { stop.push(`${p.pnr} : ${treffer.length ? `${treffer.length} projets portent ce numéro` : "projet absent"} — non touché`); continue; }
    const ist = treffer[0];
    const felder = [], konflikt = [];
    for (const [teil, ziel] of [["sollStunden", soll.sollStunden], ["preise", soll.preise]]) {
      if (ist[teil] != null && !istObj(ist[teil])) { konflikt.push(`${teil} n'est pas un objet (${JSON.stringify(ist[teil])})`); continue; }
      for (const [code, wert] of Object.entries(ziel)) {
        const v = (ist[teil] || {})[code];
        if (istLeer(v)) felder.push({ feld: `${teil}.${code}`, teil, code, vorher: v === undefined ? null : v, nachher: wert });
        else if (!gleichWert(v, wert)) konflikt.push(`${teil}.${code} = ${JSON.stringify(v)} (saisi) ≠ ${wert} (LV)`);
      }
    }
    if (ist.budget != null && !istObj(ist.budget)) konflikt.push(`budget n'est pas un objet (${JSON.stringify(ist.budget)})`);
    else {
      const v = (ist.budget || {}).gesamt;
      if (istLeer(v)) felder.push({ feld: "budget.gesamt", teil: "budget", code: "gesamt", vorher: v === undefined ? null : v, nachher: soll.gesamt });
      else if (!gleichWert(v, soll.gesamt)) konflikt.push(`budget.gesamt = ${JSON.stringify(v)} (saisi) ≠ ${soll.gesamt} (Σ LV)`);
    }
    if (konflikt.length) { stop.push(`${p.pnr} (${ist.id}) : valeur déjà saisie et différente — ${konflikt.join(" ; ")} — projet NON touché`); continue; }
    if (!felder.length) { schon.push({ pnr: p.pnr, id: ist.id }); continue; }
    const neu = { ...ist };
    for (const f of felder) neu[f.teil] = { ...(istObj(neu[f.teil]) ? neu[f.teil] : {}), [f.code]: f.nachher };
    aendern.push({ pnr: p.pnr, id: ist.id, alt: ist, neu, felder: felder.map(({ feld, vorher, nachher }) => ({ feld, vorher, nachher })) });
  }
  return { aendern, schon, stop };
}

const sollText = (x) => {
  const b = istObj(x.budget) ? x.budget.gesamt : undefined;
  const f = (o) => JSON.stringify(Object.fromEntries(SOLL_ZUORDNUNG.map((z) => [z.code, istObj(o) ? (o[z.code] ?? null) : null])));
  return `budget.gesamt ${JSON.stringify(b ?? null)} · sollStunden ${f(x.sollStunden)} · preise ${f(x.preise)}`;
};
const kvCas = (version) => `if (select version from public.app_state where key = ${lit(KEY)}) is distinct from ${Number(version)} then
    raise exception 'OFFB_REFUS % : la version KV a bougé depuis la lecture', ${lit(KEY)};
  end if;`;
const waechterVon = (eintraege) => [...new Set(eintraege.flatMap((n) => bereich("p", n.titel, n.pnr, n.kunde)))].map((w) => ({ teil: "*waechter", id: w }));

async function sollWiederherstellen(p, e) {
  const photoKey = `${PHOTO_PREFIX_SOLL}${e.zurueck}`;
  const photo = await photoLesen(p, photoKey);
  if (photo.werkzeug !== WERKZEUG_SOLL || !Array.isArray(photo.vorher) || !Array.isArray(photo.nachher)) refus(`REFUS : ${photoKey} n'est pas une photo de ${WERKZEUG_SOLL}.`);
  const kv = await kvLesen(p, KEY);
  const liste = (kv && Array.isArray(kv.value)) ? kv.value : [];
  const zurueck = [], geaendert = [];
  for (const v of photo.vorher) {
    const n = photo.nachher.find((x) => x.id === v.id);
    const ist = liste.find((x) => x && x.id === v.id);
    if (!ist || !n) { geaendert.push(`${v.id} (absent)`); continue; }
    if (JSON.stringify(ist) === JSON.stringify(v)) continue;
    if (JSON.stringify(ist) !== JSON.stringify(n)) { geaendert.push(v.id); continue; }
    zurueck.push({ ist, vorher: v });
  }
  console.log(`\nRETOUR SOLL depuis ${photoKey} (monde « ${e.weltKurz} ») :`);
  for (const z of zurueck) console.log(`  ↶ ${z.ist.pnr} : ${sollText(z.ist)}  →  ${sollText(z.vorher)}`);
  for (const id of geaendert) console.log(`  ! ${id} a changé depuis l'écriture : l'outil ne le remet pas`);
  if (geaendert.length) refus("REFUS : un projet a été modifié depuis (Leitung ?) ; le retour écraserait ce travail. Rien n'est écrit.");
  if (!zurueck.length) refus("Rien à remettre : le monde est déjà à la photo.", 0);
  if (!e.anwenden) refus("\nRien n'a été écrit. Ajouter --akteur=<uuid> --anwenden pour appliquer le retour.", 0);
  const akteur = await akteurPruefen(p, e.akteur);
  const spur = spurBauen({ werkzeug: WERKZEUG_SOLL, domaene: "projekte", aktion: "projekt_geaendert",
    ref: { photo: photoKey, ids: zurueck.map((z) => z.ist.id), felder: ["budget", "sollStunden", "preise"] },
    details: `Retour de ${WERKZEUG_SOLL} : SOLL de ${zurueck.length} projet(s) Offenbach remis à la photo`, grund: "Retour à la photo (--soll --wiederherstellen)" });
  await spurProbe(p, akteur, spur);
  const aend = [...zurueck.map((z) => ({ teil: "", id: z.ist.id, alt: z.ist, neu: JSON.stringify(z.vorher) })), ...waechterVon(zurueck.map((z) => z.ist))];
  for (const a of aend) a.basis_v = kv.version;
  await doAusfuehren(p, doBlock(akteur, [kvCas(kv.version), tuerAufruf("kv_zeilen_setzen", KEY, aend, null, KEY)]));
  const nach = await kvLesen(p, KEY);
  const falsch = zurueck.filter((z) => JSON.stringify(((nach && nach.value) || []).find((x) => x && x.id === z.ist.id)) !== JSON.stringify(z.vorher));
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} projet(s) pas à la photo après le retour.`, 1);
  console.log(`  · SOLL de ${zurueck.length} projet(s) remis par kv_zeilen_setzen (relu)`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts: e.zurueck, werkzeug: WERKZEUG_SOLL, photoKey });
  if (f) refus(`ÉCHEC : le retour EST fait, mais sa trace au Verlauf manque (${f}).`, 1);
  console.log("Retour fait.");
}

async function sollFuellen(p, e, { jetzt }) {
  if (e.zurueck) return sollWiederherstellen(p, e);
  const ts = zeitstempel();
  const jetztIso = jetzt().toISOString();
  const soll = sollAusLv();
  const kv = await kvLesen(p, KEY);
  if (!kv) refus(`REFUS : ${KEY} absent de ce monde — les projets n'existent pas. Rien n'est touché.`);
  if (!Array.isArray(kv.value)) refus(`REFUS : ${KEY} n'est pas une liste. Rien n'est touché.`);
  const plan = sollPlan(kv.value, soll);

  console.log(`\nMONDE « ${e.weltKurz} » : ${KEY} version ${kv.version}, ${kv.value.length} projet(s) — mode --soll`);
  console.log(`  SOLL tiré du LV « Sicherungsleistungen 2027 » (identique pour les 4 Lose) :`);
  console.log(`    budget.gesamt = ${soll.gesamt} (nombre, € — Σ LV net ; l'écran écrit +valeur)`);
  for (const z of SOLL_ZUORDNUNG) console.log(`    ${z.nr} → code ${z.code} ${z.funktion} : sollStunden ${soll.sollStunden[z.code]} h · preise ${soll.preise[z.code]} €/h`);
  console.log("  NON mappé (pas des heures de fonction — reste au LV / Nachtrag-Modell) :");
  for (const x of soll.nichtZugeordnet) console.log(`    · ${x.nr} ${x.kurztext}`);
  for (const a of plan.aendern) {
    console.log(`  ~ ${a.pnr} (${a.id})`);
    console.log(`      avant : ${sollText(a.alt)}`);
    console.log(`      après : ${sollText(a.neu)}`);
    for (const f of a.felder) console.log(`      ${f.feld} : ${JSON.stringify(f.vorher)} → ${JSON.stringify(f.nachher)}`);
  }
  for (const s of plan.schon) console.log(`  = ${s.pnr} (${s.id}) : SOLL déjà rempli à l'identique, rien à faire`);
  for (const s of plan.stop) console.log(`  ! STOP ${s}`);
  console.log("  Rien d'autre ne change (titre, Kunde, Los, positions, autres codes, autres champs).");
  if (!plan.aendern.length) refus(plan.stop.length ? "\nREFUS : rien d'écrivable (projets arrêtés ci-dessus). Aucune écriture." : "\nRien à faire : le SOLL des 4 projets est déjà rempli. Aucune écriture.", plan.stop.length ? 2 : 0);
  if (!e.anwenden) refus(`\nRien n'a été écrit (${plan.aendern.length} projet(s) à remplir${plan.stop.length ? `, ${plan.stop.length} arrêté(s)` : ""}). Ajouter --akteur=<uuid> --anwenden pour appliquer.`, 0);

  const akteur = await akteurPruefen(p, e.akteur);
  const photoKey = `${PHOTO_PREFIX_SOLL}${ts}`;
  const spur = spurBauen({ werkzeug: WERKZEUG_SOLL, domaene: "projekte", aktion: "projekt_geaendert",
    ref: { photo: photoKey, ids: plan.aendern.map((a) => a.id), pnr: plan.aendern.map((a) => a.pnr), felder: ["budget", "sollStunden", "preise"] },
    details: `SOLL de ${plan.aendern.length} projet(s) Offenbach rempli depuis le LV (budget ${soll.gesamt} € ; 150 : ${soll.sollStunden["150"]} h à ${soll.preise["150"]} € ; 100 : ${soll.sollStunden["100"]} h à ${soll.preise["100"]} €) ; photo ${photoKey}`,
    grund: "SOLL des 4 chantiers Offenbach depuis le LV « Sicherungsleistungen 2027 »" });
  await spurProbe(p, akteur, spur);
  const datei = sicherungSchreiben(`OFFENBACH-SOLL-SAUVEGARDE-${e.weltKurz}-${ts}.json`, { am: jetztIso, welt: e.weltKurz, key: KEY, kv });
  console.log(`  sauvegarde fichier : ${datei}`);
  await photoSchreiben(p, photoKey, { am: jetztIso, welt: e.weltKurz, werkzeug: WERKZEUG_SOLL, key: KEY, version: kv.version,
    vorher: plan.aendern.map((a) => a.alt), nachher: plan.aendern.map((a) => a.neu) });
  const aend = [...plan.aendern.map((a) => ({ teil: "", id: a.id, alt: a.alt, neu: JSON.stringify(a.neu) })), ...waechterVon(plan.aendern.map((a) => a.alt))];
  for (const a of aend) a.basis_v = kv.version;
  await doAusfuehren(p, doBlock(akteur, [kvCas(kv.version), tuerAufruf("kv_zeilen_setzen", KEY, aend, null, KEY)]));

  const nach = await kvLesen(p, KEY);
  const wert = (o, feld) => feld.split(".").reduce((x, k) => (x && typeof x === "object" ? x[k] : undefined), o);
  const falsch = plan.aendern.filter((a) => { const x = ((nach && nach.value) || []).find((y) => y && y.id === a.id); return !x || a.felder.some((f) => wert(x, f.feld) !== f.nachher); });
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} projet(s) n'ont pas le SOLL attendu à la relecture.`, 1);
  console.log(`  · SOLL de ${plan.aendern.length} projet(s) écrit par kv_zeilen_setzen (KV relu)`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts, werkzeug: WERKZEUG_SOLL, photoKey });
  console.log(`\nFait. Retour possible : node scripts/daten/${WERKZEUG}.mjs --welt=${e.weltKurz} --soll --wiederherstellen=${ts} --akteur=${akteur} --anwenden`);
  if (f) refus(`ÉCHEC : le SOLL EST écrit, mais la trace au Verlauf manque (${f}).`, 1);
  if (plan.stop.length) refus(`ATTENTION : ${plan.stop.length} projet(s) arrêté(s) (valeur déjà saisie), voir plus haut.`, 0);
}

// ============================================================
//  --baustellen (11.12.2026) : LES NOMS DE BAUSTELLE DES 4 PROJETS EXISTANTS.
//  `projekt.baustellen` (liste de noms) est ce que lit gehoertZuProjekt
//  (projekte/logic.js, n°112) : un Einsatz dont la Baustelle porte ce nom
//  (sans casse) appartient au projet, même sans Projekt-Nr. Le Kasten du
//  Koordinator intitulé « Offenbach » est facturé sur le Los 011 (Kaiserlei).
//  Fusion : les noms déjà là restent, les manquants s'ajoutent (sans doublon,
//  sans casse) ; un nom déjà rattaché à un AUTRE projet actif ARRÊTE ce
//  projet (on ne devine pas). Seul `baustellen` change. Même patron que --soll.
// ============================================================
export const WERKZEUG_BAUSTELLEN = "offenbach-projekte-baustellen";
export const PHOTO_PREFIX_BAUSTELLEN = `backup:${WERKZEUG_BAUSTELLEN}:`;
export const BAUSTELLEN = Object.freeze({
  G011513010: Object.freeze(["Mühlberg"]),
  G011513011: Object.freeze(["Kaiserlei", "Offenbach"]),
  G011513012: Object.freeze(["Ledermuseum"]),
  G011513013: Object.freeze(["Marktplatz"]),
});

/** PUR : le plan --baustellen contre la liste du monde.
 *  { aendern: [{pnr, id, alt, neu, vorher, dazu}], schon: [{pnr, id, baustellen}], stop: [text] } */
export function baustellenPlan(liste, ziel = BAUSTELLEN) {
  const alle = (Array.isArray(liste) ? liste : []).filter((x) => x && typeof x === "object");
  const aktiv = alle.filter((x) => !x.archiviert && !x.geloescht);
  const aendern = [], schon = [], stop = [];
  for (const p of PROJEKTE) {
    const treffer = alle.filter((x) => x.id === projektId(p.pnr) || norm(x.pnr) === norm(p.pnr));
    if (treffer.length !== 1) { stop.push(`${p.pnr} : ${treffer.length ? `${treffer.length} projets répondent à cet id / numéro (${treffer.map((x) => x.id).join(", ")})` : "projet absent"} — non touché`); continue; }
    const ist = treffer[0];
    if (ist.baustellen != null && !Array.isArray(ist.baustellen)) { stop.push(`${p.pnr} (${ist.id}) : baustellen n'est pas une liste (${JSON.stringify(ist.baustellen)}) — projet NON touché`); continue; }
    const vorher = Array.isArray(ist.baustellen) ? ist.baustellen : [];
    const da = new Set(vorher.map(norm).filter(Boolean));
    const dazu = [];
    for (const name of ziel[p.pnr] || []) if (!da.has(norm(name))) { da.add(norm(name)); dazu.push(name); }
    const konflikt = [];
    for (const name of ziel[p.pnr] || []) {
      const andere = aktiv.filter((x) => x !== ist && Array.isArray(x.baustellen) && x.baustellen.some((n) => norm(n) === norm(name)));
      if (andere.length) konflikt.push(`« ${name} » est déjà rattaché à ${andere.map((x) => `${x.id}${x.titel ? ` « ${x.titel} »` : ""}`).join(", ")}`);
    }
    if (konflikt.length) { stop.push(`${p.pnr} (${ist.id}) : ambiguïté — ${konflikt.join(" ; ")} — projet NON touché`); continue; }
    if (!dazu.length) { schon.push({ pnr: p.pnr, id: ist.id, baustellen: vorher }); continue; }
    const neu = { ...ist, baustellen: [...vorher, ...dazu] };
    aendern.push({ pnr: p.pnr, id: ist.id, alt: ist, neu, vorher, dazu });
  }
  return { aendern, schon, stop };
}

const bstText = (x) => JSON.stringify(Array.isArray(x && x.baustellen) ? x.baustellen : ((x && x.baustellen) ?? null));

async function baustellenWiederherstellen(p, e) {
  const photoKey = `${PHOTO_PREFIX_BAUSTELLEN}${e.zurueck}`;
  const photo = await photoLesen(p, photoKey);
  if (photo.werkzeug !== WERKZEUG_BAUSTELLEN || !Array.isArray(photo.vorher) || !Array.isArray(photo.nachher)) refus(`REFUS : ${photoKey} n'est pas une photo de ${WERKZEUG_BAUSTELLEN}.`);
  const kv = await kvLesen(p, KEY);
  const liste = (kv && Array.isArray(kv.value)) ? kv.value : [];
  const zurueck = [], geaendert = [];
  for (const v of photo.vorher) {
    const n = photo.nachher.find((x) => x.id === v.id);
    const ist = liste.find((x) => x && x.id === v.id);
    if (!ist || !n) { geaendert.push(`${v.id} (absent)`); continue; }
    if (JSON.stringify(ist) === JSON.stringify(v)) continue;
    if (JSON.stringify(ist) !== JSON.stringify(n)) { geaendert.push(v.id); continue; }
    zurueck.push({ ist, vorher: v });
  }
  console.log(`\nRETOUR BAUSTELLEN depuis ${photoKey} (monde « ${e.weltKurz} ») :`);
  for (const z of zurueck) console.log(`  ↶ ${z.ist.pnr} : baustellen ${bstText(z.ist)}  →  ${bstText(z.vorher)}`);
  for (const id of geaendert) console.log(`  ! ${id} a changé depuis l'écriture : l'outil ne le remet pas`);
  if (geaendert.length) refus("REFUS : un projet a été modifié depuis (Leitung ?) ; le retour écraserait ce travail. Rien n'est écrit.");
  if (!zurueck.length) refus("Rien à remettre : le monde est déjà à la photo.", 0);
  if (!e.anwenden) refus("\nRien n'a été écrit. Ajouter --akteur=<uuid> --anwenden pour appliquer le retour.", 0);
  const akteur = await akteurPruefen(p, e.akteur);
  const spur = spurBauen({ werkzeug: WERKZEUG_BAUSTELLEN, domaene: "projekte", aktion: "projekt_geaendert",
    ref: { photo: photoKey, ids: zurueck.map((z) => z.ist.id), felder: ["baustellen"] },
    details: `Retour de ${WERKZEUG_BAUSTELLEN} : Baustellen de ${zurueck.length} projet(s) Offenbach remises à la photo`, grund: "Retour à la photo (--baustellen --wiederherstellen)" });
  await spurProbe(p, akteur, spur);
  const aend = [...zurueck.map((z) => ({ teil: "", id: z.ist.id, alt: z.ist, neu: JSON.stringify(z.vorher) })), ...waechterVon(zurueck.map((z) => z.ist))];
  for (const a of aend) a.basis_v = kv.version;
  await doAusfuehren(p, doBlock(akteur, [kvCas(kv.version), tuerAufruf("kv_zeilen_setzen", KEY, aend, null, KEY)]));
  const nach = await kvLesen(p, KEY);
  const falsch = zurueck.filter((z) => JSON.stringify(((nach && nach.value) || []).find((x) => x && x.id === z.ist.id)) !== JSON.stringify(z.vorher));
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} projet(s) pas à la photo après le retour.`, 1);
  console.log(`  · Baustellen de ${zurueck.length} projet(s) remises par kv_zeilen_setzen (relu)`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts: e.zurueck, werkzeug: WERKZEUG_BAUSTELLEN, photoKey });
  if (f) refus(`ÉCHEC : le retour EST fait, mais sa trace au Verlauf manque (${f}).`, 1);
  console.log("Retour fait.");
}

async function baustellenSetzen(p, e, { jetzt }) {
  if (e.zurueck) return baustellenWiederherstellen(p, e);
  const ts = zeitstempel();
  const jetztIso = jetzt().toISOString();
  const kv = await kvLesen(p, KEY);
  if (!kv) refus(`REFUS : ${KEY} absent de ce monde — les projets n'existent pas. Rien n'est touché.`);
  if (!Array.isArray(kv.value)) refus(`REFUS : ${KEY} n'est pas une liste. Rien n'est touché.`);
  const plan = baustellenPlan(kv.value);

  console.log(`\nMONDE « ${e.weltKurz} » : ${KEY} version ${kv.version}, ${kv.value.length} projet(s) — mode --baustellen`);
  console.log("  Noms de Baustelle voulus (gehoertZuProjekt : Einsatz.baustelle, sans casse) :");
  for (const p of PROJEKTE) console.log(`    ${p.pnr} « ${titelVon(p)} » → ${JSON.stringify(BAUSTELLEN[p.pnr])}`);
  for (const a of plan.aendern) {
    console.log(`  ~ ${a.pnr} (${a.id})`);
    console.log(`      baustellen : ${JSON.stringify(a.vorher)} → ${JSON.stringify(a.neu.baustellen)} (ajout ${JSON.stringify(a.dazu)})`);
  }
  for (const s of plan.schon) console.log(`  = ${s.pnr} (${s.id}) : baustellen déjà ${JSON.stringify(s.baustellen)}, rien à faire`);
  for (const s of plan.stop) console.log(`  ! STOP ${s}`);
  console.log("  Rien d'autre ne change (titre, Kunde, pnr, Los, SOLL, autres champs).");
  if (!plan.aendern.length) refus(plan.stop.length ? "\nREFUS : rien d'écrivable (projets arrêtés ci-dessus). Aucune écriture." : "\nRien à faire : les Baustellen des 4 projets sont déjà rattachées. Aucune écriture.", plan.stop.length ? 2 : 0);
  if (!e.anwenden) refus(`\nRien n'a été écrit (${plan.aendern.length} projet(s) à compléter${plan.stop.length ? `, ${plan.stop.length} arrêté(s)` : ""}). Ajouter --akteur=<uuid> --anwenden pour appliquer.`, 0);

  const akteur = await akteurPruefen(p, e.akteur);
  const photoKey = `${PHOTO_PREFIX_BAUSTELLEN}${ts}`;
  const spur = spurBauen({ werkzeug: WERKZEUG_BAUSTELLEN, domaene: "projekte", aktion: "projekt_geaendert",
    ref: { photo: photoKey, ids: plan.aendern.map((a) => a.id), pnr: plan.aendern.map((a) => a.pnr), felder: ["baustellen"] },
    details: `Baustellen de ${plan.aendern.length} projet(s) Offenbach rattachées (${plan.aendern.map((a) => `${a.pnr} + ${a.dazu.join(", ")}`).join(" ; ")}) ; photo ${photoKey}`,
    grund: "Rattachement des Kästen du plan aux 4 chantiers Offenbach par nom de Baustelle" });
  await spurProbe(p, akteur, spur);
  const datei = sicherungSchreiben(`OFFENBACH-BAUSTELLEN-SAUVEGARDE-${e.weltKurz}-${ts}.json`, { am: jetztIso, welt: e.weltKurz, key: KEY, kv });
  console.log(`  sauvegarde fichier : ${datei}`);
  await photoSchreiben(p, photoKey, { am: jetztIso, welt: e.weltKurz, werkzeug: WERKZEUG_BAUSTELLEN, key: KEY, version: kv.version,
    vorher: plan.aendern.map((a) => a.alt), nachher: plan.aendern.map((a) => a.neu) });
  const aend = [...plan.aendern.map((a) => ({ teil: "", id: a.id, alt: a.alt, neu: JSON.stringify(a.neu) })), ...waechterVon(plan.aendern.map((a) => a.alt))];
  for (const a of aend) a.basis_v = kv.version;
  await doAusfuehren(p, doBlock(akteur, [kvCas(kv.version), tuerAufruf("kv_zeilen_setzen", KEY, aend, null, KEY)]));

  const nach = await kvLesen(p, KEY);
  const falsch = plan.aendern.filter((a) => { const x = ((nach && nach.value) || []).find((y) => y && y.id === a.id); return !x || JSON.stringify(x.baustellen) !== JSON.stringify(a.neu.baustellen); });
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} projet(s) n'ont pas les Baustellen attendues à la relecture.`, 1);
  console.log(`  · Baustellen de ${plan.aendern.length} projet(s) écrites par kv_zeilen_setzen (KV relu)`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts, werkzeug: WERKZEUG_BAUSTELLEN, photoKey });
  console.log(`\nFait. Retour possible : node scripts/daten/${WERKZEUG}.mjs --welt=${e.weltKurz} --baustellen --wiederherstellen=${ts} --akteur=${akteur} --anwenden`);
  if (f) refus(`ÉCHEC : les Baustellen SONT écrites, mais la trace au Verlauf manque (${f}).`, 1);
  if (plan.stop.length) refus(`ATTENTION : ${plan.stop.length} projet(s) arrêté(s) (ambiguïté), voir plus haut.`, 0);
}

// ============================================================
//  --ln-setup (11.12.2026) : LA LETTRE DE LN ET LE NACHTRAG-MODELL DES 4 PROJETS.
//  Ordre de la propriétaire : 010 Mühlberg → « F », 011 Kaiserlei → « K »,
//  012 Ledermuseum → « L », 013 Marktplatz → « M » (champ `ln_buchstabe`,
//  LN_BUCHSTABE_FELD de src/modules/ln/lnNummerKern.js, lu par
//  lnNummerBruecke / ProjektLnModus), et `nachtragModell: true` (lu par
//  modellProjekt, src/modules/projekte/nachtragModell.js:83).
//  RÈGLE DU NUMÉRO (20261203004300) : la lettre est UNIQUE parmi les projets
//  Büro (ln_modus « infrago_buero »), ARCHIVÉS COMPRIS (garde trg_18e,
//  23505 ; buchstabeGueltig côté écran) : sinon deux LN porteraient le même
//  « F-2026-0001 ». Une lettre déjà portée par un AUTRE projet Büro ARRÊTE ce
//  projet ; une lettre DIFFÉRENTE déjà posée sur le projet l'ARRÊTE aussi (des
//  numéros ont pu partir avec elle : on n'écrase jamais). Le projet doit être
//  Büro (ln_nummer_ziehen exige ln_modus = infrago_buero, sinon P0002).
//  LE COMPTEUR : ln_nummer_zaehler (projekt_key = id du projet, jahr) naît au
//  premier tirage (insert … on conflict do update) : AUCUNE ligne
//  d'initialisation n'est nécessaire, ni par lettre ni par projet ; l'outil
//  ne l'écrit pas et se contente de lire ce qui y est (information).
//  Seuls `ln_buchstabe` et `nachtragModell` changent. Même patron que
//  --baustellen (photo `backup:offenbach-projekte-ln-setup:<ts>`, CAS, trace,
//  retour --ln-setup --wiederherstellen=<ts>).
// ============================================================
export const WERKZEUG_LN_SETUP = "offenbach-projekte-ln-setup";
export const PHOTO_PREFIX_LN_SETUP = `backup:${WERKZEUG_LN_SETUP}:`;
export const LN_BUCHSTABEN = Object.freeze({ G011513010: "F", G011513011: "K", G011513012: "L", G011513013: "M" });
const LN_FELD = "ln_buchstabe";
const NT_FELD = "nachtragModell";
const BUERO = "infrago_buero";

/** PUR : le plan --ln-setup contre la liste du monde.
 *  { aendern: [{pnr, id, alt, neu, buchstabe, felder}], schon: [{pnr, id, buchstabe}], stop: [text], info: [text] } */
export function lnSetupPlan(liste, ziel = LN_BUCHSTABEN) {
  const alle = (Array.isArray(liste) ? liste : []).filter((x) => x && typeof x === "object");
  const aendern = [], schon = [], stop = [], info = [];
  const gewollt = new Map();   // lettre → pnr (deux projets de l'ordre avec la même lettre : refus)
  for (const [pnr, b] of Object.entries(ziel)) {
    if (!/^[A-Z]$/.test(String(b))) { stop.push(`${pnr} : lettre « ${b} » hors forme (une majuscule A–Z) — non touché`); continue; }
    if (gewollt.has(b)) stop.push(`${pnr} : la lettre « ${b} » est aussi voulue pour ${gewollt.get(b)} — non touché`);
    else gewollt.set(b, pnr);
  }
  for (const p of PROJEKTE) {
    const b = ziel[p.pnr];
    if (stop.some((s) => s.startsWith(`${p.pnr} :`))) continue;
    const treffer = alle.filter((x) => x.id === projektId(p.pnr) || norm(x.pnr) === norm(p.pnr));
    if (treffer.length !== 1) { stop.push(`${p.pnr} : ${treffer.length ? `${treffer.length} projets répondent à cet id / numéro (${treffer.map((x) => x.id).join(", ")})` : "projet absent"} — non touché`); continue; }
    const ist = treffer[0];
    if (ist.ln_modus !== BUERO) { stop.push(`${p.pnr} (${ist.id}) : ln_modus ${JSON.stringify(ist.ln_modus ?? null)} et non « ${BUERO} » — ln_nummer_ziehen refuserait (P0002) ; projet NON touché`); continue; }
    const da = ist[LN_FELD];
    if (da != null && da !== "" && da !== b) { stop.push(`${p.pnr} (${ist.id}) : porte déjà la lettre ${JSON.stringify(da)} (≠ « ${b} ») — des numéros ont pu partir avec elle ; projet NON touché`); continue; }
    const andere = alle.filter((x) => x !== ist && x.ln_modus === BUERO && x[LN_FELD] === b);
    if (andere.length) { stop.push(`${p.pnr} (${ist.id}) : la lettre « ${b} » est déjà celle de ${andere.map((x) => `${x.id}${x.titel ? ` « ${x.titel} »` : ""}${x.archiviert ? " (archivé)" : ""}`).join(", ")} (projet Büro : doublon refusé par trg_18e, 23505) — projet NON touché`); continue; }
    const nichtBuero = alle.filter((x) => x !== ist && x.ln_modus !== BUERO && x[LN_FELD] === b);
    if (nichtBuero.length) info.push(`${p.pnr} : « ${b} » est aussi sur ${nichtBuero.map((x) => x.id).join(", ")} (pas Büro : ni numéro ni conflit pour ln_nummer_ziehen / trg_18e)`);
    const felder = [];
    if (da !== b) felder.push(LN_FELD);
    if (ist[NT_FELD] !== true) felder.push(NT_FELD);
    if (!felder.length) { schon.push({ pnr: p.pnr, id: ist.id, buchstabe: b }); continue; }
    const neu = { ...ist, [LN_FELD]: b, [NT_FELD]: true };
    aendern.push({ pnr: p.pnr, id: ist.id, alt: ist, neu, buchstabe: b, felder });
  }
  return { aendern, schon, stop, info };
}

const lnText = (x) => `${LN_FELD} ${JSON.stringify((x && x[LN_FELD]) ?? null)}, ${NT_FELD} ${JSON.stringify((x && x[NT_FELD]) ?? null)}`;

/** Le compteur des 4 projets (lecture seule, information : aucune ligne n'est à créer). */
async function zaehlerLesen(p, ids) {
  if (!ids.length) return [];
  const da = await p.lesen("select to_regclass('public.ln_nummer_zaehler') is not null as da");
  if (!da[0] || da[0].da !== true) { console.log("  i ln_nummer_zaehler absent de ce monde (migration 20261203004300 non posée) : aucun tirage possible ici"); return []; }
  return p.lesen(`select projekt_key, jahr, n from public.ln_nummer_zaehler where projekt_key in (${ids.map((i) => lit(i)).join(", ")}) order by projekt_key, jahr`);
}

async function lnSetupWiederherstellen(p, e) {
  const photoKey = `${PHOTO_PREFIX_LN_SETUP}${e.zurueck}`;
  const photo = await photoLesen(p, photoKey);
  if (photo.werkzeug !== WERKZEUG_LN_SETUP || !Array.isArray(photo.vorher) || !Array.isArray(photo.nachher)) refus(`REFUS : ${photoKey} n'est pas une photo de ${WERKZEUG_LN_SETUP}.`);
  const kv = await kvLesen(p, KEY);
  const liste = (kv && Array.isArray(kv.value)) ? kv.value : [];
  const zurueck = [], geaendert = [];
  for (const v of photo.vorher) {
    const n = photo.nachher.find((x) => x.id === v.id);
    const ist = liste.find((x) => x && x.id === v.id);
    if (!ist || !n) { geaendert.push(`${v.id} (absent)`); continue; }
    if (JSON.stringify(ist) === JSON.stringify(v)) continue;
    if (JSON.stringify(ist) !== JSON.stringify(n)) { geaendert.push(v.id); continue; }
    zurueck.push({ ist, vorher: v });
  }
  console.log(`\nRETOUR LN-SETUP depuis ${photoKey} (monde « ${e.weltKurz} ») :`);
  for (const z of zurueck) console.log(`  ↶ ${z.ist.pnr} : ${lnText(z.ist)}  →  ${lnText(z.vorher)}`);
  for (const id of geaendert) console.log(`  ! ${id} a changé depuis l'écriture : l'outil ne le remet pas`);
  if (geaendert.length) refus("REFUS : un projet a été modifié depuis (Leitung ?) ; le retour écraserait ce travail. Rien n'est écrit.");
  if (!zurueck.length) refus("Rien à remettre : le monde est déjà à la photo.", 0);
  const z = await zaehlerLesen(p, zurueck.map((x) => x.ist.id));
  if (z.length) console.log(`  ATTENTION : des numéros ont déjà été tirés (${z.map((r) => `${r.projekt_key} ${r.jahr} → ${r.n}`).join(" ; ")}) ; retirer la lettre ne les efface pas (le compteur ne descend jamais).`);
  if (!e.anwenden) refus("\nRien n'a été écrit. Ajouter --akteur=<uuid> --anwenden pour appliquer le retour.", 0);
  const akteur = await akteurPruefen(p, e.akteur);
  const spur = spurBauen({ werkzeug: WERKZEUG_LN_SETUP, domaene: "projekte", aktion: "projekt_geaendert",
    ref: { photo: photoKey, ids: zurueck.map((x) => x.ist.id), felder: [LN_FELD, NT_FELD] },
    details: `Retour de ${WERKZEUG_LN_SETUP} : LN-Buchstabe et Nachtrag-Modell de ${zurueck.length} projet(s) Offenbach remis à la photo`, grund: "Retour à la photo (--ln-setup --wiederherstellen)" });
  await spurProbe(p, akteur, spur);
  const aend = [...zurueck.map((x) => ({ teil: "", id: x.ist.id, alt: x.ist, neu: JSON.stringify(x.vorher) })), ...waechterVon(zurueck.map((x) => x.ist))];
  for (const a of aend) a.basis_v = kv.version;
  await doAusfuehren(p, doBlock(akteur, [kvCas(kv.version), tuerAufruf("kv_zeilen_setzen", KEY, aend, null, KEY)]));
  const nach = await kvLesen(p, KEY);
  const falsch = zurueck.filter((x) => JSON.stringify(((nach && nach.value) || []).find((y) => y && y.id === x.ist.id)) !== JSON.stringify(x.vorher));
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} projet(s) pas à la photo après le retour.`, 1);
  console.log(`  · LN-Buchstabe / Nachtrag-Modell de ${zurueck.length} projet(s) remis par kv_zeilen_setzen (relu)`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts: e.zurueck, werkzeug: WERKZEUG_LN_SETUP, photoKey });
  if (f) refus(`ÉCHEC : le retour EST fait, mais sa trace au Verlauf manque (${f}).`, 1);
  console.log("Retour fait.");
}

async function lnSetzen(p, e, { jetzt }) {
  if (e.zurueck) return lnSetupWiederherstellen(p, e);
  const ts = zeitstempel();
  const jetztIso = jetzt().toISOString();
  const kv = await kvLesen(p, KEY);
  if (!kv) refus(`REFUS : ${KEY} absent de ce monde — les projets n'existent pas. Rien n'est touché.`);
  if (!Array.isArray(kv.value)) refus(`REFUS : ${KEY} n'est pas une liste. Rien n'est touché.`);
  const plan = lnSetupPlan(kv.value);

  console.log(`\nMONDE « ${e.weltKurz} » : ${KEY} version ${kv.version}, ${kv.value.length} projet(s) — mode --ln-setup`);
  console.log("  Lettres voulues (LN « <Lettre>-<AAAA>-<NNNN> ») et Nachtrag-Modell :");
  for (const p0 of PROJEKTE) console.log(`    ${p0.pnr} « ${titelVon(p0)} » → ${LN_FELD} « ${LN_BUCHSTABEN[p0.pnr]} », ${NT_FELD} true`);
  for (const a of plan.aendern) {
    console.log(`  ~ ${a.pnr} (${a.id})`);
    console.log(`      ${lnText(a.alt)} → ${lnText(a.neu)} (change : ${a.felder.join(", ")})`);
  }
  for (const s of plan.schon) console.log(`  = ${s.pnr} (${s.id}) : ${LN_FELD} déjà « ${s.buchstabe} » et ${NT_FELD} déjà true, rien à faire`);
  for (const s of plan.info) console.log(`  i ${s}`);
  for (const s of plan.stop) console.log(`  ! STOP ${s}`);
  const ids = [...plan.aendern, ...plan.schon].map((x) => x.id);
  const z = await zaehlerLesen(p, ids);
  console.log(`  Compteur ln_nummer_zaehler (par projet et par année, né au premier tirage, AUCUNE ligne à créer) : ${z.length ? z.map((r) => `${r.projekt_key} ${r.jahr} → ${r.n}`).join(" ; ") : "aucune ligne (le premier LN de chaque projet sera <Lettre>-<AAAA>-0001)"}`);
  console.log("  Rien d'autre ne change (titre, Kunde, pnr, ln_modus, Los, SOLL, Baustellen, autres champs).");
  if (!plan.aendern.length) refus(plan.stop.length ? "\nREFUS : rien d'écrivable (projets arrêtés ci-dessus). Aucune écriture." : "\nRien à faire : lettres et Nachtrag-Modell des 4 projets déjà posés. Aucune écriture.", plan.stop.length ? 2 : 0);
  if (!e.anwenden) refus(`\nRien n'a été écrit (${plan.aendern.length} projet(s) à régler${plan.stop.length ? `, ${plan.stop.length} arrêté(s)` : ""}). Ajouter --akteur=<uuid> --anwenden pour appliquer.`, 0);

  const akteur = await akteurPruefen(p, e.akteur);
  const photoKey = `${PHOTO_PREFIX_LN_SETUP}${ts}`;
  const spur = spurBauen({ werkzeug: WERKZEUG_LN_SETUP, domaene: "projekte", aktion: "projekt_geaendert",
    ref: { photo: photoKey, ids: plan.aendern.map((a) => a.id), pnr: plan.aendern.map((a) => a.pnr), felder: [LN_FELD, NT_FELD] },
    details: `LN-Buchstabe und Nachtrag-Modell von ${plan.aendern.length} Offenbach-Projekt(en) gesetzt (${plan.aendern.map((a) => `${a.pnr} → ${a.buchstabe}`).join(" ; ")}) ; photo ${photoKey}`,
    grund: "Ordre de la propriétaire : lettres F/K/L/M et Nachtrag-Modell des 4 chantiers Offenbach" });
  await spurProbe(p, akteur, spur);
  const datei = sicherungSchreiben(`OFFENBACH-LN-SETUP-SAUVEGARDE-${e.weltKurz}-${ts}.json`, { am: jetztIso, welt: e.weltKurz, key: KEY, kv });
  console.log(`  sauvegarde fichier : ${datei}`);
  await photoSchreiben(p, photoKey, { am: jetztIso, welt: e.weltKurz, werkzeug: WERKZEUG_LN_SETUP, key: KEY, version: kv.version,
    vorher: plan.aendern.map((a) => a.alt), nachher: plan.aendern.map((a) => a.neu) });
  const aend = [...plan.aendern.map((a) => ({ teil: "", id: a.id, alt: a.alt, neu: JSON.stringify(a.neu) })), ...waechterVon(plan.aendern.map((a) => a.alt))];
  for (const a of aend) a.basis_v = kv.version;
  await doAusfuehren(p, doBlock(akteur, [kvCas(kv.version), tuerAufruf("kv_zeilen_setzen", KEY, aend, null, KEY)]));

  const nach = await kvLesen(p, KEY);
  const falsch = plan.aendern.filter((a) => { const x = ((nach && nach.value) || []).find((y) => y && y.id === a.id); return !x || x[LN_FELD] !== a.buchstabe || x[NT_FELD] !== true; });
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} projet(s) n'ont pas la lettre / le Nachtrag-Modell attendus à la relecture.`, 1);
  console.log(`  · LN-Buchstabe et Nachtrag-Modell de ${plan.aendern.length} projet(s) écrits par kv_zeilen_setzen (KV relu)`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts, werkzeug: WERKZEUG_LN_SETUP, photoKey });
  console.log(`\nFait. Retour possible : node scripts/daten/${WERKZEUG}.mjs --welt=${e.weltKurz} --ln-setup --wiederherstellen=${ts} --akteur=${akteur} --anwenden`);
  if (f) refus(`ÉCHEC : lettres et Nachtrag-Modell SONT écrits, mais la trace au Verlauf manque (${f}).`, 1);
  if (plan.stop.length) refus(`ATTENTION : ${plan.stop.length} projet(s) arrêté(s), voir plus haut.`, 0);
}

const UNTERSCHIED = (e) => ({ teil: "", id: e.id, alt: null, neu: JSON.stringify(e) });

async function wiederherstellen(p, e) {
  const photoKey = `${PHOTO_PREFIX}${e.zurueck}`;
  const photo = await photoLesen(p, photoKey);
  if (photo.werkzeug !== WERKZEUG || !Array.isArray(photo.angelegt)) refus(`REFUS : ${photoKey} n'est pas une photo de ${WERKZEUG}.`);
  const kv = await kvLesen(p, KEY);
  const liste = (kv && Array.isArray(kv.value)) ? kv.value : [];
  const weg = [], geaendert = [];
  for (const n of photo.angelegt) {
    const ist = liste.find((x) => x && x.id === n.id);
    if (!ist) continue;
    if (JSON.stringify(ist) !== JSON.stringify(n)) geaendert.push(n.id); else weg.push(ist);
  }
  console.log(`\nRETOUR depuis ${photoKey} (monde « ${e.weltKurz} ») : la photo ne contenait AUCUN des ${photo.angelegt.length} projets créés.`);
  for (const x of weg) console.log(`  − ${x.id} (${x.pnr}) serait retiré`);
  for (const id of geaendert) console.log(`  ! ${id} a été modifié depuis sa création : l'outil ne le retire pas (le retirer à l'écran, ou à la main)`);
  if (geaendert.length) refus("REFUS : un projet créé a été modifié depuis (Leitung ?) ; le retour écraserait ce travail. Rien n'est écrit.");
  if (!weg.length) refus("Rien à retirer : le monde est déjà à la photo.", 0);
  if (!e.anwenden) refus("\nRien n'a été écrit. Ajouter --akteur=<uuid> --anwenden pour appliquer le retour.", 0);
  const akteur = await akteurPruefen(p, e.akteur);
  const spur = spurBauen({ werkzeug: WERKZEUG, domaene: "projekte", aktion: "projekt_geloescht",
    ref: { photo: photoKey, ids: weg.map((x) => x.id) }, details: `Retour de ${WERKZEUG} : ${weg.length} projet(s) Offenbach retiré(s)`, grund: "Retour à la photo (--wiederherstellen)" });
  await spurProbe(p, akteur, spur);
  const aend = weg.map((x) => ({ teil: "", id: x.id, alt: x, neu: null }));
  await doAusfuehren(p, doBlock(akteur, [tuerAufruf("kv_zeilen_setzen", KEY, aend, { ids: weg.map((x) => x.id), grund: `Retour ${photoKey}` }, KEY)]));
  const nach = await kvLesen(p, KEY);
  const rest = ((nach && nach.value) || []).filter((x) => x && weg.some((w) => w.id === x.id));
  if (rest.length) refus(`ÉCHEC : ${rest.length} projet(s) encore présents après le retour.`, 1);
  console.log(`  · ${weg.length} projet(s) retiré(s) par kv_zeilen_setzen (relu)`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts: e.zurueck, werkzeug: WERKZEUG, photoKey });
  if (f) refus(`ÉCHEC : le retour EST fait, mais sa trace au Verlauf manque (${f}).`, 1);
  console.log("Retour fait.");
}

export async function main(argv, { sql = null, jetzt = () => new Date() } = {}) {
  const e = eingangPruefen(argv);
  const p = porteOeffnen(e.welt, sql);
  if (["baustellen", "soll", "ln-setup"].filter((m) => e.hatFlag(m)).length > 1) refus("REFUS : --baustellen, --soll et --ln-setup sont des gestes séparés. Rien n'est touché.");
  if (e.hatFlag("ln-setup")) return lnSetzen(p, e, { jetzt });
  if (e.hatFlag("baustellen")) return baustellenSetzen(p, e, { jetzt });
  if (e.hatFlag("soll")) return sollFuellen(p, e, { jetzt });
  if (e.zurueck) return wiederherstellen(p, e);
  const mitUpva = e.hatFlag("mit-upva");
  const ts = zeitstempel();
  const jetztIso = jetzt().toISOString();

  //  ① LE MONDE, lu (read only).
  const kv = await kvLesen(p, KEY);
  if (kv && !Array.isArray(kv.value)) refus(`REFUS : ${KEY} n'est pas une liste. Rien n'est touché.`);
  const liste = kv ? kv.value : [];
  const plan = projektePlan(liste, { jetzt: jetztIso, mitUpva });

  console.log(`\nMONDE « ${e.weltKurz} » : ${KEY} version ${kv ? kv.version : "(absente)"}, ${liste.length} projet(s)`);
  console.log(`  titres : ${mitUpva ? "AVEC « UPVA » (--mit-upva)" : "sans « UPVA » (complément 12 de la propriétaire)"}`);
  console.log(`  LV « Sicherungsleistungen 2027 » : ${LV.length} positions, ${(lvNettoCt() / 100).toFixed(2)} € net par Los`);
  for (const s of plan.schon) console.log(`  = ${s.pnr} existe déjà (${s.id})${s.abweichend.length ? ` — diffère sur : ${s.abweichend.join(", ")} (NON modifié)` : ""}`);
  for (const n of plan.neu) {
    const l = n.lose[0];
    console.log(`  + ${n.pnr} « ${n.titel} » (id ${n.id}) · Kunde ${n.kunde} · ln_modus ${n.ln_modus} · Zeitraum ${n.zeitraum.von}–${n.zeitraum.bis}`);
    console.log(`      Los ${l.id} (${l.kurz}, Projekt-Nr. ${l.projektNr}) · Bestell-Nr. ${l.bestellNr || "—"} · ${l.positionen.length} positions`);
  }
  for (const s of plan.stop) console.log(`  ! ${s}`);
  console.log("\n  RESTE VIDE (aucune valeur inventée) :");
  for (const x of LEER) console.log(`    · ${x}`);
  if (plan.stop.length) refus("\nREFUS : le monde porte déjà un projet ambigu (ci-dessus). Rien n'est touché.");
  if (!plan.neu.length) refus("\nRien à faire : les 4 projets existent déjà. Aucune écriture.", 0);
  if (!e.anwenden) refus("\nRien n'a été écrit. Ajouter --akteur=<uuid> --anwenden pour appliquer.", 0);

  //  ② ÉCRIRE : profil, trace à blanc, sauvegarde, photo, puis UNE transaction.
  const akteur = await akteurPruefen(p, e.akteur);
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const spur = spurBauen({ werkzeug: WERKZEUG, domaene: "projekte", aktion: "projekt_angelegt",
    ref: { photo: photoKey, ids: plan.neu.map((n) => n.id), pnr: plan.neu.map((n) => n.pnr) },
    details: `${plan.neu.length} projet(s) Offenbach (Infrago Büro, Nachtrag-Modell : 1 Los, LV 17 positions) ; photo ${photoKey}`,
    grund: "Ordre de la propriétaire du 03.12.2026 (4 chantiers Offenbach)" });
  await spurProbe(p, akteur, spur);
  const datei = sicherungSchreiben(`OFFENBACH-PROJEKTE-SAUVEGARDE-${e.weltKurz}-${ts}.json`, { am: jetztIso, welt: e.weltKurz, key: KEY, kv });
  console.log(`  sauvegarde fichier : ${datei}`);
  await photoSchreiben(p, photoKey, { am: jetztIso, welt: e.weltKurz, werkzeug: WERKZEUG, key: KEY, version: kv ? kv.version : null, angelegt: plan.neu });
  const aend = [...plan.neu.map(UNTERSCHIED),
    ...(kv ? [...new Set(plan.neu.flatMap((n) => bereich("p", n.titel, n.pnr, n.kunde)))].map((w) => ({ teil: "*waechter", id: w })) : [])];
  if (kv) for (const a of aend) a.basis_v = kv.version;
  await doAusfuehren(p, doBlock(akteur, [tuerAufruf("kv_zeilen_setzen", KEY, aend, null, KEY)]));

  //  ③ RELIRE.
  const nach = await kvLesen(p, KEY);
  const fehlt = plan.neu.filter((n) => !((nach && nach.value) || []).some((x) => x && x.id === n.id && x.ln_modus === "infrago_buero" && x.pnr === n.pnr));
  if (fehlt.length) refus(`ÉCHEC : ${fehlt.length} projet(s) absents à la relecture.`, 1);
  const zeilen = await p.lesen(`select count(*)::int as n from public.kv_zeilen where schluessel = ${'\'state:projekte\''} and eintrag_id in (${plan.neu.map((n) => `'${n.id}'`).join(", ")}) and daten is not null`);
  console.log(`  · ${plan.neu.length} projet(s) écrits par kv_zeilen_setzen (KV relu ; ${zeilen[0] ? zeilen[0].n : "?"} ligne(s) kv_zeilen)`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts, werkzeug: WERKZEUG, photoKey });
  console.log(`\nFait. Retour possible : node scripts/daten/${WERKZEUG}.mjs --welt=${e.weltKurz} --wiederherstellen=${ts} --akteur=${akteur} --anwenden`);
  if (f) refus(`ÉCHEC : les projets SONT écrits, mais la trace au Verlauf manque (${f}).`, 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await laufen(main, process.argv.slice(2)));
}
