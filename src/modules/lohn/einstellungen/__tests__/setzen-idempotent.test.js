// ============================================================
//  T43 · lohn:einstellungen — « setzen » deux fois avec la même valeur (M5, 16.11.2026).
//  Preuve demandée par M6 avant l'allumage : un double clic, ou un rejeu, n'ajoute PAS
//  une deuxième version. La règle FEHLER.GLEICH (regel.js) refuse la seconde écriture ;
//  le stockage garde UNE version de plus, pas deux. Données inventées, aucun nom, aucun montant réel.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const SPEICHER = new Map();
vi.mock("../../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sGet: async (k, d) => (SPEICHER.has(k) ? JSON.parse(JSON.stringify(SPEICHER.get(k))) : d),
    sSet: async (k, v) => { SPEICHER.set(k, JSON.parse(JSON.stringify(v))); return true; },
  };
});
vi.mock("../../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => ({ "lohn:einstellungen": "ein" }) }));
vi.mock("../../../abschluss/repository.js", () => ({ abschlussRepository: { list: async () => ({}) } }));
vi.mock("../../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {} }));

const { lohnEinstellungenRepository } = await import("../repository.js");
const { LOHN_EINSTELLUNGEN_KEY, eintragFuer } = await import("../katalog.js");
const { FEHLER } = await import("../regel.js");

const SCHLUESSEL = "fz.ganzeSchicht";   // type « schalter », sans confirmation
const ARG = () => ({ schluessel: SCHLUESSEL, wert: !eintragFuer(SCHLUESSEL).wert, gueltigAb: "2027-03", grund: "Banc T43", drole: "lohn" });

describe("lohn:einstellungen · setzen est idempotent pour la même valeur", () => {
  beforeEach(() => SPEICHER.clear());

  it("la première écriture ajoute une version", async () => {
    await lohnEinstellungenRepository.setzen(ARG());
    expect(SPEICHER.get(LOHN_EINSTELLUNGEN_KEY)).toHaveLength(1);
  });

  it("la même écriture une deuxième fois est refusée (GLEICH) et n'ajoute rien", async () => {
    await lohnEinstellungenRepository.setzen(ARG());
    const avant = JSON.stringify(SPEICHER.get(LOHN_EINSTELLUNGEN_KEY));
    await expect(lohnEinstellungenRepository.setzen(ARG())).rejects.toThrow(FEHLER.GLEICH);
    expect(SPEICHER.get(LOHN_EINSTELLUNGEN_KEY)).toHaveLength(1);
    expect(JSON.stringify(SPEICHER.get(LOHN_EINSTELLUNGEN_KEY))).toBe(avant);
  });

  it("deux appels lancés ensemble (double clic) : une seule version", async () => {
    const r = await Promise.allSettled([lohnEinstellungenRepository.setzen(ARG()), lohnEinstellungenRepository.setzen(ARG())]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(SPEICHER.get(LOHN_EINSTELLUNGEN_KEY)).toHaveLength(1);
  });

  it("le retour à l'ancienne valeur est une NOUVELLE version (append-only), pas un effacement", async () => {
    await lohnEinstellungenRepository.setzen(ARG());
    await lohnEinstellungenRepository.setzen({ ...ARG(), wert: eintragFuer(SCHLUESSEL).wert, gueltigAb: "2027-04" });
    expect(SPEICHER.get(LOHN_EINSTELLUNGEN_KEY)).toHaveLength(2);
  });
});
