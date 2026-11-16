// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : « ✓ PSA-Artikel gespeichert » alors que rien n'est écrit — à verdir par la correction dans src/lib/kvEigen.js (eigenSchreiben, l. 168)
// ============================================================
//  PARCOURS 044 (Verwaltung · PSA & Kleidung) · 11.11.2026
//
//  CE QUI A ÉTÉ JOUÉ (monde de banc local, build réel, compte verwaltung) :
//  première ouverture de « Personal › PSA & Kleidung » quand la clé
//  `state:verwaltung` n'existe pas encore → le client la lit « en part »
//  (app_state_eigen_viele_lesen) et la marque `eigenGelesen`. Toutes les
//  écritures suivantes partent par `app_state_eigen_schreiben`, qui pour un
//  compte Dispo ne fond que les `teile` du Mitarbeiter (maDokumente,
//  dokumentTypen, urlaubKonto, schulungen, urlaubVorlage) : `psaArtikel`
//  n'en est pas. Le serveur répond 200 `{ version: 1, unveraendert: true }`,
//  n'écrit RIEN — et le client rend `{ version: 1 }` : l'écran affiche
//  « ✓ PSA-Artikel gespeichert », la liste reste vide, le Verlauf porte
//  « psa_artikel_angelegt » pour un article qui n'existe pas. Saisie perdue.
//
//  LE COMPORTEMENT ATTENDU : quand le serveur dit « unveraendert » alors que
//  la valeur envoyée N'EST PAS la part lue, l'écriture n'a pas eu lieu —
//  `eigenSchreiben` doit le dire (erreur), jamais rendre un succès.
//  (« unveraendert » sur une valeur identique à la part lue reste un succès.)
// ============================================================
import { describe, it, expect } from "vitest";
import { eigenSchreiben, eigenGedaechtnis } from "../../lib/kvEigen.js";

const KEY = "state:verwaltung";
const KONTO = "konto-verwaltung";
const GELESEN = JSON.stringify({ psaArtikel: [], schulungen: [], maDokumente: [] });
const NEU = JSON.stringify({ psaArtikel: [{ id: "p1", name: "Handschuhe", bestand: 40, mindest: 10 }], schulungen: [], maDokumente: [] });

function serverDerNichtsSchreibt() {
  const rufe = [];
  return { rufe, rpc: async (fn, args) => { rufe.push({ fn, args }); return { data: { version: 1, unveraendert: true }, error: null, status: 200 }; } };
}

describe("P044 · eigenSchreiben — « unveraendert » auf eine ÄNDERUNG ist kein Erfolg", () => {
  it("eine neue Fiche, die der Server nicht übernimmt, endet als Fehler (nicht als « gespeichert »)", async () => {
    const merk = eigenGedaechtnis();
    merk.merken(KONTO, KEY, { value: GELESEN, version: 1 });
    const client = serverDerNichtsSchreibt();
    await expect(eigenSchreiben(client, KEY, NEU, { v: 1 }, { merk, konto: KONTO })).rejects.toThrow();
    expect(client.rufe.map((r) => r.fn)).toContain("app_state_eigen_schreiben");
  });

  it("danach glaubt das Gedächtnis NICHT, der Server trage die gesendete Fiche", async () => {
    const merk = eigenGedaechtnis();
    merk.merken(KONTO, KEY, { value: GELESEN, version: 1 });
    await eigenSchreiben(serverDerNichtsSchreibt(), KEY, NEU, { v: 1 }, { merk, konto: KONTO }).catch(() => {});
    expect(merk.basis(KONTO, KEY, 1)).not.toBe(NEU);
  });

  it("GEGENPROBE (grün) — « unveraendert » auf die unveränderte Part bleibt ein Erfolg", async () => {
    const merk = eigenGedaechtnis();
    merk.merken(KONTO, KEY, { value: GELESEN, version: 1 });
    await expect(eigenSchreiben(serverDerNichtsSchreibt(), KEY, GELESEN, { v: 1 }, { merk, konto: KONTO })).resolves.toEqual({ version: 1 });
  });
});
