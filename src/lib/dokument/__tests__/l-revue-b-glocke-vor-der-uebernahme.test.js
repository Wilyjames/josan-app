// ============================================================
//  l-revue-b (11.11.2026) — LA DERNIÈRE SIGNATURE SONNAIT CHEZ LE MANAGER
//  AVANT QUE LE SERVEUR PORTE LA SIGNATURE.
//
//  CE QUE LA PERSONNE VOYAIT. Un compte Mitarbeiter signe la DERNIÈRE zone
//  d'un Leistungsnachweis. La garde du compte Mitarbeiter (trg_15,
//  `app_state_ma_dokumente`) ne refuse pas une écriture qu'elle ne reconnaît
//  pas : elle recoud la liste SANS elle, et `dokument_setzen` répond « ok ».
//  L'appareil le dit depuis le hotfix r363.1 (« NICHT gespeichert »), mais le
//  retour au LN-Manager était DÉJÀ parti : le PDF rangé au magasin d'octets,
//  la cloche « Unterschrieben von … » chez le manager, et
//  `ausgangsdokument_zurueck_an_manager` au Verlauf — pour une signature qui
//  n'existe pas. Le manager voit arriver un LN rendu ; le serveur garde
//  « gesendet ». Et le PDF reste orphelin.
//
//  CE QUE LA MAISON DIT DÉJÀ, DEUX FOIS :
//   · `lib/dokument/unterschriftUebernommen.js`, en-tête du hotfix r363.1 :
//     « Das Gerät sagte « gespeichert », DIE GLOCKE GING AN DEN LN-MANAGER,
//     der Server behielt « gesendet » » — la cloche est NOMMÉE comme partie du
//     défaut que ce hotfix corrige. Il a corrigé la phrase de l'appareil, pas
//     la cloche.
//   · `ablage.js`, Wortlaut 526 ② (la cloche d'une signature qui ne clôt pas) :
//     « Après l'écriture : une cloche ne raconte pas un geste que la fiche ne
//     porte pas. » La même doctrine, douze lignes plus bas.
//
//  CE QUI N'A PAS PU ÊTRE FAIT, ET POURQUOI — c'est mesuré, pas supposé.
//  Couper l'écriture en DEUX (signature → confirmation → retour → fiche du
//  retour) serait plus propre encore : le PDF ne serait même pas tiré pour une
//  signature refusée. Essayé, et REFUSÉ PAR LE SERVEUR : au banc réel
//  `src/__tests__/k4/signatur-speichern-pglite.test.js` ①, la seconde écriture
//  — qui ne porte aucune signature neuve — est recousue par la garde du compte
//  Mitarbeiter, et le serveur ne garde aucun `rueckmeldung` (« rueckmeldung:
//  true » attendu, « false » obtenu). La fiche du retour ne monte qu'AVEC la
//  signature. La fiche part donc en UNE écriture, comme avant ; seule la
//  SONNERIE (et la trace) passe après la confirmation — `laeuten: false` de
//  `rueckmeldungVorbereiten`, dont la règle reste en un seul endroit.
//
//  CE QUI RESTE IMPARFAIT, ET DIT. Le PDF est tiré et déposé avant la
//  confirmation : signature refusée, il reste au magasin sans fiche. Il est
//  alors NOMMÉ dans la trace du refus (`rueckwegDatei`) au lieu de disparaître
//  sans témoin ; rien n'est effacé ici (on archive, on ne supprime pas).
//
//  BANC : le vrai `storage.js` en mode démo, la cloche doublée et relue
//  (comme `b1b-ablage-sechs-defekte`). La garde du serveur est jouée en
//  recousant la liste écrite SANS la signature neuve — exactement ce que
//  trg_15 fait. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

// LA GARDE DU COMPTE MITARBEITER, jouée : l'écriture répond « ok », la liste
// rangée ne porte PAS la signature neuve. `WACHE.naeht` l'arme pour un geste.
const WACHE = vi.hoisted(() => ({ naeht: false }));
vi.mock("../../storage.js", async (orig) => {
  const m = await orig();
  return {
    ...m,
    sSet: async (key, wert, ...rest) => {
      if (WACHE.naeht && Array.isArray(wert)) {
        const ohne = wert.map((d) => (d && Array.isArray(d.unterschriften) && d.unterschriften.length
          ? { ...d, unterschriften: d.unterschriften.slice(0, -1) } : d));
        return m.sSet(key, ohne, ...rest);
      }
      return m.sSet(key, wert, ...rest);
    },
  };
});

const { MEM, setDemo, sGet, sSeriell, ausstehendeSchreibungen } = await import("../../storage.js");
const { setVerlaufAkteur, EVENTLOG_KEY } = await import("../../verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { neuesDokument } = await import("../objekt.js");
const { lnwEntwurf, lnwPerioden } = await import("../../lnw.js");
const KM = await import("../kundenmodus.js");
const { normKunde, LNW_INFRAGO } = await import("../../kunden.js");
await import("jspdf");
await import("jspdf-autotable");

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const MA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const einsatz = (name) => ({ id: `2026-10-05-${name}`, datum: "2026-10-05", name, funktion: "150 SA",
  zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [einsatz("Berta Muster"), einsatz("Dora Muster")];

const dateien = () => Object.keys(MEM).filter((k) => k.startsWith("file:"));
async function journal() {
  await sSeriell(EVENTLOG_KEY, async () => null);
  await sSeriell(EVENTLOG_KEY, async () => null);
  return (await sGet(EVENTLOG_KEY, [])).map((e) => e.aktion);
}

let gabarit, zonen;
beforeEach(async () => {
  setDemo(true);
  WACHE.naeht = false;
  GLOCKE.lots.length = 0;
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Berta Muster", drole: "mitarbeiter" });
  const r = lnwEntwurf({
    kunde: normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }),
    baustelleKey: "bs-musterstadt",
    periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0],
    einsaetze: EINS(), kopf: { baustelle: "Musterstadt", anr: "A-REV-B-1" },
  });
  gabarit = r.gabarit;
  zonen = (gabarit.unterschriften || []).filter((z) => z && z.art === "zone").map((z) => String(z.id));
  const dok = { ...neuesDokument({ id: "lnw-rev-b", ...r.entwurf, jetzt: "2026-10-05T06:00:00.000Z" }), zustand: "gesendet" };
  MEM[DOKUMENTE_KEY] = [dok];
});

/** La zone de droit `kunde` (« auftraggeber », la DERNIÈRE d'un LNW) se signe
 *  en mode client, sur l'appareil de la Sakra — le geste de k4 ①. */
async function zeichnen(zone) {
  if (zone !== "auftraggeber") {
    return dokumentAblage.unterschreiben("lnw-rev-b", gabarit,
      { zone, bild: STRICH, person: MA, einsaetze: EINS(), ereignisId: "ev-" + zone });
  }
  const kz = KM.kundenZonen(gabarit)[0];
  const dokument = (await sGet(DOKUMENTE_KEY, [])).find((d) => d.id === "lnw-rev-b");
  const sitzung = KM.kundenModusSitzung({ dokument, zone: kz, person: MA, am: new Date().toISOString() });
  return KM.kundenModusSchreiben({
    ablage: dokumentAblage, dokumentId: "lnw-rev-b", gabarit, sitzung, person: MA, einsaetze: EINS(),
    bild: STRICH, kundenName: "HERR BEISPIEL", angaben: { organisation: "DB InfraGO" },
    ereignisId: "ev-bau-1", zeit: new Date().toISOString(),
    warteschlange: ausstehendeSchreibungen, dokumenteKey: DOKUMENTE_KEY,
  });
}

/** Signe toutes les zones sauf la dernière ; rend la dernière. */
async function bisZurLetzten() {
  for (const zone of zonen.slice(0, -1)) {
    const r = await zeichnen(zone);
    expect(r.refus, "préparation : " + zone + " " + JSON.stringify(r.refus || {})).toBeFalsy();
    expect(r.vollstaendig, "préparation : " + zone + " ne doit pas clore").toBeFalsy();
  }
  return zonen[zonen.length - 1];
}

describe("la dernière signature ne sonne plus chez le manager avant que le serveur la porte", () => {
  it("le serveur recoud la liste sans la signature : aucun retour n'est parti, aucun PDF n'est rangé", async () => {
    const derniere = await bisZurLetzten();
    const avantDateien = dateien().length;
    GLOCKE.lots.length = 0;

    WACHE.naeht = true;
    const r = await zeichnen(derniere);

    // ce que le hotfix r363.1 garantit déjà
    expect(r.refus && r.refus.code).toBe("unterschrift_nicht_uebernommen");
    // ce que ce banc ajoute
    expect.soft(GLOCKE.lots.flat().length, "aucune cloche pour une signature que le serveur n'a pas prise").toBe(0);
    const j = await journal();
    expect.soft(j, "aucun retour au Verlauf").not.toContain("ausgangsdokument_zurueck_an_manager");
    expect.soft(j, "le refus entre au Verlauf").toContain("ausgangsdokument_unterschrift_nicht_uebernommen");
    expect.soft(r.rueckmeldung, "la porte ne rend pas un retour").toBeFalsy();
    // le PDF préparé n'est pas effacé : il est NOMMÉ (voir l'en-tête)
    const spur = (await sGet(EVENTLOG_KEY, [])).find((e) => e.aktion === "ausgangsdokument_unterschrift_nicht_uebernommen");
    expect.soft(JSON.stringify(spur || {}), "le PDF orphelin est nommé dans la trace du refus").toContain("rueckwegDatei");
    expect(dateien().length, "le PDF est tiré avant la confirmation : c'est dit, pas caché").toBe(avantDateien + 1);
  }, 60000);

  it("le client a signé sur l'appareil de la Sakra : le retour n'est pas « zurückgemeldet von » LE CLIENT", async () => {
    // L5, concept LN digital §3.5 — « deux personnes restent distinguées : le
    // client sous le nom qu'il a déclaré est l'acteur, le Sakra est nommé à
    // part ». La cloche du manager dit « Unterschrieben von: … » (les
    // signataires, le client compris) PUIS « Zurückgemeldet von … ». Le retour
    // est le geste de la MAISON, sur l'appareil de la Sakra : y mettre le nom
    // tapé du client attribue à quelqu'un d'extérieur une action qu'il n'a pas
    // faite — et c'est le manager qui le lit.
    const derniere = await bisZurLetzten();
    GLOCKE.lots.length = 0;
    const r = await zeichnen(derniere);
    expect(r.refus, JSON.stringify(r.refus || {})).toBeFalsy();
    const texte = GLOCKE.lots.flat().map((n) => String((n && n.text) || "")).join(" | ");
    expect(texte, "le client reste nommé comme SIGNATAIRE").toContain("HERR BEISPIEL");
    expect(texte, "mais pas comme auteur du retour").not.toContain("Zurückgemeldet von HERR BEISPIEL");
    expect(texte).toContain("Zurückgemeldet von " + MA.name);
    const auServeur = (await sGet(DOKUMENTE_KEY, []))[0];
    expect(auServeur.rueckmeldung.von, "la fiche du retour nomme le compte de la maison").toBe(MA.name);
  }, 60000);

  it("témoin — le serveur porte la signature : le retour part, la fiche le dit, le journal le porte", async () => {
    const derniere = await bisZurLetzten();
    GLOCKE.lots.length = 0;
    const r = await zeichnen(derniere);
    expect(r.refus, JSON.stringify(r.refus || {})).toBeFalsy();
    expect(r.vollstaendig).toBe(true);
    expect(r.rueckmeldung && r.rueckmeldung.dateiId, "le PDF de retour est rangé").toBeTruthy();
    expect(GLOCKE.lots.flat().length, "le manager est prévenu").toBeGreaterThan(0);
    expect(await journal()).toContain("ausgangsdokument_zurueck_an_manager");
    const auServeur = (await sGet(DOKUMENTE_KEY, []))[0];
    expect(auServeur.rueckmeldung && auServeur.rueckmeldung.dateiId, "la fiche du retour est rangée").toBeTruthy();
    expect(auServeur.unterschriften.length, "la signature est rangée").toBe(zonen.length);
  }, 60000);
});
