// ============================================================
//  PR-off-c-01 (profil hors ligne + PWA, axe collisions) — BANC ROUGE.
//
//  Joué en local (scripts/profils-1111/off-c-01-retour-compte.mjs, build de prod, Chromium) :
//  un Mitarbeiter saisit une Kraftstoff-Anfrage hors ligne ; un autre compte se connecte sur le
//  même téléphone (téléphone de chantier qui passe de main en main) ; le Mitarbeiter revient,
//  réseau présent. Sa saisie revient GARÉE (storage.js:1029, `konto_rueckkehr`) : elle ne part
//  plus jamais seule (ni après 40 s, ni après un rechargement), et l'écran du Mitarbeiter n'a
//  AUCUNE sortie en ligne : `OfflineLeiste` rend `null` dès que le réseau est là
//  (OfflineLeiste.jsx:295), et le tiroir « Prüfen & senden » (WarteschlangeFuss, App.jsx:5494)
//  n'existe que dans le menu du bureau. Mesure : 0 écriture reçue pour 1 saisie, 0 mot à l'écran.
//
//  Règle (Wilfrid, 16.10 / 22.10, citée dans OfflineLeiste.jsx:282-293) : « tout doit se faire
//  automatiquement, sans qu'on ne clique sur ok ». Le banc accepte les deux corrections :
//   (a) la saisie de A, revenue sous A, repart seule ; ou
//   (b) l'écran sans menu de bureau offre la sortie EN LIGNE (le bandeau ne rend plus `null`
//       quand une entrée attend une décision).
//  Lié, connu : H2-ter §13.8 point 8 (« Prüfen & senden » n'est atteignable que hors ligne) —
//  corrigé pour le bureau seulement (banc h2ter-8-pruefen-online). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const A = "u-off-c-ma", B = "u-off-c-autre";
const TUNNEL = () => new TypeError("Failed to fetch");

function welt() {
  const lager = new Map(); const schreibungen = []; let wirft = null; let konto = null;
  const teamSpeicher = {
    kontoId() { return konto; },
    async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v, erw) { if (wirft) throw wirft; schreibungen.push({ k, v, erw, von: konto }); lager.set(k, v); return { version: 2 }; },
    async sitzungBeenden() { konto = null; },
    subscribe() { return () => {}; },
  };
  return { lager, schreibungen, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; }, anmelden: (id) => { konto = id; } };
}
function platte() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => m.delete(k), _m: m }; }
/** Une PAGE NEUVE (connexion = rechargement) : module neuf, même disque, même serveur. */
async function seite(w, ls) {
  vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
  vi.resetModules();
  const S = await import("../../lib/storage.js");
  S.setDemo(false); window.storage = w.teamSpeicher;
  return S;
}

describe("PR-off-c-01 — la saisie hors ligne de A, après le passage de B sur le téléphone, a une sortie", () => {
  let w, ls;
  beforeEach(() => { w = welt(); ls = platte(); vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("A saisit dans le tunnel, B se connecte puis repart, A revient en ligne : la saisie part OU l'écran du Mitarbeiter offre la sortie en ligne", async () => {
    // 1. A, hors ligne, dépose sa demande (la clé du Kraftstoff, comme à l'écran).
    w.anmelden(A);
    let S = await seite(w, ls);
    w.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { anfragen: [{ id: "r-1", maId: "ma-a", besonderheitGrund: "saisie hors ligne de A", status: "eingereicht" }] });
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toEqual(["state:fuelreq"]);

    // 2. B prend le téléphone (réseau revenu) : rien ne part sous B — c'est la règle R24, elle tient.
    w.heile(); w.anmelden(B);
    S = await seite(w, ls);
    await S.ausstandBeimStart();
    expect(w.schreibungen.filter((s) => s.k === "state:fuelreq"), "rien sous le compte de B").toHaveLength(0);

    // 3. A revient, en ligne, page neuve : ce que fait le démarrage de l'app.
    w.anmelden(A);
    S = await seite(w, ls);
    await S.ausstandBeimStart();
    await S.ausstandSenden();

    const parti = w.schreibungen.some((s) => s.k === "state:fuelreq" && s.von === A);
    // (b) la sortie EN LIGNE sur l'écran sans menu de bureau : le bandeau ne doit plus se taire quand une entrée attend.
    const leiste = readFileSync(fileURLToPath(new URL("../../components/OfflineLeiste.jsx", import.meta.url)), "utf8");
    const sortieEnLigne = !/\n\s*if \(online\) return null;/.test(leiste);
    const attend = S.ausstehendeSchreibungen().filter((x) => x.key === "state:fuelreq");

    expect(attend.length + (parti ? 1 : 0), "la saisie n'est pas perdue").toBeGreaterThan(0);
    expect(parti || sortieEnLigne,
      "mesuré : 0 écriture reçue pour 1 saisie, entrée garée « konto_rueckkehr », et OfflineLeiste rend null en ligne — le Mitarbeiter n'a ni envoi ni bouton").toBe(true);
  });
});
