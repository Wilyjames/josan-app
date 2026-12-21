// ============================================================
//  T44 · 42 FZ-14 — « les adresses de Fahrgemeinschaft ne se corrigent pas
//  pour l'avenir seulement » (D14 F5).
//
//  Le banc passe par `startpunktVon` (logic.js §5C), la porte que l'écran
//  BUREAU consomme (fgAnalyse → FahrgemeinschaftBereich). Rien n'est écrit
//  dans le panneau du salarié, qui n'est pas monté.
//  DONNÉES INVENTÉES : aucune adresse réelle, aucun nom réel.
//
//  ROUGE ATTENDU sur la base 8b2c35a640 avec le seul module d'interrupteur
//  greffé : ② — la course passée prenait la NOUVELLE adresse.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { startpunktVon } from "../../modules/fahrgemeinschaft/logic.js";
import { wohnadresseAm, adresseDatieren, adresseGiltAbSetzen, ADRESSE_GILT_AB_SCHALTER }
  from "../../modules/fahrgemeinschaft/adresseGiltAb.js";

const ALT = "Alte Gasse 1, 00001 Musterort";
const NEU = "Neue Gasse 2, 00002 Musterort";
// La fiche APRÈS une correction datée au 01.11.2026 : la nouvelle vaut à
// partir de ce jour, l'ancienne valait avant (sans date : depuis toujours).
const fiche = { id: "ma-fz14", name: "Probe Person", start: NEU,
  startAbDatum: "2026-11-01", startFrueher: [{ adresse: ALT, abDatum: null }] };
const start = (datum) => startpunktVon({ ma: fiche, name: fiche.name, datum }).adresse;

afterEach(() => adresseGiltAbSetzen(null));

describe("42 FZ-14 — une adresse corrigée ne réécrit pas le passé", () => {
  it("① AUS : rien ne bouge — toutes les courses prennent le champ courant", () => {
    adresseGiltAbSetzen(false);
    expect(start("2026-10-15")).toBe(NEU);   // la course passée, comme aujourd'hui
    expect(start("2026-11-20")).toBe(NEU);
  });

  it("② AN : la course PASSÉE garde l'ancienne adresse", () => {
    adresseGiltAbSetzen(true);
    expect(start("2026-10-15")).toBe(ALT);
    expect(start("2026-10-31")).toBe(ALT);   // la veille du jour d'effet
  });

  it("③ AN : à partir du jour d'effet, et après, c'est la nouvelle", () => {
    adresseGiltAbSetzen(true);
    expect(start("2026-11-01")).toBe(NEU);   // le jour même
    expect(start("2026-11-20")).toBe(NEU);
  });

  it("④ AN sans histoire dans la fiche : poser la clef seule ne change RIEN", () => {
    adresseGiltAbSetzen(true);
    const nue = { id: "ma-fz14b", name: "Probe Person", start: NEU };
    expect(startpunktVon({ ma: nue, name: nue.name, datum: "2026-10-15" }).adresse).toBe(NEU);
    expect(wohnadresseAm(nue, "2026-10-15")).toBe(NEU);
    expect(wohnadresseAm(nue, "")).toBe(NEU);         // sans jour : le champ courant
    expect(wohnadresseAm(null, "2026-10-15")).toBe("");
  });

  it("⑤ l'écriture datée : l'ancienne descend dans l'histoire, la nouvelle prend sa date", () => {
    adresseGiltAbSetzen(false);
    expect(adresseDatieren({ start: ALT }, NEU, "2026-11-01")).toEqual({ start: NEU });   // AUS : l'écriture d'avant
    adresseGiltAbSetzen(true);
    expect(adresseDatieren({ start: ALT }, NEU, "2026-11-01")).toEqual({
      start: NEU, startAbDatum: "2026-11-01", startFrueher: [{ adresse: ALT, abDatum: null }] });
    expect(adresseDatieren({ start: ALT }, NEU, "")).toEqual({ start: NEU });   // sans date d'effet : comme avant
    expect(adresseDatieren({ start: NEU }, NEU, "2026-11-01"))
      .toEqual({ start: NEU, startAbDatum: "2026-11-01" });   // la même adresse ne crée pas d'histoire
    // une seconde correction : l'histoire s'empile, dans l'ordre
    const apres = adresseDatieren(fiche, "Dritte Gasse 3, 00003 Musterort", "2026-12-01");
    expect(apres.startFrueher).toEqual([{ adresse: ALT, abDatum: null }, { adresse: NEU, abDatum: "2026-11-01" }]);
    expect(wohnadresseAm({ ...fiche, ...apres }, "2026-11-15")).toBe(NEU);
    expect(wohnadresseAm({ ...fiche, ...apres }, "2026-10-15")).toBe(ALT);
  });

  it("⑥ carte absente ou illisible : AUS, et la clef porte son nom", () => {
    adresseGiltAbSetzen(null);
    expect(ADRESSE_GILT_AB_SCHALTER).toBe("fahrgemeinschaft:adresse_gilt_ab");
    expect(start("2026-10-15")).toBe(NEU);
    expect(adresseDatieren({ start: ALT }, NEU, "2026-11-01")).toEqual({ start: NEU });
  });
});
