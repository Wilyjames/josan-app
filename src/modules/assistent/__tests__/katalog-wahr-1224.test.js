// S1 24.12 : « Was kann ich dich fragen? » promet exactement ce que Wily accorde, phrase par phrase et profil par profil.
import { describe, it, expect, vi } from "vitest";
const KARTE = { "josan:zwilling_eins_1223": "an" };
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => KARTE[k] === "an" }));
import { SMART_KATALOG, katalogFuer, profileFuerSatz } from "../../../lib/smart/katalog.js"; import { FRAGEN_NEU } from "../../../lib/smart/katalogNeu1223.js"; import { DROLE_LABEL } from "../../../lib/roles.js";
import { katalogWahrLaden } from "../../smart/katalogWahr1224.js"; import { darfFrage } from "../../../lib/assistent/wissen/fragen/index.js"; import { bueroBefehl, bueroLesen, ordreDarf } from "../handelnBuero.js"; import { schriftlich } from "../../../lib/assistent/gesprochen.js";
const satz = (id) => [...SMART_KATALOG, ...FRAGEN_NEU].find((e) => e.id === id), WELT = { ma: [], data: { weeks: [] } };

describe("l'écran dit le droit que Wily applique", () => {
  it("chaque question, chaque profil : darfFrage ; chaque ordre jugé : la porte du geste", async () => {
    const w = await katalogWahrLaden(); let zahl = 0;
    for (const p of Object.keys(DROLE_LABEL)) { const k = katalogFuer(p, FRAGEN_NEU);
      for (const [e, menu] of [...k.erlaubt.map((x) => [x, true]), ...k.gesperrt.map((x) => [x, false])]) { if (e.domaene === "mitarbeiter") { expect(w.darf(e, p, menu)).toBe(menu); continue; } zahl += 1;
        if (e.art === "frage") expect(w.darf(e, p, menu), `${e.id} ${p}`).toBe(darfFrage(e.id, { drole: p })); else if (ordreDarf(e.satz, { drole: p }) === false) expect(w.darf(e, p, menu), `${e.id} ${p}`).toBe(false); } }
    expect(zahl).toBeGreaterThan(2000);
  });
  it("les promesses d'hier que Wily refusait", async () => {
    const w = await katalogWahrLaden(), d = (id, p) => { const e = satz(id); return w.darf(e, p, profileFuerSatz(e).includes(p)); };
    expect(d("plan-a10", "material")).toBe(false); expect(d("plan-a10", "einsatzleiter")).toBe(true); expect(d("lohn-a4", "qm")).toBe(false); expect(d("sys-a2", "verwaltung")).toBe(false); expect(d("sys-a2", "master")).toBe(true); expect(d("koo-f3", "material")).toBe(true);
    expect(w.profile(satz("plan-a10"), [])).toEqual(["chefin", "einsatzleiter", "master"]);
  });
});
it("un ordre du plan chez qui n'écrit pas le plan : Wily dit qui le fait, jamais le silence", async () => {
  for (const s of ["Kopiere eine Woche auf die folgende.", "Fülle die offenen Posten einer Kalenderwoche.", "Dupliziere einen Tag auf einen anderen."]) for (const drole of ["material", "fuhrpark", "lnb"]) {
    const b = bueroBefehl(s, { welt: WELT, kontext: { drole } }); expect(b, s).toBeTruthy(); const l = await bueroLesen(b, { welt: WELT, kontext: { drole } }); expect(l.blockiert).toBe(true); expect(JSON.stringify(l.antwort)).toContain("Einsatzleitung"); }
  expect(bueroBefehl("Kopiere eine Woche auf die folgende.", { welt: WELT, kontext: { drole: "einsatzleiter" } }).buero).toBeUndefined();
});
it("« Plane Max … », « Tausche … » sans le droit du plan : le même mot, avant toute demande de détail ; une Schulung n'est pas le plan", async () => {
  const w = { data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }] } } }, b = (s, drole) => bueroBefehl(s, { welt: w, kontext: { drole } });
  for (const s of ["Plane Max Muster am 28.12. in Hanau ein", "Tausche Max Muster und Erika Beispiel am 28.12.", "Plane eine Baustelle für mehrere Tage mit ihrer Besetzung.", "Tausche zwei Personen an einem Tag."]) { const x = b(s, "material"); expect(x && x.buero.fremd, s).toBe(true); expect(JSON.stringify((await bueroLesen(x, { welt: w, kontext: { drole: "material" } })).antwort)).toContain("Einsatzleitung"); const e = b(s, "einsatzleiter"); expect(!!(e && e.buero), s).toBe(false); }
  for (const s of ["Plane eine Schulung für Max Muster", "Tausche das Auto von Max Muster", "Plan für morgen"]) { const x = b(s, "material"); expect(x && x.buero && x.buero.id, s).not.toBe("plan-fremd"); }
});
it("un mot dans un mot composé n'est pas un nom de personne", () => {
  const w = { personen: ["Bruno Probst-Probe", "Max Muster"], baustellen: [] };
  for (const s of ["Öffne die Audit-Probe", "Wie war die letzte Audit-Probe?"]) for (const p of ["qm", "chefin", "projektmanager"]) expect(schriftlich(s, w, p), `${p} ${s}`).toMatch(/^⇢sm-f16/);
});
