// ============================================================
//  l-revue-b (11.11.2026) · n°50 — LE RETOUR GARDE L'ATTRIBUTION DU PREMIER
//  RETOUR. Décision d'A.chef-lib du 11.11.2026, sur mon constat du lot 11 :
//  « une ligne signée après le gel met le dossier à jour (§3.6), mais
//  l'attribution du retour reste celle du premier retour ; la fiche ne doit
//  pas nommer le salarié de la ligne comme celui qui a rendu le document ».
//
//  CE QUI SE PASSAIT. `rueckmeldungVorbereiten` ne retient un retour déjà
//  fait que si « même version ET même compte de signatures ». Une signature
//  qui s'ajoute APRÈS le retour le fait donc repasser — c'est voulu : les
//  obligations papier et les preuves se remesurent. Mais la fiche réécrivait
//  aussi `von`, et ce `von`-là est le signataire : le dossier nommait comme
//  « Zurückgemeldet von » quelqu'un qui n'avait pas rendu le document.
//
//  Rendre est UN acte, avec son auteur et son heure. Les deux restent ceux du
//  premier retour de CETTE version ; ce qui se met à jour, c'est le dossier
//  (le tirage, le compte de preuves, les obligations papier, l'empreinte).
//  Une version neuve repart sans retour du tout (`neueVersion`), donc
//  l'attribution ne traverse pas les versions.
//
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

const { MEM, setDemo, sGet, sSet } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { zonenVon } = await import("../unterschrift.js");
const { normDokument, Z_ZURUECK } = await import("../objekt.js");
const { lnwEntwurf, lnwPerioden } = await import("../../lnw.js");
const { normKunde, LNW_FWD } = await import("../../kunden.js");
await import("jspdf");
await import("jspdf-autotable");

//  Un trait de signature : trois points, pas une image.
const strich = (t) => `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="4" height="2"><text>${t}</text></svg>`).toString("base64")}`;

const EINSATZ = { id: "e1", datum: "2099-01-05", name: "Anna Beispiel", funktion: "150 SA",
  zweitfunktion: "", von: "06:00", bis: "14:00", status: "", sid: null };

const alle = async () => await sGet(DOKUMENTE_KEY, []);
const dok = async () => (await alle())[0];

/** Un VRAI FWD, par le vrai constructeur, rangé au magasin comme l'écran le
 *  trouve : la porte du retour n'accepte qu'un Leistungsnachweis. */
let GABARIT = null;
async function fwd() {
  const r = lnwEntwurf({
    kunde: normKunde({ name: "Beispiel Bahnbau", lnwTyp: LNW_FWD }),
    periode: lnwPerioden({ von: "2099-01-05", bis: "2099-01-06" })[0],
    einsaetze: [EINSATZ], kopf: { baustelle: "Beispielstrecke Ost" }, baustelleKey: "2099-01|0",
  });
  expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
  GABARIT = r.gabarit;
  const d = normDokument({ ...r.entwurf, id: "lnw1", zustand: Z_ZURUECK });
  await sSet(DOKUMENTE_KEY, [d]);
  return d;
}

async function signiere(zone, person, ereignisId, stunde, drole = null) {
  const vorhanden = zonenVon(GABARIT, await dok()).map((z) => z.id);
  expect(vorhanden, JSON.stringify(vorhanden)).toContain(zone);
  const r = await dokumentAblage.unterschreiben((await dok()).id, GABARIT, {
    zone, bild: strich(person), person: { name: person, ...(drole ? { drole } : {}) }, ereignisId, einsaetze: [EINSATZ],
    zeit: `2099-01-06T${stunde}:00:00.000Z`,
  });
  expect(r.refus, JSON.stringify(r.refus || {})).toBeFalsy();
  return r;
}

beforeEach(async () => {
  setDemo(true);
  GLOCKE.lots.length = 0;
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Clara Muster", drole: "teamleiter" });
});

describe("anManagerZurueck · qui a rendu le document reste qui l'a fait", () => {
  it("① une signature de PLUS met le dossier à jour, mais ne change pas l'auteur du retour", async () => {
    await fwd();
    await signiere("vorgesetzter", "Clara Muster", "e1", "10", "teamleiter");
    const un = await dokumentAblage.anManagerZurueck((await dok()).id, GABARIT, { von: "Clara Muster" });
    expect(un.refus, JSON.stringify(un.refus || {})).toBeFalsy();
    const premier = (await dok()).rueckmeldung;
    expect(premier.von).toBe("Clara Muster");
    expect(premier.unterschriften).toBe(1);

    //  La ligne du salarié, signée APRÈS le retour.
    await signiere("zeile:blatt1:0", "Anna Beispiel", "e2", "12");
    expect((await dok()).unterschriften).toHaveLength(2);

    const deux = await dokumentAblage.anManagerZurueck((await dok()).id, GABARIT, { von: "Anna Beispiel" });
    expect(deux.refus, JSON.stringify(deux.refus || {})).toBeFalsy();
    expect(deux.wiederholung, "le compte de preuves a bougé : le dossier se remesure").toBeFalsy();

    const apres = (await dok()).rueckmeldung;
    // ← rouge avant : « Zurückgemeldet von Anna Beispiel », qui n'a rien rendu.
    expect(apres.von, "l'auteur du retour est celui du PREMIER retour").toBe("Clara Muster");
    expect(apres.am, "et son heure avec lui — rendre est UN acte").toBe(premier.am);
    // LE DOSSIER, LUI, EST À JOUR : c'est tout l'objet du second passage.
    expect(apres.unterschriften, "les preuves comptées à neuf").toBe(2);
    expect(apres.dateiId, "un tirage neuf, qui porte les deux signatures").not.toBe(premier.dateiId);
    expect(apres.version).toBe(premier.version);
  }, 60000);

  it("② TÉMOIN — sans rien de neuf, le retour se RETROUVE, il ne se refait pas (§3.6)", async () => {
    await fwd();
    await signiere("vorgesetzter", "Clara Muster", "e1", "10", "teamleiter");
    const un = await dokumentAblage.anManagerZurueck((await dok()).id, GABARIT, { von: "Clara Muster" });
    expect(un.refus).toBeFalsy();
    const premier = (await dok()).rueckmeldung;
    const deux = await dokumentAblage.anManagerZurueck((await dok()).id, GABARIT, { von: "Clara Muster" });
    expect(deux.wiederholung, "ni second tirage, ni seconde réception").toBe(true);
    expect((await dok()).rueckmeldung).toEqual(premier);
  }, 60000);

  it("③ TÉMOIN — le PREMIER retour nomme bien celui qui le fait, salarié compris", async () => {
    await fwd();
    await signiere("zeile:blatt1:0", "Anna Beispiel", "e1", "10");
    const r = await dokumentAblage.anManagerZurueck((await dok()).id, GABARIT, { von: "Anna Beispiel" });
    expect(r.refus, JSON.stringify(r.refus || {})).toBeFalsy();
    expect((await dok()).rueckmeldung.von, "l'attribution n'est pas gelée sur un rôle").toBe("Anna Beispiel");
  }, 60000);

  it("④ TÉMOIN — sans aucune signature, il n'y a rien à rendre, et la porte le dit", async () => {
    const e = await fwd();
    const r = await dokumentAblage.anManagerZurueck(e.id, GABARIT, { von: "Clara Muster" });
    expect(r.refus && r.refus.code).toBe("ohne_unterschrift_kein_rueckweg");
    expect((await dok()).rueckmeldung).toBeNull();
  }, 60000);
});
