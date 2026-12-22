// ============================================================
//  JUMEAU LIVE 1218 · E2 — banc du lecteur pur lesen/klingel.js (une sonnette → domaine → lectures à relire ; le bandeau).
//   ① le registre : les clés viennent de src/data/quellenRegister.js (aucune liste recopiée), « <tag> » / « <id> » = joker ;
//   ② routage : dossiers, Leitstand, Zwilling, droits ; clé inconnue → « sonstiges », aucune relecture ;
//   ③ paie : une clé lohn* n'apparaît jamais et ne fait rien relire ;
//   ④ le bandeau : Live / Live unterbrochen seit hh:mm / Offline · Stand hh:mm, heure de BERLIN quel que soit le fuseau du
//      poste (TZ=UTC et TZ=Europe/Berlin), nuit du passage à l'heure d'été du 28.03.2027 ; jamais une heure inventée.
//  Les clés de banc sont celles du registre de l'app ; les instants sont INVENTÉS.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenKlingel, domaeneVon, registerMuster, liveZustand, uhrzeitBerlin, DOMAENE_LESER, ZWILLING_LESER, LAGE_SCHLUESSEL } from "../klingel.js";
import { QUELLEN_REGISTER } from "../../../../data/quellenRegister.js";

const K = (schluessel) => ({ quelle: "app_state", schluessel });

describe("① le registre de l'app, lu tel quel", () => {
  it("chaque domaine du registre qui nomme une clé kv:x:y est repris, rien d'autre", () => {
    const m = registerMuster();
    const domaenen = new Set(m.map((x) => x.domaene));
    for (const d of domaenen) expect(Object.keys(QUELLEN_REGISTER)).toContain(d);
    expect(m.every((x) => x.schluessel.includes(":"))).toBe(true);
    expect(m.some((x) => x.schluessel === "client")).toBe(false);
  });
  it.each([
    ["plan:week:2026-12-14", "planung"], ["plan:index", "planung"], ["state:ln", "ln"], ["state:material", "material"],
    ["state:unterkunft_zuordnungen", "unterkunft"], ["state:fuelreq", "kraftstoff"], ["chat:konv:abc", "chat"],
    ["state:sonstige_antraege", "antraege"], ["backup:2026-12-18", "sicherung"],
  ])("%s → %s (registre)", (k, d) => { expect(domaeneVon(k)).toBe(d); });
  it("les clés que le Planspiel lit lui-même : dossiers et Leitstand", () => {
    expect(domaeneVon("state:ketten")).toBe("ketten");
    expect(domaeneVon("state:koordination")).toBe("koordination");
    expect(domaeneVon("state:ist")).toBe("leitstand");
  });
  it("inconnue ou vide → sonstiges", () => {
    expect(domaeneVon("ui:irgendwas")).toBe("sonstiges");
    expect(domaeneVon("")).toBe("sonstiges");
    expect(domaeneVon(null)).toBe("sonstiges");
  });
});

describe("② routage", () => {
  it("pas de liste → nicht gelesen", () => {
    expect(lesenKlingel({}, { profil: "chefin", heute: "2026-12-18" })).toEqual({ stand: "nicht gelesen", eintraege: [], leser: [], alles: false, nichtGemessen: ["klingeln"] });
  });
  it("state:ketten → dossiers seulement", () => {
    const r = lesenKlingel({ klingeln: [K("state:ketten")] }, { profil: "chefin", heute: "2026-12-18" });
    expect(r.leser).toEqual(["dossiers"]);
    expect(r.alles).toBe(false);
  });
  it("plan:week + state:ln → leitstand une seule fois", () => {
    expect(lesenKlingel({ klingeln: [K("plan:week:2026-12-14"), K("state:ln")] }).leser).toEqual(["leitstand"]);
  });
  it("state:koordination → dossiers et leitstand", () => {
    expect(lesenKlingel({ klingeln: [K("state:koordination")] }).leser.sort()).toEqual(["dossiers", "leitstand"]);
  });
  it("Fuhrpark, Material, Unterkunft : reconnus, aucune lecture du Planspiel ne les lit encore (E5)", () => {
    const r = lesenKlingel({ klingeln: [K("state:material"), K("state:unterkunft")] });
    expect(r.leser).toEqual([]);
    expect(r.eintraege.map((e) => e.domaene)).toEqual(["material", "unterkunft"]);
  });
  it("Broadcast zwilling → les lectures du Zwilling ; magasin → aucune lecture", () => {
    expect(lesenKlingel({ klingeln: [{ quelle: "zwilling" }] }).leser).toEqual([...ZWILLING_LESER]);
    expect(lesenKlingel({ klingeln: [{ quelle: "zustand" }] }).leser).toEqual([]);
  });
  it("droits → tout relire", () => { expect(lesenKlingel({ klingeln: [{ quelle: "rechte" }] }).alles).toBe(true); });
  it("canal revenu (« wieder ») → tout relire une fois", () => { expect(lesenKlingel({ klingeln: [{ quelle: "wieder" }] }).alles).toBe(true); });
  it("une sonnette d'une source inconnue est ignorée", () => { expect(lesenKlingel({ klingeln: [{ quelle: "x" }, null, 3] }).eintraege).toEqual([]); });
  it("chaque lecture nommée existe dans host/quellen.js LESER (ou est l'Autopilot d'appDaten)", async () => {
    const { LESER } = await import("../../host/quellen.js");
    const alle = new Set([...Object.values(DOMAENE_LESER).flat(), ...ZWILLING_LESER]);
    for (const n of alle) expect(n === "autopilotStufen" || typeof LESER[n] === "function", n).toBe(true);
  });
});

describe("③ paie : jamais", () => {
  it.each(["state:lohnsaetze", "state:lohnkonfig", "lohn:irgendwas"])("%s : aucune entrée, aucune relecture", (k) => {
    const r = lesenKlingel({ klingeln: [K(k)] });
    expect(r.eintraege).toEqual([]);
    expect(r.leser).toEqual([]);
    expect(JSON.stringify(r)).not.toMatch(/lohn/i);
  });
});

describe("④ le bandeau", () => {
  it("heure de Berlin, quel que soit le fuseau du poste", () => {
    expect(uhrzeitBerlin("2026-12-18T16:05:00Z")).toBe("17:05");            // hiver : UTC+1
    expect(uhrzeitBerlin("2027-03-28T00:59:00Z")).toBe("01:59");            // juste avant le passage à l'heure d'été
    expect(uhrzeitBerlin("2027-03-28T01:00:00Z")).toBe("03:00");            // 02:00 n'existe pas à Berlin
    expect(uhrzeitBerlin("2027-03-27T23:30:00Z")).toBe("00:30");            // déjà le 28.03. à Berlin
    expect(uhrzeitBerlin(null)).toBe(null);
    expect(uhrzeitBerlin("pas une date")).toBe(null);
  });
  it("Live", () => {
    expect(liveZustand({ online: true, kanal: { status: "SUBSCRIBED", seit: "2026-12-18T16:00:00Z" }, gelesenAm: "2026-12-18T16:05:00Z" }))
      .toEqual({ art: "live", wort: "Live", text: "Live · Stand 17:05" });
  });
  it.each(["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"])("%s → Live unterbrochen seit hh:mm", (status) => {
    expect(liveZustand({ online: true, kanal: { status, seit: "2026-12-18T15:58:00Z" }, gelesenAm: "2026-12-18T15:50:00Z" }))
      .toEqual({ art: "unterbrochen", wort: "Live unterbrochen", text: "Live unterbrochen seit 16:58 · Stand 16:50" });
  });
  it("hors ligne → Offline · Stand de la dernière lecture (pas de valeur inventée)", () => {
    expect(liveZustand({ online: false, kanal: { status: "SUBSCRIBED" }, gelesenAm: "2026-12-18T16:05:00Z" }).text).toBe("Offline · Stand 17:05");
    expect(liveZustand({ online: false }).text).toBe("Offline · Stand nicht gelesen");
  });
  it("canal jamais vu → « nicht gemessen », jamais « Live »", () => {
    const z = liveZustand({ online: true, kanal: null, gelesenAm: null });
    expect(z.art).toBe("unbekannt");
    expect(z.text).toBe("Live: nicht gemessen · Stand nicht gelesen");
  });
  it("chaque état porte un mot (jamais la couleur seule)", () => {
    for (const z of [liveZustand({ online: false }), liveZustand({ kanal: { status: "SUBSCRIBED" } }), liveZustand({ kanal: { status: "TIMED_OUT" } }), liveZustand({})]) expect(z.wort.length).toBeGreaterThan(0);
  });
});

describe("fix:planspiel_klingel_1222 : ce qui change la Lage d'une Schicht réveille le plan", () => {
  const leser = (k, lage) => lesenKlingel({ klingeln: [{ quelle: "app_state", schluessel: k }] }, { lage }).leser;
  it("AUS : comme hier ; AN : chaque source de la Lage relit « leitstand »", () => {
    expect(LAGE_SCHLUESSEL.length).toBe(17);
    for (const k of LAGE_SCHLUESSEL) { expect(leser(k, false), k).toEqual([]); expect(leser(k, true), k).toEqual(["leitstand"]); }
  });
  it("AN : chat, notifications et paie ne réveillent rien ; les lectures d'hier ne changent pas", () => {
    for (const k of ["state:msgs", "state:notifv2", "state:lohnlaeufe"]) expect(leser(k, true), k).toEqual([]);
    for (const k of ["plan:week:28.12-03.01.27", "state:ln", "state:ketten", "state:koordination"]) expect(leser(k, true), k).toEqual(leser(k, false));
  });
});
