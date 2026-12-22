// AU-9.5 : la Frist rejouée sur les Schichten réelles (réponses, Nachweise) ; AU-1.6 : la Frist des confirmations jugée sur « Bestätigt ». Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schichtRejeu } from "../schichtRejeu.js";
import { reglerWirkung, reglerProben } from "../wirkung.js";
import { reglerVerlauf } from "../verlauf.js";
import { reglerKatalog, reglerNach } from "../katalog.js";
import { bestaetigungsTorLesen, setBestaetigungsTor, weekEinsaetze, emptyBlock } from "../../../../../../lib/woche.js";
import { namensSchluessel } from "../../../../../../lib/format.js";
import { probeQuellen, RECHTE_ALLE } from "../_probe.js";

const HEUTE = "2026-12-22", MO = ["2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21"];
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const tag = (m) => { const d = (x) => x.split("-").reverse(); const a = d(m), b = d(plus(m, 6)); return `${a[0]}.${a[1]}-${b[0]}.${b[1]}.${b[2].slice(2)}`; };
/** Une Schicht par semaine, le mercredi, une personne. */
const woche = (m) => { const b = emptyBlock(); b.titles = Array(7).fill(m === MO[3] ? "Baustelle B" : "Baustelle A"); b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde X" };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({})) }]; b.pers[0].perDay[2] = { gemeldet: "Probe Eins", funktion: "100 SI" }; return { tag: tag(m), monday: `${m}T00:00:00.000`, blocks: [b] }; };
const weeks = MO.map(woche);
let vorher; beforeEach(() => { vorher = bestaetigungsTorLesen(); }); afterEach(() => { setBestaetigungsTor(vorher); });

/** Réponse `vor` jours avant le lundi ; null : aucune. */
const conf2Mit = (vor) => { const c = {}; weeks.forEach((w, i) => { if (vor[i] == null) return; const e = weekEinsaetze(w).find((x) => x.name === "Probe Eins"); c[`${w.tag}_${namensSchluessel("Probe Eins")}`] = { schichten: { [`b${e.block}:t${e.tag}:p${e.pi}`]: { st: "bestaetigt", ts: vor[i] === "ohne" ? null : `${plus(MO[i], -vor[i])}T09:00:00.000Z` } } }; }); setBestaetigungsTor({ conf2: c, conf: {}, ab: "2026-01-01" }); return c; };

describe("schichtRejeu", () => {
  it("les semaines d'essai se lisent (une Schicht de 8 Std. par semaine)", () => { const e = weekEinsaetze(weeks[1]).filter((x) => x.name === "Probe Eins"); expect(e).toHaveLength(1); expect(e[0].net).toBeGreaterThan(0); });
  it("confirmations : compté à la main sur quatre semaines ; une réponse sans heure est comptée à part", () => {
    // fenêtre 25.11 → 22.12 : 23.11 (5 jours avant), 30.11 (4), 07.12 (2), 14.12 (aucune réponse)
    const conf2 = conf2Mit([5, 5, 4, 2, null, null]), std = weekEinsaetze(weeks[1])[0].net / 60;
    const a = schichtRejeu({ element: "plan_bestaetigt", hier: 2, wert: 3, leitstand: { weeks }, conf2, heute: HEUTE });
    expect(a.heute).toMatchObject({ anzahl: 4, spaet: 1, stunden: std }); expect(a.simuliert).toMatchObject({ anzahl: 4, spaet: 2, stunden: 2 * std });
    expect(schichtRejeu({ element: "plan_bestaetigt", hier: 2, wert: 3, orte: ["Baustelle B"], leitstand: { weeks }, conf2, heute: HEUTE }).simuliert).toMatchObject({ anzahl: 1, spaet: 1 });
    const o = schichtRejeu({ element: "plan_bestaetigt", hier: 2, wert: 3, leitstand: { weeks }, conf2: conf2Mit([5, 5, "ohne", 2, null, null]), heute: HEUTE }); expect(o.ohne_zeit).toBe(1); expect(o.heute.anzahl).toBe(3);
  });
  it("Nachweise : Werktage après le dimanche ; une case compte une fois", () => {
    conf2Mit([5, 5, 5, 5, 5, 5]); const lnState = {}, e = (w) => weekEinsaetze(w)[0]; for (const [i, n] of [[1, 1], [2, 1], [3, 3]]) lnState[`${weeks[i].tag}|${e(weeks[i]).block}|${e(weeks[i]).tag}`] = { st: "hochgeladen", ts: `${plus(MO[i], 6 + n)}T09:00:00.000Z` };
    const a = schichtRejeu({ element: "ln_3t", hier: 3, wert: 1, leitstand: { weeks, lnState }, heute: HEUTE });
    expect(a.wort).toBe("nachweis"); expect(a.heute).toMatchObject({ anzahl: 4, spaet: 0 }); expect(a.simuliert).toMatchObject({ anzahl: 4, spaet: 2 });   // 23.11 et 30.11 : 1 Werktag ; 07.12 : 3 ; 14.12 : pas là, 2 Werktage au 22.12
  });
  it("pas lu, ou moins de quatre semaines : null, jamais 0", () => {
    const b = { element: "plan_bestaetigt", hier: 2, wert: 3, conf2: {}, heute: HEUTE };
    expect(schichtRejeu({ ...b, leitstand: { weeks }, conf2: null })).toBe(null); expect(schichtRejeu({ ...b, leitstand: null })).toBe(null);
    expect(schichtRejeu({ ...b, leitstand: { weeks: weeks.slice(3) } })).toBe(null); expect(schichtRejeu({ ...b, element: "nk_5t", leitstand: { weeks } })).toBe(null);
  });
});

describe("à l'écran", () => {
  const quellen = probeQuellen(); quellen.leitstand.weeks = weeks; const kat = (q) => reglerKatalog({ quellen: q, profil: "chefin", rechte: RECHTE_ALLE, heute: HEUTE });
  it("les Schichten passent avant les faits groupés ; phrases en Schichten", async () => {
    const r = reglerNach(kat(quellen), "frist.objektiv.plan_bestaetigt"); expect(r).toBeTruthy();
    const nie = async () => { throw new Error("lu quand même"); }, o = { quellen, heute: HEUTE, porten: { antworten: async () => conf2Mit([5, 5, 4, 2, null, null]), fristWirkung: nie, rejeu: nie } };
    const w = await reglerWirkung(r, 3, o); expect(w.berechenbar).toBe(true); expect(w.saetze[0]).toBe("Mit 3 Tagen wären in den letzten vier Wochen 2 von 4 Schichten zu spät gewesen. Heute zählen 1.");
    const p = (await reglerProben(r, 3, o)).proben; expect(p[1].text).toMatch(/^2 von 4 Schichten zu spät beantwortet, heute sind es 1\. Als verspätet gemeldet: 1 mehr\. Betroffen: \d+ Minuten\.$/);
    // réponses pas lisibles : l'ancien rejeu sur les cas reprend
    const alt = await reglerWirkung(r, 3, { ...o, porten: { antworten: async () => null, fristWirkung: async () => ({ heute: { anzahl: 0 }, simuliert: { anzahl: 0 } }) } }); expect(alt.berechenbar).toBe(false);
  });
  it("« Hat es gewirkt » : la Frist des confirmations se juge sur « bestätigt », et plus de jours avant = plus tôt", () => {
    const q = probeQuellen(), am = "2026-11-11T09:00:00Z"; q.leitstand.historie = { montag_heute: "2026-12-21", zeilen: Array.from({ length: 8 }, (_, i) => plus("2026-10-26", 7 * i)).flatMap((montag, i) => [[1, 100], [2, 100], [3, i > 3 ? 90 : 70]].map(([glied, stunden]) => ({ montag, glied, stunden }))) };
    q.dossier = { eintraege: [{ art: "frist", ziel: "objektiv:plan_bestaetigt@firma", vorher: { wert: 2, einheit: "tage" }, nachher: { wert: 3, einheit: "tage" }, am, von_profil: "chefin" }] };
    const w = reglerVerlauf({ quellen: q, katalog: kat(q) })[0].wirkung; expect(w.satz).toMatch(/^Schichten bestätigt: 70 % in der Woche davor, 90 % /); expect(w.versprechen).toBe("Die Frist ist strenger, und es kommt mehr an als vorher.");
  });
});
