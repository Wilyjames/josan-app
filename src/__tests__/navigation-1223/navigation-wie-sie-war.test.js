// Ordre du Chef, 23.12.2026, 19:20 : « Remets juste ma navigation comme c'était. » Le tiroir de gauche (`.side`) reste celui d'avant h98 :
// il vient de la gauche, une seule colonne, une ligne par Zentrale. Une feuille du téléphone ou des menus ne le retouche plus sans son accord.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { auditProbeNav, auditProbeMenue, AUDIT_PROBE_ANSICHT } from "../../modules/smart/auditProbeMenue.js";
import { ansichtenVon, DROLE_LABEL } from "../../lib/roles.js";
import { menueZentrale, zentraleZiel } from "../../modules/gemeinsam/zentralen.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const regeln = (css) => css.split("}").map((x) => x.split("{").slice(0, -1).join("{").trim()).filter(Boolean);
describe("la navigation reste comme elle était", () => {
  it("la feuille des menus du bureau ne vise pas la barre de gauche", () => { expect(regeln(lies("styles/refonte/menues.js")).filter((s) => /\.side(?![\w-])/.test(s))).toEqual([]); });
  it("la feuille du téléphone n'en fait ni un panneau du bas, ni deux colonnes", () => {
    const css = lies("modules/telPremium/t3-zentrale.css"), seite = css.split("}").filter((x) => /\.side(?![\w-])/.test(x.split("{").slice(0, -1).join("{")));
    expect(seite.filter((x) => /translateY|grid-template-columns:\s*repeat\(2|inset:\s*auto 0 0 0|88dvh/.test(x)).map((x) => x.trim().slice(0, 120))).toEqual([]);
  });
  // 23.12., 21:15 : avec la clé de la nouvelle Lage, « Audit-Probe » arrivait en tête du menu et dans la barre du téléphone, à la place de « Digitaler Zwilling ».
  it("les clés de la nouvelle Lage ne changent ni le menu peint ni la liste des écrans, dans aucun profil", () => {
    const NEU = { "josan:zwilling_eins_1223": "an", "zwilling:nach_planspiel_1223": "an", "smart.radar_lage": "ein" }, NAV = [["COCKPIT", [["lage", "Lage"], ["datencenter", "Digitaler Zwilling"]]]];
    for (const d of Object.keys(DROLE_LABEL)) {
      _readFromFuerBank({ "smart.radar_lage": "ein" }); const vorher = [...ansichtenVon(d)];
      _readFromFuerBank(NEU); expect(ansichtenVon(d), d).toEqual(vorher);
      expect(auditProbeNav(NAV, auditProbeMenue(vorher.length ? vorher : ["lage"], d).concat(AUDIT_PROBE_ANSICHT), null), d).toBe(NAV);
      // L'entrée « Audit-Probe » d'hier garde sa place et son nom ; aucune entrée ni aucun groupe ne s'ajoute.
      const HIER = [["COCKPIT", [["lage", "Lage"], ["auditmappe", "Audit-Probe"], ["datencenter", "Digitaler Zwilling"]]], ["QUALITÄT", [["auditmappe", "Audit-Mappe"]]]], namen = (n) => n.map((g) => [g[0], g[1].map((x) => x[1])]);
      expect(namen(auditProbeNav(HIER, ["lage", AUDIT_PROBE_ANSICHT], null)), d).toEqual(namen(HIER));
    }
    _readFromFuerBank({});
  });
  // 23.12., 22:20 : die Zahl der überfälligen Aufgaben bleibt an « Koordination », der Eintrag öffnet weiter /koord ; andere Zahlen führen dorthin, wohin sie vorher führten. Dieselbe Fassung wie in der Produktion (8f27331a23c).
  it("mit der Zahl der überfälligen Aufgaben öffnet « Koordination » weiter /koord, in allen Profilen", () => {
    const zahlMit = (l) => (v) => (l.includes(v) ? { zahl: 3 } : null), ANDERE = ["berichte", "defizit", "abweichungen", "fzwartung"], koord = [];
    const ziele = (an, zahl = zahlMit(["todosall", ...ANDERE])) => { _readFromFuerBank(an ? { "zwilling:nach_planspiel_1223": "an" } : {}); return Object.fromEntries(Object.keys(DROLE_LABEL).map((d) => { const nav = [["ALLE", ansichtenVon(d).map((v) => [v, v])]]; return [d, Object.fromEntries(ansichtenVon(d).map((v) => [v, menueZentrale(v, nav)]).filter(([, z]) => z && z.kopf).map(([v, z]) => [v, zentraleZiel(z.glieder, zahl, v)]))]; })); };
    const aus = ziele(false), an = ziele(true), nurAufgaben = ziele(true, zahlMit(["todosall"])), ohneAufgaben = ziele(false, zahlMit(ANDERE)); _readFromFuerBank({});
    expect(Object.keys(an).length).toBeGreaterThanOrEqual(15);
    for (const d of Object.keys(an)) { if (an[d].koord) { koord.push(d); expect(nurAufgaben[d].koord, d).toBe("koord"); expect(an[d].koord, d).toBe(ohneAufgaben[d].koord); } const { koord: _a, ...x } = an[d], { koord: _b, ...y } = aus[d]; expect(x, d).toEqual(y); }
    for (const d of ["master", "chefin", "teamleiter", "qm"]) expect(koord).toContain(d);
  });
  // 23.12., 19:29 : deux accents graves dans un commentaire coupaient le texte CSS ; la feuille ne se chargeait plus et l'app ne s'ouvrait pas.
  it("chaque feuille de src/styles/refonte se charge et rend du texte", async () => {
    const alle = import.meta.glob("../../styles/refonte/*.js"), kaputt = [];
    for (const [n, lade] of Object.entries(alle)) { try { const m = await lade(); for (const [k, v] of Object.entries(m)) if (/_CSS$/.test(k) && typeof v !== "string") kaputt.push(`${n} ${k}`); } catch (e) { kaputt.push(`${n} ${String(e.message).slice(0, 80)}`); } }
    expect(Object.keys(alle).length).toBeGreaterThan(20); expect(kaputt).toEqual([]);
  });
});
