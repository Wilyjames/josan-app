// ============================================================
//  03.09.2026 · R14 FAHRGEMEINSCHAFT — BATTERIE V10, AXES A3 / A5 / A6 / A7.
//
//  A3 « LE CYCLE DE VIE » : un equipage — propose, accepte, vecu, change en
//     cours de route, dissous ; ce que le changement laisse (notifications,
//     couts).
//  A5 « LES BORDS » : un equipage d'une personne ; deux conducteurs proposes ;
//     le conducteur qui perd son permis en cours de semaine (frontiere R12, la
//     DATE jugee) ; personne ne va nulle part.
//  A6 « LA REPETITION » : la double acceptation d'une proposition ; F5 en plein
//     changement de conducteur.
//  A7 « LA PANNE » : le changement interrompu ne laisse pas un equipage sans
//     conducteur declare.
//
//  Toutes les mesures passent par les portes reelles du module sur le magasin
//  en memoire ; l'etat final est TOUJOURS relu par `liste()`, jamais suppose.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository, fgVorschlagRepository, _fgGlockenRuhe }
  from "../repository.js";
import { fgAnalyse, fgFehler, ersparnisRechnen, fgStatistik } from "../logic.js";

const TAG = "2026-09-07";
const SPAETER = "2026-09-11";
const ZIEL = "Worms Hbf";
// Le permis qui meurt EN COURS DE SEMAINE : valable le lundi 07, perime le 11.
const STIRBT = { nummer: "B-7", klasse: "B", gueltigBis: "2026-09-09" };

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const EQUIPAGE = (p = {}) => ({
  datum: TAG, baustelle: ZIEL, plaetze: 4,
  fahrer: { maId: "ma-anna", name: "Anna" },
  mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }, { maId: "ma-cem", name: "Cem" }],
  ...p,
});

// ------------------------------------------------------------
//  A3 — LE CYCLE DE VIE, D'UN BOUT A L'AUTRE
// ------------------------------------------------------------
describe("R14 · A3 — propose → accepte → vecu → change → dissous", () => {
  it("les cinq etats se suivent, et chacun laisse sa ligne de Verlauf", async () => {
    // ① PROPOSE — une proposition n'est JAMAIS une decision (regle 2).
    const [v] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: ZIEL,
      vorschlaege: [{ ...EQUIPAGE(), kmErsparnis: 101, liter: 8.6, betrag: 15.48 }] }, "EL");
    expect(v.status).toBe("Vorschlag");
    expect((await fahrgemeinschaftenRepository.liste())).toEqual([]);   // rien de decide

    // ② ACCEPTE
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...v }, "EL");
    expect(fg.status).toBe("Bestätigt");
    expect(fg.durchgefuehrt).toBe(false);

    // ③ VECU
    const gefahren = await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, "EL",
      { schichtStatus: "Erfolgreich" });
    expect(gefahren.durchgefuehrt).toBe(true);

    // ④ CHANGE EN COURS DE ROUTE — le conducteur cede le volant a Dirk.
    const geaendert = await fahrgemeinschaftenRepository.aendern(fg.id,
      { fahrer: { maId: "ma-dirk", name: "Dirk" } }, "EL");
    expect(geaendert.fahrer.name).toBe("Dirk");
    expect(geaendert.status).toBe("Bestätigt");     // le changement ne degrade pas l'etat

    // ⑤ DISSOUS — « Beendet garde la ligne : c'est l'histoire ».
    await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Beendet", "EL", "Woche vorbei");
    const [fin] = await fahrgemeinschaftenRepository.liste();
    expect(fin.status).toBe("Beendet");
    expect(fin.id).toBe(fg.id);                     // dissoute n'est pas effacee

    const aktionen = (await verlaufListe("fahrgemeinschaft")).map((x) => x.aktion);
    for (const a of ["vorschlaege_berechnet", "bestaetigt", "durchgefuehrt", "geaendert", "status_gesetzt"])
      expect(aktionen).toContain(a);
  });

  it("A3 · CE QUE LE CHANGEMENT LAISSE : les concernes sont prevenus, et les couts suivent l'equipage", async () => {
    const e = ersparnisRechnen({ kmReferenz: 201, kmFahrgemeinschaft: 100 });
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...EQUIPAGE(), ...e }, "EL");
    await fahrgemeinschaftenRepository.aendern(fg.id,
      { fahrer: { maId: "ma-dirk", name: "Dirk" }, treffpunkt: "Lager Groß-Gerau" }, "EL"); await _fgGlockenRuhe();
    // Les PASSAGERS apprennent le changement — nommement (§21/§22). On lit le
    // sidecar par le TYPE : c'est la seule lecture qui ne depend pas du backend
    // choisi par le mode (demo/kv), et elle rend l'adresse de chaque cloche.
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const posee = await notificationsRepository.meldungenVomTyp(["fahrgemeinschaft_geaendert"]);
    const anBernd = posee.filter((n) => n.an === "ma:ma-bernd");
    expect(anBernd.length).toBeGreaterThan(0);
    expect(anBernd[anBernd.length - 1].text).toContain("Dirk");
    expect(anBernd[anBernd.length - 1].text).toContain("Lager Groß-Gerau");
    // Le NOUVEAU conducteur recoit « du fährst » ; personne d'autre que les
    // concernes et les deux dispositions n'est appele (§21).
    const anDirk = posee.filter((n) => n.an === "ma:ma-dirk");
    expect(anDirk.some((n) => /du fährst/.test(n.titel || ""))).toBe(true);
    expect(new Set(posee.map((n) => n.an)))
      .toEqual(new Set(["ma:ma-dirk", "ma:ma-bernd", "ma:ma-cem",
        "dispo:fahrgemeinschaft", "dispo:einsatzleiter"]));
    // Les couts ne bougent pas d'un centime parce que le conducteur a change.
    const st = fgStatistik(await fahrgemeinschaftenRepository.liste(), []);
    expect(st.geschaetzt).toEqual({ km: 101, liter: 8.6, betrag: 15.48 });
  });
});

// ------------------------------------------------------------
//  A5 — LES BORDS
// ------------------------------------------------------------
describe("R14 · A5 — les bords du lieu", () => {
  it("UN EQUIPAGE D'UNE PERSONNE n'est pas un covoiturage — la porte le dit", async () => {
    expect(fgFehler(EQUIPAGE({ mitfahrer: [] }))).toBe("Mindestens ein Mitfahrer");
    await expect(fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE({ mitfahrer: [] }), "EL"))
      .rejects.toThrow("Mindestens ein Mitfahrer");
    expect(await fahrgemeinschaftenRepository.liste()).toEqual([]);
  });

  it("PLUS DE MONDE QUE DE PLACES : la capacite ne se depasse jamais (regle 8)", async () => {
    await expect(fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE({ plaetze: 1 }), "EL"))
      .rejects.toThrow(/Mehr Mitfahrer als Plätze/);
  });

  it("DEUX CONDUCTEURS PROPOSES pour le meme homme le meme jour : la seconde est refusee, la premiere intacte", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE(), "EL");
    await expect(fahrgemeinschaftenRepository.bestaetigen(
      EQUIPAGE({ baustelle: "Mainz Hbf", mitfahrer: [{ maId: "ma-erik", name: "Erik" }] }), "EL"))
      .rejects.toThrow(/Schon in einer bestätigten Fahrgemeinschaft/);
    const alle = await fahrgemeinschaftenRepository.liste();
    expect(alle).toHaveLength(1);
    expect(alle[0].baustelle).toBe(ZIEL);
  });

  it("LE CONDUCTEUR QUI PERD SON PERMIS EN COURS DE SEMAINE (frontiere R12) — la DATE du trajet juge", async () => {
    const scheine = { "ma-frank": STIRBT };
    // Le lundi 07 : le permis vit encore, la Fahrt se cree.
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerId: "ma-frank", fahrerName: "Frank", plaetze: 3, fuehrerscheine: scheine }, "EL");
    expect(f.fahrerName).toBe("Frank");
    // Deplacer la MEME Fahrt au vendredi 11 : le permis sera mort — refus.
    await expect(fahrgemeinschaftRepository.aendern(f.id,
      { datum: SPAETER, fuehrerscheine: scheine }, "EL")).rejects.toThrow(/abgelaufen/);
    const [inchange] = await fahrgemeinschaftRepository.liste();
    expect(inchange.datum).toBe(TAG);   // rien n'a bouge
  });

  it("PERSONNE NE VA NULLE PART : l'analyse d'un jour vide rend des listes, jamais une exception", () => {
    const a = fgAnalyse({});
    expect(a.vorschlaege).toEqual([]);
    expect(a.alleine).toEqual([]);
    expect(a.adressePruefen).toEqual([]);
    expect(a.bereitsUnterwegs).toEqual([]);
    // Et la Statistik d'un monde vide ne fabrique aucun chiffre.
    const st = fgStatistik([], []);
    expect(st.geschaetzt).toEqual({ km: 0, liter: 0, betrag: 0 });
    expect(st.auslastung).toBe(null);
  });

  it("VOITURE PLEINE : le troisieme homme n'est pas laisse au bord de la route sans un mot", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Anna", plaetze: 1 }, "EL");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL");
    await expect(fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-cem", name: "Cem" }, "EL"))
      .rejects.toThrow("Kein freier Platz — Auto ist voll.");
    const [etat] = await fahrgemeinschaftRepository.liste();
    expect(etat.mitfahrer.map((m) => m.name)).toEqual(["Bernd"]);
  });
});

// ------------------------------------------------------------
//  A6 — LA REPETITION
// ------------------------------------------------------------
describe("R14 · A6 — le meme geste deux fois", () => {
  it("LA DOUBLE ACCEPTATION d'une proposition ne fabrique pas deux equipages", async () => {
    const [v] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: ZIEL,
      vorschlaege: [EQUIPAGE()] }, "EL");
    const erst = await fahrgemeinschaftenRepository.bestaetigen({ ...v }, "EL");
    // BUGS-947 — LE SECOND CLIC REND SON ACTE, IL NE CRIE PAS. Cette clause
    // attendait un refus nomme (« Schon in einer bestätigten
    // Fahrgemeinschaft ») : c'etait la Kollision des regles 9/10 qui se
    // declenchait, parce que l idempotence de `bestaetigen` vivait DERRIERE
    // elle — et la piece que le premier clic venait de poser est justement une
    // FG confirmee du meme jour avec le meme equipage. L'ecran montrait donc a
    // l'homme une erreur de regle pour un geste qu'il avait deja reussi, et
    // l'invitait a « d'abord s'y desinscrire ». L idempotence passe devant :
    // le second clic rend la MEME piece. Ce que la clause garde, et qui est
    // tout son objet, ne change pas : un seul equipage.
    const zweit = await fahrgemeinschaftenRepository.bestaetigen({ ...v }, "EL");
    expect(zweit.id).toBe(erst.id);
    expect(await fahrgemeinschaftenRepository.liste()).toHaveLength(1);
  });

  it("F5 EN PLEIN CHANGEMENT DE CONDUCTEUR : rejouer le meme patch laisse UN equipage, chez Dirk", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE(), "EL");
    const patch = { fahrer: { maId: "ma-dirk", name: "Dirk" } };
    await fahrgemeinschaftenRepository.aendern(fg.id, patch, "EL");
    await fahrgemeinschaftenRepository.aendern(fg.id, patch, "EL");   // F5
    const alle = await fahrgemeinschaftenRepository.liste();
    expect(alle).toHaveLength(1);
    expect(alle[0].fahrer.name).toBe("Dirk");
    expect(alle[0].id).toBe(fg.id);
    // La deuxieme passe ne se heurte pas a elle-meme (regles 9/10, `ausserId`).
    expect(alle[0].status).toBe("Bestätigt");
  });

  it("LE DOUBLE CLIC SUR « AUSSTEIGEN » n'ecrit qu'UNE descente au Verlauf", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerName: "Anna", plaetze: 3 }, "EL");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-bernd", name: "Bernd" }, "EL");
    await fahrgemeinschaftRepository.aussteigen(f.id, "ma-bernd", "EL");
    await expect(fahrgemeinschaftRepository.aussteigen(f.id, "ma-bernd", "EL"))
      .rejects.toThrow("Sitzt nicht in diesem Auto.");
    const log = (await verlaufListe("fahrgemeinschaft")).filter((x) => x.aktion === "ausgestiegen");
    expect(log).toHaveLength(1);
  });

  it("LE CALCUL REJOUE REMPLACE ses propositions — il ne les empile pas", async () => {
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: ZIEL,
      vorschlaege: [EQUIPAGE()] }, "EL");
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: ZIEL,
      vorschlaege: [EQUIPAGE()] }, "EL");
    expect(await fgVorschlagRepository.liste()).toHaveLength(1);
    // Une liste VIDE nettoie : le plan a change, il n'y a plus rien a proposer.
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: ZIEL, vorschlaege: [] }, "EL");
    expect(await fgVorschlagRepository.liste()).toEqual([]);
  });
});

// ------------------------------------------------------------
//  A7 — LA PANNE
// ------------------------------------------------------------
describe("R14 · A7 — le changement interrompu", () => {
  it("un changement qui EFFACE le conducteur est refuse : l'equipage garde le sien", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE(), "EL");
    await expect(fahrgemeinschaftenRepository.aendern(fg.id, { fahrer: { maId: "", name: "  " } }, "EL"))
      .rejects.toThrow("Fahrer ist Pflicht");
    const [etat] = await fahrgemeinschaftenRepository.liste();
    expect(etat.fahrer.name).toBe("Anna");     // rien de moitie ecrit
    expect(etat.status).toBe("Bestätigt");
  });

  it("meme chose cote FAHRT : un patch sans conducteur n'ecrit rien du tout", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: ZIEL,
      fahrerId: "ma-anna", fahrerName: "Anna", plaetze: 3 }, "EL");
    await expect(fahrgemeinschaftRepository.aendern(f.id,
      { fahrerId: "", fahrerName: "", abfahrtZeit: "04:00" }, "EL")).rejects.toThrow("Fahrer ist Pflicht");
    const [etat] = await fahrgemeinschaftRepository.liste();
    expect(etat.fahrerName).toBe("Anna");
    expect(etat.abfahrtZeit).toBe("");         // le champ voisin du patch n'a pas fui
  });

  it("un changement sur un equipage DISPARU ne cree pas un equipage fantome", async () => {
    await expect(fahrgemeinschaftenRepository.aendern("fg-inexistant",
      { fahrer: { maId: "ma-dirk", name: "Dirk" } }, "EL"))
      .rejects.toThrow("Fahrgemeinschaft nicht gefunden.");
    expect(await fahrgemeinschaftenRepository.liste()).toEqual([]);
    await expect(fahrgemeinschaftRepository.einsteigen("fahrt-inexistante",
      { maId: "ma-bernd", name: "Bernd" }, "EL")).rejects.toThrow("Fahrt nicht gefunden.");
    expect(await fahrgemeinschaftRepository.liste()).toEqual([]);
  });
});
