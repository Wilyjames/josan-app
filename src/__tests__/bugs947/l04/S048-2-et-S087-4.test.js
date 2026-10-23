// ============================================================
//  BUGS-947 · L04 · S048-2 et S087-4 — DEUX REFUS, ET LA MESURE DE CHACUN.
//
//  S048-2 (`src/lib/diagnose.js` L135-143) — le constat suppose que le
//  controle ⑤ puisse tourner avec `gueltigeZiele` VIDE, ne tester alors que la
//  chaine vide, et afficher « alle Benachrichtigungen haben einen Empfaenger »
//  pour des adresses inconnues. LE CAS N EXISTE PAS : le collecteur de la
//  maison (`modules/diagnose/sammler.js`, `gueltigeZieleFuerDiagnose`) rend
//  `null` des qu une source manque — et le controle refuse alors de juger —
//  et, DEUX LISTES VIDES, il rend quand meme le tronc commun (« dispo »,
//  « ma:* » et un « dispo:<rolle> » par profil), donc jamais un ensemble vide.
//  La correction proposee (« ne tourner que si length > 0, sinon nicht
//  geprueft ») contredit en outre nommement la decision du banc n°448 ④,
//  « une liste vide des deux cotes reste une MESURE, pas une absence ».
//
//  S087-4 (`src/lib/verlauf.js` L312-367) — le constat dit que `sSeriell` ne
//  verrouille que dans un onglet et qu il n y a « aucun controle de version »,
//  si bien que deux appareils s ecrasent. LE CONTROLE DE VERSION EXISTE :
//  `sSet` envoie `versionen.get(key)` comme attente au serveur (CAS), et
//  `sSeriell` passe par `mitWiederholung`, qui REJOUE LA MUTATION ENTIERE —
//  lecture comprise — sur une collision, jusqu a dix fois, avec un decalage
//  croissant. Le banc ci-dessous le mesure avec deux « navigateurs » sur la
//  meme clef de journal.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { diagnose } from "../../../lib/diagnose.js";
import { gueltigeZieleFuerDiagnose } from "../../../modules/diagnose/sammler.js";

const befund = (r, id) => r.befunde.find((b) => b.pruefung === id);

describe("BUGS-947 L04 · S048-2 · REFUS — l ensemble vide n arrive pas, et le vide mesure", () => {
  it("① une source manquante rend `null`, et le controle refuse alors de juger", () => {
    expect(gueltigeZieleFuerDiagnose({ mitarbeiter: [{ id: "m1" }], konten: null }),
      "le collecteur ne rend jamais une liste a moitie vraie").toBe(null);
    const r = diagnose({ meldungen: [{ id: "n1", an: "konto:k-01" }], gueltigeZiele: null });
    expect(befund(r, "meldungen_ohne_empfaenger"), "rien n est affirme").toBeFalsy();
    expect(r.nichtGeprueft, "et le refus de juger se DIT").toContain("Meldungen");
  });

  it("② deux listes VIDES rendent quand meme le tronc commun : l ensemble n est jamais vide", () => {
    const ziele = gueltigeZieleFuerDiagnose({ mitarbeiter: [], konten: [] });
    expect(Array.isArray(ziele)).toBe(true);
    expect(ziele.length, "c est le cas que le constat suppose, et il ne se produit pas").toBeGreaterThan(0);
    expect(ziele).toContain("dispo");
    expect(ziele).toContain("ma:*");
  });

  it("③ et avec ce tronc commun, une adresse inconnue est bien NOMMEE — pas un vert", () => {
    const ziele = gueltigeZieleFuerDiagnose({ mitarbeiter: [], konten: [] });
    const r = diagnose({ gueltigeZiele: ziele,
      meldungen: [{ id: "n1", an: "dispo" }, { id: "n2", an: "konto:k-01" }] });
    const b = befund(r, "meldungen_ohne_empfaenger");
    expect(b.schwere).toBe("warnung");
    expect(b.betroffen, "l adresse que personne ne porte").toEqual(["n2"]);
  });

  it("④ la correction proposee contredirait le banc n°448 ④ : un vide MESURE n est pas une absence", () => {
    // Si le controle se taisait sur une liste vide, ce cas-ci deviendrait
    // « nicht geprueft » alors que la maison a bel et bien lu ses deux sources.
    const ziele = gueltigeZieleFuerDiagnose({ mitarbeiter: [], konten: [] });
    const r = diagnose({ gueltigeZiele: ziele, meldungen: [{ id: "n1", an: "" }] });
    expect(r.nichtGeprueft).not.toContain("Meldungen");
    expect(befund(r, "meldungen_ohne_empfaenger").betroffen).toEqual(["n1"]);
  });
});

// ------------------------------------------------------------
//  S087-4 — le monde a deux navigateurs, sur la meme clef de journal.
// ------------------------------------------------------------
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const gesehen = [];
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => { lager.set(k, String(v)); },
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartung) {
        gesehen.push({ key, erwartung });
        const r = tisch.get(key);
        // La regle de `supabase.js` l.113, mot pour mot : une attente de
        // version est un CAS, et une version perimee se fait refuser.
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) {
            const k = new Error("Kollision: " + key); k.kollision = true; throw k;
          }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return { tisch, gesehen,
    andererSchreibt: (key, wert) => {
      const r = tisch.get(key);
      tisch.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1 });
    },
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("BUGS-947 L04 · S087-4 · REFUS — le controle de version existe deja", () => {
  it("⑤ une ecriture de journal porte bien une ATTENTE DE VERSION au serveur", async () => {
    const w = welt();
    const U = await import("../../../lib/storage.js");
    const V = await import("../../../lib/verlauf.js");
    U.setDemo(false);
    w.andererSchreibt(V.EVENTLOG_KEY, []);     // la clef existe deja, donc elle a une version
    await U.sGet(V.EVENTLOG_KEY, []);          // une lecture : la version est connue
    await V.logEreignis({ aktion: "l04_s087_4_eins", akteur: "Anna Weber" });
    const envois = w.gesehen.filter((g) => g.key === V.EVENTLOG_KEY);
    expect(envois.length, "l ecriture est bien partie").toBeGreaterThan(0);
    expect(envois.some((g) => g.erwartung && g.erwartung.da),
      "elle oppose la version qu elle a lue — c est le CAS que le constat dit absent").toBe(true);
  });

  it("⑥ l entree d un AUTRE appareil n est pas ecrasee : la mutation se REJOUE", async () => {
    const w = welt();
    const U = await import("../../../lib/storage.js");
    const V = await import("../../../lib/verlauf.js");
    U.setDemo(false);
    await U.sSet(V.EVENTLOG_KEY, []);
    await U.sGet(V.EVENTLOG_KEY, []);

    // L autre navigateur ecrit SON entree juste avant notre envoi : notre
    // version devient perimee, le serveur refuse, `mitWiederholung` relit et
    // rejoue — et les deux entrees survivent.
    // Le ts est DÉRIVÉ, jamais écrit en dur : une date d'hier serait rangée
    // par la rotation du jour (n°484) dans la tranche de SON jour — l'entrée
    // survivrait, mais hors de la fenêtre vive que ce banc lit, et le banc
    // accuserait un écrasement qui n'a pas eu lieu (rouge du 17.10 au matin).
    const fremd = { id: "fremd", ts: new Date().toISOString(), aktion: "vom_anderen_gerat" };
    let einmal = false;
    const echterSet = globalThis.window.storage.set;
    globalThis.window.storage.set = async (key, value, erwartung) => {
      if (key === V.EVENTLOG_KEY && !einmal) { einmal = true; w.andererSchreibt(key, [fremd]); }
      return echterSet(key, value, erwartung);
    };

    await V.logEreignis({ aktion: "l04_s087_4_zwei", akteur: "Anna Weber" });

    const log = w.lies(V.EVENTLOG_KEY) || [];
    expect(einmal, "la collision a bien ete provoquee").toBe(true);
    expect(log.map((e) => e.aktion), "l entree de l autre appareil est toujours la")
      .toContain("vom_anderen_gerat");
    expect(log.map((e) => e.aktion), "et la notre aussi").toContain("l04_s087_4_zwei");
  });
});
