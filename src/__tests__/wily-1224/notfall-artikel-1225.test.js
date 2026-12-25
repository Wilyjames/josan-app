import { describe, expect, it } from "vitest";
import { notfallLesen, notfallStufe } from "../../modules/assistent/notfall1225.js";
describe("« leg … an » ist kein gebrochenes Bein", () => {
  for (const s of ["leg n neuen artikel an, kabeltrommel fünfzich meter, drei stück", "leg an für montag drei stück"]) it(s, () => expect(notfallStufe(s)).toBe(0));
  it("der echte Unfall bleibt einer", () => { expect(notfallLesen("he broke his leg please help").stufe).toBe(2); expect(notfallLesen("my leg is stuck under the cable drum").stufe).toBe(2); });
});
