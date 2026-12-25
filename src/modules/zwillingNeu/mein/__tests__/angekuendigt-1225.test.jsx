// ZWILLING-SMART-3 · 25.12.2026 — « Angekündigt » : wer was sieht, ein Druck genügt, und « eingelegt » steht erst da, wenn der Auftrag neu gelesen ist.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Angekuendigt, { AngekuendigtBild } from "../Angekuendigt1225.jsx";
import { angekuendigtAn, angekuendigtVon, ANGEKUENDIGT_SCHALTER, einspruchEinlegen, naechstesEnde } from "../angekuendigt1225.js";
import ZUSTAENDIG from "../zustaendig.gen.json";
import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js";
const JETZT = Date.parse("2026-12-25T09:00:00Z"), in_ = (h) => new Date(JETZT + h * 36e5).toISOString();
const A = (id, h, x = {}) => ({ id, status: "einspruch_frist", stufe: 4, geste: "ln.ln.anfordern.lnAnfordern", ablauf: "D2.ln.anfordern", einspruch_bis: in_(h), entwurf: { key: `k${id}`, titel: "Beispielhausen Bf" }, ...x });
const gesteVon = () => ({ text: "Leistungsnachweis beim Sakra anfordern" }), von = (l, x = {}) => angekuendigtVon(l, { profil: "lnb", zustaendig: ZUSTAENDIG, jetzt: JETZT, gesteVon, ...x });

describe("zwilling:angekuendigt_1225", () => {
  it("nur « an » zählt ; aus : nichts wird gezeichnet", () => {
    expect(angekuendigtAn((k) => k === ANGEKUENDIGT_SCHALTER)).toBe(true); expect(angekuendigtAn(() => undefined)).toBe(false); expect(angekuendigtAn(() => { throw new Error("x"); })).toBe(false);
    expect(renderToStaticMarkup(<Angekuendigt profil="lnb" huelle={(x) => x} />)).toBe("");
  });
  it("das zuständige Profil sieht den Auftrag, die Leitung jeden, ein anderes Büro-Profil nichts ; Frist vorbei, Lohn oder schon entschieden : nicht dabei", () => {
    const l = [A("2", 20), A("1", 3), A("alt", -1), A("ja", 5, { status: "wartet_ja" }), A("lohn", 5, { ablauf: "D5.lohn.monat", geste: "lohn.x" })];
    expect(von(l).map((z) => z.id)).toEqual(["1", "2"]); expect(naechstesEnde(von(l))).toBe(JETZT + 3 * 36e5); expect(von(null)).toBeNull();
    for (const p of BUERO_PROFILE) expect([p, von(l, { profil: p }).length]).toEqual([p, (ZUSTAENDIG[p] || []).includes("D2.ln.anfordern") ? 2 : 0]);
    expect(von(l, { profil: "chefin", leitung: true })).toHaveLength(2); expect(von([A("f", 5, { fuer_dich: true })], { profil: "material" })).toHaveLength(1);
  });
  it("die Zeile : was, worauf, bis wann mit Tag, ein Knopf ; angehalten und fremde Entscheidung sind gesagt", () => {
    const z = von([A("1", 2), A("2", 20), A("3", 21, { darf_entscheiden: false, entscheidet: "Das entscheidet die Leitung." })], { namen: { 1: "Beispielhausen Bf · an Linus Tannreich" }, gestoppt: new Set(["ln"]), domaeneVon: () => "ln" });
    const h = renderToStaticMarkup(<AngekuendigtBild zeilen={z} jetzt={JETZT} onEinspruch={() => {}} onAlle={() => {}} />);
    expect(h).toContain("Leistungsnachweis beim Sakra anfordern"); expect(h).toContain("an Linus Tannreich"); expect(h).toContain("Angehalten, bis der Bereich wieder startet. Einspruch bis heute um 12:00 Uhr"); expect(h).toContain("Einspruch bis morgen um 06:00 Uhr"); expect(h).toContain("Angehalten, bis der Bereich wieder startet.");
    expect(h.match(/data-geste="zwilling-einspruch"/g)).toHaveLength(2); expect(h).toContain("Das entscheidet die Leitung."); expect(h).not.toContain("zeigen");
  });
  it("mehr als drei : drei, dann alle", () => {
    const z = von([1, 2, 3, 4, 5].map((i) => A(String(i), i))), h = (alle) => renderToStaticMarkup(<AngekuendigtBild zeilen={z} jetzt={JETZT} alle={alle} />);
    expect(h(false).match(/zan-zeile/g)).toHaveLength(3); expect(h(false)).toContain("Alle 5 zeigen"); expect(h(true).match(/zan-zeile/g)).toHaveLength(5);
  });
  it("der Einspruch ist erst « eingelegt », wenn die neue Lesung ihn nicht mehr wartend zeigt", async () => {
    const a = A("1", 5), lauf = (nein, lesen) => einspruchEinlegen(a, { nein: vi.fn(async () => nein), lesen }).then((r) => r.stand);
    expect(await lauf({ lief: true }, async () => [])).toBe("ok"); expect(await lauf({ lief: true }, async () => [a])).toBe("nein"); expect(await lauf({ lief: true }, async () => ({ fehler: true }))).toBe("offen");
    expect(await lauf({ lief: false, grund: "server" }, async () => [])).toBe("vorbei"); expect(await lauf({ lief: false }, async () => [a])).toBe("nein"); expect(await lauf({ lief: false }, async () => { throw new Error("weg"); })).toBe("nein");
  });
  it("nach der Antwort kein Knopf mehr, die Zeile bleibt mit ihrem Satz ; nicht gespeichert : der Knopf bleibt", () => {
    expect(renderToStaticMarkup(<AngekuendigtBild zeilen={von([A("1", 2)])} jetzt={JETZT} onEinspruch={() => {}} />)).toContain("Geht heute um 12:00 Uhr von selbst los.");
    const z = von([A("1", 5), A("2", 6)]), h = renderToStaticMarkup(<AngekuendigtBild zeilen={z} jetzt={JETZT} antworten={{ 1: "ok", 2: "nein" }} />);
    expect(h).toContain("Erledigt bei k1 · Beispielhausen Bf: gestoppt."); expect(h).toContain("nicht gespeichert"); expect(h.match(/data-geste="zwilling-einspruch"/g)).toHaveLength(1);
  });
});
