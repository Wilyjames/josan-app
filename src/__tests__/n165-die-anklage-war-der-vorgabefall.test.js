// ============================================================
//  15.08 · TEST 8 · DÉFAUT n°165 — L'ACCUSATION ÉTAIT LA BRANCHE PAR DÉFAUT.
//
//  Joué en production, session master valide, réseau coupé au transport :
//  l'application quittait le cockpit et affirmait
//
//      🔒 « Konto noch nicht freigeschaltet »
//         « Dieses Konto ist noch keiner Rolle zugeordnet.
//           Bitte wende dich an die Disposition. »
//
//  Le compte était intact. C'est le câble qui manquait — et l'app envoyait la
//  personne appeler la Disposition, qui ne trouverait rien.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. Le n°57 avait créé
//  les trois faits (`fehler` / `kein_profil` / `ok`) ; l'écran n'en gardait
//  que le PROFIL, et redevinait le reste avec un second état tenu à part.
//  Le jeton se rafraîchit tout seul : l'événement d'authentification oubliait
//  l'erreur de lecture, le profil restait nul de la tentative précédente, et
//  l'écran tombait sur sa dernière branche — l'accusation — le temps que la
//  nouvelle requête réponde. Hors ligne, elle ne répond jamais.
//
//  RÉFÉRENCE : le n°57 lui-même — « le réseau ne doit pas se faire passer
//  pour un compte ». Sa règle était juste et personne ne la lisait jusqu'au
//  bout : elle s'arrêtait à la LECTURE, l'écran décidait encore tout seul.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { profilLadeErgebnis, authAnzeige, zustandBeiNeuerSitzung } from "../lib/profil-laden.js";

const SESSION = { user: { id: "u-1" } };
const PROFIL = { role: "dispo", drole: "master", aktiv: true };

describe("n°165 · UNIT — accuser exige un fait, jamais une absence", () => {
  it("① réseau coupé : on dit le réseau, JAMAIS le compte", () => {
    expect(authAnzeige({ session: SESSION, zustand: "fehler", profil: null })).toBe("netz");
  });

  it("② le serveur a répondu « pas de rôle » : là, et là seulement, on accuse", () => {
    expect(authAnzeige({ session: SESSION, zustand: "kein_profil", profil: null })).toBe("kein_zugang");
  });

  it("③ le défaut d'origine, REJOUÉ — et il doit bien accuser, sinon ce banc ne mesure rien", () => {
    // L'ancienne règle, telle qu'elle vivait dans le JSX : deux états tenus à
    // part, et l'accusation en dernière branche.
    const alteRegel = ({ profil, ladeFehler }) => {
      if (profil === undefined) return "laedt";
      if (ladeFehler) return "netz";
      if (!profil || profil.aktiv === false) return "kein_zugang";
      return "app";
    };
    // L'état EXACT d'après un rafraîchissement de jeton hors ligne : l'erreur
    // vient d'être oubliée, le profil est resté nul de la tentative d'avant.
    expect(alteRegel({ profil: null, ladeFehler: null }),
      "le défaut ne se reproduit pas — le banc mesurerait autre chose").toBe("kein_zugang");
    // La règle d'aujourd'hui, sur le MÊME instant : « je demande ».
    expect(authAnzeige({ session: SESSION, zustand: "laedt", profil: null })).toBe("laedt");
  });

  it("④ et aucun état inconnu ne peut retomber sur l'accusation", () => {
    for (const z of ["", null, undefined, "irgendwas", "FEHLER", "ok"]) {
      expect(authAnzeige({ session: SESSION, zustand: z, profil: null }),
        `zustand=${String(z)} accuse le compte`).not.toBe("kein_zugang");
    }
  });

  it("⑤ un compte que le serveur dit inactif reste un fait établi", () => {
    expect(authAnzeige({ session: SESSION, zustand: "ok", profil: { ...PROFIL, aktiv: false } }))
      .toBe("kein_zugang");
    expect(authAnzeige({ session: SESSION, zustand: "ok", profil: PROFIL })).toBe("app");
  });

  it("⑥ sans session, rien de tout cela : on montre la connexion", () => {
    expect(authAnzeige({ session: null, zustand: "kein_profil" })).toBe("login");
    expect(authAnzeige({})).toBe("login");
  });

  it("⑦ un jeton qui se rafraîchit n'emporte aucun fait NÉGATIF …", () => {
    // Le jeton se renouvelle toutes les heures : l'événement traverse la
    // session. Ce qui date d'avant ne doit pas décider de ce qui suit.
    expect(zustandBeiNeuerSitzung("fehler")).toBe("laedt");
    expect(zustandBeiNeuerSitzung("kein_profil")).toBe("laedt");
    expect(zustandBeiNeuerSitzung(undefined)).toBe("laedt");
  });

  it("⑧ … et ne démonte pas l'application pour un profil déjà établi", () => {
    // Le piège du correctif lui-même : tout remettre à « laedt » ferait
    // clignoter l'écran toutes les heures et emporterait la saisie en cours.
    expect(zustandBeiNeuerSitzung("ok")).toBe("ok");
    expect(authAnzeige({ session: SESSION, zustand: zustandBeiNeuerSitzung("ok"), profil: PROFIL }))
      .toBe("app");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la lecture, l'écran, et le vrai AuthGate entre les deux.
//  Sens 1 (lecture -> écran)  : ce que profilLadeErgebnis rend doit traverser
//                               authAnzeige sans jamais devenir une accusation
//                               quand la requête a échoué.
//  Sens 2 (écran -> lecture)  : le VRAI AuthGate.jsx doit reporter le fait et
//                               décider par la règle, pas par un profil nul.
// ------------------------------------------------------------
const GATE = readFileSync(new URL("../AuthGate.jsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n°165 · KETTE — de la requête à l'écran, le fait ne se perd plus", () => {
  it("⑨ une requête qui ÉCHOUE ne peut pas produire l'accusation", () => {
    const echecs = [
      { error: { message: "TypeError: Failed to fetch" }, data: null },
      { error: { message: "timeout" }, data: null },
      { error: { code: "PGRST301" }, data: null },
    ];
    for (const rep of echecs) {
      const erg = profilLadeErgebnis(rep);
      const zeigen = authAnzeige({ session: SESSION, zustand: erg.zustand, profil: erg.profil });
      expect(zeigen, `« ${rep.error.message || rep.error.code} » accuse le compte`).toBe("netz");
    }
  });

  it("⑩ une requête qui RÉUSSIT sans ligne, elle, accuse — c'est le vrai cas", () => {
    const erg = profilLadeErgebnis({ error: null, data: null });
    expect(authAnzeige({ session: SESSION, zustand: erg.zustand, profil: erg.profil }))
      .toBe("kein_zugang");
  });

  it("⑪ AuthGate décide par la règle, et l'accusation n'a plus de branche à elle", () => {
    expect(GATE).toMatch(/import\s*\{[^}]*authAnzeige[^}]*\}\s*from\s*["']\.\/lib\/profil-laden\.js["']/);
    expect(GATE).toMatch(/const zeigen\s*=\s*authAnzeige\(/);
    expect(GATE).toMatch(/zeigen === "kein_zugang"/);
    // le motif du défaut : décider l'accusation sur l'ABSENCE de profil
    expect(GATE).not.toMatch(/if\s*\(!profile\s*\|\|/);
  });

  it("⑫ tout événement d'authentification passe par la règle, jamais à la main", () => {
    // C'est le déclencheur exact du défaut : le jeton se rafraîchit en pleine
    // session. La transition est une FONCTION nommée, testée ci-dessus — pas
    // une valeur écrite à la main dans un callback, où le prochain lecteur ne
    // verra pas ce qu'elle protège.
    const sitzung = [...GATE.matchAll(/setZustand\(([^)]*)\)/g)].map((m) => m[1].trim());
    expect(sitzung.length).toBeGreaterThanOrEqual(3);
    for (const arg of sitzung) {
      expect(["zustandBeiNeuerSitzung", "erg.zustand", '"fehler"', '"ok"', '"laedt"'],
        `setZustand(${arg}) : argument inattendu`).toContain(arg);
    }
    const bloc = (GATE.match(/onAuthStateChange\([\s\S]*?\n\s{2,}\}\);/) || [""])[0];
    expect(bloc).toMatch(/setZustand\(zustandBeiNeuerSitzung\)/);
    expect(GATE).toMatch(/(?:getSession\(\)|sitzungLesen\(supabase\.auth\))\.then\([\s\S]{0,60}setZustand\(zustandBeiNeuerSitzung\)/);
  });

  it("⑬ et les deux faits ne sont plus tenus dans deux états séparés", () => {
    // La cause première : deux états à garder d'accord. Il n'en reste qu'un.
    expect(GATE).not.toMatch(/ladeFehler/i);
    expect(GATE).toMatch(/const \[zustand, setZustand\]/);
  });
});
