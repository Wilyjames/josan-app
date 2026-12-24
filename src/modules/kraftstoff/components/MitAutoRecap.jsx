// ============================================================
//  MitAutoRecap — Wortlaut 17.07 (Ajouts b/c) : « PLAN DER WOCHE
//  (LESEN) » du profil Kraftstoff = UNIQUEMENT le récapitulatif
//  des Mitarbeiter MIT AUTO — pas tout le planning. Filtrable
//  Tag / Woche / Monat, chaque ligne montre l'Anfrage liée et son
//  Tankbeleg (« chaque anfrage accepter doit avoir son tankbeleg »).
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../../lib/weekEinsaetzeCache.js";
import { dayDate, berlinTag, DAYS_S, dateLabel, revDate } from "../../../lib/dates.js";
import { mitAutoRecap, istGenehmigt, periodenKey, periodenLabel } from "../logic.js";
// 04.09.2026 — RÈGLE (2) DE PROPRIETAIRE · audit C-5. La forme UNIQUE d'une tuile
// ouvrable de la maison (role="button" + tabIndex + Enter/Espace) : une seule
// définition, pour que le clavier ne soit jamais oublié dans un coin de l'app.
import { klickbar } from "../../koordination/logic.js";
import { frage } from "../../../lib/frage.js";

const PERIODEN_UI = [["tag", "Tag"], ["woche", "Woche"], ["monat", "Monat"]];

// ------------------------------------------------------------
//  BUGS-947 · periodenKey / isoDay (16.10.2026) — LE JOUR D UN INSTANT SE LIT
//  A BERLIN, PAS SUR LA MACHINE.
//
//  LA RACINE N EST PAS ICI. `lib/dates.js#isoDay` lit `getFullYear`/
//  `getMonth`/`getDate`, donc l horloge DU POSTE : un jour du plan, stocke a
//  minuit UTC, se relit comme la VEILLE a l ouest de Greenwich. Mesure, sous
//  TZ=America/Los_Angeles : `isoDay(dayDate("2026-08-31", 0))` rend
//  « 2026-08-30 ». Le correctif d un seul mot vit dans `lib/dates.js`, qui
//  n est pas dans le perimetre de ce lot — il est route a la coordination.
//
//  CE QUI EST FAIT ICI : les lectures de CE module nomment Europe/Berlin
//  (`berlinTag`, deja exporte par `lib/dates.js`), de sorte que les jours du
//  plan et les clefs de periode de ce module disent tous la meme chose sous
//  n importe quel fuseau. C est ce qui rend vert, sous les trois fuseaux, le
//  banc `w416-verbrauch-schaetzung` (« le depart suit le lit du soir ») —
//  rouge sur la base sous Los Angeles — et les cinq clauses de
//  `agenten-bauE-kachel-beleg-fehlt`.
// ------------------------------------------------------------
function verschoben(iso, periode, richtung) {
  const d = revDate(iso) || new Date();
  if (periode === "tag") d.setDate(d.getDate() + richtung);
  else if (periode === "woche") d.setDate(d.getDate() + 7 * richtung);
  else d.setMonth(d.getMonth() + richtung, 1);
  return berlinTag(d);
}

function AnfrageChips({ z, onBeleg }) {
  const a = z.anfrage;
  // ============================================================
  //  04.09.2026 — RÈGLE (2) DE PROPRIETAIRE · audit C-5.
  //
  //  CE QUI ÉTAIT MESURÉ : « 🧾 Beleg fehlt » en ROUGE, et aucune porte. La
  //  personne voit qu'il manque une pièce, mais doit retrouver de mémoire
  //  QUELLE Anfrage, pour QUI, pour QUELLE Schicht — dans un autre segment de
  //  l'écran Kraftstoff (« Leitstand (Anfragen & Belege) »). Un avertissement
  //  rouge sans chemin est un reproche, pas une information.
  //
  //  DEUX PORTES, DANS CET ORDRE :
  //   ① `onBeleg` — le goto vers le Leitstand des Belege, quand l'écran qui
  //      monte ce composant le passe. AUJOURD'HUI PERSONNE NE LE PASSE : voir
  //      la ligne exacte rendue dans `offen` (legacy/App.jsx:8027, le montage
  //      `<MitAutoRecap weeks=… anfragen=… startIso=…/>` du segment « Woche »
  //      de KraftstoffView) — App.jsx est hors du périmètre de cette session.
  //   ② à défaut, la BOÎTE DE LECTURE : le nom du Mitarbeiter, sa Schicht
  //      (jour, date, heure, Baustelle) et ce qui manque exactement.
  //      `gefahr: false` explicite — sans cette clé, `FrageHost.jsx:42` peint
  //      la boîte en rouge alors qu'on ne demande RIEN à confirmer — et un
  //      seul bouton, `okLabel: tt("Schließen")`.
  // ============================================================
  const belegLesen = () => frage({
    titel: tt("Beleg fehlt"),
    text: `${z.name} · ${DAYS_S[z.tag] ? tt(DAYS_S[z.tag]) : ""} ${dateLabel(revDate(z.datumIso))}`.trim(),
    details: [
      `${tt("Mitarbeiter")}: ${z.name || "—"}`,
      `${tt("Baustelle")}: ${z.baustelle || "—"}`,
      `${tt("Uhrzeit")}: ${z.uhrzeit || "—"}`,
      `${tt("Anfrage")}: ${tt("freigegeben")}`
        + (a && a.betragFreigegeben != null ? ` · ${euro(a.betragFreigegeben)}` : ""),
      `${tt("Tankbeleg")}: ${tt("Beleg fehlt")}`,
      "",
      tt("Nur die Mitarbeiter mit Auto — nicht der ganze Plan. Jede freigegebene Anfrage braucht ihren Tankbeleg; fehlende Belege stehen rot markiert."),
    ].join("\n"),
    gefahr: false,
    okLabel: tt("Schließen"),
  });
  // `klickbar()` appelle la fonction SANS argument au clavier : l'événement
  // est donc facultatif ici. Le stopPropagation garde le chip seul maître de
  // son clic, le jour où la ligne entière deviendra ouvrable à son tour.
  const belegOeffnen = (ev) => {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (onBeleg) { onBeleg(a, z); return; }
    belegLesen();
  };
  if (!a) return <span className="kf-chip grau">{tt("ohne Anfrage")}</span>;
  if (istGenehmigt(a.status))
    return (<>
      {/* n°246 : la ligne existe grace a l'Anfrage, pas grace au plan — le dire. */}
      {z.ausAnfrage && <span className="kf-chip amber">⛽ {tt("aus Anfrage")}</span>}
      <span className="kf-chip gruen">✓ {tt("freigegeben")} {a.betragFreigegeben != null ? euro(a.betragFreigegeben) : ""}</span>
      {z.belegFehlt
        ? <span className="kf-chip rot klickbar"
            title={onBeleg ? tt("Leitstand (Anfragen & Belege)") : tt("Details")}
            {...klickbar(belegOeffnen)}>🧾 {tt("Beleg fehlt")}</span>
        : <span className="kf-chip grau">🧾 {tt("Beleg da")}</span>}
    </>);
  if (a.status === "eingereicht")
    return <span className="kf-chip orange">{tt("Anfrage eingereicht")}</span>;
  return <span className="kf-chip rot">{tt("Anfrage abgelehnt")}</span>;
}

/** `onBeleg(anfrage, zeile)` — la porte vers le Leitstand des Belege (audit
 *  C-5). Facultative : sans elle, le chip « Beleg fehlt » ouvre la boîte de
 *  lecture, jamais rien de muet. */
export default function MitAutoRecap({ weeks, anfragen, startIso, onBeleg = null }) {
  const [periode, setPeriode] = useState("woche");
  const [anker, setAnker] = useState(
    () => startIso || berlinTag(new Date()));
  // BUGS-947 S149-2 : `useState` ne lit `startIso` qu au PREMIER rendu, et le
  // parent (legacy/App.jsx) monte ce panneau SANS clef. Choisir une autre
  // semaine changeait donc `startIso` sans rien changer a l ecran : le recap
  // restait sur l ancienne periode, et l homme lisait les chiffres de la
  // semaine d avant sous le titre de celle qu il venait de choisir. On ne peut
  // pas poser la clef d ici (le montage est hors perimetre) : l ancre suit
  // `startIso` quand il bouge. Ajustement PENDANT le rendu, pas dans un effet
  // — c est la forme que React prescrit pour un etat derive d une prop, et
  // elle evite un rendu peint avec la vieille periode.
  const [letzterStart, setLetzterStart] = useState(startIso);
  if (startIso && startIso !== letzterStart) { setLetzterStart(startIso); setAnker(startIso); }

  // Tous les Einsätze de toutes les semaines — datés. n°246 : on ne filtre
  // PLUS « mit Auto » ici ; c'est `mitAutoRecap` qui tranche, car une Anfrage
  // genehmigt est elle aussi une source de ligne (un homme dont le carburant
  // est libéré a la voiture, même si la case du plan n'est pas cochée).
  const fahrten = useMemo(() => (weeks || []).flatMap((w) =>
    weekEinsaetze(w).map((e) => ({
      schichtId: e.id, name: e.name, baustelle: e.baustelle,
      uhrzeit: e.uhrzeit, funktion: e.funktion, tag: e.tag,
      auto: !!e.auto, zaehlt: e.wirk.zaehlt,
      datumIso: berlinTag(dayDate(w.monday, e.tag)) || null,
    }))), [weeks]);

  const { zeilen, summe } = useMemo(
    () => mitAutoRecap({ fahrten, anfragen, periode, ankerIso: anker }),
    [fahrten, anfragen, periode, anker]);

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🗓")}</span>
        <span className="sec-t">{tt("Plan der Woche (Lesen) — nur Mitarbeiter mit Auto")}</span></div>
      {/* `sec-b` : la respiration commune a toutes les sections. */}
      <div className="sec-b">
      <div className="kf-per no-print">
        <div className="seg2" role="tablist">
          {PERIODEN_UI.map(([id, l]) => (
            <button key={id} className={periode === id ? "on" : ""} role="tab"
              aria-selected={periode === id} onClick={() => setPeriode(id)}>{tt(l)}</button>
          ))}
        </div>
        <div className="kf-per-nav">
          <button className="btn-ghost sm" aria-label={tt("Zurück")}
            onClick={() => setAnker(verschoben(anker, periode, -1))}>‹</button>
          <b className="kf-per-lbl">{periodenLabel(periodenKey(anker, periode), periode)}</b>
          <button className="btn-ghost sm" aria-label={tt("Weiter")}
            onClick={() => setAnker(verschoben(anker, periode, +1))}>›</button>
        </div>
      </div>

      <div className="kf-recap-sum">
        <span>🚗 <b>{summe.einsaetze}</b> {tt(summe.einsaetze === 1 ? "Einsatz mit Auto" : "Einsätze mit Auto")}</span>
        <span>✓ <b>{summe.mitAnfrage}</b> {tt("mit freigegebener Anfrage")} · <b>{euro(summe.freigegeben)}</b></span>
        {summe.belegFehlt > 0 && <span className="rot">🧾 <b>{summe.belegFehlt}</b> {tt(summe.belegFehlt === 1 ? "Beleg fehlt" : "Belege fehlen")}</span>}
      </div>

      {zeilen.length ? (
        <div className="kf-recap">
          {zeilen.map((z, i) => (
            <div key={z.schichtId + "_" + i} className="kf-recap-z">
              <span className="kf-recap-d">{DAYS_S[z.tag] ? tt(DAYS_S[z.tag]) : ""} {dateLabel(revDate(z.datumIso))}</span>
              <b className="kf-recap-n">{z.name}</b>
              <span className="kf-recap-b">{z.baustelle}</span>
              <span className="kf-recap-u">{z.uhrzeit || "—"}</span>
              <span className="kf-recap-c"><AnfrageChips z={z} onBeleg={onBeleg} /></span>
            </div>
          ))}
        </div>
      ) : <div className="hint">{tt(leerSatz("Keine Auto-Einsätze in diesem Zeitraum.", QUELLE.kraftstoff))}</div>}
      <div className="hint">{tt("Nur die Mitarbeiter mit Auto — nicht der ganze Plan. Jede freigegebene Anfrage braucht ihren Tankbeleg; fehlende Belege stehen rot markiert.")}</div>
      </div>
    </section>
  );
}
