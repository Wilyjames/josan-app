// ============================================================
//  C6 · HARNAIS LOCAL #209 / #210 / #211 — M2.s-noms37, 13.11.2026, ordre M1 (09:21Z, 09:29Z).
//  À poser (sans commit) dans un worktree : src/__tests__/allumage-c6/c6-harnais.test.js, puis :
//  C6_EINGABE=<sortie de c6-export.mjs> C6_SORTIE=<comptes.json> env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY \
//    bash lanceur-sur.sh node node_modules/vitest/vitest.mjs run src/__tests__/allumage-c6/c6-harnais.test.js
//  Hors ligne (sous le piège), aucune écriture. Il passe les VRAIES fonctions de paie (berechneLohnMonat,
//  statusMapAlle, la porte de Bestätigung) une fois AUS puis une fois EIN, clé par clé, sur chaque mois qui a
//  des Einsätze, et n'IMPRIME QUE DES COMPTES : lignes de paie (MA × mois) qui montent, qui baissent, inchangées.
//  Aucun nom, aucun montant. Sans C6_EINGABE : le banc se tait (skip), il ne lit rien.
//  C6_TEST_OHNE_BIS / C6_TEST_TOR_AB : pour la validation locale sur un jeu inventé SEULEMENT ; le passage prod les laisse vides.
//  Limites (dites dans le RENDU) : sans kategorienJeMa (Urlaub/Krank/Schulung), sans AZK ni Ausgleich ; Ist lu
//  dans la copie app_state ; même Konfig (state:lohnkonfig) pour AUS et EIN ; bisTag = aujourd'hui.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
const KARTE = vi.hoisted(() => ({ werte: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.werte[k] === "an" }));
import { normSd } from "../../lib/lohn.js";
import { setBestaetigungsTor, unpackWeek } from "../../lib/woche.js";
import { schluesselKarteNormalisieren } from "../../lib/format.js";
import { berechneLohnMonat, statusMapAlle } from "../../modules/lohn/logic.js";
import { lohnEinsaetzeAus, lohnMonatKonfig } from "../../modules/lohn/lohnMonatQuelle.js";
import { bestaetigtEinRichterSetzen } from "../../modules/lohn/bestaetigtRichter.js";
import { minijobBaustelleMindestSetzen } from "../../modules/lohn/minijobMindest.js";

const PFAD = process.env.C6_EINGABE;
afterEach(() => { KARTE.werte = {}; setBestaetigungsTor(null); bestaetigtEinRichterSetzen(null); minijobBaustelleMindestSetzen(null); });

describe.skipIf(!PFAD)("C6 · harnais sur la copie de prod (comptes seulement)", () => {
  it("#209 / #210 / #211 : lignes de paie qui montent, baissent, restent", () => {
    const E = JSON.parse(readFileSync(PFAD, "utf8"));
    const A = E.app_state || {};
    const tags = Array.isArray(A["plan:index"]) ? A["plan:index"] : [];
    const weeks = tags.map((t) => A["plan:week:" + t]).filter(Boolean).map((w) => { try { return unpackWeek(w); } catch { return null; } }).filter(Boolean);
    const sd = normSd({ ...(A["app:stammdaten"] || {}), ...(A["state:lohnsaetze"] || {}) });
    const data = { weeks, stammdaten: sd };
    const conf = Object.keys(E.conf_tab || {}).length ? E.conf_tab : (A["state:conf"] || {});
    const conf2 = Object.keys(E.conf2_tab || {}).length ? E.conf2_tab : (A["state:conf2"] || {});
    const konfig = process.env.C6_TEST_OHNE_BIS ? lohnMonatKonfig(A["state:lohnkonfig"] || {}, null) : lohnMonatKonfig(A["state:lohnkonfig"] || {});   // C6_TEST_* : validation locale SEULEMENT (jeu inventé), jamais pour le passage prod
    const ist = A["state:ist"] || {};
    // Comme l'app : la porte de Bestätigung est posée AVANT de bâtir les Einsätze (woche.js lit TOR en dépliant la
    // semaine : zusagePflicht) ; on rebâtit donc Einsätze et statusMap à CHAQUE calcul, après le réglage AUS/EIN.
    const tor = () => setBestaetigungsTor({ conf: schluesselKarteNormalisieren(conf), conf2: schluesselKarteNormalisieren(conf2), ...(process.env.C6_TEST_TOR_AB ? { ab: process.env.C6_TEST_TOR_AB } : {}) });   // comme l'app (repository.js:160)
    tor(); const einsaetze0 = lohnEinsaetzeAus(data);
    const monate = [...new Set(einsaetze0.map((e) => { const d = e.date; return d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` : null; }).filter(Boolean))].sort();
    const jeZeile = (monat) => {
      tor(); const einsaetze = lohnEinsaetzeAus(data);
      const statusMap = konfig.nurBestaetigt ? statusMapAlle(data, conf, conf2) : null;
      const r = berechneLohnMonat({ einsaetze, sd, konfig, ist, monat, statusMap });
      const m = new Map(); for (const z of (r.rows || [])) m.set(String(z.name || z.maId || ""), Math.round((+z.brutto || 0) * 100)); return m;
    };
    const vergleich = (setze) => {
      const z = { lignes_montent: 0, lignes_baissent: 0, lignes_inchangees: 0, ma_qui_gagnent: new Set(), ma_qui_perdent: new Set(), mois_touches: new Set() };
      for (const monat of monate) {
        setze(false); const aus = jeZeile(monat); setze(true); const ein = jeZeile(monat); setze(null);
        for (const k of new Set([...aus.keys(), ...ein.keys()])) {
          const a = aus.get(k) || 0, b = ein.get(k) || 0;
          if (b > a) { z.lignes_montent++; z.ma_qui_gagnent.add(k); z.mois_touches.add(monat); }
          else if (b < a) { z.lignes_baissent++; z.ma_qui_perdent.add(k); z.mois_touches.add(monat); }
          else z.lignes_inchangees++;
        }
      }
      return { lignes_montent: z.lignes_montent, lignes_baissent: z.lignes_baissent, lignes_inchangees: z.lignes_inchangees,
        ma_qui_gagnent: z.ma_qui_gagnent.size, ma_qui_perdent: z.ma_qui_perdent.size, mois_touches: z.mois_touches.size };
    };
    const res = {
      base: { semaines: weeks.length, einsaetze: einsaetze0.length, mois: monate.length, nurBestaetigt: !!konfig.nurBestaetigt },
      "#209 lohn:bestaetigt_ein_richter": vergleich((an) => bestaetigtEinRichterSetzen(an)),
      "#210 lohn:feiertag_stundengenau": vergleich((an) => { if (an == null || an === false) delete KARTE.werte["lohn:feiertag_stundengenau"]; else KARTE.werte["lohn:feiertag_stundengenau"] = "an"; }),
      "#211 lohn:minijob_baustelle_mindest": vergleich((an) => minijobBaustelleMindestSetzen(an)),
    };
    console.log("C6-HARNAIS " + JSON.stringify(res));
    if (process.env.C6_SORTIE) writeFileSync(process.env.C6_SORTIE, JSON.stringify(res, null, 1) + "\n");   // comptes seulement
    expect(res.base.semaines).toBeGreaterThan(0);
  });
});
