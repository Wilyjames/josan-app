// ============================================================
//  LE CHARGEMENT À LA DEMANDE, AVEC UN FILET.
//
//  `faul()` fabrique un écran qui se télécharge au premier affichage
//  (Wortlaut 58/79 — le shell démarre léger). Ce qui manquait : ce qui
//  se passe quand le téléchargement ÉCHOUE.
//
//  Sans barrière d'erreur, `React.lazy` fait remonter l'échec jusqu'à la
//  racine et React démonte l'application entière : écran blanc, aucun
//  message, aucune issue sinon deviner qu'il faut recharger. Vu en
//  production le 08.08.2026 après un déploiement (voir `chunkFehler.js`).
//
//  Ici, trois comportements, dans cet ordre :
//   ① fichier disparu + en ligne + pas de rechargement récent
//        → on recharge, l'utilisateur ne voit qu'un clignotement ;
//   ② même cas mais on vient de recharger (build vraiment cassé)
//        → un message clair et un bouton, PAS une boucle ;
//   ③ toute autre erreur de l'écran
//        → le message, le reste de l'app reste debout.
// ============================================================
import React from "react";
import { tt } from "../i18n.js";
import { istVeralteterChunk, darfNeuLaden, NEULADEN_ABSTAND_MS, modulGeliefert } from "../lib/chunkFehler.js";
import { nachDerEingabe } from "../lib/updateOhneKlick.js";
import { hartNeuLaden } from "../lib/hartNeuLaden.js";
import { fehlerKlartext } from "../lib/fehlerKlartext.js";
// S88 — la saisie en cours passe avant le rechargement automatique.
// HOTFIX NEU-LADEN 11.11. : la garde du chunk périmé ne compte plus le simple geste (un clic de moins de 45 s
// retenait le rechargement presque à chaque fois) ; seul le texte non enregistré retient. Même nom ici, la
// règle vit dans lib/neuLadenNachDeploy.js (eingabeGehtVerloren).
import { eingabeGehtVerloren as saisieLaeuftIrgendwo, zuletztNeuGeladen, neuladenUnterwegs, neuladenAnkuendigen, neuladenAngekuendigt, beobachteNeuladen } from "../lib/neuLadenNachDeploy.js"; import LadeWache from "./LadeWache.jsx"; import { ladeMitNachladen } from "../lib/ladeWache.js";   // K4-MA-SPINNER (Hotfix 15)

const MARKE = "diag:neuladen";

// HOTFIX NEU-LADEN : les DEUX marques (celle-ci et celle de lib/neuladung.js) — un seul rechargement auto par minute.
const zuletztGeladen = () => zuletztNeuGeladen();
const merkeNeuladen = (t) => {
  try { sessionStorage.setItem(MARKE, String(t)); } catch { /* mode privé */ }
};

/** Le rechargement, isolé pour que le banc puisse l'observer. */
export function versucheNeuLaden(fehler, jetzt = Date.now()) {
  if (!istVeralteterChunk(fehler)) return false;
  // HOTFIX NEU-LADEN : lib/neuladung.js recharge déjà la page (vite:preloadError) — pas un second départ.
  if (neuladenUnterwegs()) return true;
  // S88 — ① ne recharge PAS par-dessus une saisie. L'écran cassé est déjà
  // remplacé, ici même, par le message et son bouton (branche ②) : la
  // personne rechargera quand elle aura fini. Trois champs tapés valent
  // plus qu'un clignotement épargné.
  try { if (saisieLaeuftIrgendwo()) return false; } catch { /* pas de DOM */ }
  const online = typeof navigator === "undefined" ? true : navigator.onLine;
  if (!darfNeuLaden({ zuletzt: zuletztGeladen(), jetzt, online })) return false;
  merkeNeuladen(jetzt);
  try { hartNeuLaden(); } catch { return false; }   // 03.11. (Inhaber, Safari) : ohne den alten Worker-Cache
  neuladenAnkuendigen(jetzt);   // HOTFIX NEU-LADEN : les barrières montrent l'attente, pas le bouton
  return true;
}

const NACHGEHOLT = "diag:neuladen-nachgeholt";

/**
 * 02.10.2026 · ordre de Proprietaire : « l update de l app doit se faire
 * automatiquement ». Quand `versucheNeuLaden` a dû renoncer, on ne laisse
 * plus le bouton comme seule issue :
 *  · une saisie en cours → on attend qu elle finisse, puis on recharge ;
 *  · hors ligne → on attend le retour du réseau ;
 *  · un rechargement récent → UN second essai, la minute passée, et un seul :
 *    un paquet vraiment cassé ne fait jamais tourner la page en boucle.
 * Rend une fonction d annulation, ou `null` quand il n y a rien à rattraper.
 */
export function planeNachholen(fehler, {
  jetzt = Date.now(), fenster = (typeof window === "undefined" ? null : window),
} = {}) {
  if (!istVeralteterChunk(fehler) || !fenster) return null;
  const nochmal = () => versucheNeuLaden(fehler);
  // 07.10.2026 : declaree SANS valeur. Les deux branches ci-dessous
  // l ecrivent, et une valeur initiale qu aucune lecture ne voit est une
  // ligne morte que le lint nomme a juste titre.
  let besetzt;
  try { besetzt = !!saisieLaeuftIrgendwo(); } catch { besetzt = false; }
  if (besetzt) return nachDerEingabe(() => saisieLaeuftIrgendwo(), nochmal);
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    const beiNetz = () => nochmal();
    fenster.addEventListener("online", beiNetz, { once: true });
    return () => fenster.removeEventListener("online", beiNetz);
  }
  let schon;
  try { schon = +sessionStorage.getItem(NACHGEHOLT) || 0; } catch { schon = 1; }
  if (schon >= 1) return null;
  try { sessionStorage.setItem(NACHGEHOLT, "1"); } catch { return null; }
  const warten = Math.max(0, zuletztGeladen() + NEULADEN_ABSTAND_MS + 500 - jetzt);
  const id = fenster.setTimeout(nochmal, warten);
  return () => fenster.clearTimeout(id);
}

// M1.ba-10 (11.11.2026) · T-11 (M2.audit-transverse ; AUDIT-BUSINESS 37 #5) : la Grenze n'affiche plus le
// message JS brut (« Cannot read properties of undefined … ») dans une app en allemand. Le texte passe par
// fehlerKlartext ; un message resté non allemand devient une phrase sûre ; l'original part en console.
const WIE_DEUTSCH = /[äöüßÄÖÜ]|\b(der|die|das|nicht|bitte|wurde|keine?|ist|und|fehlgeschlagen|Fehler)\b/;
export function grenzFehlerText(fehler) {
  const roh = typeof fehler === "string" ? fehler : (fehler && typeof fehler.message === "string" ? fehler.message : "");
  try { console.warn("[Grenze] Bereich nicht geladen:", fehler); } catch { /* ohne Konsole */ }
  const klar = roh ? fehlerKlartext(fehler) : "";
  return klar && klar !== "[object Object]" && WIE_DEUTSCH.test(klar) ? klar : "Ein unerwarteter Fehler ist aufgetreten.";
}

class Grenze extends React.Component {
  constructor(props) {
    super(props);
    this.state = { fehler: null };
  }
  static getDerivedStateFromError(fehler) {
    return { fehler };
  }
  componentDidCatch(fehler) {
    // Le rechargement se décide ICI, pas au rendu : `getDerivedStateFromError`
    // doit rester pur (React l'appelle deux fois en mode strict).
    // HOTFIX NEU-LADEN : quand la page repart (ici ou par lib/neuladung.js), on montre l'attente, pas le
    // bouton ; si elle n'est pas partie au bout de 15 s (navigateur qui refuse), le texte et son bouton reviennent.
    const neuZeichnen = () => {
      this.forceUpdate();
      if (this.wecker) clearTimeout(this.wecker);
      try { this.wecker = setTimeout(() => this.forceUpdate(), 15_500); } catch { /* sans horloge */ }
    };
    if (!this.abmelden) this.abmelden = beobachteNeuladen(neuZeichnen);
    if (neuladenAngekuendigt()) neuZeichnen();
    if (versucheNeuLaden(fehler)) return;
    // APRÈS-A 09.11 : un plantage rattrapé se DIT au journal (client_fehler), plafonné et sans contenu ;
    // un chunk périmé qui se recharge, lui, ne se dit pas (ligne au-dessus : rien n'est perdu).
    // Import PARESSEUX : ce fichier est chargé par main.jsx avant la connexion, errorLog tire lib/storage.js.
    import("../modules/diagnose/errorLog.js").then((m) => m.grenzeMelden(fehler, "Grenze")).catch(() => { /* la remontée ne casse jamais le repli */ });
    // 02.10.2026 · et s il a dû renoncer, il se rattrape SEUL (planeNachholen).
    this.abbrechen = planeNachholen(fehler);
  }
  componentWillUnmount() {
    if (this.wecker) clearTimeout(this.wecker);
    if (typeof this.abmelden === "function") this.abmelden();
    if (typeof this.abbrechen === "function") this.abbrechen();
  } componentDidUpdate(vor) { if (this.state.fehler && vor.ort !== this.props.ort) this.setState({ fehler: null }); }   // 25.12.2026 (Z3) : `ort` = la page montrée ; une autre page s'ouvre, le message de la page tombée s'en va
  render() {
    const { fehler } = this.state;
    if (!fehler) return this.props.children;
    const veraltet = istVeralteterChunk(fehler), w = typeof this.props.warte === "function" ? this.props.warte({ gescheitert: !(veraltet && neuladenAngekuendigt()) }) : null; if (w) return w;   // 25.12.2026 (Ordre du Chef) : au démarrage, l'image reste ; un fichier qui manque montre le seul bouton, sans texte
    if (veraltet && neuladenAngekuendigt()) return (
      <div className="skel-karte skel-lade" aria-busy="true" data-neuladen="laeuft">
        <div className="skel skel-z lang" />
        <div className="skel skel-z mittel" />
        <span className="fns">{tt("Neue Version wird geladen …")}</span>
      </div>
    );
    const offline = veraltet && typeof navigator !== "undefined" && navigator.onLine === false;   // P014-5 : hors ligne, le module manque à cause du réseau, pas d'une version neuve — et « Neu laden » mènerait à la page d'erreur du navigateur (planeNachholen recharge au retour du réseau)
    return (
      <div className="hint" style={{ padding: 16, lineHeight: 1.6 }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>
          {veraltet
            ? tt(offline ? "Keine Verbindung — dieser Bereich wird geladen, sobald das Netz zurück ist." : "Neue Version verfügbar — dieser Bereich muss neu geladen werden.")
            : tt("Dieser Bereich konnte nicht geladen werden.")}
        </div>
        <div style={{ opacity: 0.75, marginBottom: 10 }}>
          {veraltet
            ? tt(offline ? "Nichts ist verloren." : "Die App wurde soeben aktualisiert, während dieses Fenster offen war. Nichts ist verloren.")
            : tt(grenzFehlerText(fehler))}
        </div>
        {!offline && <button className="btn-prim" onClick={() => hartNeuLaden()}>{/* 03.11. : « Neu laden » holt sicher die neue Version, in jedem Browser */}
          {tt("Neu laden")}
        </button>}
      </div>
    );
  }
}

// 05.09.2026 · LE CHARGEMENT DIT LA FORME DE CE QUI ARRIVE.
//
// Le filet d'attente était une phrase seule dans un bandeau. Un écran a
// pourtant une forme CONNUE — un titre, une ligne, un pied — et trois barres
// la disent mieux qu'un texte suspendu : l'œil sait déjà où regarder quand
// les données arrivent, et la page ne saute pas d'une hauteur de 30 px à une
// hauteur d'écran. Le MOT de la maison ne bouge pas : il reste, sous le
// squelette. Le balayage s'arrête sous `prefers-reduced-motion` (garde
// globale de styles.js) — on n'écrit donc aucun `!important` ici.
// (Le squelette n'est PAS extrait en composant nommé : ce fichier exporte
//  déjà `versucheNeuLaden` et `faul`, et un composant de plus lui coûterait
//  le rechargement à chaud — react-refresh/only-export-components.)

/** Un écran chargé à la demande, protégé. */
export function faul(lade, { still = false, warte = null } = {}) {   // audit2 F2 : `still` — même filet (Grenze, rechargement du chunk), sans gabarit d'attente (pièce d'un écran déjà posé, fenêtre en portail)
  // EXT-08b (28.10.2026) : `F.vorladen()` charge le module SANS le poser. Une
  // instance montée ensuite le rend tout de suite, sans Suspense — c'est ce
  // qui permet de le poser PENDANT `beforeprint` (sichtbarDruck.js) : un
  // Suspense ne montrerait que son gabarit sur le papier. Le chemin se choisit
  // au montage de chaque instance : une saisie en cours n'est jamais remontée.
  let fertig = null; let unterwegs = null; const Gezeigt = ({ merke }) => { React.useLayoutEffect(() => { merke.current = true; }, [merke]); return null; };   // PR-gf-l-02 : un seul téléchargement partagé (lazy + vorladen) ; `Gezeigt` note que le contenu sous Suspense est posé
  // R3.4 (U6) : un module livré vide devient une erreur de chunk périmé.
  const nachladen = () => unterwegs || (unterwegs = ladeMitNachladen(lade, { importieren: (u) => import(/* @vite-ignore */ u) }).catch((e) => { unterwegs = null; throw e; })); const L = React.lazy(() => Promise.resolve().then(nachladen).then(modulGeliefert));   // K4-MA-SPINNER (Hotfix 15) : Chunk-Fehler (404 nach Deploy, alter SW) → EINMAL mit Cache-Bust nachladen, sonst Fehlertext der Grenze ; ein Chunk ohne Antwort → LadeWache
  const F = (props) => {
    const [direkt, setDirekt] = React.useState(() => fertig); const [gezeigt] = React.useState(() => { const g = { current: false }; if (!fertig) F.vorladen().then(() => { if (!g.current && fertig) setDirekt(() => fertig); }, () => { /* l'échec passe par React.lazy et la Grenze */ }); return g; });   // PR-gf-l-02 : fichier arrivé, gabarit encore là → l'écran se pose par un état ordinaire, sans les 300 ms que React impose à un Suspense déjà retombé ; contenu déjà posé (`Gezeigt`) : on n'y touche pas, pas de remontage. useState seul : des bancs appellent F hors rendu
    return (
    <Grenze warte={warte && ((stand) => warte({ ...props, ...stand }))}>{direkt ? React.createElement(direkt, props) : (
      <React.Suspense fallback={warte ? warte(props) : still ? null : <LadeWache kompakt>
        <div className="skel-karte skel-lade" aria-busy="true">
          <div className="skel skel-z lang" />
          <div className="skel skel-z mittel" />
          <div className="skel skel-z kurz" />
          <span className="fns">{tt("Wird geladen …")}</span>
        </div></LadeWache>}>
        <L {...props} /><Gezeigt merke={gezeigt} />
      </React.Suspense>)}
    </Grenze>
    );
  };
  F.vorladen = () => nachladen().then(modulGeliefert)
    .then((m) => { fertig = m.default; return m; });
  return F;
}

faul.Grenze = Grenze; export default faul; import { appTorSetzen } from "../modules/v2/kern/appTor.js"; appTorSetzen({ faul, h: React.createElement });   // A61 (QUELLEN) : déposé pour la V2 (kern/appFaul.js), qui n'importe plus ce fichier — ni react : le kern reste sans paquet (kern.test « kein Paket »)
