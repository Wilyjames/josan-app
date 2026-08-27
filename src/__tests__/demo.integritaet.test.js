// ============================================================
//  LA DÉMO — CONTRÔLE D'INTÉGRITÉ
//  (Wortlaut 25.07 : « ensuite fix les problem avec la demo » · « mais fix
//  les erreurs »).
//
//  La démo est la seule chose que voit un visiteur avant de travailler pour
//  de bon. Un trou dedans ne casse rien — il donne juste l'impression que
//  l'app est vide, ou fausse. Et un trou dans la démo ne se voit qu'à
//  l'écran, un profil et un onglet à la fois : personne ne les regarde tous.
//
//  Ce fichier charge la démo EXACTEMENT comme l'app le fait au démarrage —
//  `demoData()` puis les quinze `seedeDemo*()`, dans le même ordre — et
//  vérifie qu'elle se tient : pas de référence orpheline, pas d'écran vide
//  chez un profil, pas de notification adressée à personne.
// ============================================================
import { namensSchluessel } from "../lib/format.js"; // n°345
import { describe, it, expect, beforeAll } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { demoData } from "../lib/demoData.js";
import { normSd, maByName } from "../lib/lohn.js";
import { packWeek, unpackWeek, weekEinsaetze, allEinsaetze } from "../lib/woche.js";
import { seedeDemoBestaetigung, bestaetigungRepository } from "../modules/bestaetigung/repository.js";
import { seedeDemoKraftstoff, FUELREQ_KEY } from "../modules/kraftstoff/repository.js";
import { seedeDemoLn, lnRepository } from "../modules/ln/repository.js";
import { seedeDemoLnManagement } from "../modules/ln/managementRepository.js";
import { seedeDemoSakraKanal } from "../modules/ln/kanalRepository.js";
import { seedeDemoChat } from "../modules/chat/repository.js";
import { seedeDemoAnschlaege, anschlaegeRepository } from "../modules/anschlaege/repository.js";
import { seedeDemoDateien } from "../modules/dateien/repository.js";
import { seedeDemoVerwaltung, verwaltungRepository } from "../modules/verwaltung/repository.js";
import { seedeDemoStatistik, statistikRepository } from "../modules/statistik/repository.js";
import { seedeDemoLohn } from "../modules/lohn/repository.js";
import { seedeDemoMaterial, materialRepository } from "../modules/material/repository.js";
import { seedeDemoKoordination, koordinationRepository } from "../modules/koordination/repository.js";
import { seedeDemoNotation, notationRepository } from "../modules/notation/repository.js";
import { seedeDemoSonstigeAntraege, sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { seedeDemoFuhrpark, fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { notificationsRepository } from "../modules/notifications/repository.js";
import { datencenterRepository } from "../modules/datencenter/repository.js";
import { sammleDokumente, wendeOverlayAn, nurMeineKategorien, KATEGORIEN } from "../modules/datencenter/logic.js";
import { DROLE_ORDER } from "../lib/roles.js";

// Tous les profils Dispo, l'Administrator compris.
const ALLE_DROLES = ["master", ...DROLE_ORDER];

let D, weeks, sd, E;

// Le démarrage de l'app, reproduit à l'identique (App.jsx, effet « Charge la
// DÉMO en local »). Si cet ordre change là-bas, il doit changer ici.
beforeAll(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  D = demoData();
  weeks = D.weeks.map((w) => unpackWeek(packWeek(w)));
  sd = normSd(D.stammdaten);
  const aktuelle = D.weeks[D.weeks.length > 1 ? 1 : 0];

  seedeDemoBestaetigung(aktuelle);
  seedeDemoKraftstoff(D.weeks);
  seedeDemoLnManagement(D.weeks, seedeDemoLn(D.weeks, (D.demoStates || {}).ln || {}));
  seedeDemoSakraKanal(D);
  await seedeDemoChat(D);
  seedeDemoAnschlaege();
  await seedeDemoDateien(D.weeks);
  seedeDemoVerwaltung();
  seedeDemoStatistik();
  seedeDemoLohn();
  seedeDemoMaterial();
  seedeDemoKoordination();
  seedeDemoNotation(D.stammdaten.mitarbeiter);
  seedeDemoSonstigeAntraege(D.stammdaten.mitarbeiter, aktuelle);
  seedeDemoFuhrpark();
  E = allEinsaetze({ weeks });
});

// ============================================================
//  A — LE PLAN : la base de tout le reste
// ============================================================
describe("Démo A — le plan tient debout", () => {
  it("les semaines, les chantiers et les équipes sont complets", () => {
    expect(weeks.length, "trois semaines : passée, courante, à venir").toBe(3);
    for (const w of weeks) {
      expect(w.tag, "chaque semaine porte son étiquette").toBeTruthy();
      expect(w.monday, "…et son lundi").toBeTruthy();
      expect(w.blocks.length, `la semaine ${w.tag} a des chantiers`).toBeGreaterThan(0);
    }
    expect(E.length, "il y a de vrais Einsätze à montrer").toBeGreaterThan(10);
  });

  it("aucun Einsatz ne nomme quelqu'un qui n'existe pas", () => {
    // Le piège classique d'une démo écrite à la main : une faute de frappe
    // dans un nom, et le Mitarbeiter ne voit jamais sa semaine.
    const unbekannt = [...new Set(E.map((e) => e.name).filter(Boolean))]
      .filter((n) => !maByName(sd, n));
    expect(unbekannt, "tout nom planifié existe dans les Stammdaten").toEqual([]);
  });

  it("chaque Einsatz porte des heures exploitables", () => {
    const ohneZeit = E.filter((e) => e.name && (!e.von || !e.bis));
    expect(ohneZeit, "personne n'est planifié sans horaire").toEqual([]);
    const nullZeit = E.filter((e) => e.name && e.wirk.zaehlt && !(e.net > 0));
    expect(nullZeit.map((e) => `${e.name} ${e.tag} ${e.uhrzeit}`),
      "…et aucune durée nulle (07:00-07:00)").toEqual([]);
  });

  it("chaque Mitarbeiter DE LA DÉMO a du travail à voir", () => {
    // Attention au piège : `normSd` fusionne l'effectif RÉEL de l'entreprise
    // (59 personnes) avec les Stammdaten fournies. La démo n'en met en scène
    // que cinq — ce sont celles-là qui doivent avoir une semaine remplie, car
    // ce sont les seules qu'un visiteur ouvre depuis le sélecteur de rôle.
    // Un profil de démo sans un seul Schicht ouvre sur un écran vide : le pire
    // premier contact possible avec l'app.
    const geplant = new Set(E.map((e) => e.name));
    const ohne = D.stammdaten.mitarbeiter.filter((m) => !geplant.has(m.name)).map((m) => m.name);
    expect(ohne, "aucun Mitarbeiter de démo n'ouvre sur du vide").toEqual([]);
  });
});

// ============================================================
//  B — CHAQUE PROFIL A QUELQUE CHOSE À VOIR
// ============================================================
describe("Démo B — aucun profil n'ouvre sur un écran vide", () => {
  it("chaque domaine a été semé", async () => {
    const mat = await materialRepository.uebersicht();
    expect(mat.inventar.length, "Materialwirtschaft : un inventaire").toBeGreaterThan(0);
    expect(mat.bewegungen.length, "…et des mouvements").toBeGreaterThan(0);

    const fuel = await sGet(FUELREQ_KEY, {});
    expect(fuel.anfragen.length, "Kraftstoff : des demandes").toBeGreaterThan(0);
    expect(fuel.belege.length, "…et des justificatifs").toBeGreaterThan(0);

    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeuge.length, "Fuhrpark : des véhicules").toBeGreaterThan(0);

    const vw = await verwaltungRepository.uebersicht();
    expect(vw.dokumentTypen.length, "Verwaltung : des types de documents").toBeGreaterThan(0);
    expect(vw.maDokumente.length, "…et des documents").toBeGreaterThan(0);

    const ln = await lnRepository.list();
    expect(Object.keys(ln).length, "LN-Management : des justificatifs").toBeGreaterThan(0);

    const ko = await koordinationRepository.uebersicht();
    expect(ko.todos.length, "Teamleitung : des tâches").toBeGreaterThan(0);
    expect(ko.ziele.length, "…des objectifs").toBeGreaterThan(0);
    expect(ko.berichte.length, "…et des rapports").toBeGreaterThan(0);

    const st = await statistikRepository.uebersicht();
    expect(st.eigeneKosten.length + Object.keys(st.zuordnungen).length,
      "Statistik : de quoi calculer").toBeGreaterThan(0);

    const no = await notationRepository.uebersicht();
    expect(no.bewertungEreignisse.length, "Notation : des faits notés").toBeGreaterThan(0);

    const an = await sonstigeAntraegeRepository.uebersicht();
    expect(an.antraege.length, "Anträge : des demandes en cours").toBeGreaterThan(0);

    const ash = await anschlaegeRepository.list();
    expect(ash.items.length, "Schwarzes Brett : des annonces").toBeGreaterThan(0);

    const best = await bestaetigungRepository.list(weeks[1].tag);
    expect(Object.keys(best.conf2 || {}).length,
      "Bestätigung : des réponses de la semaine courante").toBeGreaterThan(0);
  });

  it("chaque profil Dispo trouve au moins une notification qui le concerne", async () => {
    const leer = [];
    for (const d of ALLE_DROLES) {
      const n = await notificationsRepository.list({ art: "dispo", drole: d });
      if (!n.length) leer.push(d);
    }
    expect(leer, "aucune cloche de démo n'est vide").toEqual([]);
  });

  it("chaque Mitarbeiter de la démo trouve au moins une notification", async () => {
    const leer = [];
    for (const m of sd.mitarbeiter) {
      const n = await notificationsRepository.list({ art: "ma", id: m.id });
      if (!n.length) leer.push(m.name);
    }
    expect(leer, "aucun Mitarbeiter n'ouvre une cloche vide").toEqual([]);
  });
});

// ============================================================
//  C — LES RÉFÉRENCES : rien ne pointe dans le vide
// ============================================================
describe("Démo C — aucune référence orpheline", () => {
  it("les demandes, notes et documents nomment des personnes qui existent", async () => {
    const ids = new Set(sd.mitarbeiter.map((m) => m.id));

    const an = await sonstigeAntraegeRepository.uebersicht();
    expect(an.antraege.filter((a) => a.mitarbeiterId && !ids.has(a.mitarbeiterId)).map((a) => a.id),
      "① chaque demande vient d'un Mitarbeiter connu").toEqual([]);

    const no = await notationRepository.uebersicht();
    expect(no.bewertungEreignisse.filter((e) => !ids.has(e.mitarbeiterId)).map((e) => e.id),
      "② chaque note porte sur quelqu'un de connu").toEqual([]);

    const vw = await verwaltungRepository.uebersicht();
    expect(vw.maDokumente.filter((d) => !ids.has(d.mitarbeiterId)).map((d) => d.id),
      "③ chaque document appartient à un dossier existant").toEqual([]);
    const typen = new Set(vw.dokumentTypen.map((t) => t.id));
    expect(vw.maDokumente.filter((d) => !typen.has(d.typId)).map((d) => d.id),
      "④ …et à un type de document défini").toEqual([]);
  });

  it("le matériel sorti désigne des articles qui existent", async () => {
    const mat = await materialRepository.uebersicht();
    const artikel = new Set(mat.inventar.map((a) => a.id));
    expect(mat.bewegungen.filter((b) => !artikel.has(b.artikelId)).map((b) => b.id),
      "chaque mouvement pointe un article de l'inventaire").toEqual([]);
  });

  it("le carburant : chaque justificatif appartient à une transaction réelle", async () => {
    const S = await sGet(FUELREQ_KEY, {});
    const trans = new Set((S.transaktionen || []).map((t) => t.id));
    expect((S.belege || []).filter((b) => b.transaktionId && !trans.has(b.transaktionId)).map((b) => b.id),
      "① pas de Beleg sans transaction").toEqual([]);
    const anfragen = new Set((S.anfragen || []).map((a) => a.id));
    expect((S.transaktionen || []).filter((t) => t.anfrageId && !anfragen.has(t.anfrageId)).map((t) => t.id),
      "② pas de transaction sans demande").toEqual([]);
  });

  it("le Fuhrpark : chaque affectation nomme un véhicule et une personne", async () => {
    const fp = await fuhrparkRepository.uebersicht();
    const fz = new Set(fp.fahrzeuge.map((f) => f.id));
    const ids = new Set(sd.mitarbeiter.map((m) => m.id));
    expect((fp.dokumente || []).filter((d) => !fz.has(d.fahrzeugId)).map((d) => d.id),
      "① chaque document véhicule a son véhicule").toEqual([]);
    const fremd = (fp.zuordnungen || []).filter((z) => z.mitarbeiterId && !ids.has(z.mitarbeiterId));
    expect(fremd.map((z) => z.id), "② chaque affectation a son Mitarbeiter").toEqual([]);
  });

  it("les Leistungsnachweise pointent des chantiers qui existent", async () => {
    const ln = await lnRepository.list();
    const tags = new Set(weeks.map((w) => w.tag));
    const kaputt = Object.keys(ln).filter((k) => {
      const [tag, bi] = k.split("|");
      if (!tags.has(tag)) return true;
      const w = weeks.find((x) => x.tag === tag);
      return !w.blocks[Number(bi)];
    });
    expect(kaputt, "chaque LN se rattache à une vraie Baustelle").toEqual([]);
  });

  it("tout document annoncé avec un fichier a VRAIMENT son fichier", async () => {
    // DÉFAUT TROUVÉ LE 25.07 : les LN de démo étaient semés avec `fileId: null`.
    // Le Datencenter affichait « ohne Datei » sur toute la catégorie la plus
    // importante, et le LN-Manager ne pouvait pas ouvrir le justificatif qu'on
    // lui demandait de contrôler. La démo s'arrêtait au premier clic.
    const q = await datencenterRepository.quellen();
    const alle = wendeOverlayAn(sammleDokumente({ weeks, ...q }), {});
    const mitDatei = alle.filter((d) => d.dateiId);
    const kaputt = [];
    for (const d of mitDatei) {
      const f = await sGet("file:" + d.dateiId, null);
      if (!f || !String(f.data || "").length) kaputt.push(`${d.kategorie} · ${d.name}`);
    }
    expect(kaputt, "① aucun aperçu manquant derrière un bouton « Ansehen »").toEqual([]);

    // ② et la catégorie phare de la démo est bien ouvrable
    const ln = alle.filter((d) => d.kategorie === "ln");
    expect(ln.length, "② la démo montre des LN").toBeGreaterThan(0);
    expect(ln.filter((d) => !d.dateiId).map((d) => d.name),
      "…et chacun peut s'ouvrir").toEqual([]);
  });

  it("toute notification de démo est adressée à quelqu'un qui existe", async () => {
    // Une notification adressée à `ma:inconnu` n'apparaît nulle part : elle
    // est perdue en silence, et la démo paraît muette.
    const bekannt = new Set([
      "dispo", "ma:*",
      ...ALLE_DROLES.map((d) => "dispo:" + d),
      ...sd.mitarbeiter.map((m) => "ma:" + m.id),
    ]);
    const alle = [];
    for (const d of ALLE_DROLES) alle.push(...await notificationsRepository.list({ art: "dispo", drole: d }));
    for (const m of sd.mitarbeiter) alle.push(...await notificationsRepository.list({ art: "ma", id: m.id }));
    const fremd = [...new Set(alle.map((n) => n.an).filter((a) => a && !bekannt.has(a)))];
    expect(fremd, "aucune notification n'est adressée dans le vide").toEqual([]);
  });
});

// ============================================================
//  D — LE DATENCENTER DE LA DÉMO
// ============================================================
describe("Démo D — le Datencenter montre bien tous les domaines", () => {
  it("il agrège les pièces de la démo, et chaque profil retrouve les siennes", async () => {
    const q = await datencenterRepository.quellen();
    const alle = wendeOverlayAn(sammleDokumente({ weeks, ...q }), {});
    expect(alle.length, "① la démo a des documents à montrer").toBeGreaterThan(5);

    // ② les grandes catégories sont représentées — sinon la démo ne montre
    //    qu'un coin du centre.
    const vertreten = new Set(alle.map((d) => d.kategorie));
    for (const k of ["ln", "tankbeleg", "ma_dokument", "foto"])
      expect(vertreten.has(k), `② la catégorie « ${k} » est illustrée`).toBe(true);

    // ③ aucune catégorie inventée : tout ce qui est produit est affichable
    const bekannt = new Set(KATEGORIEN.map((k) => k.id));
    expect([...vertreten].filter((k) => !bekannt.has(k)),
      "③ pas de catégorie hors registre").toEqual([]);

    // ④ chaque document a de quoi s'afficher : un nom et une origine
    expect(alle.filter((d) => !d.name || !d.herkunft).map((d) => d.id),
      "④ pas de ligne muette dans le tableau").toEqual([]);

    // ⑤ les profils dont c'est le métier trouvent leurs pièces
    for (const [drole, kat] of [["lnb", "ln"], ["kraftstoff", "tankbeleg"],
      ["verwaltung", "ma_dokument"], ["einsatzleiter", "foto"]]) {
      const meine = nurMeineKategorien(alle, drole);
      expect(meine.some((d) => d.kategorie === kat),
        `⑤ le profil « ${drole} » trouve ses ${kat}`).toBe(true);
    }
  });
});

// ============================================================
//  E — LA SEMAINE COURANTE : celle qui s'ouvre en premier
// ============================================================
describe("Démo E — la semaine que la démo ouvre est la plus riche", () => {
  it("elle montre les états de Bestätigung, pas une grille vide", async () => {
    const w = weeks[1]; // l'app ouvre sur l'index 1 quand il y a plusieurs semaines
    const d2 = await bestaetigungRepository.list(w.tag);
    const eintraege = Object.values(d2.conf2 || {});
    expect(eintraege.length, "① des réponses existent").toBeGreaterThan(0);

    const stati = new Set();
    for (const e of eintraege) for (const s of Object.values(e.schichten || {})) stati.add(s.status || s.st);
    expect(stati.size, "② plusieurs états différents sont illustrés, pas un seul")
      .toBeGreaterThan(1);

    // ③ chaque réponse concerne un Einsatz réel de CETTE semaine
    // n°345 : les clés portent la part nom ABAISSÉE — la comparaison se
    // fait par l'autorité des deux côtés, jamais à l'octet.
    const namenDerWoche = new Set(weekEinsaetze(w).map((e) => namensSchluessel(e.name)));
    const fremde = Object.keys(d2.conf2 || {})
      .map((k) => k.split("_").slice(1).join("_"))
      .filter((n) => n && !namenDerWoche.has(namensSchluessel(n)));
    expect(fremde, "③ pas de réponse d'un absent de la semaine").toEqual([]);
  });
});
