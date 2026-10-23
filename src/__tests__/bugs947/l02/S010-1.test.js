// ============================================================
//  BUGS-947 · L02 · S010-1 (MEDIUM)
//  UN RETOUR D'ONGLET RESSUSCITAIT UNE SESSION DÉJÀ EXPIRÉE.
//
//  LE FAIT. `AKTIVITAET_EREIGNISSE` compte `focus` et `visibilitychange`
//  comme une présence — à juste titre, c'est écrit dans `sitzungsablauf.js` :
//  « le retour sur l'onglet, voilà quelqu'un qui est là ». `SitzungsWache` y
//  branchait `merken()`, qui remettait le compteur à l'instant présent SANS
//  RIEN DEMANDER :
//
//      const merken = () => { letzte.current = jetztMs(); };
//
//  Or pendant qu'un onglet est GELÉ — un téléphone qu'on repose, un onglet
//  mis en sommeil par le navigateur — aucun battement ne tourne : personne
//  ne constate l'expiration. Au réveil, `focus` arrive AVANT le premier
//  battement et remet le compteur à zéro. La session que le délai avait
//  condamnée repart pour un tour complet. Un appareil de chantier posé toute
//  la nuit et rouvert le matin retrouve donc la session de la veille.
//
//  (Un onglet de bureau seulement BRIDÉ continue de battre environ une fois
//  par minute : lui se déconnecte bien. C'est pourquoi le défaut ne se
//  voyait pas au bureau — et c'est le piège de cette famille.)
//
//  CE QUI N'A PAS ÉTÉ FAIT, ET POURQUOI. Le rapport proposait aussi de
//  RETIRER `focus`/`visibilitychange` des gestes de présence. On ne l'a pas
//  fait : un retour sur l'onglet d'une session VIVANTE est une présence, et
//  le lui refuser rendrait le délai faux dans l'autre sens — quelqu'un qui
//  lit son écran sans toucher la souris se ferait sortir. Le geste est donc
//  LU avant d'être honoré, ce qui répare le cas gelé sans abîmer l'autre.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { praesenzGeste } from "../../../components/sitzungsPraesenz.js";
import { sitzungsLage, AKTIVITAET_EREIGNISSE, SITZUNG_FRIST_MS } from "../../../lib/sitzungsablauf.js";

const T0 = Date.parse("2026-10-15T22:40:00.000Z");   // l'appareil est posé
const FRIST = { fristMs: 20 * 60000, warnungMs: 60000 };
const min = (n) => n * 60000;

// ------------------------------------------------------------
//  ① TÉMOIN — L'ANCIEN `merken` REND LA SESSION IMMORTELLE.
// ------------------------------------------------------------
describe("① TÉMOIN — l'onglet gelé, puis rouvert : l'ancien code réarme", () => {
  it("après neuf heures de gel, l'ancien `merken` repart pour un délai COMPLET", () => {
    let letzte = T0;
    const reveil = T0 + min(9 * 60);                  // rouvert le matin

    // L'expiration EST acquise à cet instant — personne ne l'a constatée,
    // parce qu'aucun battement n'a tourné pendant le gel.
    expect(sitzungsLage(letzte, reveil, FRIST).abgelaufen,
      "le délai est passé depuis longtemps").toBe(true);

    // L'ANCIEN corps, mot pour mot : le `focus` du réveil écrase le fait.
    letzte = reveil;
    expect(sitzungsLage(letzte, reveil, FRIST).abgelaufen,
      "et la session de la veille est repartie pour vingt minutes").toBe(false);
    expect(sitzungsLage(letzte, reveil + min(19), FRIST).abgelaufen).toBe(false);
  });

  it("⭐ la règle corrigée ferme au lieu de réarmer", () => {
    const reveil = T0 + min(9 * 60);
    expect(praesenzGeste(T0, reveil, FRIST).tun).toBe("abmelden");
  });
});

// ------------------------------------------------------------
//  ② LA RÈGLE, PAR SES TROIS SORTIES.
// ------------------------------------------------------------
describe("② `praesenzGeste` — fermer, réarmer, ou ne rien savoir", () => {
  it("⭐ session expirée : on ferme, et la lecture voyage avec la décision", () => {
    const { tun, lage } = praesenzGeste(T0, T0 + min(21), FRIST);
    expect(tun).toBe("abmelden");
    expect(lage.abgelaufen).toBe(true);
    expect(lage.restSekunden, "l'écran n'a rien à recalculer").toBe(0);
  });

  it("⭐ session vivante : le geste compte, le compteur repart", () => {
    for (const ecoule of [0, 1, min(1), min(19), min(20) - 1])
      expect(praesenzGeste(T0, T0 + ecoule, FRIST).tun, `+${ecoule} ms`).toBe("erneuern");
  });

  it("la limite exacte ferme : `restMs === 0` vaut expiré", () => {
    expect(praesenzGeste(T0, T0 + min(20), FRIST).tun).toBe("abmelden");
  });

  it("un geste pendant la FENÊTRE D'AVERTISSEMENT réarme — c'est tout son objet", () => {
    const { tun, lage } = praesenzGeste(T0, T0 + min(20) - 30000, FRIST);
    expect(lage.warnt, "le bandeau est à l'écran").toBe(true);
    expect(tun, "quelqu'un est là : on ne le sort pas").toBe("erneuern");
  });

  it("on ne SAIT pas encore : aucune déconnexion, jamais (règle ①)", () => {
    // Au montage, `letzte.current` vaut `null` : la coque ne doit surtout
    // pas lire cela comme une session expirée.
    for (const rien of [null, undefined, "", "pas une heure", NaN])
      expect(praesenzGeste(rien, T0, FRIST).tun, String(rien)).toBe("nichts");
    expect(praesenzGeste(T0, null, FRIST).tun, "une heure illisible non plus").toBe("nichts");
  });

  it("une horloge qui RECULE ne ferme pas — la règle de `sitzungsablauf.js` tient", () => {
    // Un appareil qui remet son heure peut placer le dernier geste dans le
    // futur. La session est alors tenue pour fraîche, pas fermée.
    expect(praesenzGeste(T0 + min(30), T0, FRIST).tun).toBe("erneuern");
  });

  it("sans délai donné, c'est celui de la maison qui s'applique", () => {
    expect(praesenzGeste(T0, T0 + SITZUNG_FRIST_MS).tun).toBe("abmelden");
    expect(praesenzGeste(T0, T0 + SITZUNG_FRIST_MS - 1000).tun).toBe("erneuern");
  });
});

// ------------------------------------------------------------
//  ③ CHAÎNE — LA COQUE APPELLE LA RÈGLE, ET N'ÉCRASE PLUS RIEN SANS LIRE.
// ------------------------------------------------------------
describe("③ CHAÎNE — `SitzungsWache.jsx` lit avant d'honorer", () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), "src/components/SitzungsWache.jsx"), "utf8");

  it("⭐ plus un seul `merken` qui écrase le compteur sans rien demander", () => {
    expect(src).not.toMatch(/const merken = \(\) => \{ letzte\.current = jetztMs\(\); \};/);
  });

  it("le geste passe par la règle, et la déconnexion part de là", () => {
    expect(src).toContain('from "./sitzungsPraesenz.js"');
    expect(src).toContain("praesenzGeste(letzte.current, jetztDa, { fristMs, warnungMs })");
    expect(src).toContain('if (tun === "abmelden") { setLage(gelesen); abmelden(); return; }');
  });

  it("la porte reste UNIQUE, et ne s'ouvre qu'une fois", () => {
    // Le compte importe : deux chemins de déconnexion, c'est deux fois la
    // chance de la rater — ou de la jouer deux fois (leçon du 07.10).
    expect((src.match(/porte\.current\(\{ grund: "inaktiv"/g) || []).length).toBe(1);
    expect(src).toContain("if (abgemeldet.current || typeof porte.current !== \"function\") return;");
  });

  it("`focus` et `visibilitychange` RESTENT des gestes de présence", () => {
    // La réparation ne consiste pas à les retirer : un retour sur l'onglet
    // d'une session vivante est une présence.
    expect(AKTIVITAET_EREIGNISSE).toContain("focus");
    expect(AKTIVITAET_EREIGNISSE).toContain("visibilitychange");
    expect(src).toContain("for (const e of AKTIVITAET_EREIGNISSE) window.addEventListener(e, merken");
  });
});
