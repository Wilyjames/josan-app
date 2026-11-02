// ============================================================
//  VT10F · G8 · §5 DU CONTRAT — CAS (COMPARE-AND-SWAP).
//
//  Récit exact du contrat : « A écrit N+1, B écrit avec N → conflit
//  reproductible, jamais de silent overwrite. »
//
//  Porte testée : `src/lib/storage.js` — `versionen` (la version LUE que
//  chaque écriture porte), `istKollision`, `sSeriell`/`mitWiederholung`
//  (la reprise qui rejoue sur l'état frais). Pattern repris tel quel de
//  `src/__tests__/interaktion.kollision-cas.test.js` (§1 du contrat :
//  copier, pas réinventer), rejoué avec DEUX acteurs réels du monde VT10F
//  sur une clef de module (`state:fuelreq`, la Kraftstoff-Anfrage — §5
//  nomme cet exemple) au lieu d'une clef anonyme `state:test`.
//
//  À BLANC, HORS `weltBauen()` — même raison que les deux bancs voisins :
//  le CAS ne s'arme qu'en mode équipe, or `weltBauen()` fige `setDemo(true)`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { DATENSATZ } from "../welt/welt.js";

const KRAFTSTOFF_MANAGER = (DATENSATZ.profile.find((p) => p.id === "kraftstoff") || { name: "Kraftstoff-Manager" }).name;
const T02 = (DATENSATZ.mitarbeiter.find((m) => m.testRolle === "T02") || { name: "T02" }).name;

let tabelle;
let echtesStorage;

/** Faux serveur — même contrat que `src/supabase.js` : une version par
 *  ligne, `set` conditionnel qui REFUSE si la version lue a bougé. */
function serveur() {
  return {
    async get(key) {
      const r = tabelle.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value, erwartung) {
      const r = tabelle.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
      }
      const v = (r ? r.version : 0) + 1;
      tabelle.set(key, { value, version: v });
      return { version: v };
    },
  };
}

/** UN ONGLET = UNE INSTANCE DU MODULE — chaque « navigateur » a son propre
 *  cache de versions et sa propre file ; partager une instance simulerait
 *  un seul onglet et masquerait le défaut (doctrine du banc source). */
async function nouvelOnglet() {
  const m = await import("../../../lib/storage.js?vt10f-g8-cas=" + Math.random());
  m.setDemo(false);
  return m;
}

beforeEach(() => {
  tabelle = new Map();
  echtesStorage = globalThis.window;
});
afterEach(() => { globalThis.window = echtesStorage; });

describe("§5 · CAS — le Kraftstoff-Manager (A) et T02 (B) sur la MÊME Anfrage", () => {
  it("① A écrit la version N+1 (freigabe), B écrit encore avec N (montant du Vorschlag) → B est REFUSÉ", async () => {
    globalThis.window = { storage: serveur() };
    const [A, B] = await Promise.all([nouvelOnglet(), nouvelOnglet()]);
    tabelle.set("state:fuelreq", {
      value: JSON.stringify({ anfrage: { status: "eingereicht", betragVorschlag: 45 } }), version: 0,
    });

    // Les DEUX lisent la même version N=0.
    const lu = await A.sGet("state:fuelreq", null);
    await B.sGet("state:fuelreq", null);

    // A (le Kraftstoff-Manager) écrit le premier : N passe à 1.
    await A.sSet("state:fuelreq", { anfrage: { ...lu.anfrage, status: "angenommen", betragFreigegeben: 40 } });
    expect(tabelle.get("state:fuelreq").version, "A a fait avancer la version").toBe(1);

    // B (T02) écrit encore avec sa lecture PÉRIMÉE (version 0) — le serveur
    // DOIT refuser : rejouer cette écriture écraserait la décision de A.
    await expect(
      B.sSet("state:fuelreq", { anfrage: { status: "eingereicht", betragVorschlag: 46 } }),
      "conflit reproductible : la version lue par B n'est plus la version serveur",
    ).rejects.toMatchObject({ kollision: true });

    // JAMAIS DE SILENT OVERWRITE : ce que A a écrit est encore là, intact.
    const surServeur = JSON.parse(tabelle.get("state:fuelreq").value);
    expect(surServeur.anfrage.status, "la décision de A n'a pas été écrasée").toBe("angenommen");
    expect(surServeur.anfrage.betragFreigegeben).toBe(40);
  });

  it("② le conflit est REPRODUCTIBLE — le même scénario, rejoué, refuse EXACTEMENT pareil", async () => {
    for (let essai = 0; essai < 3; essai++) {
      globalThis.window = { storage: serveur() };
      tabelle = new Map();
      const [A, B] = await Promise.all([nouvelOnglet(), nouvelOnglet()]);
      tabelle.set("state:fuelreq", { value: JSON.stringify({ n: 0 }), version: 0 });
      await A.sGet("state:fuelreq", null);
      await B.sGet("state:fuelreq", null);
      await A.sSet("state:fuelreq", { n: 1, par: KRAFTSTOFF_MANAGER });
      await expect(B.sSet("state:fuelreq", { n: 2, par: T02 }), `essai ${essai}`)
        .rejects.toMatchObject({ kollision: true });
    }
  });

  it("③ B refusé n'entre PAS dans la file hors ligne — une collision n'est pas une panne réseau", async () => {
    globalThis.window = { storage: serveur() };
    const [A, B] = await Promise.all([nouvelOnglet(), nouvelOnglet()]);
    tabelle.set("state:fuelreq", { value: JSON.stringify({ n: 0 }), version: 0 });
    await A.sGet("state:fuelreq", null);
    await B.sGet("state:fuelreq", null);
    await A.sSet("state:fuelreq", { n: 1 });
    await expect(B.sSet("state:fuelreq", { n: 2 })).rejects.toMatchObject({ kollision: true });

    // Remettre l'état périmé en file la ferait repartir plus tard TELLE
    // QUELLE et écraserait A en différé — le bug en retard. `sSet` ne le
    // fait pas pour une collision : voir `storage.js`, en-tête de la garde.
    expect(B.ausstehendeSchreibungen(), "aucune saisie mise en attente pour une collision").toHaveLength(0);
  });

  it("④ AVEC la reprise (`sSeriell`) — la mutation de B est REJOUÉE sur l'état frais, aucune écriture perdue", async () => {
    // Ce que le conflit brut refuse EN L'ÉTAT, la file `sSeriell` (que les
    // repositories utilisent réellement) le RATTRAPE en relisant puis en
    // réécrivant — la doctrine documentée en tête de `storage.js`
    // (« il faut refaire la LECTURE aussi »). Les deux gestes survivent :
    // toujours pas de silent overwrite, cette fois sans qu'un humain
    // doive rejouer son clic.
    globalThis.window = { storage: serveur() };
    const [A, B] = await Promise.all([nouvelOnglet(), nouvelOnglet()]);
    tabelle.set("state:fuelreq", { value: JSON.stringify({ liste: [] }), version: 0 });

    const ajouter = (m, qui) => async () => {
      const vorher = await m.sGet("state:fuelreq", { liste: [] });
      await new Promise((r) => setTimeout(r, 5));
      await m.sSet("state:fuelreq", { liste: [...vorher.liste, qui] });
    };

    await Promise.all([
      A.sSeriell("state:fuelreq", ajouter(A, KRAFTSTOFF_MANAGER)),
      B.sSeriell("state:fuelreq", ajouter(B, T02)),
    ]);

    const fin = JSON.parse(tabelle.get("state:fuelreq").value);
    expect(fin.liste.sort()).toEqual([KRAFTSTOFF_MANAGER, T02].sort());
  });
});
