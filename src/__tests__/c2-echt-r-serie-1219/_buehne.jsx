// C2-ECHT-R-SERIE (I161) — la scène commune : les VRAIS écrans V2 rendus (react-dom/server) sur un état déposé dans
// appStand, clé concept:v2_echte_daten_1217 « an » (chaîne) et toutes les clés V2 lues par src/ à « an ».
// Porte A61 remplie explicitement (faul / hatRecht / meineProfile, comme b0c9bbfc60) ; aucune requête, aucune écriture.
// Trois scènes par exigence : ECHT (données réelles simulées dans le LECTEUR → la vraie valeur à l'écran), FEHLT (source
// manquante → « nicht gelesen », 0 [data-v2-kopie]), KOPIE (clé echte_daten absente : l'écran rend sa copie → le même
// contrôle DOIT être rouge). Ce fichier n'ouvre ni n'importe aucun fichier de paie.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as FAUL from "../../components/FaulerBildschirm.jsx";
import * as RECHTE from "../../lib/rechte.js";
import * as FIXSICHT from "../../lib/fixProfileSicht1216.js";
import * as TOR from "../../modules/v2/kern/appTor.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appStandMelden, appStandTeilMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { alsProfil } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { c2Schluessel } from "../c2-sans-kopie-1219/schluessel.js";
import { V2LageKopf } from "../../modules/v2/ansicht/V2LageKopf.jsx";
import { V2LageVoll } from "../../modules/v2/ansicht/lage/V2LageVoll.jsx";
import { V2WochenplanBand } from "../../modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "../../modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "../../modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "../../modules/v2/ansicht/V2Krise.jsx";
import { V2Steuerung, V2Modi } from "../../modules/v2/ansicht/zwilling/V2Zwilling.jsx";

export const ECHT = "concept:v2_echte_daten_1217";
// Porte A61 : le chargement paresseux de l'app (faul), les droits et la vue des profils, posés comme l'app les pose.
export const A61 = { faul: typeof FAUL.faul, hatRecht: Object.keys(RECHTE).length, meineProfile: Object.keys(FIXSICHT).length };
if (typeof TOR.appTorTeil("faul") !== "function") TOR.appTorSetzen({ faul: FAUL.faul });
export const faulImTor = () => typeof TOR.appTorTeil("faul");

export const SCHIRME = {
  lage: (heute) => h(V2LageKopf, { daten: null, faelle: [], heute }),
  lageVoll: (heute) => h(V2LageVoll, { daten: null, faelle: [], heute, onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand), dossier: () => h(V2Dossier), vergleich: () => h(V2Vergleich), krise: () => h(V2Krise),
  steuerung: () => h(V2Steuerung, { tabs: [], zuTab: () => {}, onGehZu: () => {} }), modi: () => h(V2Modi),
};
// Les marques de la Kopie (reprises du banc I159, sans-kopie-1219.test.js).
export const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "14.12.2026, 18:00",
  "Baustelle A", "Baustelle B", "Tor 5", "k-fakt", "k-prog", "k-s-", "Übung (fiktiv)", "(erfunden)", "Übungsannahme", "Gerechnet auf einer Kopie",
  "data-v2-erfunden", "data-v2-simulation"];

let KARTE_AN = null;
export function karte(an = true) {
  if (!KARTE_AN) KARTE_AN = { ...Object.fromEntries(c2Schluessel().map((k) => [k, "an"])), [ECHT]: "an", "fix:v2_sans_kopie_1219": "an" };
  const k = an ? KARTE_AN : Object.fromEntries(Object.entries(KARTE_AN).filter(([x]) => x !== ECHT));
  _readFromFuerBank(k); schalterLeserSetzen(() => k);
  return k;
}
export const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
export const kopieMarken = (html) => KOPIE_SPUR.filter((m) => html.includes(m));

/** Rend un écran sur un état : { html, text }. `stand` null = rien déposé. `an` = clé echte_daten « an ». */
//  Les parts (Unterkünfte, Vertretungsplan, Fuhrpark…) passent par appStandTeilMelden, comme leurs hôtes dans l'app.
//  `gemeldet` = minute epoch à laquelle le relais a reçu les sources (défaut : maintenant).
const TEIL = ["fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen", "vertretungsplan"];
export function zeigen(schirm, stand, { an = true, heute = "2026-12-16", profil = "chefin", gemeldet = null } = {}) {
  alsProfil(profil);
  karte(an);
  _appStandLeeren();
  const jetzt = gemeldet == null ? undefined : () => gemeldet;
  if (stand) {
    appStandMelden(stand, { an: () => true, ...(jetzt ? { jetzt } : {}) });
    const teil = Object.fromEntries(TEIL.filter((k) => stand[k] !== undefined).map((k) => [k, stand[k]]));
    if (Object.keys(teil).length) appStandTeilMelden(teil, { an: () => true, ...(jetzt ? { jetzt } : {}) });
  }
  const html = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, SCHIRME[schirm](heute)));
  return { html, text: text(html) };
}
export function aufraeumen() { _appStandLeeren(); schalterLeserSetzen(null); _readFromFuerBank(null); }
