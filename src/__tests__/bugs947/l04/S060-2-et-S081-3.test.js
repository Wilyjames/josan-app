// ============================================================
//  BUGS-947 · L04 · S060-2 et S081-3 — DEUX CAUSES QUI SE DISAIENT L UNE POUR
//  L AUTRE.
//
//  S060-2 (`src/lib/echtzeitAbgleich.js`) — `updated_at` est pose par le
//  NAVIGATEUR qui ecrit (supabase.js : aucun declencheur en base), et le
//  curseur du releve ne recule jamais. Un poste dont l horloge avance de dix
//  minutes posait un curseur DANS LE FUTUR, et tous les releves suivants
//  demandaient au serveur « depuis ce futur » : les ecritures des autres
//  postes, elles a l heure, tombaient dans le trou jusqu au releve complet des
//  deux minutes.
//
//  S081-3 (`src/lib/sessionMeldungen.js`) — le `st === 0` passait avant tout,
//  et `status` manque sur beaucoup d erreurs de `@supabase/auth-js` : une
//  limite de frequence, un compte non active ou un service coupe s annoncaient
//  « Bitte Internet prüfen ». La personne allait regarder son wifi pendant que
//  la vraie cause attendait une autre conduite.
// ============================================================
import { describe, it, expect } from "vitest";
import { aenderungsAbgleich, ABGLEICH_MARGE_MS } from "../../../lib/echtzeitAbgleich.js";
import { anmeldeFehlerText } from "../../../lib/sessionMeldungen.js";

const JETZT = Date.parse("2026-10-16T12:00:00.000Z");

describe("BUGS-947 L04 · S060-2 · une horloge en avance ne fait plus sauter d ecriture", () => {
  it("① un `updated_at` dix minutes dans le futur ne porte pas le curseur dans le futur", () => {
    const a = aenderungsAbgleich({ jetztMs: () => JETZT });
    a.aufnehmen([{ key: "state:wa", version: 1, updated_at: new Date(JETZT + 10 * 60000).toISOString() }]);
    const seit = Date.parse(a.seit(JETZT));
    expect(seit, "le curseur ne depasse pas MAINTENANT").toBeLessThanOrEqual(JETZT - ABGLEICH_MARGE_MS + 1);
  });

  it("② l ecriture d un AUTRE poste, a l heure, est bien relevee ensuite", () => {
    const a = aenderungsAbgleich({ jetztMs: () => JETZT });
    a.aufnehmen([{ key: "state:wa", version: 1, updated_at: new Date(JETZT + 10 * 60000).toISOString() }]);
    // Le poste voisin ecrit a l'heure, une minute avant maintenant.
    const seit = Date.parse(a.seit(JETZT));
    const voisin = JETZT - 60000;
    expect(voisin, "l ecriture du voisin tombe DANS la fenetre demandee").toBeGreaterThan(seit);
    const geaendert = a.aufnehmen([{ key: "state:material", version: 4, updated_at: new Date(voisin).toISOString() }]);
    expect(geaendert, "et elle est rendue comme changement").toContain("state:material");
  });

  it("③ un horodatage illisible ne bouge pas le curseur et ne jette pas", () => {
    const a = aenderungsAbgleich({ jetztMs: () => JETZT });
    expect(() => a.aufnehmen([{ key: "state:wa", updated_at: "jamais" }])).not.toThrow();
    expect(Date.parse(a.seit(JETZT))).toBe(JETZT - ABGLEICH_MARGE_MS);
  });
});

describe("BUGS-947 L04 · S081-3 · chaque cause garde sa phrase", () => {
  it("④ une limite de frequence SANS statut ne s annonce plus « pas de connexion »", () => {
    const t = anmeldeFehlerText({ message: "For security purposes, you can only request this after 51 seconds" });
    expect(t).toMatch(/Zu viele Versuche/);
    expect(t).not.toMatch(/Internet/);
  });

  it("⑤ un compte non active SANS statut dit d ouvrir le lien d invitation", () => {
    const t = anmeldeFehlerText({ message: "Email not confirmed" });
    expect(t).toMatch(/Einladungslink/);
    expect(t).not.toMatch(/Internet/);
  });

  it("⑥ un service coupe SANS statut ne devient pas un mot de passe faux ni un wifi", () => {
    const t = anmeldeFehlerText({ message: "Service for this project is restricted: exceed_egress_quota" });
    expect(t).toMatch(/vorübergehend gesperrt/);
    expect(t).not.toMatch(/Internet/);
  });

  it("⑦ et un vrai reseau coupe se dit toujours reseau coupe", () => {
    expect(anmeldeFehlerText({ message: "Failed to fetch" })).toMatch(/Verbindung fehlt/);
    expect(anmeldeFehlerText({ status: 0, message: "" })).toMatch(/Verbindung fehlt/);
  });
});
