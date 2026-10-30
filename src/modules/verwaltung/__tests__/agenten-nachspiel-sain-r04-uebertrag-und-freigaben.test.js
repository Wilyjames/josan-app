// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// ============================================================
//  R04 · REJEU DES « SAINS » — CE QUE LA LECTURE AVAIT CONCLU, LA MESURE
//  LE REJOUE PAR LES PORTES REELLES.
//
//  POURQUOI CE BANC EXISTE (03.09.2026, ordre de Wilfrid). Trois cas de R04
//  ont ete ecartes le 02-03.09 en LISANT le code : « scenario sans
//  producteur », « premisse fausse », « le controle dit desormais l'inverse ».
//  Un verdict rendu a la lecture n'est pas un verdict : chaque cas est ici
//  rejoue par un test FONCTIONNEL qui TENTE de produire l'etat denonce avec
//  les portes reelles du depot, sur le magasin memoire.
//
//  CE QUE LE REJEU A TROUVE, cas par cas.
//   ③a « un compte SANS `jahr` dont le report ne perirait jamais » — SAIN,
//      prouve : les QUATRE portes d'ecriture d'un `urlaubKonto` ont ete
//      exercees, et aucune ne pose un `uebertrag > 0` sans son annee. La
//      lecture disait « urlaubSpeichern pose toujours jahr » ; on l'ECRIT et
//      on RELIT par `uebersicht()`, y compris apres storno et apres reprise
//      d'annee, ou le champ n'est pas repose explicitement.
//   ③b « le report meurt au 1er janvier » — SAIN, premisse fausse rejouee au
//      SOLDE (pas seulement au predicat) : `urlaubRest` d'un compte ECRIT par
//      la porte perd ses jours le 30.03, et le 1er janvier suivant ne lui
//      retire plus rien — il n'y avait deja plus rien a retirer.
//   ④ « rien n'efface une entree de `urlaubFreigaben` » — DEFAUT TROUVE ET
//      REPARE. Le controle du 02.09 lisait le TEXTE de la source (« aucun
//      `delete` ») ; joue, il montre que la garantie avait une poche : la
//      demande de liberation ne sortait de la file que si le conge avait
//      laisse une entree au registre. Un conge sur un WEEK-END (0 jour ouvre)
//      et un decompte tombe hors ligne n'en laissent aucune — la demande
//      restait « offen » a jamais. Repare dans `urlaubStornieren`
//      (repository.js) ; les deux chemins sont joues ci-dessous.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { uebertragGueltig, urlaubRest, urlaubstage } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le journal est partage par tous les workers : on filtre sur l'identifiant
 *  exact du dossier, jamais sur les N dernieres lignes. */
const spurenFuer = async (id) =>
  (await verlaufListe("verwaltung")).filter((e) => JSON.stringify(e).includes(id));

/** Ce que le magasin porte VRAIMENT — relu par la porte de lecture de l'app,
 *  jamais l'objet rendu par la porte d'ecriture. */
const kontoImLager = async (maId) =>
  ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[maId] || null;

// ============================================================
//  ③a — « UN COMPTE SANS `jahr` DONT LE REPORT NE PERIRAIT JAMAIS »
//
//  L'ETAT DENONCE : un `urlaubKonto` avec `uebertrag > 0` et sans `jahr`.
//  `uebertragGueltig` (logic.js l.805) sort AVANT le repli sur l'annee
//  courante : `jahr = k.jahr || now.getFullYear()`. Un tel compte est donc
//  vivant du 1er janvier au 29 mars de CHAQUE annee, pour toujours — le
//  report ne meurt jamais pour de bon.
//
//  ON TENTE DE LE PRODUIRE. Les quatre portes qui ecrivent un `urlaubKonto`
//  dans tout `src/` (grep `urlaubKonto:` hors bancs) sont exercees ici, dans
//  l'ordre ou l'app les emprunte. Aucune n'accepte l'etat.
// ============================================================
describe("R04 ③a · SAIN — aucune porte n'ecrit un Uebertrag sans son annee", () => {
  it("porte 1 · `urlaubSpeichern` SANS `jahr` : l'annee est ecrite quand meme", async () => {
    // Le formulaire de la Verwaltung n'a pas de champ « annee » : il envoie
    // ce que l'ecran porte. On l'appelle donc exactement comme ca — sans jahr.
    const rendu = await verwaltungRepository.urlaubSpeichern(
      "P-SAIN-A1", { anspruch: 24, genommen: 0, uebertrag: 5 }, "Verwaltung");
    const lager = await kontoImLager("P-SAIN-A1");
    expect(lager.uebertrag, "le report demande est bien entre").toBe(5);
    expect(Number.isFinite(+lager.jahr), "et son annee avec lui — ECRITE, pas rendue").toBe(true);
    expect(+lager.jahr).toBe(new Date().getFullYear());
    expect(rendu.jahr).toBe(lager.jahr);
  });

  it("porte 1bis · `jahr` vide (\"\", null, 0) : le repli du depot tient aussi", async () => {
    for (const [i, mauvais] of [null, "", 0, undefined].entries()) {
      const id = "P-SAIN-A1b-" + i;
      await verwaltungRepository.urlaubSpeichern(id, { anspruch: 24, uebertrag: 7, jahr: mauvais });
      const k = await kontoImLager(id);
      expect(+k.uebertrag).toBe(7);
      expect(Number.isFinite(+k.jahr), `jahr=${JSON.stringify(mauvais)} : l'annee est repliee`).toBe(true);
    }
  });

  it("porte 2 · `urlaubVerbuchen` sur un MA INCONNU : il ne fabrique aucun Uebertrag", async () => {
    // Le conge approuve d'un homme qui n'a jamais eu de fiche : le compte
    // NAIT ici. C'etait le chemin le plus court vers un compte incomplet.
    const r = await verwaltungRepository.urlaubVerbuchen({
      maId: "P-SAIN-A2", antragId: "a1", von: "2026-08-10", bis: "2026-08-12", akteur: "Chefin" });
    expect(r.tage).toBe(3);
    const k = await kontoImLager("P-SAIN-A2");
    expect(+k.uebertrag || 0, "aucun report n'est invente par le decompte").toBe(0);
    expect(+k.jahr, "et l'annee du compte est posee par la porte").toBe(2026);
  });

  it("porte 3 · `urlaubStornieren` ne DESHABILLE pas le compte de son annee", async () => {
    // Le storno reconstruit l'enregistrement (`{...konto, genommen, …}`) sans
    // reposer `jahr` : c'est la seule porte qui pourrait le perdre en route.
    await verwaltungRepository.urlaubSpeichern("P-SAIN-A3", { anspruch: 24, uebertrag: 6, jahr: 2026 });
    await verwaltungRepository.urlaubVerbuchen({ maId: "P-SAIN-A3", antragId: "a1",
      von: "2026-08-10", bis: "2026-08-12", akteur: "Chefin" });
    await verwaltungRepository.urlaubStornieren({ maId: "P-SAIN-A3", antragId: "a1", akteur: "Chefin", grund: "Banc: geprüfte Löschung" });
    const k = await kontoImLager("P-SAIN-A3");
    expect(+k.uebertrag).toBe(6);
    expect(+k.jahr, "le storno rend les jours, il ne retire pas l'annee").toBe(2026);
  });

  it("porte 4 · `urlaubJahrUebernehmen` (premiere lecture de janvier) garde l'annee", async () => {
    // La porte de la reprise d'annee : elle CHANGE `jahr`, donc elle pourrait
    // le vider. Conge a cheval sur le 31.12 pour armer la poche.
    await verwaltungRepository.urlaubSpeichern("P-SAIN-A4", { anspruch: 24, uebertrag: 4, jahr: 2026 });
    await verwaltungRepository.urlaubVerbuchen({ maId: "P-SAIN-A4", antragId: "a1",
      von: "2026-12-28", bis: "2027-01-08", akteur: "Chefin" });
    const r = await verwaltungRepository.urlaubJahrUebernehmen("P-SAIN-A4", 2027, "Verwaltung");
    expect(r.uebernommen, "la poche 2027 s'ouvre").toBeGreaterThan(0);
    const k = await kontoImLager("P-SAIN-A4");
    // 30.10.2026 · K1 (18-H1) : le report de 2025 (4) est mort le 01.04.2026 ; il
    // ne revit pas en 2027. Le report écrit est le reste de 2026 : 24 − 4 = 20.
    expect(+k.uebertrag).toBe(20);
    expect(+k.uebertragJahre[2026], "l'ancien report est rangé, pas perdu").toBe(4);
    expect(+k.jahr, "l'annee visee est ECRITE").toBe(2027);
  });

  it("BILAN — apres les quatre portes, aucun compte du magasin n'est un report sans annee", async () => {
    // On rejoue tout, puis on interroge le magasin ENTIER : c'est la seule
    // forme de preuve qui ne depend pas de la porte qu'on avait en tete.
    await verwaltungRepository.urlaubSpeichern("B1", { anspruch: 24, uebertrag: 5 });
    await verwaltungRepository.urlaubVerbuchen({ maId: "B2", antragId: "a", von: "2026-08-10", bis: "2026-08-11" });
    await verwaltungRepository.urlaubSpeichern("B3", { anspruch: 30, uebertrag: 9, jahr: 2026 });
    await verwaltungRepository.urlaubStornieren({ maId: "B2", antragId: "a", grund: "Banc: geprüfte Löschung" });
    await verwaltungRepository.urlaubJahrUebernehmen("B3", 2027);
    const alle = (await verwaltungRepository.uebersicht()).urlaubKonto || {};
    const nackt = Object.entries(alle)
      .filter(([, k]) => +k.uebertrag > 0 && !(+k.jahr > 0))
      .map(([id]) => id);
    expect(nackt, "un report sans annee ne perit jamais pour de bon : aucun n'existe").toEqual([]);
    // Et l'etat denonce, s'il EXISTAIT, serait bien celui qu'on decrit : on le
    // montre sur un objet fabrique a la main, JAMAIS ecrit par une porte.
    const jamaisEcrit = { anspruch: 24, uebertrag: 5 };
    expect(uebertragGueltig(jamaisEcrit, new Date("2029-02-01T09:00:00")),
      "la mesure sait reconnaitre l'etat qu'elle cherche — elle ne le trouve simplement nulle part").toBe(true);
  });
});

// ============================================================
//  ③b — « LE REPORT MEURT AU 1ER JANVIER »
//
//  L'ETAT DENONCE : un compte reste etiquete 2026 et lu en 2027 perdrait son
//  Uebertrag AU CHANGEMENT D'ANNEE. Rejoue non pas sur le predicat mais sur
//  le SOLDE que la Verwaltung lit a l'ecran (`urlaubRest`), a partir d'un
//  compte ECRIT par la porte.
// ============================================================
describe("R04 ③b · SAIN — le report perit le 30.03, le 1er janvier ne lui retire rien", () => {
  it("les quatre bords du solde d'un compte ECRIT : 29.03, 30.03, 31.12, 02.01", async () => {
    await verwaltungRepository.urlaubSpeichern("P-SAIN-B", { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2026 });
    const k = await kontoImLager("P-SAIN-B");
    const rest = (iso) => urlaubRest(k, new Date(iso));
    expect(rest("2026-03-31T23:00:00"), "la veille du terme : le report compte encore").toBe(29);
    expect(rest("2026-04-01T00:00:00"), "son terme, a sa date — les 5 jours tombent").toBe(24);
    expect(rest("2026-12-31T23:00:00"), "deja eteint AVANT le changement d'annee").toBe(24);
    expect(rest("2027-01-02T09:00:00"), "le 2 janvier ne retire donc RIEN de plus").toBe(24);
    // La perte est datee du 30 mars, jamais du 1er janvier : entre les deux
    // dernieres mesures, le solde ne bouge pas d'un jour.
    expect(rest("2027-01-02T09:00:00")).toBe(rest("2026-12-31T23:00:00"));
  });

  it("le compte de l'annee EN COURS, lui, garde son report jusqu'au 30.03 de SON annee", async () => {
    // 30.10.2026 · QCM U2 (propriétaire) : à partir du report 2027, l'expiration ne vaut
    // qu'après l'avertissement inscrit au compte. Le compte averti (avant le 01.04) perd
    // son report au 01.04, et c'est toujours la seule date ; sans avertissement, il le garde.
    await verwaltungRepository.urlaubSpeichern("P-SAIN-B2", { anspruch: 24, uebertrag: 5, jahr: 2027, uebertragHinweisAm: "2027-01-15" });
    const k = await kontoImLager("P-SAIN-B2");
    expect(urlaubRest(k, new Date("2027-01-02T09:00:00")), "janvier 2027 : le report de 2027 est vivant").toBe(29);
    expect(urlaubRest(k, new Date("2027-04-01T00:00:00")), "30.03.2027 : il tombe, et c'est la seule date").toBe(24);
    await verwaltungRepository.urlaubSpeichern("P-SAIN-B3", { anspruch: 24, uebertrag: 5, jahr: 2027 });
    expect(urlaubRest(await kontoImLager("P-SAIN-B3"), new Date("2027-04-01T00:00:00")), "U2 : sans avertissement, rien ne tombe").toBe(29);
  });
});

// ============================================================
//  ④ — LA DEMANDE DE LIBERATION QUI SURVIT AU CONGE : LA POCHE OUBLIEE
//
//  Le controle du 02.09 lisait le TEXTE (« aucun `delete` sur
//  urlaubFreigaben »). Joue par les portes, il montre que la garantie ne
//  valait que sur le chemin nominal : la sortie de file est ecrite APRES le
//  garde `if (!eintrag) return`, et l'ecran demande la liberation par un
//  appel SEPARE du decompte (App.jsx l.5671 puis l.5686).
// ============================================================
describe("R04 ④ · DEFAUT REPARE — la file de l'Einsatzleitung n'a plus d'orphelins", () => {
  it("controle — le chemin nominal sort bien de la file (et n'efface rien)", async () => {
    await verwaltungRepository.urlaubVerbuchen({ maId: "P-R04-N", antragId: "an-1",
      von: "2026-08-10", bis: "2026-08-12", akteur: "Chefin" });
    await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: "an-1", maId: "P-R04-N",
      maName: "Anna", von: "2026-08-10", bis: "2026-08-12", schichten: [{ id: "s1" }] });
    await verwaltungRepository.urlaubStornieren({ maId: "P-R04-N", antragId: "an-1", akteur: "Chefin", grund: "Banc: geprüfte Löschung" });
    const f = (await verwaltungRepository.einsatzFreigaben()).find((x) => x.antragId === "an-1");
    expect(f, "n158 : elle ne DISPARAIT pas de l'histoire").toBeTruthy();
    expect(f.status).toBe("hinfaellig");
  });

  it("REPARE · le conge d'un WEEK-END : 0 jour ouvre, donc aucune entree — la demande sortait quand meme de la file ?", async () => {
    // Samedi 15 + dimanche 16 aout 2026 : `urlaubstage` rend 0, donc
    // `urlaubVerbuchen` n'inscrit RIEN au registre. Mais des Schichten du
    // samedi existent, donc l'ecran demande la liberation (App.jsx l.5684 :
    // `if (betroffen.length)`, sans regarder le resultat du decompte).
    expect(urlaubstage("2026-08-15", "2026-08-16"), "le samedi et le dimanche ne comptent pas").toBe(0);
    const v = await verwaltungRepository.urlaubVerbuchen({ maId: "P-R04-WE", antragId: "we-1",
      von: "2026-08-15", bis: "2026-08-16", akteur: "Chefin" });
    expect(v.tage, "rien n'est decompte").toBe(0);
    await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: "we-1", maId: "P-R04-WE",
      maName: "Bela", von: "2026-08-15", bis: "2026-08-16", schichten: [{ id: "sa-1" }] });
    expect((await verwaltungRepository.einsatzFreigaben())
      .filter((x) => x.antragId === "we-1" && x.status === "offen"), "la file porte la demande").toHaveLength(1);

    // Le conge est annule. AVANT la reparation, `urlaubStornieren` sortait sur
    // `if (!eintrag) return` et la demande restait « offen » pour toujours :
    // l'Einsatzleitung devait trancher sur un conge qui n'existe plus.
    await verwaltungRepository.urlaubStornieren({ maId: "P-R04-WE", antragId: "we-1", akteur: "Chefin", grund: "Banc: geprüfte Löschung" });
    const f = (await verwaltungRepository.einsatzFreigaben()).find((x) => x.antragId === "we-1");
    expect(f.status, "la demande est retiree de la file").toBe("hinfaellig");
    expect(f.grund).toBe("Urlaub storniert — keine Freigabe mehr nötig");
    expect(f.entschiedenVon, "et quelqu'un la signe").toBe("Chefin");
    expect((await verwaltungRepository.einsatzFreigaben()).filter((x) => x.status === "offen"),
      "plus rien n'attend une decision").toHaveLength(0);
  });

  it("REPARE · le decompte TOMBE (hors ligne / 401) : la demande partie seule ne reste pas orpheline", async () => {
    // App.jsx l.5680 : l'echec de `urlaubVerbuchen` est toaste, et la
    // liberation part quand meme quelques lignes plus bas. Le conge est donc
    // « approuve, non decompte, liberation demandee ». On rejoue exactement
    // cet etat : aucune entree au registre, une demande dans la file.
    await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: "off-1", maId: "P-R04-OFF",
      maName: "Cem", von: "2026-09-07", bis: "2026-09-11", schichten: [{ id: "s1" }, { id: "s2" }] });
    const r = await verwaltungRepository.urlaubStornieren({ maId: "P-R04-OFF", antragId: "off-1", akteur: "Verwaltung", grund: "Banc: geprüfte Löschung" });
    expect(r.tage, "il n'y avait rien a rendre").toBe(0);
    const f = (await verwaltungRepository.einsatzFreigaben()).find((x) => x.antragId === "off-1");
    expect(f.status).toBe("hinfaellig");
  });

  it("n158 — la sortie de file ECRIT sa ligne au Verlauf, meme sans un seul jour rendu", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: "spur-1", maId: "P-R04-SPUR2",
      maName: "Dana", von: "2026-08-15", bis: "2026-08-16", schichten: [{ id: "s1" }] });
    await verwaltungRepository.urlaubStornieren({ maId: "P-R04-SPUR2", antragId: "spur-1", akteur: "Chefin", grund: "Banc: geprüfte Löschung" });
    const spuren = await spurenFuer("spur-1");
    const ligne = spuren.find((e) => e.aktion === "urlaub_storniert");
    expect(ligne, "aucune decision sans trace").toBeTruthy();
    expect(ligne.details.freigabe).toBe("hinfaellig");
  });

  it("une demande DEJA tranchee n'est pas retouchee par un storno tardif", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: "ent-1", maId: "P-R04-ENT",
      maName: "Eda", von: "2026-08-15", bis: "2026-08-16", schichten: [{ id: "s1" }] });
    await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: "ent-1",
      status: "freigegeben", grund: "Ersatz gefunden", akteur: "Einsatzleitung" });
    await verwaltungRepository.urlaubStornieren({ maId: "P-R04-ENT", antragId: "ent-1", akteur: "Chefin", grund: "Banc: geprüfte Löschung" });
    const f = (await verwaltungRepository.einsatzFreigaben()).find((x) => x.antragId === "ent-1");
    expect(f.status, "ce qui a ete decide reste decide").toBe("freigegeben");
    expect(f.entschiedenVon).toBe("Einsatzleitung");
  });
});
