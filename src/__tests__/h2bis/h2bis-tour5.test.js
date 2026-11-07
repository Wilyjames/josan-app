// ============================================================
//  H2-bis · TOUR 5 (06.11.2026) — rejet de bf019f459, bloquant B-1, et la décision du coordinateur :
//   (1) une entrée garée `spur_zu_gross` n'écrase JAMAIS le serveur, décidée ou non : deux gestes seulement,
//       « Version des Kollegen behalten » (ausstandVerwerfen) et « Meine Version als Datei sichern »
//       (téléchargement de MES valeurs, puis la même mise au Papierkorb) ; la Tafel dit pourquoi.
//   (2) le geste groupé « Prüfen & senden » ne décide aucune entrée garée : une par une.
//   (3) `entschieden` s'efface quand la version du serveur a changé depuis la décision.
//   (4) aucune valeur du collègue ne disparaît, dans aucun chemin (N1, N2, N3).
//   mineur : le motif du rejet (grund) est haché au journal.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { welt, platte, NETZ } from "../h2/_fusion-welt.js";
import * as KT from "../../lib/kollisionsText.js";
const haltGesten = (x) => (typeof KT.haltGesten === "function" ? KT.haltGesten(x) : null);

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const pgBytes = (x) => new TextEncoder().encode(JSON.stringify(x).replace(/("(?:[^"\\]|\\.)*")|([:,])/g, (m, s, p) => (s ? s : p + " "))).length;
async function laden(W, P, tabelle = []) {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls); vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { if (pgBytes(z.details ?? null) > 65536) throw new Error("zu groß"); tabelle.push(z); } }));
  const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
  return S;
}
const file = (P) => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
const F = (n, c, len = 0) => Object.fromEntries(Array.from({ length: n }, (_, i) => ["f" + i, c + i + "-".repeat(len)]));
function setup(W, P, K, kollege, meins, alt) {
  W.legeAn(K, alt, 1000); W.fremdSchreibt(K, kollege, 2000);
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(meins), ts: 5000, grund: "netz", erw: { da: true, v: 1 } } }));
  P.ls.setItem("ausstand:basis", JSON.stringify({ [K]: JSON.stringify(alt) }));
  P.voll("ausstand:ueberschrieben");
}
// le geste groupé tel que le bandeau le joue (OfflineLeiste, `bestaetigen` sans clé choisie)
const LEISTE = readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
const TAFEL = readFileSync(new URL("../../modules/diagnose/components/WarteschlangeTafel.jsx", import.meta.url), "utf8");

describe("B-1 · (1) une entrée spur_zu_gross décidée n'écrase rien", () => {
  it("N1 · 250 conflits : Bestaetigen refusé, KOLLEGE-249 reste au serveur", async () => {
    const W = welt(), P = platte(), tab = []; const K = "state:n1";
    setup(W, P, K, F(250, "KOLLEGE-"), F(250, "MEINS-"), F(250, "ALT-"));
    const S = await laden(W, P, tab);
    await S.ausstandSenden();
    expect(file(P)[K].geparkt.ursache).toBe("spur_zu_gross");
    for (const x of S.ausstehendeSchreibungen()) if (x.wartetAufBestaetigung) S.ausstandBestaetigen(x.key);   // l'ancien geste groupé, joué quand même
    for (let i = 0; i < 3; i++) await S.ausstandSenden();
    await S.spurNachholen(); await new Promise((r) => setTimeout(r, 600));
    expect(W.wert(K).f249).toBe("KOLLEGE-249");
    expect(W.wert(K).f0).toBe("KOLLEGE-0");
    expect(file(P)[K].geparkt.ursache, "toujours garée").toBe("spur_zu_gross");
    expect(tab.some((z) => z.aktion === "ausstand_automatisch_zusammengefuehrt")).toBe(false);
  });
  it("N2 · 5 × 15 000 : Bestaetigen rend false, rien ne part ; les deux gestes ne perdent rien", async () => {
    const W = welt(), P = platte(), tab = []; const K = "state:n2";
    setup(W, P, K, F(5, "KOLLEGE-", 15000), F(5, "MEINS-", 15000), F(5, "ALT-", 15000));
    W.teamSpeicher.kontoId = () => "konto-a";   // tour 6 · 4 : l'export exige un compte connu
    { const f = JSON.parse(P.ls.getItem("ausstand:schreiben")); f[K].konto = "konto-a"; P.ls.setItem("ausstand:schreiben", JSON.stringify(f)); }   // H2-ter · 3 : sans signature, l'hôte connaissant les comptes, elle serait garée konto_unbekannt avant la fusion
    const S = await laden(W, P, tab);
    await S.ausstandSenden();
    expect(S.ausstandBestaetigen(K)).toBe(false);
    await S.ausstandSenden(); await S.ausstandSenden();
    expect(W.wert(K).f0.startsWith("KOLLEGE-0-")).toBe(true);
    // (b) « Meine Version als Datei sichern » : MES valeurs, entières
    const d = typeof S.ausstandAlsDatei === "function" ? S.ausstandAlsDatei(K) : { ok: false };
    expect(d.ok).toBe(true);
    expect(d.dateiname).toMatch(/\.json$/);
    const inhalt = JSON.parse(d.inhalt);
    expect(inhalt.key).toBe(K);
    expect(inhalt.wert.f4).toBe("MEINS-4" + "-".repeat(15000));
    expect(d.inhalt).not.toContain("KOLLEGE");
    // (a) « Version des Kollegen behalten » : ma saisie au Papierkorb, le serveur garde le collègue
    expect((await S.ausstandVerwerfen(K, "Version des Kollegen behalten", null)).ok).toBe(true);
    expect(file(P)[K]).toBeUndefined();
    expect(P.ls.getItem("ausstand:papierkorb")).toContain("MEINS-4");
    expect(W.wert(K).f4.startsWith("KOLLEGE-4-")).toBe(true);
  });
  it("un autre compte ne télécharge pas ma saisie", async () => {
    const W = welt(), P = platte(); const S = await laden(W, P);
    expect(typeof S.ausstandAlsDatei).toBe("function");
    expect(S.ausstandAlsDatei("state:rien").ok).toBe(false);
  });
});

describe("B-1 · (1) décidée pour une AUTRE cause, puis trace impossible", () => {
  it("garée spur_zu_gross, jamais envoyée : la valeur du collègue reste", async () => {
    const W = welt(), P = platte(), tab = []; const K = "state:n1vorab";
    const gross = (c) => ({ a: c + "-".repeat(25000) });
    W.legeAn(K, gross("ALT"), 1000); W.fremdSchreibt(K, gross("KOLLEGE"), 2000);
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(gross("MEINS")), ts: 5000, grund: "netz", vorab: true, erw: { da: true, v: 1 } } }));
    P.voll("ausstand:ueberschrieben");
    const S = await laden(W, P, tab);
    await S.ausstandSenden();
    expect(file(P)[K].geparkt.ursache).toBe("vorab_ohne_ausgangsstand");
    expect(S.ausstandBestaetigen(K)).toBe(true);
    for (let i = 0; i < 3; i++) await S.ausstandSenden();
    await S.spurNachholen();
    expect(W.wert(K).a.startsWith("KOLLEGE")).toBe(true);
    const e = file(P)[K];
    expect(e.geparkt && e.geparkt.ursache).toBe("spur_zu_gross");
    expect(e.entschieden, "la décision passée ne vaut plus").toBeFalsy();
    expect(S.ausstandBestaetigen(K)).toBe(false);
  });
});

describe("B-1 · (2) le geste groupé ne décide aucune entrée garée", () => {
  it("le bandeau ne confirme que la clé choisie, une par une", () => {
    const i = LEISTE.indexOf("const bestaetigen = async () => {");
    const bloc = LEISTE.slice(i, i + 700);
    expect(bloc).toContain("if (x.wartetAufBestaetigung && x.key === einzeln.current && haltGesten(x).senden) ausstandBestaetigen(x.key);");
    expect(LEISTE).not.toContain("if (x.wartetAufBestaetigung) ausstandBestaetigen(x.key);");
    expect(LEISTE, "plus de bouton groupé").not.toContain("onClick={bestaetigen}");
  });
  it("les gestes d'une entrée garée : spur_zu_gross n'a pas d'envoi", () => {
    expect(haltGesten({ wartetAufBestaetigung: true, geparkt: { ursache: "spur_zu_gross" } })).toEqual({ senden: false, datei: true, verwerfen: true, zuGross: true });
    expect(haltGesten({ wartetAufBestaetigung: true, geparkt: { ursache: "positionell" } })).toEqual({ senden: true, datei: false, verwerfen: true, zuGross: false });
    expect(haltGesten({ grund: "verweigert" })).toEqual({ senden: false, datei: false, verwerfen: true, zuGross: false });
  });
  it("le bandeau et la Tafel disent pourquoi", () => {
    for (const s of ['tt("zu groß, um die Kollegen-Version zu sichern")', 'tt("Meine Version als Datei sichern")', 'tt("Version des Kollegen behalten")'])
      expect(LEISTE).toContain(s);
    expect(TAFEL).toContain('tt("zu groß, um die Kollegen-Version zu sichern")');
  });
});

describe("B-1 · (3) N3 : décidée, l'envoi tombe, le serveur change : la décision s'efface", () => {
  it("regarée sur l'état nouveau, NEUER reste au serveur, ma saisie reste en file", async () => {
    const W = welt(), P = platte(); const K = "state:n3vorab";
    W.legeAn(K, { a: "ALT" }, 1000); W.fremdSchreibt(K, { a: "KOLLEGE" }, 2000);
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify({ a: "MEINS" }), ts: 5000, grund: "netz", vorab: true, erw: { da: true, v: 1 } } }));
    const S = await laden(W, P);
    await S.ausstandSenden();
    expect(file(P)[K].geparkt.ursache).toBe("vorab_ohne_ausgangsstand");
    expect(S.ausstandBestaetigen(K)).toBe(true);
    W.wirf(NETZ()); await S.ausstandSenden(); W.heile();
    expect(file(P)[K].entschieden).toBe(true);
    W.fremdSchreibt(K, { a: "NEUER" }, 9000);
    await S.ausstandSenden(); await S.ausstandSenden();
    const e = file(P)[K];
    expect(e, "ma saisie reste en file").toBeTruthy();
    expect(JSON.parse(e.json).a).toBe("MEINS");
    expect(e.entschieden, "la décision est effacée").toBeFalsy();
    expect(e.geparkt && e.geparkt.ursache).toBe("vorab_ohne_ausgangsstand");
    expect(W.wert(K).a).toBe("NEUER");
  });
  it("sans changement au serveur, la décision tient (la saisie part)", async () => {
    const W = welt(), P = platte(); const K = "state:n3gleich";
    W.legeAn(K, { a: "ALT" }, 1000); W.fremdSchreibt(K, { a: "KOLLEGE" }, 2000);
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify({ a: "MEINS" }), ts: 5000, grund: "netz", vorab: true, erw: { da: true, v: 1 } } }));
    const S = await laden(W, P);
    await S.ausstandSenden();
    expect(S.ausstandBestaetigen(K)).toBe(true);
    W.wirf(NETZ()); await S.ausstandSenden(); W.heile();
    await S.ausstandSenden();
    expect(file(P)[K]).toBeUndefined();
    expect(W.wert(K).a).toBe("MEINS");
    expect(P.ls.getItem("ausstand:ueberschrieben") || "", "la valeur écrasée est gardée").toContain("KOLLEGE");
  });
});

describe("mineur · le motif du rejet au journal", () => {
  it("haché ; le Papierkorb garde le texte", async () => {
    const W = welt(), P = platte(); const K = "state:grund";
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: "{\"a\":1}", ts: 7, grund: "verweigert" } }));
    const S = await laden(W, P);
    expect((await S.ausstandVerwerfen(K, "Erika sagt nein", null)).ok).toBe(true);
    expect(P.ls.getItem("ausstand:journal2")).not.toContain("Erika");
    expect(S.ausstandJournal().find((z) => z.ev === "verworfen").motiv).toMatch(/^g-[0-9a-f]{16}$/);
    expect(P.ls.getItem("ausstand:papierkorb")).toContain("Erika sagt nein");
  });
});
