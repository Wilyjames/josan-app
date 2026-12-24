// ============================================================
//  Z1 · ÉTAPE 5b (13.12.2026) — L'APERÇU D'IMPACT AVANT D'ENREGISTRER (concept ch. 5, « Six gestes » ; ch. 6, Planung ;
//  ch. 13, « Simuler avant d'agir »). Clé zwilling:modul_band_1213 — AUS : aucun appel, aucun rendu.
//
//  Fonctions PURES. Rien n'est écrit, rien n'est publié au serveur :
//   · impaktDiff — la file AVANT et la file APRÈS le geste (même fonction que le Kompass, sans publication au serveur :
//                  un monde supposé n'est jamais mesuré), fait par fait et profil par profil : ce qui s'ouvre, ce qui
//                  se ferme, ce qui passe au rouge ;
//   · les gestes — bestaetigungImpakt (Bestätigung · Rückmeldung erfassen), tauschImpakt (Anträge · Schichttausch),
//                  planSendenImpakt (Wochenplan · Plan senden) ; freigabeImpakt (Abwesenheit · Einsatz freigeben) est prêt
//                  mais non posé : AbwesenheitenView.jsx est sous la garde d'invariance de la paie : qui est touché (les PROFILS de l'app, jamais une
//                  Funktion du Tagesbericht), combien d'heures QUAND le plan les porte, ce qui s'ouvre ou se ferme ;
//   · nachWirkung — raccordement 3 (un seul classement) : les options d'un même geste rangées par leur effet sur la
//                  chaîne de l'heure (heures laissées sans couverture d'abord les moins nombreuses, puis les faits
//                  rouges ouverts), avec le même départage que la bande (nachEffekt).
//  Une heure inconnue reste inconnue (null) : jamais zéro, jamais estimée. Aucune donnée de paie, aucun montant, aucune
//  donnée de santé : un Vorschuss n'a pas d'aperçu, une Krankmeldung n'entre pas.
// ============================================================
import { entscheidungen, entscheidungenFuerOhneVeroeffentlichung } from "../../../lib/entscheidungen.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { stundenImSpiel, nachEffekt } from "./gesten.js";

export const PROFILE = Object.freeze(Object.keys(DROLE_LABEL));
const txt = (v) => (v == null ? "" : String(v).trim());
const istWelt = (w) => !!w && typeof w === "object";

/** « 07:00 », « 7.30 » → minutes ; autre chose : null. */
function minuten(s) {
  const m = /^(\d{1,2})[:.](\d{2})$/.exec(txt(s));
  if (!m) return null;
  const h = +m[1], mi = +m[2];
  return h < 24 && mi < 60 ? h * 60 + mi : null;
}
/** Les heures d'une Schicht SI le plan les porte (`stunden`, `von`/`bis` ou `uhrzeit` « 07:00-15:30 ») ; sinon null.
 *  Une nuit (bis < von) passe minuit. Heures planifiées brutes : la pause n'est pas déduite, et l'écran le dit. */
export function schichtStunden(s) {
  if (!s || typeof s !== "object") return null;
  if (typeof s.stunden === "number" && Number.isFinite(s.stunden) && s.stunden >= 0) return s.stunden;
  let von = minuten(s.von), bis = minuten(s.bis);
  if ((von == null || bis == null) && txt(s.uhrzeit)) {
    const t = txt(s.uhrzeit).split(/\s*[-–]\s*/);
    if (t.length === 2) { von = minuten(t[0]); bis = minuten(t[1]); }
  }
  if (von == null || bis == null || von === bis) return null;
  return Math.round((((bis - von) + 1440) % 1440) / 6) / 10;
}
/** La somme des heures CONNUES ; `bekannt` = combien de Schichten les portaient. Aucune connue : stunden null. */
export function stundenSumme(schichten) {
  const l = Array.isArray(schichten) ? schichten : [];
  const h = l.map(schichtStunden).filter((x) => x != null);
  return { stunden: h.length ? Math.round(h.reduce((a, b) => a + b, 0) * 10) / 10 : null, bekannt: h.length, gesamt: l.length };
}

const kurz = (e, profile) => ({ id: e.id, regel: e.regel, text: e.text, schwere: e.schwere, stunden: stundenImSpiel(e), ziel: e.ziel, profile });

/** 24.12.2026 (C4) — LA FILE D'UN MONDE, UNE FOIS. L'aperçu la refaisait deux fois par profil et par demande : la page Anträge
 *  se figeait une minute avec 64 échanges ouverts. Le monde d'AVANT est le même pour toutes les demandes d'un même calcul ; il
 *  est oublié dès que ce calcul rend la main (une clé, une Frist ou l'heure changées ensuite se lisent donc toujours). */
let GEMERKT = null;
function fileVon(welt, merken) {
  if (GEMERKT && GEMERKT.has(welt)) return GEMERKT.get(welt);
  let alle = null; try { alle = entscheidungen(welt); } catch { /* illisible : aucun fait, aucun profil */ }
  const x = { alle, ids: new Set((alle || []).filter((e) => !e.nichtGemessen).map((e) => e.id)) };
  if (merken) { if (!GEMERKT) { GEMERKT = new Map(); queueMicrotask(() => { GEMERKT = null; }); } GEMERKT.set(welt, x); }
  return x;
}

/**
 * La file avant et après, sans rien publier. → { oeffnet, schliesst, rot, profile: [{ profil, label, oeffnet, schliesst }] }
 * `oeffnet`/`schliesst` : un fait par identifiant, avec les profils qui le reçoivent. Faits « nicht gemessen » ignorés
 * des deux côtés : un inconnu ne s'ouvre ni ne se ferme.
 */
export function impaktDiff({ vorher, nachher, profile = PROFILE } = {}) {
  const leer = { oeffnet: [], schliesst: [], rot: 0, profile: [] };
  if (!istWelt(vorher) || !istWelt(nachher) || vorher === nachher) return leer;
  const V = fileVon(vorher, true), N = fileVon(nachher, false), a = V.ids, b = N.ids;
  const neu = new Set([...b].filter((x) => !a.has(x))), weg = new Set([...a].filter((x) => !b.has(x)));
  if (!neu.size && !weg.size) return leer;
  if (!V.alle || !N.alle) return leer;
  const auf = new Map(), zu = new Map(), jeProfil = [];
  const kommt = N.alle.filter((e) => neu.has(e.id)), geht = V.alle.filter((e) => weg.has(e.id));   // seuls ces faits changent : eux seuls passent par la distribution
  for (const p of profile) {
    let o = [], s = [];
    try { s = entscheidungenFuerOhneVeroeffentlichung(p, vorher, undefined, geht); o = entscheidungenFuerOhneVeroeffentlichung(p, nachher, undefined, kommt); } catch { continue; }
    for (const e of o) (auf.get(e.id) || auf.set(e.id, { e, p: [] }).get(e.id)).p.push(p);
    for (const e of s) (zu.get(e.id) || zu.set(e.id, { e, p: [] }).get(e.id)).p.push(p);
    if (o.length || s.length) jeProfil.push({ profil: p, label: DROLE_LABEL[p] || p, oeffnet: o.length, schliesst: s.length });
  }
  const liste = (m) => nachEffekt([...m.values()].map((x) => ({ ...x.e, _p: x.p }))).map((e) => kurz(e, e._p));
  const oeffnet = liste(auf);
  return { oeffnet, schliesst: liste(zu), rot: oeffnet.filter((e) => e.schwere === "rot").length, profile: jeProfil };
}

/** Les faits de la file d'AUJOURD'HUI qui portent sur les objets touchés (sid ou chantier) : ils changent avec le geste. */
export function beruehrteFaelle(faelle, { sids = [], baustellen = [] } = {}) {
  const S = new Set(sids.map(txt).filter(Boolean));
  const B = new Set(baustellen.map((b) => txt(b).toLowerCase()).filter(Boolean));
  if (!S.size && !B.size) return [];
  return nachEffekt((Array.isArray(faelle) ? faelle : []).filter((e) => e && !e.nichtGemessen
    && ((e.sid && S.has(txt(e.sid))) || (e.baustelle && B.has(txt(e.baustelle).toLowerCase())))))
    .map((e) => kurz(e, null));
}

/** Raccordement 3 — un seul classement : l'option qui laisse le moins d'heures sans couverture d'abord (inconnu après
 *  zéro, jamais avant), puis le moins de faits rouges ouverts, puis l'ordre donné. */
export function nachWirkung(optionen) {
  return (Array.isArray(optionen) ? optionen : []).map((o, i) => ({ o, i }))
    .sort((x, y) => ((x.o.offeneStunden ?? 1e9) - (y.o.offeneStunden ?? 1e9)) || ((x.o.rot || 0) - (y.o.rot || 0)) || (x.i - y.i))
    .map((x, rang) => ({ ...x.o, rang: rang + 1 }));
}

const profil = (p, was) => ({ profil: p, label: DROLE_LABEL[p] || p, was });
const ohneDoppel = (l) => [...new Set(l.map(txt).filter(Boolean))];

/** Abwesenheit · « Einsatz freigeben? » — un congé accordé rencontre des Schichten planifiées.
 *  `f` : la demande de libération (schichten : [{ baustelle, datum, sid?, uhrzeit?|von/bis?|stunden? }]). */
export function freigabeImpakt({ f, faelle = [] } = {}) {
  if (!f || typeof f !== "object") return null;
  const schichten = Array.isArray(f.schichten) ? f.schichten : [];
  const h = stundenSumme(schichten);
  const baustellen = ohneDoppel(schichten.map((s) => s && s.baustelle));
  const n = schichten.length;
  const optionen = nachWirkung([
    { key: "freigegeben", label: "Freigeben — er geht aus der Schicht", offeneStunden: n ? h.stunden : 0, rot: 0,
      punkte: [n ? { art: "rot", text: "Schicht(en) werden frei und müssen neu besetzt werden", zahl: n } : { art: "ok", text: "Keine geplante Schicht betroffen" }],
      betroffen: n ? [profil("einsatzleiter", "Schicht neu besetzen"), profil("fahrgemeinschaft", "Fahrt neu ordnen"),
        profil("unterkunft", "Bett wird frei"), profil("lnb", "Nachweis der Woche ändert sich")] : [] },
    { key: "abgelehnt", label: "Ablehnen — Schicht bleibt", offeneStunden: 0, rot: 0,
      punkte: [{ art: "ok", text: "Der Plan bleibt, wie er ist" }, { art: "info", text: "Der Mitarbeiter arbeitet trotz genehmigtem Urlaub" }],
      betroffen: [] },
  ]);
  return {
    geste: "freigabe", titel: "Was diese Entscheidung bewirkt", schichten: n, stunden: h.stunden, stundenBekannt: h.bekannt,
    baustellen, optionen, oeffnet: [], schliesst: [], rot: 0,
    beruehrt: beruehrteFaelle(faelle, { sids: schichten.map((s) => s && s.sid), baustellen }),
  };
}

/** Anträge · Schichttausch genehmigen / ablehnen. Les deux décisions ferment le fait « Schichttausch wartet auf
 *  Entscheidung » de la file (source tauschOffen) ; l'accord ouvre l'étape « im Plan eintragen ». Vorschuss : null. */
export function tauschImpakt({ antrag, welt = null, faelle = [] } = {}) {
  const a = antrag && typeof antrag === "object" ? antrag : null;
  if (!a || a.typ !== "tausch") return null;
  const ref = a.schichtRef && typeof a.schichtRef === "object" ? a.schichtRef : {};
  const nachher = istWelt(welt) && Array.isArray(welt.tauschOffen)
    ? { ...welt, tauschOffen: welt.tauschOffen.filter((x) => !x || txt(x.id) !== txt(a.id)) } : null;
  const d = nachher ? impaktDiff({ vorher: welt, nachher }) : { oeffnet: [], schliesst: [], rot: 0, profile: [] };
  const h = schichtStunden(ref);
  const baustellen = ohneDoppel([ref.baustelle]);
  const optionen = nachWirkung([
    { key: "genehmigt", label: "Genehmigen", offeneStunden: 0, rot: 0,
      punkte: [{ art: "info", text: "Danach: Tausch im Plan eintragen — erst dieser Klick ändert den Plan" }],
      betroffen: [profil("einsatzleiter", "Tausch im Plan eintragen"), profil("fahrgemeinschaft", "Fahrt prüfen")] },
    { key: "abgelehnt", label: "Ablehnen", offeneStunden: 0, rot: 0,
      punkte: [{ art: "ok", text: "Der Plan bleibt, wie er ist" }], betroffen: [] },
  ]);
  return {
    geste: "tausch", titel: "Was diese Entscheidung bewirkt", schichten: Object.keys(ref).length ? 1 : 0, stunden: h, stundenBekannt: h == null ? 0 : 1,
    baustellen, optionen, oeffnet: d.oeffnet, schliesst: d.schliesst, rot: d.rot,
    beruehrt: beruehrteFaelle(faelle, { sids: [ref.sid], baustellen }),
  };
}

/** Wochenplan · « Plan an alle senden » — `lage` de planSendenLage ({ zuSenden, einsaetze }). Après l'envoi, chaque
 *  Schicht envoyée attend sa confirmation : le compte `bestaetigungOffen` monte d'autant (s'il a été mesuré). */
export function planSendenImpakt({ lage, welt = null, faelle = [] } = {}) {
  if (!lage || typeof lage !== "object") return null;
  const namen = new Set((Array.isArray(lage.zuSenden) ? lage.zuSenden : []).map((n) => txt(n).toLowerCase()));
  if (!namen.size) return null;
  const eins = (Array.isArray(lage.einsaetze) ? lage.einsaetze : []).filter((e) => e && namen.has(txt(e.name).toLowerCase()) && txt(e.status) !== "Storniert");
  const h = stundenSumme(eins);
  const baustellen = ohneDoppel(eins.map((e) => e.baustelle));
  const nachher = istWelt(welt) && typeof welt.bestaetigungOffen === "number" && eins.length
    ? { ...welt, bestaetigungOffen: welt.bestaetigungOffen + eins.length } : null;
  const d = nachher ? impaktDiff({ vorher: welt, nachher }) : { oeffnet: [], schliesst: [], rot: 0, profile: [] };
  const problem = Array.isArray(welt && welt.problemSchichten) ? welt.problemSchichten.length : 0;
  const optionen = [{ key: "senden", label: "Plan senden", offeneStunden: 0, rot: d.rot, rang: 1,
    punkte: [
      { art: "info", text: "Personen erhalten ihren Plan", zahl: namen.size },
      eins.length ? { art: "info", text: "Schicht(en) warten danach auf Bestätigung", zahl: eins.length } : null,
      problem ? { art: "rot", text: "Schicht(en) auf Problem-Status gehen mit hinaus", zahl: problem } : null,
    ].filter(Boolean),
    betroffen: [profil("einsatzleiter", "Bestätigungen verfolgen"), profil("fahrgemeinschaft", "Fahrten zum Plan"),
      profil("unterkunft", "Betten zum Plan"), profil("material", "Material zum Plan"), profil("fuhrpark", "Fahrzeuge zum Plan")] }];
  return {
    geste: "plan_senden", titel: "Was das Senden bewirkt", schichten: eins.length, stunden: h.stunden, stundenBekannt: h.bekannt,
    baustellen, optionen, oeffnet: d.oeffnet, schliesst: d.schliesst, rot: d.rot,
    beruehrt: beruehrteFaelle(faelle, { baustellen }).slice(0, 6),
  };
}

/** Bestätigung · « Rückmeldung erfassen » — la réponse d'un Mitarbeiter pour sa semaine (`einsaetze` : ses Schichten
 *  encore ouvertes). Confirmer ferme ses Schichten dans le compte `bestaetigungOffen` (s'il a été mesuré) ; refuser
 *  les laisse sans personne. Aucun nom de personne ne sort de la fonction. */
export function bestaetigungImpakt({ einsaetze, welt = null, faelle = [] } = {}) {
  const eins = (Array.isArray(einsaetze) ? einsaetze : []).filter((e) => e && txt(e.status) !== "Storniert");
  if (!eins.length) return null;
  const n = eins.length;
  const h = stundenSumme(eins);
  const baustellen = ohneDoppel(eins.map((e) => e.baustelle));
  const nachher = istWelt(welt) && typeof welt.bestaetigungOffen === "number"
    ? { ...welt, bestaetigungOffen: Math.max(0, welt.bestaetigungOffen - n) } : null;
  const d = nachher ? impaktDiff({ vorher: welt, nachher }) : { oeffnet: [], schliesst: [], rot: 0, profile: [] };
  const optionen = nachWirkung([
    { key: "bestaetigt", label: "Ganze Woche bestätigt", offeneStunden: 0, rot: 0,
      punkte: [{ art: "ok", text: "Schicht(en) gelten als bestätigt", zahl: n },
        d.schliesst.length ? { art: "ok", text: d.schliesst.length === 1 ? "Punkt schließt sich" : "Punkte schließen sich", zahl: d.schliesst.length } : null].filter(Boolean),
      betroffen: [] },
    { key: "abgelehnt", label: "Ganze Woche abgelehnt", offeneStunden: h.stunden, rot: 0,
      punkte: [{ art: "rot", text: "Schicht(en) werden frei und müssen neu besetzt werden", zahl: n }],
      betroffen: [profil("einsatzleiter", "Ersatz suchen"), profil("fahrgemeinschaft", "Fahrt neu ordnen"),
        profil("unterkunft", "Bett wird frei"), profil("lnb", "Nachweis der Woche ändert sich")] },
  ]);
  return {
    geste: "bestaetigung", titel: "Was diese Rückmeldung bewirkt", schichten: n, stunden: h.stunden, stundenBekannt: h.bekannt,
    baustellen, optionen, oeffnet: [], schliesst: [], rot: 0,
    beruehrt: beruehrteFaelle(faelle, { sids: eins.map((e) => e.sid), baustellen }).slice(0, 6),
  };
}

/** Les formulaires d'écriture : les trois raccordés, et ceux qui restent (reste de l'étape 5, liste tenue par le banc). */
export const IMPAKT_FORMULARE = Object.freeze([
  { modul: "unbest", geste: "Rückmeldung erfassen — ganze Woche bestätigt / abgelehnt", datei: "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", stand: "angebunden" },
  { modul: "antr", geste: "Schichttausch genehmigen / ablehnen", datei: "src/modules/antraege/components/SonstigeAntraegeBereich.jsx", stand: "angebunden" },
  { modul: "plan", geste: "Plan an alle senden", datei: "src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", stand: "angebunden" },
  { modul: "plan", geste: "Person in eine Schicht setzen / herausnehmen (Einsatztabelle)", datei: "src/legacy/App.jsx", stand: "angebunden", schalter: "zwilling:raccord_7_1213" },   // Z1 R7 (13.12) : couche Z1R7, l.10947
  { modul: "plan", geste: "Schicht-Detail ändern (A-Nummer, Kunde, Einweisung)", datei: "src/modules/einsatzsteuerung/components/SchichtDetail.jsx", stand: "angebunden", schalter: "zwilling:impakt_mehr_1213" },   // J2 (tableau C l. 201) : la part Einweisung
  { modul: "abwesenheiten", geste: "Urlaubsantrag genehmigen (Verwaltung)", datei: "src/legacy/App.jsx", stand: "angebunden", schalter: "zwilling:raccord_7_1213" },   // Z1 R7 (13.12) : couche Z1R7, l.13596
  { modul: "abwesenheiten", geste: "Einsatz freigeben / ablehnen (Urlaub trifft geplante Schicht)", datei: "src/modules/abwesenheit/components/AbwesenheitenView.jsx", stand: "offen", grund: "Datei unter der Lohn-Invarianzwache (hint-err-warn-paie-chromium ⑥) — gebaut (freigabeImpakt), nicht eingehängt" },
  { modul: "durchfuehrung", geste: "Präsenz feststellen", datei: "src/modules/durchfuehrung/components/PraesenzKontrolle.jsx", stand: "offen" },
  { modul: "unterkunft", geste: "Bett zuweisen", datei: "src/modules/unterkunft/components/UnterkunftBedarf.jsx", stand: "angebunden", schalter: "zwilling:impakt_mehr_1213" },   // J2 (tableau C l. 201)
  { modul: "fahrgemeinschaft", geste: "Fahrgemeinschaft ändern", datei: "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", stand: "angebunden", schalter: "zwilling:impakt_mehr_1213" },   // J2 (tableau C l. 201)
]);
