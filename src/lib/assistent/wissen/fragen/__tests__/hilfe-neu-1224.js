// Das Werkzeug der Bänke « zwanzig neue Fragen je Profil » : erfundene Namen, heute ist Mittwoch, 16.12.2026, 10 Uhr.
import { it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { welt } from "./welt.js";

export const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
export const frag = (drole, t, w = welt()) => fragenStellen(schriftlich(t, W, drole), { drole, person: { name: "Muster Büro" } }, w, { roh: t, tages: ({ id, datum }) => ({ antwort: { kopf: `${id} ${datum}`, zeilen: [] } }) });
export const mit = (name, wert) => { const w = welt(), e = w.fragen[name]; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (String(k).split("|")[0] === name ? { ...e, wert } : t[k]) }) }; };
export const id = (e) => e && e.frageStand && e.frageStand.id;
export const text = (e) => (e.refus ? e.refus.text : [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n"));
/** [Frage, Leser, ein Stück der Antwort] ; « kein_recht » als Stück : die Antwort sagt, dass es nicht zu diesem Profil gehört. */
export const jede = (drole, F) => { for (const [t, soll, kopf] of F) it(t, () => { const e = frag(drole, t); expect(id(e)).toBe(soll); if (kopf === "kein_recht") expect(e.refus.code).toBe("kein_recht"); else expect(e.refus ? e.refus.text : e.antwort.kopf).toContain(kopf); }); };
