// ============================================================
//  RENVOI #13 · LA DELEGATION DETRUITE NE PREVENAIT PERSONNE.
//
//  CE QUI L'A FAIT NAITRE. Le cycle de la delegation parle dans les deux
//  sens — on ASSIGNE (aufgabeZugewiesenNotif vers le porteur), le porteur
//  PROPOSE une organisation (organisationVorgeschlagenNotif vers le
//  `zugewiesenVon`), l'Auftraggeber:in ACCEPTE (organisationAkzeptiertNotif
//  vers le porteur). Le quatrieme geste manquait, et c'est le seul
//  irreversible : la SUPPRESSION. Celui qui avait confie un travail voyait
//  sa ligne disparaitre de « Ueberwachung » sans un mot — ni « c'est fait »,
//  ni « c'est annule ». Le silence se lit comme un oubli : la relance part
//  chez quelqu'un qui n'a plus rien a rendre.
//
//  ETAT LE 03.09.2026 AU MATIN. Le payload existait deja
//  (notifications/ereignisse.js, `aufgabeGeloeschtNotif`), pose SANS
//  appelant : le module voisin n'appartenait pas a l'agent qui l'a ecrit.
//  Une fonction exportee que personne n'appelle ne ment sur rien — mais elle
//  ne previent personne non plus. Ce banc mesure le RACCORDEMENT.
//
//  ET DEUX POINTS D'APPEL QUI NE SE NOMMAIENT PAS (Q7 bis / Q3 bis) : les
//  deux ecrans de ce territoire passaient un ROLE, ou rien, la ou le journal
//  attend une PERSONNE (n°159). L'etage 2 les epingle.
//
//  Etage 1 : le repository joue sur le backend kv en memoire — le code de
//  prod, pas un mock — et on relit par la cloche REELLE (`list`) et par le
//  lecteur REEL du Verlauf (`verlaufListe`).
//  Etage 2 : les points d'appel, lus dans les sources COMMENTAIRES RETIRES
//  (un recit en tete de fichier ne prouve rien, seul le code appelle).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const TL = "teamleiter";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  // La session est une PERSONNE : c'est elle qui supprime, pas « Teamleiter ».
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Teamleiter" });
});

const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });

const delegierte = () => koordinationRepository.todoSpeichern({
  besitzerRolle: "material", besitzerName: "Anna Weber",
  titel: "Kegel nachbestellen", quelle: "zugewiesen",
  zugewiesenVon: TL, deadline: "2026-09-10",
});

describe("RENVOI #13 · la suppression previent celui qui avait delegue", () => {
  it("l'avis part au `zugewiesenVon`, avec le titre, l'Abteilung, l'auteur et la Frist perdue", async () => {
    const t = await delegierte();
    await koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders");

    const liste = await glockeDispo(TL);
    const n = liste.find((x) => x.typ === "aufgabe_geloescht");
    expect(n, "le delegant n'apprend pas que sa delegation a ete detruite").toBeTruthy();
    expect(n.titel).toBe("Aufgabe gelöscht");
    expect(n.text).toContain("Kegel nachbestellen");
    expect(n.text).toContain("material");
    expect(n.text).toContain("10.09.2026");   // AUDIT A3 (30.11) : la Frist à l'allemande
    // Le clic n'est pas mort : il ramene sur l'ecran de suivi.
    expect(n.ziel).toEqual({ view: "ueberwachung" });
  });

  it("`zugewiesenVon` ist ein NAME : die Glocke geht ans Profil, das sie gab ; wer die eigene zurücknimmt, bekommt keine (25.12.)", async () => {
    const neu = () => koordinationRepository.todoSpeichern({ besitzerRolle: "unterkunft", titel: "Bett eintragen", quelle: "zugewiesen", zugewiesenVon: "Erfundener Name", gesetztVon: TL, deadline: "2026-09-10" }), da = async (d) => (await glockeDispo(d)).filter((x) => x.typ === "aufgabe_geloescht").length;
    await koordinationRepository.todoLoeschen((await neu()).id, "Zurückgenommen", { rolle: TL }); expect(await da(TL)).toBe(0); expect(await da("Erfundener Name")).toBe(0);
    await koordinationRepository.todoLoeschen((await neu()).id, "Nicht nötig"); expect(await da(TL)).toBe(1);
  });

  it("elle NOMME la personne de la session, jamais le porteur ni un role", async () => {
    const t = await delegierte();
    await koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders");
    const n = (await glockeDispo(TL)).find((x) => x.typ === "aufgabe_geloescht");
    expect(n.text, "l'auteur de la suppression n'est pas nomme").toContain("Proprietaire");
    expect(n.text, "on fait signer celui qui SUBIT la suppression").not.toContain("Anna Weber");
  });

  it("une tache prise pour soi-meme n'ecrit AUCUNE cloche — il n'y a personne a prevenir", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "Regal aufraeumen", quelle: "selbst",
    });
    await koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders");
    const alle = await glockeDispo("material");
    expect(alle.filter((x) => x.typ === "aufgabe_geloescht"),
      "une cloche pour une delegation qui n'existait pas").toHaveLength(0);
  });

  it("le porteur ne recoit pas l'avis : il vient de la supprimer", async () => {
    const t = await delegierte();
    await koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders");
    const chezDenPorteur = (await glockeDispo("material")).filter((x) => x.typ === "aufgabe_geloescht");
    expect(chezDenPorteur, "l'avis est livre en double, au porteur aussi").toHaveLength(0);
  });

  it("la cloche ne remplace pas la trace : le Verlauf porte le meme acte, signe de la meme personne", async () => {
    const t = await delegierte();
    await koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders");
    const e = (await verlaufListe("koordination"))
      .find((x) => x.aktion === "aufgabe_geloescht" && x.ref === t.id);
    expect(e, "n°158 : une suppression sans trace n'a pas eu lieu").toBeTruthy();
    // 03.09.2026 — la trace nommait `besitzerName || besitzerRolle`, c'est-a-dire
    // le PORTEUR, dans la colonne « qui a agi ». Le Teamleiter qui efface la
    // delegation d'Anna faisait signer Anna.
    expect(e.akteur, "la trace fait signer le porteur pour l'acte d'un autre").toBe("Proprietaire");
    expect(e.rolle, "la colonne role revient au role de SESSION (n°159)").toBe("Teamleiter");
    expect(e.vorher).toBe("Kegel nachbestellen");
    expect(e.nachher, "une suppression laisse un « apres » vide").toBeNull();
    // Rien n'est perdu : le porteur redescend dans les details.
    expect(e.details).toMatchObject({ besitzerRolle: "material", besitzerName: "Anna Weber",
      zugewiesenVon: TL, deadline: "2026-09-10" });
  });

  it("une cible absente ne previent personne et n'ecrit rien — elle refuse", async () => {
    await expect(koordinationRepository.todoLoeschen("gibt-es-nicht", "Aufgabe erledigt sich anders"))
      .rejects.toThrow("Aufgabe nicht gefunden");
    expect((await glockeDispo(TL)).filter((x) => x.typ === "aufgabe_geloescht")).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ETAGE 2 — LES POINTS D'APPEL. Commentaires retires : un en-tete qui
//  raconte la reparation n'est pas la reparation.
// ------------------------------------------------------------
const NETT = (p) => readFileSync(new URL(p, import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const TEAMLEITER = NETT("../components/TeamleiterBereich.jsx");
const DIAGNOSE = NETT("../../diagnose/components/DiagnoseView.jsx");

describe("Q7 bis · l'ecran qui tranche un Ziel se nomme", () => {
  it("`zielStatus` recoit `wer` — le repository l'acceptait, personne ne le passait", () => {
    expect(TEAMLEITER, "aucun appel a zielStatus").toMatch(/ko\.zielStatus\(/);
    expect(TEAMLEITER, "l'appel passe encore { id, status } tout seul")
      .not.toMatch(/ko\.zielStatus\(\{\s*id,\s*status\s*\}\)/);
    expect(TEAMLEITER, "`wer` n'accompagne pas le statut").toMatch(/ko\.zielStatus\(\{[^}]*wer[^}]*\}\)/);
  });

  it("le nom vient de la PERSONNE de session, pas du role affiche", () => {
    expect(TEAMLEITER, "verlaufAkteur n'est pas importe")
      .toMatch(/import\s*\{\s*verlaufAkteur\s*\}\s*from\s*"\.\.\/\.\.\/\.\.\/lib\/verlauf\.js"/);
    expect(TEAMLEITER, "le nom de la session ne sert pas d'auteur")
      .toMatch(/verlaufAkteur\(\)[\s\S]{0,40}\.name/);
    expect(TEAMLEITER, "un role deguise en personne (n°159)")
      .not.toMatch(/zielStatus\(\{[^}]*wer:\s*"/);
  });
});

describe("Q3 bis · les trois gestes du master ne signent plus un ROLE", () => {
  it("demo globale ON/OFF et Werksreset ne passent plus « Administrator » en dur", () => {
    for (const geste of ["globalDemoAktivieren", "globalDemoDeaktivieren", "werksReset"]) {
      const re = new RegExp(`await ${geste}\\("Administrator"`);
      expect(DIAGNOSE, `${geste} signe encore un role, pas quelqu'un (n°159)`).not.toMatch(re);
    }
  });

  it("les trois passent par `adminName()` — une seule fabrique du nom pour l'ecran", () => {
    expect(DIAGNOSE).toMatch(/const adminName = \(\)/);
    // deux appels directs (werksReset) + la variable partagee des deux
    // interrupteurs de demo : au moins quatre usages au total avec les deux
    // boutons deja repares le matin meme.
    expect((DIAGNOSE.match(/adminName\(\)/g) || []).length,
      "un bouton d'administration ne fabrique pas son nom comme les autres").toBeGreaterThanOrEqual(5);
    expect(DIAGNOSE, "le Werksreset ne demande pas le nom reel")
      .toMatch(/werksReset\(adminName\(\)/);
  });

  it("« master » reste le ROLE : c'est le droit que `nurMaster` controle, pas un nom", () => {
    for (const geste of ["globalDemoAktivieren", "globalDemoDeaktivieren", "werksReset"]) {
      // `adminName()` porte ses propres parentheses : le motif tolere UN
      // niveau d'imbrication, sinon il n'epingle que les appels les plus nus.
      // 04.09 (ronde ABC, liste B) : werksReset porte un MOTIF apres le role — « master » reste le role,
      // le motif suit ; le motif tolere donc un argument de plus derriere "master".
      const re = new RegExp(`${geste}\\((?:[^()]|\\([^()]*\\))*,\\s*"master"(?:,\\s*[^()]+)?\\)`);
      expect(DIAGNOSE, `${geste} a perdu son role master`).toMatch(re);
    }
  });
});
