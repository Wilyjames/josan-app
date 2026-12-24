// ============================================================
//  Z1 · RACCORDEMENT 7 (13.12.2026) — « UNE SEULE VOIX » (concept ch. 7 ; étape 5). Clé zwilling:raccord_7_1213.
//
//  Fonctions PURES (ni React, ni réseau, rien n'est écrit, rien n'est publié au serveur) :
//   · profilGewicht   — le poids du profil dans la boucle générale : les heures (et les cas) que SA file bloque, rapportées
//                       à celles de la file entière. Un fait compté une fois ; heures « geschätzt » comme à l'étape 4
//                       (une Schicht ≈ 8 h) quand le fait ne les porte pas. Aucune donnée de paie : seuls le code de règle
//                       et le compte d'un fait comptent ;
//   · stimmeGesamt    — ce que le Josan-Knopf dit sur un écran SANS bande (Lage, Kompass, Mein Zwilling…) : la file du
//                       profil, triée par effet (même tri que la bande), et la meilleure action ;
//   · maStand         — la bande du Mitarbeiter : SA chaîne (zwillingMa/kette.js, vue « ma »), filtrée : sa Schicht, ses
//                       tâches, les faits qui le visent. Jamais un montant, jamais une Krankmeldung ;
//   · schichtBesetzungImpakt, urlaubImpakt — l'aperçu d'impact de deux formulaires d'App.jsx (même forme que
//                       etape5/impakt.js : ImpaktVorschau les rend tels quels).
//  Une valeur inconnue reste inconnue (null) : jamais zéro, jamais estimée à partir de rien.
// ============================================================
import { entscheidungen, entscheidungenFuerOhneVeroeffentlichung, ZWILLING_GESCHUETZT } from "../../../lib/entscheidungen.js";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { nichtAllesGeladen, nurOhneRecht } from "../../../lib/planUngelesen.js";
import { nachEffekt, stundenImSpiel } from "../etape5/gesten.js";
import { schichtStunden, stundenSumme, nachWirkung } from "../etape5/impakt.js";
import { stundenVon, profilRegelkreis, gliedText, STUNDEN_JE_FALL } from "../etape4/profilRegelkreis.js"; import { stundenVollstaendig, stundenOderNull } from "../../../lib/hotfixChiffresZwilling1215.js";   // REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-09 ; AUS : les sommes d'hier)
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { gleicherName } from "../../../lib/format.js";
import { istStorniert } from "../../../lib/istStorniert.js"; import { q2An } from "../q2/schalter.js";   // Z1 Q2 ligne 89

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const R1 = (x) => Math.round(x * 10) / 10;
const zahl = (e) => (Number.isFinite(Number(e && e.anzahl)) && Number(e.anzahl) > 0 ? Math.trunc(Number(e.anzahl)) : 1);
const gemessen = (l) => liste(l).filter((e) => e && !e.nichtGemessen && e.id != null);

/** Les heures (connues ou estimées) et les cas d'une liste de faits, chaque fait UNE fois (par id). */
export function schleifenLast(faelle) {
  const ein = new Map();
  for (const e of gemessen(faelle)) if (!ein.has(String(e.id))) ein.set(String(e.id), e);
  let stunden = null, geschaetzt = false, n = 0;
  for (const e of ein.values()) {
    n += zahl(e);
    const h = stundenVon(e);
    if (h) { stunden = (stunden || 0) + h.h; geschaetzt = geschaetzt || h.geschaetzt; }
  }
  return { stunden: stunden == null ? null : R1(stunden), geschaetzt, faelle: n, ids: new Set(ein.keys()) };
}

/**
 * Le poids du profil dans la boucle générale.
 * → { gelesen:false } (monde absent) | { gelesen, mein:{stunden,geschaetzt,faelle}, gesamt:{…}, anteil (0–100|null),
 *     anteilFaelle (0–100|null), glied (texte du maillon ou de la condition) }
 * Le total est l'union de la file entière et de celle du profil : la part ne dépasse jamais 100 %.
 */
export function profilGewicht({ profil, welt, meine = null } = {}) {   // `meine` (A1, 24.12) : la liste que l'écran montre (Kompass) ; sans elle, « 0 von 22 » à côté de « Bei dir: 2 Fälle »
  const r = profilRegelkreis(profil, null);
  const glied = r ? gliedText(r) : "";
  if (!welt || typeof welt !== "object") return { gelesen: false, glied };
  const lies = (f) => { try { return liste(f()); } catch { return []; } };
  const alle = lies(() => entscheidungen(welt));
  const mein = Array.isArray(meine) ? meine : lies(() => entscheidungenFuerOhneVeroeffentlichung(profil, welt));
  const m = schleifenLast(mein);
  const g = schleifenLast([...gemessen(alle), ...gemessen(mein)]);
  // JUMEAU-2 (24.12.2026) : seulement des refus de droit ne se liront jamais ; la part vaut alors sur « les cas que ton profil peut lire », comme la carte le dit. Avant : « noch nicht gelesen » pour toujours.
  if (nichtAllesGeladen() && !nurOhneRecht()) return { gelesen: false, glied };   /* C4 23.12 : la part d'un total incomplet ne dit rien (« 0 % der offenen Punkte » au lieu de 86 %) */ const anteil = stundenOderNull(g.stunden != null && g.stunden > 0 ? Math.min(100, Math.round(((m.stunden || 0) / g.stunden) * 100)) : null, stundenVollstaendig([...gemessen(alle), ...gemessen(mein)], stundenVon, STUNDEN_JE_FALL));
  const anteilFaelle = g.faelle > 0 ? Math.min(100, Math.round((m.faelle / g.faelle) * 100)) : null;
  const ohne = ({ ids, ...x }) => { void ids; return x; };
  return { gelesen: true, mein: ohne(m), gesamt: ohne(g), anteil, anteilFaelle, glied };
}

/** Le Josan-Knopf sur un écran sans bande : la file du profil (toute), triée par effet. null : monde ou profil absent. */
export function stimmeGesamt({ profil, welt, jetzt = undefined } = {}) {
  if (!profil || !welt || typeof welt !== "object") return null;
  let faelle;
  try { faelle = entscheidungenFuerOhneVeroeffentlichung(profil, welt); } catch { return null; }
  const hier = nachEffekt(liste(faelle), jetzt);
  const gem = hier.filter((e) => !e.nichtGemessen);
  const bekannt = gem.map(stundenImSpiel).filter((h) => h != null);
  const beste = gem[0] || null;
  return {
    anzahl: gem.length, ungemessen: hier.length - gem.length,
    stunden: stundenOderNull(bekannt.length ? R1(bekannt.reduce((a, b) => a + b, 0)) : null, stundenVollstaendig(gem, stundenImSpiel, STUNDEN_JE_FALL)),
    beste, schutz: beste && ZWILLING_GESCHUETZT.includes(beste.regel) ? "lohn" : null,
    gewicht: profilGewicht({ profil, welt }),
  };
}

// ------------------------------------------------------------
//  La bande du Mitarbeiter (lecture seule)
// ------------------------------------------------------------
/** Fils exclus de la bande MA : l'argent (avance, retenues, pertes facturées) et la santé (Krankmeldung / AU). */
const OHNE_ID = /^(vorschuss|kf-abzug|bussgeld|mat-verlust):/;
const istAusgeschlossen = (f) => !f || OHNE_ID.test(txt(f.id)) || /krank/i.test(txt(f.titel));
const TON_RANG = Object.freeze({ rot: 0, orange: 1, blau: 2, gruen: 3, grau: 4 });
const nachTon = (l) => [...l].sort((a, b) => ((TON_RANG[a.ton] ?? 9) - (TON_RANG[b.ton] ?? 9)) || String(a.seit || "9").localeCompare(String(b.seit || "9")));
const ohneBetrag = (f) => { const { betrag, ...rest } = f; void betrag; return rest; };

/**
 * Ce que la bande et le tiroir du Mitarbeiter montrent, depuis SA chaîne (ketteBauen, vue « ma »).
 * → null (rien lu) | { schicht:[fils Schichten/Zeiten ouverts], aufgaben:[à lui], betrifft:[chez le bureau, sur lui],
 *     naechste (sa prochaine action ou null), nichtLesbar:[titres], laedt (domaines pas encore lus) }
 */
export function maStand(kette) {
  if (!kette || !Array.isArray(kette.bereiche)) return null;
  const nichtLesbar = kette.bereiche.filter((b) => b && !b.lesbar && b.grund !== "nicht gelesen").map((b) => b.titel);
  const laedt = kette.bereiche.filter((b) => b && !b.lesbar && b.grund === "nicht gelesen").length;
  const faeden = kette.bereiche.flatMap((b) => liste(b && b.faeden)).filter((f) => !istAusgeschlossen(f)).map(ohneBetrag);
  const offen = faeden.filter((f) => !f.erledigt);
  const aufgaben = nachTon(offen.filter((f) => f.am === "ma"));
  return {
    schicht: nachTon(offen.filter((f) => f.bereich === "schichten" || f.bereich === "zeiten")),
    aufgaben,
    betrifft: nachTon(offen.filter((f) => f.am && f.am !== "ma")),
    naechste: aufgaben[0] || null,
    nichtLesbar, laedt,
  };
}

/** Sa prochaine Schicht, depuis nextShifts (lib/woche.js) : { datum, baustelle, uhrzeit } ou null. */
export function naechsteSchicht(schichten) {
  const e = liste(schichten)[0];
  if (!e || !e.start) return null;
  return { datum: isoDay(e.start), baustelle: txt(e.baustelle) || null, uhrzeit: txt(e.uhrzeit) || null };
}

// ------------------------------------------------------------
//  L'aperçu d'impact de deux formulaires d'App.jsx
// ------------------------------------------------------------
export const R7_GESTEN = Object.freeze(["schicht_besetzung", "urlaub"]);
const profilW = (p, was) => ({ profil: p, label: DROLE_LABEL[p] || p, was });
const kurz = (e) => ({ id: e.id, regel: e.regel, text: e.text, schwere: e.schwere, stunden: stundenImSpiel(e), ziel: e.ziel, profile: null });

/** Les faits ouverts sur CETTE Schicht : même sid, ou même chantier le même jour (un fait sans jour vaut pour le chantier). */
export function faelleDerSchicht(faelle, { sid = "", baustelle = "", datum = "" } = {}) {
  const S = txt(sid), B = txt(baustelle).toLowerCase(), T = txt(datum);
  if (!S && !B) return [];
  return nachEffekt(gemessen(faelle).filter((e) => (S && txt(e.sid) === S)
    || (B && txt(e.baustelle).toLowerCase() === B && !e.sid && (!e.tag || !T || txt(e.tag) === T)))).map(kurz);
}

/** Wochenplan · Person in eine Schicht setzen / herausnehmen (Einsatztabelle).
 *  `schicht` : { baustelle, datum, uhrzeit|von/bis|stunden, sid?, personen (combien y sont déjà) }. */
export function schichtBesetzungImpakt({ schicht, faelle = [] } = {}) {
  const s = schicht && typeof schicht === "object" ? schicht : null;
  if (!s) return null;
  const h = schichtStunden(s);
  const personen = Number.isFinite(Number(s.personen)) ? Math.max(0, Math.trunc(Number(s.personen))) : 0;
  const beruehrt = faelleDerSchicht(faelle, s).slice(0, 6);
  const baustellen = txt(s.baustelle) && txt(s.baustelle) !== "—" ? [txt(s.baustelle)] : [];
  const optionen = nachWirkung([
    { key: "einsetzen", label: "Person einsetzen", offeneStunden: 0, rot: 0,
      punkte: [{ art: "info", text: "Die Person erhält die Schicht zur Bestätigung — erst mit dem gesendeten Plan" },
        beruehrt.length ? { art: "ok", text: beruehrt.length === 1 ? "offener Punkt dieser Schicht kann sich schließen" : "offene Punkte dieser Schicht können sich schließen", zahl: beruehrt.length } : null].filter(Boolean),
      betroffen: [profilW("einsatzleiter", "Bestätigung verfolgen"), profilW("qm", "Einweisung prüfen"), profilW("fahrgemeinschaft", "Fahrt zum Plan"),
        profilW("unterkunft", "Bett zum Plan"), profilW("material", "Material zum Plan"), profilW("projektmanager", "LV-Hülle")] },
    { key: "herausnehmen", label: "Person herausnehmen", offeneStunden: personen ? h : 0, rot: personen ? 1 : 0,
      punkte: [personen ? { art: "rot", text: "Platz in der Schicht wird frei und muss neu besetzt werden", zahl: 1 } : { art: "ok", text: "Niemand eingeplant — nichts herauszunehmen" }],
      betroffen: personen ? [profilW("einsatzleiter", "Ersatz suchen"), profilW("fahrgemeinschaft", "Fahrt neu ordnen"), profilW("unterkunft", "Bett wird frei"),
        profilW("lnb", "Nachweis der Schicht ändert sich"), profilW("projektmanager", "LV-Hülle")] : [] },
  ]);
  return {
    geste: "schicht_besetzung", titel: "Was eine Änderung an dieser Schicht bewirkt", schichten: 1, stunden: h, stundenBekannt: h == null ? 0 : 1,
    baustellen, optionen, oeffnet: [], schliesst: [], rot: 0, beruehrt,
  };
}

/** Les Schichten planifiées d'UNE personne entre deux jours, depuis les semaines (le nom ou, quand les deux le portent, le maId).
 *  → [{ baustelle, datum, uhrzeit }] ; storniert exclu. Seules les semaines qui touchent la période sont lues. */
export function einsaetzeImZeitraum(weeks, { name = "", maId = "", von = "", bis = "" } = {}) {
  const v = txt(von).slice(0, 10), b = txt(bis || von).slice(0, 10), id = txt(maId);
  if (!v || (!txt(name) && !id)) return [];
  const out = [];
  for (const w of liste(weeks)) {
    if (!w || !w.monday) continue;
    const mo = isoDay(dayDate(w.monday, 0)), so = isoDay(dayDate(w.monday, 6));
    if (!mo || !so || so < v || mo > b) continue;
    for (const e of weekEinsaetze(w)) {
      const datum = isoDay(dayDate(w.monday, e.tag));
      if (!datum || datum < v || datum > b || istStorniert(e.status)) continue;
      const wer = id && txt(e.maId) ? txt(e.maId) === id : gleicherName(e.name, name);
      if (wer) out.push({ baustelle: txt(e.baustelle) || "—", datum, uhrzeit: e.uhrzeit || "" });
    }
  }
  return out.sort((x, y) => x.datum.localeCompare(y.datum));
}

/** Z1 · Q2 ligne 89 (13.12.2026, clé zwilling:q2_konzept_1213) — maquette 5.M « trois options » : la 3e est le geste qui
 *  existe déjà sous la demande (« → in Prüfung », statut in_pruefung) : ne rien décider encore, laisser la Disposition
 *  régler le remplacement d'abord. Aucune heure ne s'ouvre ; la Deckung (ligne 93) dit qui pourrait remplacer. */
export function urlaubPruefenOption(n) {
  return { key: "pruefen", label: "In Prüfung lassen — erst den Ersatz klären", offeneStunden: 0, rot: 0,
    punkte: [{ art: "info", text: "Noch keine Entscheidung: der Plan bleibt, der Antrag wartet" },
      n ? { art: "info", text: "Die Einsatzleitung klärt den Ersatz für die betroffenen Schichten", zahl: n } : { art: "ok", text: "Keine geplante Schicht im Zeitraum" }],
    betroffen: n ? [profilW("einsatzleiter", "Ersatz klären")] : [] };
}

/** Abwesenheiten · Urlaubsantrag genehmigen / ablehnen. Aucune donnée de santé (Urlaub seul), aucun nom ne sort. */
export function urlaubImpakt({ antrag, einsaetze = [], faelle = [] } = {}) {
  const a = antrag && typeof antrag === "object" ? antrag : null;
  if (!a || a.typ !== "urlaub") return null;
  const sch = liste(einsaetze);
  const n = sch.length;
  const h = stundenSumme(sch);
  const baustellen = [...new Set(sch.map((s) => txt(s.baustelle)).filter((x) => x && x !== "—"))];
  const tage = new Set(sch.map((s) => s.datum));
  const beruehrt = nachEffekt(gemessen(faelle).filter((e) => baustellen.some((bs) => txt(e.baustelle).toLowerCase() === bs.toLowerCase())
    && (!e.tag || tage.has(txt(e.tag))))).map(kurz).slice(0, 6);
  const optionen = nachWirkung([
    { key: "genehmigt", label: "Genehmigen", offeneStunden: n ? h.stunden : 0, rot: n ? 1 : 0,
      punkte: [n ? { art: "rot", text: "Schicht(en) im Zeitraum werden frei und müssen neu besetzt werden", zahl: n } : { art: "ok", text: "Keine geplante Schicht im Zeitraum" },
        { art: "info", text: "Die Abwesenheit erscheint bei der Zuweisung im Plan" }],
      betroffen: n ? [profilW("einsatzleiter", "Ersatz suchen"), profilW("fahrgemeinschaft", "Fahrt neu ordnen"), profilW("unterkunft", "Bett wird frei"),
        profilW("lnb", "Nachweis der Woche ändert sich")] : [profilW("einsatzleiter", "Abwesenheit im Plan")] },
    { key: "abgelehnt", label: "Ablehnen", offeneStunden: 0, rot: 0,
      punkte: [{ art: "ok", text: "Der Plan bleibt, wie er ist" }], betroffen: [] },
    ...(q2An() ? [urlaubPruefenOption(n)] : []),   // Z1 Q2 ligne 89 (5.M) : la 3e option, le geste réel « → in Prüfung » (AUS : deux options, d'hier)
  ]);
  return {
    geste: "urlaub", titel: "Was diese Entscheidung bewirkt", schichten: n, stunden: h.stunden, stundenBekannt: h.bekannt,
    baustellen, optionen, oeffnet: [], schliesst: [], rot: 0, beruehrt,
  };
}
