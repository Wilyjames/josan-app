// ============================================================
//  05.09.2026 — SCÉNARIO TERRAIN S57 « Offline im Tunnel Ost ».
//
//  CE QUI A ÉTÉ MESURÉ À L'ÉCRAN (sonde s57-tunnel-ost, réseau réellement
//  coupé par `page.setOfflineMode(true)` puis rechargement, session locale
//  valide) :
//    · AUCUN formulaire de connexion n'est apparu — cette moitié de la
//      promesse PWA tenait déjà, et ce banc ne la défait pas ;
//    · l'écran est resté sur « Profil wird geladen … », sans fin.
//
//  LA CAUSE, lue dans la porte : la lecture de `profiles` hors ligne ne rend
//  NI réponse NI rejet. Le `.then` du n°57 attend une réponse, le `.catch` du
//  n°339 attend un rejet ; personne n'attendait le SILENCE. Les trois faits
//  des n°57/165/339 décrivent tous ce que la porte a REÇU. Il en manquait un
//  quatrième : elle n'a rien reçu, et cela dure.
//
//  CE QUE LE SCÉNARIO EXIGE, tableau d'impact, ligne PWA : « L'app démarre
//  hors ligne, avec la session locale — pas d'écran de login, pas d'écran
//  blanc ». Et ligne PWA (compte), bord ② : « la file est liée au compte, pas
//  à l'appareil » — le téléphone prêté par le collègue ne doit rien ouvrir de
//  Yılmaz.
//
//  CE BANC NE REJOUE PAS ce que les bancs voisins prouvent déjà (n°57 : échec
//  ≠ absence ; n°165 : l'accusation n'est pas la branche par défaut ; n°338 :
//  le départ subi parle). Il ne mesure QUE le quatrième fait et sa sortie.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  merkbaresProfil, gemerktesProfil, profilWartefrist, profilNotausgang, authAnzeige,
} from "../profil-laden.js";

const AUTHGATE = fs.readFileSync(path.resolve(process.cwd(), "src/AuthGate.jsx"), "utf8");

describe("S57 ① — le silence qui dure est un fait, et il a une échéance", () => {
  it("hors ligne, on n'attend pas la même chose qu'en ligne — et c'est plus court", () => {
    const hors = profilWartefrist({ online: false });
    const dans = profilWartefrist({ online: true });
    expect(hors).toBeGreaterThan(0);
    expect(hors, "sous terre, l'appareil SAIT déjà : on ne fait pas patienter pour rien").toBeLessThan(dans);
  });

  it("un navigateur qui ne sait pas dire s'il est en ligne patiente comme en ligne", () => {
    // `navigator.onLine` absent → `undefined`. On ne coupe JAMAIS court sur une
    // ignorance : seul `false` est un fait.
    expect(profilWartefrist({ online: undefined })).toBe(profilWartefrist({ online: true }));
    expect(profilWartefrist()).toBe(profilWartefrist({ online: true }));
  });

  it("le délai est FINI dans tous les cas — c'est tout le défaut de S57", () => {
    for (const o of [true, false, undefined, null]) {
      const ms = profilWartefrist({ online: o });
      expect(Number.isFinite(ms), "un écran qui attend l'infini est un écran mort").toBe(true);
      expect(ms).toBeGreaterThan(0);
    }
  });
});

describe("S57 ② — ce que l'appareil a le droit de retenir", () => {
  const UID = "u-yilmaz-0001";
  const PROFIL = { role: "mitarbeiter", drole: null, mitarbeiter_id: "P-MA-YILMAZ", email: "y@josan-test.invalid", aktiv: true };

  it("un profil lu se range, et se relit tel quel pour LE MÊME compte", () => {
    const paquet = merkbaresProfil(UID, PROFIL);
    expect(paquet.uid).toBe(UID);
    expect(gemerktesProfil(paquet, UID)).toMatchObject({ role: "mitarbeiter", mitarbeiter_id: "P-MA-YILMAZ" });
  });

  it("BORD ② — le téléphone du collègue porte un AUTRE compte : il n'ouvre rien", () => {
    const paquet = merkbaresProfil(UID, PROFIL);
    expect(gemerktesProfil(paquet, "u-ein-kollege-9999"),
      "la mémoire est liée au compte, jamais à l'appareil").toBe(null);
    expect(gemerktesProfil(paquet, "")).toBe(null);
    expect(gemerktesProfil(paquet, null)).toBe(null);
  });

  it("aucun jeton, aucun mot de passe : SEULES les colonnes que l'écran lit déjà", () => {
    const paquet = merkbaresProfil(UID, {
      ...PROFIL, access_token: "eyJ-secret", refresh_token: "r-secret", password: "x",
    });
    const cles = Object.keys(paquet.profil);
    expect(cles).not.toContain("access_token");
    expect(cles).not.toContain("refresh_token");
    expect(cles).not.toContain("password");
    expect(JSON.stringify(paquet)).not.toMatch(/secret/);
  });

  it("sans rôle, il n'y a rien à retenir — et rien à relire", () => {
    expect(merkbaresProfil(UID, { role: "", aktiv: true })).toBe(null);
    expect(merkbaresProfil(UID, null)).toBe(null);
    expect(merkbaresProfil("", PROFIL)).toBe(null);
    expect(gemerktesProfil({ uid: UID, profil: { aktiv: true } }, UID)).toBe(null);
    expect(gemerktesProfil(null, UID)).toBe(null);
    expect(gemerktesProfil("nawak", UID)).toBe(null);
  });
});

describe("S57 ③ — à l'échéance : entrer, ou dire pourquoi. Jamais le sablier", () => {
  it("l'appareil se souvient du rôle de ce compte → on entre (le tunnel de Yılmaz)", () => {
    expect(profilNotausgang({ gemerkt: { role: "mitarbeiter" } })).toBe("offline_weiter");
  });

  it("l'appareil ne sait rien → l'écran réseau, qui a un bouton et une sortie", () => {
    expect(profilNotausgang({ gemerkt: null })).toBe("netz");
    expect(profilNotausgang({ gemerkt: {} })).toBe("netz");
    expect(profilNotausgang()).toBe("netz");
  });

  it("les deux issues sont des ÉCRANS — « laedt » n'en est plus une", () => {
    const issues = [profilNotausgang({ gemerkt: { role: "ma" } }), profilNotausgang({ gemerkt: null })];
    expect(issues).not.toContain("laedt");
    expect(new Set(issues).size).toBe(2);
  });
});

describe("S57 ④ — la mémoire ne saute AUCUN garde déjà posé", () => {
  it("entré hors ligne, l'app s'ouvre : « Profil wird geladen … » ne revient pas", () => {
    const profil = { role: "mitarbeiter", aktiv: true };
    expect(authAnzeige({ session: { user: {} }, zustand: "ok", profil })).toBe("app");
  });

  it("un profil retenu mais INACTIF reste refusé — la mémoire n'est pas un passe-droit", () => {
    const profil = { role: "mitarbeiter", aktiv: false };
    expect(authAnzeige({ session: { user: {} }, zustand: "ok", profil })).toBe("kein_zugang");
  });

  it("sans session, la mémoire ne vaut rien : le formulaire, comme avant", () => {
    expect(authAnzeige({ session: null, zustand: "ok", profil: { role: "mitarbeiter" } })).toBe("login");
  });
});

describe("S57 ⑤ — la porte, telle qu'elle est livrée", () => {
  it("le veilleur existe, et il est DÉSARMÉ quand la porte a parlé ou quand l'écran part", () => {
    expect(AUTHGATE, "un délai armé à chaque chargement de profil").toMatch(/setTimeout\([\s\S]{0,900}?profilWartefrist\(/);
    expect(AUTHGATE, "il consulte la règle, il ne redécide pas tout seul").toMatch(/profilNotausgang\(/);
    // Deux désarmements : le `fertig()` des branches, et le démontage.
    expect(AUTHGATE).toMatch(/const fertig = \(\) => \{ erledigt = true; clearTimeout\(uhr\); \};/);
    expect(AUTHGATE).toMatch(/return \(\) => \{ cancel = true; clearTimeout\(uhr\); \};/);
  });

  it("l'appareil n'apprend le rôle QUE sur une lecture réussie", () => {
    // `profilMerken` ne doit apparaître qu'une fois, et du côté « ok ».
    const combien = (AUTHGATE.match(/profilMerken\(/g) || []).length;
    expect(combien, "un seul lieu d'apprentissage : la branche qui a VRAIMENT lu").toBe(2); // la définition + l'appel
    const apres = AUTHGATE.slice(AUTHGATE.indexOf("profilMerken(session.user.id"));
    expect(apres.slice(0, 200)).toMatch(/setZustand\("ok"\)/);
  });

  it("un départ — voulu ou subi — efface la mémoire ; trois lieux, aucun oubli", () => {
    const combien = (AUTHGATE.match(/profilVergessen\(\)/g) || []).length;
    expect(combien, "SIGNED_OUT, `josan:sitzung-tot`, et le bouton Abmelden").toBeGreaterThanOrEqual(4); // définition + 3 appels
    expect(AUTHGATE).toMatch(/if \(event === "SIGNED_OUT"\) \{[\s\S]{0,400}?profilVergessen\(\)/);
  });

  it("SIX HEURES SOUS TERRE NE METTENT PAS DEHORS : un échec tardif ne démonte pas l'app", () => {
    // Le fait à tenir : entré par la mémoire, un `fehler` qui arrive en retard
    // (la requête pendante finit par se rejeter) ne renvoie pas l'homme à
    // l'écran réseau au milieu de sa saisie. Un `kein_profil`, lui, est une
    // RÉPONSE du serveur et passe.
    expect(AUTHGATE).toMatch(/if \(erg\.zustand === "fehler" && durchDenNotausgang\) return;/);
    expect(AUTHGATE).toMatch(/if \(cancel \|\| durchDenNotausgang\) return;/);
  });
});
