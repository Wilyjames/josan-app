// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — INTÉRIEUR « KRAFTSTOFF » (clé planspiel:innen_kraftstoff_1218, AUS par défaut).
//  Ordre de la Chefin (18.12) : cliquer le bâtiment Kraftstoff ouvre TOUT ce qui se passe dans le Kraftstoff.
//  Module PUR (contrat : ./_innen.js). Aucune importation de données : l'hôte passe ce que le Leitstand lit déjà.
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · leitstand  = kraftstoffRepository.leitstand()  (src/modules/kraftstoff/repository.js → fuelreqRein.js#leitstandAus ;
//                  le même modèle que useLeitstand de src/modules/kraftstoff/hooks.js) :
//                  { anfragen: [Anfrage + transaktion + beleg + rueckzahlungStatus], rueckzahlungen, belegverluste,
//                    tankbelegPapierkorb, … }. LUS : anfragen, rueckzahlungen, belegverluste, tankbelegPapierkorb.
//                  JAMAIS LUS : lohnabzuege, konten, bewegungen (paie / soldes du Mitarbeiter).
//   · fahrzeuge  = kraftstoffRepository.fahrzeuge()  (useFahrzeuge) : [{ id, kennzeichen, typ, status }].
//   · baustellen = les Baustellen des Stammdaten [{ id, name }] : le nom écrit dans schichtInfo.baustelle → baustelleId.
//   · mitarbeiter = les Mitarbeiter des Stammdaten [{ id, name }] : le nom pour le bureau (règle des noms : _innen.js#namenRegel).
//   · signale    = la file des signaux de la Lage : [{ code|regel|typ, anfrageId?, objektId? }].
//  Liens : Mitarbeiter par maId ; Baustelle par baustelleId (= `ziel` de lesenInnenBaustelle) ; Fahrzeug par id.
//  Aucune adresse (ni départ ni arrivée : jamais de ville pour un Mitarbeiter).
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel, nurSelbst, bueroSicht,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag, baustellenIndex,
} from "./_innen.js";
import { mitKw, tagVon, standTag } from "./_kw.js";   // la semaine (option kw, ordre COORD 22:52)

export const DOMAENE = "kraftstoff";
export const INNEN_KRAFTSTOFF_SCHALTER = "planspiel:innen_kraftstoff_1218";
export const INNEN_SCHLUESSEL = INNEN_KRAFTSTOFF_SCHALTER;
/** Les écrans du domaine (src/lib/roles.js) : l'un d'eux suffit pour ouvrir l'intérieur. */
export const ANSICHTEN = Object.freeze(["fuel"]);
export const QUELLEN = Object.freeze(["leitstand", "fahrzeuge", "baustellen", "mitarbeiter", "signale"]);

/** Les Abläufe du domaine (catalogue). kraftstoff_ablauf_lohnabzug (paie) n'y est jamais. */
export const ABLAUF_IDS = Object.freeze([
  "kraftstoff_ablauf_ma_anfrage", "kraftstoff_ablauf_nachfassen", "kraftstoff_ablauf_leitstand_entscheidung",
  "kraftstoff_ablauf_ma_beleg", "kraftstoff_ablauf_leitstand_belegverfolgung", "kraftstoff_ablauf_leitstand_pruefung",
  "kraftstoff_ablauf_rueckforderung", "kraftstoff_ablauf_postfach_tankbeleg", "kraftstoff_ablauf_papierkorb",
  "kraftstoff_ablauf_lexoffice", "d1_app_kraftstoff_auswertung", "d1_ma_b3_tank_anfrage", "d1_ma_b3_tank_beleg",
  "d1_ma_b3_tank_notfall", "d2_ln_tankbeleg",
]);

/** Les signaux du domaine (src/modules/zwillingRegler/anker.js) ; aucun signal de Lohnabzug. */
export const SIGNALE = Object.freeze({
  kraftstoff_offen: "Kraftstoff-Anfrage offen",
  beleg_fehlt: "Tankbeleg fehlt",
  anforderung_ueberfaellig_kraftstoff: "Anforderung überfällig (Kraftstoff)",
  tankbeleg_eingereicht: "Tankbeleg eingereicht",
  tankbeleg_doppelt: "Tankbeleg doppelt",
  tankbeleg_verloren_gemeldet: "Tankbeleg als verloren gemeldet",
  tankbeleg_abgelehnt: "Tankbeleg abgelehnt",
  kraftstoff_rueckzahlung: "Rückzahlung",
});

/** Le lien profond de chaque écran d'origine (« schirm » du catalogue). App.jsx et le Postfach : non lus. */
const SCHIRME = [
  [/^src\/modules\/kraftstoff\//, { view: "fuel" }],
  [/^src\/modules\/maB3\//, { ma: "tank" }],
  [/^src\/modules\/ln\//, { view: "ln" }],
  [/./, null],
];

const ANFRAGE_TEXT = Object.freeze({
  eingereicht: "eingereicht", angenommen: "freigegeben", ausgezahlt: "ausgezahlt", beleg_erhalten: "Beleg erhalten",
  abgeschlossen: "abgeschlossen", abgelehnt: "abgelehnt", storniert: "zurückgezogen",
});
const BELEG_TEXT = Object.freeze({
  fehlt: "Beleg fehlt", erwartet: "Beleg erwartet (Schicht noch nicht vorbei)", eingereicht: "Beleg eingereicht",
  geprueft: "Beleg geprüft", abgelehnt: "Beleg abgelehnt", verloren: "Beleg verloren (erfasst)", papierkorb: "im Papierkorb",
});
const GENEHMIGT = ["angenommen", "ausgezahlt", "beleg_erhalten", "abgeschlossen"];
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : NICHT_GELESEN);

/** Le Beleg d'une Anfrage, ramené à un état lisible ; null si aucun Beleg n'est attendu. */
function belegZustand(a, verloren, heute) {
  if (!GENEHMIGT.includes(txt(a.status))) return null;
  if (verloren) return "verloren";
  const b = a.beleg;
  if (istObj(b) && txt(b.status) && txt(b.status) !== "fehlt") return txt(b.status);
  if (a.rueckzahlungStatus) return null;   // Rückzahlung ouverte ou soldée : la chasse au Beleg est close (belegFehlt, logic.js)
  const tag = isoTag(a.schichtInfo && a.schichtInfo.datum);
  if (tag && heute && tag > heute) return "erwartet";
  return "fehlt";
}

function lesenInnenKraftstoffOhneKw(quellen = {}, { profil = null, heute = null, rechte = null, selbst = null } = {}) {
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  const nichtGelesen = [];
  const L = istObj(q.leitstand) && !istFehler(q.leitstand) ? q.leitstand : null;
  if (!L) nichtGelesen.push(nichtGelesenEintrag("leitstand"));
  const fz = Array.isArray(q.fahrzeuge) ? q.fahrzeuge : null;
  if (!fz) nichtGelesen.push(nichtGelesenEintrag("fahrzeuge"));
  const bauId = baustellenIndex(q.baustellen);
  if (!bauId) nichtGelesen.push(nichtGelesenEintrag("baustellen"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));

  const objekte = [], links = [];
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const sicht = nurSelbst(profil, selbst), team = bueroSicht(profil);   // M5 : un Mitarbeiter ne voit que SES Anfragen
  const gezeigt = new Set();
  if (!Array.isArray(q.mitarbeiter)) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  const verlorenFuer = new Set(liste(L && L.belegverluste).filter(istObj).map((v) => txt(v.anfrageId)).filter(Boolean));
  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, L ? [] : null]));
  const add = (ablauf, id) => { const l = imAblauf.get(ablauf); if (l && !l.includes(id)) l.push(id); };
  const fahrzeugIds = new Set();

  for (const a of liste(L && L.anfragen)) {
    if (!istObj(a) || !txt(a.id) || a.geloescht) continue;
    if (!team && !sicht(a.maId)) continue;
    gezeigt.add(txt(a.id));
    const id = `anfrage:${txt(a.id)}`, st = txt(a.status);
    const bz = belegZustand(a, verlorenFuer.has(txt(a.id)), tag);
    objekte.push({
      id, art: "anfrage", titel: `Kraftstoff-Anfrage${a.besonderheit ? " (Sonderfahrt)" : ""}`,
      zustand: st || NICHT_GELESEN, zustandText: ANFRAGE_TEXT[st] || st || leer("", a, "status"),
      stand: txt(a.updatedAt || a.bearbeitetAm || a.createdAt) || NICHT_GELESEN,
      werte: {
        km: leer(zahl(a.kmBerechnet), a, "kmBerechnet"), betragVorschlag: leer(zahl(a.betragVorschlag), a, "betragVorschlag"), betragFreigegeben: leer(zahl(a.betragFreigegeben), a, "betragFreigegeben"),
        schichtTag: leer(isoTag(a.schichtInfo && a.schichtInfo.datum), a.schichtInfo, "datum"),
        beleg: bz ? BELEG_TEXT[bz] || bz : "kein Beleg erwartet",
        rueckzahlung: a.rueckzahlungStatus || "keine",
      },
      innen: null,
    });
    if (txt(a.maId)) {
      links.push({ von: id, nach: `mitarbeiter:${txt(a.maId)}`, art: "beantragt_von" });
      N.add(a.maId, a.name);
    }
    const bs = txt(a.schichtInfo && a.schichtInfo.baustelle);
    const bid0 = bs && bauId ? bauId(bs) : null;
    if (bid0) links.push({ von: id, nach: `baustelle:${bid0}`, art: "fahrt_zu" });
    if (txt(a.fahrzeugId)) { links.push({ von: id, nach: `fahrzeug:${txt(a.fahrzeugId)}`, art: "mit_fahrzeug" }); fahrzeugIds.add(txt(a.fahrzeugId)); }

    if (st === "eingereicht") { add("kraftstoff_ablauf_ma_anfrage", id); add("kraftstoff_ablauf_leitstand_entscheidung", id); add("d1_ma_b3_tank_anfrage", id); }
    if (bz) {
      const bid = `beleg:${txt(a.id)}`;
      objekte.push({
        id: bid, art: "beleg", titel: "Tankbeleg", zustand: bz, zustandText: BELEG_TEXT[bz] || bz,
        stand: txt(a.beleg && (a.beleg.updatedAt || a.beleg.createdAt)) || NICHT_GELESEN,
        werte: { betrag: leer(zahl(a.beleg && a.beleg.betrag), a.beleg, "betrag") }, innen: null,
      });
      links.push({ von: bid, nach: id, art: "beleg_zu" });
      if (bz === "fehlt") { add("kraftstoff_ablauf_ma_beleg", bid); add("kraftstoff_ablauf_leitstand_belegverfolgung", bid); add("d1_ma_b3_tank_beleg", bid); }
      if (bz === "eingereicht") add("kraftstoff_ablauf_leitstand_pruefung", bid);
    }
  }

  for (const r of liste(L && L.rueckzahlungen)) {
    if (!istObj(r) || !txt(r.anfrageId) || (!team && !gezeigt.has(txt(r.anfrageId)))) continue;
    const id = `rueckzahlung:${txt(r.id || r.anfrageId)}`;
    objekte.push({
      id, art: "rueckzahlung", titel: "Rückzahlung", zustand: txt(r.status) || NICHT_GELESEN,
      zustandText: r.status === "offen" ? "offen" : r.status === "erledigt" ? "erledigt" : txt(r.status) || leer("", r, "status"),
      stand: txt(r.erledigtAm || r.createdAt) || NICHT_GELESEN, werte: { betrag: leer(zahl(r.betrag), r, "betrag") }, innen: null,
    });
    links.push({ von: id, nach: `anfrage:${txt(r.anfrageId)}`, art: "rueckzahlung_zu" });
    if (r.status === "offen") add("kraftstoff_ablauf_rueckforderung", id);
  }

  for (const b of liste(L && L.tankbelegPapierkorb)) {
    if (!istObj(b) || !txt(b.id) || !team) continue;   // la corbeille de l'équipe : bureau seulement
    const id = `papierkorb:${txt(b.id)}`;
    objekte.push({ id, art: "papierkorb", titel: "Tankbeleg im Papierkorb", zustand: "papierkorb", zustandText: BELEG_TEXT.papierkorb,
      stand: txt(b.deletedAt) || NICHT_GELESEN, werte: {}, innen: null });
    add("kraftstoff_ablauf_papierkorb", id);
  }

  for (const f of liste(fz)) {
    if (!istObj(f) || !txt(f.id) || !fahrzeugIds.has(txt(f.id))) continue;
    objekte.push({ id: `fahrzeug:${txt(f.id)}`, art: "fahrzeug", titel: txt(f.kennzeichen) || "Fahrzeug",
      zustand: txt(f.status) || NICHT_GELESEN, zustandText: txt(f.status) || leer("", f, "status"), stand: NICHT_GELESEN,
      werte: { typ: leer(txt(f.typ), f, "typ") }, innen: "fuhrpark" });
  }
  // un véhicule lié mais absent de la liste : seulement le lien (l'univers Fuhrpark s'ouvre par son id)

  // Les Abläufe sans objet propre lisible ici : « nicht gelesen » (nachfassen, Postfach, Lexoffice, Auswertung, Notfall, LN).
  for (const id of ["kraftstoff_ablauf_nachfassen", "kraftstoff_ablauf_postfach_tankbeleg", "kraftstoff_ablauf_lexoffice",
    "d1_app_kraftstoff_auswertung", "d1_ma_b3_tank_notfall", "d2_ln_tankbeleg"]) imAblauf.set(id, null);

  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  const signalObjekt = (e) => (txt(e.anfrageId) ? `anfrage:${txt(e.anfrageId)}` : txt(e.objektId) || null);

  const aus = {
    domaene: DOMAENE, titel: "Kraftstoff",
    stand: standBauen(q, QUELLEN, tag),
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

/** La semaine (option `kw`, contrat de ./_kw.js) : jour de la Schicht d'une Anfrage, sinon sa dernière date (passé) ; Schicht planifiée (futur). */
export const KW_REGEL = Object.freeze({
  datum: (o) => (o.art === "fahrzeug" ? null : o.art === "anfrage" ? tagVon(o.werte && o.werte.schichtTag) || standTag(o) : standTag(o)),
  plan: (o) => (o.art === "anfrage" ? tagVon(o.werte && o.werte.schichtTag) : null),
});
/** L'intérieur ; `kw` absent → la sortie d'aujourd'hui, même référence. */
export function lesenInnenKraftstoff(quellen = {}, opts = {}) {
  return mitKw(lesenInnenKraftstoffOhneKw(quellen, opts), opts, KW_REGEL);
}
