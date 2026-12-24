// A5 · 24.12.2026 — serveur en panne à l'instant du « Ja » : l'écran ne dit « fait » qu'après le serveur. Monde inventé.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { welt, platte, ladeStorage } from "../../__tests__/h2/_fusion-welt.js";

let W, S, T, V, kaputt, refus, spuren;
const K = "state:antraege", F = "state:lohnfreigabe";
beforeEach(async () => {
  W = welt(); const P = platte(); kaputt = false; refus = null; spuren = [];
  for (const f of ["set", "setIfVersion"]) { const alt = W.teamSpeicher[f]; if (alt) W.teamSpeicher[f] = async (k, ...a) => { if (kaputt) throw Object.assign(new Error("Störung"), { status: 503 }); if (refus) throw Object.assign(new Error(refus.message), refus); return alt(k, ...a); }; }
  S = await ladeStorage(W, P);
  vi.doMock("../verlauf.js", async (o) => ({ ...(await o()), logEreignis: async (e) => { if (e.domaene === "lohn") spuren.push(e); } }));
  vi.doMock("../../modules/notifications/repository.js", async (o) => ({ ...(await o()), notificationsRepository: { sende: async () => {}, sendeAlle: async () => {}, zurueckziehen: async () => {} } }));
  T = await import("../ehrlicherToast1224.js"); V = await import("../../modules/lohn/freigabeWartet.js");
  W.legeAn(K, []); W.legeAn(F, {}); W.legeAn("state:notifv2", []);
}, 60000);
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const sagen = (msg, art = "ok", o) => new Promise((r) => { T.ehrlichZeigen(msg, art, (m, t) => r([m, t]), o); });

describe("A5 · le message", () => {
  it("témoin : le serveur a la saisie → le message tel quel, tout de suite", async () => {
    await S.sSet(K, [{ id: "a", status: "genehmigt" }]); expect(await sagen("Antrag genehmigt")).toEqual(["Antrag genehmigt", "ok"]);
  });
  it("503 : jamais « genehmigt » seul ; la file vidée, le message suivant redevient simple", async () => {
    kaputt = true; await S.sSet(K, [{ id: "a", status: "genehmigt" }]);
    const [m, t] = await sagen("✓ Antrag bearbeitet"); expect(t).toBe("warn"); expect(m).toBe("Noch nicht beim Server: „Antrag bearbeitet“. Es wird gesendet, sobald er wieder antwortet."); expect(W.wert(K)).toEqual([]);
    kaputt = false; await S.ausstandSenden(); expect(W.wert(K)[0].status).toBe("genehmigt"); expect(await sagen("Antrag genehmigt")).toEqual(["Antrag genehmigt", "ok"]);
  });
  it("une cloche seule en file ne change pas le message ; ni une vieille saisie", async () => {
    kaputt = true; await S.sSet("state:notifv2", [{ id: "n" }]); expect(T.schlangeJetzt()).toBe("");
    await S.sSet(K, [{ id: "a" }]); expect(T.schlangeJetzt()).toBe("wartet"); expect(T.schlangeJetzt(Date.now() + T.FRISCH_MS + 1)).toBe("");
  });
  it("la vraie file : pendant l'envoi « unterwegs », après la réponse rien", async () => {
    let frei; const tor = new Promise((r) => { frei = r; }); for (const f of ["set", "setIfVersion"]) { const alt = W.teamSpeicher[f]; if (alt) W.teamSpeicher[f] = async (...a) => { await tor; return alt(...a); }; }
    const lauf = S.sSet(K, [{ id: "a" }]); await new Promise((r) => setTimeout(r, 20)); expect(T.schlangeJetzt()).toBe("unterwegs"); const wort = sagen("Gespeichert"); frei(); await lauf; expect(T.schlangeJetzt()).toBe(""); expect(await wort).toEqual(["Gespeichert", "ok"]);
  });
  it("en route : on attend la réponse, puis on dit le vrai ; la patience a une fin", async () => {
    const folge = ["unterwegs", "unterwegs", ""]; expect(await sagen("Gespeichert", "ok", { stand: () => folge.shift(), takt: 1 })).toEqual(["Gespeichert", "ok"]);
    const f2 = ["unterwegs", "wartet"]; expect((await sagen("Gespeichert", "ok", { stand: () => f2.shift(), takt: 1 }))[1]).toBe("warn");
    expect((await sagen("Gespeichert", "ok", { stand: () => "unterwegs", takt: 1, geduld: 5 }))[1]).toBe("warn");
  });
  it("erreurs, avertissements, « ⏳ », et ce qui le dit déjà : inchangés", async () => {
    const stand = () => "wartet";
    for (const [m, t] of [["Fehler", "err"], ["Achtung", "warn"], ["⏳ wird gebucht", "ok"], ["Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist.", "ok"], ["Link kopiert", "ok"]]) expect(await sagen(m, t, { stand })).toEqual([m, t]);
  });
  it("chaque message de l'app passe par là", () => {
    const t = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8"); expect(t).toContain('const id=uid();ehrlichZeigen(msg,type,(msg,type)=>{');
  });
});
describe("A5 · la ligne", () => {
  it("marquée tant que sa décision attend, propre ensuite ; la voisine jamais ; liste, sous-liste et carte", async () => {
    const R = "state:rechnungzuordnung", M = "state:material"; W.legeAn(K, [{ id: "a", s: 0 }, { id: "b", s: 0 }]); W.legeAn(M, { rueckgaben: [{ id: "r", s: 0 }] }); W.legeAn(R, { k1: { nr: "1" } });
    const [a, m, r] = [await S.sGet(K, []), await S.sGet(M, {}), await S.sGet(R, {})]; kaputt = true;
    await S.sSet(K, a.map((x) => (x.id === "a" ? { ...x, s: 1 } : x))); await S.sSet(M, { ...m, rueckgaben: [{ id: "r", s: 1 }] }); await S.sSet(R, { ...r, k1: { nr: "1", bezahltAm: "2026-12-23" } });
    expect([S.zeileWartet(K, "a"), S.zeileWartet(K, "b"), S.zeileWartet(M, "r", "rueckgaben"), S.zeileWartet(R, "k1")]).toEqual([true, false, true, true]);
    kaputt = false; await S.ausstandSenden(); expect([S.zeileWartet(K, "a"), S.zeileWartet(M, "r", "rueckgaben"), S.zeileWartet(R, "k1")]).toEqual([false, false, false]);
  });
  it.each([["../../legacy/App.jsx", 'schluessel="state:antraege" id={a.id} klasse="wchip amber"'], ["../../modules/antraege/components/SonstigeAntraegeBereich.jsx", 'schluessel="state:sonstige_antraege" liste="antraege"'], ["../../modules/material/components/MaterialVerfolgung.jsx", 'schluessel="state:material" liste="rueckgaben"'], ["../../modules/ln/components/ZahlungseingangFeld.jsx", 'schluessel="state:rechnungzuordnung" id={e.key}']])("%s porte la marque", (d, w) => { expect(readFileSync(new URL(d, import.meta.url), "utf8")).toContain(w); });
});
describe("A5 · mois clos pendant l'attente", () => {
  const k = "2026-11|a", rec = { monat: "2026-11", mitarbeiterId: "a", name: "Anna Test", status: "freigegeben", freigabeTs: "2026-12-24T01:00:00Z" };
  const warten = async (teil = true) => { W.teamSpeicher.teilSchluessel = (x) => teil && x === F; kaputt = true; await S.sSet(F, { [k]: rec }); expect(V.freigabeWartetMerken([k], [{ k, ts: rec.freigabeTs, n: { id: "x" } }])).toBe(true); kaputt = false; };
  it.each([["hint", { hint: "lohnfreigabe_monat_zu", message: "refus" }], ["texte", { message: "Monat 2026-11 ist abgeschlossen" }]])("le vrai motif (%s), une ligne au Verlauf, une seule", async (_n, r) => {
    await warten(); expect(V.freigabeWartetStand()).toBe(k); expect(spuren).toEqual([]);
    refus = { code: "42501", status: 403, ...r }; await S.ausstandSenden();
    expect(S.teilAbgelehnteSchreibungen()[0].teilText).toBe("Der Monat ist abgeschlossen");
    V.freigabeWartetStand(); V.freigabeWartetStand(); expect(spuren).toHaveLength(1);
    expect(spuren[0]).toMatchObject({ domaene: "lohn", aktion: "lohn_freigabe_nicht_angenommen", ref: k, vorher: "freigegeben", grund: "Der Monat ist abgeschlossen", details: { name: "Anna Test", monat: "2026-11" } });
    expect(V.freigabeAbgelehntSatz()).toBe("Der Server hat die Freigabe nicht angenommen: Der Monat ist abgeschlossen. Die Zeile ist nicht freigegeben.");
    refus = null; await S.teilErneutSenden(); await S.ausstandSenden(); expect(W.wert(F)[k], "« Erneut versuchen » après réouverture").toBeTruthy();
    V.freigabeWartetStand(); await vi.waitFor(() => expect(spuren).toHaveLength(2)); expect(spuren[1]).toMatchObject({ aktion: "lohn_freigabe_angenommen", ref: k });
  });
  it("refus qui met la saisie de côté tout de suite : la même ligne, une seule", async () => {
    await warten(false); refus = { code: "42501", status: 403, hint: "lohnfreigabe_monat_zu", message: "refus" }; await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().some((x) => x.key === F)).toBe(false); V.freigabeWartetStand(); V.freigabeWartetStand();
    await vi.waitFor(() => expect(spuren).toHaveLength(1)); await new Promise((r) => setTimeout(r, 30)); expect(spuren).toHaveLength(1); expect(spuren[0]).toMatchObject({ aktion: "lohn_freigabe_nicht_angenommen", ref: k, grund: "Der Monat ist abgeschlossen" });
  });
  it("arrivée au serveur sans refus : aucune ligne de plus", async () => { await warten(); await S.ausstandSenden(); V.freigabeWartetStand(); await new Promise((r) => setTimeout(r, 30)); expect(spuren).toEqual([]); });
  it("un refus de droit garde son mot", async () => {
    await warten(); refus = { code: "42501", status: 403, message: "new row violates row-level security policy" }; await S.ausstandSenden();
    expect(S.teilAbgelehnteSchreibungen()[0].teilText).toBe("keine Berechtigung für diesen Eintrag"); V.freigabeWartetStand(); expect(spuren[0].grund).toBe("keine Berechtigung für diesen Eintrag");
  });
  it("les deux codes ont leur nom allemand", async () => { const t = readFileSync(new URL("../../modules/verlauf/aktionen.js", import.meta.url), "utf8"); for (const a of ["lohn_freigabe_nicht_angenommen:", "lohn_freigabe_angenommen:"]) expect(t).toContain(a); });
});
describe("A5 · la trace au Verlauf", () => {
  const journal = async (rpc) => { vi.resetModules(); vi.doUnmock("../verlauf.js"); vi.doMock("../../supabase.js", () => ({ supabase: { rpc } })); vi.doMock("../verlaufTabelle.js", async (o) => ({ ...(await o()), verlaufModus: () => "tables" })); return import("../verlauf.js"); };
  const e = { domaene: "material", aktion: "rueckgabe_geprueft", ref: "r1" };
  it("serveur en panne (503) : la ligne attend, le geste ne tombe pas", async () => {
    const J = await journal(async () => ({ data: null, error: { message: "Störung" }, status: 503 })); expect(await J.logEreignis(e)).toMatchObject({ aktion: "rueckgabe_geprueft", ref: "r1" }); expect(J.verlaufOffen().length ?? J.verlaufOffen()).toBeGreaterThan(0);
  });
  it("un vrai refus (403) se dit toujours", async () => { const J = await journal(async () => ({ data: null, error: { message: "nein", code: "42501" }, status: 403 })); await expect(J.logEreignis(e)).rejects.toThrow(); });
});
