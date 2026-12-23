// ============================================================
//  TAGESBERICHT · LE TEAM-COCKPIT DE LA GESCHÄFTSFÜHRUNG (lot A6, Stufe A).
//  Transposition de la feuille « Cockpit » du classeur, dans SON ordre :
//   1. les tuiles de l'équipe (KachelReihe) — chacune filtre la liste juste dessous ;
//   2. les cartes des personnes (PersonenKarten, « Schnellzugriff ») ;
//   3. la matrice « Erfasste Tage je Monat » (MonatsMatrix art="tage") ;
//   4. la matrice « Arbeitsstunden je Monat » (MonatsMatrix art="stunden") ;
//   5. le miroir des statuts (StatusSpiegel) ;
//   6. la légende.
//  Les données : useTeam(von, bis) (hooks.js, A3) — LECTURE SEULE, aucun appel d'écriture.
//  Les chiffres : teamKennzahlen (logic.js, A2), pour la période puis pour chaque mois.
//  Aucune règle de calcul n'est refaite ici, sauf la LISTE des dates d'une tuile (quels jours
//  manquent, lesquels sont sans heure) : la forme Team n'a pas de textes, seulement les
//  comptes n_erledigt / n_geplant / n_ziel ; la règle « saisi » (§3) y est lue sur ces comptes.
//  Aucun lien vers la paie : ces heures ne vont dans aucun calcul.
// ============================================================
/* eslint-disable react-refresh/only-export-components -- les fonctions de calcul de l'écran sont exportées pour le banc team-cockpit */
import { nichtAllesGeladen } from "../../../lib/planUngelesen.js"; import { useState } from "react";
import { tt } from "../../../i18n.js";
import { heuteIso, MONATE } from "../../../lib/dates.js";
import { ecranAbwesendAn } from "../../../lib/hotfixEcranRegeln1219.js"; /* I162 (hotfix:ecran_abwesend_1219, AUS = octet) */ import { STATUS_OHNE_BERICHT, STATUS_ERFASST_OHNE_TEXT, STATUS } from "../konstanten.js";
import { teamKennzahlen, sollTage, stundenText } from "../logic.js"; import { chiffres1216An, stundenSumme } from "../../../lib/hotfixChiffres1216.js";
import { useTeam } from "../hooks.js";
import { tagesberichtDesignAn } from "../schalter.js"; import { teamLesbarZusatz } from "../../../lib/lesbarErledigt1215.js";
import KachelReihe from "./KachelReihe.jsx";
import PersonenKarten from "./PersonenKarten.jsx";
import MonatsMatrix, { quoteText, zahlText } from "./MonatsMatrix.jsx";
import StatusSpiegel from "./StatusSpiegel.jsx"; import { libellDazu } from "../../v2/ansicht/libellen/LibellZeile.jsx"; import { berichteAusGesamt } from "../../v2/ansicht/libellen/modell.js";

/** Les clés de periodenKennzahlen (contrat §5), à zéro : une personne sans aucun jour. */
export const LEER = Object.freeze({
  erfasst: 0, soll: 0, offen: 0, wochenende: 0, stunden: 0, tageMitZeit: 0, ohneZeit: 0,
  schnitt: null, quote: null, einsatz: 0, status: {}, themen: 0, geplant: 0, ziel: 0, nachgetragen: 0,
});

const ZAEHL = ["erfasst", "soll", "offen", "wochenende", "stunden", "tageMitZeit", "ohneZeit", "einsatz", "themen", "geplant", "ziel", "nachgetragen"];

/** Le résultat de useTeam, quelle que soit sa forme (objet de requête, { team, laedt, fehler },
 *  ou la forme Team elle-même) : { team, laedt, fehler:{ text, code }|null }. */
export function teamZustand(r) {
  if (!r) return { team: null, laedt: true, fehler: null };
  const roh = r.team ?? r.daten ?? r.data ?? (Array.isArray(r.personen) ? r : null);
  const laedt = !!(r.laedt ?? r.laden ?? r.isLoading ?? r.loading ?? false);
  let f = r.fehler ?? r.error ?? null;
  if (!f && roh && roh.fehler) f = roh;                    // le repository rend { fehler, code }
  let fehler = null;
  if (f) {
    const text = typeof f === "string" ? f : (f.fehler || f.message || "");
    const code = (typeof f === "object" && f.code) || r.code || null;
    fehler = { text: String(text || ""), code: code ? String(code) : null };
  }
  const team = roh && Array.isArray(roh.personen) ? roh : null;
  return { team, laedt, fehler };
}

const zwei = (n) => String(n).padStart(2, "0");
const letzterTag = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate();

/** Les mois de la période, chacun borné à la période : [{ jahr, monat, von, bis, label }]. */
export function monateIn(von, bis) {
  const a = /^(\d{4})-(\d{2})-\d{2}$/.exec(String(von || ""));
  const b = /^(\d{4})-(\d{2})-\d{2}$/.exec(String(bis || ""));
  if (!a || !b || von > bis) return [];
  const mehrereJahre = a[1] !== b[1];
  const out = [];
  let j = Number(a[1]), m = Number(a[2]);
  const ende = Number(b[1]) * 12 + Number(b[2]);
  while (j * 12 + m <= ende && out.length < 24) {
    const erster = `${j}-${zwei(m)}-01`, letzter = `${j}-${zwei(m)}-${zwei(letzterTag(j, m))}`;
    out.push({ jahr: j, monat: m, von: erster < von ? von : erster, bis: letzter > bis ? bis : letzter,
      label: tt(MONATE[m - 1]) + (mehrereJahre ? " " + j : "") });
    m += 1; if (m > 12) { m = 1; j += 1; }
  }
  return out;
}

/** Vrai si von–bis est un mois entier (la période « Monat » de Team), jamais une KW qui tient dans un mois. */
function ganzerMonat(von, bis) {
  const m = monateIn(von, bis);
  return m.length === 1 && String(von).endsWith("-01") && String(bis) === `${m[0].jahr}-${zwei(m[0].monat)}-${zwei(letzterTag(m[0].jahr, m[0].monat))}`;
}

/** Les chiffres d'une personne dans le résultat de teamKennzahlen — liste `personen`
 *  (avec ou sans sous-objet `kennzahlen`), ou dictionnaire par profil_id. */
export function kennzahlenVon(erg, profilId) {
  if (!erg) return null;
  const p = erg.personen ?? erg.proPerson ?? erg.person ?? null;
  let k = null;
  if (Array.isArray(p)) k = p.find((x) => x && x.profil_id === profilId) || null;
  else if (p && typeof p === "object") k = p[profilId] || null;
  else if (erg[profilId]) k = erg[profilId];
  if (k && k.kennzahlen) k = k.kennzahlen;
  return k ? { ...LEER, ...k, status: { ...(k.status || {}) } } : null;
}

/** Le total de l'équipe ; à défaut, la somme des personnes. */
export function gesamtVon(erg, einzel) {
  const g = erg && (erg.gesamt ?? erg.total ?? erg.team ?? null);
  if (g) return { ...LEER, ...(g.kennzahlen || g), status: { ...((g.kennzahlen || g).status || {}) } };
  const s = { ...LEER, status: {} };
  for (const k of einzel) {
    for (const key of ZAEHL) s[key] += Number(k[key]) || 0;
    for (const st of STATUS) if (k.status && k.status[st.key]) s.status[st.key] = (s.status[st.key] || 0) + Number(k.status[st.key]);
  }
  s.schnitt = s.tageMitZeit ? s.stunden / s.tageMitZeit : null;
  s.quote = s.soll ? Math.min(1, s.erfasst / s.soll) : null;
  return s;
}

/** La règle « saisi » (§3) lue sur la forme Team : un texte (compté) ou un statut saisi sans texte.
 *  M3 légende (27.11.2026, coordinatrice) : la MÊME liste que logic.tagErfasst et le serveur (20261127100000) —
 *  STATUS_ERFASST_OHNE_TEXT : Urlaub, Krank, Frei ET Schulung (Feiertag n'y est pas, ni côté client ni côté serveur).
 *  Cockpit et carte « Heute » (« Abgegeben ») la lisent. */
export function teamTagErfasst(t) {
  if (!t) return false;
  const n = (Number(t.n_erledigt) || 0) + (Number(t.n_geplant) || 0) + (Number(t.n_ziel) || 0);
  return n > 0 || STATUS_ERFASST_OHNE_TEXT.includes(t.status);
}

const datumText = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : "—"; };
const datumKurz = (iso) => { const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[2]}.${m[1]}.` : ""; };
const std = (n) => (n === null || n === undefined ? "—" : stundenText(n));
const gilt = (z, d) => (!z.gueltig_ab || z.gueltig_ab <= d) && (!z.gueltig_bis || d <= z.gueltig_bis);

/** Tout ce que l'écran affiche, calculé une fois (à chaque rendu de TeamCockpit). */
export function cockpitDaten({ team, von, bis, heute, namen = null, funktionsNamen = null, matrixVon = null }) {
  // Design (retour propriétaire, m37e) : `matrixVon` avance le début des MATRICES seules (l'année en cours, une colonne
  //  par mois comme le classeur) ; les mois d'avant la période sans aucun jour saisi dans l'équipe sont omis. Tuiles,
  //  cartes et Status-Spiegel restent sur von–bis. Sans `matrixVon` : le calcul d'hier.
  // avec `matrixVon`, la lecture couvre l'année : on ne garde que les personnes de la période (fonction ou jour saisi).
  //  R3 du k97p M3 (lot 5) : TOUT le calcul part de ces personnes-là (matrices, TEAM GESAMT, tuiles), pour que la ligne
  //  TEAM GESAMT de chaque mois soit la somme des lignes affichées (« Personen ohne Funktion und ohne Tag im Monat
  //  erscheinen nicht », docs/schalter/tagesbericht-design.md). Sans `matrixVon` : l'équipe lue, comme hier.
  const imZeitraum = (p) => (p.funktionen || []).some((f) => (!f.gueltig_ab || f.gueltig_ab <= bis) && (!f.gueltig_bis || f.gueltig_bis >= von))
    || (p.tage || []).some((t) => t && t.datum >= von && t.datum <= bis);
  const basis = matrixVon ? { ...team, personen: (team.personen || []).filter(imZeitraum) } : team;
  let monate = monateIn(matrixVon && matrixVon < von ? matrixVon : von, bis);
  let monatsErg = monate.map((m) => teamKennzahlen(basis, m.von, m.bis, heute));
  if (matrixVon && matrixVon < von) {
    const tageIn = (m) => (basis.personen || []).some((p) => (p.tage || []).some((t) => t && t.datum >= m.von && t.datum <= m.bis && teamTagErfasst(t)));
    let ab = 0;
    while (ab < monate.length - 1 && monate[ab].bis < von && !tageIn(monate[ab])) ab += 1;
    monate = monate.slice(ab); monatsErg = monatsErg.slice(ab);
  }
  const gesamtErg = teamKennzahlen(basis, von, bis, heute);
  // le mois des cartes : celui d'aujourd'hui, ramené dans la période
  const bezug = heute < von ? von : heute > bis ? bis : heute;
  const bezugIdx = Math.max(0, monate.findIndex((m) => m.von <= bezug && bezug <= m.bis));

  const personen = (basis.personen || []).map((p) => {
    const id = p.profil_id;
    const name = (namen && namen[id]) || p.email || tt("Unbekannt");
    const tage = (p.tage || []).filter((t) => t && t.datum >= von && t.datum <= bis)
      .slice().sort((a, b) => (a.datum < b.datum ? -1 : 1));
    const erfasst = tage.filter(teamTagErfasst);
    const ab = (p.funktionen || []).map((f) => f.gueltig_ab).filter(Boolean).sort()[0] || null;
    // NIT-A du k97p M3 (lot 5) : avec `matrixVon`, les fonctions lues couvrent l'année ; la liste ne garde que les jours
    //  de ses fonctions, comme la tuile (periodenKennzahlen), et non tout depuis la plus ancienne gueltig_ab
    const sollListe = sollTage(von, bis, matrixVon ? { heute, ab, zuordnungen: p.funktionen || [] } : { heute, ab }) || [];
    const erfasstSet = new Set(erfasst.map((t) => t.datum));
    const feiertagSet = new Set(tage.filter((t) => t.status === "feiertag").map((t) => t.datum));
    const funktionen = (p.funktionen || []).filter((f) => gilt(f, bezug)).map((f) => {
      const n = (funktionsNamen && funktionsNamen[f.funktion_id]) || "";
      return n ? n + (f.art === "vertretung" ? " (" + tt("Vertretung") + ")" : "") : "";
    }).filter(Boolean);
    const nFunk = (p.funktionen || []).filter((f) => gilt(f, bezug)).length;
    const k = kennzahlenVon(gesamtErg, id) || { ...LEER, status: {} };
    const proMonat = monatsErg.map((e) => kennzahlenVon(e, id) || { ...LEER, status: {} });
    const letzter = erfasst.filter((t) => t.datum <= heute).map((t) => t.datum).pop() || null;
    return {
      profil_id: id, name, farbe: (p.person && p.person.farbe) || null, k, proMonat,
      funktionen: funktionen.length ? funktionen : nFunk ? [nFunk + " " + (nFunk === 1 ? tt("Funktion") : tt("Funktionen"))] : [],
      letzterTag: letzter,
      daten: {
        erfasst: erfasst.map((t) => t.datum),
        offen: [...sollListe.filter((d) => !erfasstSet.has(d) && !feiertagSet.has(d)), ...(chiffres1216An() && k.heuteOffen > 0 && !sollListe.includes(heute) ? [heute] : [])],   /* FIX-CHIFFRES 16.12 G2 : la liste = la tuile (überfällig + heute) ; AUS : comme hier */
        // « ohne Zeit » : un jour de travail saisi sans heure — un jour d'absence (Urlaub, Krank, Frei, Feiertag) n'en a pas à avoir
        ohneZeit: erfasst.filter((t) => (!t.von || !t.bis) && !STATUS_OHNE_BERICHT.includes(t.status) && t.status !== "feiertag").map((t) => t.datum),
        nachgetragen: tage.filter((t) => t.nachgetragen).map((t) => t.datum),
      },
    };
  }).sort((a, b) => a.name.localeCompare(b.name, "de"));

  const gesamt = gesamtVon(gesamtErg, personen.map((p) => p.k));
  const gesamtProMonat = monatsErg.map((e, i) => gesamtVon(e, personen.map((p) => p.proMonat[i])));
  return { von, bis, heute, monate, bezugIdx, personen, gesamt, gesamtProMonat };
}

/** Les tuiles du classeur : la valeur d'équipe, la valeur d'une personne, et (si la règle
 *  le permet) la liste de ses dates. */
const NUR_PLAN = new Set(["mitarbeiter", "soll"]); const ungelesenLeer = (d) => nichtAllesGeladen() && !d.gesamt.erfasst; const teamWert = (k, d) => (ungelesenLeer(d) && !NUR_PLAN.has(k.key) ? "–" : k.team(d)); /* MA-3 23.12 : Berichte nicht gelesen und keiner da → nichts davon ist eine Zahl (auch « 192 offen » nicht) */ export const KACHELN = Object.freeze([
  { key: "mitarbeiter", label: "Mitarbeiter", team: (d) => zahlText(d.personen.length), person: (p) => p.funktionen.join(" · ") || tt("Keine Funktion") },
  { key: "erfasst", label: "erfasste Tage", team: (d) => zahlText(d.gesamt.erfasst), person: (p) => zahlText(p.k.erfasst), daten: "erfasst",
    hinweis: (d) => (d.gesamt.wochenende ? "+ " + zahlText(d.gesamt.wochenende) + " " + tt("am Wochenende") : "") },
  { key: "soll", label: "Soll bis heute", team: (d) => zahlText(d.gesamt.soll), person: (p) => zahlText(p.k.soll) },
  { key: "offen", label: "offene Tage", team: (d) => zahlText(d.gesamt.offen), person: (p) => zahlText(p.k.offen), daten: "offen", nurMitWert: true },
  { key: "einsatz", label: "Einsatztage", team: (d) => zahlText(d.gesamt.einsatz), person: (p) => zahlText(p.k.einsatz) },
  { key: "stunden", label: "Gesamtstunden", team: (d) => (chiffres1216An() ? stundenSumme({ summe: d.gesamt.stunden, mit: d.gesamt.tageMitZeit, ohne: d.gesamt.ohneZeit }).text : std(d.gesamt.stunden)), person: (p) => (chiffres1216An() ? stundenSumme({ summe: p.k.stunden, mit: p.k.tageMitZeit, ohne: p.k.ohneZeit }).text : std(p.k.stunden)) },   /* FIX-CHIFFRES 16.12 G3 : la même fonction que le Kalender ; AUS : comme hier */
  { key: "schnitt", label: "Ø Std./Tag", team: (d) => std(d.gesamt.schnitt), person: (p) => std(p.k.schnitt) },
  { key: "quote", label: "Erfassungsquote", team: (d) => quoteText(d.gesamt.quote), person: (p) => quoteText(p.k.quote) },
  { key: "ohneZeit", label: "ohne Zeit", team: (d) => zahlText(d.gesamt.ohneZeit), person: (p) => zahlText(p.k.ohneZeit), daten: "ohneZeit", nurMitWert: true },
  { key: "nachgetragen", label: "nachgetragen", team: (d) => zahlText(d.gesamt.nachgetragen), person: (p) => zahlText(p.k.nachgetragen), daten: "nachgetragen", nurMitWert: true },
]);

const LEER_TEXT = {
  offen: "Keine offenen Tage — alles erfasst.",
  ohneZeit: "Kein erfasster Tag ohne Zeit.",
  nachgetragen: "Kein Tag nachgetragen.",
};

/** La liste sous les tuiles : les personnes (et leurs dates) de la tuile choisie. */
function FilterListe({ daten, filter, onFilter, onPersonOeffnen }) {
  const kachel = KACHELN.find((k) => k.key === filter);
  if (!kachel) return null;
  const zeilen = daten.personen.filter((p) => !kachel.nurMitWert || (Number(p.k[kachel.key]) || 0) > 0 || (kachel.daten && p.daten[kachel.daten].length > 0));
  return (
    <div className="tb-matrix" data-filter={kachel.key} role="region" aria-label={tt(kachel.label)}>
      <div className="tb-werkzeug">
        <span className="tb-kopf-unter">{tt("Gefiltert")}: {tt(kachel.label)}</span>
        <button type="button" className="tb-knopf" onClick={() => onFilter && onFilter(null)}>{tt("Filter aufheben")}</button>
      </div>
      {zeilen.length === 0 ? <p className="tb-hinweis">{tt(LEER_TEXT[kachel.key] || "Keine Einträge.")}</p> : (
        <table>
          <thead className="tb-matrix-kopf">
            <tr>
              <th scope="col">{tt("Person")}</th>
              <th scope="col">{tt(kachel.label)}</th>
              {kachel.daten ? <th scope="col">{tt("Tage")}</th> : null}
            </tr>
          </thead>
          <tbody>
            {zeilen.map((p) => (
              <tr key={p.profil_id} className="tb-matrix-zeile" data-person={p.profil_id}>
                <th scope="row">
                  <button type="button" className="tb-knopf" onClick={() => onPersonOeffnen && onPersonOeffnen(p.profil_id)}>{p.name}</button>
                </th>
                <td className="tb-matrix-summe">{kachel.person(p)}</td>
                {kachel.daten ? <td className="tb-matrix-zelle" data-tage={p.daten[kachel.daten].join(",")}>{p.daten[kachel.daten].map(datumKurz).join(" · ") || "—"}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function Legende() {
  const punkte = [
    { klasse: "tb-status-feiertag", label: "Feiertag" },
    ...(ecranAbwesendAn() ? [{ klasse: "tb-status-urlaub", label: "abwesend" }] : [{ klasse: "tb-status-urlaub", label: "Urlaub" },
      { klasse: "tb-status-krank", label: "Krank" }]),   // I162 (clé hotfix:ecran_abwesend_1219) : jamais le motif
    { klasse: "tb-status-frei", label: "Frei" },
    { klasse: "tb-monat-tag--offen", label: "Eintrag fehlt" },
    { klasse: "tb-monat-tag--heute", label: "Heute" },
  ];
  return (
    <div className="tb-legende" role="list" aria-label={tt("Legende")}>
      {punkte.map((p) => (
        <span key={p.label} role="listitem" data-legende={p.label}>
          <span className={"tb-legende-punkt " + p.klasse} aria-hidden="true" /> {tt(p.label)}
        </span>
      ))}
    </div>
  );
}

function Kopf({ titel, unter }) {
  return (
    <div className="tb-kopf">
      <h3 className="tb-kopf-titel">{titel}</h3>
      {unter ? <p className="tb-kopf-unter">{unter}</p> : null}
    </div>
  );
}

// ---- M8 design3c (clé tagesbericht:design seulement ; AUS : TeamCockpitAnsicht d'hier, au même octet) -------------
const designAn = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };
/** Les quatre chiffres clés (demande de la gérante, capture prod 3.png) ; le reste va dans la bande secondaire. */
export const HAUPT_KACHELN = Object.freeze(["quote", "offen", "stunden", "schnitt"]);
export const NEBEN_KACHELN = Object.freeze(["mitarbeiter", "erfasst", "soll", "einsatz", "ohneZeit", "nachgetragen"]);
/** « 1316 Std. » → { zahl:"1316", einheit:"Std." } ; « 85 % » → { zahl:"85", einheit:"%" } : l'unité plus petite, en muted. */
export function wertTeile(wert) {
  const t = String(wert == null ? "" : wert);
  const m = /^(.*?)\s*(Std\.|%)$/.exec(t);
  return m && m[1] ? { zahl: m[1], einheit: m[2] } : { zahl: t, einheit: "" };
}
const anteil = (q) => (q === null || q === undefined || !Number.isFinite(Number(q)) ? null : Math.max(0, Math.min(1, Number(q))));
/** La sous-ligne d'un chiffre clé : seulement des valeurs déjà calculées (aucune donnée neuve). */
const HAUPT_UNTER = {
  quote: (d) => zahlText(d.gesamt.erfasst) + " " + tt("von") + " " + zahlText(d.gesamt.soll) + " " + tt("Soll-Tagen"),
  offen: (d) => tt("fehlende Einträge bis heute") + teamLesbarZusatz("offen", d),
  stunden: (d) => tt("an") + " " + zahlText(d.gesamt.tageMitZeit) + " " + tt("Tagen mit Zeit") + teamLesbarZusatz("stunden", d),
  schnitt: () => tt("je Tag mit Zeit"),
};

function SektionKopf({ titel, meta, id }) {
  return (
    <header className="tb-cp-kopf">
      <h3 className="tb-cp-titel" id={id}>{titel}</h3>
      {meta ? <p className="tb-cp-meta">{meta}</p> : null}
    </header>
  );
}

/** Le Cockpit sous la clé design : en-tête de section, 4 chiffres clés, bande secondaire, Schnellzugriff, deux
 *  tableaux propres, Status-Spiegel, légende. MÊMES chiffres (cockpitDaten), mêmes filtres, mêmes ouvertures. */
function TeamCockpitDesign({ daten: d, filter, onFilter, onPersonOeffnen, onMonatOeffnen }) {
  const kachel = (key) => {
    const k = KACHELN.find((x) => x.key === key);
    const t = wertTeile(teamWert(k, d));
    return { key, label: tt(k.label), wert: teamWert(k, d), zahl: t.zahl, einheit: t.einheit,
      hinweis: ungelesenLeer(d) ? "" : k.hinweis ? k.hinweis(d) : (HAUPT_UNTER[key] && HAUPT_KACHELN.includes(key) ? HAUPT_UNTER[key](d) : ""),
      balken: key === "quote" && !ungelesenLeer(d) ? anteil(d.gesamt.quote) : null };
  };
  const bezug = d.monate[d.bezugIdx];
  const karten = d.personen.map((p) => {
    const q = (p.proMonat[d.bezugIdx] || {}).quote;
    return { profil_id: p.profil_id, name: p.name, farbe: p.farbe, funktionen: p.funktionen,
      quoteText: quoteText(q), quote: anteil(q),
      letzterTagText: p.letzterTag ? datumText(p.letzterTag) : tt("noch nie"), nie: !p.letzterTag };
  });
  const zeilen = d.personen.map((p) => ({ profil_id: p.profil_id, name: p.name, proMonat: p.proMonat, gesamt: p.k }));
  const summe = { proMonat: d.gesamtProMonat, gesamt: d.gesamt };
  const zeitraum = datumText(d.von) + " – " + datumText(d.bis);
  const periode = { von: d.von, bis: d.bis };
  return (
    <div data-tb="cockpit" className="tb-cp">
      <section data-block="kacheln" className="tb-cp-sektion" aria-labelledby="tbcp-kennzahlen">
        <SektionKopf id="tbcp-kennzahlen" titel={tt("Team-Cockpit")} meta={zeitraum + " · " + tt("Stand") + " " + datumText(d.heute)} />
        <KachelReihe variante="haupt" kacheln={HAUPT_KACHELN.map(kachel)} aktiv={filter} onWahl={onFilter} />
        <KachelReihe variante="neben" kacheln={NEBEN_KACHELN.map(kachel)} aktiv={filter} onWahl={onFilter} />
        <FilterListe daten={d} filter={filter} onFilter={onFilter} onPersonOeffnen={onPersonOeffnen} />
      </section>
      <section data-block="personen" className="tb-cp-sektion" aria-labelledby="tbcp-personen">
        <SektionKopf id="tbcp-personen" titel={tt("Schnellzugriff")} meta={tt("Quote im Monat") + (bezug ? " " + bezug.label : "")} />
        <PersonenKarten variante="design" personen={karten} monatLabel={bezug ? bezug.label : ""} onPersonOeffnen={onPersonOeffnen} />
      </section>
      <section data-block="matrix-tage" className="tb-cp-sektion tb-cp-tafel" aria-labelledby="tbcp-tage">
        <SektionKopf id="tbcp-tage" titel={tt("Erfasste Tage je Monat")} meta={tt("Erfasst von Soll, je Person")} />
        <MonatsMatrix variante="design" periode={periode} titel={tt("Erfasste Tage je Monat")} art="tage" monate={d.monate} zeilen={zeilen} summe={summe} onMonatOeffnen={onMonatOeffnen} />
      </section>
      <section data-block="matrix-stunden" className="tb-cp-sektion tb-cp-tafel" aria-labelledby="tbcp-stunden">
        <SektionKopf id="tbcp-stunden" titel={tt("Arbeitsstunden je Monat")} meta={tt("Stunden je Person, ohne Bewertung")} />
        <MonatsMatrix variante="design" periode={periode} titel={tt("Arbeitsstunden je Monat")} art="stunden" monate={d.monate} zeilen={zeilen} summe={summe} onMonatOeffnen={onMonatOeffnen} />
      </section>
      <section data-block="spiegel" className="tb-cp-sektion tb-cp-tafel" aria-labelledby="tbcp-spiegel">
        <SektionKopf id="tbcp-spiegel" titel={tt("Status-Spiegel")} meta={tt("Tage je Status und Einträge im Zeitraum")} />
        <StatusSpiegel zeilen={d.personen.map((p) => ({ profil_id: p.profil_id, name: p.name, k: p.k }))} summe={d.gesamt} />
        <Legende />
      </section>
    </div>
  );
}

/** L'écran, sans aucun hook : TeamCockpit lui passe les chiffres et le filtre. */
export function TeamCockpitAnsicht({ daten, filter = null, onFilter, onPersonOeffnen, onMonatOeffnen }) {
  if (designAn()) return <TeamCockpitDesign daten={daten} filter={filter} onFilter={onFilter} onPersonOeffnen={onPersonOeffnen} onMonatOeffnen={onMonatOeffnen} />;
  const d = daten;
  const kacheln = KACHELN.map((k) => ({ key: k.key, label: tt(k.label), wert: teamWert(k, d), hinweis: ungelesenLeer(d) ? "" : k.hinweis ? k.hinweis(d) : teamLesbarZusatz(k.key, d).replace(/^ · /, "") }));
  const bezug = d.monate[d.bezugIdx];
  const karten = d.personen.map((p) => ({
    profil_id: p.profil_id, name: p.name, farbe: p.farbe, funktionen: p.funktionen,
    quoteText: quoteText((p.proMonat[d.bezugIdx] || {}).quote),
    letzterTagText: p.letzterTag ? datumText(p.letzterTag) : tt("noch nie"),
  }));
  const zeilen = d.personen.map((p) => ({ profil_id: p.profil_id, name: p.name, proMonat: p.proMonat, gesamt: p.k }));
  const summe = { proMonat: d.gesamtProMonat, gesamt: d.gesamt };
  const zeitraum = datumText(d.von) + " – " + datumText(d.bis);
  return (
    <div data-tb="cockpit">
      <section data-block="kacheln" aria-label={tt("Kennzahlen")}>
        <Kopf titel={tt("Team-Cockpit")} unter={zeitraum + " · " + tt("Stand") + " " + datumText(d.heute)} />
        <KachelReihe kacheln={kacheln} aktiv={filter} onWahl={onFilter} />
        <FilterListe daten={d} filter={filter} onFilter={onFilter} onPersonOeffnen={onPersonOeffnen} />
      </section>
      <section data-block="personen" aria-label={tt("Schnellzugriff")}>
        <Kopf titel={tt("Schnellzugriff")} unter={tt("Quote im Monat") + (bezug ? " " + bezug.label : "")} />
        <PersonenKarten personen={karten} monatLabel={bezug ? bezug.label : ""} onPersonOeffnen={onPersonOeffnen} />
      </section>
      <section data-block="matrix-tage" aria-label={tt("Erfasste Tage je Monat")}>
        <Kopf titel={tt("Erfasste Tage je Monat")} />
        <MonatsMatrix titel={tt("Erfasste Tage je Monat")} art="tage" monate={d.monate} zeilen={zeilen} summe={summe} onMonatOeffnen={onMonatOeffnen} />
      </section>
      <section data-block="matrix-stunden" aria-label={tt("Arbeitsstunden je Monat")}>
        <Kopf titel={tt("Arbeitsstunden je Monat")} />
        <MonatsMatrix titel={tt("Arbeitsstunden je Monat")} art="stunden" monate={d.monate} zeilen={zeilen} summe={summe} onMonatOeffnen={onMonatOeffnen} />
      </section>
      <section data-block="spiegel" aria-label={tt("Status-Spiegel")}>
        <Kopf titel={tt("Status-Spiegel")} unter={tt("Tage je Status und Einträge im Zeitraum")} />
        <StatusSpiegel zeilen={d.personen.map((p) => ({ profil_id: p.profil_id, name: p.name, k: p.k }))} summe={d.gesamt} />
      </section>
      <section data-block="legende" aria-label={tt("Legende")}>
        <Legende />
      </section>
    </div>
  );
}

function fehlerText(f) {
  if (f.code === "42501") return tt("Kein Zugriff auf die Tagesberichte des Teams.");
  return f.text || tt("Die Tagesberichte konnten nicht geladen werden.");
}

/**
 * <TeamCockpit von bis onPersonOeffnen onMonatOeffnen />
 * Props facultatives : namen={ {profil_id: name} } (sinon l'e-mail), funktionsNamen={ {funktion_id: name} }
 * (la forme Team ne porte pas le nom des fonctions), heute="YYYY-MM-DD" (sinon le jour de Berlin).
 */
export default function TeamCockpit({ von, bis, onPersonOeffnen, onMonatOeffnen, namen = null, funktionsNamen = null, heute = null }) {
  // Design (m37e) : clé tagesbericht:design, période d'UN mois — les matrices montrent l'année jusqu'à ce mois (lecture
  //  depuis le 1er janvier). Clé AUS, ou KW / Jahr : la lecture et le calcul d'hier.
  let matrixVon = null;
  try { if (tagesberichtDesignAn() === true && ganzerMonat(von, bis) && !String(von).endsWith("-01-01")) matrixVon = String(von).slice(0, 4) + "-01-01"; } catch { matrixVon = null; }
  const r = useTeam(matrixVon || von, bis);
  const { team, laedt, fehler } = teamZustand(r);
  const [filter, setFilter] = useState(null);
  const tag = heute || heuteIso();
  // pas de useMemo à la main : le React Compiler de la maison mémorise ce calcul (et refuse une mémoire manuelle ici)
  const daten = team ? cockpitDaten({ team, von, bis, heute: tag, namen, funktionsNamen, ...(matrixVon ? { matrixVon } : {}) }) : null;
  if (fehler) return <p className="tb-fehler" role="alert">{fehlerText(fehler)}</p>;
  if (!daten) return <p className="tb-hinweis" aria-busy={laedt ? "true" : "false"}>{laedt ? tt("Lade Tagesberichte …") : tt("Keine Daten im Zeitraum.")}</p>;
  if (!daten.personen.length) return <p className="tb-hinweis">{tt("Noch keine Person mit Funktion im Zeitraum.")}</p>;
  return libellDazu(<TeamCockpitAnsicht daten={daten} filter={filter} onFilter={setFilter} onPersonOeffnen={onPersonOeffnen} onMonatOeffnen={onMonatOeffnen} />, berichteAusGesamt(daten.gesamt), { onAktion: () => setFilter("offen"), ort: "berichte" });   // V2-TERRAIN 3b-2 : concept:v2_libellen_1218 AN → la ligne Berichte (R53), geste = la tuile « offene Tage » ; AUS : l'élément tel quel
}
