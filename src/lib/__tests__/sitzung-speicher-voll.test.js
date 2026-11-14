// ============================================================
//  23.10.2026 — URGENCE PRODUCTION : « Der Dienst ist vorübergehend
//  gesperrt » à un compte de Disposition dont le mot de passe était juste.
//
//  Cause mesurée (voir l'en-tête du remède dans `lib/sitzungsmagazin.js`) :
//  localStorage plein des miroirs hors ligne → `_saveSession` lève
//  `QuotaExceededError` → `anmeldeFehlerText` lisait « quota » et annonçait
//  le 402. Ce banc rejoue la scène sur le VRAI client `auth-js` du dépôt,
//  dont on ne remplace que le réseau (un serveur qui dit oui) et le magasin
//  (un localStorage à capacité finie, qui lève comme Chrome).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { istSpeicherVoll, sitzungsSpeicher, speicherRaeumenSchalterSetzen, _speicherRaeumenFuerBank, SPEICHER_RAEUMEN_SCHALTER } from "../sitzungsmagazin.js";
import { anmeldeFehlerText } from "../sessionMeldungen.js";

/** Un localStorage à capacité finie (en caractères), qui lève comme Chrome. */
function volleKiste(kapazitaet) {
  const m = new Map();
  const belegt = () => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0);
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    removeItem: (k) => { m.delete(k); },
    setItem(k, v) {
      const s = String(v);
      const alt = m.has(k) ? k.length + m.get(k).length : 0;
      if (belegt() - alt + k.length + s.length > kapazitaet) {
        const e = new Error(`Failed to execute 'setItem' on 'Storage': Setting the value of '${k}' exceeded the quota.`);
        e.name = "QuotaExceededError"; e.code = 22;
        throw e;
      }
      m.set(k, s);
    },
    _m: m,
  };
}

/** Remplit la kiste jusqu'au dernier caractère. */
function randvoll(kiste) {
  for (const n of [4096, 256, 16, 1]) {
    try { for (let i = 0; ; i++) kiste.setItem(`spiegel:fuell-${n}-${i}`, "x".repeat(n)); } catch { /* plein */ }
  }
}

const KORPUS = {
  access_token: "at", token_type: "bearer", expires_in: 3600, refresh_token: "rt",
  user: { id: "u1", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {},
    email: "disposition@josan-test.invalid", created_at: new Date().toISOString() },
};
const netzSagtJa = async () => new Response(JSON.stringify(KORPUS), { status: 200, headers: { "Content-Type": "application/json" } });

function klient(storage) {
  return createClient("https://voll.example.co", "anon-key", {
    auth: { storage, storageKey: "sb-voll", persistSession: true,
      autoRefreshToken: false, detectSessionInUrl: false, lock: (n, t, f) => f() },
    global: { fetch: netzSagtJa },
  });
}

const PHRASE_402 = "Der Dienst ist vorübergehend gesperrt — das liegt NICHT an deinem Passwort. Erneutes Eingeben hilft nicht; bitte den Betreiber informieren.";

describe("23.10 · le magasin plein n'est ni une panne du service ni un mot de passe faux", () => {
  it("DÉFAUT REJOUÉ — sans l'adaptateur, le serveur dit oui et la connexion échoue quand même", async () => {
    const kiste = volleKiste(20000);
    randvoll(kiste);
    let jete = null;
    try { await klient(kiste).auth.signInWithPassword({ email: KORPUS.user.email, password: "juste" }); }
    catch (e) { jete = e; }
    expect(istSpeicherVoll(jete), "c'est le refus du navigateur qui remonte").toBe(true);
  });

  // C5 (14.11.2026) : le vide-miroirs est NEUF, donc derrière un interrupteur
  // AUS. AUS, l'adaptateur ne retire rien et laisse remonter le refus —
  // exactement l'état d'aujourd'hui. EIN, la session tient.
  it("AUS (par défaut) — l'adaptateur ne retire RIEN et le refus remonte, comme sans lui", async () => {
    _speicherRaeumenFuerBank();
    const kiste = volleKiste(20000);
    kiste.setItem("spiegel:state:gross", "y".repeat(6000));
    randvoll(kiste);
    let jete = null;
    try { await klient(sitzungsSpeicher(kiste)).auth.signInWithPassword({ email: KORPUS.user.email, password: "juste" }); }
    catch (e) { jete = e; }
    expect(istSpeicherVoll(jete), "AUS : le refus du navigateur remonte").toBe(true);
    expect(kiste.getItem("spiegel:state:gross"), "AUS : aucun miroir retiré").toBe("y".repeat(6000));
  });

  it("RÉPARÉ — avec l'adaptateur, la session tient : les miroirs cèdent la place, la file hors ligne reste", async () => {
    const kiste = volleKiste(20000);
    kiste.setItem("josan:ausstand", "saisie-pas-encore-partie");
    kiste.setItem("spiegel:state:gross", "y".repeat(6000));
    kiste.setItem("spiegelstand:state:gross", '{"da":true,"v":7}');
    kiste.setItem("spiegel:state:klein", "z".repeat(50));
    randvoll(kiste);
    speicherRaeumenSchalterSetzen((k) => k === SPEICHER_RAEUMEN_SCHALTER);   // C5 : interrupteur EIN pour ce banc
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { data, error } = await klient(sitzungsSpeicher(kiste)).auth.signInWithPassword({ email: KORPUS.user.email, password: "juste" });
    warn.mockRestore();
    expect(error).toBeNull();
    expect(data.session && data.session.access_token).toBe("at");
    expect(kiste.getItem("sb-voll"), "la session est en magasin").toBeTruthy();
    expect(kiste.getItem("josan:ausstand"), "une saisie pas encore partie ne se jette jamais").toBe("saisie-pas-encore-partie");
    expect(kiste.getItem("spiegel:state:gross"), "le plus gros miroir part en premier").toBeNull();
    expect(kiste.getItem("spiegelstand:state:gross"), "et sa version avec lui").toBeNull();
    expect(kiste.getItem("spiegel:state:klein"), "on ne retire que ce qu'il faut").toBe("z".repeat(50));
    _speicherRaeumenFuerBank();
  });

  it("une erreur qui n'est pas un quota remonte telle quelle, sans rien retirer", () => {
    const kiste = volleKiste(1e6);
    kiste.setItem("spiegel:a", "1");
    speicherRaeumenSchalterSetzen((k) => k === SPEICHER_RAEUMEN_SCHALTER);   // C5 : EIN — et pourtant rien n'est retiré, ce n'est pas un quota
    const verweigert = { ...kiste, setItem: () => { throw new Error("SecurityError: storage access denied"); } };
    expect(() => sitzungsSpeicher(verweigert).setItem("sb-x", "{}")).toThrow(/SecurityError/);
    expect(kiste.getItem("spiegel:a")).toBe("1");
    _speicherRaeumenFuerBank();
  });

  it("sans localStorage, auth-js garde son propre repli", () => {
    expect(sitzungsSpeicher(null)).toBeUndefined();
  });

  it("l'écran dit la vraie cause : magasin plein ≠ 402 ≠ mot de passe", () => {
    const chrome = Object.assign(new Error("Failed to execute 'setItem' on 'Storage': Setting the value of 'sb-x-auth-token' exceeded the quota."), { name: "QuotaExceededError" });
    const safari = { name: "QuotaExceededError", message: "The quota has been exceeded." };
    const firefoxAncien = { name: "NS_ERROR_DOM_QUOTA_REACHED", message: "Persistent storage maximum size reached" };
    for (const e of [chrome, safari, firefoxAncien]) {
      const phrase = anmeldeFehlerText(e);
      expect(phrase).not.toBe(PHRASE_402);
      expect(phrase).not.toBe("E-Mail oder Passwort falsch.");
      expect(phrase).toMatch(/Speicher dieses Browsers ist voll/);
    }
    // Le vrai 402 de Supabase garde sa phrase.
    const egress = { status: 402, message: "Service for this project is restricted due to the following violations: exceed_egress_quota." };
    expect(istSpeicherVoll(egress)).toBe(false);
    expect(anmeldeFehlerText(egress)).toBe(PHRASE_402);
  });
});
