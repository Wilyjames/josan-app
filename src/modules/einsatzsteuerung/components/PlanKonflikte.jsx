// ============================================================
//  PlanKonflikte — LA QUESTION QU'UNE FUSION NE TRANCHE PAS.
//
//  W2 · 29.09.2026, clause 241 ② du Wortlaut : « Plusieur personne doivent
//  pouvoir programmer le plan en meme temps sans qu il y ai collision. »
//
//  CE QU IL RÉPARE. La fusion à trois voies (lib/planMerge.js) réunit tout ce
//  qui peut l'être. Reste ce qui ne le peut pas : le MÊME champ changé des
//  deux côtés vers deux valeurs différentes. La règle de la maison est sans
//  détour — « jamais un choix muet » : ce qui est déjà ENREGISTRÉ reste en
//  place (détruire l'enregistré est le seul acte irréparable ici), et cet
//  écran pose la question au lieu de décider à la place de quelqu'un.
//
//  CE QU IL N EST PAS. Il n'écrit rien. Aucun repository n'est importé : il
//  rend la réponse à son appelant par `onWahl(pfad, wahl, grund)`, et c'est
//  la porte `planKonfliktWahlSetzen` qui exécute. Un écran ne détient pas le
//  droit d'écrire.
//
//  LA CHARTE (concept 4B) QU IL APPLIQUE :
//   · un statut se lit dans sa PASTILLE, jamais dans la couleur d'un bouton ;
//   · l'état vide DIT POURQUOI — « aucun conflit » n'est pas un tiret ;
//   · tout bouton qui refuse DIT pourquoi par son `title` ;
//   · une valeur inconnue s'écrit « nicht gemessen », jamais un blanc muet,
//     et une case laissée vide s'écrit « (leer) » — l'absence est une valeur ;
//   · sous 430 px, une colonne, cibles de 44 px, aucun défilement horizontal.
//
//  ANCRES (registre F7) : plan-konflikte, plan-konflikte-kopf,
//  plan-konflikte-leer, plan-konflikt-<n>, plan-konflikt-<n>-meins,
//  plan-konflikt-<n>-server, plan-konflikt-<n>-nimm-meins,
//  plan-konflikt-<n>-nimm-server, plan-konflikte-schliessen.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useRef, useState } from "react"; import "../planungLesbar.css"; // M3.css-planung 11.11 : lisibilité Wochenplan / Wochen-Übersicht / Wochenbilanz (feuille chargée avec l'app)
import { tt } from "../../../i18n.js";
import { konfliktOrt } from "../../../lib/planMerge.js"; import { konfliktFeldName, konflikteGruppieren } from "../../../lib/wochenplanGleichzeitig.js";   // R7-FIX 18.12

const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

// Les libellés allemands des champs. Ils passent par tt() à l'usage ; cette
// table ne fait que traduire un nom STOCKÉ en une phrase montrable.
const FELD_LABEL = {
  uhrzeit: "Uhrzeit", kunde: "Kunde", anr: "Auftragsnummer", ln: "LN", lo: "LO", re: "RE",
  status: "Status", kritisch: "Kritisch", tp: "Treffpunkt", ap: "Ansprechpartner",
  pnr: "Projekt-Nr.", shareId: "Share-ID", sap: "SAP-Nr.",
  addr: "Adresse", rechnr: "Rechnungsnummer",
  funktion: "Funktion", zweitfunktion: "Zweitfunktion",
  gemeldet: "Gemeldet als", abgerechnet: "Abgerechnet als",
  maId: "Kennung (gemeldet)", abMaId: "Kennung (abgerechnet)", auto: "Auto",
  name: "Artikel", menge: "Menge", standort: "Standort", einheit: "Einheit",
  tag: "Tag", boxen: "Box", empfaenger: "Empfänger", artikelId: "Artikel-Kennung",
};

const ART_LABEL = {
  reihenfolge: "Reihenfolge der Kästen",
  kasten: "Ganzer Kasten",
  zeile: "Ganze Einsatzzeile",
  material: "Materialposition",
  zusatz: "Zusatz-Angaben",
  woche: "Woche",
};

/** Le nom d'un Kasten tel que l'écran l'affiche — jamais deviné : quand le
 *  Kasten n'a pas de titre, on le DIT au lieu d'écrire un tiret. */
function kastenName(woche, bi) {
  const b = woche && (woche.blocks || [])[bi];
  if (!b) return null;
  const t = (b.titles || []).find((x) => String(x || "").trim());
  return t ? String(t).trim() : null;
}

/** Une valeur de conflit, rendue lisible. `null` et `""` ne sont PAS la même
 *  chose qu'une valeur manquante : une case vidée est une saisie. */
function wertText(wert) {
  if (wert === null || wert === undefined) return tt("nicht gesetzt");
  if (typeof wert === "string") return wert.trim() ? wert : tt("(leer)");
  if (Array.isArray(wert)) return wert.length ? `${wert.length} ${tt("Einträge")}` : tt("(leer)");
  if (typeof wert === "object") return tt("ganzer Eintrag");
  return String(wert);
}

/** Qui a écrit la valeur enregistrée — et quand on ne le sait pas, on le DIT
 *  (« eine andere Sitzung »), on ne devine personne.
 *
 *  16.10.2026 · BUGS-947 S125-3 — LA PRESENCE N'EST PAS UNE SIGNATURE. Cette
 *  fonction prenait la PREMIERE présence dont le `kasten` portait le titre du
 *  Kasten de ce conflit, et en faisait l'auteur de la valeur du serveur.
 *  C'était une devinette, contre sa propre promesse (« on ne devine
 *  personne ») :
 *   · une présence dit « cette session tient ce Kasten MAINTENANT », jamais
 *     « cette session a écrit CETTE valeur » — un collègue qui a seulement
 *     ouvert le Kasten était nommé auteur, dans la boîte même où l'on tranche
 *     entre sa saisie et la sienne ;
 *   · deux Kästen de MÊME titre (le planning en porte : la même strecke en
 *     deux blocs) sont indiscernables, et c'est alors l'autre qui est nommé ;
 *   · la présence expire en 90 s : après, plus personne — le même fait
 *     changeait donc d'auteur avec le temps.
 *  Le conflit, lui (`planMerge` : `{pfad, meins, server, basis}`), ne porte
 *  AUCUN auteur. On ne nomme donc que si la valeur enregistrée en apporte un
 *  (`konflikt.urheber`, le jour où le dépôt en posera un) ; sinon l'écran dit
 *  « Eingabe aus einer anderen Sitzung », ce qui est exactement ce qu'on sait.
 *  « Wer plant gerade » reste la bonne lecture de la présence, et il l'a :
 *  c'est `PlanPraesenz`, qui dit « bearbeitet diesen Kasten » et rien de plus. */
function urheber(konflikt) {
  const q = konflikt && konflikt.urheber;
  if (!q) return { name: "", seit: null };
  if (typeof q === "string") return { name: q.trim(), seit: null };
  return { name: String(q.name || "").trim(), seit: q.seit || null };
}

const uhr = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
};

// S125-3 : `praesenz` n'est plus lu ici — une présence ne signe pas une
// valeur. L'appelant peut continuer à la passer, elle se lit dans
// `PlanPraesenz` (« wer plant gerade »), qui ne prétend rien de plus.
export default function PlanKonflikte({ konflikte, woche, onWahl, onSchliessen, zeigen = false }) {   // `zeigen` : dans la feuille du Kasten (téléphone), la carte vient sous les yeux
  const [laeuft, setLaeuft] = useState("");
  const [fehler, setFehler] = useState("");
  const liste = konflikteGruppieren(konflikte, konfliktOrt);   // 24.12 K7 : un nom de Baustelle = une question, pas une par jour
  const wurzel = useRef(null);
  useEffect(() => { if (zeigen && wurzel.current) wurzel.current.scrollIntoView({ block: "start" }); }, [zeigen]);

  const waehlen = async (pfade, wahl, grund) => {
    const pfad = pfade[0];
    if (!onWahl || laeuft) return;
    setLaeuft(pfad + "|" + wahl); setFehler("");
    try { for (const p of pfade) await onWahl(p, wahl, grund); }
    catch (e) { setFehler(klartextBreit((e && e.message) || tt("Die Antwort konnte nicht gespeichert werden."))); }
    finally { setLaeuft(""); }
  };

  return (
    <section ref={wurzel} className="card pk-wrap" data-anker="plan-konflikte"
      aria-label={tt("Gleichzeitige Änderungen im Plan")}>
      <header className="card-kopf pk-kopf" data-anker="plan-konflikte-kopf">
        <span className={"wchip " + (liste.length ? "amber" : "green")} data-anker="plan-konflikte-pastille">
          {liste.length ? tt("Zu entscheiden") : tt("Alles zusammengeführt")}
        </span>
        <span className="pk-titel">{tt("Gleichzeitige Änderungen im Plan")}</span>
        <span className="n">{liste.length}</span>
      </header>

      <p className="pk-erklaerung">
        {tt("Jemand anderes hat dieselbe Stelle geändert. Was zusammengeführt werden konnte, ist bereits gespeichert; hier bleibt nur, was nur eine Person entscheiden kann.")}
      </p>

      {!liste.length ? (
        <p className="empty pk-leer" data-anker="plan-konflikte-leer">
          {tt("Kein offener Konflikt.")}
          <span className="empty-grund">
            {tt("Alle Eingaben wurden Pfad für Pfad zusammengeführt — es gibt nichts zu entscheiden.")}
          </span>
        </p>
      ) : (
        <ul className="pk-liste">
          {liste.map((k, i) => {
            const ort = konfliktOrt(k.pfad);
            const name = ort.bi == null ? null : kastenName(woche, ort.bi);
            const wer = urheber(k);
            const feld = ort.feld && FELD_LABEL[ort.feld] ? tt(FELD_LABEL[ort.feld])
              : (ART_LABEL[ort.art] ? tt(ART_LABEL[ort.art]) : konfliktFeldName(ort) ? tt(konfliktFeldName(ort)) : (ort.feld || k.pfad));   // R7-FIX (fix:wochenplan_gleichzeitig_1218) : « Baustellen-Name », pas « blocks.0.titles.0 »
            const beschriftung = wer.name
              ? `${tt("Eingabe von")} ${wer.name}${wer.seit ? " · " + uhr(wer.seit) : ""}`
              : tt("Eingabe aus einer anderen Sitzung");
            const gesperrt = !onWahl;
            const grundText = gesperrt ? tt("Diese Ansicht darf den Plan nicht schreiben.") : "";
            return (
              <li className="pk-fall" key={k.pfad} data-anker={`plan-konflikt-${i}`}>
                <div className="pk-ort">
                  <strong className="pk-feld">{feld}</strong>
                  <span className="pk-wo">
                    {name || tt("Kasten ohne Namen")}
                    {k.tage && k.tage.length > 1 ? " · " + k.tage.map((d) => tt(TAGE[d] || "").slice(0, 2)).join(", ") : ort.d != null ? " · " + tt(TAGE[ort.d] || "") : ""}
                    {ort.zeile != null ? " · " + tt("Zeile") + " " + (ort.zeile + 1) : ""}
                    {ort.position != null ? " · " + tt("Position") + " " + (ort.position + 1) : ""}
                  </span>
                </div>
                <div className="pk-seiten">
                  <div className="pk-seite" data-anker={`plan-konflikt-${i}-meins`}>
                    <span className="pk-quelle">{tt("Deine Eingabe")}</span>
                    <span className="pk-wert">{wertText(k.meins)}</span>
                    <button type="button" className="btn-ghost pk-knopf"
                      data-anker={`plan-konflikt-${i}-nimm-meins`}
                      disabled={gesperrt || !!laeuft}
                      title={gesperrt ? grundText : ""}
                      onClick={() => waehlen(k.pfade, "meins", "meine Eingabe behalten")}>
                      {tt("Meine behalten")}
                    </button>
                  </div>
                  <div className="pk-seite" data-anker={`plan-konflikt-${i}-server`}>
                    <span className="pk-quelle">{beschriftung}</span>
                    <span className="pk-wert">{wertText(k.server)}</span>
                    <button type="button" className="btn-ghost pk-knopf"
                      data-anker={`plan-konflikt-${i}-nimm-server`}
                      disabled={gesperrt || !!laeuft}
                      title={gesperrt ? grundText : ""}
                      onClick={() => waehlen(k.pfade, "server", "die andere Eingabe behalten")}>
                      {tt("Die andere behalten")}
                    </button>
                  </div>
                </div>
                <p className="pk-gespeichert">
                  {tt("Gespeichert ist derzeit:")} <strong>{wertText(k.server)}</strong>
                </p>
              </li>
            );
          })}
        </ul>
      )}

      {fehler ? <p className="field-fehler pk-fehler" data-anker="plan-konflikte-fehler">{fehler}</p> : null}

      <div className="aktionen-unten pk-fuss">
        <button type="button" className="btn-ghost pk-knopf"
          data-anker="plan-konflikte-schliessen"
          disabled={!onSchliessen || !!laeuft || !!liste.length}
          title={liste.length ? tt("Erst entscheiden — sonst bleibt deine Eingabe ungespeichert.")
            : (!onSchliessen ? tt("Dieser Schirm kann nicht geschlossen werden.") : "")}
          onClick={() => onSchliessen && onSchliessen()}>
          {tt("Schließen")}
        </button>
      </div>
    </section>
  );
}
