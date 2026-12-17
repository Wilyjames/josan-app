// ============================================================
//  VERNETZUNG V6.reprise · verw (17.12.2026) — recadrage de la Chefin : le plafond d'un pas = ce que le code permet.
//  Les pas verw qui ont une porte d'écriture reçoivent un exécuteur ; on prouve, porte factice par porte factice :
//   ① droits (rechte_setzen, une case ; rechte_je_konto_geben / _beenden) : exécution puis Rückgängig inverse ; ≤ 4
//   ② ArbZG (arbzg_regelung_setzen, relu avant) et « Planung nach Vertrag » (une clé) : la valeur d'avant revient ; ≤ 4
//   ③ Pflicht ein/aus, Funktionen (la liste d'avant revient), Schulung (Rückgängig = schulungLoeschen) : ≤ 4
//   ④ endgültig löschen (Dokument, Dokumenttyp) et Urlaub-Einheit : sans rückweg → ≤ 3 (Ja), jamais seuls
//   ⑤ chaque pas verw resté à 1 ou 2 dit une raison ; aucune ne dit plus « nur von Hand » par simple prudence
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const R = vi.hoisted(() => ({ rufe: [], arbzg: false, pnv: { sperre: false, toleranz: 10 }, funktionen: { m1: ["375 HIB"] } }));
vi.mock("../../rechte.js", async (orig) => ({ ...(await orig()),
  rechteSetzen: async (_sb, l) => { R.rufe.push(["rechte", l]); return true; },
  jeKontoGeben: async (_sb, a) => { R.rufe.push(["geben", a]); return {}; },
  jeKontoBeenden: async (_sb, a) => { R.rufe.push(["beenden", a]); return {}; } }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async (n, a) => { R.rufe.push([n, a]); if (n === "arbzg_regelung_setzen") { R.arbzg = a.p_an; return { data: { nachher: a.p_an ? "an" : "aus" }, error: null }; } return { data: {}, error: null }; } } }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), leseReadFrom: async () => ({ "planung:arbzg_streng": R.arbzg ? "an" : "aus" }) }));
vi.mock("../../../modules/stammdaten/planungNachVertragQuellen.js", async (orig) => ({ ...(await orig()),
  frischLesen: async () => ({ ...R.pnv }), regelungSetzen: async (f, w) => { R.rufe.push(["pnv", f, w]); R.pnv[f] = f === "sperre" ? w === "an" : Number(w); return {}; } }));
vi.mock("../../storage.js", async (orig) => ({ ...(await orig()), sGet: async (k) => (k === "state:verwaltung" ? { maFunktionen: { ...R.funktionen } } : k === "app:stammdaten" ? { mitarbeiter: [{ id: "m1" }] } : null) }));
vi.mock("../../../modules/verwaltung/urlaubEinheitSchreiben.js", async (orig) => ({ ...(await orig()), einheitUmstellen: async (a) => { R.rufe.push(["einheit", a.mitarbeiter.length]); return { geschrieben: 1, zeilen: [], grund: "ok" }; } }));
vi.mock("../../../modules/verwaltung/repository.js", async (orig) => { const echt = await orig(); return { ...echt, verwaltungRepository: { ...echt.verwaltungRepository,
  dokumentTypPflichtUmschalten: async (id, ak, p) => { R.rufe.push(["pflicht", id, p]); return { id, pflicht: p }; },
  funktionenSetzen: async (ma, l) => { R.rufe.push(["funktionen", ma, l]); R.funktionen[ma] = l; return l; },
  schulungSpeichern: async (s) => { R.rufe.push(["schulung", s.thema, s.kosten]); return { id: "s9" }; },
  schulungLoeschen: async (id) => { R.rufe.push(["schulungWeg", id]); return {}; },
  dokumentEndgueltigLoeschen: async (a) => { R.rufe.push(["dokWeg", a.id]); return {}; },
  dokumentTypEndgueltigLoeschen: async (a) => { R.rufe.push(["typWeg", a.id]); return {}; } } }; });
import { gesteVon, gesteDeckel, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { registrieren } from "../wirkung/verw.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
beforeEach(() => { R.rufe = []; R.arbzg = false; R.pnv = { sperre: false, toleranz: 10 }; R.funktionen = { m1: ["375 HIB"] }; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · verw · ① droits", () => {
  it("une case : exécution puis Rückgängig inverse ; droit par compte : geben puis beenden ; ≤ 4", async () => {
    const { x, e } = await lauf("re.module", { drole: "teamleiter", recht: "schreiben.plan", an: true });
    expect(R.rufe.at(-1)).toEqual(["rechte", [{ drole: "teamleiter", recht: "schreiben.plan", an: true }]]);
    await x.rueckgaengig(e, {}, {});
    expect(R.rufe.at(-1)).toEqual(["rechte", [{ drole: "teamleiter", recht: "schreiben.plan", an: false }]]);
    const k = await lauf("re.jeKonto", { konto: "k1", recht: "baustellen.adresse_bearbeiten", bis: "2026-12-31" });
    expect(R.rufe.at(-1)[0]).toBe("geben");
    await k.x.rueckgaengig(k.e, {}, k.erg);
    expect(R.rufe.at(-1)).toEqual(["beenden", { konto: "k1", recht: "baustellen.adresse_bearbeiten" }]);
    expect([gesteDeckel(g("re.module")), gesteDeckel(g("re.jeKonto"))]).toEqual([4, 4]);
  });
});

describe("V6.reprise · verw · ② réglages par RPC", () => {
  it("ArbZG : relu avant, la valeur d'avant revient ; déjà posée : rien d'écrit", async () => {
    const { x, e, erg } = await lauf("st.arbzg", { an: true });
    expect(erg).toEqual({ vorher: false, nachher: true }); expect(R.arbzg).toBe(true);
    await x.rueckgaengig(e, {}, erg); expect(R.arbzg).toBe(false);
    R.rufe = []; const r2 = await lauf("st.arbzg", { an: false });
    expect(r2.erg).toEqual({ vorher: false, nachher: false }); expect(R.rufe.filter((z) => z[0] === "arbzg_regelung_setzen")).toEqual([]);
    expect(gesteDeckel(g("st.arbzg"))).toBe(4);
  });
  it("Planung nach Vertrag : une clé, la valeur d'avant revient ; clé inconnue : refus", async () => {
    const { x, e, erg } = await lauf("st.regelung", { feld: "toleranz", wert: 15 });
    expect(erg).toEqual({ feld: "toleranz", vorher: "10" }); expect(R.pnv.toleranz).toBe(15);
    await x.rueckgaengig(e, {}, erg); expect(R.pnv.toleranz).toBe(10);
    const s = await lauf("st.regelung", { feld: "sperre", wert: "an" });
    expect(s.erg.vorher).toBe("aus"); expect(R.pnv.sperre).toBe(true);
    await expect(lauf("st.regelung", { feld: "erfunden", wert: 1 })).rejects.toThrow();
    expect(gesteDeckel(g("st.regelung"))).toBe(4);
  });
});

describe("V6.reprise · verw · ③ repository", () => {
  it("Pflicht, Funktionen (liste d'avant), Schulung (Rückgängig = löschen) ; ≤ 4", async () => {
    const p = await lauf("vw.dokumentTypen.dokumentTypPflichtUmschalten", { typ: "t1", pflicht: true });
    expect(R.rufe.at(-1)).toEqual(["pflicht", "t1", true]);
    await p.x.rueckgaengig(p.e, {}, p.erg); expect(R.rufe.at(-1)).toEqual(["pflicht", "t1", false]);
    const f = await lauf("vw.funktionenZuordnen.funktionenSetzen", { ma: "m1", funktionen: "375 HIB, 410 SIP" });
    expect(f.erg).toEqual({ ma: "m1", vorher: "375 HIB" }); expect(R.funktionen.m1).toEqual(["375 HIB", "410 SIP"]);
    await f.x.rueckgaengig(f.e, {}, f.erg); expect(R.funktionen.m1).toEqual(["375 HIB"]);
    const s = await lauf("vw.schulung.schulungSpeichern", { ma: "m1", thema: "Erste Hilfe", von: "2027-01-10", bis: "2027-01-10", kosten: 120 });
    expect(s.erg).toEqual({ id: "s9" }); expect(R.rufe.at(-1)).toEqual(["schulung", "Erste Hilfe", 120]);
    await s.x.rueckgaengig(s.e, {}, s.erg); expect(R.rufe.at(-1)).toEqual(["schulungWeg", "s9"]);
    for (const id of ["vw.dokumentTypen.dokumentTypPflichtUmschalten", "vw.dokumentRegister.dokumentTypPflichtUmschalten", "vw.funktionenZuordnen.funktionenSetzen", "vw.neueinstellung.funktionenSetzen", "vw.schulung.schulungSpeichern"])
      expect(gesteDeckel(g(id)), id).toBe(4);
  });
});

describe("V6.reprise · verw · ④ sans rückweg : ≤ 3", () => {
  it("endgültig löschen ×3 et Urlaub-Einheit : exécutent après Ja, jamais seuls", async () => {
    await lauf("vw.nachweisAblauf.dokumentEndgueltigLoeschen", { dok: "d1" }); expect(R.rufe.at(-1)).toEqual(["dokWeg", "d1"]);
    await lauf("vw.dokumentRegister.dokumentTypEndgueltigLoeschen", { typ: "t2" }); expect(R.rufe.at(-1)).toEqual(["typWeg", "t2"]);
    expect((await lauf("vw.urlaubKonto.urlaubEinheitUmstellen", {})).erg).toEqual({ geschrieben: 1, grund: "ok" });
    for (const id of ["vw.nachweisAblauf.dokumentEndgueltigLoeschen", "vw.personalakteDokument.dokumentEndgueltigLoeschen", "vw.dokumentRegister.dokumentTypEndgueltigLoeschen", "vw.urlaubKonto.urlaubEinheitUmstellen"]) {
      expect(gesteDeckel(g(id)), id).toBe(3); expect(g(id).rueckgaengig, id).toBe(null);
    }
  });
});

describe("V6.reprise · verw · ⑤ raisons", () => {
  it("chaque pas ≤ 2 dit sa raison ; plus de « nur von Hand » ni « entscheidet ein Mensch » par prudence", () => {
    const tief = gestenAlle().filter((x) => gesteDeckel(x) <= 2);
    expect(tief.filter((x) => !x.deckelGrund).map((x) => x.id)).toEqual([]);
    const prudence = /Rechte ändert nur ein Mensch|Einstellung entscheidet ein Mensch|Unwiderruflich: nur von Hand|Ändert die Planbarkeit aller|Löscht auch Lohnunterlagen|Kosten und eine Sperrzeit/;
    expect(tief.filter((x) => prudence.test(x.deckelGrund)).map((x) => x.id)).toEqual([]);
  });
});
