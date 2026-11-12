// ============================================================
//  LAUF 4 · D-IDEM ④ · PORTE `rueckRepository.erfassen`
//  GARDE INERTE : `src/modules/bestaetigung/repository.js:502`
//  CE QUE LE SECOND GESTE DOUBLE : **2 retours transcrits au lieu d'un**, et
//  2 lignes `whatsapp_rueckmeldung_erfasst` au Verlauf.
//  LE GESTE QUI LES DOUBLE : la même parole d'un Mitarbeiter transcrite deux
//  fois par l'Einsatzleitung — le double clic sur « erfassen », le F5 pendant
//  l'envoi, la commande relancée après une coupure. Le retour transcrit à la
//  main n'arrive pas avec un `id` : il en reçoit un à sa fabrication, et deux
//  fabrications font deux ids.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 502 :
//      const schon = rueck && rueck.id ? (all || []).find((r) => r && r.id === rueck.id) : null;
//      if (schon) return schon;
//  La maison a écrit la règle voulue DANS CETTE PORTE (l.494-501, Gate Sweep
//  ⑦ du 23.09.2026) : « LE MÊME RETOUR NE SE TRANSCRIT PAS DEUX FOIS […]
//  L'Einsatzleitung aurait alors validé DEUX fois la même parole, et le
//  Verlauf porté deux `whatsapp_rueckmeldung_erfasst` pour un seul appel
//  reçu. » C'est exactement ce que ce banc mesure : la garde est armée par
//  l'`id`, et une transcription neuve n'en apporte pas.
//
//  CE QUE LE DOUBLON COÛTE ICI : la file de l'Einsatzleitung porte deux fois
//  la même parole, et chacune se laisse valider — la maison croit avoir reçu
//  deux réponses d'un homme qui n'a parlé qu'une fois.
//
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  La porte prend la clef de l'envoi (`src/modules/bestaetigung/repository.js:514`) et rend
//  ce qui est déjà fait quand la clef a déjà été vue — sans erreur rendue à
//  l'appelant, sans second effet. Le premier envoi fait foi.
//
//  LA CLEF VIT SUR LE RETOUR RANGÉ, et elle n'entre que si elle a été DITE :
//  une transcription sans clef garde la forme exacte qu'elle avait hier.
//
//  ET CE QUE LA FORME (a) N'ÉTEINT PAS TOUTE SEULE : elle est pilotée par
//  l'ÉMETTEUR, donc un envoi sans clef double encore. La dernière clause le
//  MESURE au lieu de le taire ; elle tombera quand l'écran frappera sa clef,
//  et devra alors être relue, pas supprimée.
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { rueckRepository, RUECK_KEY } from "../../modules/bestaetigung/repository.js";
import { monde, registreDitVert, journalTous, deuxFois } from "./_didem-banc.js";

const PORTE = "rueckRepository.erfassen";
const LIGNE = "src/modules/bestaetigung/repository.js:514";

/** La parole de Jonas Weber, transcrite par l'Einsatzleitung. Aucun `id`. */
const RETOUR = { tag: "2026-11-26", name: "Jonas Weber", antwort: "bestaetigt",
  quelle: "whatsapp", schichtKey: "b0:t3:0", erfasst_von: "VT2609 Einsatzleitung · Marek Wolf" };

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-rueck-2026-11-26-jonas-b05";

const file = async () => (await sGet(RUECK_KEY, [])) || [];

describe(`LAUF 4 · D-IDEM ④ · ${PORTE} — une parole transcrite deux fois fait deux retours`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT QUAND LE RETOUR PORTE SON ID — le témoin contraire", async () => {
    const avec = { ...RETOUR, id: "wr-1764150000000-abc" };
    await rueckRepository.erfassen({ ...avec });
    await rueckRepository.erfassen({ ...avec });
    expect(await file(), `${LIGNE} : avec son id, le même retour ne se transcrit qu'une fois`).toHaveLength(1);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UN retour", async () => {
    await deuxFois(rueckRepository.erfassen, { ...RETOUR, clientRequestId: RUF });
    const l = await file();
    expect(l.length, `${PORTE} (${LIGNE}) : deux transcriptions de la même parole de Jonas Weber ont posé ${l.length} retour(s) dans la file de l'Einsatzleitung`).toBe(1);
  });

  it("④ ET LA TRACE NE DOUBLE PAS, ce que la l.494-501 promettait", async () => {
    await deuxFois(rueckRepository.erfassen, { ...RETOUR, clientRequestId: RUF });
    const j = await journalTous("whatsapp_rueckmeldung_erfasst");
    expect(j.length, `${PORTE} : ${j.length} lignes « whatsapp_rueckmeldung_erfasst » pour un seul appel reçu`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux transcriptions DISTINCTES restent deux retours", async () => {
    // Un homme peut parler deux fois le même jour — se corriger, par exemple.
    await rueckRepository.erfassen({ ...RETOUR, clientRequestId: `${RUF}-a` });
    await rueckRepository.erfassen({ ...RETOUR, clientRequestId: `${RUF}-b` });
    expect((await file()).length, `${PORTE} : deux transcriptions distinctes doivent rester deux retours`).toBe(2);
  });

  it("⑦ ET LA PORTE REND TOUJOURS LE RETOUR QUI EST AU MAGASIN — c'est ce qui sauve la chaîne `erfasse → validiere`", async () => {
    // LA QUESTION QUE CETTE CLAUSE FERME. L'écran de l'Einsatzleitung
    // (`bestaetigung/components/UnbestaetigtBoard.jsx`) transcrit PUIS valide
    // dans la foulée (décision de le propriétaire du 12.10). Il validait avec l'id de
    // l'objet qu'il venait de FABRIQUER — or `neueRueckmeldung` frappe un id
    // neuf à chaque appel. Sur un envoi rejoué, la porte dédoublonne et rend
    // le PREMIER retour : l'id local ne désigne alors RIEN qui soit rangé, et
    // la validation qui suit viserait un introuvable, dans un flux qui écrit
    // de la PRÉSENCE.
    //  CE QUE LA PORTE GARANTIT, et que l'écran peut donc lire : ce qu'elle
    // rend est TOUJOURS le retour tel qu'il est au magasin — le neuf quand
    // elle écrit, le premier quand la clef a déjà été vue. L'écran prend donc
    // l'id du RETOUR RENDU, et la chaîne tient dans les deux cas.
    const neuf = await rueckRepository.erfassen({ ...RETOUR, clientRequestId: RUF });
    const rejoue = await rueckRepository.erfassen({ ...RETOUR, clientRequestId: RUF, id: "autre-id-fabrique" });
    const l = await file();
    expect(l.length, "un seul retour au magasin").toBe(1);
    // Le retour rendu au rejeu est CELUI QUI EST RANGÉ, pas l'objet présenté.
    expect(rejoue.id, "la porte rend le retour du magasin").toBe(neuf.id);
    expect(l.some((r) => r && r.id === rejoue.id),
      "l'id rendu est rangé — la validation peut le viser").toBe(true);
    expect(l.some((r) => r && r.id === "autre-id-fabrique"),
      "et l'id fabriqué par le second envoi n'est NULLE PART").toBe(false);
  });

  it("⑥ ET LA CLEF N'ENTRE QUE SI ELLE A ÉTÉ DITE : un retour sans clef garde sa forme", async () => {
    // La porte ne range pas un « on ne sait pas » déguisé en valeur.
    await rueckRepository.erfassen({ ...RETOUR });
    const l = await file();
    expect(Object.prototype.hasOwnProperty.call(l[0], "clientRequestId"),
      `${PORTE} : un retour sans clef ne doit pas porter un champ vide`).toBe(false);
    // Et le reste de l'AVANT subsiste tant que l'émetteur ne frappe pas : un
    // second envoi sans clef transcrit encore une seconde fois.
    await rueckRepository.erfassen({ ...RETOUR });
    expect((await file()).length, `${PORTE} : sans clef d'émetteur, deux envois transcrivent encore deux fois`).toBe(2);
  });
});
