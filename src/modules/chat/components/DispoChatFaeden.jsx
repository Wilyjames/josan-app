// ============================================================
//  04.09.2026 — ronde ABC · L'ÉCRAN DISPO DU FIL DE CHANTIER (liste A ①, S61).
//
//  CE QUI ÉTAIT MESURÉ : le chat par Baustelle existait d'un seul côté. Le
//  Mitarbeiter ouvrait le fil de son chantier (MaChatSchichten.jsx) et
//  personne, au bureau, ne pouvait lui répondre : einsatzleiter, material et
//  teamleiter n'avaient aucun écran pour écrire sur ce fil. Une question posée
//  depuis le chantier — « la Zufahrt est fermée, on fait quoi ? » — attendait
//  un coup de téléphone que rien ne traçait, ou restait sans réponse.
//
//  LA CLÉ DE FIL EST LA MÊME QUE CELLE DU MITARBEITER : `wochenFaeden` et
//  `maBaustellen` rendent le MÊME id. Sans cela, la Disposition écrirait dans
//  un fil parallèle où elle parlerait toute seule — le pire des deux mondes,
//  puisque l'écran donnerait l'impression d'avoir répondu.
//
//  12.10.2026 · n°485 (constat VT2609 n°27) — ET CET ID EST CELUI DU CHANTIER,
//  PLUS CELUI DU KASTEN. Deux Kästen du même nom dans la même semaine (vingt
//  minutes d'écart d'heure de fin suffisaient) donnaient deux fils côte à côte
//  dans cette liste, chacun avec la moitié de l'équipe. Ils partagent
//  désormais le fil du plus petit index, l'équipe est l'union, et le jeton des
//  heures les dit toutes. Les messages écrits sous les anciens index ne sont
//  pas déplacés : le repository les lit avec les autres (`fragmenteVon`).
//
//  LE DROIT vient de la matrice (`darfDispoChatSchreiben`, logic.js) et il est
//  tenu DEUX FOIS : ici, pour que la zone de saisie ne se monte pas, et à la
//  porte (`chatRepository.dispoSenden`), pour que le refus tienne aussi quand
//  l'appel ne vient pas de cet écran.
//
// ------------------------------------------------------------
//  04.09.2026 (18 h 50), ÉCRAN MASTER, PRODUCTION — WILFRID :
//  « BAUSTELLEN-CHAT — P-R01-A12-MITTERNACHT · archiviert · 31.08. · 23:00-07:00
//    · Mo · P · P-R01-VOLLZEIT : c'est mal formaté ; quand on clique sur le fil
//    archivé, c'est très très moche. »
//
//  CE QUI PRODUISAIT CETTE LIGNE. La carte de fil empilait trois choses sans
//  hiérarchie : un `.csk-meta` qui COLLAIT quatre informations dans une seule
//  phrase (`zeitraumLabel + " · " + Tage + " · " + uhrzeit + " · " + wochentage`),
//  puis une rangée de pastilles où chaque coéquipier arrivait avec une pastille
//  d'INITIALES — sur un chantier dont l'équipe s'appelle « P-R01-VOLLZEIT », ces
//  initiales rendaient un « P » orphelin collé au mot suivant. Le fil OUVERT
//  était pire : pas de `.sec-h`, un `<b>` et un `.fns` empilés à la main, le mot
//  « archivé » servi en `.chat-note` nu au BAS de l'écran (donc après les bulles,
//  là où personne ne le lit) et, à la place de la zone de saisie, un trou.
//
//  CE QUI CHANGE — RIEN QUE LE FORMAT. Aucune porte, aucun hook, aucun appel de
//  repository, aucun texte : `darfDispoChatSchreiben`, `nurLesen`, `archiviert`
//  et les phrases allemandes sont exactement celles d'avant. La carte devient un
//  `.kf-item.klickbar` de la maison (en-tête / chips / ligne méta `.kf-item-z`
//  où chaque information est un élément SÉPARÉ — plus de mots collés) ; le fil
//  ouvert prend un vrai `.sec-h`, son bandeau `.hint` EN HAUT, ses bulles
//  séparées par jour (`.dayname`), et la zone de saisie disparaît sans laisser
//  de trou quand on ne peut pas écrire.
//
//  LES INITIALES SONT RETIRÉES : elles étaient dessinées par un composant à
//  style en ligne (largeurs en pixels, couleurs hexadécimales en dur), ce que
//  la loi de la maison interdit — et c'est ce « P » que Wilfrid a lu à l'écran.
// ============================================================
import { useState, useMemo, useCallback, useEffect, useRef, Fragment } from "react"; import { zeitOderLeer } from "../../../lib/zeitOderLeer.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { useKonversation, useSchichtUnread, eigeneZeigen } from "../hooks.js";
import { chatRepository } from "../repository.js";
import { fadenGlockenEmpfaenger } from "../pultAntwort.js";
import { wochenFaeden, darfDispoChatSchreiben,
  neuerSendeSchluessel, sendeGelungen, todayMitternacht, brouillonNachSenden,
  // BUGS-947 S099-2 — le droit d'ecrire sur le fil d'une ABTEILUNG ne se lit
  // pas dans la matrice du plan : c'est le LIEN DIRECT avec les hommes qui
  // tranche, et `darfAbteilungChat` le dit depuis le 12.09. La porte
  // (`dispoSenden`) le consultait deja ; cet ecran, non.
  darfAbteilungChat,
  // 05.09.2026 — S61 : le canal de cloche de CE profil Dispo.
  dispoKanal, vonNameAnzeige } from "../logic.js";
import { activeLocale } from "../../../i18n.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { useChatDiktat } from "../diktat/useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "../diktat/ChatDiktat.jsx"; import ChatAnhang from "./ChatAnhang.jsx";
import ReaktionenUnter from "./Reaktionen.jsx"; import { useReaktionen } from "../useReaktionen.js";   // 07.11.2026 · étape 4 : réactions (team_reaktionen)
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { chatFrageStellen, kannWily } from "../../wilyChat1225/post.js"; import "../../wilyChat1225/faden.css";   // team:wily_aus_chat_1225
import { teamRufnamen } from "../teamRufnamen.js"; import { useNachrichtenOffen } from "../../mitteilungen/bereichSignal.js";   // AUD-D05-G2-006

export default function DispoChatFaeden({ data, week, drole = null, schreibRechte = null,
  me = null, tt = (s) => s, toast, nurLesen = false,
  // 04.09.2026 (20 h 05) — LE CLIC DE LA CLOCHE OUVRE LE BON FIL.
  // La cloche « Neue Nachricht: <Baustelle> » porte `ziel:{view:"msgs",konvId}`.
  // Sans cette prop, elle ouvrait l'écran des Mitteilungen et laissait la
  // personne CHERCHER son chantier dans la liste — un deep-link à moitié, le
  // même tort que le S-077 avait payé côté Kasten. `onFokusVerbraucht` rend la
  // main à l'hôte : sans cela, revenir à la liste rouvrirait le fil en boucle.
  fokusKonvId = null, onFokusVerbraucht = null, imZentrum = false }) {
  // BUGS-947 S099-1 — « HEUTE » ETAIT CELUI DU MONTAGE. `useMemo(..., [])` ne
  // se recalcule jamais : un onglet laisse ouvert passe minuit classait encore
  // ses fils (« heute », « vergangen ») selon la journee de son ouverture,
  // jusqu'au remontage. Minuit du jour ne coute rien a relire, et un fil mal
  // date est un fil qu'on cherche : on appelle a chaque rendu. `wochenFaeden`
  // garde son memo — il depend de `week`, qui est une donnee, et de `heute`,
  // dont la valeur (un instant de minuit) ne change qu'au passage du jour.
  const heute = todayMitternacht();
  const heuteKey = heute instanceof Date ? heute.getTime() : 0;
  const faeden = useMemo(() => wochenFaeden(week, heute), [week, heuteKey]); // eslint-disable-line react-hooks/exhaustive-deps -- `heute` est une Date NEUVE a chaque rendu : c'est `heuteKey`, son instant, qui dit si la journee a change.
  const michId = (me && me.id) || null;
  const konvIds = useMemo(() => faeden.map((f) => f.id), [faeden]);
  const sichtbar = useNachrichtenOffen(!!imZentrum);   // AUD-D05-G2-006 (04.11.2026) : sous la Zentrale, les badges se lisent à l'ouverture des Nachrichten (bereichSignal.js)
  const unread = useSchichtUnread(konvIds, michId, { aktiv: sichtbar || !!fokusKonvId });
  const [aktiv, setAktiv] = useState(null);

  const darf = darfDispoChatSchreiben(drole, schreibRechte) && !nurLesen;
  const oeffnen = useCallback((f) => setAktiv(f), []);

  // Un fil VISÉ qui n'est pas dans la semaine affichée ne s'invente pas : la
  // consigne est consommée quand même, sinon elle se rejouerait à chaque rendu.
  // L'ajustement se fait PENDANT le rendu (le patron documenté de React pour
  // « un état dérivé d'une prop qui change ») et non dans un effet : un
  // `setState` dans un effet déclenche un second rendu en cascade, ce que la
  // règle `react-hooks/set-state-in-effect` de la maison refuse.
  const [letzterFokus, setLetzterFokus] = useState(null);
  if (fokusKonvId !== letzterFokus) {
    setLetzterFokus(fokusKonvId);
    const f = fokusKonvId ? faeden.find((x) => x && x.id === fokusKonvId) : null;
    if (f) setAktiv(f);
  }
  // Rendre la main à l'hôte : il remet sa consigne à zéro, si bien qu'un second
  // clic sur LA MÊME cloche rouvre le fil au lieu d'être pris pour un doublon.
  useEffect(() => {
    if (fokusKonvId && onFokusVerbraucht) onFokusVerbraucht();
  }, [fokusKonvId, onFokusVerbraucht]);

  // 14.10.2026, ANC3 — LA RACINE DE L'ÉCRAN « msgs » (20 citations KONTROLLE +
  //  `hoch474-msgs` V3 : les deux demandent la MÊME valeur, le nom de la vue,
  //  comme `BilanzSchirm.jsx:39`). Cet écran a DEUX états — la liste des fils,
  //  et un fil ouvert — et l'ancre doit être là dans les deux ; mais une ancre
  //  nomme UN élément, et elle ne peut donc pas être écrite deux fois (banc
  //  n°467 ④). Elle se pose une seule fois, au-dessus des deux états, en
  //  `display:contents` : aucune boîte produite, la mise en page ne bouge pas.
  return (
    <div className="jt-tor rf-komm rf-komm-msgs" data-anker="msgs">
      {aktiv
        ? <DispoFaden key={aktiv.id} faden={aktiv} data={data} me={me} tt={tt} toast={toast}
            drole={drole} schreibRechte={schreibRechte} nurLesen={nurLesen}
            onZurueck={() => setAktiv(null)} />
        : <Fadenliste faeden={faeden} unread={unread} darf={darf} tt={tt} oeffnen={oeffnen} />}
    </div>
  );
}

/** La liste des fils de la semaine — un par Baustelle.
 *
 *  04.11.2026 · Inhaber 04.11 (profil LN) : « ce n'est pas beau du tout cette
 *  fenêtre, ça doit être optimisé et hyper méga mieux designé ». Mesuré à
 *  l'écran : la liste était un `.kf-liste.chat-schichtliste` bornée à 60 vh
 *  DANS une page qui défile — deux barres, flèches ▲▼, et la première carte
 *  coupée sous un bandeau « Nur Lesen » lourd. Désormais :
 *    · UN SEUL défilement, celui de la page (`.bc-liste` n'est pas bornée) ;
 *      la page reste courte parce que les fils ARCHIVÉS sont repliés sous
 *      « Archiv (n) » — les actifs d'abord, toujours ;
 *    · « Nur Lesen » est une ligne discrète, un cadenas et un texte atténué ;
 *    · plus d'emoji : les icônes au trait de la maison (LinienIcon) ;
 *    · plus de liseré vert épais : un point d'état ;
 *    · les prénoms en casse normale, distincts entre homonymes
 *      (`teamRufnamen`), « +n » au-delà de huit. */
function Fadenliste({ faeden, unread, darf, tt, oeffnen }) {
  const aktive = faeden.filter((f) => !f.archiviert);
  const archiv = faeden.filter((f) => f.archiviert);
  const karte = (f) => (
    <FadenKarte key={f.id} faden={f} ungelesen={unread[f.id] || 0} tt={tt} onOeffnen={oeffnen} />
  );
  return (
    <section className="sec chatwrap dispo-chat bc-schirm">
      <div className="sec-h"><span className="sec-n">{secIkone("💬")}</span>
        <span className="sec-t">{tt("BAUSTELLEN-CHAT")}</span></div>
      <div className="sec-sub">
        {tt("Ein Faden pro Baustelle dieser Woche — derselbe Faden, den das Team auf dem Handy liest.")}
      </div>
      <div className="sec-b">
        {!darf && (
          <p className="bc-nurlesen">
            <LinienIcon name="schloss" size={14} className="bc-ic" />
            <span>{tt("Nur Lesen — für das Schreiben im Baustellen-Chat fehlt dir das Recht.")}</span>
          </p>
        )}
        {faeden.length === 0 ? (
          <div className="hint">{tt("Diese Woche ist niemand eingeplant — es gibt noch keinen Faden.")}</div>
        ) : (
          <>
            {aktive.length > 0 && <div className="bc-liste">{aktive.map(karte)}</div>}
            {archiv.length > 0 && (
              // Replié par défaut ; ouvert seulement quand il n'y a RIEN
              // d'actif (une semaine passée) — sinon l'écran serait vide.
              <details className="bc-archiv" open={aktive.length === 0}>
                <summary className="bc-archiv-sum">
                  <span>{tt("Archiv")}</span>
                  <span className="bc-zahl">{archiv.length}</span>
                </summary>
                <div className="bc-liste">{archiv.map(karte)}</div>
              </details>
            )}
          </>
        )}
      </div>
    </section>
  );
}

// ------------------------------------------------------------
//  UNE CARTE DE FIL. Le rôle de bouton, le focus au clavier et la loi du pouce
//  restent ; la forme est celle de la feuille `baustellenChat.js`.
// ------------------------------------------------------------
const TEAM_SICHTBAR = 8;

function FadenKarte({ faden, ungelesen, tt, onOeffnen }) {
  const oeffne = () => onOeffnen(faden);
  const tasten = (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      onOeffnen(faden);
    }
  };
  const team = faden.team || [];
  const rufnamen = teamRufnamen(team.map((m) => (m && m.name) || ""));
  const sichtbar = rufnamen.slice(0, TEAM_SICHTBAR);
  const rest = rufnamen.slice(TEAM_SICHTBAR);
  return (
    <div className={"bc-karte" + (faden.archiviert ? " ist-archiv" : "")}
      role="button" tabIndex={0} onClick={oeffne} onKeyDown={tasten}>
      <div className="bc-kopf">
        <span className="bc-titel">{faden.baustelle}</span>
        {ungelesen > 0 && <span className="bc-neu">{ungelesen} {tt("neu")}</span>}
        <FadenStatus faden={faden} tt={tt} />
      </div>
      <FadenMeta faden={faden} tt={tt} />
      {team.length ? (
        <ul className="bc-team">
          {sichtbar.map((n, i) => <li key={i + ":" + n} className="bc-chip">{n}</li>)}
          {rest.length > 0 && <li className="bc-chip bc-chip-mehr" title={rest.join(", ")}>+{rest.length}</li>}
        </ul>
      ) : <span className="fns">{tt("Niemand auf dieser Baustelle eingeplant.")}</span>}
    </div>
  );
}

/** Le point d'état et son mot — pour la carte et pour le fil ouvert. */
function FadenStatus({ faden, tt }) {
  return faden.archiviert
    ? <span className="bc-status ist-archiv"><span className="bc-punkt" aria-hidden />{tt("archiviert")}</span>
    : <span className="bc-status ist-aktiv"><span className="bc-punkt" aria-hidden />{tt("aktiv")}</span>;
}

// ------------------------------------------------------------
//  LA LIGNE MÉTA, une fois pour les deux écrans (la carte et le fil ouvert) :
//  date, horaire, jours, taille de l'équipe — chacun dans SON élément (la faute
//  « · Mo · P · » du 04.09 ne revient pas), une icône au trait devant la date,
//  l'horaire et l'équipe (Inhaber 04.11 : plus d'emoji).
//  `zeitraumLabel` vient de logic.js (« 31.08. », « 31.08. – 04.09. »).
// ------------------------------------------------------------
function FadenMeta({ faden, tt }) {
  // BUGS-947 S099-3 — UN FIL SANS SEMAINE FAISAIT TOMBER L'ECRAN. `wochenFaeden`
  // produit toujours `wochentage` et `team` ; le fil d'ABTEILUNG, lui, est
  // fabrique a la main par `DispoPosteingang` et n'a ni jours de semaine ni
  // horaire — il n'appartient a aucune Schicht. `faden.wochentage.length`
  // jetait donc un TypeError et la boite de reception ne s'ouvrait pas du
  // tout. Un fil n'a pas a porter des champs de Schicht pour etre lu : c'est
  // ICI que l'absence se lit, une fois, pour les deux formes de fil.
  const wochentage = faden.wochentage || [];
  const team = faden.team || [];
  return (
    <div className="bc-meta">
      {faden.zeitraumLabel && <span className="bc-meta-teil"><LinienIcon name="plan" size={14} className="bc-ic" /><span className="mono">{faden.zeitraumLabel}</span></span>}
      {faden.uhrzeit && <span className="bc-meta-teil"><LinienIcon name="clock" size={14} className="bc-ic" /><span className="mono">{faden.uhrzeit}</span></span>}
      {wochentage.length > 0 && <span className="bc-meta-teil">{wochentage.join(" · ")}</span>}
      {faden.anzahlTage > 1 && <span className="bc-meta-teil">{faden.anzahlTage} {tt("Tage")}</span>}
      <span className="bc-meta-teil"><LinienIcon name="users" size={14} className="bc-ic" /><span>{team.length} {tt("Mitarbeiter")}</span></span>
    </div>
  );
}

// ------------------------------------------------------------
//  Un fil ouvert, côté Disposition.
//
//  EXPORTÉ NOMMÉMENT pour le banc de format : `renderToStaticMarkup` ne clique
//  pas, et un fil ouvert ne s'atteint autrement qu'en cliquant une carte. Rien
//  d'autre ne l'importe — l'écran passe toujours par `DispoChatFaeden`.
// ------------------------------------------------------------
export function DispoFaden({ faden, data, me, tt, toast, drole, schreibRechte, nurLesen, onZurueck }) {
  const michId = (me && me.id) || null;
  const michName = (me && me.name) || "";
  const konv = useKonversation(faden.id, michId, { michName });
  const rk = useReaktionen(faden.id, { aus: !faden.id, stand: konv.list.length, ichName: michName });   // étape 4
  const [txt, setTxt] = useState(""); const diktFeld = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => diktFeld.current, faden: faden.id });
  const [busy, setBusy] = useState(false);
  const [hinweis, setHinweis] = useState(null);
  const [vorschau, setVorschau] = useState(null); // pièce jointe ouverte (DateiVorschau)
  // R16 ① : une clé d'envoi par RÉDACTION — un rejeu après coupure retombe
  // sur le message déjà posé au lieu d'en écrire un second.
  const schluesselRef = useRef(null);

  // ------------------------------------------------------------
  //  BUGS-947 S099-2 — LE BUREAU NE POUVAIT PAS REPONDRE A SON PROPRE
  //  COURRIER.
  //
  //  Ce composant sert DEUX fils : celui d'un chantier (la Dispo parle a
  //  l'equipe planifiee — la matrice du plan tranche) et, depuis le 12.09,
  //  celui d'une ABTEILUNG (un homme ecrit a la Lohnbuchhaltung, a
  //  l'Unterkunft, au LN-Management…). Il lisait `darfDispoChatSchreiben`
  //  pour les deux. Or ce droit est l'union de `plan` et `material` : les
  //  profils de reception — lohn, fuhrpark, verwaltung, unterkunft, lnb — n'en
  //  ont aucun des deux. Ils voyaient donc le bandeau « lecture seule » sur
  //  leur propre boite de reception et ne pouvaient pas repondre a une
  //  question de paie, alors que la PORTE, elle, acceptait (repository.js :
  //  `istAbteilungFaden` -> `darfAbteilungChat`). L'ecran etait plus etroit
  //  que la porte, et c'est l'ecran qu'on voit.
  //
  //  Le fil d'Abteilung lit donc son propre droit, celui que la porte lit :
  //  « celui qui recoit le courrier d'un homme peut lui repondre, et personne
  //  d'autre » (logic.js#darfAbteilungChat). `nurLesen` et `archiviert`
  //  gardent le dernier mot dans les deux cas.
  // ------------------------------------------------------------
  const darfSchreibenHier = faden.abteilungId
    ? darfAbteilungChat(drole, faden.abteilungId)
    : darfDispoChatSchreiben(drole, schreibRechte);
  const darf = darfSchreibenHier && !nurLesen && !faden.archiviert;

  // La cloche part à l'ÉQUIPE du chantier, jamais à celui qui écrit.
  // r363.8 : l'id que le fil PORTE (`team[i].id`, Posteingang) passe avant la
  // recherche par nom — `maByName` rend le premier homonyme du registre.
  const empfaenger = useMemo(
    () => fadenGlockenEmpfaenger(data,
      (faden.team || []).filter((m) => m && m.name && m.name !== michName), michName),
    [faden.team, data, michName]
  );

  // FORMAT SEUL : les messages se lisent par JOURNÉE. Le fil d'un chantier
  // court sur plusieurs jours ; sans intertitre, « Mo 07:12 » et « Do 07:12 »
  // se suivent sans qu'on voie le jour changer. Aucun message n'est filtré :
  // l'ordre rendu est exactement celui de `konv.list`.
  const tage = useMemo(() => gruppiereNachTagen(konv.list), [konv.list]);

  // ============================================================
  //  05.09.2026 — S61 · OUVRIR LE FIL SOLDE LA CLOCHE DU BUREAU.
  //
  //  `chatRepository.alsGelesen` accepte depuis le 04.09 (20 h 05) un `kanal`
  //  « pour qu'un autre lecteur que le Mitarbeiter (un profil Dispo,
  //  `dispo:<rolle>`) solde le sien » (repository.js) — et AUCUN écran ne le
  //  lui passait. La cloche « Neue Nachricht: <Baustelle> » d'un einsatzleiter
  //  restait donc ouverte après qu'il avait lu le fil ET répondu dedans :
  //  l'avis affirmait un travail déjà fait, exactement le tort que la maison
  //  refuse ailleurs (§11.1). Même geste que côté salarié (MaChatSchichten
  //  l.223) : un effet, jamais fatal, et rien en vue empruntée (`nurLesen`).
  //
  //  `anzahl` en dépendance : un message qui ARRIVE pendant que le fil est
  //  ouvert se solde lui aussi, sinon la cloche renaîtrait sous les yeux du
  //  lecteur qui la regarde.
  // ============================================================
  const anzahl = konv.list.length;
  const kanal = dispoKanal(drole);
  useEffect(() => {
    if (nurLesen || !faden.id) return;
    chatRepository.alsGelesen(faden.id, michId, { kanal })
      .catch((e) => console.warn("[chat] alsGelesen", e));
  }, [faden.id, michId, kanal, anzahl, nurLesen]);

  const senden = async () => {
    const t = txt.trim();
    if (!darf || !t || busy) return;
    setBusy(true);
    if (!schluesselRef.current) schluesselRef.current = neuerSendeSchluessel(faden.id, michId);
    try {
      const r = await chatRepository.dispoSenden(faden.id,
        { text: t, vonId: michId, vonName: michName || drole, baustelle: faden.baustelle,
          sendeSchluessel: schluesselRef.current },
        { drole, schreibRechte, nurLesen, empfaenger });
      const verdikt = sendeGelungen(r);
      if (verdikt.gesendet) {
        eigeneZeigen(faden.id, r, { text: t, vonId: michId, vonName: michName || drole, sendeSchluessel: schluesselRef.current }); setTxt((jetzt) => brouillonNachSenden(t, jetzt)); setHinweis(null); schluesselRef.current = null;   // EXT-04 · CH1
        konv.refresh();
      } else {
        setHinweis(verdikt.grund);
        console.warn("[chat] dispoSenden abgelehnt", verdikt.grund);
      }
    } catch (e) {
      console.warn("[chat] dispoSenden", e);
      toast && toast(tt("Die Nachricht konnte nicht gesendet werden."), "err");
    }
    setBusy(false);
  };

  // 26.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : « Wily damit beauftragen », wie in den anderen Chats. Baustelle : das Team liest mit, also ohne Namen anderer ; Abteilung : ein Mitarbeiter, also « du ».
  const einer = faden.abteilungId ? ((faden.team || [])[0] || {}).name || "" : "";
  const wily = (m) => {
    const l = konv.list, i = l.indexOf(m), kennung = neuerSendeSchluessel(faden.id, michId), name = (x) => (x.vonId && x.vonId === michId ? michName : x.vonName || "");
    chatFrageStellen({
      text: m.text, von: name(m), am: m.ts || null, chat: faden.baustelle || "", mitarbeiter: einer,
      vorher: l.slice(Math.max(0, i - 12), Math.max(0, i)).filter((x) => x.text && !x.zurueckgezogen).map((x) => ({ text: x.text, von: name(x), am: x.ts || null })),
      ...(faden.abteilungId ? {} : { baustelle: faden.baustelle || "", an: { zahl: null } }),
      warumNicht: darf ? null : "Nur lesen. In diesen Chat schreibst du hier nicht.",
      senden: darf ? async (t) => {
        const r = await chatRepository.dispoSenden(faden.id, { text: t, vonId: michId, vonName: michName || drole, baustelle: faden.baustelle, sendeSchluessel: kennung }, { drole, schreibRechte, nurLesen, empfaenger }), v = sendeGelungen(r);
        if (!v.gesendet) return false; eigeneZeigen(faden.id, r, { text: t, vonId: michId, vonName: michName || drole, sendeSchluessel: kennung }); konv.refresh(); return true;
      } : null,
    });
  };

  const wort = (grund) => {
    if (grund === "keinRecht") return tt("Nur Lesen — für das Schreiben im Baustellen-Chat fehlt dir das Recht.");
    if (grund === "archiviert") return tt("Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).");
    return tt("Die Nachricht konnte nicht gesendet werden.");
  };

  return (
    <section className="sec chatwrap dispo-chat">
      <div className="sec-h">
        <button className="btn-ghost sm" onClick={onZurueck}>‹ {tt("Zurück")}</button>
        <span className="sec-n" aria-hidden>💬</span>
        <span className="sec-t">{faden.baustelle}</span>
        {faden.archiviert
          ? <span className="kf-chip grau">{tt("archiviert")}</span>
          : <span className="kf-chip gruen">{tt("aktiv")}</span>}
      </div>
      <div className="sec-sub">
        <FadenMeta faden={faden} tt={tt} />
      </div>

      <div className="sec-b">
        {/* LE MOT DU FIL FERMÉ EST EN HAUT, DANS UN BANDEAU — il était en bas,
            après les bulles, en `.chat-note` nu : on lisait le chat entier
            avant d'apprendre qu'on ne pouvait pas y répondre. */}
        {!darf && (
          <div className="hint">
            {faden.archiviert && faden.abteilungId
              ? tt("Archivierte Unterhaltung — zum Antworten erst „Wieder öffnen“.")
              : faden.archiviert
              ? tt("Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).")
              : tt("Nur Lesen — für das Schreiben im Baustellen-Chat fehlt dir das Recht.")}
          </div>
        )}

        <div className="bubbles">
          {tage.length ? tage.map((g) => (
            <Fragment key={g.schluessel}>
              <div className="dayname">{g.label}</div>
              {g.nachrichten.map((m) => {
                const mine = !!michId && m.vonId === michId;
                return (
                  <div key={m.id} className={"bub" + (mine ? " me" : "")} {...rk.gesten(m.id, !darf || !!m.zurueckgezogen)}>
                    {!mine && <div className="bub-n">{vonNameAnzeige(m.vonName)}</div>}
                    <div className="bub-t">
                      {/* R33 : la pièce s'OUVRE, comme côté Mitarbeiter (ChatAnhang). */}
                      {m.dateiId
                        ? <ChatAnhang dateiId={m.dateiId} name={m.dateiName} tt={tt} onOpen={setVorschau} />
                        : (m.dateiName && <span className="chat-datei">📎 {m.dateiName} </span>)}
                      {m.zurueckgezogen ? <em className="fns">{tt("Gelöscht")}</em> : m.text}
                    </div>
                    <div className="bub-m">
                      {!nurLesen && kannWily(m, mine) && <button type="button" className="wch-knopf" onClick={(e) => { e.stopPropagation(); wily(m); }} data-anker="team.wily-beauftragen">{tt("Wily damit beauftragen")}</button>}
                      <span className="mono">{fmtZeit(m.ts)}</span>
                      {m.bearbeitetAm && <span className="bub-korr"> · {tt("bearbeitet")}</span>}
                    </div>
                    <ReaktionenUnter rk={rk} id={m.id} tt={tt} gesperrt={!darf || !!m.zurueckgezogen} />
                  </div>
                );
              })}
            </Fragment>
          )) : (
            <div className="hint">{faden.abteilungId ? tt("Noch keine Nachricht")
              : tt("Noch keine Nachrichten in diesem Baustellen-Team — schreib die erste! 👋")}</div>
          )}
        </div>

        {/* Pas de trou : quand on ne peut pas écrire, la zone ne se monte pas —
            le motif est déjà dit par le bandeau du haut. */}
        {darf && (
          <div className="chat-input big">
            {hinweis && <div className="chat-note" role="alert">{wort(hinweis)}</div>}
            <ChatDiktatZeile d={dikt} text={txt} /><textarea ref={diktFeld} className="inp chat-ta" rows={3}
              placeholder={faden.abteilungId ? tt("Antwort an den Mitarbeiter …") : tt("Nachricht an das Baustellen-Team …")}
              value={txt} onChange={(e) => setTxt(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } }} />
            <div className="chat-send-row"><ChatDiktatKnopf d={dikt} klasse="btn-ghost sm" zu={busy} />
              <span className="grow" />
              <button data-anker="einsatzleiter-msgs-envoyer" className="btn-prim sendbtn" aria-label={tt("Senden")} title={tt("Senden")} disabled={busy || !txt.trim()} onClick={senden}>
                {busy ? "…" : "➤"}</button>
            </div>
          </div>
        )}
        {/* R33 : sous le courrier d'UN Mitarbeiter (Posteingang), pas de
            phrase de chantier — elle dirait faux sur qui lit. */}
        <div className="hint">
          {faden.abteilungId
            ? tt("Nur dieser Mitarbeiter, deine Abteilung und die Geschäftsführung lesen mit — dein Name steht an der Nachricht.")
            : tt("Sichtbar für alle, die auf dieser Baustelle geplant sind — dein Name steht an der Nachricht.")}
        </div>
        {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
      </div>
    </section>
  );
}

// ------------------------------------------------------------
//  FORMAT SEUL : découpe la liste rendue par le hook en journées, dans
//  l'ordre où elle arrive. Un horodatage illisible ne fait pas disparaître le
//  message — il tombe dans le groupe courant, sous son intertitre.
// ------------------------------------------------------------
function gruppiereNachTagen(liste) {
  const out = [];
  for (const m of liste || []) {
    const d = new Date(m && m.ts);
    const gueltig = !Number.isNaN(d.getTime());
    const schluessel = gueltig ? d.toDateString() : "—";
    const letzte = out[out.length - 1];
    if (letzte && letzte.schluessel === schluessel) { letzte.nachrichten.push(m); continue; }
    out.push({ schluessel, label: gueltig ? fmtTag(d) : "", nachrichten: [m] });
  }
  return out;
}

function fmtTag(d) {
  try {
    return d.toLocaleDateString(activeLocale(), { weekday: "long", day: "2-digit", month: "2-digit" });
  } catch { return ""; }
}

function fmtZeit(ts) {
  try {
    return zeitOderLeer(ts, (d) => d.toLocaleTimeString(activeLocale(), { hour: "2-digit", minute: "2-digit" }));
  } catch { return ""; }
}
