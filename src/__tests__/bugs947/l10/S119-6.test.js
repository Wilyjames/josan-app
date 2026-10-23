// ============================================================
//  BUGS-947 / L10 · S119-6 — REJETE, ET VOICI LA PREUVE.
//
//  Le rapport dit : « setzen does sGet, edits the whole map, then sSet with
//  no version or CAS, so a concurrent write from another client is lost. »
//  Les deux moitiés de cette phrase sont fausses dans ce depot :
//
//  ① LA MEME PAGE. `kontrolleRepository` n'est pas `_roh` : c'est
//     `seriellesRepository(KONTROLLE_KEY, _roh, …)`. Chaque geste d'ecriture
//     — `setzen` comprise, elle n'est pas dans `nurLesen` — passe par
//     `sSeriell(cle, …)`, donc le couple sGet+sSet est SERIALISE par cle :
//     deux ecritures de cette page ne s'entrelacent pas. Ce banc le mesure.
//
//  ② UN AUTRE NAVIGATEUR. `sGet` retient la version du serveur
//     (`versionen.set(key, stand)`) et `sSet` la lui REND
//     (`window.storage.set(key, json, versionen.get(key))`) : c'est le
//     compare-and-swap du defaut n°428. Si la version a bouge, l'ecriture
//     est REFUSEE (`k.kollision = true`, puis `KOLLISION_MELDUNG` a
//     l'ecran) — elle n'ecrase rien en silence.
//
//  Il n'y a donc rien a reparer ici, et poser un second mecanisme de version
//  par-dessus celui du magasin ferait deux compteurs pour une question —
//  exactement le piege que `gelesenVersion` documente.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kontrolleRepository, kontrollKey, KONTROLLE_KEY } from "../../../modules/durchfuehrung/kontrolle.js";
import { sGet } from "../../../lib/storage.js";

const KONTROLLE_SRC = readFileSync(
  new URL("../../../modules/durchfuehrung/kontrolle.js", import.meta.url), "utf8");
const STORAGE_SRC = readFileSync(new URL("../../../lib/storage.js", import.meta.url), "utf8");

describe("S119-6 · REJETE — la file et le compare-and-swap existent deja", () => {
  it("① le repository serialise ses ecritures sur SA cle, et setzen en fait partie", () => {
    expect(KONTROLLE_SRC).toMatch(
      /export const kontrolleRepository = seriellesRepository\(KONTROLLE_KEY, _roh, \{ nurLesen: \["liste"\]/);
    // `setzen` n'est pas dans `nurLesen` : elle passe donc par `sSeriell`.
    expect(KONTROLLE_SRC).toContain('nurLesen: ["liste"]');
    expect(STORAGE_SRC).toContain("raus[name]=(...a)=>sSeriell(key,()=>{");
  });

  it("② sGet retient la version du serveur et sSet la lui rend", () => {
    expect(STORAGE_SRC).toContain("versionen.set(key,stand);");
    expect(STORAGE_SRC).toContain("await window.storage.set(key,json,versionen.get(key));");
    expect(STORAGE_SRC).toContain("if(istKollision(e)){versionen.delete(key);nachKollision.add(key);throw e;}");
  });

  it("deux decisions lancees en meme temps tiennent toutes les deux", async () => {
    const tag = "2099-KW42";
    const beide = await Promise.all([
      kontrolleRepository.setzen({ tag, bi: 0, d: 0, status: "bestaetigt",
        wer: "Muster A", baustelle: "Baustelle Beispiel" }),
      kontrolleRepository.setzen({ tag, bi: 0, d: 1, status: "abgeschlossen",
        wer: "Muster B", baustelle: "Baustelle Beispiel" }),
    ]);
    expect(beide.map((x) => x && x.status)).toEqual(["bestaetigt", "abgeschlossen"]);
    const S = await sGet(KONTROLLE_KEY, {});
    // AUCUNE des deux n'a ete perdue : la seconde lecture a vu la premiere.
    expect(S[kontrollKey(tag, 0, 0)]).toMatchObject({ status: "bestaetigt", wer: "Muster A" });
    expect(S[kontrollKey(tag, 0, 1)]).toMatchObject({ status: "abgeschlossen", wer: "Muster B" });
  });

  it("une reouverture lancee avec elles n'emporte pas les autres cles", async () => {
    const tag = "2099-KW43";
    await kontrolleRepository.setzen({ tag, bi: 1, d: 2, status: "bestaetigt", wer: "C" });
    const [, zu] = await Promise.all([
      kontrolleRepository.setzen({ tag, bi: 1, d: 2, status: "offen", wer: "C" }),
      kontrolleRepository.setzen({ tag, bi: 1, d: 3, status: "bestaetigt", wer: "D" }),
    ]);
    expect(zu).toMatchObject({ status: "bestaetigt", wer: "D" });
    const S = await sGet(KONTROLLE_KEY, {});
    expect(S[kontrollKey(tag, 1, 2)]).toBeUndefined();
    expect(S[kontrollKey(tag, 1, 3)]).toMatchObject({ status: "bestaetigt" });
  });
});
