// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — INTÉRIEUR « FUHRPARK » (clé planspiel:innen_fuhrpark_1218, AUS par défaut).
//  Cliquer le Fuhrpark ouvre ses véhicules, qui les conduit, les pannes et sinistres, les Fahrzeug-Anfragen, les protocoles.
//  Module PUR (contrat : ./_innen.js). Aucune importation de données.
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · uebersicht = fuhrparkRepository.uebersicht()  (src/modules/fuhrpark/repository.js ; useFuhrpark de hooks.js) :
//                  LUS : fahrzeuge (+ ADAC : oui/non et date, JAMAIS le numéro), zuordnungen, ereignisse, fahrzeugAnfragen,
//                  protokolle, versicherungen (Beitrag, von, bis, status — JAMAIS la Versicherungsnummer), kfzKosten (art, betrag,
//                  datum — JAMAIS bezeichnung ; toute ligne Lohn/Abzug/Bußgeld écartée), dokumente = Fahrzeugpostfach (art et date
//                  seulement — ni titre, ni fichier, ni nom ; une pièce Führerschein/Ausweis est écartée).
//                  JAMAIS LUS : fuehrerscheine (document personnel : « kein Inneres »), et tout Lohnabzug / Bußgeld-Abzug
//                  (BussgeldTeil, lohnEntscheidung.js, meineAbzuege.js : paie).
//   · fahrten    = fahrtenJeFahrzeug(…) (src/modules/fuhrpark/logic.js) calculé par l'hôte : [{ fahrzeug:{id}, summe:{anzahl,km,betrag} }].
//                  Seule la SOMME par véhicule est lue ; jamais la liste des trajets (qui nomme le conducteur et le jour).
//   · mitarbeiter = les Mitarbeiter des Stammdaten [{ id, name }] : le nom pour le bureau (règle des noms : _innen.js#namenRegel).
//   · signale    = la file des signaux de la Lage : [{ code|regel|typ, fahrzeugId?, objektId? }].
//  Montants rendus : Versicherungsbeitrag, Kfz-Kosten, somme des Fahrten. Jamais : coût de panne, Bußgeld, Abzug.
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel, nurSelbst, bueroSicht,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag,
} from "./_innen.js";
import { baldTage } from "../../../../lib/warnFristen1225.js"; import { mitKw, tagVon, standTag } from "./_kw.js";   // la semaine (option kw, ordre COORD 22:52)

export const DOMAENE = "fuhrpark";
export const INNEN_FUHRPARK_SCHALTER = "planspiel:innen_fuhrpark_1218";
export const INNEN_SCHLUESSEL = INNEN_FUHRPARK_SCHALTER;
export const ANSICHTEN = Object.freeze(["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzereignis", "fzwartung", "fzfahrten"]);
export const QUELLEN = Object.freeze(["uebersicht", "mitarbeiter", "signale", "fahrten"]);
export const KEIN_INNERES = Object.freeze(["fuehrerschein: kein Inneres : persönliches Dokument."]);

export const ABLAUF_IDS = Object.freeze([
  "fuhrpark_ablauf_flotte", "fuhrpark_ablauf_ma_fahrzeug", "fuhrpark_ablauf_anfrage", "fuhrpark_ablauf_schaden",
  "fuhrpark_ablauf_reparatur_freigabe", "fuhrpark_ablauf_austritt", "fuhrpark_ablauf_einstellungen",
  "d1_app_ma_fahrzeug", "d1_ma_profil_fahrzeug",
]);

export const SIGNALE = Object.freeze({
  fahrzeug_tuev_laeuft_ab: "TÜV läuft ab",
  fahrzeug_bedarf: "Fahrzeug benötigt",
  fz_anfrage: "Fahrzeug-Anfrage",
  fz_panne: "Panne gemeldet",
  fz_tuev: "TÜV",
  fahrzeug_schaden: "Schaden gemeldet",
});

const SCHIRME = [
  [/^src\/modules\/fuhrpark\/components\/(BussgeldTeil)/, null],
  [/^src\/modules\/fuhrpark\/components\/FahrzeugProtokollSheet/, { view: "fzprotokoll" }],
  [/^src\/modules\/fuhrpark\/components\/(ReparaturFreigabe|SchadenMelden)/, { view: "fzereignis" }],
  [/^src\/modules\/fuhrpark\//, { view: "fzliste" }],
  [/^src\/modules\/ma-profil\//, { ma: "profil" }],
  [/./, null],
];

const FZ_TEXT = Object.freeze({ verfuegbar: "verfügbar", unterwegs: "unterwegs", werkstatt: "in der Werkstatt", stillgelegt: "stillgelegt" });
const PANNE_TEXT = Object.freeze({ gemeldet: "gemeldet", geschaetzt: "Kosten geschätzt", an_leitung: "bei der Leitung", erledigt: "erledigt" });
const EREIGNIS_TEXT = Object.freeze({ panne: "Panne", unfall: "Unfall", wartung: "Wartung", tuev: "TÜV" });
const BALD_TAGE = 30;   // une Versicherung ; le TÜV suit la Frist (baldTage)
const PAIE_ODER_PERSON = /lohn|gehalt|abzug|bu(ss|ß)geld|vorschuss|f(ue|ü)hrerschein|ausweis|personal/i;
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : txt(v) && Number.isFinite(Number(v)) ? Number(v) : NICHT_GELESEN);

function tageBis(von, bis) {
  if (!von || !bis) return null;
  return Math.round((Date.parse(`${bis}T00:00:00Z`) - Date.parse(`${von}T00:00:00Z`)) / 86400000);
}
function tuevZustand(tuevBis, heute) {
  const t = isoTag(tuevBis);
  if (!t) return NICHT_GELESEN;
  const d = tageBis(heute, t);
  if (d == null) return NICHT_GELESEN;
  return d < 0 ? "abgelaufen" : d <= baldTage() ? "läuft bald ab" : "gültig";
}

function lesenInnenFuhrparkOhneKw(quellen = {}, { profil = null, heute = null, rechte = null, selbst = null } = {}) {
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  const U = istObj(q.uebersicht) && !istFehler(q.uebersicht) ? q.uebersicht : null;
  const nichtGelesen = [];
  if (!U) nichtGelesen.push(nichtGelesenEintrag("uebersicht"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));

  const objekte = [], links = [];
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const sicht = nurSelbst(profil, selbst), team = bueroSicht(profil);   // M8 : un Mitarbeiter ne voit pas qui conduit quoi chez les autres
  if (!Array.isArray(q.mitarbeiter)) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, U ? [] : null]));
  const add = (ab, id) => { const l = imAblauf.get(ab); if (l && !l.includes(id)) l.push(id); };
  const ma = (von, maId, art, name) => {
    if (!txt(maId) || !sicht(maId)) return;
    links.push({ von, nach: `mitarbeiter:${txt(maId)}`, art });
    N.add(maId, name);
  };
  const tuevFaellig = [];

  for (const f of liste(U && U.fahrzeuge)) {
    if (!istObj(f) || !txt(f.id) || f.geloescht) continue;
    const id = `fahrzeug:${txt(f.id)}`, st = txt(f.status);
    const tz = tag ? tuevZustand(f.tuevBis, tag) : NICHT_GELESEN;
    objekte.push({ id, art: "fahrzeug", titel: txt(f.kennzeichen) || "Fahrzeug", zustand: st || NICHT_GELESEN,
      zustandText: FZ_TEXT[st] || st || leer("", f, "status"), stand: txt(f.updatedAt) || NICHT_GELESEN,
      werte: { typ: leer(txt(f.typ), f, "typ"), tuevBis: leer(isoTag(f.tuevBis), f, "tuevBis"), tuev: tag ? leer(tz, f, "tuevBis") : tz,
        fahrer: txt(f.mitarbeiterId) ? "zugeordnet" : "frei",
        adac: f.adac === true || txt(f.adac) === "ja" ? "ja" : f.adac === false || txt(f.adac) === "nein" ? "nein" : leer("", f, "adac"),
        adacBis: leer(isoTag(f.adacBis), f, "adacBis") },
      innen: null });
    ma(id, f.mitarbeiterId, "gefahren_von");
    if (tz === "abgelaufen" || tz === "läuft bald ab") { add("fuhrpark_ablauf_flotte", id); tuevFaellig.push(id); }
  }

  for (const z of liste(U && U.zuordnungen)) {
    if (!istObj(z) || !txt(z.fahrzeugId) || (!team && !sicht(z.mitarbeiterId))) continue;
    const bis = isoTag(z.bis);
    if (bis && tag && bis < tag) continue;   // seulement les Zuordnungen en cours ou à venir
    const id = `zuordnung:${txt(z.id || `${z.fahrzeugId}-${isoTag(z.von) || "offen"}`)}`;
    objekte.push({ id, art: "zuordnung", titel: "Fahrzeug-Zuordnung",
      zustand: !bis ? "offen" : "befristet", zustandText: !bis ? "ohne Ende" : `bis ${bis}`,
      stand: isoTag(z.von) || NICHT_GELESEN, werte: { von: leer(isoTag(z.von), z, "von"), bis: bis || "offen" }, innen: null });
    links.push({ von: id, nach: `fahrzeug:${txt(z.fahrzeugId)}`, art: "zuordnung_von" });
    ma(id, z.mitarbeiterId, "zugeordnet_an", z.mitarbeiterName);
  }

  for (const e of liste(U && U.ereignisse)) {
    if (!istObj(e) || !txt(e.id) || !EREIGNIS_TEXT[txt(e.typ)]) continue;   // Bußgeld & co. : non lus (Abzug = paie)
    const id = `ereignis:${txt(e.id)}`, typ = txt(e.typ);
    const ps = typ === "panne" ? txt(e.panneStatus) || "gemeldet" : null;
    objekte.push({ id, art: typ, titel: EREIGNIS_TEXT[typ], zustand: ps || "erfasst",
      zustandText: ps ? PANNE_TEXT[ps] || ps : "erfasst", stand: txt(e.createdAt) || isoTag(e.datum) || NICHT_GELESEN,
      werte: { datum: leer(isoTag(e.datum), e, "datum") }, innen: null });
    if (txt(e.fahrzeugId)) links.push({ von: id, nach: `fahrzeug:${txt(e.fahrzeugId)}`, art: "betrifft" });
    ma(id, e.meldungMaId, "gemeldet_von", e.meldungVon);
    if (ps && ps !== "erledigt") add("fuhrpark_ablauf_schaden", id);
    if (ps === "an_leitung") add("fuhrpark_ablauf_reparatur_freigabe", id);
  }

  for (const a of liste(U && U.fahrzeugAnfragen)) {
    if (!istObj(a) || !txt(a.id) || (!team && !sicht(a.maId))) continue;
    const id = `fahrzeuganfrage:${txt(a.id)}`, st = txt(a.status) || "offen";
    objekte.push({ id, art: "fahrzeuganfrage", titel: "Fahrzeug-Anfrage", zustand: st,
      zustandText: st === "erledigt" ? "beantwortet" : "offen", stand: txt(a.erledigtAm || a.createdAt) || NICHT_GELESEN,
      werte: {}, innen: null });
    ma(id, a.maId, "angefragt_von", a.maName);
    if (txt(a.fahrzeugId)) links.push({ von: id, nach: `fahrzeug:${txt(a.fahrzeugId)}`, art: "betrifft" });
    if (st !== "erledigt") { add("fuhrpark_ablauf_anfrage", id); add("fuhrpark_ablauf_ma_fahrzeug", id); }
  }

  for (const p of liste(U && U.protokolle)) {
    if (!istObj(p) || !txt(p.id) || (!team && !sicht(p.maId))) continue;
    const id = `protokoll:${txt(p.id)}`, art = txt(p.art);
    objekte.push({ id, art: "protokoll", titel: art === "rueckgabe" ? "Rückgabe-Protokoll" : "Übernahme-Protokoll",
      zustand: p.widerrufen ? "widerrufen" : "unterschrieben", zustandText: p.widerrufen ? "widerrufen" : "unterschrieben",
      stand: txt(p.ts) || NICHT_GELESEN, werte: { km: typeof p.km === "number" && Number.isFinite(p.km) ? p.km : leer("", p, "km") }, innen: null });
    if (txt(p.fahrzeugId)) links.push({ von: id, nach: `fahrzeug:${txt(p.fahrzeugId)}`, art: "protokoll_von" });
    ma(id, p.maId, "unterschrieben_von", p.maName);
  }

  for (const v of liste(U && U.versicherungen)) {
    if (!istObj(v) || !txt(v.id)) continue;
    const id = `versicherung:${txt(v.id)}`, von = isoTag(v.von), bis = isoTag(v.bis), st = txt(v.status) || "aktiv";
    const zeit = !tag ? NICHT_GELESEN : bis && bis < tag ? "abgelaufen" : von && von > tag ? "künftig"
      : bis && tageBis(tag, bis) <= BALD_TAGE ? "läuft bald ab" : "laufend";
    objekte.push({ id, art: "versicherung", titel: "Versicherung", zustand: st === "aktiv" ? zeit : st,
      zustandText: st === "aktiv" ? zeit : st, stand: von || NICHT_GELESEN,
      werte: { beitrag: leer(zahl(v.beitrag), v, "beitrag"), von: leer(von, v, "von"), bis: bis || "offen", status: st }, innen: null });
    if (txt(v.fahrzeugId)) links.push({ von: id, nach: `fahrzeug:${txt(v.fahrzeugId)}`, art: "versichert" });
    if (st === "aktiv" && (zeit === "abgelaufen" || zeit === "läuft bald ab")) add("fuhrpark_ablauf_einstellungen", id);
  }

  for (const k of liste(U && U.kfzKosten)) {
    if (!istObj(k) || !txt(k.id) || PAIE_ODER_PERSON.test(`${txt(k.art)} ${txt(k.bezeichnung)}`)) continue;
    const id = `kfzkosten:${txt(k.id)}`;
    objekte.push({ id, art: "kfzkosten", titel: "Kfz-Kosten", zustand: "erfasst", zustandText: "erfasst",
      stand: isoTag(k.datum) || NICHT_GELESEN,
      werte: { art: leer(txt(k.art), k, "art"), betrag: leer(zahl(k.betrag), k, "betrag"), datum: leer(isoTag(k.datum), k, "datum") }, innen: null });
    if (txt(k.fahrzeugId)) links.push({ von: id, nach: `fahrzeug:${txt(k.fahrzeugId)}`, art: "kosten_von" });
  }

  for (const d of liste(U && U.dokumente)) {
    if (!istObj(d) || !txt(d.id) || PAIE_ODER_PERSON.test(txt(d.art))) continue;
    const id = `dokument:${txt(d.id)}`;
    objekte.push({ id, art: "dokument", titel: "Fahrzeugpostfach", zustand: "abgelegt", zustandText: "abgelegt",
      stand: isoTag(d.ts) || NICHT_GELESEN, werte: { art: txt(d.art) || "sonstiges", datum: leer(isoTag(d.ts), d, "ts") }, innen: null });
    if (txt(d.fahrzeugId)) links.push({ von: id, nach: `fahrzeug:${txt(d.fahrzeugId)}`, art: "abgelegt_bei" });
  }

  // JUMEAU-1, 24.12. (N8) : depuis le 23.12. l'hôte rend les trajets sous la forme { tank, wagen: [{ id, fahrten: [{ km }] }] } (host/innenFahrten1223.js),
  // ou { zu: true } quand l'écran « Fahrten je Fahrzeug » n'est pas ouvert à ce profil. Les deux sont LUS : « Fahrten: nicht gelesen. » était faux.
  // Aucun montant dans cette forme : betrag reste vide ; les kilomètres seulement quand les Tankanfragen sont lues.
  const fahrtenNeu = istObj(q.fahrten) && Array.isArray(q.fahrten.wagen) ? q.fahrten.wagen.filter(istObj).map((w) => { const l = Array.isArray(w.fahrten) ? w.fahrten.filter(istObj) : [], km = l.map((f) => Number(f.km)).filter((k) => k > 0);
    return { neu: true, fahrzeug: { id: w.id }, summe: { anzahl: l.length, km: q.fahrten.tank && km.length ? Math.round(km.reduce((a, k) => a + k, 0) * 10) / 10 : null, betrag: null } }; }) : null;
  const fahrtenZu = istObj(q.fahrten) && q.fahrten.zu === true;
  const fahrten = Array.isArray(q.fahrten) ? q.fahrten : fahrtenNeu;
  if (!fahrten && !fahrtenZu) nichtGelesen.push(nichtGelesenEintrag("fahrten"));
  for (const r of fahrten || []) {
    const fid = istObj(r) && istObj(r.fahrzeug) ? txt(r.fahrzeug.id) : istObj(r) ? txt(r.fahrzeugId) : "";
    if (!fid) continue;
    const o = objekte.find((x) => x.id === `fahrzeug:${fid}`);
    const sm = istObj(r.summe) ? r.summe : {};
    if (o) o.werte.fahrten = r.neu ? { anzahl: sm.anzahl, ...(sm.km != null ? { km: sm.km } : {}) } : { anzahl: zahl(sm.anzahl), km: zahl(sm.km), betrag: zahl(sm.betrag) };
  }

  for (const id of ["fuhrpark_ablauf_austritt", "d1_app_ma_fahrzeug", "d1_ma_profil_fahrzeug"]) imAblauf.set(id, null);

  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  const offen = (aid, nr) => (aid === "fuhrpark_ablauf_flotte" ? (nr === 10 && U ? tuevFaellig : null) : null);
  const signalObjekt = (e) => (txt(e.fahrzeugId) ? `fahrzeug:${txt(e.fahrzeugId)}` : txt(e.objektId) || null);

  const aus = {
    domaene: DOMAENE, titel: "Fuhrpark",
    stand: { ...standBauen(q, QUELLEN, tag), keinInneres: [...KEIN_INNERES] },
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon, offen),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, SIGNALE, signalObjekt),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
  const namenKarte = N.karte();
  if (namenKarte) aus.namen = namenKarte;
  return aus;
}

/** La semaine (option `kw`, contrat de ./_kw.js) : événements datés (passé) ; TÜV dû, Zuordnung et Versicherung en cours (futur) ; un Fahrzeug seul n'a pas de date. */
export const KW_REGEL = Object.freeze({
  datum: (o) => (o.art === "fahrzeug" ? null
    : o.art === "zuordnung" || o.art === "versicherung" ? { von: tagVon(o.werte && o.werte.von), bis: tagVon(o.werte && o.werte.bis) } : standTag(o)),
  plan: (o) => (o.art === "fahrzeug" ? tagVon(o.werte && o.werte.tuevBis)
    : o.art === "zuordnung" || o.art === "versicherung" ? { von: tagVon(o.werte && o.werte.von), bis: tagVon(o.werte && o.werte.bis) } : null),
});
/** L'intérieur ; `kw` absent → la sortie d'aujourd'hui, même référence. */
export function lesenInnenFuhrpark(quellen = {}, opts = {}) {
  return mitKw(lesenInnenFuhrparkOhneKw(quellen, opts), opts, KW_REGEL);
}
