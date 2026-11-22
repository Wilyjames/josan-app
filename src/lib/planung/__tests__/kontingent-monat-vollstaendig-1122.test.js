// ============================================================
//  HOTFIX 22.11.2026 (8) · LE MOIS EST COMPTÉ EN ENTIER À LA PORTE D'ÉCRITURE.
//  Ordre du propriétaire (22.11) : « Fais-moi un travail complet, je ne veux pas voir de limites. »
//  Limite levée : le mois ne comptait que les semaines que l'app avait déjà chargées (les premières
//  secondes après l'ouverture, ou une semaine d'archive) — un dépassement pouvait passer sans Freigabe.
//  Sous la clé du mois : avant de juger, la porte d'écriture lit les semaines du mois que la page
//  n'a pas (`kontingentMonatSichern`), une lecture groupée, gardée 2 minutes. Lecture tombée : la
//  porte juge avec ce qu'elle connaît (jamais un blocage inventé).
//  Données inventées, novembre 2026 (lundis 2, 9, 16, 23, 30).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { emptyBlock } from "../../woche.js";
import { weekTagFor } from "../../dates.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { kontingentWochenMerken, _kontingentFreigabenLeeren, _kontingentRegelungLokalLeeren,
  KONTINGENT_SCHALTER, KONTINGENT_SPERRE_SCHALTER, KONTINGENT_DURCHGEHEND_SCHALTER, KONTINGENT_MONAT_SCHALTER } from "../vertragsKontingent.js";
import { kontingentSchreibTor, kontingentDurchgehendMerken, kontingentMonatSichern, kontingentMonateVorladen, kontingentWocheSperre, monatsWochenTags, _durchgehendFuerBank } from "../kontingentDurchgehend.js";

const MINI = "Monat Testperson";   // Geringfügig 40 h / Monat
const SD = { mitarbeiter: [{ id: "ma-m-1", name: MINI, vertrag: "geringfuegig_40" }] };
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const MO = (t) => new Date(2026, 10, t);
/** Une semaine : MINI planifié `n` jours de 8 h à partir du lundi. */
function woche(t, n) {
  const b = emptyBlock();
  for (let d = 0; d < n; d++) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:30", kunde: "Musterbahn" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d < n ? { ...leer(), funktion: "100 SI", gemeldet: MINI, maId: "ma-m-1" } : leer())) }];
  return { tag: weekTagFor(MO(t)), monday: MO(t).toISOString(), blocks: [b] };
}
const BASIS = { [KONTINGENT_SCHALTER]: "an", [KONTINGENT_SPERRE_SCHALTER]: "an", [KONTINGENT_DURCHGEHEND_SCHALTER]: "an" };
const AN = { ...BASIS, [KONTINGENT_MONAT_SCHALTER]: "an" };
let karte = {}; let gelesen = [];
/** Le serveur : KW45 et KW46 à 16 h chacune (que la page n'a PAS chargées). */
const SERVER = () => new Map([[weekTagFor(MO(2)), woche(2, 2)], [weekTagFor(MO(9)), woche(9, 2)]]);
const bank = (server = SERVER(), kaputt = false) => _durchgehendFuerBank({ lesen: async () => [], sd: SD,
  wochenLesen: async (tags) => { gelesen.push([...tags]); if (kaputt) throw new Error("kaputt"); return tags.map((t) => server.get(t) || null); } });
const lage = (k, weeks) => { karte = k; kontingentDurchgehendMerken({ sd: SD, weeks, dispo: true }); kontingentWochenMerken(weeks); };
beforeEach(() => { karte = {}; gelesen = []; schalterLeserSetzen(() => karte); _kontingentFreigabenLeeren(); _kontingentRegelungLokalLeeren(); bank(); });
afterEach(() => { schalterLeserSetzen(null); kontingentWochenMerken(null); _durchgehendFuerBank({}); kontingentDurchgehendMerken({ sd: null, weeks: null, dispo: true }); });

describe("les semaines d'un mois", () => {
  it("toutes les semaines qui touchent les mois de la semaine jugée (novembre 2026 : six, du 26.10 au 30.11)", () => {
    expect(monatsWochenTags(woche(16, 1))).toEqual([new Date(2026, 9, 26), MO(2), MO(9), MO(16), MO(23), MO(30)].map(weekTagFor));
    expect(monatsWochenTags({ tag: "x", monday: "kaputt", blocks: [] })).toEqual([]);
  });
});

describe("la porte lit les semaines du mois que la page n'a pas", () => {
  const alt = () => woche(16, 0), neu = () => woche(16, 2);   // KW47 : + 16 h
  it("clé ALLUMÉE : avec KW45 et KW46 du serveur le mois est à 48 h sur 40 → refusé ; UNE lecture groupée, des semaines manquantes seulement", async () => {
    lage(AN, [alt()]);
    const r = await kontingentSchreibTor({ tag: neu().tag, alt: alt(), neu: neu(), sd: SD, lesen: async () => [] });
    expect(r).toContain("Monat 11.2026: 48,0 h / 40,0 h Vertrag (+20 %)");
    expect(gelesen).toHaveLength(1);
    expect(gelesen[0]).not.toContain(neu().tag);
    expect(gelesen[0]).toContain(weekTagFor(MO(2)));
    await kontingentSchreibTor({ tag: neu().tag, alt: alt(), neu: neu(), sd: SD, lesen: async () => [] });
    expect(gelesen).toHaveLength(1);   // gardé : pas de seconde lecture tout de suite
  });
  it("TÉMOIN : sans ces semaines au serveur (mois à 16 h) → passe", async () => {
    bank(new Map()); lage(AN, [alt()]);
    expect(await kontingentSchreibTor({ tag: neu().tag, alt: alt(), neu: neu(), sd: SD, lesen: async () => [] })).toBeNull();
  });
  it("TÉMOIN : une semaine que la page a déjà n'est pas relue, et c'est la version de la page qui compte", async () => {
    lage(AN, [alt(), woche(2, 0), woche(9, 0)]);   // la page tient KW45 et KW46 VIDES (plus récentes que le serveur du banc)
    expect(await kontingentSchreibTor({ tag: neu().tag, alt: alt(), neu: neu(), sd: SD, lesen: async () => [] })).toBeNull();
    expect(gelesen.flat()).not.toContain(weekTagFor(MO(2)));
  });
  it("lecture tombée : la porte juge avec ce qu'elle connaît (jamais un blocage inventé)", async () => {
    bank(SERVER(), true); lage(AN, [alt()]);
    expect(await kontingentSchreibTor({ tag: neu().tag, alt: alt(), neu: neu(), sd: SD, lesen: async () => [] })).toBeNull();
  });
  it("clé ÉTEINTE : aucune lecture (l'app d'hier)", async () => {
    lage(BASIS, [alt()]);
    await kontingentSchreibTor({ tag: neu().tag, alt: alt(), neu: neu(), sd: SD, lesen: async () => [] });
    expect(await kontingentMonatSichern(neu())).toBe(0);
    expect(gelesen).toEqual([]);
  });
});

describe("l'écran précharge les semaines du mois (la pastille et les jugements de l'écran comptent le mois entier)", () => {
  it("clé ALLUMÉE : à l'arrivée des semaines de la page, une lecture groupée ; ensuite le jugement de l'écran voit 48 h sur 40", async () => {
    lage(AN, [woche(16, 0)]);                       // `lage` appelle kontingentDurchgehendMerken → préchargement lancé
    await kontingentMonateVorladen();               // déjà en vol : rien de plus
    await new Promise((r) => setTimeout(r, 0));
    expect(gelesen).toHaveLength(1);
    expect(kontingentWocheSperre({ alt: woche(16, 0), neu: woche(16, 2), sd: SD })).toContain("Monat 11.2026: 48,0 h / 40,0 h Vertrag");
  });
  it("clé ÉTEINTE, ou compte Mitarbeiter : aucune lecture", async () => {
    lage(BASIS, [woche(16, 0)]); await new Promise((r) => setTimeout(r, 0));
    karte = AN; kontingentDurchgehendMerken({ sd: SD, weeks: [woche(16, 0)], dispo: false }); await new Promise((r) => setTimeout(r, 0));
    expect(gelesen).toEqual([]);
  });
});
