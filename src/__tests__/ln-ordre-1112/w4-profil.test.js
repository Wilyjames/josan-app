// ============================================================
//  LN-ORDRE · WAGON W4a (12.11.2026) — CHAQUE PROFIL SON ÉCRAN.
//  Interrupteur `ln:ordre_profil` ("an"), AUS par défaut. Concept :
//  docs/ln-ordre/KONZEPT.md §3. Les droits se lisent à la matrice
//  (darfSchreiben), jamais par un nom de rôle recopié : le banc prend un
//  profil qui a `ln` et un profil qui voit l'écran SANS `ln`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import { emptyBlock } from "../../lib/woche.js";
import { darfSchreiben, ansichtenVon, ALLE_PROFILE } from "../../lib/roles.js";
import { lnOrdreProfilAn, lnOrdreProfilSetzen, LN_ORDRE_PROFIL_SCHALTER } from "../../modules/ln/lnOrdre.js";
import LnManagementView from "../../modules/ln/components/LnManagementView.jsx";
import { lmvQuelle } from "../../modules/ln/__tests__/_ln-struktur-a.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs

const TAG = "09.11-15.11";
function woche() {
  const b = emptyBlock();
  b.addr = "Adresse-A";
  for (let d = 0; d < 5; d++) { b.titles[d] = "Baustelle-A"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde-A", anr: "A-0001" }; }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? "MA-1" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date("2026-11-09T00:00:00.000Z").toISOString(), blocks: [b] };
}
const EINGEREICHT = { [`${TAG}|0|0`]: { st: "hochgeladen", quelle: "sakra", wer: "MA-1", fileId: "f-ln", fname: "LN-A.pdf", ts: "2026-11-10T09:00:00.000Z" } };
const rendre = (drole) => {
  const w = woche();
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(LnManagementView, { data: { weeks: [w], stammdaten: { mitarbeiter: [{ id: "ma-1", name: "MA-1" }] } },
      week: w, wi: 0, lnState: EINGEREICHT, setLnState: () => {}, updateWeek: () => {}, msgs: [], setMsgs: () => {},
      toast: () => {}, akteur: "LN-Management", drole, lnZiel: { key: `${TAG}|0|0`, t: 1 } })));
};
const MIT_LN = ALLE_PROFILE.find((p) => ansichtenVon(p).includes("ln") && darfSchreiben("ln", p));
const OHNE_LN = ALLE_PROFILE.find((p) => ansichtenVon(p).includes("ln") && !darfSchreiben("ln", p) && darfSchreiben("ln_anforderung", p));
const LN_GESTEN = ['data-anker="ln.ln-management.akzeptieren"', 'data-anker="lnb-ablehnen"', 'data-anker="lnb-box-neu-zuordnen"'];

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });
afterEach(() => lnOrdreProfilSetzen(null));

describe("W4a · un geste refusé par la porte n'est plus offert (sous AN)", () => {
  it("AUS par défaut, nom du runbook ; le banc a ses deux profils", () => {
    lnOrdreProfilSetzen(null);
    expect(lnOrdreProfilAn()).toBe(false);
    expect(LN_ORDRE_PROFIL_SCHALTER).toBe("ln:ordre_profil");
    expect(readFileSync("docs/schalter/ln-ordre-profil.md", "utf8")).toContain("ln:ordre_profil");
    expect(MIT_LN, "un profil avec `ln`").toBeTruthy();
    expect(OHNE_LN, "un profil qui voit l'écran sans `ln` mais réclame (ln_anforderung)").toBeTruthy();
  });
  it("AUS : les deux profils voient les gestes de décision (l'écran d'hier)", () => {
    lnOrdreProfilSetzen(false);
    for (const p of [MIT_LN, OHNE_LN]) { const h = rendre(p); for (const g of LN_GESTEN) expect(h, `${p} ${g}`).toContain(g); }
  });
  it("AN : le profil avec `ln` garde tout ; le profil sans `ln` ne voit plus Akzeptieren / Ablehnen / Neu zuordnen", () => {
    lnOrdreProfilSetzen(true);
    const mit = rendre(MIT_LN);
    for (const g of LN_GESTEN) expect(mit, `${MIT_LN} ${g}`).toContain(g);
    const ohne = rendre(OHNE_LN);
    for (const g of LN_GESTEN) expect(ohne, `${OHNE_LN} ${g}`).not.toContain(g);
    expect(ohne, "la carte reste lisible").toContain("Baustelle-A");
  });
  it("la règle suit la porte du dépôt : défaut `ln`, exceptions `dateien` (lu dans le code)", () => {
    const repo = readFileSync("src/modules/ln/managementRepository.js", "utf8");
    expect(repo).toMatch(/je: \{ lnHochladen: "dateien", boxManuellZuordnen: "dateien", dateiLoeschen: "dateien"/);
    const src = lmvQuelle();
    expect(src).toContain('{zeigDateien && <button className="linkbtn del" onClick={() => dateiLoeschenFragen(e)}');
    expect(src).toContain('{zeigDateien && <button className="btn-mini" data-anker="lnb-box-manuell"');
    expect(src).toContain('{zeigLn && <button className="btn-mini green" data-anker="lnb-box-akzeptieren"');
    expect(src).not.toMatch(/\{zeig(Ln|Dateien) && <button className="btn-mini" data-anker="lnb-ln-anfordern"/);   // « LN anfordern » reste au Teamleiter
  });
});
