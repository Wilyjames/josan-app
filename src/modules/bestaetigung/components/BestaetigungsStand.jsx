// ============================================================
//  BestaetigungsStand — LE STAND DE TOUTE LA SEMAINE, UN HOMME PAR LIGNE.
//
//  L'ORDRE. Proprietaire, 23.10.2026 à 04 h 43 (CONSIGNES-SIM5 §0 bis, 38267cb2f,
//  point (2)) : « panel des Mitarbeiter : Schichten bestätigt / pas encore ».
//
//  CE PANNEAU NE CALCULE RIEN, ET C'EST SA SEULE RAISON D'ÊTRE AINSI.
//  Le compte des confirmations a UN SEUL JUGE depuis le 22.10 :
//  `standProPerson` (logic.js:423), qui part de `zaehlende` — donc la règle
//  « cette Schicht compte-t-elle ? » n'est écrite qu'une fois. Elle l'a été
//  trois fois avant (la coque du salarié, ce board, la Personalakte), et ces
//  trois copies sont exactement le défaut n°97 que le juge a supprimé. En
//  écrire une quatrième ici pour aller vite, c'est racheter le défaut qu'on
//  vient de payer. Ce fichier LIT, et il n'importe que le juge.
//
//  CE QU'IL AJOUTE, ET QUI N'EXISTAIT PAS. Le juge rend un enregistrement
//  pour CHAQUE homme de la semaine ; l'écran coupait cet ensemble en deux.
//  `UnbestaetigtBoard` rend une ligne complète — nom, `n/m`, états — pour les
//  seuls qui n'ont pas fini, et ceux qui sont à `n===m` n'y figurent qu'en
//  bas, comme une suite de NOMS (UnbestaetigtBoard:752), sans leur compte.
//  « Combien a-t-il confirmé, celui qui a tout confirmé ? » n'avait pas de
//  réponse à l'écran. Elle en a une ici, pour tout le monde et au même
//  endroit.
//
//  `m` EST LE DÛ, PAS L'AFFICHÉ. Une Schicht stornierte reste visible dans la
//  semaine et n'entre ni au numérateur ni au dénominateur : personne n'a
//  jamais eu à la confirmer. C'est le juge qui le garantit, pas ce fichier.
//
//  « unbestätigt » N'EST PAS « offen ». Le module tient cinq états, et un
//  refus motivé EST une réponse — il n'est simplement pas une confirmation.
//  Le filtre porte donc le nom exact de ce qu'il montre, et chaque état garde
//  son mot et sa couleur (`STAND_WORT`, `farbeFuer`), ceux de la maison.
//
//  AUCUNE ÉCRITURE. Ce panneau ne décide rien : il n'ouvre donc aucune porte
//  et n'a aucune garde à poser. Un écran qui ne peut pas écrire est un écran
//  qu'on n'a pas à surveiller.
// ============================================================
import { useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { standProPerson, STAND_WORT, farbeFuer } from "../logic.js"; import { gruppenSchluessel } from "../rueckMaId.js"; import { useAbwesenheitsPruefer } from "../../abwesenheit/useAbwesenheitsPruefer.js";

/** L'ordre des états dans une ligne : ce qui bloque d'abord, ce qui est fait
 *  ensuite. Un homme se lit par ce qui lui reste, pas par ce qu'il a déjà
 *  donné. */
const REIHE = ["offen", "geaendert", "pendeln", "abgelehnt", "bestaetigt", "abwesend"];

const FILTER = [
  ["alle", "Alle"],
  ["offen", "Noch nicht vollständig"],
  ["fertig", "Vollständig bestätigt"],
];

/** A1 (23.12) : avec `antraege`, une absence accordée se lit « abwesend » et sort du compte ; sans, le stand d'hier. */
export default function BestaetigungsStand({ antraege = null, ...p }) { return antraege ? <MitAbwesenheit antraege={antraege} {...p} /> : <Stand {...p} />; }
function MitAbwesenheit({ antraege, ...p }) { return <Stand {...p} abwesend={useAbwesenheitsPruefer(antraege, { monday: p.week && p.week.monday })} />; }
function Stand({ week, statusMap = null, anfangsFilter = "alle", abwesend = null,
  anker = "best-stand" }) {
  const [filter, setFilter] = useState(anfangsFilter);
  const personen = useMemo(
    () => standProPerson(week, statusMap || new Map(), abwesend, gruppenSchluessel), [week, statusMap, abwesend]);

  // Le tri est une lecture, pas une règle : ceux à qui il reste quelque chose
  // d'abord, puis l'alphabet. Deux hommes dans le même état se suivent donc
  // toujours dans le même ordre, d'un rendu à l'autre.
  const sortiert = useMemo(() => [...personen].sort((a, b) =>
    (a.n === a.m) - (b.n === b.m) || a.name.localeCompare(b.name)), [personen]);

  const sichtbar = sortiert.filter((p) =>
    filter === "alle" || (filter === "fertig" ? p.m > 0 && p.n === p.m : p.n !== p.m));
  const mitSchicht = personen.filter((p) => p.m > 0), fertige = mitSchicht.filter((p) => p.n === p.m).length;

  /** Les états d'un homme, comptés et ordonnés — sans les zéros, qui ne
   *  disent rien et prennent la place de ce qui compte. */
  const zustaende = (p) => {
    const z = new Map();
    for (const st of p.stati) z.set(st, (z.get(st) || 0) + 1);
    return REIHE.filter((st) => z.get(st)).map((st) => [st, z.get(st)]);
  };

  return (
    <section className="sec rf-komm rf-komm-best" data-anker={anker}>
      <div className="sec-h">
        <span className="sec-n">{secIkone("✓")}</span>
        <span className="sec-t">{tt("Stand der ganzen Woche")}</span>
        {/* Le compte des hommes, pas leurs noms : la ligne de titre dit
            l'ampleur, les lignes disent qui. */}
        {personen.length > 0 && <span className="ub-chip blau">
          {fertige}/{mitSchicht.length}</span>}
        <span className="sec-act">
          {FILTER.map(([id, lbl]) => (
            <button key={id} type="button"
              className={filter === id ? "btn-dark" : "linkbtn"}
              data-anker={`${anker}.filter.${id}`}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}>{tt(lbl)}</button>
          ))}
        </span>
      </div>

      <div className="sec-b">
        {/* TROIS VIDES, TROIS PHRASES. Une liste vide se lit « tout va bien »
            quelle qu'en soit la raison — et les trois raisons ne se valent
            pas : rien à confirmer, tout est confirmé, ou personne n'a fini. */}
        {personen.length === 0
          ? <div className="hint">{tt("Keine Schichten in dieser Woche")}</div>
          : sichtbar.length === 0
            ? <div className="hint">{filter === "offen"
                ? tt("Alle haben bestätigt")
                : tt("Noch hat niemand vollständig bestätigt")}</div>
            : <div className="feed-scroll">
                {sichtbar.map((p) => (
                  <div key={p.schluessel} className="ub-row">
                    <div className="ub-main">
                      <div className="ub-name">
                        <b>{p.name}</b>
                        <span className="ub-chip blau" title={tt("Schichten bestätigt")}>
                          {p.m ? `${p.n}/${p.m}` : "—"}</span>
                        {zustaende(p).map(([st, n]) => (
                          <span key={st} className={"bst-pill " + farbeFuer(st)}>
                            {n} {tt(STAND_WORT[st])}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>}
      </div>
    </section>
  );
}
