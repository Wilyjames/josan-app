// ROUGE VOULU : la Materialwirtschaft (aucune vue « antr », aucun droit `antraege`) voit dans Kommunikation
// un onglet « Anträge » qui liste les demandes de tout le personnel (Urlaub, Tausch, Vorschuss, motifs) —
// à verdir par la correction dans src/modules/dispoteam/komm/KommTeam.jsx (l. 1162, 1098, 934).
// ============================================================
//  PARCOURS 085 (11.11.2026) · profil Material / Lager · zone Anträge et Abwesenheit.
//  Joué dans l'app (build local, monde de banc PgRest, compte p-rolle-material) : menu sans « Anträge »
//  (DISPO_ALLOW.material), mais Kommunikation → rail « Anträge » → « Zu entscheiden · 3 · Alle · 5 »,
//  noms, dates et motifs (« Urlaub: Familienfeier », « Tausch: Familientermin »).
//  Règle du propriétaire (27.10.2026, roles.js ANSICHT_BRAUCHT) : « kein sichtbarer Menüpunkt ohne Recht ».
//  App.jsx passe `ansichten={allow}` à TeamChat → KommTeam : l'écran SAIT que le profil n'a pas « antr ».
//  Les témoins (Einsatzleitung, ansichten absent) restent verts : la correction ne doit pas les casser.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import KommTeam from "../../modules/dispoteam/komm/KommTeam.jsx";
import { DISPO_ALLOW } from "../../lib/roles.js";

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
  it("ROUGE : Materialwirtschaft — le rail de Kommunikation ne porte pas « Anträge »", () => {
    const html = rendern("material", DISPO_ALLOW.material);
    expect(html.includes('data-anker="team.rail.antr"'), "onglet « Anträge » visible pour material").toBe(false);
  });
  it("témoin : l'Einsatzleitung (vue « antr ») garde l'onglet", () => {
    expect(DISPO_ALLOW.einsatzleiter).toContain("antr");
    expect(rendern("einsatzleiter", DISPO_ALLOW.einsatzleiter)).toContain('data-anker="team.rail.antr"');
  });
  it("témoin : sans liste de vues (monde komm DEV), l'onglet reste", () => {
    expect(rendern("einsatzleiter", undefined)).toContain('data-anker="team.rail.antr"');
  });
});
