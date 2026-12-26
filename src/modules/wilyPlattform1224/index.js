// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA PORTE (clé josan:wily_plattform_1224, schalter.js).
//  L'hôte (legacy/App.jsx, vue « assistent ») écrit `<WilyTor Feld={AssistentFrage} gross … />` là où il écrivait
//  `<AssistentFrage gross … />` : mêmes props, même `key`.
//   · clé éteinte : `<Feld {...props} />` — le composant de l'hôte lui-même, l'écran d'hier à l'octet près ; rien de la
//     plateforme n'est téléchargé ;
//   · clé allumée : le cadre (Plattform.jsx), chargé à la demande avec ses pièces (Kopf, Inhalt), autour du même `Feld` ; tant que
//     les deux ne sont pas là, la nuit et ses places vides (teile/Warten.jsx) : rien ne bouge quand l'écran se pose.
//  `Feld` est donné par l'hôte (son `AssistentFrage` chargé à la demande) : un seul chargement, celui d'hier, partagé avec le
//  tiroir et le Wochenplan. Ce fichier reste petit — il voyage avec la coque.
// ============================================================
import { createElement, useEffect, useRef, useState } from "react";
import { faul } from "../../components/FaulerBildschirm.jsx";
import LadeWache from "../../components/LadeWache.jsx";
import { ortAusAdresse } from "../../lib/navigation/adresse.js";
import { TOR } from "../../lib/oeffnungVorab.js";
import { lageZeigt, wilyKommt } from "../../lib/nachDerLage.js";
import { startAnsicht } from "../../lib/roles.js";
import { fragenAn } from "../../lib/assistent/wissen/fragen/schalter.js";
import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js";
import { aufAkteur } from "../../lib/verlauf.js";
import Warten from "./teile/Warten.jsx"; import { sofortLaden } from "./sofortTor1226.js";
import { lichtRufen } from "./teile/lichtRuf.js";
import { wilyPlattformAn, wilyStartseiteAn } from "./schalter.js";

export { wilyPlattformAn, wilyStartseiteAn, WILY_PLATTFORM_SCHALTER, WILY_STARTSEITE_SCHALTER } from "./schalter.js";

const Plattform = faul(() => import("./Plattform.jsx"));

/** Le cadre et le champ de Wily, ENSEMBLE : l'écran se pose une seule fois, entier (sinon : le cadre, puis le champ, puis un saut).
 *  Un téléchargement tombé ne retient rien : l'écran se monte quand même, et `faul` réessaie et dit ce qui manque. */
let bereit = false, laeuft = null;
const bereiten = (Feld) => (lichtRufen(), laeuft) || (laeuft = sofortLaden().then(() => Promise.all([Plattform.vorladen(), Feld && Feld.vorladen ? Feld.vorladen() : null]))
  .then(() => { bereit = true; }, () => { laeuft = null; }));

/** Le champ est là ; pour RÉPONDRE, Wily lit encore son catalogue (0,36 Mo). Il passe devant les autres écrans du bureau (4 Mo) : à 400 kbit/s, il arrivait au milieu d'eux. */
const antwortBereit = () => (fragenAn() ? fragenTuerLaden() : Promise.resolve());

/** L'app s'ouvre sur un lien (« Link kopieren » et la ville : `/?ort=…` ; un code QR : `?mat=`, `?fz=`) : « Start », page d'accueil, n'est monté qu'un instant
 *  avant la page demandée — rien ne part pour lui, et sa nuit ne se montre pas. Un chemin seul n'est pas un lien : au démarrage il redevient l'accueil
 *  (lib/startAnsicht.js) ; l'adresse se lit donc au premier dessin, après lui, jamais au chargement de ce fichier. */
const KURZ = 150, FELD_BLICKE = 600;
const anderswo = (ort) => { try { const q = new URLSearchParams(ort.search || ""), a = ortAusAdresse(ort); return q.has("mat") || q.has("fz") || (!!a && a.view !== "assistent"); } catch { return false; } };
let link = null;

function WilyAn({ Feld, ...props }) {
  const [da, sag] = useState(() => bereit || !!props.startText);   // une question apportée d'ailleurs : la conversation, sans la scène
  const [nurKurz, bleibt] = useState(() => { if (link === null) link = wilyStartseiteAn() && anderswo(globalThis.location); return link; });
  useEffect(() => {
    link = false; if (!nurKurz) return undefined;
    const uhr = setTimeout(() => bleibt(false), KURZ); return () => clearTimeout(uhr);
  }, [nurKurz]);
  useState(() => { if (!da && !nurKurz) wilyKommt(); });   // dès le premier dessin, avant les effets de l'app : au rechargement elle est montée avant que wilyStartVorab ait lu les clés, et ce qui « attend Wily » partait devant lui (0,7 Mo, 6 s à 400 kbit/s)
  const vorfeld = useRef(null); if (!vorfeld.current) vorfeld.current = { text: "", gesendet: false, fokus: false };   // ce que la personne écrit pendant que Wily arrive (Warten.jsx) ; parti avec cet écran, jamais gardé
  useEffect(() => { if (da || nurKurz) return undefined; let lebt = true; bereiten(Feld).then(() => { if (lebt) sag(true); }); return () => { lebt = false; }; }, [da, nurKurz, Feld]);
  useEffect(() => {   // le vrai champ est à l'écran, pas seulement le cadre : la feuille entière (371 Ko) arrive encore entre les deux. Un champ qui ne vient pas (écran tombé) ne retient rien longtemps
    if (!da) return undefined;
    let uhr = 0, noch = FELD_BLICKE; const sehen = () => { if (document.getElementById("assistent-eingabe") || noch-- <= 0) antwortBereit().then(lageZeigt, lageZeigt); else uhr = setTimeout(sehen, 100); };
    sehen(); return () => clearTimeout(uhr);
  }, [da]);
  if (nurKurz) return null;
  return da ? createElement(Plattform, { Feld, vorfeld: vorfeld.current, ...props }) : createElement(LadeWache, { kompakt: true }, createElement(Warten, { vorfeld: vorfeld.current, welt: props.welt, kontext: props.kontext, sprache: props.sprache }));
}

/** Le reste de l'app attend la première page (lib/nachDerLage.js) : elle est là, ou la personne est partie ailleurs → il part. Sans la plateforme, l'écran d'hier compte dès qu'il est monté. */
export function WilyTor({ Feld, ...props }) {
  const an = wilyPlattformAn();
  useEffect(() => { if (!an) lageZeigt(); return lageZeigt; }, [an]);
  return an ? createElement(WilyAn, { Feld, ...props }) : createElement(Feld, props);
}

/** « Start » est la première page de l'app (josan:wily_startseite_1224) : le cadre et le champ partent dès que la personne et les clés sont
 *  lues, pendant que l'app attend encore ses données. Un compte sans profil de bureau, un lien vers une autre page, une clé éteinte : rien. */
export function wilyStartVorab(Feld, { karte = () => import("../../data/backendFlag.js").then((m) => m.appConfigAbwarten()), poste = () => TOR.drole, akteur = aufAkteur, ort = () => location, los = () => bereiten(Feld) } = {}) {
  // l'app retire `?ort=`, `?mat=`, `?fz=` de l'adresse dès qu'elle les a lus, souvent avant les clés : le lien se retient ici, tout de suite (un chemin seul n'en est pas un)
  const alsLink = (() => { try { const o = ort(); return /[?&](?:ort|mat|fz)=/.test(o.search || "") && anderswo(o); } catch { return false; } })();
  let getan = false;
  const pruefen = async (drole) => {
    if (!drole || getan) return false;
    try {
      await karte();
      if (getan || !wilyStartseiteAn() || startAnsicht(drole) !== "assistent" || alsLink || anderswo(ort())) return false;
      getan = true; wilyKommt(); await los(); return true;
    } catch { return false; }
  };
  akteur((a) => { pruefen(a && a.drole); });
  return pruefen(poste());
}
