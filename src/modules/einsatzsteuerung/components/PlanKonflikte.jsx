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
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { konfliktOrt } from "../../../lib/planMerge.js";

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

/** Qui a écrit la valeur enregistrée, d'après la présence — et quand on ne le
 *  sait pas, on le DIT (« eine andere Sitzung »), on ne devine personne. */
function urheber(praesenz, bi, woche) {
  const name = kastenName(woche, bi);
  const hit = (praesenz || []).find((p) => p && name && String(p.kasten || "") === name);
  return {
    name: (hit && String(hit.name || "").trim()) || "",
    seit: (hit && hit.seit) || null,
  };
}

const uhr = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
};

export default function PlanKonflikte({ konflikte, woche, praesenz, onWahl, onSchliessen }) {
  const [laeuft, setLaeuft] = useState("");
  const [fehler, setFehler] = useState("");
  const liste = Array.isArray(konflikte) ? konflikte : [];

  const waehlen = async (pfad, wahl, grund) => {
    if (!onWahl || laeuft) return;
    setLaeuft(pfad + "|" + wahl); setFehler("");
    try { await onWahl(pfad, wahl, grund); }
    catch (e) { setFehler((e && e.message) || tt("Die Antwort konnte nicht gespeichert werden.")); }
    finally { setLaeuft(""); }
  };

  return (
    <section className="card pk-wrap" data-anker="plan-konflikte"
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
            const wer = ort.bi == null ? { name: "", seit: null } : urheber(praesenz, ort.bi, woche);
            const feld = ort.feld && FELD_LABEL[ort.feld] ? tt(FELD_LABEL[ort.feld])
              : (ART_LABEL[ort.art] ? tt(ART_LABEL[ort.art]) : (ort.feld || k.pfad));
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
                    {ort.d != null ? " · " + tt(TAGE[ort.d] || "") : ""}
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
                      onClick={() => waehlen(k.pfad, "meins", "meine Eingabe behalten")}>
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
                      onClick={() => waehlen(k.pfad, "server", "die andere Eingabe behalten")}>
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
