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
import { createElement, useEffect, useState } from "react";
import { faul } from "../../components/FaulerBildschirm.jsx";
import LadeWache from "../../components/LadeWache.jsx";
import { TOR } from "../../lib/oeffnungVorab.js";
import { startAnsicht } from "../../lib/roles.js";
import { aufAkteur } from "../../lib/verlauf.js";
import Warten from "./teile/Warten.jsx";
import { wilyPlattformAn, wilyStartseiteAn } from "./schalter.js";

export { wilyPlattformAn, wilyStartseiteAn, WILY_PLATTFORM_SCHALTER, WILY_STARTSEITE_SCHALTER } from "./schalter.js";

const Plattform = faul(() => import("./Plattform.jsx"));

/** Le cadre et le champ de Wily, ENSEMBLE : l'écran se pose une seule fois, entier (sinon : le cadre, puis le champ, puis un saut).
 *  Un téléchargement tombé ne retient rien : l'écran se monte quand même, et `faul` réessaie et dit ce qui manque. */
let bereit = false, laeuft = null;
const bereiten = (Feld) => laeuft || (laeuft = Promise.all([Plattform.vorladen(), Feld && Feld.vorladen ? Feld.vorladen() : null])
  .then(() => { bereit = true; }, () => { laeuft = null; }));

/** L'app s'ouvre sur un lien (Mail, Glocke) : « Start », page d'accueil, n'est monté qu'un instant avant la page demandée — rien ne part pour lui,
 *  et sa nuit ne se montre pas. */
const HEIM = /^\/(assistent\/?)?$/, KURZ = 150;
let link = typeof location === "object" && !HEIM.test(location.pathname);

function WilyAn({ Feld, ...props }) {
  const [da, sag] = useState(() => bereit || !!props.startText);   // une question apportée d'ailleurs : la conversation, sans la scène
  const [nurKurz, bleibt] = useState(() => link && wilyStartseiteAn());
  useEffect(() => {
    link = false; if (!nurKurz) return undefined;
    const uhr = setTimeout(() => bleibt(false), KURZ); return () => clearTimeout(uhr);
  }, [nurKurz]);
  useEffect(() => { if (da || nurKurz) return undefined; let lebt = true; bereiten(Feld).then(() => { if (lebt) sag(true); }); return () => { lebt = false; }; }, [da, nurKurz, Feld]);
  if (nurKurz) return null;
  return da ? createElement(Plattform, { Feld, ...props }) : createElement(LadeWache, { kompakt: true }, createElement(Warten));
}

export function WilyTor({ Feld, ...props }) {
  return wilyPlattformAn() ? createElement(WilyAn, { Feld, ...props }) : createElement(Feld, props);
}

/** « Start » est la première page de l'app (josan:wily_startseite_1224) : le cadre et le champ partent dès que la personne et les clés sont
 *  lues, pendant que l'app attend encore ses données. Un compte sans profil de bureau, une autre page d'arrivée, une clé éteinte : rien. */
export function wilyStartVorab(Feld, { karte = () => import("../../data/backendFlag.js").then((m) => m.appConfigAbwarten()), poste = () => TOR.drole, akteur = aufAkteur, ort = () => location.pathname, los = () => bereiten(Feld) } = {}) {
  let getan = false;
  const pruefen = async (drole) => {
    if (!drole || getan) return false;
    try {
      await karte();
      if (getan || !wilyStartseiteAn() || startAnsicht(drole) !== "assistent" || !HEIM.test(ort())) return false;
      getan = true; await los(); return true;
    } catch { return false; }
  };
  akteur((a) => { pruefen(a && a.drole); });
  return pruefen(poste());
}
