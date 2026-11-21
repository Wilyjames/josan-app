// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, lot tank-kollision-text) — LE TEXTE INTERNE « Kollision (veraltet): state:fuelreq »
//  NE SE MONTRE PLUS AU MITARBEITER.
//
//  MESURE (b) du n°66 : quand la lecture est tombée (poste hors ligne, miroir périmé), les portes du Mitarbeiter
//  sur state:fuelreq lèvent l'erreur de la garde n°428 (lib/storage.js, sSet). Les écrans Tank la passaient telle
//  quelle au toast (`toast(err.message, "err")`) : une clé de magasin à l'écran, aucune consigne.
//  Pour « Beleg verloren » la saisie est pourtant GARDÉE dans la file et posée au retour du réseau : l'écran
//  annonçait un échec. Texte seul : aucun chemin d'écriture ne change. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";

const lies = (f) => readFileSync(fileURLToPath(new URL("../../modules/" + f, import.meta.url)), "utf8");
const kollision = () => Object.assign(new Error("Kollision (veraltet): state:fuelreq"), { kollision: true });
const helfer = () => import("../../modules/kraftstoff/tankFehlerText.js");
const zeile = (mehr) => [{ key: "state:fuelreq", grund: "kollision", ts: 1, ...mehr }];

describe("NUIT 21.11 · Tank — le toast d'une Kollision ne montre plus la clé du magasin", () => {
  let M;
  beforeEach(async () => { M = await helfer(); });
  it("une Kollision (drapeau) : phrase en clair, tutoiement, sans « Kollision », sans « state: »", () => {
    const [text, art] = M.tankFehlerMeldung(kollision(), {}, () => []);
    expect(text).toBe(M.TANK_GEAENDERT_TEXT);
    expect(text).not.toMatch(/Kollision|veraltet|state:|fuelreq/);
    expect(text).toMatch(/\bdu\b|\bdeine\b/); expect(text).not.toMatch(/\bSie\b|\bIhre\b/);
    expect(art).toBe("err");
  });
  it("le texte seul suffit (drapeau perdu en route)", () => {
    expect(M.tankFehlerMeldung(new Error("Kollision (veraltet): state:fuelreq"), {}, () => [])[0]).toBe(M.TANK_GEAENDERT_TEXT);
  });
  it("« Beleg verloren » GARDÉ dans la file (grund kollision, pas garé) : la phrase d'attente de la maison, toast neutre", () => {
    expect(M.tankFehlerMeldung(kollision(), { gehaltenMoeglich: true }, () => zeile())).toEqual([WARTET_TEXT]);
  });
  it("« Beleg verloren » : file vide, saisie garée, autre clé ou autre grund → pas de promesse, la phrase générale", () => {
    for (const f of [[], zeile({ wartetAufBestaetigung: true }), zeile({ key: "state:conf2" }), zeile({ grund: "verweigert" })])
      expect(M.tankFehlerMeldung(kollision(), { gehaltenMoeglich: true }, () => f)).toEqual([M.TANK_GEAENDERT_TEXT, "err"]);
    expect(M.tankFehlerMeldung(kollision(), { gehaltenMoeglich: true }, () => { throw new Error("x"); })).toEqual([M.TANK_GEAENDERT_TEXT, "err"]);
  });
  it("les autres portes ne promettent jamais l'envoi, même avec une file (le serveur peut refuser au retour)", () => {
    expect(M.tankFehlerMeldung(kollision(), {}, () => zeile())).toEqual([M.TANK_GEAENDERT_TEXT, "err"]);
  });
  it("témoin : toute autre erreur garde sa phrase, en toast d'erreur — l'appel d'hier", () => {
    for (const m of ["Anfrage bereits bearbeitet — sie wird nicht mehr zurückgezogen", "Zu dieser Anfrage fehlt kein Beleg", "Failed to fetch"])
      expect(M.tankFehlerMeldung(new Error(m), { gehaltenMoeglich: true }, () => zeile())).toEqual([m, "err"]);
    expect(M.tankFehlerMeldung(null, {}, () => [])).toEqual([undefined, "err"]);
  });
  it("« Ohne Anfrage getankt » (uebersetzt) : une erreur qui n'est pas une Kollision passe par tt(), comme hier ; les autres portes non", () => {
    const tt = (s) => "tt<" + s + ">";
    expect(M.tankFehlerMeldung(new Error("Betrag angeben"), { uebersetzt: true }, () => [], tt)).toEqual(["tt<Betrag angeben>", "err"]);
    expect(M.tankFehlerMeldung(new Error("Betrag angeben"), {}, () => [], tt)).toEqual(["Betrag angeben", "err"]);
    expect(M.tankFehlerMeldung(kollision(), { uebersetzt: true }, () => [], tt)).toEqual([M.TANK_GEAENDERT_TEXT, "err"]);
  });
});

describe("NUIT 21.11 · Tank — les cinq portes d'écriture du Mitarbeiter passent par la phrase", () => {
  const NACH = lies("maB3/TankNachtraeglich.jsx"), BELEG = lies("maB3/TankBlattBeleg.jsx"), MEINE = lies("kraftstoff/components/MeineAnfragen.jsx");
  const nach = (q, anker) => q.slice(q.indexOf(anker));
  const faenger = (q, anker) => /catch \(err\) \{[^\n]*/.exec(nach(q, anker))[0];
  it("TankNachtraeglich : « Ohne Anfrage getankt » (einreichen) et les trois gestes (korrigieren, zurückziehen, Beleg verloren)", () => {
    expect(faenger(NACH, "await einreichen(")).toMatch(/tankFehlerMeldung\(err, \{ uebersetzt: true \}\)/);
    expect(faenger(NACH, "const tun = async")).toMatch(/tankFehlerMeldung\(err, \{ gehaltenMoeglich: verlust \}\)/);
    expect(NACH).toMatch(/repo\.belegVerlustMelden\([^\n]*, true\);/);
    expect(NACH).not.toMatch(/repo\.anfrage(Korrigieren|Zurueckziehen)\([^\n]*, true\);/);
  });
  it("TankBlattBeleg : Beleg senden / nachreichen", () => { expect(faenger(BELEG, "await onErgaenzen(")).toMatch(/tankFehlerMeldung\(err\)/); });
  it("MeineAnfragen : Beleg senden et Beleg nachreichen", () => {
    expect(faenger(MEINE, "await onEinreichen(")).toMatch(/tankFehlerMeldung\(err\)/);
    expect(faenger(MEINE, "await onErgaenzen(")).toMatch(/tankFehlerMeldung\(err\)/);
  });
  it("témoin : les erreurs de FICHIER (prepFile) gardent leur toast d'hier", () => {
    expect(NACH).toContain('catch (err) { toast && toast(err.message, "err"); }');
  });
});
