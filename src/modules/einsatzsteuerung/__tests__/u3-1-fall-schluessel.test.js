// ============================================================
//  E3 · U3.1 — LE FALL, ET SA CLÉ QUI NE SE DÉDOUBLE PAS.
//
//  Contrat, verbatim :
//
//      « Fall object: {id, art, ref(schicht), betroffene[], zielBereich,
//        status offen|uebernommen|geloest|hinfaellig, frist, antwort}.
//        DERIVED STABLE KEY (fall:<art>:<baustelle>:<datum>) — reopening a
//        screen never creates a second one. »
//
//  CE QUE CETTE UNITÉ CORRIGE.
//  `bestaetigung/repository.js` crée déjà des Fälle avec `id: uid()` — un
//  UUID aléatoire — et déduplique par une chaîne ad-hoc construite dans une
//  seule fonction, filtrée sur une seule `quelle`. Toute autre source devra
//  réinventer sa déduplication : c'est la famille « la règle recopiée »
//  (n≈75), celle que U0.2 a fermée en posant UNE porte.
//
//  ET LE DANGER SYMÉTRIQUE, QUE LE CONTRAT NE NOMME PAS.
//  Une clé dérivée d'un texte libre peut FUSIONNER deux chantiers distincts.
//  Le cas porterait alors des gens de deux sites, et le service destinataire
//  n'en verrait jamais qu'un. C'est le défaut n152 vu à l'envers — là, le
//  discriminant n'était pas garanti unique et on écrivait le mauvais
//  identifiant AVEC CONFIANCE.
//
//  Fusionner est PIRE que dupliquer : un doublon se voit et s'agace, une
//  fusion se tait et perd des gens.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  la clé est DÉRIVÉE : mêmes faits → même clé, sans mémoire ni tirage.
//   F2  rouvrir un écran dix fois ne crée PAS dix cas.
//   F3  la clé sépare ce qui doit être séparé : art, baustelle, datum.
//   F4  une personne de plus concernée ENRICHIT le cas, elle n'en ouvre pas
//       un second.
//   F5  rouvrir n'ÉCRASE PAS le travail déjà fait (statut, reprise, réponse).
//   F6  la fusion silencieuse est DÉTECTÉE, pas espérée absente.
//   F7  le séparateur `:` est réservé — un nom qui en contient ne casse pas
//       la lecture de la clé.
//   F8  une clé à trou n'est pas une clé : pas de rangement à l'aveugle.
//   F9  la date est normalisée par `isoVon` — le fuseau ne décale rien.
//   F10 un statut inconnu est REFUSÉ, pas promu « ouvert » ni « résolu ».
//   F11 `betroffene` porte des IDENTIFIANTS, dédupliqués (leçon n152).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  FALL_ART, FALL_STATUS, fallSchluessel, fallAnlegen, fallEinordnen,
  schluesselKonflikt, istFallStatus, schluesselTeil,
  faelleAbgleichen, aufgabenVorschlaege, fallFakt, gegenstandslos,
} from "../logic.js";

/** Un cas VIVANT pour la revue de cloture E3 (F13). */
const CAS_E3 = fallAnlegen({
  art: FALL_ART.UNTERKUNFT, baustelle: "T4-BAU-STORNO", datum: "2026-08-19",
  betroffene: ["ma-anna"], zielBereich: "unterkunft",
});

const BASE = {
  art: FALL_ART.UNTERKUNFT,
  baustelle: "T4-BAU-STORNO",
  datum: "2026-08-19",
  betroffene: ["ma-anna", "ma-bernd"],
  zielBereich: "unterkunft",
};

describe("U3.1 — le Fall et sa clé dérivée", () => {
  it("F1 · la clé est dérivée : mêmes faits, même clé", () => {
    const a = fallSchluessel(BASE);
    const b = fallSchluessel({ ...BASE });
    expect(a).toBe(b);
    expect(a).toBe("fall:unterkunft:t4-bau-storno:2026-08-19");
    // et elle ne depend d'aucun tirage : `id` EST la cle, pas un uid()
    expect(fallAnlegen(BASE).id).toBe(a);
    expect(fallAnlegen(BASE).id).toBe(fallAnlegen(BASE).id);
  });

  it("F2 · rouvrir un écran dix fois ne crée pas dix cas", () => {
    // C'est LA propriete que le contrat demande, mot pour mot.
    let stock = [];
    for (let i = 0; i < 10; i++) stock = fallEinordnen(stock, BASE).faelle;
    expect(stock, "dix ouvertures d'ecran, un seul cas").toHaveLength(1);
    expect(fallEinordnen(stock, BASE).neu).toBe(false);
  });

  it("F3 · la clé sépare ce qui doit être séparé", () => {
    const k = fallSchluessel(BASE);
    expect(fallSchluessel({ ...BASE, art: FALL_ART.ABWESENHEIT })).not.toBe(k);
    expect(fallSchluessel({ ...BASE, baustelle: "T8-BAU-KASKADE" })).not.toBe(k);
    expect(fallSchluessel({ ...BASE, datum: "2026-08-20" })).not.toBe(k);
    // …et NE separe pas ce qui est le meme fait ecrit autrement
    expect(fallSchluessel({ ...BASE, baustelle: "  t4-bau-storno " })).toBe(k);
    expect(fallSchluessel({ ...BASE, baustelle: "T4-BAU-STORNO" })).toBe(k);
  });

  it("F4 · une personne de plus enrichit le cas, elle n'en ouvre pas un second", () => {
    // Quatre personnes sans logement sur un chantier un jour donne, c'est UN
    // cas a remettre au service — pas quatre cas identiques.
    let stock = fallEinordnen([], BASE).faelle;
    stock = fallEinordnen(stock, { ...BASE, betroffene: ["ma-carla"] }).faelle;
    stock = fallEinordnen(stock, { ...BASE, betroffene: ["ma-anna"] }).faelle;
    expect(stock).toHaveLength(1);
    expect(stock[0].betroffene.sort()).toEqual(["ma-anna", "ma-bernd", "ma-carla"]);
  });

  it("F5 · rouvrir n'écrase pas le travail déjà fait", () => {
    // Un service a repris le cas et repondu. Si rouvrir l'ecran remettait le
    // statut a « offen », l'app effacerait le travail de quelqu'un.
    let stock = fallEinordnen([], BASE).faelle;
    stock = stock.map((f) => ({ ...f, status: FALL_STATUS.UEBERNOMMEN,
      antwort: "Pension Sonnenhof reserviert", zielBereich: "unterkunft" }));
    const apres = fallEinordnen(stock, BASE).faelle;
    expect(apres).toHaveLength(1);
    expect(apres[0].status, "la reprise survit a une reouverture").toBe(FALL_STATUS.UEBERNOMMEN);
    expect(apres[0].antwort).toBe("Pension Sonnenhof reserviert");
  });

  it("F6 · la fusion silencieuse est DÉTECTÉE, pas espérée absente", () => {
    // Deux libelles differents sous une meme cle = la normalisation a
    // fusionne deux chantiers. Un cas porterait des gens de deux sites.
    const faux = [
      { schluessel: "fall:unterkunft:x:2026-08-19", baustelle: "Baustelle X" },
      { schluessel: "fall:unterkunft:x:2026-08-19", baustelle: "Baustelle  X (Nord)" },
    ];
    const k = schluesselKonflikt(faux);
    expect(k, "la fusion doit se VOIR").toHaveLength(1);
    expect(k[0].labels).toEqual(["Baustelle X", "Baustelle  X (Nord)"]);
    // …et un stock sain ne declenche rien
    expect(schluesselKonflikt(fallEinordnen([], BASE).faelle)).toHaveLength(0);
  });

  it("F7 · le séparateur `:` est réservé, jamais ignoré", () => {
    // Un nom contenant `:` casserait la lecture de la cle en segments.
    const k = fallSchluessel({ ...BASE, baustelle: "Halle 3: Nordseite" });
    expect(k.split(":")).toHaveLength(4);
    expect(k).toBe("fall:unterkunft:halle 3- nordseite:2026-08-19");
    expect(schluesselTeil("a:b")).toBe("a-b");
  });

  it("F8 · une clé à trou n'est pas une clé", () => {
    for (const trou of [{ art: "" }, { baustelle: "" }, { datum: "" }, { datum: "pas-une-date" }]) {
      expect(fallSchluessel({ ...BASE, ...trou }), JSON.stringify(trou)).toBe("");
    }
    // …et un tel cas ne se range PAS a l'aveugle dans le stock
    const r = fallEinordnen([], { ...BASE, baustelle: "" });
    expect(r.faelle).toHaveLength(0);
    expect(r.fall).toBe(null);
    expect(r.neu).toBe(false);
  });

  it("F9 · la date passe par isoVon — le fuseau ne décale rien", () => {
    // Leçon E0 : « 2026-08-19 » passe a new Date() vaut minuit UTC ; dans un
    // fuseau negatif getDate() rend le 18. Une ISO est prise telle quelle.
    expect(fallSchluessel({ ...BASE, datum: "2026-08-19" }))
      .toBe(fallSchluessel({ ...BASE, datum: "2026-08-19T22:00:00Z" }));
    expect(fallAnlegen({ ...BASE, datum: "2026-08-19T22:00:00Z" }).datum).toBe("2026-08-19");
  });

  it("F10 · un statut inconnu est refusé, pas promu", () => {
    for (const s of Object.values(FALL_STATUS)) expect(istFallStatus(s)).toBe(true);
    for (const s of ["", null, undefined, "erledigt", "OFFEN", "closed"])
      expect(istFallStatus(s), `${s} n'est pas un statut`).toBe(false);
    expect(Object.values(FALL_STATUS))
      .toEqual(["offen", "uebernommen", "geloest", "hinfaellig"]);
  });

  it("F11 · betroffene porte des identifiants, dédupliqués", () => {
    // Leçon n152 : un cas qui designe « Muller » designe peut-etre deux
    // personnes. On garde des identifiants, et on ne les repete pas.
    const f = fallAnlegen({ ...BASE, betroffene: ["ma-anna", "ma-anna", "", null, "ma-bernd"] });
    expect(f.betroffene).toEqual(["ma-anna", "ma-bernd"]);
  });

  // ---- revue de cloture E3 ----
  it("F13 · `null` n'est pas `undefined` : le PREMIER appel ne plante pas", () => {
    // Une valeur par defaut ne s'applique qu'a `undefined`, JAMAIS a `null`.
    // Or `null` est exactement ce qu'un store rend quand rien n'a encore ete
    // persiste : c'est donc le PREMIER appel de la vie de l'app qui plante,
    // pas un cas tordu. Trois TypeError mesures a la revue E3.
    expect(() => faelleAbgleichen([CAS_E3], null)).not.toThrow();
    expect(() => aufgabenVorschlaege([CAS_E3], null)).not.toThrow();
    expect(() => aufgabenVorschlaege([CAS_E3], { heute: "2026-08-20", seit: null }))
      .not.toThrow();
    expect(() => fallEinordnen(null, BASE)).not.toThrow();
    expect(() => faelleAbgleichen(null, {})).not.toThrow();
    expect(() => fallFakt(CAS_E3, null)).not.toThrow();
    expect(() => gegenstandslos(CAS_E3, null)).not.toThrow();
    // …et le resultat reste utilisable, pas seulement non-explosif
    const r = aufgabenVorschlaege([CAS_E3], { heute: "2026-08-20", seit: null });
    expect(r.vorschlaege).toHaveLength(1);
    expect(r.seit[Object.keys(r.seit)[0]]).toBe("2026-08-20");
  });

  it("F12 · le cas porte tous les champs que le contrat impose", () => {
    const f = fallAnlegen({ ...BASE, ref: { tag: "2026-W34", schichtKey: "b0:2" },
      frist: "2026-08-17", zielBereich: "unterkunft" });
    for (const champ of ["id", "art", "ref", "betroffene", "zielBereich",
      "status", "frist", "antwort"])
      expect(f, `champ manquant : ${champ}`).toHaveProperty(champ);
    expect(f.status).toBe(FALL_STATUS.OFFEN);
    expect(f.ref).toEqual({ tag: "2026-W34", schichtKey: "b0:2" });
  });
});
