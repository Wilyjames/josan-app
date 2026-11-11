// Repris du parcours 085 (a/parcours-085-1111 @46b5e5ba9f) par la revue dispoteam, sans .rouge : P085-1 / P087-F1.
// La correction CACHE quelque chose à un profil : elle est livrée derrière l'interrupteur
// read_from["komm:antraege_ansicht"] = "an" (Standard AUS, bascule réservée au propriétaire ; docs/schalter/komm-antraege-ansicht.md).
// Le banc joue les DEUX positions : AUS = comme aujourd'hui (la Materialwirtschaft voit encore l'onglet), AN = l'onglet disparaît.
// ============================================================
//  PARCOURS 085 (11.11.2026) · profil Material / Lager · zone Anträge et Abwesenheit.
//  Joué dans l'app (build local, monde de banc PgRest, compte p-rolle-material) : menu sans « Anträge »
//  (DISPO_ALLOW.material), mais Kommunikation → rail « Anträge » → « Zu entscheiden · 3 · Alle · 5 »,
//  noms, dates et motifs (« Urlaub: Familienfeier », « Tausch: Familientermin »).
//  Règle du propriétaire (27.10.2026, roles.js ANSICHT_BRAUCHT) : « kein sichtbarer Menüpunkt ohne Recht ».
//  App.jsx passe `ansichten={allow}` à TeamChat → KommTeam : l'écran SAIT que le profil n'a pas « antr ».
//  Les témoins (Einsatzleitung, ansichten absent) restent verts : la correction ne doit pas les casser.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => d === "komm:antraege_ansicht" && !!globalThis.__antrSchalter }));
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import KommTeam from "../../../modules/dispoteam/komm/KommTeam.jsx";
import { DISPO_ALLOW } from "../../../lib/roles.js";

// monde inventé
const ANTRAEGE = [
  { id: "p85-1", typ: "urlaub", art: "Urlaub", name: "Erfunden Eins", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", von: "2026-11-20", bis: "2026-11-20", detail: "Urlaub: Familienfeier" },
  { id: "p85-2", typ: "tausch", name: "Erfunden Zwei", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", detail: "Tausch: Familientermin" },
  { id: "p85-3", typ: "vorschuss", name: "Erfunden Drei", status: "genehmigt", erstellt: "2026-11-10T08:00:00Z", detail: "Vorschuss" },
];
const ich = (drole) => ({ email: `p85-${drole}@bank.test`, kontoId: "k-p85-" + drole, name: "P85 " + drole, drole });
const rendern = (drole, ansichten) => renderToStaticMarkup(
  <QueryClientProvider client={queryClient}>
    <KommTeam ich={ich(drole)} dispoProfiles={{}} dispoMsgs={[]} praesenz={{}} antraege={ANTRAEGE} ansichten={ansichten} />
  </QueryClientProvider>);

describe("PARCOURS 085 — Kommunikation : pas d'onglet Anträge sans la vue « antr »", () => {
  it("la vue « antr » n'est pas dans le menu de la Materialwirtschaft (prémisse)", () => {
    expect(DISPO_ALLOW.material).not.toContain("antr");
    expect(DISPO_ALLOW.material).toContain("showroom");
  });
  beforeEach(() => { globalThis.__antrSchalter = false; });
  it("interrupteur AN : Materialwirtschaft — le rail de Kommunikation ne porte pas « Anträge »", () => {
    globalThis.__antrSchalter = true;
    const html = rendern("material", DISPO_ALLOW.material);
    expect(html.includes('data-anker="team.rail.antr"'), "onglet « Anträge » visible pour material").toBe(false);
    expect(html).not.toContain("Erfunden Eins");
  });
  it("interrupteur AUS (Standard) : rien ne change aujourd'hui — l'onglet reste", () => {
    expect(rendern("material", DISPO_ALLOW.material)).toContain('data-anker="team.rail.antr"');
  });
  it("interrupteur AN, témoins : l'Einsatzleitung et l'appel sans liste de vues gardent l'onglet", () => {
    globalThis.__antrSchalter = true;
    expect(rendern("einsatzleiter", DISPO_ALLOW.einsatzleiter)).toContain('data-anker="team.rail.antr"');
    expect(rendern("einsatzleiter", undefined)).toContain('data-anker="team.rail.antr"');
  });
  it("témoin : l'Einsatzleitung (vue « antr ») garde l'onglet", () => {
    expect(DISPO_ALLOW.einsatzleiter).toContain("antr");
    expect(rendern("einsatzleiter", DISPO_ALLOW.einsatzleiter)).toContain('data-anker="team.rail.antr"');
  });
  it("témoin : sans liste de vues (monde komm DEV), l'onglet reste", () => {
    expect(rendern("einsatzleiter", undefined)).toContain('data-anker="team.rail.antr"');
  });
});
