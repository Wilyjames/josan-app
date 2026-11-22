// Enveloppe M8 (22.11, n°1018 P3) : rejoue src/__tests__/josan-mass/josan-16.test.js sous assistent:handbuch_deutsch_titel_1121 = "an".
// À COPIER dans src/__tests__/josan-mass/ (ne pas committer) puis : npx vitest run src/__tests__/josan-mass/zz-an-josan-16.test.js --maxWorkers=1
// backendFlag remet son lecteur à l'import : on recompose donc sa carte + la clé, avant chaque test ; le test « zz » prouve que la clé est AN.
import { beforeEach, test as tZz, expect as eZz } from "vitest";
import { schalterLeserSetzen } from "./../../lib/schalterKarte.js";
import { readFromKarte as karteBackend } from "./../../data/backendFlag.js";
import { handbuchDeutschTitelAn } from "./../../lib/assistent/handbuch.js";
const mitAn = () => { let k = {}; try { k = karteBackend() || {}; } catch {} return { ...k, "assistent:handbuch_deutsch_titel_1121": "an" }; };
schalterLeserSetzen(mitAn);
await import("./josan-16.test.js");
schalterLeserSetzen(mitAn);
beforeEach(() => { schalterLeserSetzen(mitAn); });
tZz("zz : la clé est bien AN pendant ce fichier", () => { eZz(handbuchDeutschTitelAn()).toBe(true); });
