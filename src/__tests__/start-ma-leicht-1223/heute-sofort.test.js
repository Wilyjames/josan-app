// Z4 · 23.12.2026 — perf:ma_heute_sofort_1223 : la Schicht du jour dans la coque du Mitarbeiter, avant l'app.
//  ① la réponse du serveur → la carte, par le calcul de l'app ; ② ce qui n'est pas lu ne se dit pas ; ③ la demande ; ④ la coque devant l'app ;
//  ⑤ nachApp attend l'écran ; ⑥ AUS : la coque d'hier.
import { describe, expect, it, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: null }));
import { karteAusAntwort, heuteSofortLesen, wochenTagsAb, wocheVorher, WOCHEN } from "../../ma/heuteSofort.js";
import { appHatEtwas, heuteSofortAn, MA_HEUTE_SOFORT_SCHALTER, SCHALTER_GEMERKT_KEY } from "../../ma/maSchale.js";
import { schirmDa } from "../../legacy/nachApp.js";
import { GEMERKTE_SCHALTER } from "../../data/backendFlag.js";
import { emptyBlock, packWeek, nextShifts, unpackWeek } from "../../lib/woche.js";
import { weekTagFor } from "../../lib/dates.js";

const MI = (h) => new Date(2026, 11, 23, h, 0), KONTO = "konto-1", ID = "ma-1", NAME = "Erna Erfunden";
/** Une semaine inventée : { jour(0-6) : "07:00-15:00" } pour NAME, au chantier « Musterort ». */
const woche = (montag, tage, status = "") => {
  const b = emptyBlock(); b.addr = "Musterort"; b.titles = b.titles.map(() => "Musterort"); const p = { perDay: Array.from({ length: 7 }, () => ({})) }; b.pers.push(p);
  for (const [d, z] of Object.entries(tage)) { b.days[d].uhrzeit = z; b.days[d].status = status; p.perDay[d] = { funktion: "SI", gemeldet: NAME, abgerechnet: "", auto: "" }; }
  return packWeek({ tag: weekTagFor(montag), monday: "2026-" + String(montag.getMonth() + 1).padStart(2, "0") + "-" + String(montag.getDate()).padStart(2, "0"), blocks: [b] });
};
const antwort = (wochen, stamm = { mitarbeiter: [{ id: "ma-2", name: "Otto Anders" }, { id: ID, name: NAME }] }) => {
  const r = { "app:stammdaten": stamm && { value: JSON.stringify(stamm), version: 1 } }; wochenTagsAb(MI(10)).forEach((t, i) => { r["plan:week:" + t] = wochen[i] ? { value: JSON.stringify(wochen[i]), version: 1 } : null; }); return r;
};
const MO = new Date(2026, 11, 21, 12), karte = (r, h = 10, dazu = {}) => karteAusAntwort(r, { konto: KONTO, maId: ID, jetzt: MI(h), ...dazu });

describe("① la carte", () => {
  it("quatre semaines, lundi compris, à travers le changement d'heure", () => {
    expect(wochenTagsAb(MI(10))).toHaveLength(WOCHEN); expect(wochenTagsAb(MI(10))[0]).toBe("21.12-27.12.26");
    expect(wochenTagsAb(new Date(2026, 9, 25, 23, 30))).toEqual(["19.10-25.10.26", "26.10-01.11.26", "02.11-08.11.26", "09.11-15.11.26"]);
  });
  it("aujourd'hui et la suivante, mêmes lieu et heure que nextShifts", () => {
    const w = woche(MO, { 2: "07:00-15:00", 3: "08:00-16:00" }), k = karte(antwort([w])), s = nextShifts({ weeks: [unpackWeek(w)] }, NAME, MI(6));
    expect(s).toHaveLength(2); expect(k).toEqual({ heute: { ort: s[0].baustelle, zeit: s[0].uhrzeit }, naechste: { tag: "2026-12-24", ort: s[1].baustelle, zeit: s[1].uhrzeit } });
    expect(k.heute.zeit).toBe("07:00-15:00");
  });
  it("à 18 h la Schicht de 07:00 est toujours celle d'aujourd'hui (la carte de l'app l'avait perdue)", () => {
    const w = woche(MO, { 2: "07:00-15:00" }); expect(nextShifts({ weeks: [unpackWeek(w)] }, NAME, MI(18))).toHaveLength(0); expect(karte(antwort([w]), 18).heute.zeit).toBe("07:00-15:00");
  });
  it("rien aujourd'hui : null pour aujourd'hui, la suivante reste ; un jour annulé n'est pas une Schicht", () => {
    expect(karte(antwort([woche(MO, { 4: "07:00-15:00" })]))).toMatchObject({ heute: null, naechste: { tag: "2026-12-25" } });
    expect(karte(antwort([woche(MO, { 2: "07:00-15:00" }, "Storniert")]))).toBeNull();
  });
});
describe("② ce qui n'est pas lu ne se dit pas", () => {
  const w = woche(MO, { 2: "07:00-15:00" });
  it("semaine, fiche, id ou réponse absente ; une réponse abîmée ; une source en panne", () => {
    expect(karte(antwort([null, w]))).toBeNull(); expect(karte(antwort([w], null))).toBeNull(); expect(karte(antwort([w], { mitarbeiter: [] }))).toBeNull();
    expect(karte(antwort([w]), 10, { maId: null })).toBeNull(); expect(karte(antwort([w]), 10, { maId: "ma-2" })).toBeNull(); expect(karte(null)).toBeNull();
    const kaputt = antwort([w]); kaputt["plan:week:21.12-27.12.26"].value = "{"; expect(karte(kaputt)).toBeNull();
    const panne = antwort([w]); panne["plan:week:21.12-27.12.26"].quelle_fehlt = true; expect(karte(panne)).toBeNull();
  });
  it("un trou dans les semaines : la suivante d'après le trou ne se dit pas", () => {
    expect(karte(antwort([w, null, woche(new Date(2027, 0, 4, 12), { 0: "07:00-15:00" })])).naechste).toBeNull();
  });
});
describe("②b l'équipe de nuit (même règle que la carte de l'app)", () => {
  const um = (d, h, m = 0) => new Date(2026, 11, d, h, m);
  it("mercredi 01:00 : la Schicht de mardi soir ; 06:00 : celle d'aujourd'hui", () => {
    const r = antwort([woche(MO, { 1: "22:00-06:00", 2: "22:00-06:00" })]);
    expect(karte(r, 0, { jetzt: um(23, 1) })).toMatchObject({ heute: { zeit: "22:00-06:00" }, naechste: { tag: "2026-12-23", zeit: "22:00-06:00" } });
    expect(karte(r, 0, { jetzt: um(23, 6) })).toMatchObject({ heute: { zeit: "22:00-06:00" }, naechste: null });
  });
  it("lundi 01:00 : la semaine d'avant est demandée ; pas lue, la coque ne dit rien", async () => {
    const VOR = new Date(2026, 11, 14, 12), r = antwort([woche(MO, { 2: "07:00-15:00" })]), v = woche(VOR, { 6: "22:00-06:00" });
    expect(wocheVorher(um(21, 1))).toBe(weekTagFor(VOR)); expect(wocheVorher(um(21, 12))).toBe(null); expect(wocheVorher(um(22, 1))).toBe(null);
    expect(karte(r, 0, { jetzt: um(21, 1) })).toBeNull();
    r["plan:week:" + weekTagFor(VOR)] = { ...r["plan:week:" + weekTagFor(MO)], value: JSON.stringify(v) };
    expect(karte(r, 0, { jetzt: um(21, 1) })).toMatchObject({ heute: { zeit: "22:00-06:00" }, naechste: { tag: "2026-12-23" } });
    const rufe = []; await heuteSofortLesen({ konto: KONTO, maId: ID, jetzt: um(21, 1), client: { rpc: (_n, a) => { rufe.push(a.p_keys); return Promise.resolve({ data: r, error: null }); } } }); expect(rufe[0]).toContain("plan:week:" + weekTagFor(VOR));
  });
});
describe("③ la demande", () => {
  it("une seule, sa part seulement ; une erreur rend null, rien ne lève", async () => {
    const rufe = [], c = { rpc: (n, a) => { rufe.push([n, a]); return Promise.resolve({ data: antwort([woche(MO, { 2: "07:00-15:00" })]), error: null }); } };
    expect((await heuteSofortLesen({ konto: KONTO, maId: ID, jetzt: MI(10), client: c })).heute.zeit).toBe("07:00-15:00");
    expect(rufe).toEqual([["app_state_eigen_viele_lesen", { p_keys: ["app:stammdaten", ...wochenTagsAb(MI(10)).map((t) => "plan:week:" + t)] }]]);
    expect(await heuteSofortLesen({ konto: KONTO, maId: ID, client: { rpc: () => Promise.resolve({ data: null, error: { message: "nein" } }) } })).toBeNull();
    expect(await heuteSofortLesen({ konto: KONTO, maId: ID, client: { rpc: () => Promise.reject(new Error("Netz")) } })).toBeNull();
    expect(await heuteSofortLesen({ konto: KONTO, maId: null, client: c })).toBeNull(); expect(rufe).toHaveLength(1);
  });
});
// un document de poche : juste ce que les deux gardes regardent
const haus = ({ wartet = false, inhalt = null, daneben = "" }) => { const s = { textContent: "Schale" }; const h = { textContent: "Schale" + daneben + (inhalt || ""), querySelector: (q) => q.startsWith(".boot") ? (wartet ? {} : null) : q === ".macontent" ? (inhalt === null ? null : { textContent: inhalt }) : null }; s.parentElement = h; return { s, h }; };
describe("④ la coque reste devant l'app jusqu'à ce qu'elle ait écrit", () => {
  it("attente, « Lädt … », contenu vide : elle reste ; contenu écrit ou panne : elle part", () => {
    expect(appHatEtwas(haus({ wartet: true, inhalt: "x".repeat(900) }).s)).toBe(false); expect(appHatEtwas(haus({ daneben: "Lädt …" }).s)).toBe(false);
    expect(appHatEtwas(haus({ inhalt: "kurz", daneben: "y".repeat(300) }).s)).toBe(false); expect(appHatEtwas(haus({ inhalt: "x".repeat(200) }).s)).toBe(true);
    expect(appHatEtwas(haus({ daneben: "Dieser Bereich konnte nicht geladen werden. Bitte die Verbindung prüfen und neu laden." }).s)).toBe(true); expect(appHatEtwas(null)).toBe(true);
  });
});
describe("⑤ le moteur et l'assistant attendent l'écran du Mitarbeiter", () => {
  it("écran écrit → tout de suite ; jamais écrit → au plus tard à la borne", async () => {
    let da = false; const d = haus({ inhalt: "" }).h; setTimeout(() => { d.querySelector = haus({ inhalt: "x".repeat(200) }).h.querySelector; da = true; }, 60);
    await schirmDa(d, 5000, 10); expect(da).toBe(true); const t = Date.now(); await schirmDa(haus({ wartet: true, inhalt: "" }).h, 80, 10); expect(Date.now() - t).toBeLessThan(1500);
  });
});
describe("⑥ la clé", () => {
  it("retenue par l'appareil ; « an » seul l'allume", () => {
    expect(GEMERKTE_SCHALTER).toContain(MA_HEUTE_SOFORT_SCHALTER); const sp = (v) => ({ getItem: (k) => (k === SCHALTER_GEMERKT_KEY ? v : null) });
    expect(heuteSofortAn(sp(JSON.stringify({ [MA_HEUTE_SOFORT_SCHALTER]: "an" })))).toBe(true); for (const v of [null, "{", "{}", JSON.stringify({ [MA_HEUTE_SOFORT_SCHALTER]: "AN" })]) expect(heuteSofortAn(sp(v))).toBe(false);
  });
});
