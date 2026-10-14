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
//  CE BANC EST **ROUGE PAR DESSEIN** ; il passe au vert avec la forme
//  d'idempotence retenue par Wilfrid (§6 point 2 ; recommandation (a)).
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { rueckRepository, RUECK_KEY } from "../../modules/bestaetigung/repository.js";
import { monde, registreDitVert, journalTous, deuxFois } from "./_didem-banc.js";

const PORTE = "rueckRepository.erfassen";
const LIGNE = "src/modules/bestaetigung/repository.js:502";

/** La parole de Jonas Weber, transcrite par l'Einsatzleitung. Aucun `id`. */
const RETOUR = { tag: "2026-11-26", name: "Jonas Weber", antwort: "bestaetigt",
  quelle: "whatsapp", schichtKey: "b0:t3:0", erfasst_von: "VT2609 Einsatzleitung · Marek Wolf" };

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

  it("③ LE COMPORTEMENT VOULU : la même parole transcrite deux fois n'est QU'UN retour", async () => {
    await deuxFois(rueckRepository.erfassen, RETOUR);
    const l = await file();
    expect(l.length, `${PORTE} (${LIGNE}) : deux transcriptions de la même parole de Jonas Weber ont posé ${l.length} retour(s) dans la file de l'Einsatzleitung`).toBe(1);
  });

  it("④ ET LE JOURNAL PORTE LE DOUBLON, ce que la l.494-501 promet d'éviter", async () => {
    await deuxFois(rueckRepository.erfassen, RETOUR);
    const j = await journalTous("whatsapp_rueckmeldung_erfasst");
    expect(j.length, `${PORTE} : ${j.length} lignes « whatsapp_rueckmeldung_erfasst » pour un seul appel reçu`).toBe(1);
  });
});
