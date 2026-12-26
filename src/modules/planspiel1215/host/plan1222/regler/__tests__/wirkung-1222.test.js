// PLAN 1222 · REGLER — l'effet avant de valider et le chemin inverse, sur données inventées ; rien n'est écrit, rien n'est inventé.
import { describe, it, expect, vi } from "vitest";
import { probeQuellen, RECHTE_ALLE } from "../_probe.js";
import { probeStand } from "../../stunde/_probe.js";
import { reglerKatalog, reglerNach, reglerNurFuer, reglerWirkung, zieleListe, wegeZumZiel, TEXT } from "../index.js";

const quellen = probeQuellen(), stand = probeStand(), katalog = reglerKatalog({ quellen, profil: "chefin", rechte: RECHTE_ALLE });
const R = (id) => reglerNach(katalog, id);
const FEHLER = { fehler: true, code: "55000" };
const seite = (anzahl, spaet, stunden, o = {}) => ({ anzahl, spaet, stunden, ohne_stunden: 0, geschaetzt: 0, ...o });
/** Vingt cas inventés, de 1 à 20 jours de retard, 5 heures chacun. */
const rejeu = ({ wert }, hier = 5) => { const sp = (w) => Math.max(0, 12 - w); return { heute: seite(20, sp(hier), sp(hier) * 5), simuliert: seite(20, sp(wert), sp(wert) * 5) }; };
const zu = { fristWirkung: async () => FEHLER, rejeu: async () => FEHLER, ziel: async () => FEHLER };
const w = (id, wert, porten = {}, o = {}) => reglerWirkung(typeof id === "string" ? R(id) : id, wert, { quellen, stand, porten: { ...zu, ...porten }, ...o });
const ohneZahl = (x) => { expect(x).toMatchObject({ berechenbar: false, satz: TEXT.nichtBerechenbar, faelle: null, stunden: null, andere: [], saetze: [] }); expect(x.grund).toBeTruthy(); };

describe("Fristen : le rejeu des quatre semaines", () => {
  it("plus courte : des heures remarquées plus tôt, jamais dites « gagnées »", async () => {
    const f = vi.fn(async (a) => rejeu(a)), x = await w("frist.objektiv.ln_3t", 3, { fristWirkung: f });
    expect(f).toHaveBeenCalledWith({ element: "ln_3t", wert: 3, baustelle: null });
    expect(x.faelle).toMatchObject({ vorher: { anzahl: 20, spaet: 7 }, nachher: { anzahl: 20, spaet: 9 }, tage: 28 });
    expect(x.stunden).toMatchObject({ vorher: 35, nachher: 45, differenz: 10, art: "gemessen", sinn: "frueher_bemerkt" });
    expect(x.satz).toBe("10 Std. wären früher aufgefallen.");
    expect(x.saetze.join(" ")).toContain("nicht gerettet");
    expect(x.andere.map((a) => a.ort)).toEqual(["g7"]);
  });
  it("plus longue : plus tard ; égale au serveur : rien ne change", async () => {
    expect((await w("frist.objektiv.ln_3t", 7, { fristWirkung: async (a) => rejeu(a) })).satz).toBe("10 Std. wären später aufgefallen.");
    expect((await w("frist.objektiv.ln_3t", 6, { fristWirkung: async () => rejeu({ wert: 5 }) })).satz).toBe("In den letzten vier Wochen hätte das nichts geändert.");
  });
  it("une seule Baustelle : le serveur reçoit son nom ; sans lui, pas de repli sur tout le Betrieb", async () => {
    const r = reglerNurFuer(katalog, R("frist.objektiv.ln_3t"), { projekt: "Baustelle A" }), f = vi.fn(async (a) => rejeu(a));
    await w(r, 3, { fristWirkung: f });
    expect(f.mock.calls[0][0].baustelle).toBe("Baustelle A");
    const alles = vi.fn(async () => rejeu({ wert: 3 }));
    ohneZahl(await w(r, 3, { rejeu: alles }));
    expect(alles).not.toHaveBeenCalled();
  });
  it("26.12. : au-dessus de la limite du serveur, rien n'est demandé (400 en production) et la limite est dite", async () => {
    const f = vi.fn(async (x) => rejeu(x)), g = vi.fn(async () => rejeu({ wert: 3 }));
    for (const [el, max] of [["ln_3t", 20], ["plan_bestaetigt", 14], ["blockiert_2t", 14], ["beleg_48h", 240], ["vorschuss_2t", 20]]) {
      const x = await w(`frist.objektiv.${el}`, max + 1, { fristWirkung: f, rejeu: g });
      ohneZahl(x); expect(x.grund, el).toContain(`bis ${max} `);
    }
    ohneZahl(await w("frist.objektiv.ln_3t", -1, { fristWirkung: f, rejeu: g }));
    expect(f).not.toHaveBeenCalled(); expect(g).not.toHaveBeenCalled();
    expect((await w("frist.objektiv.ln_3t", 20, { fristWirkung: f })).berechenbar).toBe(true);
  });
  it("26.12. : « vorschuss_2t » n'existe pas dans zwilling_frist_wirkung : seul le rejeu est demandé, avec ses cas", async () => {
    const f = vi.fn(async () => FEHLER), g = vi.fn(async () => ({ gemessen: true, heute: { anzahl: 6, spaet: 1 }, simuliert: { anzahl: 6, spaet: 3 } }));
    const x = await w("frist.objektiv.vorschuss_2t", 1, { fristWirkung: f, rejeu: g });
    expect(f).not.toHaveBeenCalled(); expect(g).toHaveBeenCalledWith("vorschuss_2t", 1);
    expect(x.berechenbar).toBe(true); expect(x.stunden).toBeNull();
  });
  it("sans les heures (repli) : les cas seulement, et c'est dit", async () => {
    const x = await w("frist.objektiv.ln_3t", 3, { rejeu: async () => ({ gemessen: true, heute: { anzahl: 20, spaet: 7 }, simuliert: { anzahl: 20, spaet: 9 } }) });
    expect(x.stunden).toBeNull();
    expect(x.satz).toBe("2 Fälle wären früher aufgefallen.");
    expect(x.saetze.join(" ")).toContain("nicht berechenbar");
  });
  it("heures inconnues : null reste inconnu, jamais 0 ; cas sans heures nommés ; estimation dite", async () => {
    const x = await w("frist.objektiv.ln_3t", 3, { fristWirkung: async () => ({ heute: seite(9, 2, null, { ohne_stunden: 2 }), simuliert: seite(9, 3, null, { ohne_stunden: 3 }) }) });
    expect(x.stunden).toBeNull();
    const y = await w("frist.objektiv.ln_3t", 3, { fristWirkung: async () => ({ heute: seite(9, 0, null), simuliert: seite(9, 3, 8, { ohne_stunden: 1, geschaetzt: 1 }) }) });
    expect(y.stunden).toMatchObject({ vorher: 0, nachher: 8, art: "geschaetzt" });
    expect(y.satz).toBe("Etwa 8 Std. wären früher aufgefallen.");
    expect(y.saetze.join(" ")).toContain("1 Fall ohne Stundenangabe");
  });
  it("aucun cas, serveur muet, Frist sans rejeu, profil seul : « nicht berechenbar », sans chiffre", async () => {
    ohneZahl(await w("frist.objektiv.ln_3t", 3, { fristWirkung: async () => ({ heute: seite(0, 0, null), simuliert: seite(0, 0, null) }) }));
    ohneZahl(await w("frist.objektiv.ln_3t", 3));
    ohneZahl(await w("frist.vorwarnung.nachweis", 20));
    ohneZahl(await w(reglerNurFuer(katalog, R("frist.objektiv.ln_3t"), { profil: "lnb" }), 3, { fristWirkung: async (a) => rejeu(a) }));
  });
  it("une étape d'Ablauf : la variante du serveur, sinon rien", async () => {
    const z = { ist: { anzahl: 10, spaet: 2 }, parameter: [{ nr: 1, varianten: [{ wert: 2, rejeu: { anzahl: 10, spaet: 1 } }] }] };
    expect((await w("frist.schritt.ersatz#1", 2, { ziel: async () => z })).satz).toBe("1 Fall wäre später aufgefallen.");
    ohneZahl(await w("frist.schritt.ersatz#1", 9, { ziel: async () => z }));
  });
});

describe("les autres sortes", () => {
  it("un Ziel : l'écart en heures, sans promettre une heure", async () => {
    const x = await w("soll.glied.5", 95), basis = stand.glieder[0].messung.ist;
    expect(x.stunden).toMatchObject({ vorher: Math.round(basis * 8) / 10, nachher: Math.round(basis * 9.5) / 10, sinn: "ziel", art: "gerechnet" });
    expect(x.saetze.at(-1)).toContain("bringt keine Stunden");
    ohneZahl(await w("soll.glied.5", 95, {}, { stand: null }));
  });
  it("le Soll d'une Bedingung : contre la mesure de la semaine ; pas mesurée : sans chiffre", async () => {
    const b = stand.bedingungen.find((x) => x.messung.ist > 0 && x.messung.einheit === "h");
    expect((await w(`soll.bedingung.${b.key}`, 999)).satz).toContain("Das wäre in Ordnung.");
    expect((await w(`soll.bedingung.${b.key}`, b.messung.ist / 2)).satz).toContain("mehr als erlaubt.");
    ohneZahl(await w("soll.bedingung.system", 1, {}, { stand: { ...stand, bedingungen: [] } }));
  });
  it("sans calcul : Träger, Verteilung, Bereich ; valeur hors bornes", async () => {
    ohneZahl(await w("traeger.qm", ["k2"]));
    ohneZahl(await w("verteilung.z1", ["teamleiter"]));
    ohneZahl(await w("selbst.bereich.planung", 3));
    ohneZahl(await w("frist.objektiv.ln_3t", 999));
    ohneZahl(await reglerWirkung(null, 1));
  });
  it("une porte qui lève : dit, sans chiffre", async () => {
    const e = vi.spyOn(console, "error").mockImplementation(() => {});
    ohneZahl(await w("frist.objektiv.ln_3t", 3, { fristWirkung: async () => { throw new Error("x"); } }));
    e.mockRestore();
  });
  it("aucune phrase à double point, aucun mot technique", async () => {
    const alle = [await w("soll.gesamt", 70), await w("soll.glied.5", 95), await w("frist.objektiv.ln_3t", 3, { fristWirkung: async (a) => rejeu(a) }), await w("autonomie.z1", 3), await w("netz.einspruch_stunden", 24)];
    for (const x of alle) for (const t of [x.satz, x.grund, ...x.saetze, ...x.andere.map((a) => a.text)].filter(Boolean)) expect(t).not.toMatch(/\.\.|undefined|NaN|null|Schalter|RPC|\bStufe [0-9]/);
  });
});

describe("le chemin inverse", () => {
  const weg = (porten = {}, k = katalog) => wegeZumZiel("ziel.g5", { katalog: k, quellen, stand, porten: { ...zu, ...porten } });
  it("les buts : l'écart le plus lourd d'abord, rien de lu à la fin", () => {
    const z = zieleListe({ stand }), a = z.map((x) => x.abstandStunden).filter((x) => x != null);
    expect(z).toHaveLength(13);
    expect(a).toEqual([...a].sort((x, y) => y - x));
    expect(zieleListe({}).every((x) => x.abstandStunden === null && x.nichtGelesen)).toBe(true);
  });
  it("classés par heures, tous présents, et la combinaison ne compte pas deux fois", async () => {
    const hier = { ln_3t: 5, ruecklauf_2t: 2 }, r = await weg({ fristWirkung: async (a) => rejeu(a, hier[a.element]) });
    expect(r.wege.map((x) => x.regler.id).sort()).toEqual(katalog.regler.filter((x) => !x.fest && x.wirktAuf.includes("g5") && !(x.art === "frist" && x.frist.portee !== "firma")).map((x) => x.id).sort());
    const h = r.wege.filter((x) => x.stunden > 0).map((x) => x.stunden);
    expect(h).toEqual([...h].sort((a, b) => b - a));
    expect(r.beste.stunden).toBe(h[0]);
    expect(r.beste.schritte.length).toBeLessThanOrEqual(3);
  });
  it("une valeur qui mettrait plus de la moitié des cas en retard est écartée", async () => {
    const r = await weg({ fristWirkung: async ({ wert }) => ({ heute: seite(10, 1, 5), simuliert: seite(10, wert < 5 ? 9 : 1, 45) }) });
    expect(r.beste).toBeNull();
    expect(r.wege.find((x) => x.regler.id === "frist.objektiv.ln_3t")).toMatchObject({ wert: null, stunden: null });
  });
  it("rien ne se calcule : la liste reste, aucune combinaison ; un compte sans droit : aucune non plus", async () => {
    expect(await weg()).toMatchObject({ beste: null });
    const fremd = reglerKatalog({ quellen, profil: "lnb", rechte: {} });
    expect((await weg({ fristWirkung: async (a) => rejeu(a) }, fremd)).beste).toBeNull();
    expect(await wegeZumZiel("ziel.x", { katalog })).toEqual({ ziel: null, wege: [], beste: null });
  });
});

describe("zwilling_frist_wirkung : jamais demandée tant que sa clé est AUS (23.12.2026)", () => {
  it("clé AUS : la réponse du serveur (55000), sans appel ; clé AN : l'appel", async () => {
    const { WIRKUNG_PORTEN, FRIST_WIRKUNG_SCHALTER } = await import("../wirkung.js"), { schalterLeserSetzen } = await import("../../../../../../lib/schalterKarte.js");
    const sql = (await import("node:fs")).readFileSync("supabase/migrations/20261222170000_plan_regler_frist_wirkung_1222.sql", "utf8"); expect(sql).toContain(`->> '${FRIST_WIRKUNG_SCHALTER}'`);
    schalterLeserSetzen(() => ({})); expect(await WIRKUNG_PORTEN.fristWirkung({ element: "ln_3t", wert: 3 })).toEqual({ fehler: true, code: "55000" });
    schalterLeserSetzen(null);
  });
});
