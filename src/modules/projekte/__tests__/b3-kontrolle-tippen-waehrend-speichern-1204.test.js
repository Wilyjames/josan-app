// ============================================================
//  04.12.2026 · M10-B3 — CONTRÔLE : CE QU'ON TAPE PENDANT L'ENREGISTREMENT ÉTAIT PERDU, BROUILLON COMPRIS.
//  KontrolleErfassung ne bloque les champs que par !kannAendern : on peut taper pendant l'attente de onSpeichern (porte +
//  boucle NK). À la réponse, nachGespeichert effaçait le brouillon et marquait « enregistré » ; la relecture du Bogen
//  (nachNeuemStand) reprenait alors la version envoyée : « Wort zwei » redevenait « Wort », sans un mot.
//  La séquence est celle de l'écran (speichern → setZ(nachGespeichert) → useEffect(nachNeuemStand)).
//  ROUGE sur ecb654f141, VERT après. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const m = new Map();
globalThis.sessionStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
const { entwurfStart, nachGespeichert, nachNeuemStand, entwurfSichern, istGeaendert } = await import("../kontrolleEntwurf.js");
const { erfassungAnwenden, ERFASSUNG } = await import("../../../lib/kontrolleErfassung.js");
const { entwurfLesen, entwurfLoeschen } = await import("../../../lib/entwurfWache.js");

const K = "kontrolle:d-b3"; const DOK = { id: "d-b3", felder: {}, tabellen: {}, unterschriften: [] };
const mit = (z, t) => ({ ...z, e: { ...z.e, modus: ERFASSUNG.APP, bemerkungen: { ...z.e.bemerkungen, bemerkung_7b: t } } });
beforeEach(() => { m.clear(); entwurfLoeschen(K); });

describe("B3 · Kontrolle : la saisie tapée pendant l'enregistrement reste", () => {
  it("« Wort » part, « Wort zwei » tapé pendant l'attente → après réponse ET relecture : « Wort zwei », brouillon gardé (avant : « Wort »)", () => {
    let z = mit(entwurfStart(DOK, K), "Wort");
    const gesendet = z.e;
    z = mit(z, "Wort zwei"); entwurfSichern(DOK, z, K);
    z = nachGespeichert(z, gesendet, K);
    expect(entwurfLesen(K), "le brouillon de la saisie tardive n'est pas effacé").toBeTruthy();
    const DOK2 = erfassungAnwenden(DOK, gesendet);
    z = nachNeuemStand(DOK2, z, K);
    expect(z.e.bemerkungen.bemerkung_7b).toBe("Wort zwei");
    expect(z.ueberholt).toBeFalsy();
    expect(istGeaendert(DOK2, z), "encore à enregistrer").toBe(true);
  });
  it("rien tapé pendant l'attente : comme avant, la version enregistrée revient et le brouillon s'efface", () => {
    let z = mit(entwurfStart(DOK, K), "Wort");
    const gesendet = z.e; entwurfSichern(DOK, z, K);
    z = nachGespeichert(z, gesendet, K);
    expect(entwurfLesen(K) ?? null).toBe(null);
    const DOK2 = erfassungAnwenden(DOK, gesendet);
    z = nachNeuemStand(DOK2, z, K);
    expect(z.e.bemerkungen.bemerkung_7b).toBe("Wort");
    expect(istGeaendert(DOK2, z)).toBe(false);
  });
});
