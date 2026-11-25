// ============================================================
//  TAGESBERICHT · D3 — LA DÉMO DE LA VERTRETUNG (contrat provisoire docs/tagesbericht/D3-VERTRAG-ENTWURF.md).
//
//  POURQUOI CE FICHIER. Le serveur D1 (20261125200000_tagesbericht_vertretung) et la logique D2
//  (`traegerAm`, logic.js) s'écrivent EN PARALLÈLE (M8.ctrl). Les écrans de D3 lisent donc la démo
//  par l'adaptateur `vertretungQuelle.js`, aux formes du contrat provisoire. Quand D2 sera là,
//  `traegerEntwurf` ci-dessous est remplacé par `traegerAm` (une règle, une fois) ; quand D1 sera
//  posé, l'adaptateur appelle les RPC et ce fichier ne sert plus qu'au mode démo.
//
//  LA RÈGLE (concept v7 §4 D, T3 §2.2) — porteur effectif d'une fonction un jour ouvré :
//    1. le(s) titulaire(s) `haupt` en vigueur, actif(s) et présent(s) → « gehalten » ; une fonction
//       PARTAGÉE (deux titulaires, Q6) n'est « zu vertreten » que si TOUS sont absents ;
//    2. sinon le remplaçant de plus petit rang, en vigueur, actif, présent, qui n'a pas dit
//       « Kann nicht vertreten » ce jour-là → « vertreten » ;
//    3. sinon « ungedeckt ».
//  « Absent » = une fenêtre (Vertretungsfenster, SANS MOTIF) couvre le jour, OU le statut du jour est
//  urlaub/krank/frei (rattrapage, règle de la Stufe A). Le motif ne sort JAMAIS : les fonctions de
//  projection ne recopient aucun statut, aucune `quelle` (sauf au plan de la leitung), aucun id de titulaire.
//
//  DONNÉES INVENTÉES (section D3) : les personnes et les fonctions du magasin de démo du module
//  (Anna, Ben, Carla, David ; Disposition partagée Anna + David, Abrechnung, Verwaltung), plus :
//    · F1 Ben, aujourd'hui et le jour ouvré suivant (posée par la leitung) → Anna vertritt l'Abrechnung,
//      avec une Übergabe de Ben ;
//    · F2 Carla, dans 3 à 4 jours ouvrés (posée par elle) → David vertritt la Verwaltung ;
//    · F3 Anna, « Ich bin abwesend », le jour où Ben est déjà absent → Abrechnung UNGEDECKT ;
//    · F4 David, à partir du 6e jour ouvré, Ende offen → le même jour la Disposition est aussi ungedeckt
//      (Anna absente, Ben remplaçant absent) ; alerte « ohne Ende » à la GF ;
//    · F5 Anna, passée (−12 à −11 jours ouvrés), avec la Rückgabe-Notiz de Ben.
//  Rien n'est écrit au serveur ni sur l'appareil.
// ============================================================
import { heuteIso, berlinTagPlus } from "../../lib/dates.js";
import { feiertageLand } from "../../lib/feiertageLand.js";
import { demoTagesbericht, DEMO_PROFILE, DEMO_KONTEN, DEMO_ICH } from "./demo.js";

/** Les statuts du jour qui rendent un titulaire absent (Stufe A, STATUS_OHNE_BERICHT) — JAMAIS projetés. */
const ABWESEND_STATUS = Object.freeze(["urlaub", "krank", "frei"]);
const LAND = "RP";
const DATUM_RE = /^\d{4}-\d{2}-\d{2}$/;
/** Une fenêtre : au plus 400 jours ; rétroactive au plus 7 jours (leitung) ; la personne pose à partir d'aujourd'hui. */
export const FENSTER_MAX_TAGE = 400;
export const RUECKWIRKEND_TAGE = 7;
/** Une lecture : au plus 92 jours. */
export const LESEN_MAX_TAGE = 92;
/** Les seules clés qu'accepte une fenêtre : aucun motif possible. */
export const FENSTER_FELDER = Object.freeze(["id", "profil_id", "von", "bis"]);

export const D3_TEXTE = Object.freeze({
  keinRecht: "Keine Berechtigung",
  nurEigene: "Nur die eigene Abwesenheit — für andere trägt die Leitung ein",
  nurLeitung: "Der Vertretungsplan gehört zur Leitung",
  datum: "Datum ungültig",
  bisVorVon: "Bis liegt vor Von",
  zuLang: "Höchstens 400 Tage",
  ruckwirkend: "Rückwirkend höchstens 7 Tage",
  abHeute: "Abwesenheit ab heute eintragen",
  ueberschneidet: "Überschneidet sich mit einer eingetragenen Abwesenheit",
  felder: "Eingabe ungültig — nur Von und Bis, ohne Grund",
  version: "Ein anderes Gerät war schneller — bitte neu laden",
  unbekannt: "Abwesenheit nicht gefunden",
  zeitraum: "Zeitraum ungültig (höchstens 92 Tage)",
  nichtDran: "Du vertrittst diese Funktion an diesem Tag nicht",
  vergangen: "Nur für heute oder einen kommenden Tag",
});

class Refus extends Error { constructor(text, code) { super(text); this.code = code; } }
const refus = (text, code) => { throw new Refus(text, code); };
const kopie = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));

const istDatum = (d) => typeof d === "string" && DATUM_RE.test(d) && new Date(d + "T00:00:00Z").toISOString().slice(0, 10) === d;
const tageZwischen = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86_400_000);
const wochentag = (d) => (new Date(d + "T00:00:00Z").getUTCDay() + 6) % 7;   // 0 = lundi
const gilt = (x, d) => !!x && x.gueltig_ab <= d && (x.gueltig_bis == null || x.gueltig_bis >= d);
const FEIER = new Map();
const istFeiertag = (d) => {
  const j = Number(d.slice(0, 4));
  if (!FEIER.has(j)) FEIER.set(j, new Set(feiertageLand(j, LAND)));
  return FEIER.get(j).has(d);
};
/** Un jour ouvré : lundi–vendredi, sans férié RP. */
export const istWerktag = (d) => istDatum(d) && wochentag(d) < 5 && !istFeiertag(d);
/** Les jours ouvrés de von à bis inclus. */
export function werktage(von, bis) {
  const out = [];
  if (!istDatum(von) || !istDatum(bis) || bis < von) return out;
  for (let d = von; d <= bis; d = berlinTagPlus(d, 1)) if (istWerktag(d)) out.push(d);
  return out;
}
/** Le n-ième jour ouvré à partir de `d` (n = 0 : `d` s'il est ouvré, sinon le suivant ; n < 0 : vers le passé). */
export function werktagPlus(d, n) {
  let x = d;
  if (n >= 0) {
    while (!istWerktag(x)) x = berlinTagPlus(x, 1);
    for (let k = 0; k < n; k += 1) { x = berlinTagPlus(x, 1); while (!istWerktag(x)) x = berlinTagPlus(x, 1); }
    return x;
  }
  for (let k = 0; k < -n; k += 1) { x = berlinTagPlus(x, -1); while (!istWerktag(x)) x = berlinTagPlus(x, -1); }
  return x;
}

/** Les rangs des remplaçants de la démo, par affectation du magasin de base (zid). */
const RANG = Object.freeze({ "7b000000-0000-4000-8000-00000000b002": 1, "7b000000-0000-4000-8000-00000000b004": 1,
  "7b000000-0000-4000-8000-00000000b007": 1, "7b000000-0000-4000-8000-00000000b008": 2 });
const fid = (n) => `7b000000-0000-4000-8000-0000000d3f0${n}`;
const uid = (n) => `7b000000-0000-4000-8000-0000000d3e0${n}`;

const kontoVon = (p) => DEMO_KONTEN.find((k) => k.profil_id === p) || null;
const nameVon = (p) => (kontoVon(p) || { name: null }).name;
const emailVon = (p) => (kontoVon(p) || { email: null }).email;
const aktiv = (p) => !!(kontoVon(p) || {}).aktiv;

/**
 * LA JUMELLE PROVISOIRE de `traegerAm` (D2, logic.js — M8.ctrl) : le porteur d'une fonction un jour.
 * Rend { art: "gehalten" | "vertreten" | "ungedeckt", traeger: [{ profil_id, rang }], geteilt, ohne_inhaber }.
 * `welt` = { zuordnungen, abwesend(profil, datum), aktiv(profil), kannNicht(funktion_id, datum, profil) }.
 */
export function traegerEntwurf(funktion_id, datum, welt) {
  const zu = (welt.zuordnungen || []).filter((z) => z && z.funktion_id === funktion_id && !z.archiviert_am && gilt(z, datum));
  const haupt = zu.filter((z) => z.art === "haupt");
  const da = haupt.filter((z) => welt.aktiv(z.profil_id) && !welt.abwesend(z.profil_id, datum));
  const geteilt = new Set(haupt.map((z) => z.profil_id)).size > 1;
  const ohne_inhaber = haupt.filter((z) => welt.aktiv(z.profil_id)).length === 0;
  if (da.length) return { art: "gehalten", traeger: [...new Set(da.map((z) => z.profil_id))].map((p) => ({ profil_id: p, rang: null })), geteilt, ohne_inhaber };
  const vert = zu.filter((z) => z.art === "vertretung" && !haupt.some((h) => h.profil_id === z.profil_id))
    .sort((a, b) => (a.rang ?? 1e9) - (b.rang ?? 1e9) || (a.profil_id < b.profil_id ? -1 : 1));
  for (const v of vert) {
    if (welt.aktiv(v.profil_id) && !welt.abwesend(v.profil_id, datum) && !welt.kannNicht(funktion_id, datum, v.profil_id)) {
      return { art: "vertreten", traeger: [{ profil_id: v.profil_id, rang: v.rang ?? null }], geteilt, ohne_inhaber };
    }
  }
  return { art: "ungedeckt", traeger: [], geteilt, ohne_inhaber };
}

function anfang(heute, roh) {
  const P = DEMO_PROFILE;
  const w = (n) => werktagPlus(heute, n);
  // le dernier jour futur où Ben est déjà absent au magasin de base (absence posée d'avance) : Anna s'y absente aussi
  const benWeg = (roh && Array.isArray(roh.tage) ? roh.tage : [])
    .filter((t) => t.profil_id === P.ben && t.datum > heute && ABWESEND_STATUS.includes(t.status)).map((t) => t.datum).sort();
  const annaWeg = benWeg.length ? benWeg[benWeg.length - 1] : w(9);
  const fenster = [
    { id: fid(1), profil_id: P.ben, von: w(0), bis: w(1), quelle: "leitung", version: 1, archiviert_am: null },
    { id: fid(2), profil_id: P.carla, von: w(3), bis: w(4), quelle: "selbst", version: 1, archiviert_am: null },
    { id: fid(3), profil_id: P.anna, von: annaWeg, bis: annaWeg, quelle: "selbst", version: 1, archiviert_am: null },
    { id: fid(4), profil_id: P.david, von: w(6), bis: null, quelle: "leitung", version: 1, archiviert_am: null },
    { id: fid(5), profil_id: P.anna, von: w(-12), bis: w(-11), quelle: "selbst", version: 1, archiviert_am: null },
  ];
  const uebergaben = [
    { id: uid(1), funktion_id: "abrechnung", fenster_id: fid(1), von_profil: P.ben, ab: w(0), bis: w(1),
      notiz: "Demo: Bitte die Nachweise der Kolonne 2 bis Mittag prüfen. Die Sammelrechnung Projekt Nord liegt im Ordner.",
      offene_punkte: [{ text: "Demo: Rückfrage Lieferant Süd beantworten" }, { text: "Demo: Mahnlauf nicht vor Donnerstag starten" }],
      rueckgabe_notiz: null, rueckgabe_am: null, rueckgabe_von: null },
    { id: uid(2), funktion_id: "disposition", fenster_id: fid(5), von_profil: P.anna, ab: w(-12), bis: w(-11),
      notiz: "Demo: Wochenplan steht, Kolonne 3 braucht ab Mittwoch den Transporter.", offene_punkte: [],
      rueckgabe_notiz: "Demo: Zwei Rückfragen von Baustelle Nord sind noch offen, der Rest ist erledigt.",
      rueckgabe_am: `${w(-10)}T07:30:00.000Z`, rueckgabe_von: P.ben },
  ];
  // David sagt für den zweiten Tag von Carlas Abwesenheit « Kann nicht vertreten » (ohne Grund).
  const kannNicht = [{ funktion_id: "verwaltung", datum: w(4), profil_id: P.david }];
  return { fenster, uebergaben, kannNicht };
}

/**
 * Le magasin D3 de démo. Il lit le magasin du module (`basis`, demo.js : affectations, statuts du jour)
 * et y ajoute fenêtres, rangs, Übergaben, « Kann nicht ». `ich` = la personne connectée.
 */
export function vertretungDemoErstellen({ heute = heuteIso, ich = DEMO_ICH, leitung = true, basis = () => demoTagesbericht() } = {}) {
  const heuteJetzt = () => (typeof heute === "function" ? heute() : heute);
  const d3 = anfang(heuteJetzt(), (() => { try { return basis()._stand(); } catch { return null; } })());
  const tor = (fn) => { try { return kopie(fn()); } catch (e) { if (e instanceof Refus) return { fehler: e.message, code: e.code }; throw e; } };

  /** Le monde de la règle, lu à chaque appel (le magasin de base peut avoir changé). */
  function welt() {
    const roh = basis()._stand();
    const funktionAktiv = new Set(roh.funktionen.filter((f) => !f.archiviert_am).map((f) => f.id));
    const zuordnungen = roh.zuordnungen.filter((z) => funktionAktiv.has(z.funktion_id)).map((z) => ({ ...z, rang: z.art === "vertretung" ? (RANG[z.id] ?? null) : null }));
    const status = new Map(roh.tage.map((t) => [`${t.profil_id}|${t.datum}`, t.status]));
    const fensterAn = (p, d) => d3.fenster.some((f) => !f.archiviert_am && f.profil_id === p && f.von <= d && (f.bis == null || f.bis >= d));
    return {
      roh, zuordnungen,
      funktionen: roh.funktionen.filter((f) => !f.archiviert_am).sort((a, b) => a.position - b.position),
      abwesend: (p, d) => fensterAn(p, d) || ABWESEND_STATUS.includes(status.get(`${p}|${d}`)),
      aktiv,
      kannNicht: (f, d, p) => d3.kannNicht.some((k) => k.funktion_id === f && k.datum === d && k.profil_id === p),
    };
  }
  const funktionName = (W, id) => (W.funktionen.find((f) => f.id === id) || { name: "" }).name;
  const zeitraum = (von, bis) => {
    if (!istDatum(von) || !istDatum(bis) || bis < von || tageZwischen(von, bis) > LESEN_MAX_TAGE) refus(D3_TEXTE.zeitraum, "22023");
  };

  // ---- « Meine Vertretung » : ce que LA PERSONNE reçoit (jamais un statut, une quelle, un id de titulaire) ----
  function meineLesen({ von, bis } = {}) {
    zeitraum(von, bis);
    const W = welt();
    const h = heuteJetzt();
    const meineVert = W.zuordnungen.filter((z) => z.profil_id === ich && z.art === "vertretung" && !z.archiviert_am);
    const tage = [];
    for (const d of werktage(von, bis)) {
      if (W.abwesend(ich, d)) continue;   // abwesend soi-même : on ne m'appelle pas, rien à montrer
      const funktionen = [];
      for (const z of meineVert.filter((x) => gilt(x, d))) {
        if (W.zuordnungen.some((x) => x.profil_id === ich && x.funktion_id === z.funktion_id && x.art === "haupt" && gilt(x, d))) continue;
        const t = traegerEntwurf(z.funktion_id, d, W);
        const rolle = W.kannNicht(z.funktion_id, d, ich) ? "abgemeldet"
          : t.art === "vertreten" && t.traeger[0].profil_id === ich ? "zu_vertreten" : "nicht_dran";
        funktionen.push({ funktion_id: z.funktion_id, name: funktionName(W, z.funktion_id), rolle, rang: z.rang });
      }
      if (funktionen.length) tage.push({ datum: d, funktionen });
    }
    // mes fenêtres : qui porte mes fonctions (au premier jour ouvré à venir de la fenêtre)
    const fenster = d3.fenster.filter((f) => !f.archiviert_am && f.profil_id === ich && (f.bis == null || f.bis >= berlinTagPlus(h, -30)))
      .sort((a, b) => (a.von < b.von ? -1 : 1))
      .map((f) => {
        const kandidat = f.von >= h ? f.von : (f.bis == null || f.bis >= h ? h : f.von);
        const d0 = werktagPlus(kandidat, 0);
        const meine = W.zuordnungen.filter((z) => z.profil_id === ich && z.art === "haupt" && gilt(z, d0));
        return {
          id: f.id, von: f.von, bis: f.bis, version: f.version,
          vertretung: meine.map((z) => {
            const t = traegerEntwurf(z.funktion_id, d0, W);
            const wer = t.traeger[0] || null;
            return { funktion_id: z.funktion_id, name: funktionName(W, z.funktion_id), traeger_name: wer ? nameVon(wer.profil_id) : null,
              rang: wer ? wer.rang : null, ungedeckt: t.art === "ungedeckt" };
          }),
        };
      });
    // Übergaben à moi : je suis le porteur effectif au premier jour (≥ aujourd'hui) de la période
    const uebergaben = d3.uebergaben.filter((u) => u.bis >= h && u.von_profil !== ich).filter((u) => {
      const d0 = werktagPlus(u.ab >= h ? u.ab : h, 0);
      const t = traegerEntwurf(u.funktion_id, d0, W);
      return t.art === "vertreten" && t.traeger[0].profil_id === ich;
    }).map((u) => ({ id: u.id, funktion_id: u.funktion_id, name: funktionName(W, u.funktion_id), ab: u.ab, bis: u.bis,
      von_name: nameVon(u.von_profil), notiz: u.notiz, offene_punkte: u.offene_punkte.map((p) => ({ text: p.text })) }));
    // au retour, le titulaire lit SEULEMENT l'Übergabe et la Rückgabe-Notiz (décision TB.2, délégation)
    const rueckgaben = d3.uebergaben.filter((u) => u.von_profil === ich && u.rueckgabe_notiz)
      .map((u) => ({ id: u.id, funktion_id: u.funktion_id, name: funktionName(W, u.funktion_id), fenster_id: u.fenster_id,
        von_name: nameVon(u.rueckgabe_von), notiz: u.rueckgabe_notiz, am: u.rueckgabe_am }));
    return { von, bis, heute: h, tage, fenster, uebergaben, rueckgaben };
  }

  // ---- le Vertretungsplan de la leitung ----
  function planLesen({ von, bis } = {}) {
    if (!leitung) refus(D3_TEXTE.nurLeitung, "42501");
    zeitraum(von, bis);
    const W = welt();
    const h = heuteJetzt();
    const tage = werktage(von, bis);
    const personen = DEMO_KONTEN.filter((k) => k.aktiv).map((k) => k.profil_id);
    const last = new Map(personen.map((p) => [p, new Map(tage.map((d) => [d, 0]))]));
    const hinweise = [];
    const funktionen = W.funktionen.map((f) => {
      let geteilt = false;
      const zellen = tage.map((d) => {
        const t = traegerEntwurf(f.id, d, W);
        geteilt = geteilt || t.geteilt;
        for (const x of t.traeger) if (last.has(x.profil_id)) last.get(x.profil_id).set(d, last.get(x.profil_id).get(d) + 1);
        if (t.art === "ungedeckt" && d >= h) hinweise.push({ art: "ungedeckt", funktion_id: f.id, name: f.name, datum: d });
        if (t.ohne_inhaber && d >= h && !hinweise.some((x) => x.art === "ohne_inhaber" && x.funktion_id === f.id)) hinweise.push({ art: "ohne_inhaber", funktion_id: f.id, name: f.name, datum: d });
        return { datum: d, art: t.art, traeger: t.traeger.map((x) => ({ profil_id: x.profil_id, email: emailVon(x.profil_id), rang: x.rang })) };
      });
      return { funktion_id: f.id, name: f.name, geteilt, zellen };
    });
    const fenster = d3.fenster.filter((f) => !f.archiviert_am && (f.bis == null || f.bis >= von) && f.von <= bis)
      .sort((a, b) => (a.von < b.von ? -1 : a.von > b.von ? 1 : a.id < b.id ? -1 : 1))
      .map((f) => ({ id: f.id, profil_id: f.profil_id, email: emailVon(f.profil_id), von: f.von, bis: f.bis, quelle: f.quelle, version: f.version }));
    for (const f of d3.fenster.filter((x) => !x.archiviert_am && x.bis == null)) {
      hinweise.push({ art: "ohne_ende", profil_id: f.profil_id, email: emailVon(f.profil_id), datum: f.von });
    }
    return {
      von, bis, heute: h, tage, funktionen, fenster, hinweise,
      last: personen.map((p) => {
        const je = tage.map((d) => ({ datum: d, anzahl: last.get(p).get(d) }));
        return { profil_id: p, email: emailVon(p), je_tag: je, max: je.reduce((m, x) => Math.max(m, x.anzahl), 0) };
      }),
    };
  }

  // ---- poser / changer une fenêtre (soi ; la leitung pour tous) ----
  function fensterSchreiben({ fenster: f, version = null } = {}) {
    if (!f || typeof f !== "object" || Array.isArray(f)) refus(D3_TEXTE.felder, "22023");
    if (Object.keys(f).some((k) => !FENSTER_FELDER.includes(k))) refus(D3_TEXTE.felder, "22023");
    const h = heuteJetzt();
    const wer = f.profil_id || ich;
    if (wer !== ich && !leitung) refus(D3_TEXTE.nurEigene, "42501");
    if (!DEMO_KONTEN.some((k) => k.profil_id === wer && k.aktiv)) refus(D3_TEXTE.keinRecht, "42501");
    const von = f.von, bis = f.bis == null || f.bis === "" ? null : f.bis;
    if (!istDatum(von) || (bis != null && !istDatum(bis))) refus(D3_TEXTE.datum, "22023");
    if (bis != null && bis < von) refus(D3_TEXTE.bisVorVon, "22023");
    if (bis != null && tageZwischen(von, bis) > FENSTER_MAX_TAGE) refus(D3_TEXTE.zuLang, "22023");
    const alt = f.id ? d3.fenster.find((x) => x.id === f.id && !x.archiviert_am) : null;
    if (f.id && !alt) refus(D3_TEXTE.unbekannt, "22023");
    if (alt && alt.profil_id !== wer) refus(D3_TEXTE.keinRecht, "42501");
    if (alt && version !== alt.version) refus(D3_TEXTE.version, "40001");
    // un début déjà passé et inchangé reste (on raccourcit une fenêtre en cours) ; un début neuf : règles de pose
    if (!alt || alt.von !== von) {
      if (leitung && wer !== ich ? von < berlinTagPlus(h, -RUECKWIRKEND_TAGE) : von < h) refus(leitung && wer !== ich ? D3_TEXTE.ruckwirkend : D3_TEXTE.abHeute, "22023");
    }
    const schneidet = d3.fenster.some((x) => !x.archiviert_am && x.profil_id === wer && x.id !== (alt && alt.id)
      && x.von <= (bis ?? "9999-12-31") && (x.bis == null || x.bis >= von));
    if (schneidet) refus(D3_TEXTE.ueberschneidet, "22023");
    if (alt) { alt.von = von; alt.bis = bis; alt.version += 1; return { id: alt.id, version: alt.version }; }
    const neu = { id: `7b000000-0000-4000-8000-0000000d3f${String(10 + d3.fenster.length).padStart(2, "0")}`, profil_id: wer, von, bis,
      quelle: wer === ich ? "selbst" : "leitung", version: 1, archiviert_am: null };
    d3.fenster.push(neu);
    return { id: neu.id, version: 1 };
  }

  // ---- « Kann nicht vertreten » (sans motif), et le retour « Doch vertreten » ----
  function kannNicht({ funktion_id, datum, zurueck = false } = {}) {
    const h = heuteJetzt();
    if (!istDatum(datum)) refus(D3_TEXTE.datum, "22023");
    if (datum < h || tageZwischen(h, datum) > 90) refus(D3_TEXTE.vergangen, "22023");
    const W = welt();
    const ist = W.kannNicht(funktion_id, datum, ich);
    if (zurueck) {
      if (ist) d3.kannNicht = d3.kannNicht.filter((k) => !(k.funktion_id === funktion_id && k.datum === datum && k.profil_id === ich));
      return { ok: true };
    }
    if (ist) return { ok: true };
    const t = traegerEntwurf(funktion_id, datum, W);
    if (!(t.art === "vertreten" && t.traeger[0].profil_id === ich)) refus(D3_TEXTE.nichtDran, "22023");
    d3.kannNicht.push({ funktion_id, datum, profil_id: ich });
    return { ok: true };
  }

  return Object.freeze({
    ich,
    meineLesen: (a) => tor(() => meineLesen(a)),
    planLesen: (a) => tor(() => planLesen(a)),
    fensterSchreiben: (a) => tor(() => fensterSchreiben(a)),
    kannNicht: (a) => tor(() => kannNicht(a)),
    /** Bancs : l'état brut D3 (copie). */
    _stand: () => kopie(d3),
  });
}

let speicher = null;
/** Le magasin D3 de démo de l'onglet (créé au premier appel). */
export function demoVertretung() {
  if (!speicher) speicher = vertretungDemoErstellen();
  return speicher;
}
/** Bancs : repartir du magasin d'origine. */
export function _vertretungDemoZuruecksetzen() { speicher = null; }
