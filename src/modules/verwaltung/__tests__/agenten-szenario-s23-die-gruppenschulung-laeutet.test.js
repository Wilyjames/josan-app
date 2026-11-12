// ============================================================
//  S23 · LA GRUPPENSCHULUNG « ALLE » — ELLE FERME LA SEMAINE,
//        ET MAINTENANT ELLE SONNE
//
//  CE QUI L'A FAIT NAÎTRE. Scénario terrain S23 (docs/AUTOPILOT/
//  SZENARIEN-100-TERRAIN.md), tableau d'impact, deux lignes :
//     « Notifications | une cloche par homme, dans SA langue
//       | cloches MA1..MA5 | 5 cloches `schulung_angekuendigt`, tr/pl/ro/de/tr »
//     « Verwaltung (Sperren) | cinq hommes verrouillés, deux jours »
//
//  MESURE DU 05.09 (voie 2, rendu 23.json) : la création de la Gruppenschulung
//  est VERTE — elle existe, deux jours, 1 240,00 €. Le reste du tableau est
//  resté « non lu ». En cherchant POURQUOI, deux défauts se sont montrés à la
//  lecture du code, et ce banc les mesure tous les deux :
//
//   ① LA CLOCHE N'EXISTAIT PAS. `schulungSpeichern` traçait au Verlauf
//     (`schulung_angelegt`, n°158) et n'émettait AUCUNE notification — le mot
//     `schulung_angekuendigt` ne se trouvait dans aucun fichier de `src/`.
//     La Verwaltung posait une formation qui rend CINQ hommes non
//     planifiables, et aucun des cinq n'en était averti : il l'apprenait le
//     matin même, sur un chantier où il n'est plus posé.
//
//   ② LE TROISIÈME LECTEUR DU n°425. Décision de le propriétaire (02.09) : une
//     Schulung sans Mitarbeiter nommé vaut pour TOUT LE MONDE.
//     `schulungsSperren` l'applique depuis le 02.09, `schulungAm` (la porte du
//     planning) depuis le 03.09 — `belegteTageAusFakten`, lui, comparait
//     encore `s.mitarbeiterId !== ma.id`. Pendant une Gruppenschulung la
//     journée n'était donc PAS marquée « UP » : un Urlaub posé le même jour
//     n'était plus déclassé (n°235) et restait compté au solde. Un jour de
//     congé perdu pour une formation qu'on n'a pas choisie — de l'argent.
//
//  RIEN N'EST SUPPOSÉ : on écrit par la porte du repository, on relit le
//  magasin des cloches par `list(who)` (le chemin exact de l'écran), et on
//  demande à la carte des jours ce qu'elle répond.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { belegteTageAusFakten, schulungsSperren, inSchulung } from "../logic.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { schulungAngekuendigtNotif, textAusTeilen,
  SCHULUNG_ANGEKUENDIGT_PRAEFIX, SCHULUNG_ANGEKUENDIGT_TYP } from "../../notifications/ereignisse.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setDemo(true); // backend kv/demo sur MEM — exactement le chemin de la recette
});

/** La Gruppenschulung du scénario, à la lettre : destinataire laissé VIDE
 *  (« Mitarbeiter (leer = alle) »), deux jours, 1 240,00 €. */
const S23 = { thema: "P-A2-Bahnerder & Signalkunde", mitarbeiterId: null,
  von: "2026-09-21", bis: "2026-09-22", kosten: 1240 };

/** Les cloches d'UN homme, telles que son écran les lit. */
const glockenVon = async (maId, typ = SCHULUNG_ANGEKUENDIGT_TYP) =>
  (await notificationsRepository.list({ art: "ma", id: maId })).filter((n) => n && n.typ === typ);

describe("S23 ① — la Gruppenschulung « alle » sonne chez CHAQUE homme", () => {
  it("DÉFAUT RÉPARÉ — une seule cloche écrite, et les cinq hommes la reçoivent", async () => {
    await verwaltungRepository.schulungSpeichern({ ...S23 });
    for (const ma of ["P-A2-MA1", "P-A2-MA2", "P-A2-MA3", "P-A2-MA4", "P-A2-MA5"]) {
      const g = await glockenVon(ma);
      expect(g, `${ma} apprend la formation qui ferme ses deux journées`).toHaveLength(1);
      expect(g[0].an, "l'adresse de diffusion du n°425, pas cinq écritures").toBe("ma:*");
    }
  });

  it("la Schulung NOMMÉE ne sonne que chez son homme — « alle » n'est pas le défaut", async () => {
    await verwaltungRepository.schulungSpeichern({ thema: "P-A2-SiPO", mitarbeiterId: "P-A2-MA2",
      von: "2026-09-28", bis: "2026-09-28", kosten: 120 });
    expect(await glockenVon("P-A2-MA2")).toHaveLength(1);
    expect(await glockenVon("P-A2-MA5"), "le voisin n'est pas concerné").toHaveLength(0);
  });

  it("le corps se traduit MORCEAU PAR MORCEAU — Ionuț lit sa langue, pas celle de l'émettrice", () => {
    const n = schulungAngekuendigtNotif({ ...S23, id: "s23" });
    expect(n.typ).toBe(SCHULUNG_ANGEKUENDIGT_TYP);
    expect(n.titel, "clef DÉJÀ traduite dans les cinq langues (i18n.auto.js)").toBe("Schulung angelegt");
    // n°163 ② : on ne compose PAS la phrase avant de demander sa traduction.
    expect(Array.isArray(n.textTeile), "le message part en morceaux").toBe(true);
    expect(n.textTeile.filter((p) => p.t).map((p) => p.t),
      "les mots traduits — et AUCUN mot muet neuf").toEqual(["von", "bis", "alle"]);
    expect(n.textTeile.filter((p) => p.v).map((p) => p.v),
      "le thème et les dates se recopient tels quels").toEqual([S23.thema, "21.09.2026", "22.09.2026"]);
    // Le lecteur roumain : chaque clef passe par SON dictionnaire.
    const ro = { von: "de la", bis: "până la", alle: "toți" };
    expect(textAusTeilen(n.textTeile, (s) => ro[s] || s))
      .toBe("P-A2-Bahnerder & Signalkunde de la 21.09.2026 până la 22.09.2026 toți");
  });

  it("un seul jour ne dit pas « von 21.09 bis 21.09 » — le morceau « bis » n'entre que s'il ajoute", () => {
    const n = schulungAngekuendigtNotif({ id: "x", thema: "P-A2-Kurz", von: "2026-09-21", bis: "2026-09-21" });
    expect(n.textTeile.filter((p) => p.t).map((p) => p.t)).toEqual(["von", "alle"]);
  });

  it("l'id est DÉRIVÉ de la Schulung — réenregistrer ne fait pas sonner deux fois", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ ...S23 });
    // Le geste du 25.09 du scénario : la Verwaltung passe les Kosten à « bezahlt ».
    await verwaltungRepository.schulungSpeichern({ ...S23, id: s.id, bezahlt: "bezahlt" });
    const g = await glockenVon("P-A2-MA1");
    expect(g, "« réémettre à l'identique n'est pas émettre » (08.08)").toHaveLength(1);
    expect(g[0].id).toBe(SCHULUNG_ANGEKUENDIGT_PRAEFIX + s.id);
  });

  it("une cloche sans objet ne part pas — pas de thème, pas d'avertissement", () => {
    expect(schulungAngekuendigtNotif({ id: "x", thema: "", von: "2026-09-21" })).toBeNull();
    expect(schulungAngekuendigtNotif({ id: "x", thema: "P-A2-X" })).toBeNull();
    expect(schulungAngekuendigtNotif(null)).toBeNull();
  });

  it("la cloche mène au PROFIL — jamais un clic mort (n°33)", () => {
    expect(schulungAngekuendigtNotif({ ...S23, id: "s23" }).ziel).toEqual({ tab: "profil" });
  });
});

describe("S23 ② — le troisième lecteur du n°425 : la journée est « UP » pour chacun", () => {
  const MA = { id: "P-A2-MA1", name: "P-A2 Grzegorz Wójcik" };

  it("DÉFAUT RÉPARÉ — pendant la Gruppenschulung, les deux jours sont marqués UP", async () => {
    await verwaltungRepository.schulungSpeichern({ ...S23 });
    const u = await verwaltungRepository.uebersicht();
    const belegt = belegteTageAusFakten({ ma: MA, schulungen: u.schulungen });
    expect(belegt["2026-09-21"], "le 21 — la formation occupe la journée").toBe("UP");
    expect(belegt["2026-09-22"], "le 22 aussi").toBe("UP");
    expect(belegt["2026-09-23"], "le 23 est libre : Dorian y sera posé").toBeUndefined();
  });

  it("LA MÊME RÈGLE DES DEUX CÔTÉS — le verrou du planning et la carte des jours", async () => {
    await verwaltungRepository.schulungSpeichern({ ...S23 });
    const u = await verwaltungRepository.uebersicht();
    const sperren = schulungsSperren(u.schulungen);
    for (const tag of ["2026-09-21", "2026-09-22"]) {
      expect(inSchulung(sperren, MA.id, tag), "le motif est NOMMÉ, pas seulement le refus").toBe(S23.thema);
      expect(belegteTageAusFakten({ ma: MA, schulungen: u.schulungen })[tag],
        "ce que le verrou refuse, la carte des jours le marque").toBe("UP");
    }
    expect(inSchulung(sperren, MA.id, "2026-09-23"), "le 23 : accepté").toBeNull();
  });

  it("L'ARGENT — un Urlaub posé sous la Gruppenschulung est DÉCLASSÉ, il ne coûte plus un jour de solde", async () => {
    await verwaltungRepository.schulungSpeichern({ ...S23 });
    const u = await verwaltungRepository.uebersicht();
    const antraege = [{ typ: "urlaub", status: "genehmigt", name: MA.name,
      von: "2026-09-21", bis: "2026-09-21" }];
    const belegt = belegteTageAusFakten({ ma: MA, antraege, schulungen: u.schulungen });
    expect(belegt["2026-09-21"], "la formation prend la journée — le congé ne la paie pas").toBe("UP");
  });

  it("VERLAUF — le paiement du 25.09 se NOMME, et vorher/nachher disent enfin ce qui a bougé", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ ...S23 });
    await verwaltungRepository.schulungSpeichern({ ...S23, id: s.id, bezahlt: "bezahlt" });
    const zeilen = (await verlaufListe("verwaltung")).filter((e) => e && e.ref === s.id);
    const bez = zeilen.find((e) => e.aktion === "schulung_bezahlt");
    expect(bez, "une décision d'argent porte son nom, pas « geändert »").toBeTruthy();
    expect(bez.vorher, "avant : la facture était ouverte").toBe("offen");
    expect(bez.nachher, "après : réglée").toBe("bezahlt");
    expect(zeilen.some((e) => e.aktion === "schulung_angelegt"), "la création reste tracée").toBe(true);
  });

  it("la Schulung NOMMÉE d'un AUTRE ne prend pas ma journée", async () => {
    await verwaltungRepository.schulungSpeichern({ thema: "P-A2-SiPO", mitarbeiterId: "P-A2-MA9",
      von: "2026-09-21", bis: "2026-09-21" });
    const u = await verwaltungRepository.uebersicht();
    expect(belegteTageAusFakten({ ma: MA, schulungen: u.schulungen })["2026-09-21"]).toBeUndefined();
  });
});
