// ============================================================
//  l-revue-b (11.11.2026) · n°45 — LA PORTE ABSENTE SE REDEMANDE.
//
//  `dokumentKetten.js` existe pour UNE raison, écrite en tête : le Mitarbeiter
//  ne lit plus `state:dokumente` en entier (~953 Ko, les fiches de TOUS les
//  salariés) pour juger UNE fiche ; la porte serveur
//  `dokumente_ketten_der_ids` lui rend les seules chaînes de ses gestes. Et le
//  fichier dit aussi la situation qu'il doit traverser : « le code part en
//  production AVANT la migration » (20261101566000).
//
//  CE QUI SE PASSAIT. Au premier « porte absente » (PGRST202 / 42883 / 404),
//  `tuerFehlt` passait à `true` POUR TOUTE LA SESSION. Le repli — la lecture
//  entière — restait donc en place jusqu'au rechargement de l'onglet, même
//  après la pose de la migration : une PWA ouverte toute la journée chez un
//  Mitarbeiter ne retrouvait jamais la porte.
//
//  LA MAISON A DÉJÀ TRANCHÉ CE CAS, DEUX FOIS, et l'a nommé : `kvEigenZeile.js`
//  (`EIGEN_ZEILE_WIEDER_MS`) et `kvEigenEintrag.js` (`EIGEN_EINTRAG_WIEDER_MS`)
//  posent une PAUSE de dix minutes — « serveur sans la porte → l'ancien chemin,
//  nouvel essai … plus tard ». Ici, le même fait recevait un verrou définitif.
//  La pause garde ce que le verrou protégeait (on ne cogne pas à une porte
//  absente à chaque geste : un essai toutes les dix minutes) et rend ce qu'il
//  prenait (la porte posée est retrouvée sans rechargement).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const S = { team: true };
vi.mock("../../storage.js", () => ({ DEMO: false, istTeamModus: () => S.team }));

const { kettenDerIdsLesen, _kettenRpcSetzen, KETTEN_WIEDER_MS } = await import("../dokumentKetten.js");

const porteAbsente = { error: { code: "PGRST202", message: "fonction inconnue" }, status: 404 };
const porteLa = { data: { liste: [{ id: "d1" }], version: 7 } };
const panne = { error: { code: "57014", message: "timeout" }, status: 500 };

/** Une porte de banc : compte les appels, rend ce qu'on lui dit, l'un après l'autre. */
function tuer(...antworten) {
  const f = vi.fn(async () => (antworten.length > 1 ? antworten.shift() : antworten[0]));
  _kettenRpcSetzen(f);
  return f;
}

beforeEach(() => { S.team = true; _kettenRpcSetzen(null); });

describe("n°45 · la porte absente se redemande", () => {
  it("① porte absente : `null`, et on ne cogne pas une seconde fois tout de suite", async () => {
    const f = tuer(porteAbsente);
    expect(await kettenDerIdsLesen(["d1"], { jetzt: 1000 })).toBeNull();
    expect(f).toHaveBeenCalledTimes(1);
    expect(await kettenDerIdsLesen(["d1"], { jetzt: 1000 + KETTEN_WIEDER_MS - 1 })).toBeNull();
    expect(f, "une porte absente ne se demande pas à chaque geste").toHaveBeenCalledTimes(1);
  });

  it("② la migration posée : passé la pause, la porte est retrouvée SANS rechargement", async () => {
    const f = tuer(porteAbsente, porteLa);
    expect(await kettenDerIdsLesen(["d1"], { jetzt: 1000 })).toBeNull();
    const r = await kettenDerIdsLesen(["d1"], { jetzt: 1000 + KETTEN_WIEDER_MS });
    expect(f).toHaveBeenCalledTimes(2);
    expect(r).toEqual({ liste: [{ id: "d1" }], version: 7 });
  });

  it("③ une panne n'est pas une porte absente : le geste suivant redemande aussitôt", async () => {
    const f = tuer(panne, porteLa);
    expect(await kettenDerIdsLesen(["d1"], { jetzt: 1000 })).toBeNull();
    expect(await kettenDerIdsLesen(["d1"], { jetzt: 1001 })).toEqual({ liste: [{ id: "d1" }], version: 7 });
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("④ hors mode équipe, ou sans id : on ne demande rien", async () => {
    const f = tuer(porteLa);
    S.team = false;
    expect(await kettenDerIdsLesen(["d1"], { jetzt: 1000 })).toBeNull();
    S.team = true;
    expect(await kettenDerIdsLesen([], { jetzt: 1000 })).toBeNull();
    expect(await kettenDerIdsLesen(["", null], { jetzt: 1000 })).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });

  it("⑤ `_kettenRpcSetzen` vide la mémoire — le contrat des bancs ne bouge pas", async () => {
    const f1 = tuer(porteAbsente);
    expect(await kettenDerIdsLesen(["d1"], { jetzt: 1000 })).toBeNull();
    expect(f1).toHaveBeenCalledTimes(1);
    const f2 = tuer(porteLa);
    expect(await kettenDerIdsLesen(["d1"], { jetzt: 1000 })).toEqual({ liste: [{ id: "d1" }], version: 7 });
    expect(f2).toHaveBeenCalledTimes(1);
  });

  it("⑥ la version absente reste `null` — « inconnue » n'est pas « 0 »", async () => {
    tuer({ data: { liste: [], version: null } });
    expect(await kettenDerIdsLesen(["d1"], { jetzt: 1000 })).toEqual({ liste: [], version: null });
  });
});
