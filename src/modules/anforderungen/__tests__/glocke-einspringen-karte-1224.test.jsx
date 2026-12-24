// 24.12.2026 · « … kann einspringen » : la cloche ouvre SA carte, aussi quand elle est déjà « Erledigt ». Données INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "./miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const R = await import("react");
const { default: DispoAnforderungen } = await import("../components/DispoAnforderungen.jsx");
const { dtZielFaden, dtZielAnfrage } = await import("../../dispoteam/logic.js");

const frage = (id, ja) => ({ id, typ: "verfuegbarkeit_abfragen", gesamt: 1, erledigt: ja == null ? 0 : 1, ueberfaellig: 0, von_name: "Tom", meine: true,
  details: { bezug: { schicht: "k1", baustelle: "Turmhof" } }, faelligkeit: { etikett: "Heute" },
  empfaenger: [{ profil: "p1", name: "Anna Arndt", status: ja == null ? "offen" : "erledigt", ...(ja == null ? {} : { antwort: { ja } }) }] });
const repo = { lesen: async () => ({ anforderungen: [frage("anf-Offen", null), frage("anf-Ja", true), frage("anf-Nein", false)] }) };
const zeigen = async (startAuf) => {
  const el = R.createElement(DispoAnforderungen, { repo, startAuf }); await rendern(el, R);
  for (let k = 0; k < 30; k++) await Promise.resolve();
  return rendern(el, R);
};
const koepfe = (b) => finden(b, "className", "dt-anf-kopf");
const offen = (b) => koepfe(b).filter((e) => e.props["aria-expanded"]).map((e) => e.props["data-anker"].split(".").pop());
beforeEach(() => zuruecksetzen());

describe("la carte de la réponse", () => {
  it("la cible de la cloche (em() met en minuscules) : la carte erledigt est ouverte et dit la réponse ; un tap la ferme", async () => {
    expect(dtZielFaden("anf:anf-Ja")).toBe("anf:anf-ja");
    const b = await zeigen(dtZielAnfrage("anf:anf-Ja"));
    expect(offen(b)).toEqual(["anf-Ja"]);
    expect(finden(b, "className", "dt-anf-erledigt")[0].props.open).toBe(true);
    expect(text(finden(b, "className", "dt-anf-detail")[0])).toContain("Kann einspringen");
    koepfe(b).find((e) => e.props["aria-expanded"]).props.onClick();
    expect(offen(await rendern(R.createElement(DispoAnforderungen, { repo, startAuf: "anf-ja" }), R))).toEqual([]);
  });
  it("sans cible : comme avant, rien n'est ouvert", async () => {
    const b = await zeigen("");
    expect(offen(b)).toEqual([]);
    expect(finden(b, "className", "dt-anf-erledigt")[0].props.open).toBeFalsy();
    expect(dtZielAnfrage("rita@beispiel.test")).toBe("");
  });
});
