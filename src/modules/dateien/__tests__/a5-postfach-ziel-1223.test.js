import { it, expect } from "vitest";
import { postfachZielKey, postfachZielMerken, postfachZielNehmen } from "../postfachZiel.js";
import { postfachEingangNotif } from "../../notifications/repository.js";
import { glockeNeuLesen } from "../../notifications/maZiel.js";
const L = [{ key: "21.12-27.12.26|0" }, { key: "21.12-27.12.26|1" }];
it("le clic de « Foto hinzugefügt » demande la Baustelle nommée, une seule fois", () => {
  const n = postfachEingangNotif({ baustelleKey: "21.12-27.12.26|1", fileId: "f1", name: "a.png", baustelle: "Testdorf" });
  glockeNeuLesen(n); expect(postfachZielNehmen(L)).toBe("21.12-27.12.26|1"); expect(postfachZielNehmen(L)).toBeNull();
});
it("semaine pas encore chargée : la demande attend ; trop vieille, ou autre cloche : rien", () => {
  postfachZielMerken({ view: "postfach", weekTag: "07.12-13.12.26", bi: 0 }, 1000);
  expect(postfachZielNehmen(L, 2000)).toBeNull(); expect(postfachZielNehmen([{ key: "07.12-13.12.26|0" }], 3000)).toBe("07.12-13.12.26|0");
  postfachZielMerken({ view: "postfach", weekTag: "21.12-27.12.26", bi: 1 }, 1000); expect(postfachZielNehmen(L, 60_000)).toBeNull();
  for (const z of [null, { view: "plan", weekTag: "x", bi: 1 }, { view: "postfach", weekTag: "x" }, { view: "postfach", bi: 1 }]) expect(postfachZielKey(z)).toBeNull();
});
