// Clé josan:namen_1224 (Z4, 24.12.2026) : le nom est remis juste AVANT les lecteurs ; les questions et les ordres comprennent la même phrase. Monde inventé.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { woerterDerWelt } from "../../../lib/assistent/faktenraum.js";
import { auftragAusSatz } from "../../../lib/assistent/auftragAusSatz.js";
import { lesen } from "../../../lib/assistent/grammatik.js";
import { formulieren } from "../../../lib/assistent/formulierung.js";
import { fragenStellen } from "../../../lib/assistent/wissen/fragen/index.js";
import { ansichtenVon, DROLE_ORDER } from "../../../lib/roles.js";
import { namenDavor, namenDerWelt } from "../namenDavor.js";

const welt = { jetzt: "2026-12-16T09:00:00Z", data: { weeks: [{ tag: "14.12-20.12.26", monday: "2026-12-14T00:00:00.000Z", blocks: [{ titles: ["Hanau Hbf", "", "", "", "", "", ""], days: [], pers: [] }] }],
  stammdaten: { mitarbeiter: [{ id: "1", name: "Max Müller" }, { id: "2", name: "Anna Schmidt" }, { id: "3", name: "Peter Schmidt" }, { id: "4", name: "Karl Gelöscht", geloescht: true }], kunden: [{ name: "Weißbach Bau GmbH" }, "Rhein Gleisbau"] } },
  fragen: { fuhrpark: { wert: { fahrzeuge: [{ kennzeichen: "B-NH 1234", name: "Bus 5" }] } } }, wissen: { r_unterkuenfte: [{ name: "Pension Sonnenhof" }] } };
const buero = { drole: "einsatzleiter", person: { name: "Eva Leitung" } }, ma = { person: { name: "Max Müller" } }, vor = (q, kontext = buero) => namenDavor(q, { welt, kontext });
beforeEach(() => _readFromFuerBank({ "josan:namen_1224": "an", "josan:zwilling_eins_1223": "an" })); afterEach(() => _readFromFuerBank({}));

it("les listes : ce que l'app a lu, sans les personnes effacées", () => expect(namenDerWelt(welt, "einsatzleiter")).toEqual({ personen: ["Max Müller", "Anna Schmidt", "Peter Schmidt"], baustellen: ["Hanau Hbf"], kunden: ["Weißbach Bau GmbH", "Rhein Gleisbau"], fahrzeuge: ["B-NH 1234", "Bus 5"], haeuser: ["Pension Sonnenhof"] }));
it("clé éteinte, « ein » ou absente, et l'app du Mitarbeiter : rien", () => { expect(vor("Hat Miller Urlaub?", ma)).toBe(null); for (const v of [{}, { "josan:namen_1224": "ein" }, { "josan:namen_1224": true }]) { _readFromFuerBank(v); expect(vor("Hat Miller Urlaub?")).toBe(null); } });
describe("une phrase, les mêmes lecteurs", () => {
  it("la question : la personne est comprise, elle ne l'était pas", () => { const t = "Wie viele Schichten hat Miller im Dezember?", q = vor(t).q; expect(q).toBe("Wie viele Schichten hat Max Müller im Dezember?");
    expect(fragenStellen(t, buero, welt).antwort.kopf).toContain("„Miller“ finde ich nicht"); expect(fragenStellen(q, buero, welt).frageStand).toMatchObject({ id: "plan-f1", person: "Max Müller" }); });
  it("l'ordre : la personne et la Baustelle sont comprises, elles ne l'étaient pas", () => { const t = "Plane Miller am Montag in Hannau ein", q = vor(t).q, l = (x) => lesen(x, { woerter: woerterDerWelt(welt), jetzt: new Date(welt.jetzt) });
    expect([l(t).person, l(t).ort]).toEqual([null, null]); expect([l(q).person, l(q).ort]).toEqual(["Max Müller", "Hanau Hbf"]); expect(auftragAusSatz(q, { tueren: {}, woerter: woerterDerWelt(welt), jetzt: welt.jetzt })).not.toBe(null); });
  it("plusieurs noms : une réponse à toucher, dans la forme des autres réponses", () => { const e = vor("Hat Schmitt morgen Schicht?").e, f = formulieren(e, "de"); expect(f.vorschlaege.map((v) => [v.text, v.ersetzen])).toEqual([["Anna Schmidt", "Hat Anna Schmidt morgen Schicht?"], ["Peter Schmidt", "Hat Peter Schmidt morgen Schicht?"]]); expect(JSON.stringify(f.saetze)).toContain("„Schmitt“: Welche Person meinst du?"); });
  it("un nom juste porté par deux : l'ordre demande laquelle ; la question garde son chemin", () => { expect(vor("Plane Schmidt morgen ein").e.antwort.zeilen).toHaveLength(2); expect(vor("Kannst du Schmidt morgen einplanen?").e.antwort.zeilen).toHaveLength(2); expect(vor("Hat Schmidt morgen Schicht?")).toBe(null); });
  it("jour, semaine, texte d'un message : null, rien ne change", () => { for (const t of ["Ist für Montag alles bereit?", "Was fehlt diese Woche?", "Hat Max Müller morgen Schicht?", "Schreib allen: Miller kommt später", ""]) expect(vor(t), t).toBe(null); });
});
it("l'écran : une seule porte, avant le lecteur poli, et jamais sur un ordre déjà préparé", () => { const a = readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8"); expect(a.split("namenDavor(")).toHaveLength(2); expect(a.indexOf("namenDavor(q0")).toBeLessThan(a.indexOf("alsBefehl(q), qs")); expect(a).toContain("ersetzt || befehlStatt || kiSatz || vorbereitung || entwurfId || (tiefe && zeigt) ? null : namenDavor("); });
describe("jamais un nom que ce profil ne voit pas", () => {
  it("chaque profil : ce que son menu montre ; un profil inconnu : rien", () => {
    for (const d of DROLE_ORDER) { const a = ansichtenVon(d), n = namenDerWelt(welt, d); expect(n.personen.length > 0, d).toBe(a.includes("plan")); expect(n.haeuser.length > 0, d).toBe(a.includes("unterkunft")); expect(n.fahrzeuge.length > 0, d).toBe(a.some((x) => /^fz|^fahrgemeinschaft$|^fuel$/.test(x))); }
    expect(Object.values(namenDerWelt(welt, "erfunden")).flat()).toEqual([]); expect(Object.values(namenDerWelt(welt)).flat()).toEqual([]); });
  it("une maison pas dans le menu n'est ni prise ni proposée ; une personne effacée non plus", () => { const p = DROLE_ORDER.find((d) => ansichtenVon(d).includes("plan") && !ansichtenVon(d).includes("unterkunft")); expect(p).toBeTruthy(); expect(vor("Wer wohnt in der Pension Sonenhof", { drole: p })).toBe(null); expect(vor("Wer wohnt in der Pension Sonenhof").q).toContain("Sonnenhof"); expect(vor("Hat Gelöscht Urlaub?")).toBe(null); });
});
