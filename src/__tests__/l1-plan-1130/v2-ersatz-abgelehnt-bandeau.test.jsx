// ============================================================
//  L1 v2 · 30.11.2026 (C03-ERSATZ) — le bandeau « ersatz_abgelehnt » du dossier.
//  Pas de DOM de banc dans la maison : le composant est appelé comme une
//  fonction (useMemo remplacé), l'arbre rendu est lu, le geste est le VRAI
//  gestionnaire du bouton. AUS : rien n'est peint. AN : le refus est nommé et le
//  suivant proposé ; sans candidat libre, ou étape 3 partie, aucun bouton.
//  Hôte : ErsatzKetteHost peint le bandeau (source lue).
//  Rouge sur 0c82b4026e : le composant n'existe pas. Monde inventé.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { _readFromFuerBank } from "../../data/backendFlag.js";

vi.mock("react", async (orig) => ({ ...(await orig()), useMemo: (f) => f() }));

const SCHALTER = "ketten:ersatz_abgelehnt_1130";
const kette = (schritte = []) => ({ id: "abwesenheit:sid-1:karim muster", kette: "abwesenheit",
  kontext: { abwesender: "Karim Muster", ersatz: "Adel Muster", ersatzMaId: "ma-adel" },
  schritte: [{ code: "plan_ersetzen", stand: "erledigt" }, { code: "bestaetigung_anfordern", stand: "erledigt" },
    { code: "informationen", stand: "offen" }, ...schritte] });
const DOSSIER = { sichtbarkeit: { code: "im_plan_abgelehnt", quelle: "bestaetigung" } };
const KAND = { gelesen: true, kandidaten: [{ name: "Adel Muster", verfuegbarkeit: "frei" }, { name: "Lea Muster", maId: "ma-lea", verfuegbarkeit: "frei" }] };

const knoten = (el, raus = []) => {
  if (el == null || typeof el !== "object") return raus;
  if (Array.isArray(el)) { el.forEach((e) => knoten(e, raus)); return raus; }
  raus.push(el); knoten(el.props && el.props.children, raus); return raus;
};
const text = (el) => {
  if (el == null || el === false) return "";
  if (typeof el !== "object") return String(el);
  if (Array.isArray(el)) return el.map(text).join("");
  return text(el.props && el.props.children);
};

afterEach(() => { _readFromFuerBank(null); });

describe("C03 v2 · le bandeau ersatz_abgelehnt", () => {
  it("AUS : rien n'est peint", async () => {
    _readFromFuerBank({});
    const { default: B } = await import("../../modules/ketten/components/ErsatzAbgelehnt.jsx");
    expect(B({ kette: kette(), dossier: DOSSIER, kandidaten: KAND, onWeiter: () => {} })).toBeNull();
  });
  it("AN : refus nommé, suivant proposé, le bouton passe le suivant au geste", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { default: B } = await import("../../modules/ketten/components/ErsatzAbgelehnt.jsx");
    const gesehen = [];
    const el = B({ kette: kette(), dossier: DOSSIER, kandidaten: KAND, onWeiter: (n) => gesehen.push(n) });
    expect(text(el)).toContain("Der Ersatz hat die Schicht abgelehnt: Adel Muster");
    const knopf = knoten(el).find((k) => k.props && k.props["data-anker"] === "kette.ersatz-abgelehnt-weiter");
    expect(text(knopf)).toContain("Lea Muster");
    knopf.props.onClick();
    expect(gesehen).toEqual([{ name: "Lea Muster", maId: "ma-lea" }]);
  });
  it("AN : étape 3 partie, ou aucun candidat libre — aucun bouton, la raison est dite", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { default: B } = await import("../../modules/ketten/components/ErsatzAbgelehnt.jsx");
    const weiter = (el) => knoten(el).some((k) => k.props && k.props["data-anker"] === "kette.ersatz-abgelehnt-weiter");
    const gesperrt = B({ kette: { ...kette(), schritte: kette().schritte.map((s) => (s.code === "informationen" ? { ...s, stand: "erledigt" } : s)) },
      dossier: DOSSIER, kandidaten: KAND, onWeiter: () => {} });
    expect(weiter(gesperrt)).toBe(false);
    expect(text(gesperrt)).toContain("Kette ist schon weiter");
    const leer = B({ kette: kette(), dossier: DOSSIER, kandidaten: { gelesen: true, kandidaten: [{ name: "Adel Muster" }] }, onWeiter: () => {} });
    expect(weiter(leer)).toBe(false);
    expect(text(leer)).toContain("Kein weiterer freier Kandidat.");
  });
  it("l'hôte peint le bandeau et le relie au geste", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "src/modules/ketten/components/ErsatzKetteHost.jsx"), "utf8");
    expect(s).toMatch(/<ErsatzAbgelehnt kette=\{kette\} dossier=\{dossier\} kandidaten=\{kandidaten\}/);
    expect(s).toContain("ersatzAbgelehntWeiter({ ketteId: id, naechster: n.name");
  });
});
