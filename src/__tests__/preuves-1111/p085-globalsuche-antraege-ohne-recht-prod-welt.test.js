// RÉÉCRITURE DÉCLARÉE (12.11.2026, M2.fautes-app, OUI de M2 à la place d'A) : le MONDE du banc seulement.
// Le banc jouait l'interrupteur ABSENT (backendFlag `konfig` nul sous vitest → schalterAn = false), alors que la prod
// le porte à « an ». Valeur prise dans passation/A/prod/READ_FROM.md (coord/bus-1111, relevé A 2026-11-12T08:49Z, lecture
// seule) : suche:antraege_nur_antr=an. Les autres interrupteurs gardent leur lecture réelle.
// Aucune assertion retirée ni changée ; seul ce bloc (vi.hoisted + vi.mock) est ajouté. Ancien nom : *.rouge.test.js.
import { vi } from "vitest";
const PROD_READ_FROM = vi.hoisted(() => ({ "suche:antraege_nur_antr": "an" }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k, ...r) => (Object.prototype.hasOwnProperty.call(PROD_READ_FROM, k) ? PROD_READ_FROM[k] === "an" : echt.schalterAn(k, ...r)) };
});
// ROUGE VOULU : la recherche globale (Ctrl K) montre à la Materialwirtschaft les Anträge de tout le personnel
// (nom, type brut, motif : « Dorian … — urlaub · Urlaub: Familienfeier »), en ligne morte (view null) —
// à verdir par la correction dans src/lib/globalSuche.js (l. 209-214, boucle « Anträge »).
// ============================================================
//  PARCOURS 085 (11.11.2026) · profil Material / Lager · zone Anträge et Abwesenheit.
//  Joué dans l'app (build local, monde de banc PgRest, compte p-rolle-material, 1366×768 ET 390×844) :
//  « Suche in der ganzen App » → « Urlaub » / « Familienfeier » → 📩 Antrag, motif lisible, clic sans effet.
//  Le profil n'a ni la vue « antr » (DISPO_ALLOW.material) ni le droit `antraege` (roles.js, domaine antraege).
//  Le moteur le sait (`ersteErlaubte(allow, "antr")` rend null) mais AJOUTE quand même la ligne.
//  audit.grenzen S-149 ④ : « un résultat sans destination est inutile » ; Inhaber 27.10 : « kein sichtbarer
//  Menüpunkt ohne Recht ». Le témoin (Einsatzleitung, vue « antr ») doit rester vert.
// ============================================================
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

// monde inventé
const ANTRAEGE = [
  { id: "p85-1", typ: "urlaub", art: "Urlaub", name: "Erfunden Eins", status: "eingereicht", von: "2026-11-20", bis: "2026-11-20", detail: "Urlaub: Familienfeier" },
  { id: "p85-2", typ: "tausch", name: "Erfunden Zwei", status: "eingereicht", detail: "Tausch: Familientermin" },
];
const suche = (q, allow) => sucheAlles(q, { sd: { mitarbeiter: [] }, weeks: [], material: {}, antraege: ANTRAEGE, allow, uebersetze: (s) => s });
const antraegeTreffer = (r) => r.filter((x) => x.ic === "📩");

describe("PARCOURS 085 — la loupe ne montre pas d'Antrag à un profil sans la vue « antr »", () => {
  it("ROUGE : Materialwirtschaft — « familienfeier » ne remonte aucun Antrag", () => {
    const r = antraegeTreffer(suche("familienfeier", DISPO_ALLOW.material));
    expect(r.map((x) => `${x.titel} · ${x.sub} → ${x.view}`), "Antrag d'un autre visible (et mort) pour material").toEqual([]);
  });
  it("ROUGE : Materialwirtschaft — « urlaub » non plus", () => {
    expect(antraegeTreffer(suche("urlaub", DISPO_ALLOW.material)).length).toBe(0);
  });
  it("témoin : l'Einsatzleitung (vue « antr ») trouve la demande par son motif, et le clic mène à « antr »", () => {
    const r = antraegeTreffer(suche("familienfeier", DISPO_ALLOW.einsatzleiter));
    expect(r.length).toBe(1);
    expect(r[0].view).toBe("antr");
  });
});
