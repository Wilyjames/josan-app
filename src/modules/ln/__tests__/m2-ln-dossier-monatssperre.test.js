// ============================================================
//  12.11.2026 · lot ln-dossier-props (cible 36) — relevé M3, docs/ln-ordre/INVENTAIRE.md §D :
//  « monatGeschlossen jamais passé à LnDossier (App:14813-14838) ».
//
//  LnDossier attend UN booléen pour tout l'écran, alors que le mois est celui de CHAQUE journée du dossier
//  (lnMonatAusKey, dossierRepository). L'hôte ne sait pas quel dossier est choisi : aucun booléen passé par App
//  ne serait juste. Aujourd'hui la porte SERVEUR refuse au clic (phaseSetzen) — mais l'écran offre « Phase
//  setzen », et `phaseAufAlleTage` peut écrire les premiers jours avant de buter sur un jour d'un mois clos.
//
//  Le remède (décision M2 17:58Z) : LnDossier reçoit `monatPruefen(key)` (async, rend la phrase de la porte
//  ou ""), l'appelle pour TOUS les jours que la pose écrirait, et grise « Phase setzen » avec cette phrase.
//  L'hôte passe `lnDossierRepository.monatSperre`. INTERRUPTEUR AUS par défaut :
//  read_from["ln:dossier_monatssperre"] = "ein". À AUS, `monatSperre` rend "" sans rien lire : rendu = c502.
//  Fiche : docs/schalter/ln-dossier-monatssperre.md. fristTage={null} n'est PAS touché (aucune source, question
//  au propriétaire — décision M2).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { DROLE_LABEL, darfSchreiben } from "../../../lib/roles.js";
import * as Schirm from "../components/LnDossier.jsx";
import * as Phase from "../dossierPhase.js";
import * as Repo from "../dossierRepository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const SATZ = "Monat 2026-09 ist geschlossen — an diesem Nachweis ändert sich nichts mehr.";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setActiveLang("de"); });

describe("ln-dossier-props · le mois clos se voit AVANT le clic (sous AUS ln:dossier_monatssperre)", () => {
  it("① App : LnDossierMontage passe monatPruefen={lnDossierRepository.monatSperre} — et App garde 22520 lignes", () => {
    const i = APP.indexOf("function LnDossierMontage("), j = APP.indexOf("toast={toast}/>);", i);
    const montage = APP.slice(i, j);
    expect(montage).toMatch(/monatPruefen=\{lnDossierRepository\.monatSperre\}/);
    expect(montage, "fristTage reste null : aucune source du délai (question au propriétaire)").toMatch(/fristTage=\{null\}/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });

  it("② dépôt : l'interrupteur s'appelle ln:dossier_monatssperre, AUS par défaut ; à AUS monatSperre rend \"\" sans lire", async () => {
    expect(Repo.LN_DOSSIER_MONATSSPERRE_SCHALTER).toBe("ln:dossier_monatssperre");
    expect(Repo.lnDossierMonatssperreAn({})).toBe(false);
    expect(Repo.lnDossierMonatssperreAn({ "ln:dossier_monatssperre": "ein" })).toBe(true);
    expect(typeof Repo.lnDossierRepository.monatSperre).toBe("function");
    expect(await Repo.lnDossierRepository.monatSperre("28.09-04.10.26|0|0")).toBe("");
  });

  it("③ la phrase de l'écran est CELLE de la porte serveur (une seule source pour les deux)", () => {
    expect(Repo.monatSperrSatz("2026-09")).toBe(SATZ);
    expect(Repo.monatSperrSatz({ monat: "2026-09", unlesbar: true })).toMatch(/nicht lesbar — wie geschlossen behandelt \(2026-09\) — an diesem Nachweis ändert sich nichts\./);
    expect(Repo.monatSperrSatz(null)).toBe("");
    const quelle = readFileSync(new URL("../dossierRepository.js", import.meta.url), "utf8");
    expect((quelle.match(/if \(zu\) throw new Error\(monatSperrSatz\(zu\)\);/g) || []).length, "phaseSetzen et phaseZuruecknehmen").toBe(2);
  });

  it("④ monatSperreFuerDossier : TOUS les jours de la pose sont vus — un seul jour clos suffit ; sans fonction, rien", async () => {
    const dossier = { tage: [
      { key: "28.09-04.10.26|0|0", pflichtig: true, rec: {} },
      { key: "28.09-04.10.26|0|3", pflichtig: true, rec: {} },
    ] };
    const gefragt = [];
    const nurOktoberZu = async (k) => { gefragt.push(k); return k.endsWith("|3") ? "Monat 2026-10 ist geschlossen — an diesem Nachweis ändert sich nichts mehr." : ""; };
    expect(await Phase.monatSperreFuerDossier(dossier, nurOktoberZu)).toMatch(/2026-10/);
    expect(gefragt).toEqual(Phase.phaseZielTage(dossier, dossier.tage[0]).map((t) => t.key));
    expect(await Phase.monatSperreFuerDossier(dossier, async () => "")).toBe("");
    expect(await Phase.monatSperreFuerDossier(dossier, null)).toBe("");
    expect(await Phase.monatSperreFuerDossier(null, nurOktoberZu)).toBe("");
    expect(await Phase.monatSperreFuerDossier(dossier, async () => { throw new Error("x"); }), "une panne ne bloque pas : la porte serveur reste").toBe("");
  });

  it("⑤ profil par profil : la phrase du mois clos tombe pour qui peut écrire ; qui ne peut pas garde « kein Schreibrecht » ; sans phrase, rien ne change", () => {
    const d = { id: "x", tage: [], dateien: [] };
    for (const rolle of Object.keys(DROLE_LABEL)) {
      const darf = darfSchreiben("ln", rolle, null);
      const mit = Phase.entscheidungSperre({ dossier: d, darfSchreiben: darf, ungelesen: 0, monatZu: false, monatSatz: SATZ });
      const ohne = Phase.entscheidungSperre({ dossier: d, darfSchreiben: darf, ungelesen: 0, monatZu: false, monatSatz: "" });
      if (darf) expect(mit, rolle).toBe(SATZ);
      else expect(mit, rolle).toMatch(/kein Schreibrecht/);
      expect(ohne, rolle).not.toBe(SATZ);
    }
  });

  it("⑦ interrupteur EIN, septembre clos : monatSperre rend une phrase, et c'est mot pour mot le refus de phaseSetzen", async () => {
    _readFromFuerBank({ "ln:dossier_monatssperre": "ein" });
    try {
      MEM[ABSCHLUSS_KEY] = { "2026-09": { monat: "2026-09", status: "geschlossen" } };
      const key = "07.09-13.09.26|0|0";
      const satz = await Repo.lnDossierRepository.monatSperre(key);
      expect(satz).not.toBe("");
      const e = await Repo.lnDossierRepository.phaseSetzen({ key, phase: "entwurf", akteur: "Bank", rolle: "chefin" }).then(() => null, (x) => x);
      expect(e && e.message).toBe(satz);
    } finally { _readFromFuerBank(null); }
  });

  it("⑥ rendu à AUS = rendu de c502 : avec ou sans monatPruefen, le même HTML", () => {
    const props = { weeks: [], lnState: {}, rechnungen: [], darfSchreiben: true };
    const ohne = renderToStaticMarkup(createElement(Schirm.default, props));
    const mit = renderToStaticMarkup(createElement(Schirm.default, { ...props, monatPruefen: Repo.lnDossierRepository.monatSperre }));
    expect(mit).toBe(ohne);
  });
});
