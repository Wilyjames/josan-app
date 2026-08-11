// ============================================================
//  11.08 · DÉFAUT n°81 — UNE ALARME QUI NE POUVAIT JAMAIS S'ÉTEINDRE.
//
//  Le cockpit ADDITIONNAIT deux montants que le moteur sépare :
//    · `nichtZugeordnet` — un coût qui ATTEND sa Baustelle. Il faut agir.
//    · `nichtUmgelegt`   — un coût marqué « nicht umlegen (Gemeinkosten,
//                          keine Baustelle) ». C'est une DÉCISION.
//
//  Mesuré à l'écran : 1000 € posés en « nicht umlegen » déclenchaient
//  « 1000 € Kosten sind keiner Baustelle zugeordnet — sie warten (Regel 8) ».
//  Ils n'attendaient rien. L'alarme ne pouvait pas s'éteindre : l'assigner
//  contredisait la décision, ne pas l'assigner la laissait crier à vie.
//
//  Une alarme qu'on ne peut pas traiter devient du bruit — et le bruit cache
//  celles qui comptent.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { wirtschaftsAlarme } from "../wirtschaft.js";
import { rentabilitaetJeBaustelle } from "../logic.js";

const COCKPIT = readFileSync(new URL("../components/WirtschaftCockpit.jsx", import.meta.url), "utf8");
const ECRAN = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");

const einsatz = { id: "e1", baustelle: "A", date: new Date("2026-08-03T12:00:00"),
  wi: 0, tag: 3, wirk: { zaehlt: true } };
const kost = (id, regel, betrag) => ({ id, kategorie: "frei", kategorieFrei: "T",
  betrag, datum: "2026-08-05", bezeichnung: id, verteilungsregel: regel });

const lauf = (kostenPositionen) => rentabilitaetJeBaustelle({
  einsaetze: [einsatz], kostenPositionen, decisions: {}, besondereKosten: 0,
  periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00"),
});

describe("n°81 · seul ce qui ATTEND déclenche une alarme", () => {
  it("① le moteur distingue déjà les deux montants", () => {
    const r = lauf([kost("k1", "nicht_umlegen", 1000)]);
    expect(r.pauschal.nichtUmgelegt).toBe(1000);
    expect(r.pauschal.nichtZugeordnet || 0, "rien n'attend ici").toBe(0);
  });

  it("② un coût ÉCARTÉ volontairement n'alarme plus", () => {
    const a = wirtschaftsAlarme({ rows: [], nichtZugeordnet: 0 });
    expect(a.filter((x) => x.typ === "nicht_zugeordnet")).toEqual([]);
  });

  it("③ un coût qui ATTEND alarme toujours — la règle 8 reste entière", () => {
    const a = wirtschaftsAlarme({ rows: [], nichtZugeordnet: 250 });
    const al = a.find((x) => x.typ === "nicht_zugeordnet");
    expect(al, "un coût sans Baustelle doit se signaler").toBeTruthy();
    expect(al.text).toContain("250");
    expect(al.text).toContain("warten");
  });

  it("④ le cockpit ne les additionne plus", () => {
    // Le défaut, reproduit : la somme des deux nourrissait l'alarme.
    expect(COCKPIT).not.toContain("(res.pauschal.nichtUmgelegt || 0) + (res.pauschal.nichtZugeordnet || 0)");
    expect(COCKPIT).toContain("R2(res.pauschal.nichtZugeordnet || 0)");
  });

  it("⑤ …et l'écarté RESTE visible — on ne remplace pas un cri par un silence", () => {
    expect(ECRAN, "le bandeau de traçabilité le porte").toContain("res.pauschal.nichtUmgelegt > 0");
    expect(ECRAN).toContain("nicht umgelegt (Gemeinkosten, bewusst keiner Baustelle)");
  });

  it("⑥ les deux ensemble : l'un alarme, l'autre se lit", () => {
    const r = lauf([kost("k1", "nicht_umlegen", 1000), kost("k2", "pro_kopf_tag", 500)]);
    expect(r.pauschal.nichtUmgelegt).toBe(1000);
    expect(r.pauschal.gesamt, "l'écarté n'entre pas dans le pool").toBe(500);
  });
});
