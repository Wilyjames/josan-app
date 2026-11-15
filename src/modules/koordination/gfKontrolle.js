// ============================================================
//  gfKontrolle — « Kontrolle je Abteilung » du profil Geschäftsführung.
//
//  13.11.2026 · M3.gf38, L1-L2 (PLAN travail/M3.gf38/PLAN.md, bus coord/bus-1111).
//  Ordre du propriétaire : « pour toutes les autres Abteilungen, un point de
//  résumé qui lui permet de prendre des décisions ».
//
//  Logique PURE, sans écran. Elle part des tuiles qui existent déjà
//  (`abteilungsKacheln`, logic.js) et y ajoute, par Abteilung :
//    · une Ampel (gruen / gelb / rot ; "" = nicht gemessen),
//    · le nombre de décisions ouvertes dont l'Abteilung est propriétaire
//      (`besitzer` des entrées de la file `entscheidungen`),
//    · la vue de détail (lecture) — la même que la tuile actuelle.
//  Quatre Abteilungen n'avaient pas de tuile (QM, Unterkunft & Fahrten,
//  Koordination ; Projektmanagement seulement si les LV-Lose sont lus) :
//  elles en reçoivent une ici, « nicht gemessen » tant que leurs chiffres
//  ne sont pas fournis.
//
//  Écran derrière read_from["gf:profil_v2"] (AUS par défaut) : sans
//  l'interrupteur, rien de ce fichier n'est rendu.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js"; import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // T44 ROLLEN-VRAIS-DROITS (15.11.2026) : le nom de role ne decide plus la forme du poste de la direction — droit nomme sonder.gf_cockpit_profil, repli ecrit dans l'appel = ["chefin"], donc le comportement d'aujourd'hui mot pour mot tant que le serveur ne connait pas le droit (patron FZ-07). Aucun acces en jeu : le menu vivant garde l'entree (App.jsx:4040 filtre par allow = ansichtenVon). Banc src/__tests__/rechte/rollen-inventar-wache.test.js
import { abteilungsKacheln, abteilungIc, ABTEILUNG_VIEW, istUeberfaellig, berichtStatus } from "./logic.js";

export const GF_PROFIL_SCHALTER = "gf:profil_v2";
export const NICHT_GEMESSEN = "nicht gemessen";
/** "an" seul allume ; absent ou autre valeur : AUS (écran actuel). */
export const gfProfilV2An = () => { try { return schalterAn(GF_PROFIL_SCHALTER); } catch { return false; } };

/** Vues de détail des tuiles neuves (lecture ; toutes déjà dans l'allow GF). */
export const GF_KONTROLLE_VIEW = Object.freeze({
  ...ABTEILUNG_VIEW,
  qm: "qmcockpit",
  unterkunft: "unterkunft",
  teamleiter: "todosall",
  projektmanager: "projekte",
});

const zahl = (x) => (x == null || x === "" || !Number.isFinite(+x) ? null : +x);
const summe = (...xs) => xs.reduce((s, x) => s + (zahl(x) || 0), 0);

/** Une tuile neuve : `werte` absent → nicht gemessen, Ampel "". */
function neueKachel(rolle, titel, werte, felder) {
  const gemessen = !!werte && felder.some(([k]) => zahl(werte[k]) != null);
  const metriken = felder.map(([k, label]) => {
    const w = gemessen ? zahl(werte[k]) : null;
    return { label, wert: w == null ? NICHT_GEMESSEN : w, alarm: (w || 0) > 0 };
  });
  const alarme = gemessen ? summe(...felder.map(([k]) => werte[k])) : 0;
  return {
    rolle, ic: abteilungIc(rolle), titel,
    haupt: gemessen ? (alarme > 0 ? `${alarme} offen` : "im Plan") : NICHT_GEMESSEN,
    metriken,
    farbe: gemessen ? (alarme > 0 ? "rot" : "gruen") : "",
  };
}

/** Les tuiles des Abteilungen qui n'en avaient pas. */
export function zusatzKacheln(d = {}) {
  return [
    neueKachel("qm", "Qualitätsmanagement", d.qm,
      [["wirksamkeitOffen", "Wirksamkeit zu prüfen"], ["massnahmenUeberfaellig", "Maßnahmen überfällig"]]),
    neueKachel("unterkunft", "Unterkunft & Fahrten", d.unterkunft,
      [["ohneUnterkunft", "ohne Unterkunft"], ["ohneFahrt", "ohne Fahrgemeinschaft"]]),
    neueKachel("teamleiter", "Koordination", d.koordination,
      [["aufgabenUeberfaellig", "Aufgaben überfällig"], ["aufgabenBlockiert", "Aufgaben blockiert"]]),
  ];
}

/** Décisions ouvertes par Abteilung propriétaire. `file` = sortie de
 *  `entscheidungen(welt)` (ou null si non lue). */
export function entscheidungenJeAbteilung(file) {
  const m = new Map();
  if (!Array.isArray(file)) return m;
  for (const e of file) {
    if (!e || !e.besitzer) continue;
    const r = m.get(e.besitzer) || { offen: 0, rot: 0, orange: 0 };
    r.offen += 1;
    if (e.schwere === "rot") r.rot += 1;
    else if (e.schwere === "orange") r.orange += 1;
    m.set(e.besitzer, r);
  }
  return m;
}

/** L'Ampel d'une Abteilung.
 *  rot   : une décision rouge l'attend ;
 *  gelb  : la tuile porte une alarme, ou une décision orange l'attend ;
 *  gruen : mesuré, rien d'ouvert ;
 *  ""    : rien de mesuré (on ne colore pas ce qu'on n'a pas lu). */
export function abteilungsAmpel(kachel, ent) {
  const e = ent || { offen: 0, rot: 0, orange: 0 };
  if (e.rot > 0) return "rot";
  if (kachel && kachel.farbe === "rot") return "gelb";
  if (e.orange > 0) return "gelb";
  if (kachel && kachel.farbe === "gruen") return "gruen";
  if (e.offen > 0) return "gelb";
  return "";
}

const AMPEL_RANG = { rot: 3, gelb: 2, gruen: 1, "": 0 };
export const AMPEL_TEXT = Object.freeze({ rot: "handeln", gelb: "beobachten", gruen: "im Plan", "": NICHT_GEMESSEN });

/** Le tableau complet « Kontrolle je Abteilung ».
 *  `daten` = l'objet passé aujourd'hui à `abteilungsKacheln` (+ qm,
 *  unterkunft, koordination) ; `file` = la file des décisions.
 *  Rend { kacheln, gesamt } : les tuiles triées (rot d'abord) et l'Ampel
 *  globale (la pire mesurée). */
/** Somme des alarmes chiffrées d'une tuile (les métriques marquées ⚠). */
export function kachelAlarme(k) {
  return (k && Array.isArray(k.metriken) ? k.metriken : [])
    .reduce((s, m) => s + (m && m.alarm && Number.isFinite(+m.wert) ? +m.wert : 0), 0);
}

/** `steuerung` (gf38 L5, gfLeitlinien.js) : { schwellen: {rolle: n}, schwerpunkte: [rolle] }.
 *  Une Schwelle posée par la GF met l'Abteilung au rouge dès n alarmes ;
 *  un Schwerpunkt passe devant à Ampel égale. Absent : la règle de L1, telle quelle. */
export function gfAbteilungsKontrolle(daten = {}, file = null, steuerung = null) {
  const schwellen = (steuerung && steuerung.schwellen) || {};
  const schwerpunkte = new Set((steuerung && steuerung.schwerpunkte) || []);
  const basis = abteilungsKacheln(daten || {});
  const alle = [...basis, ...zusatzKacheln(daten || {})];
  const je = entscheidungenJeAbteilung(file);
  const kacheln = alle.map((k, i) => {
    const ent = je.get(k.rolle) || { offen: 0, rot: 0, orange: 0 };
    const grenze = schwellen[k.rolle];
    const ampel = grenze && kachelAlarme(k) >= grenze ? "rot" : abteilungsAmpel(k, ent);
    return {
      ...k,
      ampel, ampelText: AMPEL_TEXT[ampel],
      entscheidungenOffen: ent.offen,
      entscheidungenGelesen: Array.isArray(file),
      view: GF_KONTROLLE_VIEW[k.rolle] || k.view || null,
      reihe: i, schwerpunkt: schwerpunkte.has(k.rolle),
    };
  }).sort((a, b) => (AMPEL_RANG[b.ampel] - AMPEL_RANG[a.ampel]) || (Number(b.schwerpunkt) - Number(a.schwerpunkt)) || (a.reihe - b.reihe));
  const gesamt = kacheln.reduce((g, k) => (AMPEL_RANG[k.ampel] > AMPEL_RANG[g] ? k.ampel : g), "");
  return { kacheln, gesamt, gesamtText: AMPEL_TEXT[gesamt] };
}

// ------------------------------------------------------------
//  L3 · AUFGABENBLICK — ce qui attend la Geschäftsführung, en un écran :
//  ses tâches, les décisions de la file, les Berichte neufs, les Ziele
//  gemeldet (à prüfen). Rien n'est recalculé : les listes viennent de
//  `useKoordination` et de la file, telles que les autres écrans les lisent.
//  `null` = non lu (on ne dit pas « 0 » pour ce qui n'a pas été lu).
// ------------------------------------------------------------

const TODO_FERTIG = new Set(["erledigt", "geprueft", "storniert", "verworfen"]);

export function gfAufgabenblick({ todos = null, ziele = null, berichte = null, file = null, akteur = "chefin", jetzt = new Date() } = {}) {
  const meine = Array.isArray(todos)
    ? todos.filter((t) => t && t.besitzerRolle === akteur && !TODO_FERTIG.has(t.status))
      .map((t) => ({ ...t, ueberfaellig: istUeberfaellig(t, jetzt) }))
      .sort((a, b) => (Number(b.ueberfaellig) - Number(a.ueberfaellig)) || String(a.frist || "~").localeCompare(String(b.frist || "~")))
    : null;
  const entscheidungen = Array.isArray(file) ? file : null;
  const berichteNeu = Array.isArray(berichte) ? berichte.filter((b) => berichtStatus(b) === "neu") : null;
  const zieleZuPruefen = Array.isArray(ziele) ? ziele.filter((z) => z && z.status === "gemeldet") : null;
  const n = (l) => (l ? l.length : null);
  return {
    meine, entscheidungen, berichteNeu, zieleZuPruefen,
    zaehler: {
      aufgaben: n(meine), ueberfaellig: meine ? meine.filter((t) => t.ueberfaellig).length : null,
      entscheidungen: n(entscheidungen), rot: entscheidungen ? entscheidungen.filter((e) => e.schwere === "rot").length : null,
      berichte: n(berichteNeu), ziele: n(zieleZuPruefen),
    },
  };
}

// ------------------------------------------------------------
//  L6 · LE MENU GF (13.11.2026, réponse du propriétaire : « Oui sort tout du
//  menu sauf Disposition et Kommunikation »). Fonction PURE : elle reçoit
//  NAVG (App.jsx) et rend le menu à montrer.
//   · AUS (défaut) ou tout autre profil que chefin : NAVG LUI-MÊME (le même
//     objet), donc le menu d'aujourd'hui au caractère près ;
//   · "an" + chefin : en tête le cockpit GF (ses 4 onglets), puis les groupes de
//     Disposition (PLANUNG — Material et Kraftstoff y sont —, UNTERKUNFT &
//     FAHRTEN) et KOMMUNIKATION, copiés de NAVG tels quels, dans l'ordre de
//     NAVG. Tout le reste sort du MENU, pas des droits : « Details ansehen »
//     y mène (GF_KONTROLLE_VIEW), et l'allow du profil ne perd rien.
// ------------------------------------------------------------
export const GF_NAV_GRUPPE = "GESCHÄFTSFÜHRUNG";
export const GF_NAV_BLEIBEN = Object.freeze(["PLANUNG", "KOMMUNIKATION", "UNTERKUNFT & FAHRTEN"]);
// Décision M4 (14.11, …44fl) : les quatre écrans sont des ONGLETS de la vue gfcockpit (même vue,
// même droit) ; aucune vue neuve dans DISPO_ALLOW, aucun droit neuf, aucune migration.
export const GF_NAV_ANSICHTEN = Object.freeze(["gfcockpit"]);
export const GF_REITER = Object.freeze([
  Object.freeze(["gfaufgaben", "Aufgabenblick"]),
  Object.freeze(["gfcockpit", "Lagebild"]),
  Object.freeze(["gfkontrolle", "Abteilungen im Blick"]),
  Object.freeze(["gfsteuerung", "Steuerung & Leitlinien"]),
]);
export const GF_REITER_START = "gfaufgaben";   // la GF arrive sur son Aufgabenblick
/** Les onglets ne s'allument que sur la vue gfcockpit, pour chefin, sous "an", et quand l'HÔTE
 *  montre le menu GF (`gfReiter`, posé par App.jsx). Sans l'hôte, le cockpit reste celui
 *  d'aujourd'hui même EIN (banc gf38-aus-bit-genau, L3-L4). */
export function gfReiterAktiv(view, akteur, an = gfProfilV2An, gastgeber = true) {
  return gastgeber === true && view === "gfcockpit" && !!akteur && rechtOderStandard("sonder.gf_cockpit_profil", akteur, ["chefin"]) && an() === true;
}
/** Le même menu que gfNav, groupe par groupe, pour la ligne `const NAV=NAVG.map(…)` d'App.jsx
 *  (le texte de cette ligne est épinglé) : AUS ou autre profil = `items` lui-même ; "an" + chefin :
 *  le cockpit GF seul pour GESCHÄFTSFÜHRUNG, les groupes gardés tels quels, les autres vides (la
 *  ligne les retire, `.filter(g=>g[1].length)`). Ordre : celui de NAVG (SMART sort, la GF est en tête). */
export function gfMenuGruppe(drole, grp, items, I = {}, an = gfProfilV2An) {
  if (!drole || !rechtOderStandard("sonder.gf_cockpit_profil", drole, ["chefin"]) || !an()) return items;
  if (grp === GF_NAV_GRUPPE) return gfNavKopf(I)[1];
  return GF_NAV_BLEIBEN.includes(grp) ? items : [];
}
export function gfNavKopf(I = {}) {
  return [GF_NAV_GRUPPE, [["gfcockpit", "Geschäftsführung", I.chart]]];
}
export function gfNav(drole, navg, I = {}, an = gfProfilV2An) {
  if (!drole || !rechtOderStandard("sonder.gf_cockpit_profil", drole, ["chefin"]) || !an()) return navg;
  return [gfNavKopf(I), ...(Array.isArray(navg) ? navg : []).filter((g) => GF_NAV_BLEIBEN.includes(g && g[0]))];
}
/** Pour NOMMER une vue (libellé, fil d'Ariane, refus) : le menu GF d'abord,
 *  puis NAVG entier — une vue sortie du menu garde son nom. AUS : NAVG lui-même. */
export function gfNavAlle(drole, navg, I = {}, an = gfProfilV2An) {
  const m = gfNav(drole, navg, I, an);
  return m === navg ? navg : [...m, ...(Array.isArray(navg) ? navg : [])];
}
