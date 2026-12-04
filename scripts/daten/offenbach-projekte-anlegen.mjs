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
//  Codes : 0 plan imprimé / écrit / rien à faire ; 1 le monde a bougé ou une
//  écriture a échoué ; 2 arguments, accès ou données en cause, rien n'est touché.
// ============================================================
import { pathToFileURL } from "node:url";
import { bereich } from "../../src/lib/umzug/zeileA.js";
import { eingangPruefen, porteOeffnen, akteurPruefen, kvLesen, sicherungSchreiben, photoSchreiben, photoLesen,
  tuerAufruf, doBlock, doAusfuehren, spurBauen, spurProbe, spurSchreiben, laufen, refus, zeitstempel } from "./_daten.mjs";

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
