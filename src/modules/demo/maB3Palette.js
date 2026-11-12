// B3 · DONNÉES de la démo « palette » (Tank, Material, Meine Woche, véhicule de MA-13) : celles des images de le propriétaire.
// Dossier modules/demo (dispensé du contrôle des écritures de l'app, comme les autres semis) : jamais lu par l'app ;
// seul le fragment ../maB3/seedPalette.maB3.js (DEV, ?welt=palette) l'importe.
// Les écritures passent par les dépôts du mode démo (storage en mémoire), jamais par un SQL.
// B3 · données de démonstration LOCALES (?dev=ma, mode démo) = celles des images de la palette de le propriétaire
// (maquettes/palette/ecrans/tank.png). Écrites par les magasins du dépôt (state:fuelreq), jamais par un SQL.
import { sSet, sGet, setDemo } from "../../lib/storage.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";

const MA = "ma-13";
const tag = (iso) => iso;
const A = (id, nummer, extra) => ({ id, nummer, maId: MA, name: "MA-13", hinRueck: true, ...extra });

/** Tank : 6 Anfragen, 2 Belege manquants (7 j et 3 j), Konto −3,20 €. */
// FIX-HEUTE (DÉCIDÉ A 17:17Z) : KA-118 versé le So. 01.11 07:45 (Berlin) — l'heure de 2b (seedPalette.tank.js) —
// pour que heute-frei (dim. 08.11) dise « Tankbeleg seit einer Woche offen · seit 7 Tagen » en DRINGEND comme l'image ;
// l'Anfrage, posée la veille (31.10, comme chez 2b). Aux autres moments, l'écart d'un jour est le T5 du TABLEAU.
export const KA118_VERSANDT = "2026-11-01T06:45:00Z";
export async function seedTank() {
  const anfragen = [
    A("ka-124", "KA-124", { status: "eingereicht", besonderheit: false, createdAt: "2026-11-06T07:12:00Z", schichtInfo: { baustelle: "BS-014 · Nordring", datum: "06.11.2026", uhrzeit: "07:00 – 16:00" }, kmBerechnet: 80, betragVorschlag: 14.77 }),
    A("ka-121", "KA-121", { status: "angenommen", besonderheit: true, besonderheitGrund: "Werkstatt", motiv: "werkstatt", werkstattTermin: { art: "inspektion", fahrzeugId: "FZ-07", zeitpunkt: "nach_schichtende" }, createdAt: "2026-11-06T07:10:00Z", kmBerechnet: 228, betragVorschlag: 42, betragFreigegeben: 42 }),
    A("ka-118", "KA-118", { status: "angenommen", besonderheit: false, createdAt: "2026-10-31T15:10:00Z", schichtInfo: { baustelle: "BS-021 · Hafenblock", datum: "02.11.2026", uhrzeit: "07:00 – 15:30" }, kmBerechnet: 352, betragVorschlag: 64.97, betragFreigegeben: 68.4 }),
    A("ka-109", "KA-109", { status: "beleg_erhalten", besonderheit: false, createdAt: "2026-10-27T06:02:00Z", schichtInfo: { baustelle: "BS-021 · Hafenblock", datum: "27.10.2026", uhrzeit: "07:00 – 15:30" }, kmBerechnet: 298, betragVorschlag: 55.04, betragFreigegeben: 55.1 }),
    A("ka-102", "KA-102", { status: "abgeschlossen", besonderheit: true, besonderheitGrund: "Materialabholung", createdAt: "2026-10-22T06:45:00Z", kmBerechnet: 101, betragVorschlag: 18.13, betragFreigegeben: 18.6 }),
    A("ka-097", "KA-097", { status: "abgelehnt", besonderheit: true, besonderheitGrund: "Fahrt für das Büro", createdAt: "2026-10-19T07:00:00Z", kmBerechnet: 122, betragVorschlag: 22.4, ablehnungsgrund: "Die Fahrt wurde schon mit KA-095 abgerechnet." }),
  ];
  const T = (id, anfrageId, betrag, gesendetAm) => ({ id, anfrageId, maId: MA, betrag, gesendetAm, createdAt: gesendetAm });
  await sSet(FUELREQ_KEY, {
    anfragen,
    transaktionen: [T("t-121", "ka-121", 42, "2026-11-04T09:00:00Z"), T("t-118", "ka-118", 68.4, KA118_VERSANDT), T("t-109", "ka-109", 55.1, "2026-10-28T09:00:00Z"), T("t-102", "ka-102", 18.6, "2026-10-23T09:00:00Z")],
    belege: [
      { id: "b-121", transaktionId: "t-121", status: "fehlt", betragGesendet: 42, verbuchtDifferenz: 0, createdAt: "2026-11-04T09:00:00Z" },
      { id: "b-118", transaktionId: "t-118", status: "fehlt", betragGesendet: 68.4, verbuchtDifferenz: 0, createdAt: KA118_VERSANDT },
      { id: "b-109", transaktionId: "t-109", status: "eingereicht", dateiId: "d-109", dateien: ["d-109"], belegBetrag: 51.9, betragGesendet: 55.1, verbuchtDifferenz: -3.2, createdAt: "2026-10-29T09:00:00Z" },
      { id: "b-102", transaktionId: "t-102", status: "geprueft", dateiId: "d-102", dateien: ["d-102"], belegBetrag: 18.6, betragGesendet: 18.6, verbuchtDifferenz: 0, createdAt: "2026-10-24T09:00:00Z" },
    ],
    bewegungen: [
      { id: "bw-1", maId: MA, betrag: -3.2, grund: "tankbeleg_differenz", createdAt: "2026-10-29T09:00:00Z" },
      { id: "bw-2", maId: MA, betrag: -4.5, grund: "tankbeleg_differenz", createdAt: "2026-09-30T09:00:00Z" },
      { id: "bw-3", maId: MA, betrag: 4.5, grund: "lohnabzug", createdAt: "2026-09-30T10:00:00Z" },
    ],
    konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
    verbrauchRegeln: { wegToleranzProzent: 5 },   // Weg-Toleranz 5 % (les images) : 76 km aller → 152 km · 28,05 €
  });
  return tag(MA);
}

// FIX-TANK 08.11 (source du « same key » trouvé par FIX-HEUTE 5b12) : le semis remplaçait globalThis.Date pendant ses
// écritures, et un écran qui rendait à ce moment-là lisait une fausse date (Heute « Ab morgen », 13 cases). Plus AUCUNE
// substitution globale : les dépôts écrivent avec l'horloge du monde, puis le magasin Material est ré-horodaté. Un horodatage
// (chaîne ISO ou nombre en ms) prend l'heure de l'image s'il tombe dans [t0, t1] ET s'il est NÉ pendant l'écriture : absent
// ou différent avant (comparaison par id dans les listes). Ainsi, sous une horloge figée (Playwright), ce qui existait avant
// garde son heure. Même résultat qu'avant dans state:material. Le journal (state:eventlog_*) garde l'heure réelle du semis :
// aucun écran MA ne le lit. Banc : src/__tests__/fix-tank/saat-uhr-lokal.test.js.
const ISO_Z = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const stempelZeit = (w) => (typeof w === "string" && ISO_Z.test(w) ? Date.parse(w) : typeof w === "number" && w >= 1e12 ? w : null);
/** `nach` avec l'heure `ziel` sur chaque horodatage né entre `vor` et `nach` dans [t0, t1] (même forme : chaîne ISO ou nombre). */
export function umstempeln(nach, vor, t0, t1, ziel) {
  const t = stempelZeit(nach);
  if (t != null) return t >= t0 && t <= t1 && nach !== vor ? (typeof nach === "number" ? ziel : new Date(ziel).toISOString()) : nach;
  if (Array.isArray(nach)) {
    const alt = Array.isArray(vor) ? vor : [];
    const perId = new Map(alt.filter((x) => x && typeof x === "object" && x.id != null).map((x) => [x.id, x]));
    return nach.map((x, i) => umstempeln(x, x && typeof x === "object" && x.id != null ? perId.get(x.id) : alt[i], t0, t1, ziel));
  }
  if (nach && typeof nach === "object") {
    const alt = vor && typeof vor === "object" && !Array.isArray(vor) ? vor : {};
    const o = {}; for (const [k, v] of Object.entries(nach)) o[k] = umstempeln(v, alt[k], t0, t1, ziel); return o;
  }
  return nach;
}
/** Les écritures de `fn` portent l'heure de l'image `iso` dans state:material, sans toucher à l'horloge globale. */
async function mitStempel(iso, fn) {
  const { MATERIAL_KEY } = await import("../material/repository.js");
  const vor = await sGet(MATERIAL_KEY, null);
  const t0 = Date.now();
  const r = await fn();
  const t1 = Date.now();
  const M = await sGet(MATERIAL_KEY, null);
  if (M) await sSet(MATERIAL_KEY, umstempeln(M, vor, t0, t1, Date.parse(iso)));
  return r;
}

/** Material : 4 Positionen bei dir (8 Teile, 2 Baustellen), 1 Übergabe am Einsatzort, Verlauf (mitgenommen / Rückgabe akzeptiert / abgelehnt). */
export async function seedMaterial() {
  const { materialRepository } = await import("../material/repository.js");
  const NAME = "MA-13";
  const art = (name, kategorie, gruppe, einheit = "Stück") => materialRepository.inventarSpeichern({ rolle: "material", name, kategorie, gruppe, einheit, bestand: 30, preis: 10 });   // « gruppe » = die Zeile unter dem Namen (material.png : Beleuchtung / Warnmittel / Kommunikation / Absperrung)
  const raus = (a, menge, baustelle, extra = {}) => materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", menge, baustelle, wer: NAME, empfaenger: NAME, empfaengerId: MA, ...extra });
  const lampe = await art("Handlampe", "werkzeug", "Beleuchtung"), horn = await art("Signalhorn", "signalmittel", "Warnmittel"), funk = await art("Funkgerät", "sonstiges", "Kommunikation");
  const gitter = await art("Absperrgitter", "absperrung", "Absperrung"), kabel = await art("Kabeltrommel 25 m", "werkzeug", "Werkzeug & Geräte"), bake = await art("Absperrbake", "absperrung", "Absperrung");
  { // Les codes d'étiquette de l'image (material.png), FIGÉS : sans cela M-xxxxxx se tire de l'id (aléatoire) à chaque chargement.
    const { sGet: lies, sSet: schreibe } = await import("../../lib/storage.js"); const { MATERIAL_KEY } = await import("../material/repository.js");
    const FIX = { [lampe.id]: "4F7K2Q", [horn.id]: "9P3W1X", [funk.id]: "2R8T5Z", [gitter.id]: "3V6B9J", [bake.id]: "7C4D9E", [kabel.id]: "6N2M8S" };
    const M = await lies(MATERIAL_KEY, null);
    await schreibe(MATERIAL_KEY, { ...M, inventar: (M.inventar || []).map((a) => (FIX[a.id] ? { ...a, qrKennung: FIX[a.id] } : a)) });
  }
  // Daten wie auf material.png : Handlampe / Signalhorn Mo. 02.11. 06:20, Funkgerät Fr. 06.11. 06:40, Absperrgitter seit 28.10. mit Rückgabe bis Fr. 13.11.
  await mitStempel("2026-11-02T05:20:00Z", async () => { await raus(lampe, 2, "BS-014"); await raus(horn, 1, "BS-014"); });
  await mitStempel("2026-11-06T05:40:00Z", () => raus(funk, 1, "BS-014", { einheitNr: 7 }))   // « M-2R8T5Z-007 » : Einzel-QR Nr. 7;
  await mitStempel("2026-10-28T08:00:00Z", () => raus(gitter, 4, "BS-007", { rueckgabeBis: "2026-11-13T12:00:00Z" }));
  for (const [ok, grund] of [[true, "neues Foto"], [false, "Foto unscharf, bitte erneut senden"]]) {
    const wann = ok ? "2026-11-05T08:10:00Z" : "2026-11-04T14:40:00Z";   // Do. 05.11. 09:10 / Mi. 04.11. 15:40 (Berlin)
    await mitStempel(wann, async () => {
      await raus(kabel, 1, "BS-021");
      const rg = await materialRepository.rueckgabeEinreichen({ artikelId: kabel.id, baustelle: "BS-021", menge: 1, maId: MA, maName: NAME, fotoId: "foto-" + grund.length, fotoName: "r.jpg" });
      await materialRepository.rueckgabeEntscheiden({ id: (rg.rueckgabe || rg).id, status: ok ? "akzeptiert" : "abgelehnt", wer: "MA-5", notiz: grund, rolle: "material" });
    });
  }
  // material.png : « Absperrgitter · 8 Stück — Do., 03.11. 16:10 · BS-021 · Prüfer: MA-5 · Rückgabe akzeptiert » (eine andere Position als die 4 Stück auf BS-007)
  await mitStempel("2026-11-03T14:10:00Z", async () => {
    await raus(gitter, 8, "BS-021");
    const rg = await materialRepository.rueckgabeEinreichen({ artikelId: gitter.id, baustelle: "BS-021", menge: 8, maId: MA, maName: NAME, fotoId: "foto-gitter8", fotoName: "g.jpg" });
    await materialRepository.rueckgabeEntscheiden({ id: (rg.rueckgabe || rg).id, status: "akzeptiert", wer: "MA-5", notiz: "", rolle: "material" });
  });
  { // l'image ne montre, pour la Kabeltrommel, que les deux lignes de Prüfung (pas les deux sorties qui les précèdent)
    const { sGet: lies, sSet: schreibe } = await import("../../lib/storage.js"); const { MATERIAL_KEY } = await import("../material/repository.js");
    const M = await lies(MATERIAL_KEY, null);
    if (M && Array.isArray(M.bewegungen)) await schreibe(MATERIAL_KEY, { ...M, bewegungen: M.bewegungen.filter((b) => !((b.artikelId === kabel.id || (b.artikelId === gitter.id && b.baustelle === "BS-021")) && b.typ === "ausgabe")) });
  }
  { // « zurück bis Fr., 13.11. » : die Rückgabefrist legt die Materialwirtschaft auf die Ausgabe (MT-04) — im Demo-Magazin direkt gesetzt
    const { sGet: lies, sSet: schreibe } = await import("../../lib/storage.js"); const { MATERIAL_KEY } = await import("../material/repository.js");
    const M = await lies(MATERIAL_KEY, null);
    if (M && Array.isArray(M.bewegungen)) await schreibe(MATERIAL_KEY, { ...M, bewegungen: M.bewegungen.map((b) => (b.artikelId === gitter.id && b.typ === "ausgabe" ? { ...b, rueckgabeBis: "2026-11-13T12:00:00Z" } : b)) });
  }
  await sSet("file:foto-ablage-lkw7", { name: "Ablage-LKW7.svg", type: "image/svg+xml",   // V-16 (Vidéo MA, 11.11) : le fotoId semé n'avait AUCUN fichier — « Foto ansehen » à l'aperçu, « ⚠ Foto nicht verfügbar » au détail
    data: "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="#d9dde2"/><rect x="90" y="190" width="720" height="250" rx="18" fill="#263646"/><rect x="150" y="150" width="70" height="40" fill="#c43c2c"/><rect x="250" y="150" width="70" height="40" fill="#eef2f5"/><rect x="350" y="150" width="70" height="40" fill="#c43c2c"/><circle cx="230" cy="460" r="48" fill="#111"/><circle cx="670" cy="460" r="48" fill="#111"/><text x="450" y="560" text-anchor="middle" font-family="Arial" font-size="32" fill="#263646">LKW 7 · Ladefläche hinten · Demo</text></svg>') });
  await materialRepository.bewegungBuchen({ artikelId: bake.id, typ: "ausgabe", menge: 6, baustelle: "BS-014", wer: "Lager Süd · MA-5", empfaenger: NAME, empfaengerId: MA,
    uebergabeArt: "depot", zustand: "einsatzbereit", fotoId: "foto-ablage-lkw7", notiz: "Liegen auf LKW 7, Ladefläche hinten." });
  { // Ids de position STABLES : l'id aléatoire (uuid) entre dans le lien profond du QR (matDeepLink(a.id, …)) — la matrice changeait à chaque chargement.
    // Tout le magasin est réécrit d'un trait (inventaire, mouvements, rendus, audit) : une id ne reste nulle part dans l'ancienne forme.
    const { sGet: lies, sSet: schreibe } = await import("../../lib/storage.js"); const { MATERIAL_KEY } = await import("../material/repository.js");
    const NEU = { [lampe.id]: "mat-palette-handlampe", [horn.id]: "mat-palette-signalhorn", [funk.id]: "mat-palette-funkgeraet", [gitter.id]: "mat-palette-absperrgitter", [kabel.id]: "mat-palette-kabeltrommel", [bake.id]: "mat-palette-absperrbake" };
    let t = JSON.stringify(await lies(MATERIAL_KEY, null));
    for (const [alt, neu] of Object.entries(NEU)) t = t.split(alt).join(neu);
    await schreibe(MATERIAL_KEY, JSON.parse(t));
  }
  return MA;
}

export const DEMO_START = "Lindenallee 8, 67346 Speyer";
export const DEMO_PREIS = 1.85;

/** Le véhicule de l'image (XX-JB 107, 9,5 l/100 km) est celui de MA-13 : useVerbrauchsWochen le choisit par mitarbeiterId.
 *  La Zuordnung exige un Führerschein : une fiche de démonstration est posée dans le magasin Fuhrpark (démo seulement). */
async function fahrzeugMa13(fuhrparkRepository, FUHRPARK_KEY, fz) {
  const S = (await sGet(FUHRPARK_KEY, null)) || {};
  await sSet(FUHRPARK_KEY, { ...S, fuehrerscheine: { ...(S.fuehrerscheine || {}), [MA]: { nummer: "DEMO-0001", gueltigBis: "2030-01-01" } } });
  await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: MA, mitarbeiterName: "MA-13", akteur: "demo", rolle: "master" });
}

/** Meine Woche (Tank) : une Schicht « Du fährst » cette semaine, 76 km aller, 9,5 l/100 km, 1,85 €/l, tolérance 5 % → 152 km · 28,05 €. */
export async function seedWoche() {
  const { planungRepository } = await import("../../data/repositories/planung.js");
  const { matrixSchreiben, MATRIX_ART } = await import("../einsatzsteuerung/logic.js");
  const { DISTANZ_KEY } = await import("../einsatzsteuerung/repository.js");
  const { fuhrparkRepository } = await import("../fuhrpark/repository.js");
  const { kraftstoffRepository } = await import("../kraftstoff/repository.js");
  const { weekTagFor } = await import("../../lib/dates.js");
  const montag = new Date("2026-11-09T12:00:00"); // les images de la palette : Mo., 09.11.2026 (KW 46)
  const tag = weekTagFor(montag);
  const iso = montag.toISOString().slice(0, 10);
  const BAU = "Hafenblock 3, 67059 Ludwigshafen";
  const leer = {};
  const tagX = { gemeldet: "MA-13", maId: MA, auto: "X", funktion: "SAKRA" };
  const week = { tag, monday: iso, blocks: [{ titles: ["BS-021 · Hafenblock", "", "", "", "", "", ""], addr: BAU,
    days: [{ uhrzeit: "07:00-15:30", status: "Erfolgreich" }, leer, leer, leer, leer, leer, leer], pers: [{ perDay: [tagX, {}, {}, {}, {}, {}, {}] }] }] };
  await planungRepository.writeWeek(tag, week);
  await planungRepository.writeIndex([tag]);
  await sSet(DISTANZ_KEY, { eintraege: matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: DEMO_START, nach: BAU }, { km: 76, lage: "berechnet", quelle: "demo", am: iso }) });
  const fz = await fuhrparkRepository.speichern({ kennzeichen: "XX-JB 107", name: "VW Crafter", typ: "auto", verbrauch: 9.5, rolle: "master" });
  { const { FUHRPARK_KEY } = await import("../fuhrpark/repository.js"); await fahrzeugMa13(fuhrparkRepository, FUHRPARK_KEY, fz).catch((e) => console.error("seedPalette.maB3 fuhrpark", e && e.message)); }
  await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 5, akteur: "demo", rolle: "master" });
  return tag;
}


// Les adresses telles que le plan KW 46 du monde palette les porte (maDesign2/seedPalette.plan.js) — paire de REPLI seulement :
// avec un monde, seedAlles reçoit les paires lues dans le plan (weltPaare). V-12 (Vidéo MA, 11.11) : exactes (rue + numéro + ville,
// adresseGenau n°76), fictives ; les mêmes chaînes sont proposées à M1.c-ma2 pour le plan et le profil.
export const WELT_START = "Depotweg 2, 76131 Karlsruhe", WELT_BAU = "Hafenstraße 3, 67059 Ludwigshafen";
export const BAU_PALETTE = "Hafenblock 3, 67059 Ludwigshafen";
export const MA_PALETTE = MA;

/** Alles, was das Fragment nach dem Hochfahren der App sät (die App schaltet den Demo-Modus erst bei ihrem ersten Render, und setDemo löscht, was die Demo vorher schrieb). */
export async function seedAlles(paare = null) {
  setDemo(true);
  { // Le fragment Heute (ma-design) pose AUSSI state:material (6 postes, 1 Übergabe) : un seul magasin pour deux images différentes.
    // L'écran Material doit montrer SON image (4 positions, 8 pièces, 2 chantiers, Absperrbake 6) : on repart d'un magasin vide.
    const { MATERIAL_KEY } = await import("../material/repository.js");
    const M = (await sGet(MATERIAL_KEY, null)) || {};
    await sSet(MATERIAL_KEY, { ...M, inventar: [], bewegungen: [], rueckgaben: [] });
  }
  await seedTank(); await seedMaterial();
  const { matrixSchreiben, MATRIX_ART } = await import("../einsatzsteuerung/logic.js");
  const { DISTANZ_KEY } = await import("../einsatzsteuerung/repository.js");
  // Les Fahrten du plan du MONDE (départ de MA-13 → adresse du chantier), 76 km aller : la paire se LIT dans le monde (fragment), jamais en dur
  // (l'arbre d'intégration porte une autre adresse que la coque) ; sans paires données, celles de la coque.
  const PAARE = paare && paare.length ? paare : [{ von: WELT_START, nach: WELT_BAU }];
  await sSet(DISTANZ_KEY, { eintraege: PAARE.reduce((m, p) => matrixSchreiben(m, { art: MATRIX_ART.MA_BAU, von: p.von, nach: p.nach }, { km: 76, lage: "berechnet", quelle: "demo", am: "2026-11-09" }), {}) });
  const { fuhrparkRepository } = await import("../fuhrpark/repository.js");
  const { FUHRPARK_KEY } = await import("../fuhrpark/repository.js");
  const fz = await fuhrparkRepository.speichern({ kennzeichen: "XX-JB 107", name: "VW Crafter", typ: "auto", verbrauch: 9.5, rolle: "master" });
  await fahrzeugMa13(fuhrparkRepository, FUHRPARK_KEY, fz).catch((e) => console.error("seedPalette.maB3 fuhrpark", e && e.message));
  const { queryClient } = await import("../../data/queryClient.js"); await queryClient.invalidateQueries();   // les écrans déjà montés relisent
}
