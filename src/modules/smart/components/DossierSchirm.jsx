/* eslint-disable react-refresh/only-export-components -- 17.11.2026 : des constantes et fonctions pures sont exportées avec leur écran (pour les bancs et les écrans voisins) ; le rechargement complet de ce fichier en développement est accepté */ // ============================================================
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
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useState } from "react";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { tt } from "../../../i18n.js";
import { DOSSIER_GRUND, dossierStandLesen } from "../../../lib/smart/dossier.js";
import { dimensionWort } from "../../../lib/smart/dimensionen.js";
// 07.10.2026, vu au navigateur : l'origine montrait des clés de machine. Les mots
// de la maison pour les sources, la couche et la provenance vivent dans un
// seul fichier, que la Herkunft peut relire aussi.
import { quelleWort, schichtWort, herkunftTeile } from "../../../lib/smart/quellenWorte.js";
// Wortlaut 454 : le dossier qui DURE. Son état, ses décisions et ses gestes
// viennent du registre (`lib/smart/dossierBestand.js`) ; la page ne décide
// d'aucun geste qu'elle offre, elle montre ceux que la règle rend.
import { DOSSIER_STAND, DOSSIER_STAND_WORT, dossierGesten,
  dossierAufschubBis, dossierMorgen } from "../../../lib/smart/dossierBestand.js";
import { berlinZeit, berlinDatum } from "../../../lib/dates.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import VerbundenKnopf from "./VerbundenKnopf.jsx"; import { dossierSichtbar as dossierSichtbarA2 } from "../../../lib/smart/dossierBestand.js"; import { readFromKarte as readFromKarteA2 } from "../../../data/backendFlag.js";   /* AUDIT2-1113 A2-outils-08 : posé sur une ligne existante */   // PLAN SMART 12.11 · CH5

/** Une section repliable. Fermée d'office quand elle n'a rien à montrer : on
 *  ne fait pas déplier une liste vide à quelqu'un qui cherche un fait.
 *
 *  07.10.2026 — MAIS CE QUI EXPLIQUE UN SILENCE NE SE REPLIE PAS. Une section
 *  non lue est fermée d'office, et son motif se trouvait DANS le pli : la
 *  phrase qui dit pourquoi on ne sait rien n'apparaissait qu'après un clic.
 *  Mesuré par le banc de rendu, qui monte vraiment la page. C'est la faute que
 *  la maison connaît sous « la loi du pouce ne voit pas les dépliants ».
 *  `ausserhalb` sort donc du pli ; le reste y demeure. */
function TeilInhalt({ titel, anker, leer = false, ausserhalb = null, children }) {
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

/**  BUGS-947/S188-2 — LE PLI RESTAIT CELUI DE LA PREMIÈRE FOIS.
 *
 *  `useState(!leer)` ne lit `leer` qu'au premier rendu de la section. Une
 *  section vide qui se remplit — la source arrive, ou la page passe à un autre
 *  dossier — restait donc FERMÉE, et une section pleine qui se vide restait
 *  ouverte sur du vide : l'état d'ouverture ne disait plus ce qu'il annonce
 *  (« fermée d'office quand elle n'a rien à montrer »).
 *
 *  La réponse n'est pas un `useEffect` qui repose l'état — le lint de la maison
 *  le refuse, et il a raison : c'est un rendu de plus pour rien. C'est une
 *  IDENTITÉ. Ce qui décide du pli, c'est `leer` ; il devient donc la clé de la
 *  section, et React la remonte quand il change, avec son pli d'origine. Entre
 *  deux changements, le clic de la personne reste maître. */
function Teil(p) {
  return <TeilInhalt key={p.leer ? "leer" : "voll"} {...p} />;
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

// ============================================================
//  WORTLAUT 454 — L'ÉTAT DU DOSSIER, EN TÊTE.
//  Ce qu'on cherche en ouvrant un dossier : est-il ouvert, attend-il
//  quelqu'un, qui l'a fermé et avec quels mots. Une ligne, un mot d'état,
//  les dates en heure de Berlin, et rien de calculé ici.
// ============================================================
const ENTSCHEIDUNG_ART_WORT = {
  entscheidung: "Entscheidung", aufschub: "Aufschub", loesung: "Lösung bestätigt",
  wieder: "Wieder geöffnet", relais: "Weitergegeben an",
};

function Zustand({ akte, ausAkte }) {
  const a = akte;
  return (
    <div className={`ds-zustand ds-zustand-${a.stand}`} data-anker="dossier.zustand">
      <div className="ds-zustand-zeile">
        <span className={`ds-stand-chip ds-stand-${a.stand}`}>{tt(DOSSIER_STAND_WORT[a.stand] || a.stand)}</span>
        <span className="ds-name">{tt("Dossier")} <span className="ds-zahl">{a.nr || 1}</span></span>
        {!!a.angelegtAm && <span className="ds-zeit">{tt("angelegt am")} {berlinZeit(a.angelegtAm)}</span>}
      </div>
      {a.stand !== DOSSIER_STAND.ERLEDIGT && a.loesung && (
        <div className="ds-zustand-satz ds-zustand-loesung" data-anker="dossier.loesung">
          <b>{tt("Lösung festgestellt")}</b>
          {!!a.loesung.festgestelltAm && <span className="ds-zeit">{berlinZeit(a.loesung.festgestelltAm)}</span>}
          <span className="ds-grund">{tt("Der Fakt steht nicht mehr in der Liste, und seine Quelle hat geantwortet. Bestätige die Lösung, oder entscheide anders.")}</span>
        </div>
      )}
      {a.stand === DOSSIER_STAND.AUFGESCHOBEN && a.aufschub && (
        <div className="ds-zustand-satz" data-anker="dossier.vertagt">
          <b>{tt("Aufgeschoben bis")}</b> <span className="ds-zeit">{berlinDatum(a.aufschub.bis)}</span>
          {!!a.aufschub.grund && <span className="ds-grund">{a.aufschub.grund}</span>}
          {!!a.aufschub.wer && <span className="ds-name">{a.aufschub.wer}</span>}
        </div>
      )}
      {a.stand === DOSSIER_STAND.ERLEDIGT && a.abschluss && (
        <div className="ds-zustand-satz ds-zustand-erledigt" data-anker="dossier.erledigt-vermerk">
          <b>{tt(a.abschluss.art === "loesung" ? "Erledigt: Lösung bestätigt" : "Erledigt durch Entscheidung")}</b>
          {!!a.abschluss.am && <span className="ds-zeit">{berlinZeit(a.abschluss.am)}</span>}
          {!!a.abschluss.wer && <span className="ds-name">{a.abschluss.wer}</span>}
          {!!a.abschluss.text && <span className="ds-wortlaut">{a.abschluss.text}</span>}
        </div>
      )}
      {ausAkte && (
        <div className="ds-zustand-hinweis" data-anker="dossier.aus-akte">
          {tt("Der Fakt steht nicht mehr in der Liste. Gezeigt wird der zuletzt gelesene Stand.")}
        </div>
      )}
    </div>
  );
}

//  BUGS-947/S187-7, S188-3 — « demain » et « six heures du matin » se
//  fabriquaient ici avec l'horloge DE L'APPAREIL : sur un poste hors
//  d'Allemagne, la borne du report changeait de jour de Berlin, et le dossier
//  revenait la veille ou le lendemain. Les deux sont une règle du dossier, pas
//  un détail d'écran : elles vivent dans `dossierBestand.js`, qui nomme son
//  fuseau, et l'écran les appelle.
const morgenTag = (jetzt) => dossierMorgen(jetzt);
const tagAlsIso = (tag) => dossierAufschubBis(tag);

const GESTE_WORT = {
  entscheiden: "Entscheiden", aufschieben: "Aufschieben", loesung: "Lösung bestätigen",
  wieder: "Wieder öffnen", weitergeben: "Weitergeben", kette: "Kette öffnen",
};
const GESTE_JA = {
  entscheiden: "Ja, Entscheidung festhalten", aufschieben: "Ja, aufschieben",
  loesung: "Ja, Lösung bestätigen", wieder: "Ja, wieder öffnen",
  weitergeben: "Ja, weitergeben", kette: "Ja, zur Kette",
};
const GESTE_FRAGE = {
  entscheiden: "Was wurde entschieden? Der Wortlaut steht danach im Dossier, mit deinem Namen und der Uhrzeit.",
  aufschieben: "Bis wann, und warum? Das Dossier kommt an diesem Tag mit seiner Geschichte zurück.",
  loesung: "Die Liste sagt, der Fakt ist gelöst. Bestätigst du es? Das Dossier wird damit erledigt.",
  wieder: "Warum wird das Dossier wieder geöffnet? Was entschieden wurde, bleibt im Verlauf stehen.",
  weitergeben: "An wen geht das Dossier? Die Stelle bekommt eine Meldung und sieht das Dossier in ihrer Lage.",
  kette: "Die Kette wird an ihrem Ort geöffnet. Der Schritt steht danach im Verlauf des Dossiers.",
};

/** LES GESTES, CHACUN AVEC SON OUI (clause 384, réponse 3). Un clic ouvre la
 *  question ; seul « Ja » écrit, et la page dit ensuite ce qui a été écrit. */
function Gesten({ akte, onGeste, traeger, mitKette, jetzt }) {
  const [offen, setOffen] = useState(null);
  const [text, setText] = useState("");
  const [erledigen, setErledigen] = useState(true);
  const [bis, setBis] = useState(() => morgenTag(jetzt));
  const [an, setAn] = useState("");
  const [busy, setBusy] = useState(false);
  const [quittung, setQuittung] = useState(null);
  const gesten = [...dossierGesten(akte), ...(mitKette && akte.stand !== DOSSIER_STAND.ERLEDIGT ? ["kette"] : [])];
  const oeffnen = (g) => {
    setOffen(g); setText(""); setErledigen(true); setBis(morgenTag(jetzt));
    setAn((traeger && traeger[0] && traeger[0].code) || ""); setQuittung(null);
  };
  const fehlt = offen === "entscheiden" ? !text.trim()
    : offen === "aufschieben" ? !(text.trim() && bis)
      : offen === "wieder" ? !text.trim()
        : offen === "weitergeben" ? !an : false;
  const ja = async () => {
    if (busy || fehlt) return;
    setBusy(true);
    try {
      const traegerLabel = ((traeger || []).find((t) => t.code === an) || {}).label || an;
      const args = offen === "entscheiden" ? { text: text.trim(), erledigen }
        : offen === "aufschieben" ? { bis: tagAlsIso(bis), grund: text.trim() }
          : offen === "wieder" ? { grund: text.trim() }
            : offen === "weitergeben" ? { an, anLabel: traegerLabel, notiz: text.trim() || null }
              : offen === "loesung" ? { text: text.trim() || null } : {};
      const r = await onGeste(offen, { ...args, version: akte.version });
      if (r && r.refus) setQuittung({ ok: false, text: r.refus.text });
      else { setQuittung({ ok: true, text: "Gespeichert und im Verlauf eingetragen." }); setOffen(null); }
    } catch (e) {
      setQuittung({ ok: false, text: klartextBreit((e && e.message) || "Nicht gespeichert.") });
    } finally { setBusy(false); }
  };
  if (!gesten.length) return null;
  return (
    <div className="ds-gesten" data-anker="dossier.gesten">
      <div className="ds-gesten-reihe">
        {gesten.map((g, i) => (
          <button key={g} type="button" data-anker="dossier.geste" data-geste={g}
            className={`ds-geste${offen === g ? " ds-geste-an" : ""}${i === 0 ? " ds-geste-erst" : ""}`}
            aria-expanded={offen === g} onClick={() => (offen === g ? setOffen(null) : oeffnen(g))}>
            {tt(GESTE_WORT[g])}
          </button>
        ))}
      </div>
      {offen && (
        <div className="ds-bestaetigung" data-anker="dossier.bestaetigung" role="group" aria-label={tt(GESTE_WORT[offen])}>
          <p className="ds-frage">{tt(GESTE_FRAGE[offen])}</p>
          {offen === "aufschieben" && (
            <label className="ds-feld"><span>{tt("Bis")}</span>
              <DatumFeld value={bis} min={morgenTag(jetzt)} onChange={(e) => setBis(e.target.value)} /></label>
          )}
          {offen === "weitergeben" && (
            (traeger || []).length
              ? <label className="ds-feld"><span>{tt("An")}</span>
                <JosanWahl value={an} onChange={(e) => setAn(e.target.value)}>
                  {traeger.map((t) => <option key={t.code} value={t.code}>{tt(t.label)}</option>)}
                </JosanWahl></label>
              : <p className="ds-grund">{tt("Für diesen Fakt ist keine andere Stelle zuständig.")}</p>
          )}
          {offen !== "kette" && (
            <label className="ds-feld"><span>{tt(offen === "entscheiden" ? "Wortlaut der Entscheidung"
              : offen === "aufschieben" || offen === "wieder" ? "Grund" : "Bemerkung (freiwillig)")}</span>
              <textarea rows={offen === "entscheiden" ? 3 : 2} value={text} onChange={(e) => setText(e.target.value)} /></label>
          )}
          {offen === "entscheiden" && (
            <label className="ds-haken"><input type="checkbox" checked={erledigen} onChange={(e) => setErledigen(e.target.checked)} />
              <span>{tt("Damit ist das Dossier erledigt")}</span></label>
          )}
          <div className="ds-bestaetigung-knoepfe">
            <button type="button" className="ds-ja" data-anker="dossier.ja" disabled={busy || fehlt} onClick={ja}
              title={busy ? tt("Wird geladen …") : fehlt ? tt("Nicht verfügbar") : ""}>
              {busy ? tt("Wird gespeichert") : tt(GESTE_JA[offen])}</button>
            <button type="button" className="ds-nein" data-anker="dossier.abbrechen" disabled={busy}
              onClick={() => setOffen(null)}>{tt("Abbrechen")}</button>
          </div>
        </div>
      )}
      {quittung && (
        <div className={`ds-quittung${quittung.ok ? " ds-quittung-ok" : " ds-quittung-nein"}`} data-anker="dossier.quittung" role="status">
          {tt(quittung.text)}
        </div>
      )}
    </div>
  );
}

/** Les décisions du dossier, de la première à la dernière : qui, quand, quoi. */
function Entscheidungen({ akte }) {
  const liste = (akte && akte.entscheidungen) || [];
  return (
    <Teil titel="Entscheidungen" anker="dossier.entscheidungen" leer={!liste.length}>
      {liste.length ? (
        <ol className="ds-liste ds-verlauf">
          {liste.map((e) => (
            <li key={e.id} className="ds-zeile" data-anker="dossier.entscheidung">
              <span className="ds-zeit">{e.am ? berlinZeit(e.am) : "—"}</span>
              <span className="ds-text">{tt(ENTSCHEIDUNG_ART_WORT[e.art] || "Entscheidung")}
                {e.art === "relais" && e.an ? <> <span className="ds-name">{tt(e.anLabel || e.an)}</span></> : null}
                {e.art === "aufschub" && e.bis ? <> <span className="ds-zeit">{berlinDatum(e.bis)}</span></> : null}
              </span>
              {!!e.wer && <span className="ds-name">{e.wer}</span>}
              {!!e.text && <span className="ds-wortlaut">{e.text}</span>}
            </li>
          ))}
        </ol>
      ) : <div className="ds-leer">{tt("Noch keine Entscheidung in diesem Dossier.")}</div>}
    </Teil>
  );
}

export default function DossierSchirm({
  dossier, onGehZu = null, akte = null, onGeste = null, traeger = null,
  onListe = null, mitKette = false, jetzt = undefined,
  // PLAN SMART 12.11 · CH5 — le monde de la file et le profil, pour le volet
  // « Verbunden » du dossier (AUS smart.verbunden_alle). Sans monde, pas de
  // bouton : un volet tout « nicht gelesen » n'apprend rien.
  verbundenWelt = null, profil = "",
}) {
  // Le dossier n'a pas pu être lu : la page le dit, et distingue le dossier
  // CLOS (la tâche a quitté la file, ce qui est la fin normale) du reste.
  // Wortlaut 454 : elle ne s'arrête plus là, elle renvoie à la liste.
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
        {typeof onListe === "function" && (
          <button type="button" className="ds-geh ds-zur-liste" data-anker="dossier.zur-liste"
            onClick={() => onListe()}>{tt("Alle Dossiers")}</button>
        )}
      </div>
    );
  }

  if (dossierLinkGesperrt(akte, profil)) return <DossierGesperrt onListe={onListe} />;   const { kopf, ursprung, folgen, kette, beteiligte, abschluss, verlauf, aufschub } = dossier;   // AUDIT2-1113 A2-outils-08
  const stand = dossierStandLesen(dossier);

  return (
    <div className="ds" data-anker="dossier.schirm">
      {akte && <Zustand akte={akte} ausAkte={!!dossier.ausAkte} />}
      {akte && typeof onGeste === "function" && (
        //  BUGS-947/S187-8 — SANS `key`, REACT GARDE L'ÉTAT D'UN AUTRE
        //  DOSSIER. `Gesten` porte dans son état la question ouverte, le texte
        //  tapé, la date du report et la quittance. Rendu sans identité, il
        //  n'était pas remonté quand la page passait au dossier B : la
        //  question ouverte sur A restait là, avec son texte, et le « Ja »
        //  l'écrivait SUR B. L'identité du dossier devient la clé.
        <Gesten key={akte.id || (dossier.kopf && dossier.kopf.id) || "akte"}
          akte={akte} onGeste={onGeste} traeger={traeger} mitKette={!!mitKette} jetzt={jetzt} />
      )}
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
          <span><b>{stand.gelesen}</b>/{stand.gesamt} {tt("Abschnitte gelesen")}</span>
          {/* Clause 427 : la même lecture, en jauge. Elle ne dit rien de plus
              que le chiffre ; elle le dit d'un coup d'œil. */}
          {stand.gesamt > 0 && (
            <span className="ds-stand-balken" aria-hidden="true">
              <i style={{ width: `${Math.round((100 * stand.gelesen) / stand.gesamt)}%` }} />
            </span>
          )}
        </div>
      </header>

      {/* ---- L'ORIGINE : la Herkunft de chaque fait (§9) ---- */}
      <Teil titel="Ursprung" anker="dossier.ursprung"
        ausserhalb={ursprung.gelesen ? null : <Ungelesen grund={ursprung.grund} />}>
        {ursprung.gelesen ? (
          <dl className="ds-paare">
            <dt>{tt("Ebene")}</dt><dd>{ursprung.schicht ? tt(schichtWort(ursprung.schicht)) : "—"}</dd>
            <dt>{tt("Herkunft")}</dt>
            <dd>{ursprung.herkunft
              ? herkunftTeile(ursprung.herkunft).map((h, i) => (
                <span key={i} className="ds-herkunft-teil">{i ? " · " : ""}{tt(h.wort)}{h.zahl ? <> <span className="ds-zahl">{h.zahl}</span></> : null}{h.zusatz ? ` ${h.zusatz}` : ""}</span>
              ))
              : "—"}</dd>
            <dt>{tt("Quellen")}</dt><dd>{ursprung.quellen.length ? ursprung.quellen.map((q) => tt(quelleWort(q))).join(" · ") : "—"}</dd>
            <dt>{tt("Gelesen aus")}</dt><dd>{ursprung.gelesen_quelle ? tt(quelleWort(ursprung.gelesen_quelle)) : "—"}</dd>
            {/* L'auteur et l'heure n'existent que si l'objet les portait :
                aucune date n'est calculée à partir de rien. */}
            <dt>{tt("Erfasst von")}</dt><dd>{ursprung.autor || tt("nicht angegeben")}</dd>
            {/*  BUGS-947/S188-1 : l heure de la maison (Europe/Berlin), comme
                 partout ailleurs sur cette page — et non l horodatage brut. */}
            <dt>{tt("Erfasst am")}</dt><dd>{ursprung.zeit ? berlinZeit(ursprung.zeit) : tt("nicht angegeben")}</dd>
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
      <Teil titel="Kette" anker="dossier.kette" leer={!kette.gelesen || (!kette.code && !kette.schritte.length)}
        ausserhalb={kette.gelesen ? null : <Ungelesen grund={kette.grund} />}>
        {!kette.gelesen ? null : !kette.code && !kette.schritte.length
          ? <div className="ds-leer">{tt("Zu diesem Fakt läuft keine Kette.")}</div> : (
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
              {akte
                ? tt("Ein Dossier wird erledigt durch eine Entscheidung mit ihrem Wortlaut oder durch eine bestätigte Lösung, nie durch das bloße Verschwinden des Fakts.")
                : tt("Ein Dossier schließt sich auf einem Fakt, nie auf einen Klick.")}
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
                {/*  S188-1 : le jour de Berlin, pas la chaine ISO. */}
                <span className="ds-name">{berlinDatum(aufschub.vertagt.bis)}</span>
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

      {/* ---- Wortlaut 454 : CE QUI A ÉTÉ DÉCIDÉ, par qui, quand ---- */}
      {akte && <Entscheidungen akte={akte} />}

      {/* ---- L'HISTORIQUE, du premier geste au dernier ---- */}
      <Teil titel="Verlauf" anker="dossier.verlauf"
        leer={verlauf.gelesen && !verlauf.eintraege.length}
        ausserhalb={verlauf.gelesen ? null : <Ungelesen grund={verlauf.grund} />}>
        {!verlauf.gelesen ? null : verlauf.eintraege.length ? (
            <ol className="ds-liste ds-verlauf">
              {verlauf.eintraege.map((v) => (
                <li key={v.id} className="ds-zeile">
                  {/*  S188-1 : idem pour chaque ligne du Verlauf. */}
                  <span className="ds-zeit">{v.ts ? berlinZeit(v.ts) : "—"}</span>
                  <span className="ds-text">{tt(v.aktion)}</span>
                  {!!v.akteur && <span className="ds-name">{v.akteur}</span>}
                  {!!v.grund && <span className="ds-grund">{v.grund}</span>}
                </li>
              ))}
            </ol>
          ) : <div className="ds-leer">{tt("Noch kein Eintrag zu diesem Dossier.")}</div>}
      </Teil>
      {verbundenWelt && !!dossier.id && (
        <VerbundenKnopf objekt={{ art: "dossier", id: dossier.id }} welt={verbundenWelt} profil={profil} onGehZu={onGehZu} />
      )}
    </div>
  );
}

// AUDIT2-1113 A2-outils-08 — posé en FIN de fichier (les lignes du haut sont citées par numéro).
/** AUDIT2-1113 A2-outils-08 — interrupteur `read_from["smart:dossier_link_sicht"]` (AUS par défaut,
 *  docs/schalter/smart-dossier-link-sicht.md). EIN : un dossier GARDÉ ouvert par lien ne se montre
 *  qu'au profil que `dossierSichtbar` admet — la liste le filtrait déjà, le lien non. */
export const DOSSIER_LINK_SCHALTER = "smart:dossier_link_sicht";
export function dossierLinkGesperrt(akte, profil, karte = null) {
  let an;
  try { const k = karte || readFromKarteA2(); an = !!k && k[DOSSIER_LINK_SCHALTER] === "ein"; } catch { an = false; }
  if (!an || !akte) return false;
  return !dossierSichtbarA2(akte, profil);
}
function DossierGesperrt({ onListe }) {
  return (
    <div className="ds" data-anker="dossier.schirm">
      <div className="ds-ungelesen" data-anker="dossier.nicht-freigegeben">
        <span className="ds-ungelesen-wort">{tt("nicht freigegeben")}</span>
        <span className="ds-grund">{tt("Dieses Dossier ist für dein Profil nicht freigegeben.")}</span>
      </div>
      {typeof onListe === "function" && (
        <button type="button" className="ds-geh ds-zur-liste" data-anker="dossier.zur-liste"
          onClick={() => onListe()}>{tt("Alle Dossiers")}</button>
      )}
    </div>
  );
}
