// ============================================================
//  HOTFIX 22.11.2026 (3) · LES FONCTIONS DU BAUKASTEN × PLANUNG NACH VERTRAG.
//  Ordre du propriétaire (22.11) : « Tu regardes toutes les options de
//  planification du Baukasten (duplizieren, Zwilling …). Est-ce que tout
//  fonctionne ? Fais une vérification. »
//
//  Les gestes en lot du Baukasten (Tag duplizieren, Team vom Vortag,
//  Übertragen, Woche kopieren, Zwilling « übernehmen ») n'écrivent pas case
//  par case : ils passent par la PORTE D'ÉCRITURE de la semaine
//  (`kontingentSchreibTor`). Ce banc joue les VRAIES fonctions du Baukasten
//  puis la porte, clé du mois éteinte et allumée.
//  Monde inventé, novembre 2026. Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { emptyBlock } from "../../woche.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { tagDuplizieren } from "../../tagDuplizieren.js";
import { teamVomVortagAnwenden, letzterTagMitTeam } from "../../vortag.js";
import { aenderungUebertragen, uebertragbares } from "../../aenderungUebertragen.js";
import { kontingentWochenMerken, _kontingentFreigabenLeeren, _kontingentRegelungLokalLeeren,
  KONTINGENT_SCHALTER, KONTINGENT_SPERRE_SCHALTER, KONTINGENT_DURCHGEHEND_SCHALTER, KONTINGENT_MONAT_SCHALTER } from "../vertragsKontingent.js";
import { kontingentSchreibTor, kontingentDurchgehendMerken, _durchgehendFuerBank } from "../kontingentDurchgehend.js";

const MINI = "Monat Testperson";   // Geringfügig 40 h / Monat → 9,2 h / Woche
const SD = { mitarbeiter: [{ id: "ma-m-1", name: MINI, vertrag: "geringfuegig_40" }] };
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const ACHT = "07:00-15:30";   // 8 h nettes
/** Un Kasten : lundi planifié avec MINI ; `mehr` = jours planifiés SANS équipe (pour Team vom Vortag). */
function kasten(mehr = []) {
  const b = emptyBlock();
  for (const d of [0, ...mehr]) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: ACHT, kunde: "Musterbahn" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? { ...leer(), funktion: "100 SI", gemeldet: MINI, maId: "ma-m-1" } : leer())) }];
  return b;
}
const woche = (tag, tagImMonat, blocks) => ({ tag, monday: new Date(2026, 10, tagImMonat).toISOString(), blocks });
const KW45 = () => woche("KW45", 2, [kasten()]);
const KW47 = (b = kasten()) => woche("KW47", 16, [b]);

let karte = {};
const AUS = () => ({ [KONTINGENT_SCHALTER]: "an", [KONTINGENT_SPERRE_SCHALTER]: "an", [KONTINGENT_DURCHGEHEND_SCHALTER]: "an" });
const AN = () => ({ ...AUS(), [KONTINGENT_MONAT_SCHALTER]: "an" });
const lage = (k, weeks) => { karte = k; kontingentDurchgehendMerken({ sd: SD, weeks, dispo: true }); kontingentWochenMerken(weeks); };
const tor = (alt, neu) => kontingentSchreibTor({ tag: neu.tag, alt, neu, sd: SD, lesen: async () => [] });

beforeEach(() => { karte = {}; schalterLeserSetzen(() => karte); _kontingentFreigabenLeeren(); _kontingentRegelungLokalLeeren(); _durchgehendFuerBank({ lesen: async () => [], sd: SD }); });
afterEach(() => { schalterLeserSetzen(null); kontingentWochenMerken(null); _kontingentFreigabenLeeren(); });

/** Les quatre gestes : chacun rend la semaine KW47 d'APRÈS (MINI lundi + mardi = 16 h). */
const GESTEN = {
  "Tag duplizieren (Mo → Di)": () => { const r = tagDuplizieren(kasten(), 0, 1); expect(r.refus).toBeUndefined(); expect(r.kopiert.personen).toBe(1); return KW47(r.block); },
  "Team vom Vortag (Di ← Mo)": () => { const b = kasten([1]); const p = letzterTagMitTeam(b, 1); expect(p).toBe(0); const r = teamVomVortagAnwenden(b, p, 1); expect(r.namen).toEqual([MINI]); return KW47(b); },
  "Übertragen (Person Mo → Di)": () => { const b = kasten([1]); const posten = uebertragbares(b, 0).team.map((x) => x.posten); expect(posten).toEqual(["person:0"]);
    const r = aenderungUebertragen(b, 0, 1, { posten }); expect(r.refus).toBeUndefined(); return KW47(r.block || b); },
};

describe("le geste écrit bien ce qu'il annonce", () => {
  for (const [name, geste] of Object.entries(GESTEN)) it(name + " : MINI est planifié le mardi, avec son identifiant", () => {
    const z = geste().blocks[0].pers[0].perDay[1];
    expect(z.gemeldet).toBe(MINI); expect(z.maId).toBe("ma-m-1"); expect(z.funktion).toBe("100 SI");
  });
});

describe("clé du mois ÉTEINTE (hier) : la 2e Schicht de la semaine est refusée par la porte", () => {
  for (const [name, geste] of Object.entries(GESTEN)) it(name, async () => {
    const neu = geste(); lage(AUS(), [KW45(), KW47()]);
    const r = await tor(KW47(), neu);
    expect(r).toContain(`${MINI}: 16,0 h / 9,2 h Vertrag`); expect(r).toContain("Einplanung gesperrt");
  });
});

describe("clé du mois ALLUMÉE : le mois est à 24 h sur 40 — le geste passe sans Freigabe", () => {
  for (const [name, geste] of Object.entries(GESTEN)) it(name, async () => {
    const neu = geste(); lage(AN(), [KW45(), KW47()]);
    expect(await tor(KW47(), neu)).toBeNull();
  });
  it("Woche kopieren → +7 Tage : la semaine neuve (aucune base) compte dans le mois ; au-delà elle est refusée et dit le mois", async () => {
    const voll = () => { let b = kasten(); for (const d of [1, 2]) b = tagDuplizieren(b, 0, d).block; return b; };   // 24 h par semaine
    const kopie = (src, tag, t) => ({ ...JSON.parse(JSON.stringify(src)), tag, monday: new Date(2026, 10, t).toISOString() });
    lage(AN(), [KW45()]);
    expect(await tor(null, kopie(KW45(), "KW46", 9))).toBeNull();                       // 8 + 8 = 16 h sur 40
    const w46 = woche("KW46", 9, [voll()]);
    lage(AN(), [KW45(), w46]);                                                          // 8 + 24 = 32 h
    const r = await tor(null, kopie(w46, "KW47", 16));                                  // + 24 = 56 h sur 40
    expect(r).toContain(`${MINI}: Woche 24,0 h · Monat 11.2026: 56,0 h / 40,0 h Vertrag (+40 %)`);
    expect(r).toContain("Einplanung gesperrt");
  });
  it("un geste qui dépasse le mois est refusé EN ENTIER et nomme le mois", async () => {
    let b = kasten(); for (const d of [1, 2, 3]) b = tagDuplizieren(b, 0, d).block;      // 32 h dans la semaine
    const vorher = woche("KW46", 9, [(() => { let x = kasten(); x = tagDuplizieren(x, 0, 1).block; return x; })()]);   // 16 h
    lage(AN(), [KW45(), vorher, KW47()]);                                               // 8 + 16 + 32 = 56 h
    const r = await tor(KW47(), KW47(b));
    expect(r).toContain("Monat 11.2026: 56,0 h / 40,0 h Vertrag");
  });
});
