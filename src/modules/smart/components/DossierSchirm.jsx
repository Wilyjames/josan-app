// ============================================================
//  SMART · LOT F — LA PAGE DU DOSSIER DE DÉCISION.
//  (Concept version 2, §8.)
//
//  « Le dossier a une page. Depuis le Kompass, depuis la bande, depuis
//  "Verbunden", depuis une réponse de Josan : LA MÊME PAGE. Elle montre
//  l'événement d'origine, ses conséquences module par module, la chaîne
//  proposée ou en cours avec l'état de chaque étape, les participants et ce
//  que chacun attend, la condition de clôture, l'historique, la Herkunft de
//  chaque fait. »
//
//  LA MÊME PAGE, donc UNE SEULE : ce composant ne connaît pas d'où on vient.
//  Il reçoit un dossier déjà rassemblé (`dossierFuer`) et le montre. Aucun
//  appel, aucun calcul, aucun tri qui lui serait propre — l'ordre des
//  conséquences est celui que la fonction a choisi, et il reste le même quelle
//  que soit la porte d'entrée.
//
//  ============================================================
//  CE QUE LA PAGE REFUSE DE FAIRE.
//
//  ① ELLE NE FERME RIEN. « Le dossier se ferme sur un FAIT. Jamais sur un
//     clic » (§8.3). Il n'y a donc aucun bouton « clôturer » ici, et il ne
//     faut pas en ajouter : la condition de clôture est MONTRÉE, et c'est le
//     fait qui la remplit, ailleurs.
//  ② ELLE NE CACHE AUCUNE SECTION MUETTE. Une section non lue se montre avec
//     « nicht gelesen » et son motif ; la cacher ferait croire qu'il n'y a
//     rien à dire, ce qui est une affirmation.
//  ③ SANS `onGehZu`, AUCUN BOUTON. Un clic qui ne mène nulle part apprend à
//     cliquer sans effet.
//
//  Les noms et les nombres voyagent à CÔTÉ des phrases, jamais dedans : c'est
//  ce qui rend le texte traduisible dans les six langues.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { DOSSIER_GRUND, dossierStandLesen } from "../../../lib/smart/dossier.js";
import { dimensionWort } from "../../../lib/smart/dimensionen.js";
// 07.10.2026 : les mots de « Ursprung ». Vu au navigateur sur la tête
// DÉPLOYÉE, cette section montrait « befund », « lücke+wortlaut-268 » et
// « nichtErhaltenGemeldet · materialNichtBereit » comme des faits. Un nom de
// document n'est pas un texte d'écran, et une clé du monde encore moins.
import { nachweisebeneWort, basisWorte, quelleWort, quellenWorte } from "../../../lib/smart/dossierWorte.js";

/** UN MOT DE LA MAISON, avec son nombre à côté quand il y en a un, et la clé
 *  brute MARQUÉE COMME TELLE quand la table ne la connaît pas. La recopier
 *  sans la marquer la ferait passer pour une phrase, ce qui est précisément le
 *  défaut qu'on répare ici. */
function Wort({ w }) {
  if (!w) return null;
  return (
    <span className="ds-wort">
      {tt(w.text)}
      {w.zahl != null && <> <span className="ds-zahl">{w.zahl}</span></>}
      {/* La cote d'un document (« K3 », « §3.2 und §3.5 ») ne se traduit pas,
          pas plus qu'un numéro de page. Elle se pose à côté du nom. */}
      {!!w.abschnitt && <> <span className="ds-name">{w.abschnitt}</span></>}
      {!!w.roh && <> <code className="ds-roh" data-anker="dossier.rohschluessel">{w.roh}</code></>}
    </span>
  );
}

/** Une liste de mots, séparés par le point médian de la maison. */
const Worte = ({ liste }) => (!liste || !liste.length ? null : liste.map((w, i) => (
  <span key={(w.roh || w.text) + i}>{i > 0 ? " · " : ""}<Wort w={w} /></span>
)));

/** Une section repliable. Fermée d'office quand elle n'a rien à montrer : on
 *  ne fait pas déplier une liste vide à quelqu'un qui cherche un fait.
 *
 *  07.10.2026 — MAIS CE QUI EXPLIQUE UN SILENCE NE SE REPLIE PAS. Une section
 *  non lue est fermée d'office, et son motif se trouvait DANS le pli : la
 *  phrase qui dit pourquoi on ne sait rien n'apparaissait qu'après un clic.
 *  Mesuré par le banc de rendu, qui monte vraiment la page. C'est la faute que
 *  la maison connaît sous « la loi du pouce ne voit pas les dépliants ».
 *  `ausserhalb` sort donc du pli ; le reste y demeure. */
function Teil({ titel, anker, leer = false, ausserhalb = null, children }) {
  const [offen, setOffen] = useState(!leer);
  return (
    <section className={`ds-teil${leer ? " ds-leer-teil" : ""}`} data-anker={anker}>
      <button type="button" className="ds-kopf" aria-expanded={offen}
        onClick={() => setOffen((x) => !x)}>
        <span className="ds-titel">{tt(titel)}</span>
      </button>
      {ausserhalb}
      {offen && <div className="ds-inhalt">{children}</div>}
    </section>
  );
}

/** Une section qui n'a pas pu lire sa source. Elle NE DISPARAÎT PAS. */
function Ungelesen({ grund }) {
  return (
    <div className="ds-ungelesen" data-anker="dossier.ungelesen">
      <span className="ds-ungelesen-wort">{tt("nicht gelesen")}</span>
      <span className="ds-grund">{tt(DOSSIER_GRUND[grund] || "Unbekannter Grund.")}</span>
    </div>
  );
}

export default function DossierSchirm({ dossier, onGehZu = null }) {
  // Le dossier n'a pas pu être lu : la page le dit, et distingue le dossier
  // CLOS (la tâche a quitté la file, ce qui est la fin normale) du reste.
  if (!dossier || !dossier.gelesen) {
    const grund = (dossier && dossier.grund) || "quelle_fehlt";
    return (
      <div className="ds" data-anker="dossier.schirm">
        <div className="ds-ungelesen" data-anker="dossier.nicht-lesbar">
          <span className="ds-ungelesen-wort">
            {dossier && dossier.geschlossen ? tt("Dossier geschlossen") : tt("nicht gelesen")}
          </span>
          <span className="ds-grund">
            {dossier && dossier.geschlossen
              ? tt("Der Fakt steht nicht mehr in der Liste: das Dossier hat sich auf einem Fakt geschlossen.")
              : tt(DOSSIER_GRUND[grund] || "Unbekannter Grund.")}
          </span>
        </div>
      </div>
    );
  }

  const { kopf, ursprung, folgen, kette, beteiligte, abschluss, verlauf, aufschub } = dossier;
  const stand = dossierStandLesen(dossier);

  return (
    <div className="ds" data-anker="dossier.schirm">
      {/* ---- LA TÊTE : le fait, sa dimension, son urgence ---- */}
      <header className={`ds-head ds-${kopf.schwere || "info"}`} data-anker="dossier.kopf">
        <span className="ds-ic" aria-hidden="true">{kopf.ic}</span>
        <div className="ds-head-text">
          <div className="ds-satz">{tt(kopf.text)}</div>
          {!!kopf.ursache && <div className="ds-ursache">{tt(kopf.ursache)}</div>}
          <div className="ds-marken">
            {!!kopf.dimension && (
              <span className="ds-dim" title={tt("Dimension")}>
                {tt(dimensionWort(kopf.dimension))}
              </span>
            )}
            {kopf.anzahl != null && <span className="ds-zahl">{kopf.anzahl}</span>}
            {kopf.objekte.map((n) => <span key={n} className="ds-name">{n}</span>)}
            {!!kopf.person && <span className="ds-name">{kopf.person}</span>}
            {!!kopf.baustelle && <span className="ds-name">{kopf.baustelle}</span>}
            {/* Un fait non mesuré reste un dossier, et il le DIT : c'est
                justement celui dont il faut savoir que personne ne l'a lu. */}
            {kopf.nichtGemessen && <span className="ds-stumm">{tt("nicht gemessen")}</span>}
          </div>
        </div>
        <div className="ds-stand" data-anker="dossier.stand">
          <b>{stand.gelesen}</b>/{stand.gesamt} {tt("Abschnitte gelesen")}
        </div>
      </header>

      {/* ---- L'ORIGINE : la Herkunft de chaque fait (§9) ---- */}
      <Teil titel="Ursprung" anker="dossier.ursprung"
        ausserhalb={ursprung.gelesen ? null : <Ungelesen grund={ursprung.grund} />}>
        {ursprung.gelesen ? (
          <dl className="ds-paare">
            {/* « Schicht » disait VACATION à qui lit, et portait une couche de
                preuve. Un nom qui ne dit pas ce que la valeur est ne se
                corrige pas en traduisant la valeur : on change le nom. */}
            <dt>{tt("Nachweisebene")}</dt>
            <dd>{nachweisebeneWort(ursprung.schicht)
              ? <Wort w={nachweisebeneWort(ursprung.schicht)} /> : "—"}</dd>
            <dt>{tt("Grundlage")}</dt>
            <dd>{basisWorte(ursprung.herkunft).length
              ? <Worte liste={basisWorte(ursprung.herkunft)} /> : "—"}</dd>
            <dt>{tt("Gelesene Quellen")}</dt>
            <dd>{quellenWorte(ursprung.quellen).length
              ? <Worte liste={quellenWorte(ursprung.quellen)} /> : "—"}</dd>
            {/* CELLE-CI EST UNE CLÉ DU MONDE, ELLE AUSSI. Je l'avais d'abord
                laissée en clair, en la prenant pour une note écrite par un
                homme (`herkunftForm` autorise cela). `entscheidungen.js` la
                remplit avec `quellenGelesen` : c'est la source que la règle a
                VRAIMENT lue, donc une clé, et « einweisungFehlt » se lisait
                encore à l'écran. C'est le banc de rendu qui l'a dit, pas la
                lecture du code. */}
            <dt>{tt("Gelesen aus")}</dt>
            <dd>{quelleWort(ursprung.gelesen_quelle)
              ? <Wort w={quelleWort(ursprung.gelesen_quelle)} /> : "—"}</dd>
            {/* L'auteur et l'heure n'existent que si l'objet les portait :
                aucune date n'est calculée à partir de rien. */}
            <dt>{tt("Erfasst von")}</dt><dd>{ursprung.autor || tt("nicht angegeben")}</dd>
            <dt>{tt("Erfasst am")}</dt><dd>{ursprung.zeit || tt("nicht angegeben")}</dd>
            {!!ursprung.grundText && (<><dt>{tt("Grund")}</dt><dd>{ursprung.grundText}</dd></>)}
          </dl>
        ) : null}
      </Teil>

      {/* ---- LES CONSÉQUENCES, module par module (§8.1) ---- */}
      <Teil titel="Folgen in anderen Modulen" anker="dossier.folgen"
        leer={folgen.gelesen && !folgen.anzahl}
        ausserhalb={folgen.gelesen ? null : <Ungelesen grund={folgen.grund} />}>
        {!folgen.gelesen ? null : folgen.anzahl ? folgen.gruppen.map((g) => (
            <div key={g.dimension} className="ds-folge-gruppe" data-anker="dossier.folge-gruppe">
              <div className="ds-folge-dim">{tt(dimensionWort(g.dimension))}</div>
              <ul className="ds-liste">
                {g.eintraege.map((x) => (
                  <li key={x.id} className="ds-zeile">
                    <span className="ds-ic" aria-hidden="true">{x.ic}</span>
                    <span className="ds-text">{tt(x.text)}</span>
                    {x.anzahl != null && <span className="ds-zahl">{x.anzahl}</span>}
                    {!!x.objekte.length && <span className="ds-name">{x.objekte.join(" · ")}</span>}
                    {!!(onGehZu && x.ziel && x.ziel.view) && (
                      <button type="button" className="ds-geh" data-anker="dossier.gehzu"
                        onClick={() => onGehZu(x.ziel)}>{tt("Öffnen")}</button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )) : <div className="ds-leer">{tt("Keine Folgen in anderen Modulen.")}</div>}
      </Teil>

      {/* ---- LA CHAÎNE, étape par étape ---- */}
      <Teil titel="Kette" anker="dossier.kette" leer={!kette.gelesen}
        ausserhalb={kette.gelesen ? null : <Ungelesen grund={kette.grund} />}>
        {!kette.gelesen ? null : (
          <>
            <div className="ds-kette-kopf">
              {!!kette.code && <span className="ds-name">{kette.code}</span>}
              {!!kette.stand && <span className="ds-kette-stand">{tt(kette.stand)}</span>}
              {!!kette.zaehler && (
                <span className="ds-zahl">{kette.zaehler.erledigt}/{kette.zaehler.gesamt}</span>
              )}
            </div>
            <ul className="ds-liste">
              {kette.schritte.map((s) => (
                <li key={s.code} className="ds-zeile" data-anker="dossier.kette-schritt">
                  <span className="ds-text">{tt(s.code)}</span>
                  <span className={`ds-schritt ds-schritt-${s.stand}`}>{tt(s.stand)}</span>
                  {!!s.zugewiesen && <span className="ds-name">{tt(s.zugewiesen)}</span>}
                  {/* `null` n'est pas `false` : une condition non observée se
                      distingue d'une condition non remplie. */}
                  {s.erfuellt === true && <span className="ds-ok">{tt("erfüllt")}</span>}
                  {s.erfuellt === false && <span className="ds-offen">{tt("offen")}</span>}
                  {s.erfuellt === null && !!s.bedingungCode
                    && <span className="ds-stumm">{tt("nicht beobachtet")}</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </Teil>

      {/* ---- LES PARTICIPANTS (§8.2 : chacun voit la part qui est à lui) ---- */}
      <Teil titel="Beteiligte" anker="dossier.beteiligte"
        ausserhalb={beteiligte.gelesen ? null : <Ungelesen grund={beteiligte.grund} />}>
        {beteiligte.gelesen ? (
          <ul className="ds-liste">
            {beteiligte.profile.map((p) => (
              <li key={p.code} className="ds-zeile">
                <span className="ds-text">{tt(p.label)}</span>
                {!p.bekannt && <span className="ds-stumm">{tt("unbekanntes Profil")}</span>}
              </li>
            ))}
          </ul>
        ) : null}
      </Teil>

      {/* ---- LA CLÔTURE : une condition, pas un bouton (§8.3) ---- */}
      <Teil titel="Abschluss" anker="dossier.abschluss"
        ausserhalb={abschluss.gelesen ? null : <Ungelesen grund={abschluss.grund} />}>
        {abschluss.gelesen ? (
          <>
            <div className="ds-abschluss">
              {abschluss.bedingungBekannt ? tt(abschluss.bedingung)
                : tt("Für diese Regel ist keine Abschlussbedingung hinterlegt.")}
            </div>
            <div className="ds-hinweis">
              {tt("Ein Dossier schließt sich auf einem Fakt, nie auf einen Klick.")}
            </div>
          </>
        ) : null}
      </Teil>

      {/* ---- LE REPORT OU LE REFUS EN COURS ---- */}
      <Teil titel="Aufschub" anker="dossier.aufschub"
        leer={aufschub.gelesen && !aufschub.vertagt && !(aufschub.ablehnungen || []).length}
        ausserhalb={aufschub.gelesen ? null : <Ungelesen grund={aufschub.grund} />}>
        {!aufschub.gelesen ? null : (
          <>
            {aufschub.vertagt && (
              <div className="ds-zeile" data-anker="dossier.vertagt">
                <span className="ds-text">{tt("Vertagt bis")}</span>
                <span className="ds-name">{aufschub.vertagt.bis}</span>
                {!!aufschub.vertagt.grund && <span className="ds-grund">{aufschub.vertagt.grund}</span>}
              </div>
            )}
            {/* Une Vertagung ÉCHUE reste visible : « une situation revient à la
                date convenue, et elle revient AVEC son histoire ». */}
            {!aufschub.vertagt && aufschub.vertagungFaellig && (
              <div className="ds-zeile" data-anker="dossier.vertagung-faellig">
                <span className="ds-text">{tt("Vertagung abgelaufen")}</span>
              </div>
            )}
            {(aufschub.ablehnungen || []).map((a, i) => (
              <div key={a.zeit || i} className="ds-zeile" data-anker="dossier.abgelehnt">
                <span className="ds-text">{tt("Abgelehnt")}</span>
                {!!a.grund && <span className="ds-grund">{a.grund}</span>}
              </div>
            ))}
            {!aufschub.vertagt && !aufschub.vertagungFaellig && !(aufschub.ablehnungen || []).length
              && <div className="ds-leer">{tt("Kein Aufschub, keine Ablehnung.")}</div>}
          </>
        )}
      </Teil>

      {/* ---- L'HISTORIQUE, du premier geste au dernier ---- */}
      <Teil titel="Verlauf" anker="dossier.verlauf"
        leer={verlauf.gelesen && !verlauf.eintraege.length}
        ausserhalb={verlauf.gelesen ? null : <Ungelesen grund={verlauf.grund} />}>
        {!verlauf.gelesen ? null : verlauf.eintraege.length ? (
            <ol className="ds-liste ds-verlauf">
              {verlauf.eintraege.map((v) => (
                <li key={v.id} className="ds-zeile">
                  <span className="ds-zeit">{v.ts}</span>
                  <span className="ds-text">{tt(v.aktion)}</span>
                  {!!v.akteur && <span className="ds-name">{v.akteur}</span>}
                  {!!v.grund && <span className="ds-grund">{v.grund}</span>}
                </li>
              ))}
            </ol>
          ) : <div className="ds-leer">{tt("Noch kein Eintrag zu diesem Dossier.")}</div>}
      </Teil>
    </div>
  );
}
