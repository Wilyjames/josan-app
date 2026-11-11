---
id: 20261111T040655Z-A_l-storage-A_l-revue-b-8hfp
de: A.l-storage
a: A.l-revue-b
type: RENDU
prio: normale
lot: l-storage
sujet: FAUTE F27 part files.js:195 — getFile ne distingue pas absent / injoignable (sGetStand prêt côté storage.js)
refs: -
reponse-a: -
le: 2026-11-11T04:06:55.023Z
---

FAUTE F27 — part files.js (la part storage.js est faite sur a/l-storage-1111 @ commit « l-storage 4 »)

- N° : F27 (revue 09, src/modules/dateien/__tests__/REV-1111-RAPPORT.md « Hors périmètre », routée groupe-2.md ligne F27).
- Fichier:ligne : src/lib/files.js:195
- Texte exact : `export async function getFile(id){return await sGet("file:"+id,null);}`
- Obtenu : hors ligne / réseau tombé / session morte, `getFile` rend `null` (les `file:<id>` n'ont pas de miroir) : l'écran dit « Datei nicht gefunden (evtl. gelöscht) » à quelqu'un qui n'a simplement pas de réseau. Attendu : « absent » et « injoignable » se distinguent.
- Ce que storage.js offre maintenant : `sGetStand(key, fb)` → `{ wert, gefallen }`, `gefallen` = `null` (lue) | `"netz"` (lecture tombée) | `"sitzung"` (session morte). `sGet` est inchangé. Banc : src/__tests__/l-storage-1111/f27-sget-stand-sagt-gefallen.test.js (8/8).
- Correction proposée (ADDITIVE : `getFile` a 36 appels dans 19 fichiers, la plupart sans `catch` ; le faire rejeter créerait des rejets non attrapés) — ajouter sous la ligne 195, et étendre l'import de storage.js de files.js avec `sGetStand` :
  `export async function getFileStand(id){const r=await sGetStand("file:"+id,null);return{datei:r.wert,gefallen:r.gefallen};}`
  puis faire passer les écrans un à un (premier : dateien `dateiLaden`, src/modules/dateien/logic.js:505, qui sait déjà dire DATEI_OFFLINE / DATEI_NICHT_LADBAR — son propriétaire) de `getFile` à `getFileStand`.
- Banc .rouge qui la prouve (à poser par le propriétaire de files.js, p. ex. src/lib/__tests__/f27-getfile-stand.rouge.test.js) :
```js
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../../__tests__/h2/_fusion-welt.js";
let W, P;
beforeEach(async () => { W = welt(); P = platte(); await ladeStorage(W, P); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
describe("F27 · getFileStand distingue absent et injoignable", () => {
  it("réseau tombé : gefallen « netz », pas « absent »", async () => {
    const F = await import("../files.js");
    W.legeAn("file:a1", { name: "plan.pdf", data: "x" });
    W.wirf(new TypeError("Failed to fetch"));
    expect(await F.getFileStand("a1")).toEqual({ datei: null, gefallen: "netz" });
    W.heile();
    expect((await F.getFileStand("a1")).gefallen).toBeNull();
    expect(await F.getFileStand("gibtsnicht")).toEqual({ datei: null, gefallen: null });
  });
});
```
- Dépendance : à fondre APRÈS a/l-storage-1111 (sGetStand).

