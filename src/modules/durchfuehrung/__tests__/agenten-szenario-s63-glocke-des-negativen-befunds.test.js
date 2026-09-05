// ============================================================
//  S63 — « Die Glocke des negativen Befunds, in der Sprache des Lesers »
//  Banc du correcteur, 05.09.2026. Rejeu de terrain :
//  docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, l.2433.
//
//  CE QUE LE MESUREUR A RENDU (2026-09-05/63.json) : ROUGE, l'acte central
//  jamais joué — le garde des documents (`darfEingeplantWerden`) a refusé de
//  mettre en équipe une Mitarbeiterin créée sans dossier, et six cellules du
//  tableau d'impact sont restées « non lues ». Ce refus-là est la maison qui
//  fonctionne : il n'y a rien à réparer de ce côté (voir `notes` du rendu).
//
//  CE QUE LE CODE, LUI, RENDAIT FAUX — mesuré ici, pas à l'écran :
//   ① la cloche du constat négatif partait `wichtig`. S63 exige `kritisch`
//      avec « action `bestaetigen` exigée ». Le rang commande le devoir :
//      `aktionenFuer` n'arme l'accusé de lecture obligatoire que sur
//      `kritisch` (§5), et `zaehleUngelesen` ne garde au badge que celle-là.
//   ② son texte était ASSEMBLÉ à l'écriture : Ionuț (`ro`) lisait la langue
//      de Nina (`de`). La cellule « Notifications (langue) » du tableau dit
//      l'inverse mot pour mot : « le texte suit la langue du LECTEUR ».
//   ③ la troisième cloche du scénario — l'`info` de celle qui ÉTAIT là —
//      n'était émise par personne.
//   ④ « l'équipage FG-4103-0915 tombe à kein Fahrer » : la Fahrgemeinschaft
//      savait nommer un conducteur manquant, mais un seul fait l'appelait
//      (l'homme QUITTE la maison). L'homme qui n'est PAS VENU laissait ses
//      deux passagers devant un trajet qui désignait encore un conducteur.
//
//  Et ce que ce banc surveille SURTOUT : que rien de tout cela n'ait coûté
//  un octet au texte plat allemand, dont deux bancs voisins (n°183 et
//  `agenten-finition-i18n-glocke-nicht-durchgefuehrt` ② ③) figent le rendu.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { durchfuehrungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { aktionenFuer, zaehleUngelesen } from "../../notifications/logic.js";
import { textAusTeilen } from "../../notifications/ereignisse.js";
import { FAHRG_KEY, FAHRGN_KEY } from "../../fahrgemeinschaft/repository.js";
import { setActiveLang, ttFor } from "../../../i18n.js";

const TAG = "14.09-20.09.26";
const SCHICHT_ION = "b0:t1:p0";
const SCHICHT_AYS = "b0:t1:p1";
const ION = "P-KETTE-S63-IONUT";
const AYS = "P-KETTE-S63-AYSE";
const DATUM = "2026-09-15";
const BAUSTELLE = "P-4103 Frankfurt Ost Gleis 7";

const basis = {
  tag: TAG, akteur: "Nina Brandt", baustelle: BAUSTELLE,
  datumLabel: "Di 15.09.26", schichtDatum: DATUM,
};
const negativ = { ...basis, name: "Ionuț Marinescu", maId: ION,
  schichtKey: SCHICHT_ION, status: "nicht_durchgefuehrt", grundId: "krank" };
const positiv = { ...basis, name: "Ayşe Demir", maId: AYS,
  schichtKey: SCHICHT_AYS, status: "durchgefuehrt" };

const glocken = (art, id) => notificationsRepository.list({ art, id });
const beiFg = () => notificationsRepository.list({ art: "dispo", drole: "fahrgemeinschaft" });

/** Le sol de S63 : UN équipage, Ionuț au volant, Ayşe et Tomasz derrière.
 *  Semé dans les DEUX registres du domaine — c'est justement ce que la
 *  porte doit savoir traverser. */
async function saeeFahrgemeinschaft() {
  await sSet(FAHRG_KEY, { fahrten: [{
    id: "FG-4103-0915", datum: DATUM, baustelle: BAUSTELLE,
    fahrerId: ION, fahrerName: "Ionuț Marinescu", plaetze: 4,
    mitfahrer: [{ maId: AYS, name: "Ayşe Demir" }, { maId: "P-KETTE-S63-TOM", name: "Tomasz W." }],
  }] });
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: [{
    id: "FG-4103-0915", datum: DATUM, baustelle: BAUSTELLE, status: "Bestätigt",
    fahrer: { maId: ION, name: "Ionuț Marinescu" },
    mitfahrer: [{ maId: AYS, name: "Ayşe Demir" }, { maId: "P-KETTE-S63-TOM", name: "Tomasz W." }],
  }] });
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de"); // l'ÉMETTRICE est allemande — c'est tout le sujet
});
afterEach(() => setActiveLang("de"));

describe("S63 · la cloche du constat négatif", () => {
  it("① elle est `kritisch` — donc elle EXIGE un accusé, et le badge la garde", async () => {
    await durchfuehrungRepository.setzen(negativ);
    const n = (await glocken("ma", ION)).find((x) => x.typ === "schicht_nicht_durchgefuehrt");
    expect(n, "la cloche part").toBeTruthy();
    expect(n.prioritaet, "S63 : priorité `kritisch`").toBe("kritisch");
    // §5, `aktionenFuer` : une kritisch non accusée porte TOUJOURS un accusé.
    const akt = aktionenFuer(n);
    expect(akt.some((a) => a.kind === "bestaetigen"),
      "S63 : « action `bestaetigen` exigée »").toBe(true);
    // … et elle ne se laisse pas oublier tant que personne ne l'a accusée.
    expect(zaehleUngelesen([{ ...n, gelesen_am: new Date().toISOString() }]),
      "lue mais non accusée : elle compte encore").toBe(1);
  });

  it("② son texte se lit dans la langue du LECTEUR, pas de l'émettrice", async () => {
    await durchfuehrungRepository.setzen(negativ);
    const n = (await glocken("ma", ION)).find((x) => x.typ === "schicht_nicht_durchgefuehrt");
    expect(Array.isArray(n.textTeile), "les morceaux, pas la phrase collée").toBe(true);
    const fixe = n.textTeile.filter((p) => p && p.t);
    expect(fixe.length, "cinq parties fixes au moins").toBeGreaterThanOrEqual(5);
    for (const lang of ["ro", "tr", "pl", "fr", "en"]) {
      const gelesen = textAusTeilen(n.textTeile, (s) => ttFor(lang, s));
      expect(gelesen, `${lang} : la phrase du lecteur n'est pas celle de l'émettrice`)
        .not.toBe(n.text);
      for (const p of fixe) {
        const uebersetzt = ttFor(lang, p.t);
        expect(uebersetzt, `« ${p.t} » / ${lang} : l'allemand recopié`).not.toBe(p.t);
        expect(gelesen, `« ${p.t} » / ${lang} : traduit mais absent du rendu`)
          .toContain(uebersetzt);
      }
      // la DONNÉE, elle, ne se traduit jamais : c'est le nom du chantier.
      expect(gelesen, `${lang} : le chantier reste le chantier`).toContain(BAUSTELLE);
      expect(gelesen, `${lang} : la date reste la date`).toContain("Di 15.09.26");
    }
  });

  it("③ le texte PLAT allemand n'a pas bougé d'un octet (garde des bancs voisins)", async () => {
    await durchfuehrungRepository.setzen(negativ);
    const n = (await glocken("ma", ION)).find((x) => x.typ === "schicht_nicht_durchgefuehrt");
    expect(n.titel).toBe("Schicht als NICHT durchgeführt erfasst");
    expect(n.text).toBe("Deine Schicht (Di 15.09.26) · " + BAUSTELLE
      + " wurde von der Einsatzplanung als nicht durchgeführt erfasst."
      + " Grund: Krank gemeldet. Sie wird nicht vergütet — melde dich bitte,"
      + " wenn das nicht stimmt.");
  });
});

describe("S63 · la cloche de celle qui était là", () => {
  it("④ elle existe, elle est `info`, et elle ne demande RIEN", async () => {
    await durchfuehrungRepository.setzen(positiv);
    const n = (await glocken("ma", AYS)).find((x) => x.typ === "schicht_erfasst");
    expect(n, "S63 : Ayşe reçoit une cloche `info`").toBeTruthy();
    expect(n.prioritaet).toBe("info");
    expect(Array.isArray(n.textTeile), "elle aussi se lit chez son lecteur").toBe(true);
    expect(aktionenFuer(n).some((a) => a.kind === "bestaetigen"),
      "S63 : « SANS action à confirmer »").toBe(false);
    // Et elle ne va QU'À elle : le constat de l'un n'est pas l'affaire de l'autre.
    expect((await glocken("ma", ION)).some((x) => x.typ === "schicht_erfasst"),
      "S63 : « Ayşe reçoit la cloche du constat négatif » est une signature d'échec")
      .toBe(false);
  });

  it("⑤ le geste de MASSE ne sonne pas — trente Schichten ne font pas trente cloches", async () => {
    // Un homme À LUI, que nul autre test de ce fichier n'a fait sonner : le
    // magasin de cloches survit au balayage du MEM entre deux `it`, et une
    // preuve d'absence ne se rend pas sur un terrain qu'un voisin a piétiné.
    const SEUL = "P-KETTE-S63-MASSE";
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, akteur: "Nina Brandt",
      eintraege: [{ name: "Marek Massen", maId: SEUL, schichtKey: "b9:t1:p9",
        datum: DATUM, baustelle: BAUSTELLE }] });
    expect((await glocken("ma", SEUL)).filter((x) => x.typ === "schicht_erfasst"))
      .toHaveLength(0);
  });

  it("⑥ le constat retiré emporte sa cloche (n°184, dans les deux sens)", async () => {
    await durchfuehrungRepository.setzen(positiv);
    expect((await glocken("ma", AYS)).filter((x) => x.typ === "schicht_erfasst")).toHaveLength(1);
    await durchfuehrungRepository.setzen({ ...positiv, status: "offen" });
    expect((await glocken("ma", AYS)).filter((x) => x.typ === "schicht_erfasst")).toHaveLength(0);
  });
});

describe("S63 · l'équipage qui perd son conducteur", () => {
  it("⑦ le trajet TOMBE à « kein Fahrer » — et ses passagers restent", async () => {
    await saeeFahrgemeinschaft();
    await durchfuehrungRepository.setzen(negativ);
    const { sGet } = await import("../../../lib/storage.js");
    const fahrten = (await sGet(FAHRG_KEY, {})).fahrten || [];
    expect(fahrten[0].fahrerFehlt, "le trajet le DIT").toBe(true);
    expect(fahrten[0].fahrerId, "le lien est coupé").toBeFalsy();
    expect(fahrten[0].fahrerName, "le nom reste — qui devait conduire est un fait")
      .toBe("Ionuț Marinescu");
    expect(fahrten[0].mitfahrer, "S63 : « 2 passagers »").toHaveLength(2);
    const fgs = (await sGet(FAHRGN_KEY, {})).fahrgemeinschaften || [];
    expect(fgs[0].fahrerFehlt, "l'autre registre aussi — une cascade ne connaît pas qu'un magasin")
      .toBe(true);
  });

  it("⑧ UNE cloche `wichtig`, chez le profil Fahrgemeinschaft et chez personne d'autre", async () => {
    await saeeFahrgemeinschaft();
    await durchfuehrungRepository.setzen(negativ);
    const chezTobias = (await beiFg()).filter((x) => x.typ === "fahrgemeinschaft_fahrer_fehlt");
    expect(chezTobias, "S63 : 1 cloche `wichtig` vers Tobias").toHaveLength(1);
    expect(chezTobias[0].prioritaet).toBe("wichtig");
    expect((await glocken("ma", AYS)).some((x) => x.typ === "fahrgemeinschaft_fahrer_fehlt"),
      "S63 : « une cloche `wichtig` part vers Tobias, PAS vers Ayşe »").toBe(false);
  });

  it("⑨ bord (3) — rejouer le fait ne fait pas sonner deux fois", async () => {
    await saeeFahrgemeinschaft();
    await durchfuehrungRepository.setzen(negativ);
    await durchfuehrungRepository.setzen({ ...negativ, notiz: "korrigiert" });
    expect((await beiFg()).filter((x) => x.typ === "fahrgemeinschaft_fahrer_fehlt"),
      "id déterministe : la seconde REMPLACE la première").toHaveLength(1);
  });

  it("⑩ le constat démenti rend le conducteur, et la cloche part avec le fait", async () => {
    await saeeFahrgemeinschaft();
    await durchfuehrungRepository.setzen(negativ);
    await durchfuehrungRepository.setzen({ ...negativ, status: "durchgefuehrt", grundId: "" });
    const { sGet } = await import("../../../lib/storage.js");
    const fahrten = (await sGet(FAHRG_KEY, {})).fahrten || [];
    expect(fahrten[0].fahrerFehlt).toBe(false);
    expect(fahrten[0].fahrerId).toBe(ION);
    expect((await beiFg()).filter((x) => x.typ === "fahrgemeinschaft_fahrer_fehlt"),
      "l'orphelin ne survit pas à son parent").toHaveLength(0);
    expect((await glocken("ma", ION)).filter((x) => x.typ === "schicht_nicht_durchgefuehrt"),
      "ni la cloche du constat lui-même").toHaveLength(0);
  });
});
