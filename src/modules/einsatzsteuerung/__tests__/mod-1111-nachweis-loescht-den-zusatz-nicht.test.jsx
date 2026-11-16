// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F12 (HAUTE). AU SCHICHT-DETAIL, UN
//  CLIC « SAKRA », UNE MELDUNG OU LA BEMERKUNG DU NACHWEIS EFFAÇAIT TOUT LE
//  ZUSATZ DU JOUR. `sakraSetzen` / `gemeldetSetzen` / `bemerkungLnwSetzen`
//  (lib/nachweis.js) prennent le `z` ENTIER et travaillent sur `z.lnw` ; le
//  panneau leur passait `lnw` (déjà `z.lnw`), et le Schicht-Detail rendait le
//  résultat tel quel à `onAendern` — que l'hôte pose à la place de `z`.
//  Kontakte, Hinweise, Einweisung, SiPla, Betra, Bemerkungen : perdus ; et les
//  autres champs du Nachweis du jour aussi (clés parasites au premier niveau).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
vi.mock("react", async (orig) => (await import("./mod-1111-mini.js")).reactMock(await orig()));
import { zeichnen, zuruecksetzen } from "./mod-1111-mini.js";
import SchichtDetail from "../components/SchichtDetail.jsx";
import NachweisPanel from "../components/NachweisPanel.jsx";

const PERSONEN = [
  { index: 0, id: "p1", name: "Beispiel, Ahmed", funktion: "100 SI" },
  { index: 1, id: "p2", name: "Beispiel, Chris", funktion: "150 SA" },
];
const Z = () => ({ kontakte: [{ art: "ansprechpartner", name: "Polier Muster", tel: "0170 0000000", geltung: "schicht" }],
  hinweise: [{ id: "h1", text: "Sperrpause beachten", kategorie: "sicherheit", kritisch: true, geltung: "schicht" }],
  sipla: "SiPla 2026-06", betra: "Betra 7", einweisung: { pflicht: true },
  lnw: { bemerkung: "Zugang über Tor 3", gemeldet: [{ artikel: "sh2", menge: 8 }] } });
beforeEach(() => zuruecksetzen());

describe("Schicht-Detail — le Nachweis du jour n'écrit QUE le Nachweis du jour", () => {
  it("le panneau rend un z dont lnw garde Bemerkung et Meldung, sans clé parasite", () => {
    const gesehen = [];
    const r = zeichnen(<NachweisPanel lnw={Z().lnw} personen={PERSONEN} datum="2026-06-17" onLnwAendern={(z) => gesehen.push(z)} />);
    r.anker("nw-sakra-1")[0].props.onClick();
    expect(gesehen).toHaveLength(1);
    expect(Object.keys(gesehen[0])).toEqual(["lnw"]);
    expect(gesehen[0].lnw).toMatchObject({ sakra: "p2", bemerkung: "Zugang über Tor 3", gemeldet: [{ artikel: "sh2", menge: 8 }] });
  });
  it("par le Schicht-Detail : choisir la Sakra garde Kontakte, Hinweise, SiPla, Betra, Einweisung", () => {
    const gesehen = [];
    const r = zeichnen(<SchichtDetail z={Z()} tag={2} personen={PERSONEN} datum="2026-06-17" wochentag="MI"
      onAendern={(n) => gesehen.push(n)} onSchliessen={() => {}} />);
    r.anker("nw-sakra-1")[0].props.onClick();
    expect(gesehen).toHaveLength(1);
    const n = gesehen[0];
    expect(n.kontakte).toHaveLength(1);
    expect(n.hinweise).toHaveLength(1);
    expect(n).toMatchObject({ sipla: "SiPla 2026-06", betra: "Betra 7", einweisung: { pflicht: true } });
    expect(n.lnw).toMatchObject({ sakra: "p2", bemerkung: "Zugang über Tor 3" });
    expect(Object.keys(n).sort()).toEqual(["betra", "einweisung", "hinweise", "kontakte", "lnw", "sipla"]);
  });
  it("retirer la dernière donnée du Nachweis retire lnw et rien d'autre", () => {
    const gesehen = [];
    const z = { sipla: "SiPla 2026-06", lnw: { sakra: "p2" } };
    const r = zeichnen(<SchichtDetail z={z} tag={2} personen={PERSONEN} datum="2026-06-17" wochentag="MI"
      onAendern={(n) => gesehen.push(n)} onSchliessen={() => {}} />);
    r.anker("nw-sakra-1")[0].props.onClick();   //  la Sakra en place se retire d'un second clic
    expect(gesehen).toEqual([{ sipla: "SiPla 2026-06" }]);
  });
});
