// ============================================================
//  S05 · L'AU QUI ARRIVE — LA MAISON RÉCLAMAIT, ELLE N'ACCUSAIT PAS
//  RÉCEPTION.
//
//  MESURÉ (lecture du code, rendu S05 du 05.09.2026). `AbwesenheitWaechter`
//  sonne à 3, 7 et 14 jours (« AU-Bescheinigung seit zwei Wochen offen »,
//  `an: "dispo:" + rolle`), et `raeumeAuf({praefix:"au-fehlt:"})` retire la
//  relance dès que la pièce est là. Mais l'ARRIVÉE elle-même ne se disait à
//  personne : `nachreichen` écrivait le fichier, l'Antrag et la ligne de
//  Verlauf `au_nachgereicht` — et pas une cloche. La cloche du bureau passait
//  donc d'un rappel à RIEN, et qui n'avait pas ce dossier en main ne savait
//  pas que le papier était entré.
//
//  CE QUE LE SCÉNARIO EXIGE. Impact attendu, ligne Notifications :
//  « cloche `verwaltung` à la réception de l'AU · "AU eingegangen · Piotr
//  Kowal · 11.09" ». Signature d'échec, mot pour mot : « aucune cloche chez
//  la Verwaltung ».
//
//  LA FORME. Id DÉTERMINISTE (`au-eingegangen:<antragId>`), comme toutes les
//  sentinelles de la maison : la seconde main qui déposerait la même pièce
//  REMPLACE au lieu d'empiler — et la porte du n°119 (`mitAuNachgereicht`,
//  A6 la répétition) a de toute façon déjà refusé le second dépôt.
//  Priorité `info` : c'est un accusé de réception, pas une alarme. Le
//  contraire — `wichtig` — userait le mot pour les jours où il compte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitAuNachgereicht, auNachreichenFehler } from "../logic.js";

const lies = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const VIEW = lies("../components/AbwesenheitenView.jsx");
// Le bloc qui dépose la pièce — la cloche doit vivre LÀ, pas ailleurs.
// (La borne de fin est la fermeture de la fonction, pas un `return (` du JSX :
// ce fichier en porte plusieurs, et le premier vient AVANT.)
const DEBUT = VIEW.indexOf("const nachreichen = async");
const NACHREICHEN = VIEW.slice(DEBUT, VIEW.indexOf("\n  };", DEBUT + 20));

describe("S05 ① — la cloche part, et elle part à la Verwaltung", () => {
  it("`notificationsRepository.sende` est appelé dans le dépôt de l'AU", () => {
    expect(NACHREICHEN).toMatch(/notificationsRepository\.sende\(\{/);
    expect(NACHREICHEN).toMatch(/an: "dispo:verwaltung"/);
  });

  it("le module est bien importé — une cloche non importée ne sonne pas", () => {
    expect(VIEW).toMatch(/import \{ notificationsRepository \} from "\.\.\/\.\.\/notifications\/repository\.js"/);
  });

  it("elle porte son type et son titre : « AU eingegangen »", () => {
    expect(NACHREICHEN).toMatch(/typ: "au_eingegangen"/);
    expect(NACHREICHEN).toMatch(/titel: "AU eingegangen"/);
  });

  it("le texte dit LE FAIT : QUI et QUAND, pas seulement « eine AU »", () => {
    // « Piotr Kowal · 11.09 » — un nom et une date, sinon la cloche oblige à
    // rouvrir l'écran pour savoir de qui on parle.
    expect(NACHREICHEN).toMatch(/text: `\$\{f\.name \|\| "—"\} · \$\{tagLabel\(f\.von\)\}/);
  });

  it("l'id est DÉTERMINISTE — on remplace, on n'empile pas", () => {
    expect(NACHREICHEN).toMatch(/id: "au-eingegangen:" \+ f\.id/);
  });

  it("elle mène quelque part : `ziel` ouvre l'écran des Abwesenheiten", () => {
    // A5 (`sicheresZiel`) : jamais de clic mort.
    expect(NACHREICHEN).toMatch(/ziel: \{ view: "abwesenheiten" \}/);
  });

  it("c'est un accusé de réception, pas une alarme", () => {
    expect(NACHREICHEN).toMatch(/prioritaet: "info"/);
  });

  it("la cloche ne peut pas faire échouer le dépôt (elle est rattrapée)", () => {
    // n°119 : l'écriture rend son verdict AVANT toute conséquence. Une cloche
    // qui casse ne doit pas défaire un fichier déjà enregistré.
    const i = NACHREICHEN.indexOf("au-eingegangen:");
    expect(NACHREICHEN.slice(i)).toMatch(/\}\)\.catch\(\(e\) => console\.warn\("\[au\] Glocke", e\)\)/);
  });

  it("elle sonne APRÈS l'écriture réussie, jamais avant", () => {
    const iOk = NACHREICHEN.indexOf("if (!ok) { setBusy(\"\"); return; }");
    const iGlocke = NACHREICHEN.indexOf("au-eingegangen:");
    expect(iOk).toBeGreaterThan(0);
    expect(iGlocke).toBeGreaterThan(iOk);
  });
});

describe("S05 ② — les portes voisines n'ont pas bougé", () => {
  it("la ligne de Verlauf `au_nachgereicht` est toujours écrite", () => {
    expect(NACHREICHEN).toMatch(/aktion: "au_nachgereicht"/);
    expect(NACHREICHEN).toMatch(/dateien: \[fileId\]/);
  });

  it("le second dépôt reste refusé — une AU déjà là est un fait acquis", () => {
    const liste = [{ id: "a1", typ: "krank", name: "P-KETTE Piotr",
      von: "2026-09-11", bis: "2026-09-11" }];
    const eins = mitAuNachgereicht(liste, "a1",
      { fileId: "f1", fname: "AU.pdf", akteur: "P-KETTE Anja", jetzt: "2026-09-11T09:34:00.000Z" });
    expect(eins[0].fileId).toBe("f1");
    expect(eins[0].auNachgereicht.von).toBe("P-KETTE Anja");
    // la deuxième pièce ne remplace pas la première
    expect(auNachreichenFehler(eins[0], { fileId: "f2" })).toBeTruthy();
    const zwei = mitAuNachgereicht(eins, "a1", { fileId: "f2", fname: "AU2.pdf" });
    expect(zwei[0].fileId).toBe("f1");
    expect(zwei[0].fname).toBe("AU.pdf");
  });
});
