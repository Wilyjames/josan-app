// ============================================================
//  ImportVorschau — L APERCU AVANT L ECRITURE.
//
//  29.09.2026, mission B2 de l'update 2 (concept section 5, ecran 2 ;
//  clause 219 du Wortlaut).
//
//  CE QU IL REPARE, EN UN CHIFFRE. Le classeur de Dispo n'etait lisible a
//  AUCUN pourcentage par l'importeur : zero semaine lue sur 54. Une fois
//  l'importeur repare, 182 cellules sur 4 696 resteraient sans destination
//  (concept, point six). L'ancien chemin ecrivait d'abord et se taisait
//  ensuite ; celui-ci montre d'abord et n'ecrit qu'apres.
//
//  LA REGLE CENTRALE : PAS DE FAUX SUCCES. Un telephone, « 130m ATWS », une
//  consigne ou une ligne d'avertissement restes sans destination sont
//  MONTRES, un par un, avec leur texte brut. Le bouton de confirmation ne
//  s'active que lorsque chacun a recu une decision — et « ignorer » EST une
//  decision, comptee comme telle. C'est la meme doctrine que le Gate Sweep :
//  rien n'est vert sans preuve, et rien ne se corrige en affaiblissant la
//  garde (`darfBestaetigen`, zusatz.js).
//
//  CE QU IL N EST PAS. Il n'ecrit rien, ne lit aucun magasin et n'importe ni
//  `lib/excel.js` ni `lib/dispoImport.js` : il programme contre le CONTRAT
//  de `dispoLesen` — `{ week, zellen, statistik }` par semaine — et rend la
//  selection a son appelant par `onBestaetigen(auswahl)`. La sauvegarde
//  prealable et l'ecriture appartiennent a App.jsx (mission B4).
// ============================================================
import { useState } from "react";
// 29.09.2026, reprise B2 — meme correction que SchichtDetail : `tt` venait en
// propriete avec `(s) => s` par defaut, donc l'ecran serait reste allemand
// sans que rien ne rougisse. Il vient du dictionnaire.
import { tt } from "../../../i18n.js";
import {
  IMPORT_ZIELE, IMPORT_ZIEL,
  unbekannteZellen, unbekannteOhneEntscheidung, darfBestaetigen,
  vorschauZusammenfassung, duplikateZellen, istTelefon,
} from "../zusatz.js";

const ZIEL_LABEL = {
  kontakt: "Kontakt", hinweis: "Hinweis", bemerkung: "Bemerkung",
  artDerArbeit: "Art der Arbeit", sipla: "SiPla", unterlagen: "Unterlagen",
  ignorieren: "Ignorieren",
};

/** La largeur est LUE, jamais supposee (meme garde que SchichtDetail). */
function fensterBreite() {
  try {
    return (typeof window !== "undefined" && window && Number(window.innerWidth)) || 0;
  } catch { return 0; }
}

/** Le resultat peut arriver en liste de semaines, en objet portant `wochen`,
 *  ou en semaine unique. On accepte les trois plutot que d'imposer une forme
 *  a l'agent qui ecrit l'importeur : le contrat porte sur le CONTENU d'une
 *  semaine, pas sur son emballage. */
function wochenAus(ergebnis) {
  if (Array.isArray(ergebnis)) return ergebnis;
  if (ergebnis && Array.isArray(ergebnis.wochen)) return ergebnis.wochen;
  if (ergebnis && (ergebnis.week || ergebnis.zellen)) return [ergebnis];
  return [];
}

export default function ImportVorschau({
  ergebnis, von = "", bis = "",
  onBestaetigen, onAbbrechen,
}) {
  const [entscheidungen, setEntscheidungen] = useState({});

  const wochen = wochenAus(ergebnis);
  const telefon = istTelefon(fensterBreite());
  const { wochen: zeilen, summe } = vorschauZusammenfassung(wochen);
  const unbekannt = unbekannteZellen(wochen);
  const offen = unbekannteOhneEntscheidung(wochen, entscheidungen);
  const duplikate = duplikateZellen(wochen);
  const bereit = darfBestaetigen(wochen, entscheidungen);

  const setzen = (schluessel, ziel) =>
    setEntscheidungen((e) => ({ ...e, [schluessel]: ziel }));

  return (
    <section className={"iv" + (telefon ? " iv-telefon" : "")} aria-label={tt("Import-Vorschau")}>
      <header className="iv-kopf">
        <h3>{tt("Import-Vorschau")}</h3>
        <div className="iv-kopf-sub">
          {tt("Zeitraum")}{von || bis ? " · " + [von, bis].filter(Boolean).join(" – ") : ""}
        </div>
        <div className="hint">{tt("Nichts wird geschrieben, bevor du bestätigst.")}</div>
      </header>

      {zeilen.length === 0 && (
        <div className="empty iv-leer">
          {tt("Nichts zu importieren — die gewählten Wochen enthalten keine einzige Zelle.")}
        </div>
      )}

      {zeilen.length > 0 && (
        <div className="tbl-wrap">
          <table className="tbl iv-tbl">
            <thead>
              <tr>
                <th>{tt("Woche")}</th>
                <th>{tt("Übernommen")}</th>
                <th>{tt("Vorgeschlagen")}</th>
                <th>{tt("Unbekannt")}</th>
                <th>{tt("Doppelt")}</th>
              </tr>
            </thead>
            <tbody>
              {zeilen.map((w, i) => (
                <tr key={(w.tag || "kw") + "-" + i}>
                  <td>{w.tag}</td>
                  <td>{w.uebernommen}</td>
                  <td>{w.vorgeschlagen}</td>
                  <td>{w.unbekannt}</td>
                  <td>{w.duplikate}</td>
                </tr>
              ))}
              <tr className="iv-summe">
                <td>{tt("Gesamt")}</td>
                <td>{summe.uebernommen}</td>
                <td>{summe.vorgeschlagen}</td>
                <td>{summe.unbekannt}</td>
                <td>{summe.duplikate}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* ---------------- LES CELLULES NON RECONNUES ---------------- */}
      <div className="iv-sek">
        <h4 className="iv-sek-h">{tt("Nicht erkannte Zellen")}</h4>
        {unbekannt.length === 0 && zeilen.length > 0 && (
          <div className="empty iv-leer">
            {tt("Jede Zelle hat ein Ziel gefunden — hier bleibt nichts liegen.")}
          </div>
        )}
        {unbekannt.map((z) => {
          const gewaehlt = entscheidungen[z.schluessel] || "";
          return (
            <div key={z.schluessel} className={"iv-zeile" + (gewaehlt ? " entschieden" : " offen")}>
              <span className="wchip slate iv-adr">{z.wocheTag} · {z.adresse}</span>
              <span className="iv-roh">{z.roh}</span>
              <span className={"wchip " + (gewaehlt ? "slate" : "amber")}>
                {gewaehlt ? tt(ZIEL_LABEL[gewaehlt] || gewaehlt) : tt("Noch offen")}
              </span>
              <div className="iv-ziele">
                {IMPORT_ZIELE.map((ziel) => (
                  <button key={ziel}
                    className={"chip-pick" + (gewaehlt === ziel ? " on" : "") + (ziel === IMPORT_ZIEL.IGNORIEREN ? " iv-ignorieren" : "")}
                    aria-pressed={gewaehlt === ziel ? "true" : "false"}
                    onClick={() => setzen(z.schluessel, ziel)}>
                    {tt(ZIEL_LABEL[ziel])}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* ---------------- LES DOUBLONS ---------------- */}
      <div className="iv-sek">
        <h4 className="iv-sek-h">{tt("Doppelte Zellen")}</h4>
        {duplikate.length === 0 && (
          <div className="empty iv-leer">{tt("Kein Doppel gefunden — erneutes Einlesen vervielfacht nichts.")}</div>
        )}
        {duplikate.map((d) => (
          <div key={d.schluessel} className="iv-zeile iv-dup">
            <span className="wchip slate iv-adr">{d.wocheTag} · {d.adresse}</span>
            <span className="iv-roh">{d.roh}</span>
            <span className="wchip amber">{tt("Doppelt")}</span>
          </div>
        ))}
      </div>

      {/* ---------------- LA PORTE ---------------- */}
      <footer className="iv-fuss">
        {/* 29.09.2026, reprise B2 : le compte se rendait NU, colle a la
            phrase — « … oder „Ignorieren“. 7 ». Un nombre sans son nom est un
            format qui ne colle pas, et un format qui ne colle pas se lit
            comme une absence. Il porte desormais son libelle, dans les cinq
            langues comme le reste. */}
        {!bereit && (
          <div className="hint iv-warnung" role="alert">
            {tt("Erst entscheiden — jede unbekannte Zelle braucht ein Ziel oder „Ignorieren“.")}
            <span className="wchip amber iv-offen">
              {tt("Noch offen")} {offen.length}
            </span>
          </div>
        )}
        <button className="btn-prim iv-ok" disabled={!bereit}
          title={!bereit ? tt("Erst entscheiden — jede unbekannte Zelle braucht ein Ziel oder „Ignorieren“.") : ""}
          onClick={() => typeof onBestaetigen === "function" && onBestaetigen({ ...entscheidungen })}>
          {tt("Import bestätigen")}
        </button>
        <button className="btn-ghost" onClick={() => typeof onAbbrechen === "function" && onAbbrechen()}>
          {tt("Abbrechen")}
        </button>
      </footer>
    </section>
  );
}
