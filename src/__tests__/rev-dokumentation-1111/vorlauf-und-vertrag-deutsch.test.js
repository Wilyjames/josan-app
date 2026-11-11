// rev-dokumentation 9 (11.11.2026) — deux restes des n°10 et 13 de l'audit :
//  ① Bestätigung « je Mitarbeiter » : le Vorlauf moyen s'écrivait « 2.5 Tage »
//     (point décimal) et « 1 Tage » ;
//  ② Belegungsbuch : « Vertrag endet … — in 1 Tagen ».
// rev-dokumentation 10 — et, plus grave, le Belegungsbuch ne voyait JAMAIS le
//     terme d'un contrat : `vertragsEndeAm` rend `{ ende, quelle }` depuis le
//     n°253 (18.08.2026), le livre le lisait comme une date → « Vertrag endet
//     — » partout, et l'Auffälligkeit « Vertrag endet » ne se levait jamais.
import { describe, it, expect } from "vitest";
import { bautagebuch } from "../../modules/dokumentation/buecher/einsatzleitung.js";
import { belegungsbuch } from "../../modules/dokumentation/buecher/unterkunft.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dsKey } from "../../modules/durchfuehrung/logic.js";
import { namensSchluessel } from "../../lib/format.js";
import { KW37, elWelt } from "../mod-dokumentation-1111/_welt.js";

const WOCHE = { art: "woche", von: "2026-09-07", bis: "2026-09-13", schluessel: "2026-W37" };
const JETZT = new Date(2026, 8, 13, 12);

function vorlauf(zusagen) {
  const w = KW37([{ titel: "Musterbahnhof", schichten: zusagen.map(([d]) => ({ d, name: "Max Muster" })) }]);
  const conf2 = {};
  weekEinsaetze(w).forEach((e, i) => {
    const k = `${w.tag}_${namensSchluessel(e.name)}`;
    conf2[k] = conf2[k] || { schichten: {} };
    conf2[k].schichten[dsKey(e)] = { st: "bestaetigt", ts: zusagen[i][1] };
  });
  const { buch } = bautagebuch(elWelt([w], { conf2 }), { spanne: WOCHE, jetzt: JETZT, sicht: "bestaetigung" });
  const t = buch.objekte.flatMap((o) => o.bloecke).find((b) => b.typ === "tabelle" && (b.kopf || []).some((h) => /Vorlauf/.test(h)));
  return t.zeilen[0][t.kopf.findIndex((h) => /Vorlauf/.test(h))];
}

describe("① Vorlauf de la Bestätigung", () => {
  it("2 et 3 jours → « 2,5 Tage »", () => {
    expect(vorlauf([[0, "2026-09-05T10:00:00"], [2, "2026-09-06T10:00:00"]])).toBe("2,5 Tage");
  });
  it("1 jour → « 1 Tag »", () => {
    expect(vorlauf([[0, "2026-09-06T10:00:00"]])).toBe("1 Tag");
  });
});

describe("② Belegungsbuch — le contrat qui finit demain", () => {
  it("« in 1 Tag », jamais « in 1 Tagen »", () => {
    const u = { id: "u1", name: "Haus Muster", plaetze: 4 };
    const vertraege = [{ id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "2026-09-14", betrag: 900, partner: "Vermieter Muster" }];
    const { buch } = belegungsbuch({ verlauf: [], unterkunft: { unterkuenfte: [u] }, vertraege }, { spanne: WOCHE, jetzt: JETZT });
    const text = JSON.stringify(buch);
    const z = buch.objekte[0].bloecke.find((b) => b.titel === "Zusammenfassung Haus Muster").zeilen.find((r) => r[0] === "Vertrag endet");
    expect(z[1]).toBe("14.09.2026 — in 1 Tag");
    expect(buch.auffaelligkeiten.map((a) => a.text)).toContain("Vertrag endet in 1 Tag.");
    expect(text).not.toContain("1 Tagen");
  });
});
