// ============================================================
//  07.10.2026 — concept Assistent V4 l.61 : « Mitarbeiter … déposer un
//  Tankbeleg par photo, demander un congé ».
//
//  UNIT (la vraie grammaire, le vrai catalogue des ordres) :
//   ① « Lade meinen Tankbeleg hoch. » et « Beantrage Urlaub für mehrere
//     Tage. » (les phrases du catalogue, mot pour mot) se lisent : objet,
//     verbe, et l'ordre qu'elles préparent ;
//   ② dans les six langues ;
//   ③ l'ordre n'a qu'UNE étape, une porte qui OUVRE l'écran du Mitarbeiter
//     (aucune porte qui écrit : rien ne part sans le oui du formulaire) ;
//   ④ TÉMOINS : les verbes de la relance restent à la relance (« demande »,
//     « request », « solicita ») ; une question sur un congé ne devient pas
//     un ordre.
//  KETTE (auftragAusfuehren, les portes de l'hôte du Mitarbeiter) : la porte
//  reçoit `{ tab: "antr", modal: "urlaub" }` ou `bereich: "kraftstoff"`.
//  SOURCE : la coque transmet `bereich` et `modal` à son Assistent ; le
//  catalogue dit ces deux phrases « lesbar » par leur ordre.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lesen, VERBEN } from "../grammatik.js";
import { zuAuftrag, TUER, AUFTRAG_IDS } from "../auftragKatalog.js";
import { auftragAusfuehren } from "../auftragLauf.js";
import { SMART_KATALOG, STAND } from "../../smart/katalog.js";

const WOERTER = { baustellen: ["Kandel"], kunden: ["Infrago"], personen: ["Adel Muster"], funktionen: ["SA"] };
const JETZT = "2026-10-07T09:00:00.000Z";
const lire = (t) => lesen(t, { woerter: WOERTER, jetzt: new Date(JETZT) });
const speicher = () => { let w = "[]"; return { getItem: () => w, setItem: (_k, v) => { w = v; } }; };

describe("UNIT · ① les deux phrases du catalogue se lisent et préparent leur ordre", () => {
  it("Tankbeleg", () => {
    const l = lire("Lade meinen Tankbeleg hoch.");
    expect([l.verb, l.objekt]).toEqual(["melde", "tankbeleg"]);
    expect(zuAuftrag(l).auftrag.id).toBe("tankbeleg-hochladen");
  });
  it("Urlaub", () => {
    const l = lire("Beantrage Urlaub für mehrere Tage.");
    expect([l.verb, l.objekt]).toEqual(["melde", "urlaub"]);
    expect(zuAuftrag(l).auftrag.id).toBe("urlaub-beantragen");
  });
});

describe("UNIT · ② dans les six langues", () => {
  const FAELLE = [
    ["Ich möchte Urlaub beantragen", "urlaub-beantragen"],
    ["Je pose un congé", "urlaub-beantragen"],
    ["I want to apply for leave", "urlaub-beantragen"],
    ["İzin talep ediyorum", "urlaub-beantragen"],
    ["Złożę wniosek o urlop", "urlaub-beantragen"],
    ["Cere concediu pentru mine", "urlaub-beantragen"],
    ["Ich lade den Tankbeleg hoch", "tankbeleg-hochladen"],
    ["Je téléverse le justificatif carburant", "tankbeleg-hochladen"],
    ["Upload my fuel receipt", "tankbeleg-hochladen"],
    ["Yakıt fişini yükle", "tankbeleg-hochladen"],
    ["Prześlij paragon za paliwo", "tankbeleg-hochladen"],
    ["Încarcă bonul de combustibil", "tankbeleg-hochladen"],
  ];
  for (const [satz, id] of FAELLE) {
    it(`« ${satz} » → ${id}`, () => {
      const r = zuAuftrag(lire(satz));
      expect(r.auftrag && r.auftrag.id, JSON.stringify(r.fehlt)).toBe(id);
    });
  }
});

describe("UNIT · ③ une seule étape, qui ouvre et n'écrit rien", () => {
  it("chaque ordre : une porte gehZu vers l'écran du Mitarbeiter", () => {
    const t = zuAuftrag(lire("Lade meinen Tankbeleg hoch.")).auftrag;
    const u = zuAuftrag(lire("Beantrage Urlaub für mehrere Tage.")).auftrag;
    expect(t.schritte.map((s) => s.porte)).toEqual([TUER.GEH_ZU]);
    expect(u.schritte.map((s) => s.porte)).toEqual([TUER.GEH_ZU]);
    expect(t.schritte[0].args).toEqual({ tab: "antr", bereich: "kraftstoff" });
    expect(u.schritte[0].args).toEqual({ tab: "antr", modal: "urlaub" });
    expect(u.vorschau[0]).toContain("mit deinem Ja");
  });
});

describe("UNIT · ④ TÉMOINS : rien d'autre ne change de sens", () => {
  it("les verbes de la relance restent à la relance", () => {
    for (const w of ["demande", "request", "solicita"]) {
      const bei = Object.entries(VERBEN).filter(([, t]) => Object.values(t).some((l) => l.includes(w))).map(([k]) => k);
      expect(bei, w).toEqual(["erinnere"]);
    }
  });
  it("une question sur le congé ne devient pas une demande de congé", () => {
    const l = lire("Wie viel Urlaub habe ich noch?");
    expect(l.objekt).toBe("urlaub");
    expect(l.verb).toBe("zeig");
    const a = zuAuftrag(l).auftrag;
    expect(a && a.id).not.toBe("urlaub-beantragen");
  });
});

describe("KETTE · l'hôte du Mitarbeiter reçoit la cible, et rien ne s'écrit", () => {
  it("la porte gehZu reçoit l'onglet et le formulaire", async () => {
    const rufe = [];
    const tueren = { gehZu: async (z) => { rufe.push(z); return null; } };
    const u = zuAuftrag(lire("Beantrage Urlaub für mehrere Tage."), { tueren: Object.keys(tueren) }).auftrag;
    const lauf = await auftragAusfuehren(u, { akteur: { name: "Adel Muster" }, tueren, speicher: speicher(), jetzt: JETZT });
    expect(lauf.ok).toBe(true);
    expect(rufe).toHaveLength(1);
    expect(rufe[0]).toMatchObject({ tab: "antr", modal: "urlaub" });
    expect(lauf.spur, "aucune porte de trace chez le Mitarbeiter : rien n'est écrit").toBe(false);
  });
});

describe("SOURCE · la coque et le catalogue", () => {
  it("la coque transmet bereich et modal à l'Assistent du Mitarbeiter", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("if(z.tab)setTab(z.tab);if(z.bereich||z.modal)setAntrOeffne({bereich:z.bereich,modal:z.modal,t:Date.now()});");
  });
  it("les deux phrases du catalogue sont « lesbar » par leur ordre", () => {
    for (const id of ["ma-a3", "ma-a4"]) {
      const e = SMART_KATALOG.find((x) => x.id === id);
      expect(e.stand, id).toBe(STAND.LESBAR);
      expect(AUFTRAG_IDS).toContain(e.auftrag);
    }
  });
});
