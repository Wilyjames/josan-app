// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — INTÉRIEUR « MATERIAL » (clé planspiel:innen_material_1218, AUS par défaut).
//  Cliquer le Lager ouvre ses articles, chaque pièce par numéro d'inventaire, les Übergaben en cours, les Rückgaben à
//  contrôler, les « nicht erhalten », les pertes et dommages, la consommation par Schicht.
//  Module PUR (contrat : ./_innen.js). Aucune importation de données.
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · uebersicht  = materialRepository.uebersicht()  (src/modules/material/repository.js ; useMaterial de hooks.js) :
//                   LUS : inventar, bewegungen, rueckgaben, nichtErhalten, verbrauch. JAMAIS : preis (aucun prix, aucun montant), audit.
//   · baustellen  = les Baustellen des Stammdaten [{ id, name }] : nom écrit sur la Bewegung → baustelleId.
//   · mitarbeiter = les Mitarbeiter des Stammdaten [{ id, name }] : le nom pour le bureau (règle des noms : _innen.js#namenRegel).
//   · signale     = la file des signaux de la Lage : [{ code|regel|typ, artikelId?, objektId? }].
//   · verwaltung  = PSA & Kleidung, tel que l'écran psakleidung le lit (useVerwaltung de src/modules/verwaltung ; KV
//                   state:verwaltung) : LUS : psaArtikel [{ id, name, kategorie, groesse, bestand, mindest, einheit,
//                   ausgabeBuchungen: { <remise>: { menge, abgebucht, zurueck } } }] et psaBestellungen [{ id, artikelId,
//                   menge, status, datum }]. JAMAIS : betrag (prix), lieferant, notiz, ni la remise à une personne
//                   (psaAusgaben : nom + taille = interdit, COORD 18.12 19:58). Les sorties et les tailles sont AGRÉGÉES.
//  Droits par section : la partie Lager exige un écran material/matverfolgung, la partie PSA l'écran psakleidung.
//  Aucune adresse, aucune ville.
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel, nurSelbst, bueroSicht, baustellenIndex,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag,
} from "./_innen.js";
import { artikelStand, bewegungenJeArtikel } from "../../../material/logic.js"; import { mitKw, standTag } from "./_kw.js";   // la semaine (option kw, ordre COORD 22:52)

export const DOMAENE = "material";
export const INNEN_MATERIAL_SCHALTER = "planspiel:innen_material_1218";
export const INNEN_SCHLUESSEL = INNEN_MATERIAL_SCHALTER;
export const ANSICHTEN = Object.freeze(["material", "matverfolgung", "psakleidung"]);
const LAGER_SICHTEN = ["material", "matverfolgung"];
export const QUELLEN = Object.freeze(["uebersicht", "verwaltung", "baustellen", "mitarbeiter", "signale"]);

export const ABLAUF_IDS = Object.freeze([
  "material_ablauf_katalog", "material_ablauf_baustellen_qr", "material_ablauf_ausgabe", "material_ablauf_ma_uebernahme",
  "material_ablauf_ma_selbstbedienung", "material_ablauf_uebergabe_nachsorge", "material_ablauf_ma_rueckgabe",
  "material_ablauf_rueckgabe_pruefung", "material_ablauf_verlust", "material_ablauf_verbrauch", "material_ablauf_miete",
  "material_ablauf_austritt", "d1_app_material_planen", "d1_app_material_woche", "d1_app_material_lager",
  "d1_app_ma_material_nicht_erhalten", "d1_ma_b3_material_uebergabe", "d4_verwaltung_psa_bestand", "d4_verwaltung_psa_ausgabe",
]);

export const SIGNALE = Object.freeze({
  material_nicht_bereit: "Material nicht bereit",
  material_rueckgabe_ueberfaellig: "Rückgabe überfällig",
  material_nicht_erhalten: "Material nicht erhalten",
  material_bestand_niedrig: "Bestand niedrig",
  material_rueckgabe_pruefung: "Rückgabe zu prüfen",
  material_uebergabe_fehlgeschlagen: "Übergabe fehlgeschlagen",
  material_verlust_ma: "Verlust gemeldet",
  material_verbrauch_abweichend: "Verbrauch weicht ab",
});

const SCHIRME = [
  [/^src\/modules\/material\/components\/MaterialVerfolgung/, { view: "matverfolgung" }],
  [/^src\/modules\/material\/components\/MaterialMaBereich/, { ma: "material" }],
  [/^src\/modules\/material\//, { view: "material" }],
  [/^src\/modules\/maB3\//, { ma: "material" }],
  [/^src\/modules\/verwaltung\//, { view: "psakleidung" }],
  [/./, null],
];

const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : NICHT_GELESEN);
const RUECKGABE_TEXT = Object.freeze({ pruefung: "wird geprüft", akzeptiert: "angenommen", abgelehnt: "abgelehnt" });
const EINHEIT_TEXT = Object.freeze({ ausgabe: "ausgegeben", rueckgabe: "im Lager", verlust: "verloren", schaden: "defekt", defekt_erledigt: "erledigt" });

/** L'état d'une Ausgabe : Übergabe offen / angenommen / teilweise / abgelehnt / fehlgeschlagen / storniert. */
function ausgabeZustand(b) {
  if (b.storniert) return ["storniert", "storniert"];
  if (b.fehlgeschlagen) return ["fehlgeschlagen", "nicht angekommen"];
  const a = txt(b.annahme);
  if (!a) return ["offen", "Übergabe offen"];
  if (a === "voll") return ["angenommen", "angenommen"];
  if (a === "teilweise") return ["teilweise", "teilweise angenommen"];
  if (a === "abgelehnt") return ["abgelehnt", "abgelehnt"];
  return [a, a];
}

function lesenInnenMaterialOhneKw(quellen = {}, { profil = null, heute = null, rechte = null, selbst = null } = {}) {
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  const lagerRecht = darfInnen(rechte, LAGER_SICHTEN), psaRecht = darfInnen(rechte, ["psakleidung"]);
  const U = lagerRecht && istObj(q.uebersicht) && !istFehler(q.uebersicht) ? q.uebersicht : null;
  const V = psaRecht && istObj(q.verwaltung) && !istFehler(q.verwaltung) && Array.isArray(q.verwaltung.psaArtikel) ? q.verwaltung : null;
  const nichtGelesen = [];
  if (!lagerRecht) nichtGelesen.push({ id: "uebersicht", text: "uebersicht: kein Recht auf das Lager." });
  else if (!U) nichtGelesen.push(nichtGelesenEintrag("uebersicht"));
  if (!psaRecht) nichtGelesen.push({ id: "verwaltung", text: "verwaltung: kein Recht auf PSA & Kleidung." });
  else if (!V) nichtGelesen.push(nichtGelesenEintrag("verwaltung"));
  const bauId = baustellenIndex(q.baustellen);
  if (!bauId) nichtGelesen.push(nichtGelesenEintrag("baustellen"));
  if (!Array.isArray(q.mitarbeiter)) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));

  const objekte = [], links = [];
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const sicht = nurSelbst(profil, selbst), team = bueroSicht(profil);   // M9 : un Mitarbeiter ne voit que SES Ausgaben, Verluste, Rückgaben
  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, U ? [] : null]));
  const add = (ab, id) => { const l = imAblauf.get(ab); if (l && !l.includes(id)) l.push(id); };
  const zuBaustelle = (von, name, art) => { const b = txt(name) && bauId ? bauId(name) : null; if (b) links.push({ von, nach: `baustelle:${b}`, art }); };
  const zuMa = (von, maId, art, name) => { if (!txt(maId) || !sicht(maId)) return; links.push({ von, nach: `mitarbeiter:${txt(maId)}`, art }); N.add(maId, name); };
  const artikelIds = new Set();
  const unterMindest = [], teilVon = U && Array.isArray(U.bewegungen) ? bewegungenJeArtikel(U.bewegungen) : null;

  for (const a of liste(U && U.inventar)) {
    if (!istObj(a) || !txt(a.id) || a.geloescht) continue;
    const id = `artikel:${txt(a.id)}`;
    artikelIds.add(txt(a.id));
    const bestand = zahl(a.bestand), mindest = zahl(a.mindest);
    // A4 23.12 (COORD2) : le LIBRE au Lager contre le Mindestbestand, comme l'écran Material (artikelStand) — jamais le total. Mouvements pas lus : rien n'est affirmé.
    const frei = typeof bestand === "number" && teilVon ? artikelStand(a, teilVon(a.id)).imLager : NICHT_GELESEN;
    const niedrig = typeof frei === "number" && typeof mindest === "number" && frei < mindest;
    objekte.push({ id, art: "artikel", titel: txt(a.name) || "Artikel",
      zustand: niedrig ? "niedrig" : typeof bestand === "number" ? "vorhanden" : NICHT_GELESEN,
      zustandText: niedrig ? "unter Mindestbestand" : typeof bestand === "number" ? "vorrätig" : leer(bestand, a, "bestand"),
      stand: txt(a.updatedAt || a.createdAt) || NICHT_GELESEN,
      werte: { kategorie: leer(txt(a.kategorie), a, "kategorie"), bestand: leer(bestand, a, "bestand"), mindest: leer(mindest, a, "mindest"), einheit: leer(txt(a.einheit), a, "einheit") },
      frei, innen: null });   // `frei` hors de `werte` : la vue générique se compare à l'octet
    if (niedrig) unterMindest.push(id);
  }

  // Chaque pièce par numéro d'inventaire : son dernier mouvement dit où elle est.
  const einheitLetzte = new Map();
  const bew = liste(U && U.bewegungen).filter((b) => istObj(b) && txt(b.id))
    .sort((x, y) => txt(x.ts || x.createdAt).localeCompare(txt(y.ts || y.createdAt)) || txt(x.id).localeCompare(txt(y.id)));
  for (const b of bew) {
    const typ = txt(b.typ), id = `bewegung:${txt(b.id)}`;
    if (b.einheitNr != null && txt(b.artikelId) && !b.storniert && EINHEIT_TEXT[typ]) einheitLetzte.set(`${txt(b.artikelId)}#${txt(b.einheitNr)}`, b);
    if (!team && !sicht(b.empfaengerId)) continue;   // M9 : le mouvement d'un autre (ou sans personne) ne sort pas pour un Mitarbeiter
    if (typ === "ausgabe") {
      const [z, zt] = ausgabeZustand(b);
      objekte.push({ id, art: "ausgabe", titel: "Ausgabe", zustand: z, zustandText: zt, stand: txt(b.ts || b.createdAt) || NICHT_GELESEN,
        werte: { menge: leer(zahl(b.menge), b, "menge"), einheitNr: leer(b.einheitNr, b, "einheitNr") }, innen: null });
      if (txt(b.artikelId)) links.push({ von: id, nach: `artikel:${txt(b.artikelId)}`, art: "artikel" });
      zuBaustelle(id, b.baustelle, "fuer_baustelle");
      zuMa(id, b.empfaengerId, "empfaenger", b.empfaenger);
      if (z === "offen") { add("material_ablauf_ma_uebernahme", id); add("d1_ma_b3_material_uebergabe", id); }
      if (z === "teilweise" || z === "abgelehnt" || z === "fehlgeschlagen") add("material_ablauf_uebergabe_nachsorge", id);
    } else if (typ === "verlust" || typ === "schaden") {
      objekte.push({ id, art: typ, titel: typ === "verlust" ? "Verlust" : "Schaden", zustand: b.storniert ? "storniert" : typ === "verlust" ? "verloren" : "defekt",
        zustandText: b.storniert ? "storniert" : typ === "verlust" ? "verloren" : "defekt", stand: txt(b.ts || b.createdAt) || NICHT_GELESEN,
        werte: { menge: leer(zahl(b.menge), b, "menge"), einheitNr: leer(b.einheitNr, b, "einheitNr") }, innen: null });
      if (txt(b.artikelId)) links.push({ von: id, nach: `artikel:${txt(b.artikelId)}`, art: "artikel" });
      zuBaustelle(id, b.baustelle, "auf_baustelle");
      zuMa(id, b.empfaengerId, "traeger", b.empfaenger);
    }
  }
  for (const [k, b] of einheitLetzte) {
    const id = `einheit:${k}`, typ = txt(b.typ);
    objekte.push({ id, art: "einheit", titel: `Inventar-Nr. ${txt(b.einheitNr)}`, zustand: typ, zustandText: EINHEIT_TEXT[typ] || typ,
      stand: txt(b.ts || b.createdAt) || NICHT_GELESEN, werte: { einheitNr: b.einheitNr }, innen: null });
    links.push({ von: id, nach: `artikel:${txt(b.artikelId)}`, art: "stueck_von" });
    if (typ === "ausgabe") { zuBaustelle(id, b.baustelle, "auf_baustelle"); zuMa(id, b.empfaengerId, "bei", b.empfaenger); }
  }

  for (const r of liste(U && U.rueckgaben)) {
    if (!istObj(r) || !txt(r.id) || (!team && !sicht(r.maId))) continue;
    const id = `rueckgabe:${txt(r.id)}`, st = txt(r.status) || NICHT_GELESEN;
    objekte.push({ id, art: "rueckgabe", titel: "Rückgabe", zustand: st, zustandText: RUECKGABE_TEXT[st] || st,
      stand: txt(r.createdAt) || NICHT_GELESEN, werte: { menge: leer(zahl(r.menge), r, "menge"), zustand: leer(txt(r.zustand), r, "zustand") }, innen: null });
    if (txt(r.artikelId)) links.push({ von: id, nach: `artikel:${txt(r.artikelId)}`, art: "artikel" });
    zuBaustelle(id, r.baustelle, "von_baustelle");
    zuMa(id, r.maId, "zurueckgegeben_von", r.maName);
    if (st === "pruefung") add("material_ablauf_rueckgabe_pruefung", id);
  }

  for (const m of liste(U && U.nichtErhalten)) {
    if (!istObj(m) || !txt(m.id || m.schluessel) || (!team && !sicht(m.maId))) continue;
    const id = `nichterhalten:${txt(m.id || m.schluessel)}`;
    objekte.push({ id, art: "nichterhalten", titel: "Material nicht erhalten", zustand: m.zurueckgezogen ? "zurueckgezogen" : "gemeldet",
      zustandText: m.zurueckgezogen ? "zurückgezogen" : "gemeldet", stand: txt(m.zurueckAm || m.gemeldetAm) || NICHT_GELESEN,
      werte: { datum: leer(isoTag(m.datum), m, "datum"), menge: leer(zahl(m.menge), m, "menge") }, innen: null });
    if (txt(m.artikelId)) links.push({ von: id, nach: `artikel:${txt(m.artikelId)}`, art: "artikel" });
    zuBaustelle(id, m.baustelle, "auf_baustelle");
    if (!m.zurueckgezogen) { add("material_ablauf_verbrauch", id); add("d1_app_ma_material_nicht_erhalten", id); }
  }

  for (const v of liste(U && U.verbrauch)) {
    if (!istObj(v) || !txt(v.id) || v.storniert || (!team && !sicht(v.maId))) continue;
    const id = `verbrauch:${txt(v.id)}`;
    objekte.push({ id, art: "verbrauch", titel: `Verbrauch${txt(v.name) ? ` · ${txt(v.name)}` : ""}`, zustand: "bestaetigt", zustandText: "bestätigt",
      stand: txt(v.ts) || NICHT_GELESEN, werte: { menge: leer(zahl(v.menge), v, "menge"), einheit: leer(txt(v.einheit), v, "einheit"),
        tag: leer(isoTag(v.schicht && v.schicht.tag), v.schicht, "tag") }, innen: null });
    if (txt(v.artikelId)) links.push({ von: id, nach: `artikel:${txt(v.artikelId)}`, art: "artikel" });
    zuBaustelle(id, v.schicht && v.schicht.baustelle, "auf_baustelle");
  }

  // PSA & Kleidung : articles, stock, sorties agrégées, tailles agrégées ; commandes. Jamais une personne ni un prix.
  const psaGroessen = {};
  let psaAusgaben = V ? 0 : NICHT_GELESEN, psaZurueck = V ? 0 : NICHT_GELESEN;
  imAblauf.set("d4_verwaltung_psa_bestand", V ? [] : null);
  for (const a of liste(V && V.psaArtikel)) {
    if (!istObj(a) || !txt(a.id) || a.geloescht) continue;
    const id = `psaartikel:${txt(a.id)}`;
    const bestand = zahl(a.bestand), mindest = zahl(a.mindest);
    const niedrig = typeof bestand === "number" && typeof mindest === "number" && bestand < mindest;
    const buchungen = Object.values(istObj(a.ausgabeBuchungen) ? a.ausgabeBuchungen : {}).filter(istObj);
    const mengen = buchungen.map((b) => Number(b.abgebucht ?? b.menge));
    const ausgegeben = mengen.every(Number.isFinite) ? mengen.reduce((s2, m) => s2 + m, 0) : NICHT_GELESEN;
    const zurueck = buchungen.filter((b) => b.zurueck).length;
    psaAusgaben += buchungen.length; psaZurueck += zurueck;
    const g = txt(a.groesse);
    if (g && typeof bestand === "number") psaGroessen[g] = g in psaGroessen ? psaGroessen[g] + bestand : bestand;
    objekte.push({ id, art: "psaartikel", titel: txt(a.name) || "PSA-Artikel",
      zustand: niedrig ? "niedrig" : typeof bestand === "number" ? "vorhanden" : NICHT_GELESEN,
      zustandText: niedrig ? "unter Mindestbestand" : typeof bestand === "number" ? "vorrätig" : leer(bestand, a, "bestand"),
      stand: txt(a.updatedAt || a.createdAt) || NICHT_GELESEN,
      werte: { kategorie: leer(txt(a.kategorie), a, "kategorie"), groesse: leer(g, a, "groesse"), bestand: leer(bestand, a, "bestand"), mindest: leer(mindest, a, "mindest"), einheit: leer(txt(a.einheit), a, "einheit"),
        ausgaben: buchungen.length, ausgegebeneMenge: ausgegeben, zurueckgebucht: zurueck },
      innen: null });
    if (niedrig) add("d4_verwaltung_psa_bestand", id);
  }
  for (const b of liste(V && V.psaBestellungen)) {
    if (!istObj(b) || !txt(b.id) || b.geloescht) continue;
    const id = `psabestellung:${txt(b.id)}`, st = txt(b.status) || NICHT_GELESEN;
    objekte.push({ id, art: "psabestellung", titel: "PSA-Bestellung", zustand: st, zustandText: st,
      stand: isoTag(b.datum) || NICHT_GELESEN, werte: { menge: leer(zahl(b.menge), b, "menge"), datum: leer(isoTag(b.datum), b, "datum") }, innen: null });
    if (txt(b.artikelId)) links.push({ von: id, nach: `psaartikel:${txt(b.artikelId)}`, art: "artikel" });
    if (st === "bestellt" || st === "offen") add("d4_verwaltung_psa_bestand", id);
  }

  if (U) for (const id of unterMindest) add("material_ablauf_katalog", id);
  for (const id of ["material_ablauf_baustellen_qr", "material_ablauf_ausgabe", "material_ablauf_ma_selbstbedienung",
    "material_ablauf_ma_rueckgabe", "material_ablauf_verlust", "material_ablauf_miete", "material_ablauf_austritt",
    "d1_app_material_planen", "d1_app_material_woche", "d1_app_material_lager", "d4_verwaltung_psa_ausgabe"]) imAblauf.set(id, null);

  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  const signalObjekt = (e) => (txt(e.artikelId) ? `artikel:${txt(e.artikelId)}` : txt(e.objektId) || null);

  const aus = {
    domaene: DOMAENE, titel: "Material",
    stand: { ...standBauen(q, QUELLEN, tag), psa: V ? { ausgaben: psaAusgaben, zurueckgebucht: psaZurueck, bestandJeGroesse: psaGroessen } : NICHT_GELESEN },
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, SIGNALE, signalObjekt),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
  const namenKarte = N.karte();
  if (namenKarte) aus.namen = namenKarte;
  return aus;
}

/** La semaine (option `kw`, contrat de ./_kw.js) : mouvements datés (passé) ; aucun plan lu (futur : « plan: nicht gelesen »). */
export const KW_REGEL = Object.freeze({
  datum: (o) => (o.art === "artikel" || o.art === "psaartikel" ? null : standTag(o)),
});
/** L'intérieur ; `kw` absent → la sortie d'aujourd'hui, même référence. */
export function lesenInnenMaterial(quellen = {}, opts = {}) {
  return mitKw(lesenInnenMaterialOhneKw(quellen, opts), opts, KW_REGEL);
}
