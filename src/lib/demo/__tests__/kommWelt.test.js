// 08.11.2026 · KOMM-DESIGN-2 — le monde « komm » (seed dev de l'écran Team d'après la palette de le propriétaire)
// n'existe qu'en DEV et sous ?welt=komm ; ses personnes sont anonymes ; il ne pose que des champs du serveur.
import { describe, it, expect, vi, afterEach } from "vitest";
import { kommWeltAktiv, _kommWeltBauen, um, PERSONEN, kommWelt, kommTodos, ICH_EMAIL } from "../kommWelt.js";
import { todoFehler } from "../../../modules/koordination/logic.js";
import { teamAufgabenAnsicht, teamAufgabenPastille } from "../../../modules/todo/teamAufgabenAnsicht.js";

afterEach(() => vi.unstubAllEnvs());

describe("kommWelt · le seed dev de Team", () => {
  it("① hors DEV (build de prod) : jamais actif, même avec welt=komm", () => {
    vi.stubEnv("DEV", false);
    expect(kommWeltAktiv("?dev=dispo&welt=komm")).toBe(false);
  });
  it("② en DEV : seulement sous welt=komm", () => {
    vi.stubEnv("DEV", true);
    expect(kommWeltAktiv("?dev=dispo&welt=komm")).toBe(true);
    expect(kommWeltAktiv("?dev=dispo")).toBe(false);
    expect(kommWeltAktiv("?dev=dispo&welt=ma")).toBe(false);
  });
  it("③ personnes anonymes (MA-n, Du), aucun téléphone", () => {
    const w = _kommWeltBauen(new Date(2026, 10, 12, 10).getTime());
    for (const p of Object.values(w.dispoprofiles)) { expect(p.name).toMatch(/^(MA-\d+|Du)$/); expect(p.tel).toBeUndefined(); }
    expect(PERSONEN[0][0]).toBe("me");
  });
  it("④ Ganzes Team : seulement les champs de la liste blanche de dispo_gruppe_senden", () => {
    const w = _kommWeltBauen(new Date(2026, 10, 12, 10).getTime());
    const erlaubt = ["text", "art", "titel", "verweis", "zitat", "audio", "antworten", "faellig", "sichtbarAb", "dringend"];   // + API e (B.k7-s)
    for (const n of w.gruppe.nachrichten) expect(Object.keys(n.inhalt).every((k) => erlaubt.includes(k))).toBe(true);
  });
  it("⑤ les heures des images, le jour relatif au chargement", () => {
    const jetzt = new Date(2026, 10, 12, 10).getTime();
    const d = new Date(um(2, "08:02", jetzt));
    expect([d.getDate(), d.getHours(), d.getMinutes()]).toEqual([10, 8, 2]);
  });
  // 08.11 KOMM-DESIGN-6 · les fragments Aufgaben / Anträge (rôle Geschäftsführung, matrice des règles) — et le CONTRE-TEST.
  it("⑥ CONTRE-TEST : monde normal et prod — kommWelt() vaut null, Team lit le module tel quel", () => {
    const echt = { alleTodos: [{ id: "x" }], laedt: true, todoSpeichern: () => "echt" };
    vi.stubEnv("DEV", false);
    expect(kommWelt()).toBeNull();
    expect(kommTodos(echt)).toBe(echt);
    vi.stubEnv("DEV", true);   // dev sans ?welt=komm (l'adresse du banc n'en a pas)
    expect(kommWelt()).toBeNull();
    expect(kommTodos(echt)).toBe(echt);
    expect(kommTodos(echt, null)).toBe(echt);
  });
  it("⑦ monde komm : les tâches passent la porte du module, donnent les compteurs des images, et un geste reste en mémoire", async () => {
    const jetzt = new Date(2026, 10, 12, 10).getTime();
    const w = _kommWeltBauen(jetzt);
    for (const t of w.aufgaben) expect(todoFehler(t)).toBeNull();
    const ich = { kontoId: ICH_EMAIL, drole: w.rolle };
    const t = kommTodos({ alleTodos: [{ id: "demo-1" }], laedt: true }, w);
    expect(t.alleTodos.map((x) => x.id)).toEqual(["komm-t1", "komm-t2", "komm-t3", "komm-t4"]);
    expect(t.laedt).toBe(false);
    expect(teamAufgabenAnsicht(t.alleTodos, "mir", ich, new Date(jetzt)).zaehler).toMatchObject({ mir: 1, vergeben: 1, abt: 2 });
    expect(teamAufgabenPastille(t.alleTodos, ich)).toBe(1);
    let neu = null;
    await kommTodos({}, w, null, (n) => { neu = n; }).todoSpeichern({ id: "komm-t3", besitzerId: ICH_EMAIL, status: "in_arbeit" });
    expect(neu.find((x) => x.id === "komm-t3")).toMatchObject({ besitzerId: ICH_EMAIL, status: "in_arbeit", titel: w.aufgaben[2].titel });
  });
  it("⑧ monde komm : le dev est Geschäftsführung ; la matrice des règles n'a pas le Teamleiter", () => {
    const w = _kommWeltBauen();
    expect(w.rolle).toBe("chefin");
    expect(w.dispoprofiles[ICH_EMAIL].drole).toBe("chefin");
    expect(Object.values(w.antragRechte).flat()).not.toContain("teamleiter");
  });
});
