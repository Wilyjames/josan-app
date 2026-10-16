// ============================================================
//  BUGS-947 · L02 · S007-1 (LOW) et S007-2 (MEDIUM) — src/AuthGate.jsx
//  DEUX PHRASES QUI MENTAIENT SUR L'ÉCRAN DE CONNEXION.
//
//  S007-1 — `forgot()` vidait `err` avant la requête, jamais `info`. Après un
//  premier envoi RÉUSSI (« Falls ein Konto existiert, wurde eine E-Mail … »),
//  un second clic tombe sur le rate-limit d'auth : l'écran montrait alors les
//  DEUX phrases côte à côte. La personne qui attend son lien lit la première
//  et ne sait plus laquelle est vraie.
//
//  S007-2 — `setNewPassword()` sort GLOBALEMENT, à dessein : c'est la
//  décision de Wilfrid du 24.09, écrite dans le fichier. Qui réinitialise son
//  mot de passe l'a perdu, ou craint qu'un autre le connaisse, donc toute
//  session ouverte avec l'ANCIEN mot de passe doit tomber avec lui. Quand
//  `signOut({ scope: "global" })` est rejeté — verrou de navigateur tenu par
//  un autre onglet, réseau coupé, serveur muet — seules les lignes locales
//  tombent, et elles ne ferment QUE CET APPAREIL. Les autres appareils
//  restaient ouverts avec l'ancien mot de passe, et l'écran disait quand même
//  « Passwort gesetzt » tout court : la personne repartait en croyant avoir
//  refermé toutes les portes. Sur un chemin de sécurité, c'est le pire des
//  faux — un faux « tout est fermé ».
//
//  COMMENT CE BANC MESURE. `AuthGate` ne se monte pas ici : ce dépôt n'a ni
//  jsdom ni testing-library, et l'écran parle à Supabase. C'est la raison
//  d'être de `lib/sessionMeldungen.js`, qui le dit en tête. Le banc mesure
//  donc les deux choses mesurables, et ce sont celles qui portaient le
//  défaut : la SOURCE livrée, et le fait que la phrase neuve soit servie dans
//  les SIX langues — car une phrase d'avertissement en allemand devant un
//  Polonais n'avertit personne.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ttFor } from "../../../i18n.js";

const GATE = fs.readFileSync(path.resolve(process.cwd(), "src/AuthGate.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

const SUCCES = "Passwort gesetzt. Bitte melde dich jetzt mit deinem neuen Passwort an.";
const WARNUNG = "Passwort gesetzt. Die Abmeldung auf anderen Geräten ließ sich nicht bestätigen: dort kann noch eine Sitzung mit dem alten Passwort offen sein.";

/** Le corps d'une fonction de `AuthGate.jsx`, par son nom. */
function korpus(nom) {
  const i = GATE.indexOf(`const ${nom} = async (`);
  expect(i, `${nom} introuvable`).toBeGreaterThan(0);
  const j = GATE.indexOf("\n  };", i);
  expect(j).toBeGreaterThan(i);
  return GATE.slice(i, j);
}

// ------------------------------------------------------------
//  ① S007-1 — LES DEUX LIGNES SE VIDENT ENSEMBLE.
// ------------------------------------------------------------
describe("① S007-1 — la phrase de succès ne survit plus à l'échec suivant", () => {
  const forgot = korpus("forgot");

  it("⭐ `info` est vidé en même temps que `err`, AVANT la requête", () => {
    expect(forgot).toContain('setErr(""); setInfo(""); setBusy(true);');
  });

  it("⭐ l'ancienne ligne, qui ne vidait que `err`, a disparu", () => {
    expect(forgot).not.toMatch(/setErr\(""\); setBusy\(true\);/);
  });

  it("le nettoyage précède bien l'appel réseau — sinon il ne sert à rien", () => {
    const vide = forgot.indexOf('setInfo("")');
    // L'APPEL, pas le mot : `resetPasswordForEmail` est aussi NOMMÉ dans le
    // commentaire du 02.09, en tête de la fonction. Un premier jet de ce banc
    // comparait au commentaire et mesurait donc l'inverse de son intention.
    const appel = forgot.indexOf("await supabase.auth.resetPasswordForEmail(");
    expect(vide).toBeGreaterThan(0);
    expect(appel).toBeGreaterThan(0);
    expect(vide, "vider après l'appel laisserait la fenêtre du défaut ouverte").toBeLessThan(appel);
  });

  it("les deux sorties de `forgot` n'ont pas bougé : une erreur OU une info", () => {
    expect(forgot).toContain("if (error) setErr(anmeldeFehlerText(error));");
    expect(forgot).toContain('else setInfo(tt("Falls ein Konto existiert, wurde eine E-Mail zum Zurücksetzen gesendet."));');
  });

  it("la garde du double clic est toujours là — le défaut d'origine du 02.09", () => {
    expect(forgot).toContain("if (busy) return;");
  });
});

// ------------------------------------------------------------
//  ② S007-2 — L'ÉCHEC DE LA SORTIE GLOBALE SE DIT.
// ------------------------------------------------------------
describe("② S007-2 — un faux « tout est fermé » ne part plus", () => {
  const setNew = korpus("setNewPassword");

  it("⭐ la phrase affichée DÉPEND de `sortFehler` — c'était tout le défaut", () => {
    expect(setNew).toContain("setInfo(sortFehler");
    expect(setNew).toContain(`? tt("${WARNUNG}")`);
    expect(setNew).toContain(`: tt("${SUCCES}"));`);
  });

  it("⭐ la phrase de succès nue n'est plus la seule sortie possible", () => {
    expect(setNew).not.toMatch(/\n {4}setInfo\(tt\("Passwort gesetzt\. Bitte melde dich/);
  });

  it("la phrase d'avertissement NOMME ce qui reste ouvert, et où", () => {
    // Une alerte qui ne dit pas quoi faire est une alerte qu'on ignore.
    expect(WARNUNG).toContain("anderen Geräten");
    expect(WARNUNG).toContain("alten Passwort");
  });

  it("ce que la réparation ne devait pas toucher : la sortie reste GLOBALE", () => {
    // Décision de droit, donc celle de Wilfrid (24.09) : on ne la déplace pas
    // en réparant la phrase qui la raconte.
    expect(setNew).toContain('supabase.auth.signOut({ scope: "global" })');
    expect(setNew).toContain("if (sortFehler) absichtFallenLassen(abmeldungGewollt);");
    expect(setNew).toContain("if (sortFehler) { sitzungOertlichSchliessen(); setSession(null); }");
  });

  it("le plancher de dix caractères n'a pas bougé", () => {
    expect(setNew).toContain("if (np.length < 10)");
  });
});

// ------------------------------------------------------------
//  ③ LA PHRASE NEUVE EST SERVIE DANS LES SIX LANGUES.
//  C'est la mesure qui compte vraiment : un avertissement en allemand
//  devant un Polonais n'avertit personne. Les cinq traductions sont posées
//  dans `src/i18n.js` (`nachtraege()`), seul fichier de dictionnaire du lot
//  L02 ; `src/i18n.auto.js` est hors périmètre et la coordination y reporte
//  les mêmes valeurs — le rapport le dit.
// ------------------------------------------------------------
describe("③ l'avertissement parle les six langues de la maison", () => {
  it("⭐ chaque langue rend une phrase traduite, jamais l'allemand", () => {
    for (const l of LANGUES) {
      const trad = ttFor(l, WARNUNG);
      expect(trad, `${l} : la phrase est restée allemande`).not.toBe(WARNUNG);
      expect(trad.length, `${l} : phrase vide`).toBeGreaterThan(40);
    }
  });

  it("l'allemand est la clef elle-même — la règle de la maison", () => {
    expect(ttFor("de", WARNUNG)).toBe(WARNUNG);
  });

  it("chaque traduction porte bien les deux faits : les autres appareils, et l'ancien mot de passe", () => {
    const AUTRES = { fr: "autres appareils", en: "other devices", tr: "cihazlarda", pl: "urządzeniach", ro: "dispozitive" };
    const ANCIEN = { fr: "ancien mot de passe", en: "old password", tr: "eski şifre", pl: "starym hasłem", ro: "parola veche" };
    for (const l of LANGUES) {
      const trad = ttFor(l, WARNUNG);
      expect(trad, `${l} : les autres appareils ne sont pas nommés`).toContain(AUTRES[l]);
      expect(trad, `${l} : l'ancien mot de passe n'est pas nommé`).toContain(ANCIEN[l]);
    }
  });

  it("la phrase de succès d'origine reste traduite, elle aussi", () => {
    for (const l of LANGUES) expect(ttFor(l, SUCCES), l).not.toBe(SUCCES);
  });

  it("les deux phrases sont DISTINCTES dans chaque langue — sinon l'alerte ne s'entend pas", () => {
    for (const l of [...LANGUES, "de"]) expect(ttFor(l, WARNUNG), l).not.toBe(ttFor(l, SUCCES));
  });
});
