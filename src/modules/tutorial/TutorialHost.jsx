// ============================================================
//  TUTORIAL · L'HÔTE. (Wortlaut 346 et 347 ; concept, sections 2 et 4.)
//
//  Il tient ensemble la page d'accueil, le monde d'exercice et le lecteur :
//   · ouvrir l'onglet « Tutorial » montre la page d'accueil, dans le monde où
//     l'on se trouve (c'est une liste, elle ne joue rien) ;
//   · choisir un chapitre pose l'ordre de mission et RECHARGE : l'app revient
//     dans le mode de démonstration, donc dans la mémoire de l'appareil ;
//   · après le rechargement, l'hôte prend le rôle d'exercice, ouvre la vue du
//     chapitre comme une personne l'ouvre (l'entrée du menu, l'onglet), et
//     lance le lecteur ;
//   · quitter retire l'ordre et recharge : l'app revient comme elle était.
//
//  L'hôte ne donne aucun droit : le rôle d'exercice est celui du profil, et
//  le monde d'exercice n'écrit rien vers le serveur.
//
//  05.11.2026 · PHASE 2 (ordre de Proprietaire : « ça ne doit pas être un module
//  séparé mais un tutoriel qui vit sur chaque écran et qui peut être
//  activable sur chaque écran »). Hors du monde d'exercice, OUVRIR NE MONTRE
//  PLUS LA PAGE D'ACCUEIL : l'entrée « Tutorial » du menu, le 🎓 du
//  Mitarbeiter et l'amorce de chaque écran passent tous la vue courante
//  (`onOeffnen(view)`, App.jsx inchangé), et l'hôte active SUR PLACE la
//  visite de CET écran (tutorial-integriert/SeitenFuehrung.jsx). La page
//  d'accueil ne vit plus que DANS le monde d'exercice (le bandeau
//  « Kapitel »), où elle choisit le chapitre suivant. L'invitation de la
//  première fois n'ouvre plus de feuille : c'est un pulse unique sur
//  l'amorce (K16-PHASE2-ENTSCHEIDUNGEN.md, décision ④).
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import TutorialStart from "./TutorialStart.jsx";
import TutorialSpieler from "./TutorialSpieler.jsx";
// T33 · 12.11.2026 : le registre ÉLARGI (modules/tutorial/kapitel/register.js) — les
// chapitres de la maison, PUIS un chapitre par grand domaine du profil. Le registre
// de `lib` reste intact : ce module ajoute, il ne remplace pas.
import { kapitelFuerAlle as kapitelFuer, kapitelNachAlle as kapitelNach, PROFIL_TEXT, PROFILE } from "./kapitel/register.js";
import { fortschrittLesen, fortschrittMerken } from "../../lib/tutorial/lauf.js";
import { tutorialSpeicher } from "../../lib/geraete-konto.js";
import { auftragSetzen, profilVon, sichtAnker } from "../../lib/tutorial/welt.js";
import { sichtKapitelAlle as sichtKapitel, imMenue, menueSchluessel } from "./kapitel/register.js";   // imMenue : audit modC 08.12, un chapitre seulement sur une vue du menu VIVANT
// T46 · 12.11.2026, phase 2 : l'anneau PAR MODULE, derrière son interrupteur,
// éteint. Éteint, `modulRinge` rend une liste vide et la page ne change pas.
import { useRechteStand } from "../../lib/rechteLive.js";
import { phase2Aktiv, modulRinge } from "../tutorial-integriert/phase2.js";
import SeitenFuehrung from "../tutorial-integriert/SeitenFuehrung.jsx";
import { sitzung, tutorialAuftrag, tutorialBeenden } from "./sitzung.js";
import { sichtOeffnen, fuehrungsAngebot } from "./hostGesten.js";

let LAGER = { ls: null, sp: null };   // FAUTE-A2-modules-06 : le magasin du COMPTE (geraete-konto), un par localStorage, stable d un rendu à l autre
const geraet = () => { try { const ls = window.localStorage; if (!ls) return null; if (LAGER.ls !== ls) LAGER = { ls, sp: tutorialSpeicher(ls) }; return LAGER.sp; } catch { return null; } };

/**
 *  Le bandeau du monde d'exercice (concept, 4.2) : il le dit EN PERMANENCE.
 *  L'app le pose à la place de la barre de démonstration.
 */
// M3 11.11 (PR-verw-l-06) : le bandeau marque <html data-tut-leiste> tant qu il est monté — remplace body:has(.tut-leiste) (styles.js), même spécificité (0,1,1).
const leisteMarke = (el) => { if (typeof document !== "undefined") document.documentElement.toggleAttribute("data-tut-leiste", !!el); };
export function TutorialLeiste({ onUebersicht }) {
  return (
    <div className="tut-leiste no-print" data-anker="tutorial.leiste" role="status" ref={leisteMarke}>
      <span className="tut-leiste-t">🎓 {tt("Übungsmodus: Beispieldaten, nichts wird gespeichert.")}</span>
      <button type="button" className="tut-leiste-b" data-anker="tutorial.leiste-kapitel" onClick={onUebersicht}>{tt("Kapitel")}</button>
      <button type="button" className="tut-leiste-b" data-anker="tutorial.leiste-beenden" onClick={tutorialBeenden}>{tt("Beenden")}</button>
    </div>
  );
}

/** Qui voit les chapitres de tous les profils : ceux qui en ont tous les droits. */
const ALLES_SEHEN = ["master", "chefin"];

/** La vue ouverte, quand l'appel ne la nomme pas : l'amorce de l'écran la porte. */
function aktuelleSicht() {
  try {
    const el = document.querySelector('[data-anker="tutorial.anstoss"][data-sicht]');
    return el ? el.getAttribute("data-sicht") : null;
  } catch { return null; }
}

export default function TutorialHost({ session, demoOn, data, offen, sicht = null, sprache = "de", bereit = true, onOeffnen, onSchliessen, toast }) {
  const auftrag = useMemo(() => tutorialAuftrag(), []);
  const profil = (auftrag && auftrag.profil) || profilVon(session);
  useRechteStand();   // revue modC : l'hôte rend de nouveau quand role_permissions arrive ou change
  const menue = menueSchluessel(profil);   // audit modC 08.12 : la matrice retire une vue → son chapitre ne s'offre plus
  const kapitel = useMemo(() => imMenue(profil, kapitelFuer(profil), menue), [profil, menue]);
  // Wortlaut 360 : l'Administrator et la Geschäftsführung ont tous les droits ;
  // ils voient donc les chapitres de tous les profils, chacun joué dans le rôle
  // de son profil. Les autres profils ne voient que les leurs.
  const weitere = useMemo(() => (!auftrag && ALLES_SEHEN.includes(profil)
    ? PROFILE.filter((p) => p !== profil).map((p) => ({ profil: p, name: PROFIL_TEXT[p].name, kapitel: imMenue(p, kapitelFuer(p), menueSchluessel(p)) })).filter((g) => g.kapitel.length)
    : []), [auftrag, profil, menue]);   // eslint-disable-line react-hooks/exhaustive-deps -- audit modC 08.12 : `menue` = la version des droits lue (role_permissions) ; elle change avec celle des autres profils
  const [fortschritt, setFortschritt] = useState(() => fortschrittLesen(geraet()));
  // T46 · phase 2 : un anneau par module, sur TOUT ce que la page montre
  // (les chapitres du profil et, pour qui les voit, ceux des autres profils).
  const ringe = useMemo(() => modulRinge(
    [...kapitel, ...weitere.flatMap((g) => g.kapitel)], fortschritt, { aktiv: phase2Aktiv(geraet()) },
  ), [kapitel, weitere, fortschritt]);
  const [spielt, setSpielt] = useState(null);
  // La liste de tous les chapitres (Wortlaut 360 tenu pour Administrator et
  // Geschäftsführung), ouverte depuis la fin d'une visite, jamais d'office.
  const [uebersicht, setUebersicht] = useState(false);
  const gestartet = useRef(false);
  const oeffnung = useRef({});
  // Le rôle d'exercice est pris par l'APP (Wortlaut 357) : il doit l'être avant
  // ses écrans de repli, que cet hôte ne voit pas. Ici on attend la session.
  // Puis ouvrir la vue du chapitre, et lancer le lecteur. Sans chapitre dans
  // l'ordre, c'est la page d'accueil qui s'ouvre. La vue se VÉRIFIE : le menu
  // regroupé ouvre parfois un autre onglet de la Zentrale (hostGesten.js).
  useEffect(() => {
    if (!auftrag || !demoOn || !data || !session || gestartet.current) return undefined;
    const k = auftrag.kapitel ? kapitelNach(auftrag.profil, auftrag.kapitel) : null;
    if (!k) { gestartet.current = true; onOeffnen(); return undefined; }
    const anker = sichtAnker(auftrag.profil, k.sicht);
    let versuche = 0;
    const t = setInterval(() => {
      versuche += 1;
      const r = sichtOeffnen(document, oeffnung.current, { anker, sicht: k.sicht });
      if (r === "offen") {
        clearInterval(t); gestartet.current = true;
        setTimeout(() => setSpielt(k), 600);
      } else if (r === "fehlt" && versuche > 60) {
        clearInterval(t); gestartet.current = true; onOeffnen();
      }
    }, 250);
    return () => clearInterval(t);
  }, [auftrag, demoOn, data, session, onOeffnen]);

  const kapitelStarten = (k) => {
    // Le chapitre se joue dans le rôle de SON profil (celui de la personne, ou
    // celui du chapitre quand l'Administrator regarde un autre profil).
    const ok = auftragSetzen(sitzung(), { profil: k.profil || profil, kapitel: k.id, von: auftrag ? auftrag.von : (demoOn ? "demo" : "echt") });
    if (!ok) { if (toast) toast(tt("Der Übungsmodus lässt sich auf diesem Gerät nicht öffnen."), "err"); return; }
    window.location.reload();
  };

  const kapitelFertig = (id) => {
    const neu = fortschrittMerken(geraet(), id);
    if (neu) setFortschritt(neu);
    // L'ordre garde le profil et perd le chapitre : un rechargement ramène à la page d'accueil.
    // S196-1 (BUGS-947) : le retour de `auftragSetzen` etait ignore ICI, alors
    //  qu il est lu a l OUVERTURE (vingt lignes plus haut, avec son toast). Si
    //  le `sessionStorage` refuse l ecriture, l ordre garde son chapitre : au
    //  prochain rechargement, le Tutorial rejoue le chapitre que la personne
    //  vient de terminer, sans fin visible et sans un mot. On le dit, avec le
    //  libelle que cet ecran emploie deja pour le meme magasin.
    if (auftrag) {
      const ok = auftragSetzen(sitzung(), { profil: auftrag.profil, kapitel: null, von: auftrag.von });
      if (!ok && toast) toast(tt("Der Übungsmodus lässt sich auf diesem Gerät nicht öffnen."), "err");
    }
    setSpielt(null);
    onOeffnen();
  };

  if (!profil) return null;
  if (spielt) {
    return <TutorialSpieler kapitel={spielt} sprache={sprache} onEnde={kapitelFertig}
      onAbbruch={() => { setSpielt(null); onOeffnen(); }} />;
  }
  if (!offen) return null;
  // Hors du monde d'exercice : la visite SUR PLACE de l'écran courant.
  if (!auftrag) {
    // La liste des chapitres attend une session prête (un Mitarbeiter en
    // pleine première installation ne choisit pas encore de chapitre) ; la
    // visite de l'écran, elle, s'ouvre toujours : un bouton d'aide n'est jamais mort.
    if (uebersicht && bereit) {
      return <TutorialStart profil={profil} profilText={PROFIL_TEXT[profil] || null} kapitel={kapitel} weitere={weitere} fortschritt={fortschritt} ringe={ringe} sicht={sicht}
        uebung={false} onKapitel={kapitelStarten} onSchliessen={() => { setUebersicht(false); onSchliessen(); }} onBeenden={tutorialBeenden} />;
    }
    const hier = sicht || aktuelleSicht(), angebot = fuehrungsAngebot({ bereit, hier: sichtKapitel(profil, hier), eigene: kapitel, weitere });
    return <SeitenFuehrung key={profil + ":" + (hier || "")} profil={profil} sicht={hier} kapitel={angebot.ueben}
      onSchliessen={onSchliessen} onUeben={kapitelStarten} onAlle={angebot.alle ? () => setUebersicht(true) : null} onSichtWechsel={onOeffnen}
      onFertig={(id) => { const neu = fortschrittMerken(geraet(), id); if (neu) setFortschritt(neu); }} />;
  }
  return (
    <TutorialStart profil={profil} profilText={PROFIL_TEXT[profil] || null} kapitel={kapitel} weitere={weitere} fortschritt={fortschritt} ringe={ringe} sicht={sicht}
      uebung={!!auftrag} onKapitel={kapitelStarten} onSchliessen={onSchliessen} onBeenden={tutorialBeenden} />
  );
}
