// C2-BLOCKADEN (23.12.2026) — « Das macht: Einsatzleitung » : chaque étape du catalogue dit quel profil en répond, jusqu'à la page du Planspiel.
import { describe, it, expect } from "vitest";
import { katalogHeute } from "../../modules/planspiel1215/host/plan1222/ablaeufe/katalog700.js";
import { werMachtText, istOhnePerson } from "../../modules/planspiel1215/lesen/werMacht1223.js";
import { ablaeufeBauen } from "../../modules/planspielFassung/direkt/ablaufBauen.js";
import { ROLLE } from "../../modules/planspielFassung/direkt/form/rest.js";
import { istProfil } from "../../lib/roles.js";

const KH = katalogHeute(), schritte = KH.ablaeufe.flatMap((a) => a.schritte.map((s) => ({ a: a.id, ...s })));
const bauen = () => ablaeufeBauen({ KH, ABL: { modelle: [], links: [], punkte: null }, stufen: null, deckel: null, folgen: [], fahrzeuge: [], profilName: (p) => p, jetzt: 0, heute: "2026-12-23", kw: 52 }).ABLAEUFE.katalog;

describe("« Das macht: … »", () => {
  it("chaque étape nomme un vrai profil ; aucune ne dit seulement « System » ou « Jedes Profil »", () => {
    expect(schritte.length).toBeGreaterThan(500);
    expect(schritte.filter((s) => !s.machtText || !(istProfil(s.macht) || s.macht === "mitarbeiter")).map((s) => `${s.a}|${s.nr}|${s.funktion}`)).toEqual([]);
    expect(schritte.filter((s) => istOhnePerson(s.macht) || /^(System|Jedes Profil)/.test(s.machtText))).toEqual([]);
  });
  it("une étape du serveur dit qu'elle tourne seule ; une étape d'une personne garde son profil d'avant", () => {
    const sys = schritte.filter((s) => s.funktion === "system"), eigen = schritte.filter((s) => !istOhnePerson(s.funktion));
    expect(sys.length).toBeGreaterThan(50); expect(sys.every((s) => s.machtText.endsWith("(läuft von selbst)"))).toBe(true);
    expect(eigen.every((s) => s.macht === s.funktion)).toBe(true);
  });
  it("l'étape d'un autre métier dans son Ablauf est bien trouvée par son geste ; un profil inconnu : rien, pas une phrase inventée", () => {
    const l = schritte.filter((s) => s.a === "D5.plan.abgelehntOhneErsatz").map((s) => s.macht);
    expect(l).toContain("teamleiter"); expect(werMachtText("x", "y", "system")).toBeNull(); expect(werMachtText("x", "y", "gibtsnicht")).toBeNull();
  });
  it("la page reçoit le profil en 3e place, seulement quand il manque ; la page sait le nommer ; la paie n'a aucune étape", () => {
    const k = bauen(), mit = k.flatMap((a) => a.s).filter((s) => s.length === 3);
    expect(mit.length).toBe(schritte.filter((s) => istOhnePerson(s.funktion)).length);
    expect(mit.every((s) => istOhnePerson(s[1]) && ROLLE[s[2]])).toBe(true);
    expect(k.filter((a) => a.l).every((a) => a.s.length === 0)).toBe(true);
  });
});
