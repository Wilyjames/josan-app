// ============================================================
//  Test final 11.08 — DÉFAUT n°57
//  « Le réseau ne doit pas se faire passer pour un compte. »
//
//  Mesuré en production : réseau coupé pendant le chargement du profil,
//  l'app affirmait « Konto noch nicht freigeschaltet — wende dich an die
//  Disposition ». Le compte était intact. La personne appelle la Disposition,
//  qui ne trouve rien : il n'y a rien à trouver.
//
//  Trois faits, trois issues — et surtout : ÉCHEC ≠ ABSENCE.
// ============================================================
import { describe, it, expect } from "vitest";
import { profilLadeErgebnis } from "../lib/profil-laden.js";

describe("n°57 · chargement du profil : distinguer l'échec de l'absence", () => {
  it("la requête ÉCHOUE → « fehler », jamais « pas de rôle »", () => {
    const r = profilLadeErgebnis({ error: { message: "Failed to fetch" }, data: null });
    expect(r.zustand, "un réseau coupé n'est pas un compte sans rôle").toBe("fehler");
    expect(r.profil).toBe(null);
  });

  it("la requête échoue MÊME avec des données → l'échec prime", () => {
    // Un client qui renvoie error ET data ne doit pas faire entrer dans l'app :
    // on ne sait pas ce que vaut ce `data`.
    const r = profilLadeErgebnis({ error: { message: "timeout" }, data: { role: "dispo" } });
    expect(r.zustand).toBe("fehler");
    expect(r.profil).toBe(null);
  });

  it("la requête RÉUSSIT et ne renvoie rien → « kein_profil » (le message compte est juste)", () => {
    const r = profilLadeErgebnis({ error: null, data: null });
    expect(r.zustand).toBe("kein_profil");
    expect(r.profil).toBe(null);
  });

  it("la requête RÉUSSIT et renvoie le profil → « ok », profil transmis tel quel", () => {
    const p = { role: "dispo", drole: "master", aktiv: true };
    const r = profilLadeErgebnis({ error: null, data: p });
    expect(r.zustand).toBe("ok");
    expect(r.profil).toBe(p);
  });

  it("appel sans argument ne jette pas — et ne fait pas entrer dans l'app", () => {
    expect(profilLadeErgebnis().zustand).toBe("kein_profil");
    expect(profilLadeErgebnis({}).zustand).toBe("kein_profil");
  });

  it("les trois états sont DISTINCTS — le trou du n°57 était de n'en avoir que deux", () => {
    const etats = [
      profilLadeErgebnis({ error: { message: "x" } }).zustand,
      profilLadeErgebnis({ error: null, data: null }).zustand,
      profilLadeErgebnis({ error: null, data: { role: "ma" } }).zustand,
    ];
    expect(new Set(etats).size, "trois faits différents doivent donner trois issues").toBe(3);
  });
});

describe("n°57 · l'écran d'échec ne doit pas accuser le compte", () => {
  it("le texte réseau ne renvoie PAS vers la Disposition", async () => {
    // 15.08 (n°165) — ce banc découpait 1400 CARACTÈRES après le marqueur : en
    // documentant l'écran suivant, la fenêtre débordait dessus et le banc
    // devenait rouge sans qu'un seul comportement ait bougé. On borne
    // désormais par STRUCTURE — l'écran suivant marque la fin de celui-ci —
    // et on retire les commentaires d'abord.
    const src = await import("node:fs").then((fs) =>
      fs.readFileSync(new URL("../AuthGate.jsx", import.meta.url), "utf8"))
      .then((s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, ""));
    // 25.12.2026 (Ordre du Chef) : l'image de démarrage et un seul bouton, sans texte (components/LadeWache.jsx).
    const i = src.indexOf('if (zeigen === "netz")');
    const j = src.indexOf("Konto noch nicht freigeschaltet");
    expect(i, "l'écran réseau doit exister").toBeGreaterThan(-1);
    expect(j, "l'écran « pas de rôle » doit suivre l'écran réseau").toBeGreaterThan(i);
    const bloc = src.slice(i, src.indexOf('if (zeigen === "kein_zugang")'));
    expect(bloc, "ne jamais envoyer appeler la Disposition sur une panne réseau").not.toMatch(/Disposition/);
    expect(bloc, "il faut pouvoir réessayer sans se déconnecter").toMatch(/LadeWache sofort[\s\S]*setVersuch\(\(n\) => n \+ 1\)/);
  });

  it("un rejet de promesse est rattrapé — sinon l'écran reste bloqué sur « lädt »", async () => {
    const src = await import("node:fs").then((fs) =>
      fs.readFileSync(new URL("../AuthGate.jsx", import.meta.url), "utf8"));
    const eff = src.slice(src.indexOf("Charge le profil"), src.indexOf("const login"));
    expect(eff, "le .then() du profil doit avoir son .catch()").toMatch(/\.catch\(/);
    expect(eff, "le catch doit sortir de l'état « en cours »").toMatch(/setProfile\(null\)/);
  });
});
