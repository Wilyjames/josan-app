// ============================================================
//  n°244 — LA SCHICHT ANNULÉE RESTAIT OFFERTE AU MITARBEITER
//
//  Wortlaut 06.08.2026, verbatim : « lorsque un schicht est storniert ou
//  manuellement gelöscht..tout ce qui concerne le schicht doit etre storniert
//  ou geloscht dans toute l application..MEME CHEZ LES MITARBEITER ».
//
//  Mesuré en production le 18.08 sur T4-MA-STORNO, KW 34 — trois consommateurs
//  du MÊME fait, trois réponses :
//      Plan ............ refuse   « 🚫 Nicht bestätigbar: Mittwoch »
//      Kraftstoff ...... exclut   (§508/509, n°243)
//      Check-in ........ OFFRE    « 📍 Ich bin vor Ort » sur le Mi 19.08
//      Schicht-Tausch .. OFFRE    « 19.08.26 · P-TEST17-STORNO · 07:00 »
//  Le jeudi 20.08 — même Baustelle, jour suivant, `✓ bestätigt` — est offert
//  partout : le discriminant est le STATUT, pas la semaine.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. `weekEinsaetze` ne filtre
//  rien (woche.js l. 444) : chaque Einsatz porte son `status` et son `wirk`, et
//  c'est au LECTEUR de trier. Ces deux lecteurs-ci prenaient tout Einsatz
//  portant leur nom. Même défaut que le n°184, dont le balayage s'était arrêté
//  à l'écran mesuré et n'avait pas suivi les actes logés ailleurs.
//
//  CHOIX DE LA RÈGLE : ni `wirk.zaehlt` (il rend TRUE pour « Ausfallschicht
//  bezahlt » — payée, mais personne n'y va : c'est l'avertissement écrit du
//  n°185), ni une copie du §508/509 qui parle de FRAIS. La question est
//  « quelqu'un va-t-il sur place ? », et elle a déjà son nom dans l'app :
//  `niemandVorOrt`. `schichtFindetStatt` y délègue — une seule autorité.
//
//  DEUX ÉTAGES :
//    UNIT  — `schichtFindetStatt` par sa surface exportée, statut par statut.
//    KETTE — les VRAIS modules voisins, dans les deux sens :
//            AMONT  planung (plan réel) + lib/woche `weekEinsaetze` → la
//                   sélection des deux actes du Mitarbeiter ;
//            AVAL   la sélection → `sonstigeAntraegeRepository` : la présence
//                   et le Tausch qui atteignent réellement le magasin.
//            Et le RECOUPEMENT : les trois lecteurs du même fait — Plan
//            (`geplanteSchicht`), Kraftstoff (`schichtWaehlbar`) et Anträge —
//            doivent enfin dire la même chose du jour annulé.
//
//  Les valeurs attendues viennent du Wortlaut (n°116 / n°55 / n°185), du
//  catalogue de statuts de `lib/woche.js` et du plan joué en production —
//  jamais de l'implémentation testée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { weekEinsaetze, emptyBlock, geplanteSchicht, STATUS } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { schichtWaehlbar } from "../../kraftstoff/logic.js";
import { schichtFindetStatt, schonEingecheckt, antragFehler } from "../logic.js";
import { sonstigeAntraegeRepository, SONSTIGE_KEY } from "../repository.js";

const TAG = "17.08-23.08.26";
const MONDAY = "2026-08-17";
const MA = "T4-MA-STORNO";
const MA_ID = "p-n244-ma";
// La semaine réellement jouée en production : le mercredi annulé, le jeudi
// intact. Les deux autres jours portent les variantes d'Ausfall.
const MI = 2, DO = 3, FR = 4, SA = 5;

/** La semaine RÉELLE, dans la forme dépliée que `planungRepository` écrit. */
function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  for (const d of [MI, DO, FR, SA]) {
    b.titles[d] = "P-TEST17-STORNO";
    b.days[d].uhrzeit = "07:00-15:00";
  }
  b.days[MI].status = "Storniert";                  // le jour mesuré à l'écran
  b.days[DO].status = "";                           // le témoin : il a lieu
  b.days[FR].status = "Ausfallschicht bezahlt";     // payé — mais personne n'y va
  b.days[SA].status = "Ausfallschicht unbezahlt";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  for (const d of [MI, DO, FR, SA]) b.pers[0].perDay[d].gemeldet = MA;
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

const einsaetze = async () => weekEinsaetze(await planungRepository.readWeek(TAG));
const vonMa = (E) => E.filter((e) => e.name === MA);
const amTag = (E, d) => vonMa(E).find((e) => e.tag === d);

/** Ce que les DEUX écrans construisent à partir de la sélection : le Check-in
 *  sa `ref`, le Tausch sa `key`. Même relevé, même filtre (MaSonstigeAntraege). */
const auswahl = (E) => vonMa(E).filter(schichtFindetStatt);
const refVon = (week, e) => `${week.tag}:${e.block}:${e.tag}:${MA_ID}`;

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche());
});

// ------------------------------------------------------------
//  UNIT — la règle propre du module, par sa surface exportée
// ------------------------------------------------------------
describe("n°244 · UNIT — schichtFindetStatt sépare « ça a lieu » de « ça n'a pas lieu »", () => {
  it("① une Schicht sans statut particulier a lieu", () => {
    expect(schichtFindetStatt({ status: "" })).toBe(true);
    expect(schichtFindetStatt({ status: "Erfolgreich" })).toBe(true);
  });

  it("② STORNIERT — le cas nommé mot pour mot par le Wortlaut (n°116)", () => {
    expect(schichtFindetStatt({ status: "Storniert" })).toBe(false);
  });

  it("③ TOUTE Ausfallschicht sort — BEZAHLT comprise (avertissement du n°185)", () => {
    // La Schicht est payée, mais personne n'est allé sur le chantier. C'est
    // exactement le piège que `wirk.zaehlt` n'aurait pas vu : il rend TRUE ici.
    expect(schichtFindetStatt({ status: "Ausfallschicht bezahlt" })).toBe(false);
    expect(schichtFindetStatt({ status: "Ausfallschicht unbezahlt" })).toBe(false);
    expect(schichtFindetStatt({ status: "Ausfallschicht" })).toBe(false);
  });

  it("④ « Problem » a bien lieu — on y est, et c'est pour ça qu'on le signale", () => {
    expect(schichtFindetStatt({ status: "Problem" })).toBe(true);
  });

  it("⑤ tout le catalogue de statuts est tranché, sans trou", () => {
    // STATUS est la liste de `lib/woche.js` : si un statut y entre un jour,
    // ce banc oblige à décider ce qu'il vaut pour les actes du Mitarbeiter.
    const verdict = Object.fromEntries(STATUS.map((s) => [s, schichtFindetStatt({ status: s })]));
    expect(verdict).toEqual({
      "": true, "Erfolgreich": true, "Problem": true,
      "Ausfallschicht bezahlt": false, "Ausfallschicht unbezahlt": false,
      "Storniert": false,
    });
  });

  it("⑥ un Einsatz absent ne se devine pas — il sort", () => {
    expect(schichtFindetStatt(null)).toBe(false);
    expect(schichtFindetStatt(undefined)).toBe(false);
  });

  it("⑦ ne pas être CONFIRMÉE n'est pas être annulée — la Schicht reste offerte", () => {
    // Leçon du n°243 : une liste qui se tait envoie contourner l'étape.
    expect(schichtFindetStatt({ status: "", unbestaetigt: true })).toBe(true);
  });
});

// ------------------------------------------------------------
//  KETTE — AMONT : le plan RÉEL → la sélection des deux actes
// ------------------------------------------------------------
describe("n°244 · KETTE amont — planung + lib/woche → la sélection du Mitarbeiter", () => {
  it("⑧ le plan réel produit bien les quatre Schichten de l'homme", async () => {
    const E = await einsaetze();
    expect(vonMa(E).map((e) => e.tag).sort()).toEqual([MI, DO, FR, SA]);
  });

  it("⑨ LE DÉFAUT — sans filtre, les quatre étaient offertes, annulée comprise", async () => {
    const E = await einsaetze();
    // L'ancien code, tel qu'il était écrit : `.filter((e) => e.name === me.name)`.
    const ancien = vonMa(E);
    expect(ancien.map((e) => e.tag)).toContain(MI);
    expect(ancien).toHaveLength(4);
  });

  it("⑩ avec la règle : SEUL le jeudi survit — le mercredi annulé a disparu", async () => {
    const E = await einsaetze();
    expect(auswahl(E).map((e) => e.tag)).toEqual([DO]);
  });

  it("⑪ le mercredi porte bien « Storniert » — c'est ce statut qui l'exclut", async () => {
    const E = await einsaetze();
    expect(amTag(E, MI).status).toBe("Storniert");
    expect(amTag(E, DO).status).toBeFalsy();
  });
});

// ------------------------------------------------------------
//  KETTE — RECOUPEMENT : les trois lecteurs du même fait
// ------------------------------------------------------------
describe("n°244 · KETTE — Plan, Kraftstoff et Anträge disent enfin la même chose", () => {
  it("⑫ du jour ANNULÉ, les trois répondent NON", async () => {
    const E = await einsaetze();
    const mi = amTag(E, MI);
    expect(geplanteSchicht(mi)).toBe(false);        // lib/woche — l'écran Plan
    expect(schichtWaehlbar(mi)).toBe(false);        // module kraftstoff (§508/509)
    expect(schichtFindetStatt(mi)).toBe(false);     // module antraege — le neuf
  });

  it("⑬ du jour qui a LIEU, les trois répondent OUI — la garde ne mord pas trop", async () => {
    const E = await einsaetze();
    const doE = amTag(E, DO);
    expect(geplanteSchicht(doE)).toBe(true);
    expect(schichtWaehlbar(doE)).toBe(true);
    expect(schichtFindetStatt(doE)).toBe(true);
  });

  it("⑭ l'Ausfall BEZAHLT est le point où les trois divergent LÉGITIMEMENT", async () => {
    const E = await einsaetze();
    const fr = amTag(E, FR);
    // Le Plan le garde : la journée est payée, elle compte dans la paie.
    expect(geplanteSchicht(fr)).toBe(true);
    // Le carburant l'exclut : aucun trajet, aucun frais (§508/509).
    expect(schichtWaehlbar(fr)).toBe(false);
    // Les actes du MA l'excluent : personne n'est allé sur place (n°185).
    expect(schichtFindetStatt(fr)).toBe(false);
  });
});

// ------------------------------------------------------------
//  KETTE — AVAL : la sélection → le magasin qui écrit la présence
// ------------------------------------------------------------
describe("n°244 · KETTE aval — ce que la sélection laisse entrer dans le magasin", () => {
  it("⑮ le jour qui a lieu produit une présence, relue par schonEingecheckt", async () => {
    const week = await planungRepository.readWeek(TAG);
    const E = await einsaetze();
    const [seule] = auswahl(E);
    const ref = refVon(week, seule);
    await sonstigeAntraegeRepository.checkinBuchen({
      zuweisungRef: ref, mitarbeiterId: MA_ID,
      startIso: "2026-08-20T07:00:00.000Z", baustelle: seule.baustelle,
    });
    const S = MEM[SONSTIGE_KEY];
    expect(S.checkins).toHaveLength(1);
    expect(schonEingecheckt(S.checkins, ref)).toBe(true);
  });

  it("⑯ LA CONSÉQUENCE — aucune présence ne peut naître sur le jour annulé", async () => {
    const week = await planungRepository.readWeek(TAG);
    const E = await einsaetze();
    // L'écran ne propose plus que le jeudi : la ref du mercredi n'est plus
    // constructible depuis l'écran. On le prouve par les refs offertes.
    const offertes = auswahl(E).map((e) => refVon(week, e));
    const refMi = refVon(week, amTag(E, MI));
    expect(offertes).not.toContain(refMi);
    expect(offertes).toEqual([refVon(week, amTag(E, DO))]);
    // Et le magasin est vierge de toute présence sur ce mercredi.
    const S = MEM[SONSTIGE_KEY] || { checkins: [] };
    expect(schonEingecheckt(S.checkins, refMi)).toBe(false);
  });

  it("⑰ un Tausch part avec la Schicht du jeudi — et le magasin la porte", async () => {
    const E = await einsaetze();
    const [seule] = auswahl(E);
    // 06.09.2026 · décision 37 — la référence porte désormais les trois champs
    // que l'exécution exige (`weekTag`, `block`, `tag`) : c'est exactement ce
    // que l'écran construit, et le dépôt n'accepte plus moins.
    await sonstigeAntraegeRepository.antragStellen({
      typ: "tausch", mitarbeiterId: MA_ID, name: MA, grund: "P-n244",
      zielMitarbeiterId: "ma-n244-kollege",
      schichtRef: { key: `${seule.block}:${seule.tag}:${seule.pi}`,
        weekTag: TAG, block: seule.block, tag: seule.tag, pi: seule.pi,
        baustelle: seule.baustelle, datum: "2026-08-20" },
    });
    const S = MEM[SONSTIGE_KEY];
    expect(S.antraege).toHaveLength(1);
    expect(S.antraege[0].schichtRef.tag).toBe(DO);
    expect(S.antraege[0].schichtRef.datum).toBe("2026-08-20");
  });

  it("⑱ le sélecteur du Tausch n'offre plus qu'une clé — celle du jeudi", async () => {
    const E = await einsaetze();
    const keys = auswahl(E).map((e) => `${e.block}:${e.tag}:${e.pi}`);
    expect(keys).toEqual([`0:${DO}:0`]);
    expect(keys).not.toContain(`0:${MI}:0`);
  });
});

// ------------------------------------------------------------
//  BALAYAGE DE FAMILLE — le MÊME défaut (ii), le même écran
//
//  Trouvé en jouant le n°244 : la Schicht survivante était bien proposée, mais
//  la choisir ne déverrouillait PAS « Antrag senden ». La règle lit
//  `schichtRef` ; l'écran ne lui passait que la clé du <select>. Une valeur
//  que le lecteur ne reçoit pas — exactement la famille du défaut principal,
//  un cran plus loin dans le même geste.
//
//  06.09.2026 · DÉCISION 37 (S29) — CE BLOC SE RESSERRE, IL NE SE DÉSARME PAS.
//  le propriétaire a tranché : « Le dépôt exige Grund ET Schicht — la porte
//  `antragFehler` s'aligne sur `tauschUmsetzbarFehler` ». Le « ou » que ce
//  bloc éprouvait n'existe plus : ce qui reste vrai, et ce qu'il mesure
//  désormais, c'est que la clé du <select> ne vaut TOUJOURS pas une
//  `schichtRef` — le défaut de famille (ii) est le même, et il est toujours
//  fermé — et que la Schicht du jeudi, elle, passe la porte quand elle est
//  nommée POUR DE BON.
// ------------------------------------------------------------
describe("n°244 · famille — la Schicht nommée, et rien de moins (décision 37)", () => {
  /** La référence complète du jeudi, comme l'écran du MA la construit. */
  const refKomplett = (seule) => ({
    key: `${seule.block}:${seule.tag}:${seule.pi}`,
    weekTag: TAG, block: seule.block, tag: seule.tag, pi: seule.pi,
    baustelle: seule.baustelle, datum: "2026-08-20" });

  it("⑲ sans rien : la demande est refusée, et le motif est celui affiché", () => {
    expect(antragFehler({ typ: "tausch", mitarbeiterId: MA_ID }))
      .toBe("Grund und Schicht angeben");
  });

  it("⑳ un GRUND seul ne suffit plus — sans case visée, l'accord n'écrirait rien", () => {
    expect(antragFehler({ typ: "tausch", mitarbeiterId: MA_ID, grund: "P-n244" }))
      .toBe("Grund und Schicht angeben");
  });

  it("㉑ une SCHICHT seule ne suffit plus non plus — le motif est ce qu'on lit pour décider", async () => {
    const E = await einsaetze();
    const [seule] = auswahl(E);
    expect(antragFehler({ typ: "tausch", mitarbeiterId: MA_ID,
      schichtRef: refKomplett(seule) })).toBe("Grund und Schicht angeben");
  });

  it("㉒ LE DÉFAUT — la clé du <select> seule ne suffit toujours pas à la règle", async () => {
    const E = await einsaetze();
    const [seule] = auswahl(E);
    // Ce que l'écran passait : `schichtKey`, jamais `schichtRef`. La règle ne
    // voit alors aucune Schicht et refuse, bouton grisé, message trompeur.
    expect(antragFehler({ typ: "tausch", mitarbeiterId: MA_ID, grund: "P-n244",
      schichtKey: `${seule.block}:${seule.tag}:${seule.pi}` }))
      .toBe("Grund und Schicht angeben");
  });

  it("㉓ KETTE — écran et magasin disent enfin la même chose de ce Tausch", async () => {
    const E = await einsaetze();
    const [seule] = auswahl(E);
    const schichtRef = refKomplett(seule);
    const komplett = { typ: "tausch", mitarbeiterId: MA_ID, grund: "P-n244",
      zielMitarbeiterId: "ma-n244-kollege", schichtRef };
    // L'écran l'autorise…
    expect(antragFehler(komplett)).toBeNull();
    // …et le magasin l'accepte, par le VRAI chemin.
    await sonstigeAntraegeRepository.antragStellen({ ...komplett, name: MA });
    const S = MEM[SONSTIGE_KEY];
    expect(S.antraege).toHaveLength(1);
    expect(S.antraege[0].grund).toBe("P-n244");
    expect(S.antraege[0].schichtRef.tag).toBe(DO);
  });
});
