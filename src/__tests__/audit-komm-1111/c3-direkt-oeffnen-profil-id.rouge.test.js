// AUDIT-1111 komm C3 (MAJEURE latente : mode « tables » du chat) — le fil privé d'un Schicht
// s'ouvre par la RPC direkt_konversation_oeffnen(p_partner_profil uuid) qui cherche
// profiles.id = p_partner_profil (migration 20260718500000:306-325). Mais MaChatSchichten.jsx
// (~198) et maTeamB1/TeamMaB1.jsx (~129) passent partnerProfilId: partner.id, et partner =
// partnerAus(...) rend l'id de la fiche Stammdaten (« M05 ») ou un slug du nom : 22P02 ou
// « Partner ist kein Mitarbeiter », le fil ne s'ouvre jamais. (Le banc maTeamB1
// team-privat-schreiben.test.jsx fige cet argument.) Cas inventés. ROUGE sur 32i @c15b37dde7.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { partnerAus } from "../../modules/chat/logic.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

describe("AUDIT komm C3 — la RPC du fil privé reçoit un profiles.id", () => {
  it("témoin : la RPC attend un uuid de profiles", () => {
    const sql = lies("../../../supabase/migrations/20260718500000_p6_chat_schicht.sql");
    expect(sql).toMatch(/direkt_konversation_oeffnen\(p_partner_profil uuid\)/);
    expect(sql).toMatch(/from public\.profiles p where p\.id = p_partner_profil/);
  });
  it("l'écran passe partner.id ; partner.id doit être un uuid de profil", () => {
    expect(lies("../../modules/chat/components/MaChatSchichten.jsx")).toMatch(/partnerProfilId: partner\.id/);
    const partner = partnerAus({ stammdaten: { mitarbeiter: [{ id: "M05", name: "Max Erfunden" }] } }, "Max Erfunden");
    expect(partner.id).toMatch(UUID);
  });
});
