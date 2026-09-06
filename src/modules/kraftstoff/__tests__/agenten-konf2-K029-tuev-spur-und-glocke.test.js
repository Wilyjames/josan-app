// ============================================================
//  K029 — « DÉCISION 11 : LA TRACE ET LA CLOCHE », CONFIRMÉE ROUGE
//  À L'ÉCRAN LE 06.09.2026, RÉPARÉE ICI.
//
//  CE QUE LE REGISTRE PROMETTAIT (KORREKTUREN-REGISTER.json, K029) :
//    « Code neuf `anfrage_tuev_abgelehnt` … avec véhicule, homme, date du TÜV
//      et montant ; cloche `prioritaet: hoch` au `dispo:fuhrpark` — et RIEN
//      chez le Mitarbeiter. »
//
//  CE QUE LA CONFIRMATION A LU (K029.confirm.json, voie2, port 4195, build
//  CN_pofE6) : « ~450 lignes de Verlauf lues sur deux passages, ZÉRO
//  occurrence de `anfrage_tuev_abgelehnt` / « Anfrage abgelehnt — TÜV
//  abgelaufen ». Aucune cloche `fahrzeug_tuev` non plus. » Verdict ROUGE,
//  même cause racine que K026.
//
//  LA CAUSE, TROUVÉE AU BANC — ELLE N'EST PAS DANS LA PORTE :
//  le code de `tuevTor` est juste, à la bonne place, avec le bon destinataire
//  (le banc voisin `agenten-phase2-kraftstoff-entscheidung-11-…` le tient
//  depuis le 05.09). Mais l'ÉCRAN refuse AVANT lui, et il refuse si bien que
//  `einreichen` n'est plus atteignable par un geste de souris : la ligne du
//  véhicule bloqué est `disabled` (KraftstoffAnfrage.jsx, étape ④) et le
//  bouton d'envoi aussi (étape ⑤). La trace ① et la cloche ② de la décision
//  n°11 n'existaient donc POUR PERSONNE — alors même que le refus ③, lui,
//  était bien à l'écran (K027/K030, VERTS).
//
//  CE QUI EST RÉPARÉ : l'acte du refus (trace + cloche) est séparé du
//  jugement et rendu appelable par l'écran — `kraftstoffRepository.
//  tuevAbweisen`. UNE seule écriture pour les deux surfaces : même code, même
//  cloche, même mot daté. Ce banc mesure les deux chemins, et il mesure que
//  le second n'a pas abîmé le premier.
//
//  RIEN N'EST FIGÉ (bord ④ de S44 : « les dates du TÜV ne sont jamais
//  figées ») : les fiches portent des dates relatives, les verdicts viennent
//  de l'horloge — comme la porte elle-même.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../repository.js";
import { FUHRPARK_KEY } from "../../fuhrpark/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { TUEV_ANFRAGE_HINWEIS } from "../../fuhrpark/logic.js";
import { aktionLabel } from "../../verlauf/aktionen.js";

/** Une date relative à AUJOURD'HUI, en ISO — jamais un littéral figé. */
const tag = (versatz) => {
  const d = new Date(Date.now() + versatz * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** La même date, telle que l'homme la LIT (n°26c-date). */
const tagDe = (versatz) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tag(versatz));
  return `${m[3]}.${m[2]}.${m[1]}`;
};

const TUEV_WEG = tag(-7);
const parkplatz = () => ({
  fahrzeuge: [
    { id: "FZ-207", kennzeichen: "P-FZ-HAN-JS-207", typ: "auto", name: "VW Crafter",
      tuevBis: TUEV_WEG, status: "verfuegbar" },
    { id: "FZ-412", kennzeichen: "P-FZ-HAN-JS-412", typ: "auto", name: "VW Crafter",
      tuevBis: tag(23), status: "verfuegbar" },
    { id: "FZ-88", kennzeichen: "P-FZ-HAN-JS-88", typ: "auto", tuevBis: null, status: "verfuegbar" },
  ],
  zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [],
});

/** Ce que l'ÉCRAN passe quand il a refusé : le véhicule, l'homme, le montant
 *  dont on parlait. Pas de Schicht, pas d'adresse : rien n'est déposé. */
const bildschirmRefus = (fahrzeugId, extra = {}) => ({
  maId: "P-MA-KOWALSKI", name: "P-Piotr Kowalski",
  fahrzeugId, betragVorschlag: 120, ...extra,
});

/** La demande complète — pour le chemin de la PORTE (non-régression). */
const anfrage = (fahrzeugId, extra = {}) => ({
  maId: "P-MA-KOWALSKI", name: "P-Piotr Kowalski",
  besonderheit: true, besonderheitGrund: "P-Sonderfahrt KW37",
  schichtId: null, fahrzeugTyp: "auto", fahrzeugId,
  startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: "Lindenweg 7, 30159 Hannover",
  betragVorschlag: 120, ...extra,
});

const beimFuhrpark = async () =>
  (await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" }))
    .filter((n) => n.typ === "fahrzeug_tuev");
const tuevZeilen = async () =>
  (await verlaufListe()).filter((l) => l.aktion === "anfrage_tuev_abgelehnt");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  await sSet(FUHRPARK_KEY, parkplatz());
});

describe("K029 · LE REFUS D'ÉCRAN LAISSE ENFIN SA TRACE", () => {
  it("① LE CŒUR — l'écran a refusé, et le Verlauf le dit : véhicule, homme, date, montant", async () => {
    const motif = await kraftstoffRepository.tuevAbweisen(bildschirmRefus("FZ-207"));
    expect(motif, "le magasin rend le motif, du même mot que la porte")
      .toBe(`P-FZ-HAN-JS-207 · TÜV abgelaufen seit ${tagDe(-7)} — ${TUEV_ANFRAGE_HINWEIS}`);
    const [zeile, ...rest] = await tuevZeilen();
    expect(zeile, "K029 : la ligne que la confirmation n'a PAS trouvée en production").toBeTruthy();
    expect(rest, "une seule ligne pour un seul refus").toHaveLength(0);
    expect(zeile.domaene).toBe("kraftstoff");
    expect(zeile.nachher).toBe("abgelehnt");
    const d = zeile.details || {};
    expect(d.fahrzeug, "la ligne NOMME la voiture").toBe("P-FZ-HAN-JS-207");
    expect(d.mitarbeiter, "et l'homme").toBe("P-Piotr Kowalski");
    expect(d.tuevSeit, "et depuis quand, en clair (n°26c-date)").toBe(tagDe(-7));
    expect(d.betrag, "et de combien on parlait (Q7)").toContain("120");
    expect(zeile.grund, "le motif complet voyage avec").toContain("TÜV abgelaufen seit");
  });

  it("② la cloche part au FUHRPARK, en `hoch` — et RIEN chez le Mitarbeiter (S44)", async () => {
    await kraftstoffRepository.tuevAbweisen(bildschirmRefus("FZ-207"));
    const meine = await beimFuhrpark();
    expect(meine, "1 alerte au Fuhrpark : c'est lui qui range la voiture").toHaveLength(1);
    expect(meine[0].prioritaet).toBe("hoch");
    expect(meine[0].titel).toBe("Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen");
    expect(meine[0].text).toContain("P-FZ-HAN-JS-207");
    expect(meine[0].text, "avec sa date, comme le refus").toContain(tagDe(-7));
    expect(meine[0].text, "et l'homme qui a voulu partir avec").toContain("P-Piotr Kowalski");
    const beimMa = await notificationsRepository.list({ art: "ma", id: "P-MA-KOWALSKI" });
    expect(beimMa.filter((n) => n.typ === "fahrzeug_tuev"),
      "0 chez l'homme : il LIT le refus en face").toHaveLength(0);
  });

  it("③ ce n'est PAS une porte : rien n'est levé, et aucune demande n'est déposée", async () => {
    await expect(kraftstoffRepository.tuevAbweisen(bildschirmRefus("FZ-207"))).resolves.toBeTruthy();
    const u = await kraftstoffRepository.uebersicht("P-MA-KOWALSKI");
    expect(u.anfragen, "l'écran a refusé : il n'y a pas de demande").toHaveLength(0);
    expect(u.bewegungen, "et pas un centime n'a bougé").toHaveLength(0);
  });

  it("④ L'ÉCRAN NE PEUT PAS FAIRE SONNER LE FUHRPARK TOUT SEUL — le magasin re-juge", async () => {
    for (const a of [bildschirmRefus("FZ-412"), bildschirmRefus("FZ-88"),
      bildschirmRefus("FZ-INEXISTANT"), bildschirmRefus(null), {}])
      expect(await kraftstoffRepository.tuevAbweisen(a),
        "TÜV valable, fiche sans date, id inconnu, aucun véhicule : rien à écrire").toBeNull();
    expect(await tuevZeilen(), "aucune ligne inventée").toHaveLength(0);
    expect(await beimFuhrpark(), "aucune cloche inventée").toHaveLength(0);
  });

  it("⑤ deux passages devant le même refus ne font pas deux cloches (id fixe par véhicule)", async () => {
    await kraftstoffRepository.tuevAbweisen(bildschirmRefus("FZ-207"));
    await kraftstoffRepository.tuevAbweisen(bildschirmRefus("FZ-207"));
    expect(await beimFuhrpark(), "la cloche vaut pour la voiture, pas pour le clic").toHaveLength(1);
  });

  it("⑥ le code a son libellé — le Verlauf le rend en clair, pas en forme machine (k1676)", () => {
    expect(aktionLabel("anfrage_tuev_abgelehnt")).toBe("Anfrage abgelehnt — TÜV abgelaufen");
    expect(aktionLabel("anfrage_tuev_abgelehnt"), "jamais le repli brut")
      .not.toBe("anfrage tuev abgelehnt");
  });
});

describe("K029 · LA PORTE N'A PAS BOUGÉ (non-régression du découpage)", () => {
  it("⑦ `einreichen` refuse toujours, du même mot daté, et n'écrit rien", async () => {
    await expect(kraftstoffRepository.einreichen(anfrage("FZ-207")))
      .rejects.toThrow(`P-FZ-HAN-JS-207 · TÜV abgelaufen seit ${tagDe(-7)} — ${TUEV_ANFRAGE_HINWEIS}`);
    const u = await kraftstoffRepository.uebersicht("P-MA-KOWALSKI");
    expect(u.anfragen, "signature d'échec de S44 : la demande ne passe pas").toHaveLength(0);
  });

  it("⑧ la porte laisse la MÊME trace et la MÊME cloche que l'écran", async () => {
    await expect(kraftstoffRepository.einreichen(anfrage("FZ-207"))).rejects.toThrow();
    const [zeile] = await tuevZeilen();
    expect(zeile.details.fahrzeug).toBe("P-FZ-HAN-JS-207");
    expect(zeile.details.tuevSeit).toBe(tagDe(-7));
    const [n] = await beimFuhrpark();
    expect(n.prioritaet).toBe("hoch");
    expect(n.titel).toBe("Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen");
  });

  it("⑨ LE DOUTE NE REFUSE JAMAIS : le TÜV valable, l'id inconnu et la fiche sans date passent", async () => {
    const neu = await kraftstoffRepository.einreichen(anfrage("FZ-412", { clientRequestId: "c-0" }));
    expect(neu.status).toBe("eingereicht");
    await kraftstoffRepository.einreichen(anfrage(null, { clientRequestId: "c-1" }));
    await kraftstoffRepository.einreichen(anfrage("FZ-INEXISTANT", { clientRequestId: "c-2" }));
    await kraftstoffRepository.einreichen(anfrage("FZ-88", { clientRequestId: "c-3" }));
    const u = await kraftstoffRepository.uebersicht("P-MA-KOWALSKI");
    expect(u.anfragen).toHaveLength(4);
    expect(await tuevZeilen(), "et aucun refus n'est tracé pour ce qui est passé").toHaveLength(0);
  });

  it("⑩ écran PUIS porte sur la même voiture : deux actes tracés, une seule cloche", async () => {
    await kraftstoffRepository.tuevAbweisen(bildschirmRefus("FZ-207"));
    await expect(kraftstoffRepository.einreichen(anfrage("FZ-207"))).rejects.toThrow();
    expect(await tuevZeilen(), "le journal est append-only : deux refus, deux lignes").toHaveLength(2);
    expect(await beimFuhrpark(), "mais le Fuhrpark n'a qu'UNE voiture à ranger").toHaveLength(1);
  });
});
