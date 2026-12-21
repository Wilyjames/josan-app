// ============================================================
//  SZENARIO TERRAIN S62 — « Der Aushang, den drei nicht gelesen haben »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md l.2399).
//
//  CE QUE LE MESUREUR A LU A L ECRAN (05.09, rendu S62, verdikt ROUGE ①) :
//   « la vue Mitarbeiter atteignable avec cet outillage reste darfVerwalten
//     =true cote application (SchwarzesBrett.jsx l.341 : le bloc
//     `darfVerwalten ? <bilan> : <bouton gelesen>` n affiche le bouton de
//     lecture personnelle QUE pour un compte SANS droit de gestion) — le
//     geste de lecture individuelle n existe donc PAS pour cette vue, quel
//     que soit le clic tente. […] Le bilan de lecture (0/88, 0/14) est reste
//     inchange tout le passage. »
//
//  LE DEFAUT QUE CE ROUGE TOUCHE — ET QUI N EST PAS QU UN DEFAUT D OUTILLAGE.
//  Un Aushang `zielgruppe: alle` VISE aussi les profils de bureau : c est
//  `anschlagEmpfaenger` qui le dit (`dispo:<rolle>`), c est lui qui fait
//  sonner leur cloche, et c est le meme calcul qui remplit le denominateur
//  affiche « … · 0/14 Disposition ». Or le ternaire ci-dessus REMPLACAIT
//  l accuse personnel par le bilan des qu on avait le droit de gerer : ces
//  quatorze lecteurs recevaient la cloche, comptaient dans le rapport, et
//  n avaient AUCUN bouton pour signer. La colonne « Disposition » ne pouvait
//  que rester a zero — sur tous les avis, pour toujours. Meme famille que le
//  n°61 : un accuse qui ne se rapporte a rien ne prouve rien.
//
//  CE QUE LA CORRECTION FAIT : le bilan et la signature ne sont plus une
//  ALTERNATIVE. Le gestionnaire porte les deux quand l avis le vise — la
//  regle du « qui est vise » restant celle qui filtre deja la vue lecteur et
//  la cloche (`sichtbarFuer` + `leserTokens`), jamais une seconde regle.
//
//  Ecran rendu par react-dom/server ; portes jouees sur le magasin en memoire.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { anschlaegeRepository, ANSCHLAEGE_KEY, LESUNGEN_KEY } from "../repository.js";
import { lesungenBilanz, anschlagEmpfaenger, sichtbarFuer, leserTokens } from "../logic.js";
import SchwarzesBrett from "../components/SchwarzesBrett.jsx";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de novembre 2026 ;
//  sans horloge tenue il rougit dès le 25.11 / 01.12.2026 / 01.01.2027 (rejeu daté). Tenue dès le chargement
//  (le monde du banc peut se calculer à la collecte), rendue à la fin. Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });

//  L avis de S62 : Pflichtunterweisung, `zielgruppe: alle`, valable jusqu au
//  16.09. Les dates du terrain sont RAMENEES avant « maintenant » (la machine
//  est au 05.09) partout ou seul l ordre compte.
const AUSHANG = {
  id: "an-s62", titel: "P-KETTE-S62 Pflichtunterweisung Sicherungsposten",
  text: "16.09.2026, 07:00, Betriebshof Hanau", von: "Nina Brandt",
  zielgruppe: "alle", gueltigBis: "2026-12-16", ts: "2026-09-04T16:20:00.000Z",
};
const NUR_SAKRAS = { ...AUSHANG, id: "an-s62-sakra", titel: "Nur fuer Sakras", zielgruppe: ["sakra"] };
const ABGELAUFEN = { ...AUSHANG, id: "an-s62-alt", titel: "Abgelaufen", gueltigBis: "2020-01-01" };

//  Etat du hook, pilote par chaque cas (meme forme que les bancs R7/ABC/S72).
const stand = { liste: [AUSHANG], gelesen: new Set(), leserId: "d:nina" };
vi.mock("../hooks.js", () => ({
  useAnschlaege: () => ({
    laedt: false,
    liste: stand.liste,
    lesungen: {}, ungelesen: 0, leserId: stand.leserId,
    hatGelesen: (id) => stand.gelesen.has(id),
    //  Le vrai bilan de la base reelle apres le reset du 04.09 : 88 ouvriers,
    //  14 profils de bureau — les deux chiffres que le mesureur a lus.
    bilanz: () => ({ gelesen: 0, gesamt: 88, dispo: 0, alle: 0, veraltet: 0 }),
    offeneLeser: () => [],
    anschlagVon: () => null,
    erstellen: async () => {}, loeschen: async () => {}, alsGelesen: async () => {},
    aendern: async () => {}, lesungZuruecknehmen: async () => {}, erinnern: async () => {},
  }),
}));

const NINA = { istDispo: true, drole: "einsatzleiter", id: "d:nina", name: "Nina Brandt" };
const KADIR = { istDispo: false, istSakra: false, id: "p-kette-kadir", name: "Kadir Yildiz" };

const brett = (leser, darfVerwalten) => renderToStaticMarkup(
  <SchwarzesBrett leser={leser} darfVerwalten={darfVerwalten} gesamtMitarbeiter={88}
    empfaengerQuellen={{
      mitarbeiter: [{ id: "p-kette-kadir", name: "Kadir" }, { id: "p-kette-ionut", name: "Ionut" }],
      droles: ["master", "einsatzleiter", "verwaltung"],
      istSakra: () => false,
    }} />);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Nina Brandt", rolle: "einsatzleiter" });
  stand.liste = [AUSHANG];
  stand.gelesen = new Set();
  stand.leserId = "d:nina";
});

// ------------------------------------------------------------
//  ① LA MESURE DU TORT — ON RECLAMAIT UNE SIGNATURE SANS DONNER DE STYLO
// ------------------------------------------------------------
describe("S62 ① · l avis vise la Disposition, donc la Disposition doit pouvoir signer", () => {
  it("MESURE DU TORT : la cloche et le denominateur visent bien les profils de bureau", () => {
    const adressen = anschlagEmpfaenger(AUSHANG, {
      mitarbeiter: [{ id: "p-kette-kadir" }, { id: "p-kette-ionut" }],
      droles: ["master", "einsatzleiter", "verwaltung"], istSakra: () => false,
    });
    expect(adressen, "les trois profils de bureau sont PREVENUS").toContain("dispo:einsatzleiter");
    expect(adressen.filter((a) => a.startsWith("dispo:")).length).toBe(3);
    //  …et la meme regle rend l avis VISIBLE pour eux : c est elle, et elle
    //  seule, que l ecran interroge desormais pour monter le bouton.
    expect(sichtbarFuer(AUSHANG, leserTokens({ istDispo: true, drole: "einsatzleiter" }))).toBe(true);
  });

  it("L ECRAN : Nina (Einsatzleitung, darfVerwalten) a MAINTENANT son accuse de lecture", () => {
    const html = brett(NINA, true);
    expect(html, "le bouton que le mesureur n a pas trouve (rouge ①)").toContain("verstanden");
    expect(html, "…et il porte le mot de la maison").toContain("gelesen &amp; verstanden");
  });

  it("L ECRAN : le bilan n a PAS ete remplace — elle publie ET elle est visee", () => {
    const html = brett(NINA, true);
    //  Les DEUX populations du n°54 restent affichées côte à côte — c'est la
    //  seconde (« 0/3 Disposition ») que le bouton neuf peut enfin faire
    //  monter ; le mesureur l'a lue « 0/14 » sur la base réelle.
    expect(html, "le rapport de lecture reste").toContain("gelesen");
    expect(html, "…y compris la colonne des profils de bureau").toContain("Disposition");
    expect(html, "et le formulaire de publication aussi").toContain("Veröffentlichen");
    expect(html).toContain("verstanden");
  });

  it("une fois signe, l ecran dit « gelesen ✓ » et offre le RETRAIT (R7, comme sur le telephone)", () => {
    stand.gelesen = new Set(["an-s62"]);
    const html = brett(NINA, true);
    expect(html).toContain("gelesen ✓");
    expect(html, "↩ — une signature posee par erreur se retire").toContain("↩");
    expect(html).not.toContain("gelesen &amp; verstanden");
  });
});

// ------------------------------------------------------------
//  ② CE QUI NE DOIT PAS ARRIVER — SIGNER CE QUI NE ME VISE PAS
// ------------------------------------------------------------
describe("S62 ② · on ne signe que ce qui nous vise, et que tant que c est valable", () => {
  it("un avis « Sakras » ne demande AUCUNE signature a l Einsatzleitung", () => {
    stand.liste = [NUR_SAKRAS];
    const html = brett(NINA, true);
    expect(html, "elle le voit (vue gestion)").toContain("Nur fuer Sakras");
    expect(html, "mais il ne la vise pas").not.toContain("verstanden");
  });

  it("un avis PERIME ne redemande pas une signature (il n est plus en vigueur)", () => {
    stand.liste = [ABGELAUFEN];
    const html = brett(NINA, true);
    expect(html).toContain("Abgelaufen");
    expect(html).not.toContain("verstanden");
  });

  it("le badge « N neu » ne compte plus que ce que CE lecteur peut ramener a zero", () => {
    stand.liste = [AUSHANG, NUR_SAKRAS, ABGELAUFEN];
    const html = brett(NINA, true);
    const m = html.match(/>(\d+) neu</);
    expect(m, "le badge est monte").toBeTruthy();
    expect(m[1], "1 seul avis la vise aujourd hui — pas 3").toBe("1");
  });
});

// ------------------------------------------------------------
//  ③ AUCUNE REGRESSION COTE OUVRIER — LE CAS QUI MARCHAIT MARCHE ENCORE
// ------------------------------------------------------------
describe("S62 ③ · le lecteur sans droit de gestion garde exactement ce qu il avait", () => {
  it("Kadir voit son bouton, et pas le bilan de la maison", () => {
    stand.leserId = "p-kette-kadir";
    const html = brett(KADIR, false);
    expect(html).toContain("gelesen &amp; verstanden");
    expect(html, "le rapport de lecture n est pas pour lui").not.toContain("Disposition");
    expect(html, "ni le formulaire de publication").not.toContain("Veröffentlichen");
  });
});

// ------------------------------------------------------------
//  ④ LA PORTE — « 0/14 DISPOSITION » PEUT ENFIN MONTER
// ------------------------------------------------------------
describe("S62 ④ · le compteur de la Disposition bouge, et sans polluer celui des ouvriers", () => {
  it("Nina signe : dispo 0 → 1, et les ouvriers restent a 0 (n°54, deux populations)", async () => {
    const r = await anschlaegeRepository.erstellen({
      titel: AUSHANG.titel, text: AUSHANG.text, zielgruppe: "alle",
      gueltigBis: AUSHANG.gueltigBis, von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    const id = r.anschlag.id;
    expect(lesungenBilanz(await sGet(LESUNGEN_KEY, {}), id, 88, r.anschlag))
      .toMatchObject({ gelesen: 0, dispo: 0, gesamt: 88 });

    //  Le MEME identifiant de lecteur que l ecran (App.jsx : `d:` + slug du
    //  nom de l acteur de session) — sinon le bouton ecrirait dans une case
    //  que le rapport ne lit pas.
    await anschlaegeRepository.alsGelesen({ id, leserId: "d:nina" });
    const bilan = lesungenBilanz(await sGet(LESUNGEN_KEY, {}), id, 88, r.anschlag);
    expect(bilan.dispo, "la colonne que le mesureur a vue figee a 0").toBe(1);
    expect(bilan.gelesen, "les 88 ouvriers ne sont pas credites d une lecture de bureau").toBe(0);
  });

  it("deux clics ne font qu une lecture datee (bord 1 de S62)", async () => {
    const r = await anschlaegeRepository.erstellen({
      titel: AUSHANG.titel, text: AUSHANG.text, zielgruppe: "alle",
      von: "Nina Brandt", vonRolle: "einsatzleiter",
    });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "d:nina", wann: "2026-09-05T06:00:00.000Z" });
    await anschlaegeRepository.alsGelesen({ id, leserId: "d:nina", wann: "2026-09-05T06:00:04.000Z" });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les[id]).length).toBe(1);
    expect(les[id]["d:nina"], "la PREMIERE date, jamais la seconde").toBe("2026-09-05T06:00:00.000Z");
    expect((await sGet(ANSCHLAEGE_KEY, { items: [] })).items.length).toBe(1);
  });
});
