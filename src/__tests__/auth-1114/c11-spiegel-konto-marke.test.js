// ============================================================
//  C11 (train 42, couloir AUTH, 14.11.2026) — LE MIROIR LOCAL PORTE LE NOM DE SON COMPTE.
//
//  Trou (audit 30.10, G32) : AuthGate vide le miroir `spiegel:*` au départ VU (SIGNED_OUT, josan:sitzung-tot),
//  et storage.js (werteKontoAngleichen) quand il a vu le compte d'AVANT en mémoire. Navigateur fermé sans
//  départ vu, puis un AUTRE compte le lendemain : la mémoire repart à zéro, personne ne vide rien, et B peut
//  lire hors ligne le miroir de A.
//  Correction : la clé locale `spiegel-konto` porte le compte du miroir ; à chaque identité vue, un compte
//  DIFFÉRENT vide le miroir (spiegelVergessen + kontoWerteVergessen) avant que B lise. Derrière
//  read_from["lesen:spiegel_konto_marke"] = "an" ; AUS (Standard) = rien n'est lu, rien n'est écrit.
//  La fonction vit DANS AuthGate.jsx (pas de fichier src/lib), sur la ligne d'imports : AuthGate.jsx est cité
//  par numéro de ligne, aucune ligne n'est ajoutée. Ce banc lit le fichier et évalue la fonction entre ses deux
//  marques (même méthode que k4-welle-profil-eine-lesung). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";

const AG = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");
const a = AG.indexOf("/*C11-START*/"), e = AG.indexOf("/*C11-ENDE*/");
const CODE = AG.slice(a + "/*C11-START*/".length, e).replace(/\bexport\s+/g, "");

function bauen({ schalter = false } = {}) {
  const spiegelVergessen = vi.fn(), kontoWerteVergessen = vi.fn(), kopfBasisVergessen = vi.fn(), schalterAn = vi.fn(() => schalter);   // T44 : kopfBasisVergessen injectee comme les deux autres (verdict M6 d5me)
  const f = new Function("schalterAn", "spiegelVergessen", "kontoWerteVergessen", "kopfBasisVergessen", `${CODE}\nreturn { spiegelKontoPruefen, SPIEGEL_KONTO_SCHALTER, SPIEGEL_KONTO_KEY };`)(schalterAn, spiegelVergessen, kontoWerteVergessen, kopfBasisVergessen);
  return { ...f, spiegelVergessen, kontoWerteVergessen, kopfBasisVergessen, schalterAn };
}
const speicher = (start = {}) => { const m = { ...start }; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m }; };

describe("C11 · T44 — la base du delta des tetes part AVEC le miroir", () => {
  //  Verdict M6 d5me : C11 a ete ecrit le 14.11, kopfBasis est arrive le 15.11.
  //  Sans ce geste, un changement de compte laissait sur l'appareil la base du
  //  delta des tetes du compte precedent — la regle de s17 ⑤ : « partout ou le
  //  miroir part, la base part ».
  it("un AUTRE compte : les TROIS oublis partent ensemble, une fois chacun", () => {
    const b = bauen({ schalter: true }), s = speicher({ "spiegel-konto": "compte-a" });
    expect(b.spiegelKontoPruefen("compte-b", { speicher: s })).toBe(true);
    expect(b.spiegelVergessen).toHaveBeenCalledTimes(1);
    expect(b.kontoWerteVergessen).toHaveBeenCalledTimes(1);
    expect(b.kopfBasisVergessen).toHaveBeenCalledTimes(1);
    expect(s.m["spiegel-konto"]).toBe("compte-b");
  });

  it("le MEME compte : rien ne part, la base du delta non plus", () => {
    const b = bauen({ schalter: true }), s = speicher({ "spiegel-konto": "compte-a" });
    expect(b.spiegelKontoPruefen("compte-a", { speicher: s })).toBe(false);
    expect(b.kopfBasisVergessen).not.toHaveBeenCalled();
  });

  it("interrupteur ETEINT : rien ne part du tout", () => {
    const b = bauen({ schalter: false }), s = speicher({ "spiegel-konto": "compte-a" });
    expect(b.spiegelKontoPruefen("compte-b", { speicher: s })).toBe(false);
    expect(b.kopfBasisVergessen).not.toHaveBeenCalled();
    expect(b.spiegelVergessen).not.toHaveBeenCalled();
  });
});

describe("C11 · la fonction est dans AuthGate.jsx, entre ses marques", () => {
  it("les marques existent et le code se lit", () => {
    expect(a).toBeGreaterThan(0); expect(e).toBeGreaterThan(a);
    expect(CODE).toContain("spiegelKontoPruefen");
  });
  it("l'interrupteur et la clé sont ceux de la fiche docs/schalter/lesen-spiegel-konto-marke.md", () => {
    const b = bauen();
    expect(b.SPIEGEL_KONTO_SCHALTER).toBe("lesen:spiegel_konto_marke");
    expect(b.SPIEGEL_KONTO_KEY).toBe("spiegel-konto");
  });
});

describe("C11 · AUS (Standard) : rien ne change", () => {
  it("l'interrupteur lu seul : ni lecture de la marque, ni écriture, ni oubli", () => {
    const b = bauen({ schalter: false }); const s = speicher({ "spiegel-konto": "compte-a" });
    expect(b.spiegelKontoPruefen("compte-b", { speicher: s })).toBe(false);
    expect(b.spiegelVergessen).not.toHaveBeenCalled(); expect(b.kontoWerteVergessen).not.toHaveBeenCalled();
    expect(s.m["spiegel-konto"]).toBe("compte-a");
    expect(b.schalterAn).toHaveBeenCalledWith("lesen:spiegel_konto_marke");
  });
});

describe("C11 · EIN", () => {
  it("pas encore de marque (premier démarrage) : on marque, on ne vide rien", () => {
    const b = bauen({ schalter: true }); const s = speicher();
    expect(b.spiegelKontoPruefen("compte-a", { speicher: s })).toBe(false);
    expect(s.m["spiegel-konto"]).toBe("compte-a"); expect(b.spiegelVergessen).not.toHaveBeenCalled();
  });
  it("même compte (rechargement, jeton renouvelé) : rien", () => {
    const b = bauen({ schalter: true }); const s = speicher({ "spiegel-konto": "compte-a" });
    expect(b.spiegelKontoPruefen("compte-a", { speicher: s })).toBe(false);
    expect(b.spiegelVergessen).not.toHaveBeenCalled(); expect(b.kontoWerteVergessen).not.toHaveBeenCalled();
  });
  it("un AUTRE compte, sans départ vu : le miroir de A part AVANT que B lise, la marque passe à B", () => {
    const b = bauen({ schalter: true }); const s = speicher({ "spiegel-konto": "compte-a" });
    expect(b.spiegelKontoPruefen("compte-b", { speicher: s })).toBe(true);
    expect(b.spiegelVergessen).toHaveBeenCalledTimes(1); expect(b.kontoWerteVergessen).toHaveBeenCalledTimes(1);
    expect(s.m["spiegel-konto"]).toBe("compte-b");
  });
  it("puis B revient : plus rien à vider", () => {
    const b = bauen({ schalter: true }); const s = speicher({ "spiegel-konto": "compte-a" });
    b.spiegelKontoPruefen("compte-b", { speicher: s }); b.spiegelKontoPruefen("compte-b", { speicher: s });
    expect(b.spiegelVergessen).toHaveBeenCalledTimes(1);
  });
  it("pas d'identité (départ) : rien — le départ est l'affaire d'AuthGate", () => {
    const b = bauen({ schalter: true }); const s = speicher({ "spiegel-konto": "compte-a" });
    expect(b.spiegelKontoPruefen(null, { speicher: s })).toBe(false); expect(b.spiegelKontoPruefen(undefined, { speicher: s })).toBe(false);
    expect(s.m["spiegel-konto"]).toBe("compte-a"); expect(b.spiegelVergessen).not.toHaveBeenCalled();
  });
  it("sans disque (localStorage absent ou qui lève) : jamais d'exception, rien n'est vidé", () => {
    const b = bauen({ schalter: true });
    expect(b.spiegelKontoPruefen("compte-b", { speicher: null })).toBe(false);
    const casse = { getItem() { throw new Error("refusé"); }, setItem() { throw new Error("refusé"); } };
    expect(() => b.spiegelKontoPruefen("compte-b", { speicher: casse })).not.toThrow();
    expect(b.spiegelVergessen).not.toHaveBeenCalled();
  });
  it("disque plein à l'écriture de la marque : le miroir de A est quand même parti", () => {
    const b = bauen({ schalter: true }); const s = speicher({ "spiegel-konto": "compte-a" }); s.setItem = () => { throw new Error("quota"); };
    expect(() => b.spiegelKontoPruefen("compte-b", { speicher: s })).not.toThrow();
    expect(b.spiegelVergessen).toHaveBeenCalledTimes(1);
  });
});

describe("C11 · le câblage dans AuthGate.jsx", () => {
  it("appelée au premier getSession, dans le même tour que l'identité du cache (avant tout rendu)", () => {
    expect(AG).toMatch(/if \(data\.session\) sitzungWarDa\.current = true; cacheIdentitaet\(data\.session && data\.session\.user && data\.session\.user\.id\); spiegelKontoPruefen\(data\.session && data\.session\.user && data\.session\.user\.id\);/);
  });
  it("appelée à chaque identité vue (onAuthStateChange), après le drapeau n°338 ; kontoMelden reste première", () => {
    expect(AG).toMatch(/if \(s\) sitzungWarDa\.current = true; spiegelKontoPruefen\(s && s\.user && s\.user\.id\);/);
    expect(AG).toMatch(/kontoMelden\(kontoVonSitzung\(s\)\); cacheIdentitaet\(s && s\.user && s\.user\.id\); anzeigeBeiKontowechsel/);
  });
  it("un seul interrupteur, nommé une fois", () => {
    expect(AG.split('"lesen:spiegel_konto_marke"')).toHaveLength(2);
  });
});
