// ============================================================
//  LAUF 4 · LOT T10 (gate sweep, groupe ②) — LES QUATORZE CLOCHES.
//
//  D'OÙ VIENT CE BANC. Le registre du Gate Sweep (course du 23.10 18:20,
//  `src/diagnose/gate-sweep.json`) porte 89 cellules à `banc.stand=FAIL`.
//  Quatorze d'entre elles sont du contrôle ⑩ NOTIFICATION, sur quatorze
//  portes distinctes : treize « aucun avis n'est parti » et une « un refus a
//  fait partir un avis » (`kraftstoffRepository.einreichen`).
//
//  CE QUE CE BANC N'EST PAS. Il n'est pas un seul idiome joué quatorze fois.
//  La mesure du 24.10 l'avait dit pour `chatRepository.senden` (« une logique
//  de cloche en 3 branches, chacune avec son propre `laeuteAlle` — pas un
//  idiome unique partagé ») et c'est vrai des treize autres : chaque porte a
//  son lecteur, son canal et sa raison. Ce banc les joue DONC une par une, et
//  chaque composition porte le nom de sa porte.
//
//  LES DEUX FAMILLES, et la seconde n'est pas un défaut d'app :
//   · LA CLOCHE QUI MANQUE (6 portes) — un lecteur attend, personne ne lui
//     écrit. Ces compositions étaient ROUGES avant la correction de ce lot.
//   · LE TÉMOIN (8 portes) — la porte se tait, et elle a raison : une
//     décision datée de la maison le dit (S63, §11.1, n°315, n°102), ou
//     l'acteur EST le lecteur, ou le geste du banc ne nomme pas ce que la
//     porte lit. Ces compositions étaient VERTES avant comme après : elles
//     clouent la décision pour qu'un lot suivant ne la « corrige » pas à
//     l'aveugle, et elles nomment ce que l'INSTRUMENT compte mal.
//
//  MÉTHODE (clause 546 : le code d'aujourd'hui fait foi). Chaque porte est
//  JOUÉE sur le magasin en mémoire (MEM/DEMO), jamais lue. Les avis se
//  relisent par `notificationsRepository.meldungenVomTyp(null)` — ce que la
//  boîte porte vraiment, pas ce que la source promet.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de novembre 2026 ;
//  sans horloge tenue il rougit dès le 25.11 / 01.12.2026 / 01.01.2027 (rejeu daté). Tenue dès le chargement
//  (le monde du banc peut se calculer à la collecte), rendue à la fin. Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");

const { chatRepository } = await import("../../modules/chat/repository.js");
const { dokumentregisterRepository, dokumentregisterZeigerRepository } = await import("../../modules/datencenter/registerRepository.js");
const { durchfuehrungRepository } = await import("../../modules/durchfuehrung/repository.js");
const { fahrgemeinschaftenRepository, _fgGlockenRuhe } = await import("../../modules/fahrgemeinschaft/repository.js");
const { nichtkonformitaetenRepository } = await import("../../lib/audit/nichtkonformitaeten.js");
const { lnDossierRepository } = await import("../../modules/ln/dossierRepository.js");
const { projekteRepository } = await import("../../modules/projekte/repository.js");
const { unterkunftRepository, unterkunftZuordnungRepository, _ukGlockenRuhe } = await import("../../modules/unterkunft/repository.js");

const STAMMDATEN_KEY = "app:stammdaten";

/** Les avis de la boîte, réduits à ce que le contrôle ⑩ regarde. */
async function avis() {
  const alle = (await notificationsRepository.meldungenVomTyp(null)) || [];
  return alle.map((n) => ({ an: n.an, typ: n.typ, id: n.id, titel: n.titel }));
}
const an = (l) => l.map((x) => x.an).sort();

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  _resetDemo();
  const g = (await notificationsRepository.meldungenVomTyp(null)) || [];
  await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
  setVerlaufAkteur(null);
});

// ============================================================
//  PREMIÈRE FAMILLE — LA CLOCHE QUI MANQUAIT (six portes).
// ============================================================

describe("① chatRepository.senden — le fil PRIVÉ ne prévenait pas son destinataire", () => {
  // Preuve : BEWEIS-BANC-2026-12-02.jsonl:40 (M03 → M05, konv
  // `d_s__b2_t2_camille-perrin__lukas-brandt`), avis: []. La source disait
  // « un fil privé ne sonne pas au bureau » (repository.js:964) — vrai pour
  // le BUREAU, et le destinataire n'est pas le bureau : c'est l'autre
  // collègue, et personne ne lui écrivait.
  const KONV = "d_s_23-11-29-11-26_b2_t2_camille-perrin__lukas-brandt";
  const MSG = { text: "VT2609 · privat M03 → M05", vonName: "Camille Perrin",
    vonId: "m03", vonRolle: "mitarbeiter", sendeSchluessel: "banc-t10-chat-1" };

  beforeEach(async () => {
    await S.sSet(STAMMDATEN_KEY, { mitarbeiter: [
      { id: "m03", name: "Camille Perrin" },
      { id: "m05", name: "Lukas Brandt" },
    ] });
  });

  it("écrit UNE cloche au collègue nommé par le fil, et aucune au bureau", async () => {
    await chatRepository.senden(KONV, MSG);
    const l = await avis();
    expect(an(l)).toEqual(["ma:m05"]);
    expect(l.filter((x) => String(x.an).startsWith("dispo:"))).toEqual([]);
  });

  it("l'émetteur ne se prévient jamais lui-même", async () => {
    await chatRepository.senden(KONV, MSG);
    expect((await avis()).some((x) => x.an === "ma:m03")).toBe(false);
  });

  it("rejoué avec la même clé d'envoi, l'avis ne double pas (Kennung, Gate Sweep I1)", async () => {
    await chatRepository.senden(KONV, MSG);
    await chatRepository.senden(KONV, MSG);
    expect((await avis()).filter((x) => x.an === "ma:m05")).toHaveLength(1);
  });
});

describe("② dokumentregisterZeigerRepository.zeigerWiederOeffnen — la question retirée ne revenait pas", () => {
  // Preuve : BEWEIS-BANC-2026-12-04.jsonl:540, avis: []. Le Zeigeur joué naît
  // d'une PROPOSITION (`herkunft: "vorschlag"` → `bestaetigt: false`,
  // registerRepository.js:356). `zeigerSchliessen` retire sa cloche de
  // question (`vorschlagGlockeZurueck`, :408) ; la réouverture rendait la
  // proposition en attente SANS reposer la question — la Verwaltung ne
  // pouvait plus la confirmer, elle ne la voyait plus.
  const EIN = { wurzel: "dr:q:re:RE-VT2609-9001", ziel: { art: "kasten", id: "VT2609-B01" },
    rolle: "weistNach", herkunft: "vorschlag" };

  // « La fiche d'abord, le Zeiger ensuite » (registerRepository.js:363) : sans
  // elle, la pose est refusée et il n'y aurait rien à rouvrir.
  const FICHE = { wurzel: "dr:q:re:RE-VT2609-9001", kategorie: "rechnung",
    name: "RE-VT2609-9001", herkunft: { modul: "re", quelleIds: ["RE-VT2609-9001"], view: "ln" },
    versionen: [], zustand: { bearbeitung: "neu" } };

  beforeEach(async () => {
    await dokumentregisterRepository.ablegen(FICHE, { von: "Proprietaire" });
  });

  async function proposerPuisClore() {
    const g = await dokumentregisterZeigerRepository.zeigerSetzen(EIN, { von: "Proprietaire", grund: "" });
    const id = g.id || (g.zeiger && g.zeiger.id);
    await dokumentregisterZeigerRepository.zeigerSchliessen(id, { von: "Proprietaire", grund: "clôture par erreur" });
    return id;
  }

  it("la clôture retire bien la question (l'état d'avant, mesuré)", async () => {
    await proposerPuisClore();
    expect((await avis()).filter((x) => x.typ === "dokumentregister_vorschlag")).toEqual([]);
  });

  it("la réouverture repose la question à ceux qui rangent les pièces", async () => {
    const id = await proposerPuisClore();
    await dokumentregisterZeigerRepository.zeigerWiederOeffnen(id, { von: "Proprietaire", grund: "clôture par erreur" });
    const q = (await avis()).filter((x) => x.typ === "dokumentregister_vorschlag");
    expect(q.map((x) => x.an)).toEqual(["dispo:verwaltung"]);
    expect(q[0].id).toBe("dokumentregister_vorschlag:" + id);
  });

  it("un Zeiger CONFIRMÉ ne reçoit pas de question : il n'en attend aucune", async () => {
    const g = await dokumentregisterZeigerRepository.zeigerSetzen(
      { ...EIN, herkunft: "manuell" }, { von: "Proprietaire", grund: "" });
    const id = g.id || (g.zeiger && g.zeiger.id);
    await dokumentregisterZeigerRepository.zeigerSchliessen(id, { von: "Proprietaire", grund: "clôture par erreur" });
    await dokumentregisterZeigerRepository.zeigerWiederOeffnen(id, { von: "Proprietaire", grund: "clôture par erreur" });
    const l = await avis();
    expect(l.filter((x) => x.typ === "dokumentregister_vorschlag")).toEqual([]);
    // Ses PROPRES cloches partent, chacune sous son id — mais depuis le
    // 05.11.2026 (53ddac151, §11.1) CHAQUE FAIT RETIRE SON CONTRAIRE : la
    // réouverture retire la cloche de la clôture. Avant, les deux restaient
    // côte à côte, et une SECONDE réouverture retrouvait sa cloche identique
    // d'avant : `sende` la reconnaissait, et personne n'apprenait que le lien
    // était revenu. Il ne reste donc que la DERNIÈRE vérité.
    const z = l.filter((x) => x.typ === "dokumentregister_zeiger");
    expect(z.map((x) => x.an)).toEqual(["dispo:verwaltung"]);
    expect(z.map((x) => x.id)).toEqual([`dokumentregister_zeiger:geoeffnet:${id}`]);
  });
});

describe("③④⑤ nichtkonformitaetenRepository — trois pas du dossier qui ne sonnaient pas", () => {
  // Preuves : sofortmassnahme BEWEIS-BANC-2026-12-02.jsonl:162,
  // ursacheFesthalten :187 (2026-12-03), massnahmeHinzufuegen :148
  // (2026-12-04) — avis: [] pour les trois. La cause est UNE : `aendern`
  // sonne quand la fermeture pose `meldung` (nichtkonformitaeten.js:971), et
  // ces trois fermetures n'en posaient aucune. Le cercle de lecture est celui
  // que la maison a déjà tranché deux fois (QM2 01.10, Q4 07.10) :
  // NK_MELDEN_AN, moins celui qui agit.
  const CERCLE = ["dispo:chefin", "dispo:einsatzleiter", "dispo:teamleiter"]; // qm agit
  let nk;

  beforeEach(async () => {
    const r = await nichtkonformitaetenRepository.erfassen({
      herkunft: "meldung", titel: "PSA fehlte auf VT2609-B01",
      ziel: { art: "baustelle", id: "VT2609-B01" }, von: "QM", drole: "qm",
      jetzt: "2026-12-02T08:00:00.000Z" });
    nk = r.nichtkonformitaet.id;
    const g = (await notificationsRepository.meldungenVomTyp(null)) || [];
    await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
  });

  it("sofortmassnahme prévient le cercle du registre", async () => {
    await nichtkonformitaetenRepository.sofortmassnahme({ id: nk,
      text: "Betroffene Mitarbeiter sofort mit Gehörschutz ausgestattet.",
      von: "QM", drole: "qm", jetzt: "2026-12-02T09:00:00.000Z" });
    expect(an(await avis())).toEqual(CERCLE);
  });

  it("ursacheFesthalten prévient le cercle, et son identifiant porte le dossier", async () => {
    await nichtkonformitaetenRepository.ursacheFesthalten({ id: nk,
      warum: ["Ausgabe wurde nicht kontrolliert."], ergebnis: "Prozesslücke.",
      von: "QM", drole: "qm", jetzt: "2026-12-03T09:00:00.000Z" });
    const l = await avis();
    expect(an(l)).toEqual(CERCLE);
    expect(l.every((x) => x.id === `nk-ursache:${nk}:${x.an.slice("dispo:".length)}`)).toBe(true);
  });

  it("massnahmeHinzufuegen prévient le cercle, et nomme le responsable et le délai", async () => {
    await nichtkonformitaetenRepository.massnahmeHinzufuegen({ id: nk,
      art: "korrektur", text: "PSA-Ausgabe mit Unterschriftenliste dokumentieren.",
      verantwortlich: "Tim Reuter", frist: "2026-12-10",
      von: "QM", drole: "qm", jetzt: "2026-12-04T09:00:00.000Z" });
    const l = await avis();
    expect(an(l)).toEqual(CERCLE);
    expect(l[0].titel).toBe("Maßnahme eingetragen");
  });

  it("deux départs du même clic ne font pas deux cloches (clientRequestId)", async () => {
    const geste = { id: nk, art: "korrektur", text: "PSA-Ausgabe dokumentieren.",
      verantwortlich: "Tim Reuter", frist: "2026-12-10", clientRequestId: "t10-une-fois",
      von: "QM", drole: "qm", jetzt: "2026-12-04T09:00:00.000Z" };
    await nichtkonformitaetenRepository.massnahmeHinzufuegen(geste);
    await nichtkonformitaetenRepository.massnahmeHinzufuegen(geste);
    expect(await avis()).toHaveLength(3);
  });
});

describe("⑥ unterkunftZuordnungRepository.beenden — la clôture qui déplaçait le loyer en silence", () => {
  // Preuve : BEWEIS-BANC-2026-11-28.jsonl:472, avis: []. La porte de RETOUR
  // (`wiederOeffnen`, repository.js:1329) prévient UNTERKUNFT_ZUORDNUNG_-
  // EMPFAENGER, et sa propre doctrine du 04.09 pose en condition ④ « la
  // cloche aux mêmes profils que la clôture avait prévenus » — une clôture
  // qui ne prévenait personne. `pruefeKapazitaet` ne peut ici que RETIRER un
  // avis (n°315, :1268) : aucun lecteur n'était atteint.
  let haus, zuordnung;

  beforeEach(async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "VT2609-U01 Mannheim", adresse: "Lindenweg 3", plaetze: 4, kostenMonat: 600 },
      "Rita Falk"); await _ukGlockenRuhe();
    haus = u.id;
    const z = await unterkunftZuordnungRepository.anlegen(
      { unterkunftId: haus, baustelle: "VT2609-B07", von: "2026-11-01", geplant: 2, tatsaechlich: 2 },
      "Rita Falk"); await _ukGlockenRuhe();
    zuordnung = z.id;
    const g = (await notificationsRepository.meldungenVomTyp(null)) || [];
    await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
  });

  it("clore prévient les mêmes profils que la réouverture", async () => {
    await unterkunftZuordnungRepository.beenden(zuordnung, "2026-11-28", "Rita Falk",
      "LAUF 4, essai : Zuordnung irrtümlich beendet"); await _ukGlockenRuhe();
    const l = await avis();
    expect(an(l)).toEqual(["dispo:einsatzleiter", "dispo:unterkunft"]);
    expect(l.every((x) => x.typ === "unterkunft_zuordnung_beendet")).toBe(true);
  });

  it("son identifiant porte la Zuordnung ET le destinataire : rejouer ne double pas", async () => {
    await unterkunftZuordnungRepository.beenden(zuordnung, "2026-11-28", "Rita Falk", "essai"); await _ukGlockenRuhe();
    await unterkunftZuordnungRepository.beenden(zuordnung, "2026-11-28", "Rita Falk", "essai"); await _ukGlockenRuhe();
    const l = await avis();
    expect(l).toHaveLength(2);
    expect(l.map((x) => x.id).sort()).toEqual([
      `uk-zuordnung-beendet:einsatzleiter:${zuordnung}`,
      `uk-zuordnung-beendet:unterkunft:${zuordnung}`,
    ]);
  });
});

// ============================================================
//  SECONDE FAMILLE — LES TÉMOINS (huit portes qui se taisent à bon droit).
//
//  Chacun cloue une décision datée de la maison. Ils étaient VERTS avant la
//  correction de ce lot et le restent : ils ne prouvent pas un correctif, ils
//  empêchent un faux correctif.
// ============================================================

describe("⑦ durchfuehrungRepository.alleDurchgefuehrt — le geste de MASSE ne sonne pas (S63)", () => {
  // Preuve : BEWEIS-BANC-2026-11-29.jsonl:312, avis: []. La source le DÉCIDE,
  // datée, à repository.js:459-462 : « le geste de MASSE (alleDurchgefuehrt)
  // ne passe pas par ici et ne sonne donc pas : confirmer trente Schichten
  // d'un clic enverrait trente cloches que personne n'a demandées. La cloche
  // suit le geste NOMMÉ, ligne à ligne. »
  const EINTRAEGE = [
    { name: "Camille Perrin", schichtKey: "b0:t3:p0", maId: "m03", datum: "2026-11-26", baustelle: "VT2609-B01 Frankfurt" },
    { name: "Lukas Brandt", schichtKey: "b0:t3:p1", maId: "m05", datum: "2026-11-26", baustelle: "VT2609-B01 Frankfurt" },
  ];

  it("deux Schichten posées en lot n'écrivent AUCUN avis", async () => {
    await durchfuehrungRepository.alleDurchgefuehrt(
      { tag: "23.11-29.11.26", eintraege: EINTRAEGE, akteur: "Marek Wolf" });
    expect(await avis()).toEqual([]);
  });

  it("le même constat posé LIGNE À LIGNE sonne, lui : la décision S63 est bien la seule cause", async () => {
    await S.sSet("state:wa", { "23.11-29.11.26_camille perrin": "2026-11-20T18:00:00.000Z" });   // hotfix 06.11 c) : la cloche d'une Schicht suit l'envoi (Plan senden)
    await durchfuehrungRepository.setzen({ tag: "23.11-29.11.26", name: "Camille Perrin",
      maId: "m03", schichtKey: "b0:t3:p0", status: "durchgefuehrt",
      akteur: "Marek Wolf", baustelle: "VT2609-B01 Frankfurt", schichtDatum: "2026-11-26" });
    expect(an(await avis())).toEqual(["ma:m03"]);
  });
});

describe("⑧ fahrgemeinschaftenRepository.empfangBestaetigen — le conducteur ne s'écrit pas à lui-même", () => {
  // Preuve : BEWEIS-BANC-2026-12-09.jsonl:44 — M14 confirme « ich komme » sur
  // la FG B06, dont M14 EST le conducteur (kontrollen.mjs : « B06 … (m14 +
  // m07 + m15) », cloche déclarée `ma:{fahrer.maId}` = p-vt2609-m14). La garde
  // `fg.fahrer.maId !== maId` (repository.js:1228) est exacte : l'unique
  // lecteur de cet avis est celui qui vient de l'écrire.
  let fgId;

  beforeEach(async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({
      datum: "2026-12-09", baustelle: "VT2609-B06 Nürnberg", uhrzeit: "08:00",
      treffpunkt: "Sammelplatz VT2609 Nürnberg",
      fahrer: { maId: "m14", name: "Stefan Huber" },
      mitfahrer: [{ maId: "m07", name: "Kamil Nowak" }],
    }, "Marek Wolf"); await _fgGlockenRuhe();
    fgId = fg.id;
    const g = (await notificationsRepository.meldungenVomTyp(null)) || [];
    await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
  });

  it("le CONDUCTEUR qui confirme n'écrit à personne", async () => {
    await fahrgemeinschaftenRepository.empfangBestaetigen(fgId,
      { maId: "m14", name: "Stefan Huber" }, "Stefan Huber"); await _fgGlockenRuhe();
    expect(await avis()).toEqual([]);
  });

  it("un PASSAGER qui confirme écrit au conducteur : la garde est bien la seule cause", async () => {
    await fahrgemeinschaftenRepository.empfangBestaetigen(fgId,
      { maId: "m07", name: "Kamil Nowak" }, "Kamil Nowak"); await _fgGlockenRuhe();
    expect(an(await avis())).toEqual(["ma:m14"]);
  });
});

describe("⑨ nichtkonformitaetenRepository.erklaerungZurueckziehen — la réponse arrive par la DISPARITION (§11.1)", () => {
  // Preuve : BEWEIS-BANC-2026-12-03.jsonl:459, avis: []. La porte RETIRE la
  // cloche posée chez la personne interrogée (nichtkonformitaeten.js:863),
  // avec l'identifiant que sa sœur avait écrit. Et personne d'autre ne savait
  // que la question existait : `erklaerungAnfordern` ne sonne QUE `ma:<maId>`.
  let nk, erkl;

  beforeEach(async () => {
    const r = await nichtkonformitaetenRepository.erfassen({
      herkunft: "meldung", titel: "PSA fehlte auf VT2609-B01",
      ziel: { art: "baustelle", id: "VT2609-B01" }, von: "QM", drole: "qm",
      jetzt: "2026-12-02T08:00:00.000Z" });
    nk = r.nichtkonformitaet.id;
    const a = await nichtkonformitaetenRepository.erklaerungAnfordern({ id: nk,
      maId: "m03", name: "Camille Perrin", frage: "Warum fehlte die PSA?",
      von: "QM", drole: "qm", jetzt: "2026-12-03T08:00:00.000Z" });
    erkl = a.erklaerung.id;
  });

  it("la question était bien posée à la personne, et à elle seule", async () => {
    expect((await avis()).filter((x) => x.id === `nk-erklaerung:${erkl}`).map((x) => x.an))
      .toEqual(["ma:m03"]);
  });

  it("le retrait n'écrit AUCUN avis neuf : il enlève celui qui était posé", async () => {
    const avant = (await avis()).length;
    await nichtkonformitaetenRepository.erklaerungZurueckziehen({ id: nk, erklaerungId: erkl,
      grund: "question posée à la mauvaise personne", von: "QM", drole: "qm",
      jetzt: "2026-12-03T09:00:00.000Z" });
    const apres = await avis();
    expect(apres.some((x) => x.id === `nk-erklaerung:${erkl}`)).toBe(false);
    expect(apres.length).toBe(avant - 1);
  });
});

describe("⑩ lnDossierRepository.phaseZuruecknehmen — même §11.1, même lecteur que l'acteur", () => {
  // Preuve : BEWEIS-BANC-2026-11-26.jsonl:699, avis: []. La porte retire la
  // cloche `ln-phase:<key>` de `dispo:lnb` (dossierRepository.js:213) — et
  // `lnb` est le profil qui joue le geste : le lecteur de l'avis est celui
  // qui le reprend.
  const KEY = "23.11-29.11.26|1|3";

  it("poser la phase sonne au LN-Management", async () => {
    await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf",
      akteur: "Carla Ihde", rolle: "lnb" });
    expect(an(await avis())).toEqual(["dispo:lnb"]);
  });

  it("la reprendre n'écrit aucun avis neuf : elle retire le sien", async () => {
    await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf",
      akteur: "Carla Ihde", rolle: "lnb" });
    await lnDossierRepository.phaseZuruecknehmen({ key: KEY, akteur: "Carla Ihde",
      rolle: "lnb", grund: "brouillon retiré, l'envoi n'a pas lieu" });
    expect(await avis()).toEqual([]);
  });
});

describe("⑪ projekteRepository.anlegen — aucun lecteur n'est DÉCLARÉ (question produit, non tranchée)", () => {
  // Preuve : BEWEIS-BANC-2026-11-27.jsonl:292, avis: []. La table des
  // contrôles le dit elle-même : `glocke: [{ an: null, typ: null }]` —
  // « renseignée à null pour la forme ». La maison sonne quand un fait est
  // ATTRIBUÉ à quelqu'un (Schicht zugewiesen, Aufgabe zugewiesen, Aushang) ;
  // un Projekt neuf n'attribue encore rien. Ce témoin cloue l'état du jour
  // pour que la décision se prenne sur une mesure, pas sur une impression.
  it("créer un Projekt n'écrit aucun avis (état du jour, mesuré)", async () => {
    await projekteRepository.anlegen({ titel: "VT2609-B08 LAUF 4 Essai",
      kunde: "DB InfraGO · RB Mitte", pnr: "VT2609-B08", anrs: ["A9001008"],
      von: "2026-12-01", bis: "2026-12-05", budget: 12000 }, "Ruben Alt");
    expect(await avis()).toEqual([]);
  });
});

describe("⑫⑬ unterkunftRepository.freigeben / belegungWiederOeffnen — la cloche suit le COMPTE de l'homme", () => {
  // Preuves : BEWEIS-BANC-2026-11-28.jsonl:459 et :651, avis: [] pour les
  // deux. Les deux portes écrivent `ma:<b.maId>` (repository.js:699 et :746),
  // sous la garde `if (b.maId)`. Une Belegung qui ne porte qu'un NOM écrit à
  // la main n'a aucune boîte aux lettres (n°102 / S55, :2189-2209) : son
  // silence est déjà dit par la cloche permanente « Belegung ohne
  // Mitarbeiter-Konto », posée à l'entrée et que la fin de séjour ne retire
  // PAS (doctrine :980). Ce banc joue les DEUX cas, pour que la cause du
  // rouge du registre se lise sans ambiguïté.
  let haus;

  beforeEach(async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "VT2609-U02 Karlsruhe", adresse: "Rosenstraße 14", plaetze: 4, kostenMonat: 600 },
      "Rita Falk"); await _ukGlockenRuhe();
    haus = u.id;
  });

  async function belegung({ maId, name }) {
    await unterkunftRepository.belegen(haus,
      { maId, name, von: "2026-11-20", bett: "B7" }, "Rita Falk"); await _ukGlockenRuhe();
    const l = await unterkunftRepository.liste();
    const h = l.find((x) => x.id === haus);
    const b = (h.belegungen || [])[0];
    const g = (await notificationsRepository.meldungenVomTyp(null)) || [];
    await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
    return b.id;
  }

  it("AVEC compte : la fin de séjour écrit à l'homme", async () => {
    const b = await belegung({ maId: "m11", name: "Jonas Keller" });
    await unterkunftRepository.freigeben(haus, b, "2026-11-28", "Rita Falk"); await _ukGlockenRuhe();
    const l = await avis();
    expect(an(l)).toEqual(["ma:m11"]);
    expect(l[0].typ).toBe("unterkunft_beendet");
  });

  it("AVEC compte : la réouverture écrit à l'homme, sous le MÊME identifiant", async () => {
    const b = await belegung({ maId: "m11", name: "Jonas Keller" });
    await unterkunftRepository.freigeben(haus, b, "2026-11-28", "Rita Falk"); await _ukGlockenRuhe();
    await unterkunftRepository.belegungWiederOeffnen(haus, b,
      "Auszug irrtümlich gesetzt", "Rita Falk"); await _ukGlockenRuhe();
    const l = await avis();
    expect(an(l)).toEqual(["ma:m11"]);
    expect(l[0].id).toBe(`uk-belegt:m11:${b}`);
    expect(l[0].typ).toBe("unterkunft_zugewiesen");
  });

  it("SANS compte : les deux portes se taisent, et la cloche du namenlos veille (n°102)", async () => {
    await unterkunftRepository.belegen(haus,
      { name: "Tobias Reim", von: "2026-11-20", bett: "B6" }, "Rita Falk"); await _ukGlockenRuhe();
    const h = (await unterkunftRepository.liste()).find((x) => x.id === haus);
    const b = (h.belegungen || [])[0].id;
    const posee = an(await avis());
    expect(posee).toEqual(["dispo:einsatzleiter", "dispo:unterkunft", "dispo:verwaltung"]);
    await unterkunftRepository.freigeben(haus, b, "2026-11-28", "Rita Falk"); await _ukGlockenRuhe();
    await unterkunftRepository.belegungWiederOeffnen(haus, b, "Auszug irrtümlich", "Rita Falk"); await _ukGlockenRuhe();
    // Rien de neuf, et la veilleuse est toujours là : c'est le but du n°102.
    expect(an(await avis())).toEqual(posee);
  });
});

describe("⑭ kraftstoffRepository.einreichen — le geste du banc ne nomme pas ce que la porte lit", () => {
  // Preuve : BEWEIS-BANC-2026-12-03.jsonl:33 — oracle « refus », obtenu
  // « ok », et l'avis `dispo:kraftstoff` est parti. Le geste nomme le
  // véhicule par son KENNZEICHEN (« SB-VT 2604 ») ; la serrure TÜV de la
  // porte lit `fahrzeugId` (`tuevSperreVon`, kraftstoff/repository.js:466) et
  // l'écran n'envoie jamais autre chose (KraftstoffAnfrage.jsx:506). Sans
  // véhicule nommé, la règle écrite de la maison s'applique : « LE DOUTE NE
  // REFUSE JAMAIS » (:456-461) — la demande passe, et son avis est juste.
  // Ce banc joue les DEUX entrées pour que la cause soit mesurée, pas
  // supposée.
  const FUHRPARK_KEY = "state:fuhrpark";
  const SPERRE = { id: "vt2609-fz-01", kennzeichen: "SB-VT 2604",
    name: "Sprinter", typ: "auto", tuevBis: "2026-09-30" };

  beforeEach(async () => {
    await S.sSet(FUHRPARK_KEY, { fahrzeuge: [SPERRE] });
  });

  it("AVEC fahrzeugId : la porte refuse, et c'est le FUHRPARK qui est prévenu", async () => {
    let motif = null;
    try {
      await (await import("../../modules/kraftstoff/repository.js")).kraftstoffRepository
        .einreichen({ maId: "m13", name: "Piotr Zieliński", fahrzeugId: "vt2609-fz-01",
          besonderheit: true, clientRequestId: "t10-ks-1" });
    } catch (e) { motif = e.message; }
    expect(motif).toMatch(/TÜV/);
    const l = await avis();
    expect(an(l)).toEqual(["dispo:fuhrpark"]);
    expect(l[0].id).toBe("fz-tuev-anfrage:vt2609-fz-01");
  });

  it("AVEC le seul KENNZEICHEN (le geste du banc) : aucun véhicule n'est nommé, la demande passe", async () => {
    const r = await (await import("../../modules/kraftstoff/repository.js")).kraftstoffRepository
      .einreichen({ maId: "m13", name: "Piotr Zieliński", kennzeichen: "SB-VT 2604",
        besonderheit: true, clientRequestId: "t10-ks-2" });
    expect(r.status).toBe("eingereicht");
    expect(an(await avis())).toEqual(["dispo:kraftstoff"]);
  });
});
