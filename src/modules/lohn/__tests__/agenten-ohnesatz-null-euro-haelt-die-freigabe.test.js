// ============================================================
//  06.09.2026 — « LA FREIGABE DU LOHN NE LIT PAS LE BLOQUEUR
//  `lohnBlocker.ohneSatz` DU PRÜFASSISTENT ».
//
//  Découvert par l'agent du Vert, écrit sous les décisions 32 à 44 :
//  « la Freigabe du Lohn ne lit pas le bloqueur `lohnBlocker.ohneSatz` du
//  Prüfassistent — une Schicht à 0 € doit bloquer la Freigabe comme une
//  Klärung ouverte (décision de forme : même garde, même phrase qui nomme
//  l'homme). » (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, dernier
//  paragraphe.)
//
//  CE QUI ÉTAIT LÀ. `lohnBlocker` compte deux choses avant qu'un mois puisse se
//  fermer : les anomalies graves, et les `ohneSatz` — les vacations payées ZÉRO
//  euro, « un nom planifié qui ne correspond à personne dans les Stammdaten ».
//  C'est le premier constat de S08 : « Piotr Kowal · 54,00 h · 0,00 € · kein
//  Stundensatz hinterlegt ». Le MONATSABSCHLUSS l'écoutait ; la FREIGABE — le
//  geste par lequel l'argent d'UN homme part en Lohnbuchhaltung — ne l'a jamais
//  lu. On pouvait donc déclarer « libérée » une paie de 54 heures à 0,00 €.
//
//  LA FORME EST CELLE DE LNS-L01, et c'est ce que la décision demande : une
//  seule autorité sur le FAIT (le Prüfassistent, jamais un second comptage à la
//  porte), une phrase de refus qui NOMME l'homme, un refus qui ne retire aucun
//  euro, ne touche pas au calcul et ne laisse ni ligne, ni verrou, ni cloche —
//  et une reprise de Freigabe toujours possible.
//
//  UNE DIFFÉRENCE ASSUMÉE AVEC LA KLÄRUNG : celle-ci tient le MOIS (le bandeau
//  de l'écran nomme tous ses cas) ; le zéro euro tient CELUI dont la ligne est
//  fausse. Libérer les autres hommes du même mois reste juste.
//
//  À BLANC : magasin en mémoire (MEM/DEMO), cloches interceptées, aucune base,
//  aucun réseau, aucun écran.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat, rund2 } from "../logic.js";
import { lohnBlocker } from "../pruefassistent.js";

globalThis.__glockenOS = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenOS.push(n); return n; },
    zurueckziehen: async () => {} } };
});
const { lohnRepository, istFreigegeben, FREIGEGEBEN,
  lohnOhneSatzSperrText, lohnZeilenVon } = await import("../repository.js");

const MONAT = "2026-09";
const OHNE = { id: "ma-os-piotr", name: "P-OS-PIOTR", personalnr: "P-5401",
  steuerklasse: 1, vertrag: "vollzeit_168" };
const MIT = { id: "ma-os-marek", name: "P-OS-MAREK", personalnr: "P-5402",
  steuerklasse: 1, vertrag: "vollzeit_168" };
/** Piotr n'a AUCUN taux — c'est exactement le sol de S08. Marek en a un. */
const SD = { mitarbeiter: [OHNE, MIT], loehne: { [MIT.id]: { std: 16.5 } } };

const schicht = (name, tag) => ({
  id: `os-${name}-${tag}`, date: new Date(2026, 8, tag), name, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00", status: "",
  wirk: statusWirkung(""),
});
const EINS = [schicht(OHNE.name, 7), schicht(OHNE.name, 8), schicht(MIT.name, 7)];
const RES = () => berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: {}, monat: MONAT });

const frei = (ma, extra = {}) => lohnRepository.freigeben({
  monat: MONAT, mitarbeiterId: ma.id, name: ma.name,
  akteur: "Irina", drole: "lohn", lohnRes: RES(), ...extra });

const glocken = () => globalThis.__glockenOS.filter((g) => g.typ === "lohn_freigabe");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenOS.length = 0;
  setActiveLang("de");
  queryClient.clear();
});

// ------------------------------------------------------------
//  ① LE SOL — le mois porte bien une ligne à zéro euro
// ------------------------------------------------------------
describe("ohneSatz ① · le sol de S08, mesuré par la porte de la paie", () => {
  it("Piotr : 15,00 h, 0,00 € et deux Schichten sans taux ; Marek est payé", () => {
    const res = RES();
    const p = res.rows.find((r) => r.name === OHNE.name);
    const m = res.rows.find((r) => r.name === MIT.name);
    expect(p.ohneSatz, "deux vacations qui ne trouvent aucun taux").toBe(2);
    expect(rund2(p.brutto), "…donc zéro euro").toBe(0);
    expect(m.ohneSatz, "Marek, lui, a son taux").toBe(0);
    expect(rund2(m.brutto)).toBe(123.75);
    // L'autorité du fait, celle que la porte DEMANDE et ne recompte pas.
    expect(lohnBlocker(res).ohneSatz).toBe(2);
    expect(lohnBlocker(res).namen).toContain(OHNE.name);
  });
});

// ------------------------------------------------------------
//  ② LE VERROU — ET IL NOMME L'HOMME
// ------------------------------------------------------------
describe("ohneSatz ② · une Schicht à 0 € BLOQUE la Freigabe", () => {
  it("la porte refuse, et le motif nomme l'homme", async () => {
    const sperre = await lohnRepository.ohneSatzSperre({
      lohnRes: RES(), mitarbeiterId: OHNE.id, name: OHNE.name });
    expect(sperre, "un texte, pas un silence").toBeTruthy();
    expect(sperre).toContain(OHNE.name);
    expect(sperre, "et il dit combien de vacations sont en cause").toContain("2×");
    await expect(frei(OHNE)).rejects.toThrow(/ohne Stundensatz/);
  });

  it("le geste refusé ne laisse RIEN : ni ligne, ni verrou, ni cloche", async () => {
    await expect(frei(OHNE)).rejects.toThrow(/ohne Stundensatz/);
    expect(istFreigegeben(await lohnRepository.freigaben(), MONAT, OHNE.id),
      "l'argent n'est pas parti").toBe(false);
    expect(await lohnRepository.freigabeSperre({ monat: MONAT, mitarbeiterId: OHNE.id })).toBeNull();
    expect(glocken(), "et le Mitarbeiter n'a rien reçu").toHaveLength(0);
  });

  it("le verrou est PAR HOMME : Marek se libère quand même", async () => {
    await expect(frei(OHNE)).rejects.toThrow(/ohne Stundensatz/);
    const r = await frei(MIT);
    expect(r.status).toBe(FREIGEGEBEN);
    expect(istFreigegeben(await lohnRepository.freigaben(), MONAT, MIT.id)).toBe(true);
    expect(glocken(), "une seule cloche, la sienne").toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ③ LA GARDE NE MORD PAS DANS LE VIDE
// ------------------------------------------------------------
describe("ohneSatz ③ · elle ne bloque jamais sans raison", () => {
  it("un mois où tout le monde a son taux se libère comme avant", async () => {
    const sd = { ...SD, loehne: { [MIT.id]: { std: 16.5 }, [OHNE.id]: { std: 15 } } };
    const res = berechneLohnMonat({ einsaetze: EINS, sd, konfig: {}, monat: MONAT });
    expect(lohnBlocker(res).ohneSatz, "S08 à 09:12 : le blocage passe de 1 à 0").toBe(0);
    expect(await lohnRepository.ohneSatzSperre({
      lohnRes: res, mitarbeiterId: OHNE.id, name: OHNE.name })).toBeNull();
    const r = await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: OHNE.id,
      name: OHNE.name, akteur: "Irina", drole: "lohn", lohnRes: res });
    expect(r.status).toBe(FREIGEGEBEN);
  });

  it("un homme SANS ligne dans ce mois n'est jugé sur rien", async () => {
    expect(await lohnRepository.ohneSatzSperre({
      lohnRes: RES(), mitarbeiterId: "ma-os-inconnu", name: "P-OS-NIEMAND" })).toBeNull();
  });

  it("sans mois calculé, la garde se tait — comme `dokumentSperre` devant un magasin muet", async () => {
    expect(await lohnRepository.ohneSatzSperre({})).toBeNull();
    expect(await lohnRepository.ohneSatzSperre({ lohnRes: null, mitarbeiterId: OHNE.id })).toBeNull();
    // …et la porte, elle, laisse alors passer : une garde qui ne SAIT pas ne
    // fabrique pas un refus (elle ne fabrique pas non plus de permission —
    // les quatre autres gardes restent devant elle).
    const r = await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: OHNE.id,
      name: OHNE.name, akteur: "Irina", drole: "lohn" });
    expect(r.status).toBe(FREIGEGEBEN);
  });

  it("REPRENDRE une Freigabe reste possible — retirer n'est pas accorder", async () => {
    await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: OHNE.id,
      name: OHNE.name, akteur: "Irina", drole: "lohn" });
    const r = await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: OHNE.id,
      grund: "Stundensatz fehlt noch", akteur: "Irina", drole: "lohn" });
    expect(r.status).toBe("zurückgenommen");
    // …et la re-donner bute de nouveau sur le zéro euro.
    await expect(frei(OHNE)).rejects.toThrow(/ohne Stundensatz/);
  });
});

// ------------------------------------------------------------
//  ④ UNE SEULE AUTORITÉ, UNE SEULE PHRASE
// ------------------------------------------------------------
describe("ohneSatz ④ · une seule autorité sur le fait, une seule phrase sur le refus", () => {
  it("la porte ne recompte rien : elle passe les lignes de CET homme au Prüfassistent", () => {
    const res = RES();
    const zeilen = lohnZeilenVon(res, OHNE.id, OHNE.name);
    expect(zeilen, "une ligne, la sienne").toHaveLength(1);
    expect(lohnBlocker({ rows: zeilen }).ohneSatz).toBe(2);
    expect(lohnZeilenVon(res, MIT.id, MIT.name).map((r) => r.name)).toEqual([MIT.name]);
    // L'identité d'abord (« deux Müller ne partagent pas une Freigabe »), le
    // nom ensuite — une ligne orpheline n'a pas de `maId`.
    expect(lohnZeilenVon(res, null, OHNE.name)).toHaveLength(1);
    expect(lohnZeilenVon(res, "ma-os-piotr", null)).toHaveLength(1);
  });

  it("le motif se compose du nom et du compte, comme celui de la Klärung", () => {
    expect(lohnOhneSatzSperrText([OHNE.name], 2)).toContain(OHNE.name);
    expect(lohnOhneSatzSperrText([OHNE.name], 2)).toContain("2×");
    expect(lohnOhneSatzSperrText(["A", "B"], 3), "deux hommes, deux noms").toContain("A, B");
  });
});
