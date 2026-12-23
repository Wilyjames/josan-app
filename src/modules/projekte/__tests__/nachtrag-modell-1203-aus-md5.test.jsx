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
// 04.12.2026 (tour 3) · int15 #10, demande et accord de M3 (13:42Z) : le titre « LV & Lose » prend la tuile d'icône et les
// capitales des autres cartes — le rendu change EXPRÈS, les 32 empreintes de LvLosePanel sont regelées (clé éteinte :
// 3336b157… → aed5a10d… ; Tracker allumé : les 8 vues, mêmes chiffres). Aucune borne relevée ; les 4 « register » inchangées.
// 13.12.2026 · Q10 (accessibilité, ordre Z1) : c7a85cb55b donne au bouton ✕ du NT-Antrag (TrackerAntrag.jsx:80) un nom
// accessible — diff exact : `data-testid="nt-antrag-zu" onClick=` → `data-testid="nt-antrag-zu" aria-label={tt("Schließen")} onClick=`.
// Tracker ALLUMÉ seulement, « antrag » (2 empreintes) regelé par M11_MD5_AUSGABE (4074b7e8… → 7b13381c…). Preuve : le
// même rendu SANS cet attribut redonne les 36 empreintes de BASE à l'octet. Clé du modèle éteinte, Tracker éteint : inchangés.
// 23.12.2026 (C2-BAUSTELLE-GANZ) : la colonne « Offen » ne compte que les Nachträge beantragt ; elle le dit (« Beantragt », « Beantragt netto »).
// Un Entwurf de 284 € se lisait « noch offen » en haut et « Offen 0 » ici. Seules les 4 empreintes « register » changent.
const BASE = {
  "lv t=false f=false cockpit": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=false alarm": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=false lose": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=false parameter": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=false lv": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=false los:los_010": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=false los:los_013": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=false antrag": "aed5a10de4fea4f08793b34958fcc6e4",
  "register t=false f=false": "16e299b3c357c8603086bdeecec5c2b1",
  "lv t=false f=true cockpit": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=true alarm": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=true lose": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=true parameter": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=true lv": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=true los:los_010": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=true los:los_013": "aed5a10de4fea4f08793b34958fcc6e4",
  "lv t=false f=true antrag": "aed5a10de4fea4f08793b34958fcc6e4",
  "register t=false f=true": "16e299b3c357c8603086bdeecec5c2b1",
  "lv t=true f=false cockpit": "2a9595b5fec7ea52e6f5ac7d537b563a",
  "lv t=true f=false alarm": "9ce9637fa9aee6a309d73121159d758c",
  "lv t=true f=false lose": "c0e5662f5bba12834fa2c0e8dd410c20",
  "lv t=true f=false parameter": "c1b8ba9c4d4ee5eef2b09d8cb50f1430",
  "lv t=true f=false lv": "5063c8cbd2a52b2fde399502d4c8ee80",
  "lv t=true f=false los:los_010": "5c827d8e9822595012851743632f9f4d",
  "lv t=true f=false los:los_013": "81051f2263000ca27fe342490cc482e2",
  "lv t=true f=false antrag": "937c5b6a14cddfc6bdfdd93f4331bf2b",
  "register t=true f=false": "16e299b3c357c8603086bdeecec5c2b1",
  "lv t=true f=true cockpit": "2a9595b5fec7ea52e6f5ac7d537b563a",
  "lv t=true f=true alarm": "9ce9637fa9aee6a309d73121159d758c",
  "lv t=true f=true lose": "c0e5662f5bba12834fa2c0e8dd410c20",
  "lv t=true f=true parameter": "c1b8ba9c4d4ee5eef2b09d8cb50f1430",
  "lv t=true f=true lv": "5063c8cbd2a52b2fde399502d4c8ee80",
  "lv t=true f=true los:los_010": "5c827d8e9822595012851743632f9f4d",
  "lv t=true f=true los:los_013": "81051f2263000ca27fe342490cc482e2",
  "lv t=true f=true antrag": "937c5b6a14cddfc6bdfdd93f4331bf2b",
  "register t=true f=true": "16e299b3c357c8603086bdeecec5c2b1",
};
// 13.12.2026 (t7, décision Z1) · Q10 a11y c7a85cb55b : le bouton ✕ du NT-Antrag (TrackerAntrag.jsx:80, data-testid « nt-antrag-zu »)
// reçoit aria-label="Schließen" — un attribut, rien d'autre (diff de rendu vérifié contre la prod 26c651ae57) ; les 2 empreintes
// « antrag » sous Tracker ALLUMÉ regelées par M11_MD5_AUSGABE (lv t=true f=false ; lv t=true f=true). Tracker éteint : à l'octet.
// 23.12.2026 (P1-PROJEKTE) : 6 empreintes sous Tracker allumé (alarm, los:*) regelées — Mengen écrites « 2.520 » partout et « – » au lieu de
// « 0 » pour un LN jamais payé ; prouvé : trackerDaten.js, TrackerLos.jsx et TrackerAlarm.jsx d'avant remis, les 36 d'hier reviennent.
// Même jour, lot 3 : les 2 empreintes « antrag » (« 1.260 » au lieu de « 1260 ») ; TrackerAntrag.jsx d'avant remis, elles reviennent.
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
