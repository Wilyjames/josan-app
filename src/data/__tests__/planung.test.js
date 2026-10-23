// Tests du repository planung (PLAN-V2 §4.1 palier 2) :
// délégation KV pure (flag 'kv' = comportement historique), mapping
// semaine ↔ lignes tables P1 (round-trip sans perte), mode 'dual' best-effort.
import { ohneStand } from "../../lib/planStand.js";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  planungRepository, planungBackend, weekToRows, rowsToWeek,
  schichtStatusEnum, matStatusEnum, FLAG_KEY, SYNC_LOG_KEY,
} from "../repositories/planung.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";
import { MEM, setDemo } from "../../lib/storage.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function mkWeek() {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, Köln";
  b.rechnr = "R-100";
  b.titles[0] = "Köln Süd";
  b.titles[2] = "Köln Süd Nacht";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz", anr: "A123", ln: "x", lo: "", re: "x", status: "Erfolgreich", kritisch: "JA", tp: "Gleis 4", ap: "Herr Kran" };
  b.days[2] = { ...b.days[2], uhrzeit: "22:00 - 06:00", kunde: "DB Netz", anr: "A124", status: "Problem" };
  b.pers = [mkPers(), mkPers()];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "x" };
  b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Eva Beispiel", abgerechnet: "Ole Ersatz", auto: "" };
  b.mat = [{ tag: 0, name: "ATWS", menge: 2, status: "auf Baustelle", standort: "Köln" }];
  const b2 = emptyBlock();
  b2.titles[4] = "Bonn West";
  b2.days[4] = { ...b2.days[4], uhrzeit: "08:00 - 16:00", kunde: "SPITZKE", anr: "", status: "", kritisch: "" };
  b2.pers = [mkPers()];
  b2.pers[0].perDay[4] = { funktion: "300 SAS", gemeldet: "Sam Sakra", abgerechnet: "", auto: "x" };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b, b2] };
}

afterEach(() => { setDemo(false); delete globalThis.localStorage; });

describe("sélection du backend (flag)", () => {
  // SIM5 · 23.10.2026 · ABW-PLAN-MAGAZIN-STANDARD-01 : HORS mode équipe (pas de
  // `window.storage`, comme ici), le défaut historique reste « kv ». EN mode
  // équipe, le défaut sans drapeau est le fait des deux mondes, « tables » :
  // voir sim5-plan-magazin-standard-ohne-flag.test.js.
  it("défaut = 'kv' hors mode équipe (aucun flag posé, pas de window.storage)", () => {
    expect(planungBackend()).toBe("kv");
  });
  it("localStorage v2:read_from respecté", () => {
    globalThis.localStorage = { getItem: (k) => (k === FLAG_KEY ? "dual" : null), setItem: () => {} };
    expect(planungBackend()).toBe("dual");
  });
  it("valeur inconnue → repli 'kv' (hors mode équipe)", () => {
    globalThis.localStorage = { getItem: () => "n'importe quoi", setItem: () => {} };
    expect(planungBackend()).toBe("kv");
  });
  it("mode démo → toujours 'kv', même avec un flag tables", () => {
    globalThis.localStorage = { getItem: () => "tables", setItem: () => {} };
    setDemo(true);
    expect(planungBackend()).toBe("kv");
  });
});

describe("backend kv — délégation pure (comportement historique)", () => {
  beforeEach(() => setDemo(true)); // sGet/sSet en mémoire, zéro réseau
  it("writeWeek stocke exactement packWeek(w) sous plan:week:<tag>", async () => {
    const w = mkWeek();
    await planungRepository.writeWeek(w.tag, w);
    expect(MEM["plan:week:" + w.tag]).toEqual(packWeek(w));
  });
  it("readWeek rend la semaine dépliée (unpackWeek), null sinon", async () => {
    const w = mkWeek();
    await planungRepository.writeWeek(w.tag, w);
    // Wortlaut 410 ① : la porte date les Schichten qu'elle change (ici, des
    // Schichten neuves face à la base de la page) ; la date mise à part, la
    // semaine relue est celle écrite.
    expect(ohneStand(await planungRepository.readWeek(w.tag))).toEqual(unpackWeek(packWeek(w)));
    expect(await planungRepository.readWeek("inexistant")).toBeNull();
  });
  it("writeIndex/listWeeks = plan:index (null si jamais écrit)", async () => {
    delete MEM["plan:index"];
    expect(await planungRepository.listWeeks()).toBeNull();
    await planungRepository.writeIndex(["a", "b"]);
    expect(MEM["plan:index"]).toEqual(["a", "b"]);
    expect(await planungRepository.listWeeks()).toEqual(["a", "b"]);
  });
});

describe("mapping semaine → lignes tables P1 (weekToRows)", () => {
  it("null sans monday (pas de datum calculable)", () => {
    expect(weekToRows({ tag: "x", monday: null, blocks: [] })).toBeNull();
  });
  it("un Schicht par (block, jour) occupé, datum/von/bis/statut/kritisch corrects", () => {
    const rows = weekToRows(mkWeek());
    expect(rows.schichten.map((s) => s.source_key)).toEqual([
      "plan:13.07-19.07.26:b0:t0", "plan:13.07-19.07.26:b0:t2", "plan:13.07-19.07.26:b1:t4",
    ]);
    const [s0, s2, s4] = rows.schichten;
    expect(s0.datum).toBe("2026-07-13");
    expect(s2.datum).toBe("2026-07-15");
    expect(s4.datum).toBe("2026-07-17");
    expect([s0.von, s0.bis]).toEqual(["07:00", "15:00"]);
    expect(s0.status).toBe("abgeschlossen");   // "Erfolgreich"
    expect(s2.status).toBe("geplant");          // "Problem" → geplant (v1 gardé en sidecar)
    expect(s0.kritisch).toBe(true);
    expect(s4.kritisch).toBe(false);
  });
  it("baustellen dédupliquées par clé, adresse/auftrag_nr repris", () => {
    const rows = weekToRows(mkWeek());
    expect(rows.baustellen).toHaveLength(2);
    expect(rows.baustellen[0]).toMatchObject({ name: "Köln Süd", adresse: "Bahnhofstr. 1, Köln", auftrag_nr: "R-100" });
  });
  it("zuweisungen : nom = abgerechnet || gemeldet, mit_auto depuis la croix", () => {
    const rows = weekToRows(mkWeek());
    const z0 = rows.schichten[0]._zuweisungen;
    expect(z0.map((z) => z.name)).toEqual(["Max Muster", "Ole Ersatz"]);
    expect(z0[0].mit_auto).toBe(true);
    expect(z0[1].mit_auto).toBe(false);
    expect(z0[1].funktion).toBe("150 SA");
  });
  it("matériel : statut v1 → enum, menge numérique", () => {
    const rows = weekToRows(mkWeek());
    expect(rows.schichten[0]._material).toEqual([
      { name: "ATWS", menge: 2, status: "auf_baustelle", standort: "Köln" },
    ]);
  });
});

describe("round-trip tables (rowsToWeek ∘ weekToRows)", () => {
  it("sans perte pour une semaine occupée (comparaison via packWeek)", () => {
    const w = unpackWeek(packWeek(mkWeek())); // forme canonique
    const back = rowsToWeek(w.tag, weekToRows(w).schichten);
    expect(packWeek(back)).toEqual(packWeek(w));
  });
  it("reconstruction minimale d'une ligne sans sidecar (écrite hors repository)", () => {
    const back = rowsToWeek("t", [{ source_key: "plan:t:b0:t0", datum: "2026-07-15",
      von: "07:00:00", bis: "15:00:00", typ: "Köln Süd", status: "abgeschlossen", kritisch: true, notiz: null }]);
    expect(back.blocks).toHaveLength(1);
    const D = back.blocks[0].days[2]; // 15.07.2026 = mercredi
    expect(D.uhrzeit).toBe("07:00 - 15:00");
    expect(D.status).toBe("Erfolgreich");
    expect(D.kritisch).toBe("JA");
    expect(back.blocks[0].titles[2]).toBe("Köln Süd");
  });
  it("null si aucune ligne", () => {
    expect(rowsToWeek("t", [])).toBeNull();
  });
});

describe("enums de statut", () => {
  it("schicht_status v1 → enum P1", () => {
    expect(schichtStatusEnum("")).toBe("geplant");
    expect(schichtStatusEnum("Erfolgreich")).toBe("abgeschlossen");
    expect(schichtStatusEnum("Ausfallschicht bezahlt")).toBe("ausfall_bezahlt");
    expect(schichtStatusEnum("Ausfallschicht unbezahlt")).toBe("ausfall_unbezahlt");
    expect(schichtStatusEnum("Storniert")).toBe("storniert");
    expect(schichtStatusEnum("Problem")).toBe("geplant");
  });
  it("mat_status v1 → enum P1", () => {
    expect(matStatusEnum("")).toBe("geplant");
    expect(matStatusEnum("auf Baustelle")).toBe("auf_baustelle");
    expect(matStatusEnum("in Rückgabe")).toBe("in_rueckgabe");
  });
});

describe("mode 'dual' — KV d'abord (vérité), tables best-effort", () => {
  it("écrit le KV même si l'écriture tables échoue, et journalise l'échec", async () => {
    const store = {};
    globalThis.localStorage = {
      getItem: (k) => (k === FLAG_KEY ? "dual" : store[k] ?? null),
      setItem: (k, v) => { store[k] = v; },
    };
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const w = mkWeek();
    await planungRepository.writeWeek(w.tag, w); // ne doit PAS rejeter
    // KV = source de vérité, écrit (Wortlaut 410 ① : la date des Schichten mise à part)
    expect(ohneStand(unpackWeek(MEM["plan:week:" + w.tag]))).toEqual(unpackWeek(packWeek(w)));
    // L'échec tables (pas de Supabase en environnement de test) finit dans le journal local.
    // DÉFAUT n°271 — échéance explicite. `vi.waitFor` attend 1000 ms par défaut, et
    // le chemin d'échec passe par `sb()`, c'est-à-dire un `import()` À FROID du client
    // Supabase et de tout son graphe. Sous contention, cet import seul dépasse la
    // seconde : le banc rendait alors `expected [] to have a length of 1` — non parce
    // que le journal ne s'écrit pas, mais parce qu'on cessait de regarder trop tôt.
    // Le chemin d'échec RÉEL est gardé exprès (c'est ce que le banc prouve) ; seule
    // la fenêtre d'observation devient assez large pour le voir arriver.
    await vi.waitFor(() => {
      expect(JSON.parse(store[SYNC_LOG_KEY] || "[]")).toHaveLength(1);
    }, { timeout: 15000, interval: 50 });
    expect(JSON.parse(store[SYNC_LOG_KEY])[0].tag).toBe(w.tag);
    err.mockRestore();
  });
});
