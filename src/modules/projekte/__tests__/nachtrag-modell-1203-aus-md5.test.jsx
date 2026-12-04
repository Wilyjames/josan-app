// NACHTRAG-MODELL-1203 (M11) — AUS = l'app d'hier À L'OCTET : paires md5. Chaque rendu ci-dessous (clé
// projekte:nachtrag_modell_1203 ÉTEINTE ; Tracker éteint puis allumé ; projet avec et sans le drapeau ; chaque onglet,
// le NT-Antrag ouvert, le registre T51) a été joué sur la PROD @75379f8d45 : son empreinte y est gelée (BASE).
// Données inventées (fixtures/t51-vier-lose.js). Pour regénérer BASE : M11_MD5_AUSGABE=1, sur la prod.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createHash } from "node:crypto";
let TRACKER = false;
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => (k === "projekte:nachtrag_tracker" ? TRACKER : false) }));
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import TrackerRegister from "../components/TrackerRegister.jsx";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";

const md5 = (s) => createHash("md5").update(s).digest("hex");
const daten = () => ({ reg: [], zuordnung: {}, nachtraege: register() });
const neu = { darfEntscheiden: true, drole: "master", darfLeitung: true };   // props neuves : la prod les ignore
const lv = (projekt, extra) => { queryClient.setQueryData(["projekte", "lv-rechnungen"], daten()); return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={projekt} darf darfNachtrag {...neu} {...extra} /></QueryClientProvider>); };
const FAELLE = [];
for (const tracker of [false, true]) for (const flagge of [false, true]) {
  const projekt = () => ({ ...vierLose(), ...(flagge ? { nachtragModell: true } : {}) });
  for (const r of ["cockpit", "alarm", "lose", "parameter", "lv", "los:los_010", "los:los_013"]) FAELLE.push([`lv t=${tracker} f=${flagge} ${r}`, tracker, () => lv(projekt(), { reiterStart: r })]);
  FAELLE.push([`lv t=${tracker} f=${flagge} antrag`, tracker, () => lv(projekt(), { antragStart: "los_011" })]);
  FAELLE.push([`register t=${tracker} f=${flagge}`, tracker, () => renderToStaticMarkup(<TrackerRegister projekt={projekt()} nachtraege={register()} />)]);
}
// 04.12.2026 (soir) · PROJEKT-FORMAT-1204, M3 « PAS POSABLE » points 2-3 : en-têtes COURTS du registre (libellé entier en
// title + data-lbl), bouton de détail par ligne, résumé au téléphone — les 4 empreintes « register » regelées (d88bc083… → 47cc2e86…).
// 04.12.2026 (soir) · M3 point a (vue Los) : titre sans « ■ » ni majuscules, axe en « T€ », Tabelle en bouton — sous le Tracker
// ALLUMÉ seulement, « cockpit » et « antrag » regelés (24267052… → ade6d4c5…, 5fe50807… → 3f628143…). Tracker éteint : à l'octet.
// 04.12.2026 (tour 2b) · M3 point 9 : TrackerLos montre 6 tuiles clés + une ligne de méta (Monate ab Start à 1 décimale) —
// Tracker ALLUMÉ seulement, « los:los_010 » et « los:los_013 » regelés (caa6070e… → 4a619638…, 777668d1… → 894a3bb1…).
// 04.12.2026 (tour 2b) · accord M3 : au téléphone chaque Los du Cockpit est replié (bouton « Los anzeigen · % Rest · Alarme ») —
// Tracker ALLUMÉ seulement, « cockpit » et « antrag » regelés (ade6d4c5… → 07e1709c…, 3f628143… → 27f612e6…).
// 04.12.2026 · PROJEKT-FORMAT-1204 (hotfix de MISE EN FORME demandé par M3, propriétaire) : le registre du Tracker
// (TrackerRegister) change de forme — étiquettes data-lbl, sous-titres, barre de filtres — sans un chiffre de plus ni de
// moins (t51-w3-register vert) ; ses 4 empreintes « register » sont regelées sur la branche m11/projekt-format-1204. Les
// 32 rendus de LvLosePanel (clé du modèle ÉTEINTE) restent ceux de la prod @75379f8d45, à l'octet — SAUF, sous le Tracker
// allumé (t=true), « cockpit » et « antrag » (4 empreintes) : le dessin du Cockpit (TrackerKurve) écarte ses étiquettes de
// fin de courbe (13 px) et la table « Lose im Vergleich » porte ses data-lbl ; mêmes chiffres. Tracker éteint : à l'octet.
const BASE = {
  "lv t=false f=false cockpit": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=false alarm": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=false lose": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=false parameter": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=false lv": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=false los:los_010": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=false los:los_013": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=false antrag": "3336b1577a95f4429ebd7da50b4d5894",
  "register t=false f=false": "47cc2e8636541e13b28e2c21d595a196",
  "lv t=false f=true cockpit": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=true alarm": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=true lose": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=true parameter": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=true lv": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=true los:los_010": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=true los:los_013": "3336b1577a95f4429ebd7da50b4d5894",
  "lv t=false f=true antrag": "3336b1577a95f4429ebd7da50b4d5894",
  "register t=false f=true": "47cc2e8636541e13b28e2c21d595a196",
  "lv t=true f=false cockpit": "07e1709c60af06ec2bfe344c3dbe0720",
  "lv t=true f=false alarm": "16bf2887770633329c3bdd0b000e711a",
  "lv t=true f=false lose": "29b7af331df90a9dc4dd9b8ad6775a6b",
  "lv t=true f=false parameter": "b47fc785188535482947b780dd00eeaf",
  "lv t=true f=false lv": "1f1fe3c1d5c3caf23b2c7c59952288e1",
  "lv t=true f=false los:los_010": "4a6196387d4c0bf09f2456547c2743f7",
  "lv t=true f=false los:los_013": "894a3bb193adecef78e032b1be2b9884",
  "lv t=true f=false antrag": "27f612e66659e9e1781042ad32e9380e",
  "register t=true f=false": "47cc2e8636541e13b28e2c21d595a196",
  "lv t=true f=true cockpit": "07e1709c60af06ec2bfe344c3dbe0720",
  "lv t=true f=true alarm": "16bf2887770633329c3bdd0b000e711a",
  "lv t=true f=true lose": "29b7af331df90a9dc4dd9b8ad6775a6b",
  "lv t=true f=true parameter": "b47fc785188535482947b780dd00eeaf",
  "lv t=true f=true lv": "1f1fe3c1d5c3caf23b2c7c59952288e1",
  "lv t=true f=true los:los_010": "4a6196387d4c0bf09f2456547c2743f7",
  "lv t=true f=true los:los_013": "894a3bb193adecef78e032b1be2b9884",
  "lv t=true f=true antrag": "27f612e66659e9e1781042ad32e9380e",
  "register t=true f=true": "47cc2e8636541e13b28e2c21d595a196",
};
// Horloge figée au jour où BASE fut gelé (03.12.2026) : le rendu « antrag » porte la date du jour — sans elle, le banc
// rougit chaque nouveau jour sans qu'aucun octet de code ne change (constaté le 04.12 : prod @e379d421f4 et branche identiques 36/36).
beforeEach(() => { queryClient.clear(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-03T12:00:00+01:00")); });
afterEach(() => vi.useRealTimers());
describe("AUS : paires md5 prod ↔ branche", () => {
  it(`${FAELLE.length} rendus`, async () => {
    const ist = {};
    for (const [name, t, f] of FAELLE) { TRACKER = t; queryClient.clear(); ist[name] = md5(f()); }
    if (process.env.M11_MD5_AUSGABE) { (await import("node:fs")).writeFileSync(process.env.M11_MD5_AUSGABE, JSON.stringify(ist, null, 1)); return; }
    expect(ist).toEqual(BASE);
  });
});
