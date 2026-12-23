// ============================================================
//  M2.reste-non-fait · 12.11.2026 — WORTLAUT 525 : « CHAQUE PROFIL A SON
//  POSTFACH (… LOHN-POSTFACH …) » ; la coque commune (concept
//  KONZEPT-POSTFACH-PRO-PROFIL §3) et le Lohn-Postfach (§4, QCM 8 a).
//  Rouge avant (coque et boîte absentes), vert après. Données fictives.
//  Interrupteur AUS read_from["postfach:lohn"].
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const coque = () => import("../../modules/gemeinsam/postfachLogik.js");
const lohn = () => import("../../modules/lohn/lohnPostfach.js");

describe("525 · la coque commune (postfachLogik.js)", () => {
  it("① une source muette se dit par son nom, et le compteur ne ment pas (null, jamais un zéro)", async () => {
    const { postfach, quelleOk, quelleStumm } = await coque();
    const b = postfach([quelleOk("a", [{ id: "1", titel: "x" }]), quelleStumm("b", "nicht lesbar")], { heuteIso: "2026-11-12" });
    expect(b.stumm).toEqual([{ id: "b", grund: "nicht lesbar" }]);
    expect(b.n).toBeNull();
    expect(postfach([quelleOk("a", [])]).n).toBe(0);
  });
  it("② « Zu erledigen » trié par urgence (überfällig, heute, diese Woche, später, ohne Frist) ; erledigt n'y est pas", async () => {
    const { postfach, quelleOk } = await coque();
    const b = postfach([quelleOk("a", [
      { id: "s", frist: "2026-12-30" }, { id: "o" }, { id: "u", frist: "2026-11-01" }, { id: "h", frist: "2026-11-12" },
      { id: "w", frist: "2026-11-15" }, { id: "e", stand: "erledigt", frist: "2026-11-01" }])], { heuteIso: "2026-11-12" });
    expect(b.zuErledigen.map((e) => e.id)).toEqual(["u", "h", "w", "s", "o"]);
    expect(b.n).toBe(5);
  });
  it("③ « Nach Zeitraum » range tout (erledigt compris) par mois, le plus récent d'abord", async () => {
    const { postfach, quelleOk } = await coque();
    const b = postfach([quelleOk("a", [{ id: "1", datum: "2026-10-03" }, { id: "2", datum: "2026-11-02", stand: "erledigt" }, { id: "3" }])]);
    expect(b.nachZeitraum.map((g) => [g.monat, g.n])).toEqual([["2026-11", 1], ["2026-10", 1], ["ohne Datum", 1]]);
  });
});

describe("525 · le Lohn-Postfach (lohnPostfach.js)", () => {
  it("④ Klärung : seuls les cas ouverts, geste vers l'onglet Klärung, Frist reprise", async () => {
    const { klaerungQuelle } = await lohn();
    const q = klaerungQuelle([{ id: "k1", name: "MA-A", status: "Frage gesendet", frist: "2026-11-01", monat: "2026-10" },
      { id: "k2", name: "MA-B", status: "für Lohn freigegeben" }, { id: "k3", name: "MA-C", status: "Klärung erforderlich", verworfen: true }]);
    expect(q.ok).toBe(true);
    expect(q.eintraege.map((e) => e.id)).toEqual(["klaerung:k1"]);
    expect(q.eintraege[0]).toMatchObject({ geste: { seg: "klaerung" }, frist: "2026-11-01", stand: "in_arbeit" });
  });
  it("⑤ Kraftstoff-Abzüge : « vorgeschlagen » est à faire, une décision est erledigt", async () => {
    const { abzugQuelle } = await lohn();
    const q = abzugQuelle([{ id: "a1", maName: "MA-A", betrag: 12.5, status: "vorgeschlagen", monat: "2026-11" }, { id: "a2", status: "bestaetigt" }]);
    expect(q.eintraege.map((e) => [e.id, e.stand])).toEqual([["abzug:a1", "neu"], ["abzug:a2", "erledigt"]]);
    expect(q.eintraege[0].geste).toEqual({ seg: "abzuege" });
  });
  it("⑥ mois à clore : les trois mois d'avant qui ne sont pas « geschlossen »", async () => {
    const { monateQuelle } = await lohn();
    const q = monateQuelle({ "2026-10": { status: "geschlossen" }, "2026-09": { status: "offen" } }, "2026-11-12");
    expect(q.eintraege.map((e) => e.objekt)).toEqual(["2026-09", "2026-08"]);
  });
  it("⑦ absences : Urlaub et Krank approuvés seulement (QCM 8 a), déjà décidées → erledigt", async () => {
    const { abwesenheitQuelle } = await lohn();
    const q = abwesenheitQuelle([{ id: "u1", typ: "urlaub", status: "genehmigt", name: "MA-A", von: "2026-11-03", bis: "2026-11-05" },
      { id: "u2", typ: "urlaub", status: "beantragt", name: "MA-B", von: "2026-11-03" },
      { id: "s1", typ: "sonstiges", status: "genehmigt", name: "MA-C", von: "2026-11-03" }], "2026-11-12");
    expect(q.eintraege.map((e) => [e.id, e.stand])).toEqual([["abw:u1", "erledigt"]]);
  });
  it("⑧ une source pas encore lue ou en échec est muette (jamais « rien »)", async () => {
    const { klaerungQuelle, abzugQuelle } = await lohn();
    expect(klaerungQuelle(null).ok).toBe(false);
    expect(abzugQuelle([], "HTTP 500")).toMatchObject({ ok: false, grund: "HTTP 500" });
  });
  it("⑨ interrupteur AUS par défaut ; le Lohn monte l'onglet seulement allumé", async () => {
    const { lohnPostfachAn, LOHN_POSTFACH_SCHALTER } = await lohn();
    expect(LOHN_POSTFACH_SCHALTER).toBe("postfach:lohn");
    expect(lohnPostfachAn({})).toBe(false);
    expect(lohnPostfachAn({ "postfach:lohn": "an" })).toBe(true);
    const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/\{lohnPostfachAn\(readFromKarte\(\)\) && <button[^\n]{0,200}setSeg\("postfach"\)/);
    expect(src).toMatch(/seg === "postfach" && !nurSuivi && lohnPostfachAn\(readFromKarte\(\)\) && <LohnPostfach onSeg=\{\(s, m\) => \{ if \(m\) setLohnMonat\(m\); setSeg\(s\); \}\} \/>/);
  });
});
