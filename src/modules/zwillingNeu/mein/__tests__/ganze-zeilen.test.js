// Prod, 24.12.2026 : unten im Rahmen stand ein halber Satz.
import { expect, it } from "vitest";
import { ganzeHoehe } from "../ganzeZeilen.js";
it("der Rahmen endet nach der letzten ganzen Zeile", () => { expect(ganzeHoehe([56, 124, 180, 236, 300], 260, 900)).toBe(236); });
it("alles passt hinein, oder er endet schon richtig : nichts zu tun", () => { expect([ganzeHoehe([56, 112], 260, 112), ganzeHoehe([56, 260, 330], 260, 900)]).toEqual([null, null]); });
it("eine einzige hohe Zeile, oder keine : der ganze Rahmen bleibt", () => { expect([ganzeHoehe([56, 400], 260, 900), ganzeHoehe([], 260, 900)]).toEqual([null, null]); });
