// ============================================================
//  23.10.2026 · T6-G — LA GRUPPENSCHULUNG : CHACUN LIT LE PUSH DANS SA LANGUE.
//
//  Le train 5 (#8) a mis le titre de l'avis NOMINATIF dans la langue de la
//  fiche du lecteur (`avisInSeinerSprache`) : c'est ce titre plat que lit le
//  push, qui ne connaît pas `textTeile`. Une Gruppenschulung part à `ma:*`,
//  « il n'y a pas UN lecteur » : son push restait allemand.
//
//  MESURÉ AVANT D'ÉCRIRE :
//   · le serveur ÉCLATE déjà `ma:*` en une ligne PAR destinataire
//     (`glocke_empfaenger`, `notify`) et le push lit le `titel` de CHAQUE
//     ligne — mais le même pour tous : aucune porte client ne peut donner à
//     une ligne de diffusion un titre par lecteur ;
//   · la cloche in-app de `ma:*` est UNE entrée au magasin, lue par chacun.
//  Éclater l'avis à l'émission en avis NOMINATIFS (`ma:<id>`) ne change donc
//  rien au nombre de lignes côté serveur (une par homme, avant comme après),
//  et chaque cloche reste UNE cloche : on la vérifie ici homme par homme.
//
//  CE QUE LE BANC TIENT :
//   (a) chacun reçoit UN avis, adressé à LUI seul, titre dans SA langue ;
//       le corps reste en morceaux traduits chez le lecteur (doctrine
//       ereignisse.js : on ne fige jamais la langue de celui qui a posé) ;
//   (b) l'idempotence : identifiants déterministes `<préfixe><sid>:<maId>`,
//       réémettre à l'identique n'écrit rien ;
//   (c) la doctrine du n°425 reste la règle quand l'éclatement ne change
//       aucun écran : personne hors de l'allemand, ou fiches illisibles →
//       UNE écriture `ma:*`, comme avant ;
//   (d) pas de doublon au passage d'une forme à l'autre (avis de groupe
//       déjà posé, groupe → nommé, nommé → groupe) : les sœurs périmées de
//       la MÊME Schulung et de la MÊME famille sont retirées.
//
//  DONNÉES INVENTÉES : « ma-t6g-ro Ana Muster », « ma-t6g-tr Can Muster »,
//  « ma-t6g-de Bert Muster ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { verwaltungRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const RO = "ma-t6g-ro";
const TR = "ma-t6g-tr";
const DE = "ma-t6g-de";
const LEUTE = [RO, TR, DE];

const sdSetzen = (mitarbeiter) => { MEM[STAMMDATEN_KEY] = { mitarbeiter }; };
const dreiSprachen = () => sdSetzen([
  { id: RO, name: "Ana Muster", sprache: "ro" },
  { id: TR, name: "Can Muster", sprache: "tr" },
  { id: DE, name: "Bert Muster", sprache: "de" },
]);
const alleDeutsch = () => sdSetzen([
  { id: RO, name: "Ana Muster", sprache: "de" },
  { id: TR, name: "Can Muster" },
  { id: DE, name: "Bert Muster", sprache: "de" },
]);

/** Les cloches d'UN homme, telles que son écran les lit. */
const avis = async (ma, typ) => (await notificationsRepository.list({ art: "ma", id: ma }))
  .filter((n) => n && n.typ === typ);
/** Tout ce que le magasin porte pour une famille — l'avalanche se compte ici. */
const imMagasin = async (typ) => notificationsRepository.meldungenVomTyp([typ]);

const gruppe = (over = {}) => verwaltungRepository.schulungSpeichern({
  mitarbeiterId: null, thema: "Muster-Gruppenschulung", von: "2026-11-09", bis: "2026-11-10",
  ort: "Muster-Halle", kosten: 0, ...over,
});

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  dreiSprachen();
});

describe("T6-G (a) · la Gruppenschulung : chacun SON avis, dans SA langue", () => {
  
  it("② le corps n'est PAS figé : mêmes morceaux pour tous, « alle » compris — la cloche traduit chez le lecteur", async () => {
    await gruppe();
    const [ro] = await avis(RO, "schulung_angekuendigt");
    const [de] = await avis(DE, "schulung_angekuendigt");
    expect(ro.textTeile).toEqual(de.textTeile);
    expect(ro.textTeile.filter((p) => p.t).map((p) => p.t)).toEqual(["von", "bis", "alle", "Ort"]);
    expect(ro.text, "le plat ne porte que des valeurs").toBe(de.text);
  });

  });

describe("T6-G (b) · l'anti-doublon tient — pas d'avalanche", () => {
  
  it("⑤ une période DÉPLACÉE prévient à nouveau — chacun le même avis, changé, toujours un seul", async () => {
    const s = await gruppe();
    await verwaltungRepository.schulungSpeichern({ ...s, von: "2026-11-16", bis: "2026-11-17" });
    for (const ma of LEUTE) {
      const l = await avis(ma, "schulung_angekuendigt");
      expect(l).toHaveLength(1);
      expect(l[0].text).toContain("16.11.2026");
    }
  });
});

describe("T6-G (c) · la doctrine du n°425 reste la règle quand l'éclatement ne change aucun écran", () => {
  it("⑥ personne hors de l'allemand : UNE écriture `ma:*`, comme avant", async () => {
    alleDeutsch();
    const s = await gruppe();
    const tout = await imMagasin("schulung_angekuendigt");
    expect(tout.map((n) => [n.id, n.an])).toEqual([["schulung-angekuendigt:" + s.id, "ma:*"]]);
    for (const ma of LEUTE) expect(await avis(ma, "schulung_angekuendigt")).toHaveLength(1);
  });

  it("⑦ fiches illisibles ou vides : `ma:*` — personne ne perd l'avis faute de liste", async () => {
    delete MEM[STAMMDATEN_KEY];
    const s = await gruppe();
    const tout = await imMagasin("schulung_angekuendigt");
    expect(tout.map((n) => [n.id, n.an])).toEqual([["schulung-angekuendigt:" + s.id, "ma:*"]]);
  });
});

describe("T6-G (d) · d'une forme à l'autre, jamais deux cloches pour un fait", () => {
  
  it("⑨ groupe → nommé : les avis des autres tombent, l'homme nommé n'en garde qu'un", async () => {
    const s = await gruppe();
    await verwaltungRepository.schulungSpeichern({ ...s, mitarbeiterId: RO });
    expect(await avis(RO, "schulung_angekuendigt")).toHaveLength(1);
    expect(await avis(TR, "schulung_angekuendigt"), "Can n'est plus concerné").toHaveLength(0);
    expect(await avis(DE, "schulung_angekuendigt"), "Bert non plus").toHaveLength(0);
  });

  it("⑩ nommé → groupe : l'avis nominatif d'origine ne double pas celui du groupe", async () => {
    const s = await gruppe({ mitarbeiterId: RO });
    await verwaltungRepository.schulungSpeichern({ ...s, mitarbeiterId: null });
    for (const ma of LEUTE) expect(await avis(ma, "schulung_angekuendigt"), ma).toHaveLength(1);
  });

  });
