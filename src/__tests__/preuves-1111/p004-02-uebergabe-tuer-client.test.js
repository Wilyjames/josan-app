// ============================================================
//  P004-02 (MAJEUR) · M2.ouv-p001-025 · 11.11.2026 — côté client,
//  materialRepository.uebergabeBestaetigen et l'interrupteur
//  read_from["material:uebergabe_tuer"] (standard AUS).
//
//  Mode équipe simulé (DEMO false, istTeamModus vrai) : le magasin est une
//  mémoire, la porte serveur un espion, Verlauf et cloches muets.
//  ① AUS : la porte n'est JAMAIS appelée ; l'écriture de state:material est
//     exactement celle d'aujourd'hui (même clé, même valeur) ;
//  ② EIN : la réponse part par la porte (p_id, la remise répondue, le reliquat,
//     la ligne de journal) et le blob entier n'est PAS réécrit ;
//  ③ EIN, remise déjà répondue au serveur (22023 « bereits beantwortet ») : le
//     geste JETTE le texte allemand, rien n'est écrit, ni Verlauf ni cloche —
//     plus de « Ablehnung dokumentiert » muet ;
//  ④ EIN, porte absente au serveur (PGRST202) : le chemin d'aujourd'hui ;
//  ⑤ le seul lecteur de l'interrupteur : seul "an" vaut EIN.
//  Relecture M2.chef-serveur-2 (2) : sans réponse, jamais le blob entier (il recréerait les mouvements si la
//  porte avait commis) :
//  ⑥ réponse perdue puis « bereits beantwortet » avec NOTRE annahme au rejeu : succès, rien d'autre écrit ;
//  ⑦ pas de réseau du tout : le geste jette NETZ_TEXT, rien n'est écrit ni annoncé ;
//  ⑧ réponse perdue puis « bereits beantwortet » avec une AUTRE annahme : c'est l'autre onglet → jette.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const H = vi.hoisted(() => ({ mem: {}, schalter: {}, rpc: null, sSet: null, log: null, sende: null }));
vi.mock("../../lib/storage.js", async (orig) => {
  const o = await orig();
  H.sSet = vi.fn(async (k, v) => { H.mem[k] = JSON.parse(JSON.stringify(v)); return true; });
  return { ...o, DEMO: false, istTeamModus: () => true,
    sGet: async (k, fb) => (k in H.mem ? JSON.parse(JSON.stringify(H.mem[k])) : fb),
    sSet: (...a) => H.sSet(...a),
    seriellesRepository: (_key, roh) => roh };
});
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => H.schalter[d] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => H.rpc(...a) } }));
vi.mock("../../lib/verlauf.js", async (orig) => {
  H.log = vi.fn(async () => {});
  return { ...(await orig()), logEreignis: (...a) => H.log(...a) };
});
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const o = await orig(); H.sende = vi.fn(async () => {});
  return { ...o, notificationsRepository: { ...o.notificationsRepository, sende: (...a) => H.sende(...a) } };
});

const { materialRepository, MATERIAL_KEY } = await import("../../modules/material/repository.js");
const { uebergabeTuerAn, BEREITS_BEANTWORTET_TEXT, UEBERGABE_SCHALTER, NETZ_TEXT } = await import("../../modules/material/uebergabeTuer.js");

const BS = "Musterstadt";
const START = () => ({
  inventar: [{ id: "art-gitter", name: "Absperrgitter", kategorie: "Sicherung", einheit: "Stück", bestand: 40, mindest: 2 }],
  bewegungen: [{ id: "u-1", artikelId: "art-gitter", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Mona Lager",
    empfaenger: "Berta Muster", empfaengerId: "ma-berta", uebergabeArt: "depot", ts: "2026-11-10T08:00:00.000Z" }],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [],
});
const ablehnen = () => materialRepository.uebergabeBestaetigen("u-1", "Berta Muster", { annahme: "abgelehnt", notiz: "kaputt geliefert" });
const materialSchreibungen = () => H.sSet.mock.calls.filter(([k]) => k === MATERIAL_KEY);

beforeEach(() => {
  H.mem = { [MATERIAL_KEY]: START() }; H.schalter = {};
  H.rpc = vi.fn(async () => ({ data: { ok: true, version: 9 }, error: null, status: 200 }));
  H.sSet.mockClear(); H.log.mockClear(); H.sende.mockClear();
});

describe("P004-02 · la réponse à une Übergabe et l'interrupteur material:uebergabe_tuer", () => {
  it("① AUS : la porte n'est jamais appelée, l'écriture est celle d'aujourd'hui", async () => {
    const neu = await ablehnen();
    expect(H.rpc).not.toHaveBeenCalled();
    const w = materialSchreibungen();
    expect(w.length).toBe(1);
    const s = w[0][1];
    expect(s.bewegungen.find((b) => b.id === "u-1")).toEqual(neu);
    expect(s.bewegungen.filter((b) => b.annahmeVon === "u-1").map((b) => b.typ)).toEqual(["rueckgabe"]);
    expect(s.audit.map((a) => a.aktion)).toEqual(["uebergabe_abgelehnt"]);
  });

  it("② EIN : la réponse part par la porte, le blob entier n'est pas réécrit", async () => {
    H.schalter[UEBERGABE_SCHALTER] = "an";
    const neu = await ablehnen();
    expect(H.rpc).toHaveBeenCalledTimes(1);
    const [name, arg] = H.rpc.mock.calls[0];
    expect(name).toBe("material_uebergabe_beantworten");
    expect(arg.p_id).toBe("u-1");
    expect(arg.p_neu).toEqual(neu);
    expect(arg.p_dazu.map((b) => [b.typ, b.annahmeVon])).toEqual([["rueckgabe", "u-1"]]);
    expect(arg.p_audit && arg.p_audit.aktion).toBe("uebergabe_abgelehnt");
    expect(materialSchreibungen().length).toBe(0);
  });

  it("③ EIN, remise déjà répondue au serveur : le geste jette, rien n'est écrit ni annoncé", async () => {
    H.schalter[UEBERGABE_SCHALTER] = "an";
    H.rpc = vi.fn(async () => ({ data: null, error: { code: "22023", message: "Übergabe bereits beantwortet" }, status: 400 }));
    await expect(ablehnen()).rejects.toThrow(BEREITS_BEANTWORTET_TEXT);
    expect(materialSchreibungen().length).toBe(0);
    expect(H.log).not.toHaveBeenCalled();
    expect(H.sende).not.toHaveBeenCalled();
  });

  it("④ EIN, porte absente au serveur (PGRST202) : le chemin d'aujourd'hui", async () => {
    H.schalter[UEBERGABE_SCHALTER] = "an";
    H.rpc = vi.fn(async () => ({ data: null, error: { code: "PGRST202", message: "Could not find the function" }, status: 404 }));
    await ablehnen();
    expect(materialSchreibungen().length).toBe(1);
  });

  it("⑥ réponse perdue puis « bereits » avec notre annahme au rejeu : succès, le blob n'est pas réécrit", async () => {
    H.schalter[UEBERGABE_SCHALTER] = "an";
    let n = 0;
    H.rpc = vi.fn(async () => {
      if (++n === 1) throw new TypeError("Failed to fetch");
      return { data: null, error: { code: "22023", message: "Übergabe bereits beantwortet", details: "annahme abgelehnt" }, status: 400 };
    });
    const neu = await ablehnen();
    expect(neu.annahme).toBe("abgelehnt");
    expect(H.rpc).toHaveBeenCalledTimes(2);
    expect(materialSchreibungen().length).toBe(0);
  });

  it("⑦ pas de réseau du tout : le geste jette, rien n'est écrit ni annoncé", async () => {
    H.schalter[UEBERGABE_SCHALTER] = "an";
    H.rpc = vi.fn(async () => { throw new TypeError("Failed to fetch"); });
    await expect(ablehnen()).rejects.toThrow(NETZ_TEXT);
    expect(materialSchreibungen().length).toBe(0);
    expect(H.log).not.toHaveBeenCalled();
    expect(H.sende).not.toHaveBeenCalled();
  });

  it("⑧ réponse perdue puis « bereits » avec une autre annahme : l'autre onglet a répondu → jette", async () => {
    H.schalter[UEBERGABE_SCHALTER] = "an";
    let n = 0;
    H.rpc = vi.fn(async () => {
      if (++n === 1) return { data: null, error: { message: "Failed to fetch" }, status: 0 };
      return { data: null, error: { code: "22023", message: "Übergabe bereits beantwortet", details: "annahme voll" }, status: 400 };
    });
    await expect(ablehnen()).rejects.toThrow(BEREITS_BEANTWORTET_TEXT);
    expect(materialSchreibungen().length).toBe(0);
  });

  it("⑤ seul \"an\" vaut EIN", async () => {
    for (const [w, an] of [[undefined, false], ["ein", false], ["AN", false], [true, false], ["an", true]]) {
      H.schalter = w === undefined ? {} : { [UEBERGABE_SCHALTER]: w };
      expect(await uebergabeTuerAn(), String(w)).toBe(an);
    }
  });
});
