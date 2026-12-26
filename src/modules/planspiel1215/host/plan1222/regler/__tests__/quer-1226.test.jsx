// SMART-1 · 26.12.2026 — ce qu'un réglage fait aux autres Bahnhöfe : heures touchées × part vraiment arrivée ; rien d'inventé (données inventées du banc).
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { probeQuellen, RECHTE_ALLE } from "../_probe.js";
import { probeStand } from "../../stunde/_probe.js";
import { reglerKatalog, reglerNach, reglerNurFuer, reglerWirkung, querSaetze } from "../index.js";
import { querGruende, querRechnen, anteileGeschlossen, QUER_SCHALTER, NICHT_VERBUNDEN, KEINE_ZUSAGE, GANZER_BETRIEB } from "../quer1226.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { Wirkung } from "../../../einstellen/einfach1222/Regler.jsx";

const quellen = probeQuellen(), stand = probeStand(), katalog = reglerKatalog({ quellen, profil: "chefin", rechte: RECHTE_ALLE });
const R = (id) => reglerNach(katalog, id), an = () => schalterLeserSetzen(() => ({ [QUER_SCHALTER]: "an" }));
const antwort = (vor, nach) => ({ heute: { anzahl: 20, spaet: 7, stunden: vor, ohne_stunden: 0, geschaetzt: 0 }, simuliert: { anzahl: 20, spaet: 9, stunden: nach, ohne_stunden: 0, geschaetzt: 0 } });
const w = (id, wert, porten = {}) => reglerWirkung(typeof id === "string" ? R(id) : id, wert, { quellen, stand, porten: { fristWirkung: async () => antwort(35, 45), ...porten } });
const woche = (montag, o) => Object.entries(o).map(([glied, stunden]) => ({ montag, glied: Number(glied), stunden }));
afterEach(() => schalterLeserSetzen(null));

describe("le calcul", () => {
  const historie = [...woche("2026-11-30", { 1: 100, 3: 80, 4: 60, 7: 40 }), ...woche("2026-12-07", { 1: 100, 3: 50, 4: 40 }), ...woche("2026-12-14", { 1: 100, 3: 100, 4: 90, 7: 70 }), ...woche("2026-12-21", { 1: 100, 3: 100, 4: 1, 7: 1 })];
  it("heures × part mesurée, chaque Bahnhof avec ses semaines ; la semaine en cours ne compte pas ; sans mesure : dit, sans chiffre", () => {
    const x = querRechnen({ nr: 3, differenz: 10, sinn: "frueher_bemerkt", historie, montagHeute: "2026-12-21" });
    expect(x.titel).toBe("Von diesen 10 Std. kamen bisher so viele weiter");
    expect(x.zeilen.map((z) => [z.nr, z.stunden, z.wochen])).toEqual([[4, 8, 3], [5, null, 0], [6, null, 0], [7, 6, 2]]);   // 4 : médiane de 0,75 / 0,8 / 0,9 ; 7 : 0,5 et 0,7
    expect(x.zeilen[0].text).toBe("8 Std. · 3 Wochen gemessen"); expect(x.zeilen[1].text).toBe("nicht berechenbar, noch keine gemeinsame Woche gemessen");
    expect(x.saetze).toEqual([KEINE_ZUSAGE, NICHT_VERBUNDEN]);
    expect(Object.keys(anteileGeschlossen(historie, "2026-12-21"))).toEqual(["3", "4", "7"]);
  });
  it("jamais un chiffre sans base : pas de Bahnhof, pas d'heures, dernier Bahnhof, rien ne change, aucun historique", () => {
    for (const [o, wort] of [[{}, "keiner Stunde"], [{ nr: 3 }, "keine Stunden bekannt"], [{ nr: 7, differenz: 5 }, "kein Bahnhof mehr"], [{ nr: 3, differenz: 0 }, "ändert sich nichts"]]) { const x = querRechnen({ ...o, historie }); expect(x.zeilen).toEqual([]); expect(x.grund).toContain(wort); }
    const leer = querRechnen({ nr: 3, differenz: 10, historie: [] }); expect(leer.zeilen).toHaveLength(4); expect(leer.zeilen.every((z) => z.stunden === null)).toBe(true); expect(leer.saetze).toEqual([NICHT_VERBUNDEN]);
    expect(querRechnen({ nr: 3, differenz: 10, historie: [{ montag: "2026-12-07", glied: 1, stunden: 0 }, { montag: "2026-12-07", glied: 3, stunden: null }] }).zeilen.every((z) => z.stunden === null)).toBe(true);
  });
});

describe("dans l'aperçu d'un réglage", () => {
  it("clé AUS : l'aperçu d'hier, sans champ nouveau", async () => {
    schalterLeserSetzen(() => ({}));
    const x = await w("frist.objektiv.ln_3t", 3); expect(x).not.toHaveProperty("quer"); expect(x).not.toHaveProperty("je"); expect(querSaetze(x.quer)).toEqual([]);
    expect(renderToStaticMarkup(<Wirkung w={x} />)).toContain("Auch betroffen");
  });
  it("une Frist : ses heures, puis les Bahnhöfe d'après ; l'ancienne ligne « Auch betroffen » ne double pas", async () => {
    an(); const x = await w("frist.objektiv.ln_3t", 3);
    expect(x.quer.zeilen.map((z) => [z.nr, z.stunden])).toEqual([[6, null], [7, 9.1]]);
    const html = renderToStaticMarkup(<Wirkung w={x} />); expect(html).toMatch(/<dt>Bilanz<\/dt><dd>9,1 Std\.<\/dd>/); expect(html).toContain("Warum?"); expect(html).not.toContain("gemessen"); expect(querGruende(x.quer).join(" ")).toContain("Bilanz: 4 Wochen gemessen."); expect(x.saetze.join(" ")).toMatch(/gemeldete?n? fehlende\p{L}* Leistungsnachweis/u);   // comment c'est compté : sous « Warum? » expect(html).toContain("Freigegeben"); expect(html).not.toContain("Auch betroffen");
    expect(querSaetze(x.quer)).toHaveLength(1);
  });
  it("une seule Baustelle : la part vient de tout le Betrieb, et c'est dit", async () => {
    an(); expect((await w(reglerNurFuer(katalog, R("frist.objektiv.ln_3t"), { projekt: "Baustelle A" }), 3)).quer.saetze[0]).toBe(GANZER_BETRIEB);
  });
  it("un Ziel : sous condition ; le Gesamt-Ziel : l'écart de chaque Bahnhof", async () => {
    an(); const x = await w("soll.glied.5", 95);
    expect(await w("soll.gesamt", 70)).not.toHaveProperty("quer");   // Bilanz pas mesurée cette semaine : l'effet lui-même n'est pas calculable
    const mit = { ...stand, glieder: stand.glieder.map((g) => (g.nr === 7 ? { ...g, messung: { ...g.messung, ist: 12 } } : g)) }, y = await reglerWirkung(R("soll.gesamt"), 70, { quellen, stand: mit });
    expect(x.quer.titel).toBe("Wird das Ziel erreicht, kommen danach dazu"); expect(x.quer.zeilen.find((z) => z.nr === 7).text).toMatch(/^\+/);
    expect((await w("soll.glied.5", 60)).quer.titel).toContain("weniger an");
    expect(y.quer.zeilen.length).toBeGreaterThan(0); expect(y.quer.zeilen.every((z) => z.nr !== 7)).toBe(true);
  });
  it("cas sans heures, réglage hors de la chaîne : « Nicht berechenbar » ; effet déjà pas calculable : pas de deuxième phrase", async () => {
    an();
    const f = await w("frist.objektiv.ln_3t", 3, { fristWirkung: async () => ({ fehler: true }), rejeu: async () => ({ gemessen: true, heute: { anzahl: 20, spaet: 7 }, simuliert: { anzahl: 20, spaet: 9 } }) });
    expect(f.quer.grund).toContain("keine Stunden bekannt"); expect((await w("netz.einspruch_stunden", 24)).quer?.grund ?? "keiner Stunde").toContain("keiner Stunde");
    expect(await w("traeger.qm", ["k2"])).not.toHaveProperty("quer");
  });
});
