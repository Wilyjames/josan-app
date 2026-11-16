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
//
//  ------------------------------------------------------------------
//  P1 · 29.09.2026 (clauses 228 et 232) — LES ANCRES ET LES TROIS ETATS.
//
//  LES ANCRES. Chaque zone et chaque geste de cet ecran porte un
//  `data-anker` STABLE, de la forme `import-vorschau.<zone>[.<geste>]`.
//  Elles ne dependent d'aucune donnee : une recette du registre des 191
//  pages (clause 232) les vise par leur nom et non par une position, un
//  texte traduit ou un ordre de colonnes. Le rapport de cette mission les
//  liste zone par zone, avec la recette qui les joue.
//
//  LES QUATRE ETATS, ET POURQUOI L'ECRAN EN COMPTAIT TROIS DE TROP EN UN.
//  `wochenAus(null)` rend `[]`, exactement comme une lecture qui a
//  vraiment rendu zero semaine. L'ecran disait donc « Nichts zu
//  importieren — die gewaehlten Wochen enthalten keine einzige Zelle » —
//  une PHRASE DE FAIT — alors qu'aucune lecture n'avait eu lieu, ou
//  qu'elle avait echoue. C'est le defaut nomme « un inconnu montre comme
//  un fait » : `null` n'est pas `[]`. Quatre etats desormais distincts :
//    · `fehler` renseigne        → le motif de l'appelant, montre tel
//                                  quel : la lecture a eu lieu et elle a
//                                  echoue, ce qui n'est pas « rien lu » ;
//    · `laedt` vrai              → le squelette de P0, qui DIT la forme
//                                  de ce qui arrive ;
//    · `ergebnis` absent (null   → « noch nicht gelesen », qui ne parle
//       ou undefined)              que de la lecture, jamais du contenu ;
//    · `ergebnis` present, zero  → « nichts zu importieren », la seule
//       semaine                    phrase qui affirme quelque chose sur
//                                  le classeur, et la seule qui le peut.
//
//  ET LA PORTE SUIT LES QUATRE. `darfBestaetigen([], {})` rend `true` :
//  sans semaine, aucune cellule inconnue ne retient la porte. Le bouton
//  « Import bestätigen » etait donc ACTIF sur une lecture absente, en vol
//  ou ratee — un vert qui ne mesure rien. La garde de zusatz.js n'est pas
//  affaiblie : l'ecran lui AJOUTE ses trois refus, et chacun dit lequel.
// ============================================================
import { absenzZeilen } from "../absenzZeilen.js";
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

// ============================================================
//  07.10.2026 · Wortlaut 377 — « tu n oublie aucun detail ». Les absences du
//  bandeau « Mitarbeiter Abwesendheit » étaient lues par `dispoLesen` et
//  montrées par PERSONNE : trois rendez-vous Bahnarzt du 06.10 disparaissaient
//  entre le classeur et le plan. Elles se montrent ici, semaine par semaine,
//  avec leur motif, leur heure et leur lieu, et l'écran dit quand la même
//  personne est planifiée le même jour dans la semaine lue. Rien n'est écrit
//  au module Urlaub : c'est une décision humaine (D1 §7, décision 4).
// ============================================================
export default function ImportVorschau({
  ergebnis, von = "", bis = "",
  // P1 · 29.09.2026 — l'appelant DIT que la lecture est en vol. Il vaut
  // `false` par defaut : un appelant qui ne le passe pas (App.jsx, mission
  // B4, ouvre l'ecran une fois `dispoLesen` rendu) garde exactement le
  // comportement d'avant. Le defaut n'invente donc rien.
  laedt = false,
  // …et il DIT quand la lecture a echoue. Sans ce champ, un classeur
  // illisible revenait ici comme `ergebnis` absent, donc comme « noch
  // nicht gelesen » : vrai sur la forme, faux sur le fond — la lecture a
  // bien eu lieu, elle a echoue, et c est ce qu il faut montrer a celui
  // qui doit choisir un autre fichier. Vide par defaut : un appelant qui
  // ne le passe pas ne change pas de comportement.
  fehler = "",
  onBestaetigen, onAbbrechen,
}) {
  const [entscheidungen, setEntscheidungen] = useState({}); const [sendet, setSendet] = useState(false);   // 11.11 (audit F14) : garde du double tap

  // `null` n'est pas `[]` : une lecture qui n'a pas eu lieu ne se rend pas
  // comme un classeur vide. La distinction est faite AVANT `wochenAus`,
  // qui, lui, a le droit d'aplatir les trois emballages du contrat.
  const ungelesen = ergebnis === null || ergebnis === undefined;
  const wochen = wochenAus(ergebnis);
  const telefon = istTelefon(fensterBreite());
  const { wochen: zeilen, summe } = vorschauZusammenfassung(wochen);
  const unbekannt = unbekannteZellen(wochen);
  const offen = unbekannteOhneEntscheidung(wochen, entscheidungen);
  const duplikate = duplikateZellen(wochen);
  // P1 · 29.09.2026 — LA PORTE NE S OUVRE PAS SUR UNE LECTURE QUI N A PAS EU
  // LIEU. `darfBestaetigen([], {})` rend `true` : sans semaine, il n'y a
  // aucune cellule inconnue a decider, donc plus rien ne retient la porte.
  // Le bouton « Import bestätigen » etait donc ACTIF tant que `ergebnis`
  // manquait ou que la lecture etait en vol — un vert qui ne mesure rien.
  // La garde de zusatz.js n'est pas affaiblie : elle est CONJOINTE a la
  // condition de l'ecran, qui ne peut qu'ajouter un refus.
  const gescheitert = String(fehler || "").trim() !== "";
  // 01.10.2026 · clause 310, constat des sondes U : un classeur LU qui ne
  // porte aucune semaine laissait la porte ouverte (« nichts zu
  // importieren », et pourtant confirmable). Quatrième refus, avec son motif.
  const leer = !ungelesen && !laedt && !gescheitert && wochen.length === 0;
  const bereit = darfBestaetigen(wochen, entscheidungen) && !ungelesen && !laedt && !gescheitert && !leer;
  // Le motif du refus, en un seul endroit : le `title` du bouton et la ligne
  // d'avertissement disent LA MEME phrase, et jamais une phrase vide.
  const grund = gescheitert
    ? tt("Die Datei konnte nicht gelesen werden — es gibt nichts zu bestätigen.")
    : laedt
      ? tt("Die Datei wird noch gelesen — bis dahin gibt es nichts zu bestätigen.")
      : ungelesen
        ? tt("Noch keine Datei gelesen — es gibt nichts zu bestätigen.")
        : leer
          ? tt("Die Datei enthält keine Woche — es gibt nichts zu bestätigen.")
          : tt("Erst entscheiden — jede unbekannte Zelle braucht ein Ziel oder „Ignorieren“.");

  const setzen = (schluessel, ziel) =>
    setEntscheidungen((e) => ({ ...e, [schluessel]: ziel }));

  return (
    <section className={"iv" + (telefon ? " iv-telefon" : "")} aria-label={tt("Import-Vorschau")}
      data-anker="import-vorschau">
      <header className="iv-kopf" data-anker="import-vorschau.kopf">
        <h3>{tt("Import-Vorschau")}</h3>
        <div className="iv-kopf-sub">
          {tt("Zeitraum")}{von || bis ? " · " + [von, bis].filter(Boolean).join(" – ") : ""}
        </div>
        <div className="hint">{tt("Nichts wird geschrieben, bevor du bestätigst.")}</div>
      </header>

      {/* LA LECTURE A ECHOUE : le motif de l appelant, MONTRE tel quel. Il
          passe avant tout le reste, parce qu aucune des trois autres
          phrases ne serait vraie tant qu il est la. */}
      {gescheitert && (
        <div className="iv-fehler" role="alert" data-anker="import-vorschau.fehler">
          {String(fehler)}
        </div>
      )}

      {/* LE CHARGEMENT DIT LA FORME DE CE QUI ARRIVE — le squelette de P0,
          jamais une roue qui tourne, et jamais une phrase de fait. */}
      {!gescheitert && laedt && (
        <div className="iv-laedt skel-karte" data-anker="import-vorschau.laedt"
          role="status" aria-busy="true">
          <div className="hint">{tt("Die Datei wird gelesen …")}</div>
          <div className="skel skel-z lang" />
          <div className="skel skel-z mittel" />
          <div className="skel skel-z kurz" />
        </div>
      )}

      {/* AUCUNE LECTURE : l'ecran parle de la LECTURE, pas du classeur. */}
      {!gescheitert && !laedt && ungelesen && (
        <div className="empty iv-leer" data-anker="import-vorschau.ungelesen">
          {tt("Noch keine Datei gelesen — hier steht nichts über die Mappe, weil noch nichts gelesen wurde.")}
        </div>
      )}

      {/* LECTURE FAITE, ZERO SEMAINE : la seule phrase qui affirme quelque
          chose sur le classeur, et la seule qui en ait le droit. */}
      {!gescheitert && !laedt && !ungelesen && zeilen.length === 0 && (
        <div className="empty iv-leer" data-anker="import-vorschau.leer">
          {tt("Nichts zu importieren — die gewählten Wochen enthalten keine einzige Zelle.")}
        </div>
      )}

      {/* 29.09.2026, P1 (clause 228, section 4C) — QUATRE COLONNES DE COMPTES.
          Mesure du resolveur de cascade avant d'y toucher : `.iv-tbl` posait
          bien `font-variant-numeric: tabular-nums`, mais AUCUN `text-align`.
          Quatre colonnes de nombres se lisaient donc alignees a gauche, et
          l'oeil ne peut pas comparer une colonne de chiffres qui ne partage
          pas son bord droit. La mise en forme vient de la regle normee de P0
          (`.tbl td.num`, `.tbl th.num`) : l'ecran ne fait que porter la
          classe que cette regle attend. La premiere colonne reste du texte,
          donc elle reste a gauche. */}
      {zeilen.length > 0 && (
        <div className="tbl-wrap" data-anker="import-vorschau.summe">
          <table className="tbl iv-tbl">
            <thead>
              <tr>
                <th>{tt("Woche")}</th>
                <th className="num">{tt("Übernommen")}</th>
                <th className="num">{tt("Vorgeschlagen")}</th>
                <th className="num">{tt("Unbekannt")}</th>
                <th className="num">{tt("Doppelt")}</th>
              </tr>
            </thead>
            <tbody>
              {zeilen.map((w, i) => (
                <tr key={(w.tag || "kw") + "-" + i}>
                  <td>{w.tag}</td>
                  <td className="num">{w.uebernommen}</td>
                  <td className="num">{w.vorgeschlagen}</td>
                  <td className="num">{w.unbekannt}</td>
                  <td className="num">{w.duplikate}</td>
                </tr>
              ))}
              <tr className="iv-summe">
                <td>{tt("Gesamt")}</td>
                <td className="num">{summe.uebernommen}</td>
                <td className="num">{summe.vorgeschlagen}</td>
                <td className="num">{summe.unbekannt}</td>
                <td className="num">{summe.duplikate}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* ---------------- LES ABSENCES DU CLASSEUR (Wortlaut 377) ---------------- */}
      {(() => {
        const abs = absenzZeilen(wochen);
        if (!abs.length) return null;
        return (
          <div className="iv-sek" data-anker="import-vorschau.absenzen">
            <h4 className="iv-sek-h">{tt("Abwesenheiten aus der Mappe")} ({abs.length})</h4>
            <div className="hint">{tt("Sie werden nicht ins Urlaubsmodul übernommen. Prüfe sie selbst, bevor du bestätigst.")}</div>
            {abs.map((a, i) => (
              <div key={i} className={"iv-zeile" + (a.eingeplant.length || a.unvollstaendig ? " offen" : "")}
                data-anker="import-vorschau.absenz">
                <span className="wchip slate iv-adr">{a.woche}</span>
                <span className="iv-roh"><b>{a.name}</b>
                  {a.von ? " · " + (a.von === a.bis || !a.bis ? a.von : a.von + " – " + a.bis) : ""}
                  {a.grund ? " · " + a.grund : ""}{a.zeit ? " · " + a.zeit : ""}{a.ort ? " · " + a.ort : ""}</span>
                {a.unvollstaendig && <span className="wchip amber">{tt("ohne Datum — bitte prüfen")}</span>}
                {a.eingeplant.map((e, j) => (
                  <span key={j} className="wchip red">{tt("am selben Tag eingeplant")}: {e.baustelle || "—"}{e.uhrzeit ? " · " + e.uhrzeit : ""}</span>
                ))}
              </div>
            ))}
          </div>
        );
      })()}

      {/* ---------------- LES CELLULES NON RECONNUES ---------------- */}
      <div className="iv-sek" data-anker="import-vorschau.unbekannt">
        <h4 className="iv-sek-h">{tt("Nicht erkannte Zellen")}</h4>
        {unbekannt.length === 0 && zeilen.length > 0 && (
          <div className="empty iv-leer" data-anker="import-vorschau.unbekannt.leer">
            {tt("Jede Zelle hat ein Ziel gefunden — hier bleibt nichts liegen.")}
          </div>
        )}
        {unbekannt.map((z) => {
          const gewaehlt = entscheidungen[z.schluessel] || "";
          return (
            <div key={z.schluessel} className={"iv-zeile" + (gewaehlt ? " entschieden" : " offen")}
              data-anker="import-vorschau.unbekannt.zeile" data-zelle={z.schluessel}>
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
                    data-anker={"import-vorschau.unbekannt.ziel." + ziel}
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
      <div className="iv-sek" data-anker="import-vorschau.doppelt">
        <h4 className="iv-sek-h">{tt("Doppelte Zellen")}</h4>
        {duplikate.length === 0 && zeilen.length > 0 && (   /* 11.11 (audit F16) : pas de fait affirmé sur un classeur non lu */
          <div className="empty iv-leer" data-anker="import-vorschau.doppelt.leer">
            {tt("Kein Doppel gefunden — erneutes Einlesen vervielfacht nichts.")}
          </div>
        )}
        {duplikate.map((d) => (
          <div key={d.schluessel} className="iv-zeile iv-dup"
            data-anker="import-vorschau.doppelt.zeile" data-zelle={d.schluessel}>
            <span className="wchip slate iv-adr">{d.wocheTag} · {d.adresse}</span>
            <span className="iv-roh">{d.roh}</span>
            <span className="wchip amber">{tt("Doppelt")}</span>
          </div>
        ))}
      </div>

      {/* ---------------- LA PORTE ---------------- */}
      <footer className="iv-fuss" data-anker="import-vorschau.fuss">
        {/* 29.09.2026, reprise B2 : le compte se rendait NU, colle a la
            phrase — « … oder „Ignorieren“. 7 ». Un nombre sans son nom est un
            format qui ne colle pas, et un format qui ne colle pas se lit
            comme une absence. Il porte desormais son libelle, dans les cinq
            langues comme le reste.
            P1 · 29.09.2026 : la phrase est celle de `grund`, donc le motif
            montre et le motif du `title` sont le MEME — trois refus
            possibles, jamais deux textes pour un seul etat. Le compte des
            cellules ouvertes ne se montre que lorsqu'il y a vraiment des
            cellules : « Noch offen 0 » sur une lecture absente serait un
            chiffre invente. */}
        {!bereit && (
          <div className="hint iv-warnung" role="alert" data-anker="import-vorschau.fuss.warnung">
            {grund}
            {offen.length > 0 && (
              <span className="wchip amber iv-offen">
                {tt("Noch offen")} {offen.length}
              </span>
            )}
          </div>
        )}
        <button className="btn-prim iv-ok" disabled={!bereit} aria-busy={sendet ? "true" : undefined}
          data-anker="import-vorschau.fuss.bestaetigen"
          title={!bereit ? grund : ""}
          onClick={async () => { if (sendet || typeof onBestaetigen !== "function") return; setSendet(true); try { await onBestaetigen({ ...entscheidungen }); } finally { setSendet(false); } }}>
          {tt("Import bestätigen")}
        </button>
        <button className="btn-ghost" data-anker="import-vorschau.fuss.abbrechen"
          onClick={() => typeof onAbbrechen === "function" && onAbbrechen()}>
          {tt("Abbrechen")}
        </button>
      </footer>
    </section>
  );
}
