// ============================================================
//  03.09.2026 · R06 — LA BATTERIE JOUEE EN MACHINE.
//  A2 (un chiffre suivi de bout en bout) · A11 (l argent) · A13 (la trace).
//
//  CE QUI EST JOUE ICI, par les PORTES REELLES et sur le magasin en memoire
//  (MEM/DEMO de lib/storage.js) — jamais une reconstitution :
//
//   A2 · UN DROIT SUIVI DE BOUT EN BOUT. Le dossier R06 demande « la case
//        cochee au panneau des roles, le menu qui apparait, l acte qui passe,
//        la trace qui le signe ». Le droit suivi est `abschluss` — fermer le
//        mois, l acte qui FIGE LA PHOTO DE LA PAIE (A11). Les quatre etages
//        se jouent l un apres l autre, dans l ordre ou l app les traverse :
//        ① le validateur du panneau (`schreibRechteFehler`) ;
//        ② la surcharge ECRITE dans `app:stammdaten` et RELUE du magasin ;
//        ③ la liste effective (`schreibRollen`) et le menu (`ansichtenVon`) ;
//        ④ l acte au depot (`abschlussRepository.schliessen`) ;
//        ⑤ la trace au journal universel (`state:eventlog`).
//
//   A11 · L ARGENT. « Aucun euro ne se cree ici, mais tous s y protegent. »
//        La porte du mois est jouee sous LES QUATORZE PROFILS : celui que la
//        matrice nomme ferme, les onze autres se font refuser AU DEPOT — pas
//        seulement a l ecran. C est le sens de l etalon n155 : ce que l ecran
//        cache mais que la porte accepte est un defaut de securite.
//
//   A13 · LA TRACE. Etalon n159 : la personne d abord, le role ensuite. Et
//        Wortlaut 162 : la vue empruntee ne signe JAMAIS pour le salarie.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../storage.js";
import { EVENTLOG_KEY, logEreignis, akteurPerson, setVerlaufAkteur } from "../verlauf.js";
import {
  DISPO_ALLOW, DROLE_LABEL, SCHREIB_BEREICHE, KEIN_PROFIL,
  schreibRechteFehler, schreibRollen, darfSchreiben, unentziehbar,
  ansichtenVon, bilanzAbschnitte,
  maAnsichtSchreibrecht, maAnsichtLesequittung,
} from "../roles.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";

const PROFILE = Object.keys(DISPO_ALLOW);           // les 14 profils reels
const STAMM_KEY = "app:stammdaten";
const MONAT = "2026-07";                            // un mois PASSE : zukunftFehler ne s en mele pas

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);                                    // magasin en memoire, aucun reseau
  setVerlaufAkteur(null);
});

/** Le panneau des roles tel que l app l ecrit : la surcharge d un domaine
 *  atterrit dans `app:stammdaten.schreibrechte`, et c est de LA qu elle est
 *  relue par les ecrans et par les depots. */
async function panneauSpeichern(bereich, liste) {
  const fehler = schreibRechteFehler(bereich, liste);
  if (fehler) return { gespeichert: false, fehler };
  const sd = (await sGet(STAMM_KEY, {})) || {};
  await sSet(STAMM_KEY, { ...sd, schreibrechte: { ...(sd.schreibrechte || {}), [bereich]: liste } });
  return { gespeichert: true, fehler: null };
}
const schreibRechteLesen = async () => ((await sGet(STAMM_KEY, {})) || {}).schreibrechte || null;

// ------------------------------------------------------------
//  A2 · LE DROIT `abschluss`, DE LA CASE COCHEE JUSQU A LA TRACE
// ------------------------------------------------------------
describe("A2 · un droit suivi de bout en bout : fermer le mois de paie", () => {
  it("① le panneau : retirer la Lohnbuchhaltung du domaine est ACCEPTE, retirer l Administrator est REFUSE", () => {
    // Q9 (03.09) : les profils qui CHANGENT les droits gardent le leur la ou
    // le standard les porte deja. Pour `abschluss` : master + chefin.
    expect(unentziehbar("abschluss")).toEqual(["master", "chefin"]);
    expect(schreibRechteFehler("abschluss", ["master", "chefin"])).toBeNull();
    const weg = schreibRechteFehler("abschluss", ["lohn"]);
    expect(weg).toContain(DROLE_LABEL.master);
    expect(weg).toContain(DROLE_LABEL.chefin);
  });

  it("② la surcharge ECRITE au magasin ressort intacte de la relecture", async () => {
    const r = await panneauSpeichern("abschluss", ["master", "chefin"]);
    expect(r).toEqual({ gespeichert: true, fehler: null });
    expect(await schreibRechteLesen()).toEqual({ abschluss: ["master", "chefin"] });
  });

  it("③ la liste effective suit la case cochee — et le menu du mois ne bouge pas (le droit de VOIR n est pas le droit d ECRIRE)", async () => {
    expect(schreibRollen("abschluss", null)).toEqual(SCHREIB_BEREICHE.abschluss.standard);
    await panneauSpeichern("abschluss", ["master", "chefin"]);
    const ov = await schreibRechteLesen();
    expect(schreibRollen("abschluss", ov)).toEqual(["master", "chefin"]);
    expect(darfSchreiben("abschluss", "lohn", ov)).toBe(false);
    // la Lohnbuchhaltung garde sa vue `monat` : on lui retire la main, pas les yeux
    expect(ansichtenVon("lohn")).toContain("monat");
  });

  it("④ l acte : le depot REFUSE le profil qu on vient de decocher, et NOMME la liste effective", async () => {
    await panneauSpeichern("abschluss", ["master", "chefin"]);
    const ov = await schreibRechteLesen();
    await expect(abschlussRepository.schliessen({
      monat: MONAT, akteur: "Wilfrid Nya", rolle: "lohn", schreibRechte: ov,
    })).rejects.toThrow(/Geschäftsführung/);
    // le refus ne recite pas trois profils fixes : il ne nomme plus la Lohnbuchhaltung
    await expect(abschlussRepository.schliessen({
      monat: MONAT, akteur: "Wilfrid Nya", rolle: "lohn", schreibRechte: ov,
    })).rejects.toThrow(/^(?!.*Lohnbuchhaltung)/s);
    expect(await abschlussRepository.fuerMonat(MONAT)).toBeNull();
  });

  it("⑤ l acte passe sous le profil qui reste, et la trace le SIGNE au journal universel", async () => {
    await panneauSpeichern("abschluss", ["master", "chefin"]);
    const ov = await schreibRechteLesen();
    const neu = await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Wilfrid Nya", rolle: "chefin", schreibRechte: ov,
      schnappschuss: { summe: 709.29 },
    });
    expect(neu.status).toBe("geschlossen");
    const log = await sGet(EVENTLOG_KEY, []);
    const eintrag = log.find((e) => e.aktion === "lohn_monat_geschlossen" && e.ref === MONAT);
    expect(eintrag, "n158 : l acte qui fige la paie laisse sa ligne").toBeTruthy();
    expect(eintrag.akteur).toBe("Wilfrid Nya");       // A13 : la personne d abord
    expect(eintrag.vorher).toBe("offen");
    expect(eintrag.nachher).toBe("geschlossen");
  });

  it("⑥ l autre sens : le droit AJOUTE prend effet au meme instant, aux deux etages", async () => {
    expect(darfSchreiben("abschluss", "verwaltung")).toBe(false);
    await panneauSpeichern("abschluss", ["master", "chefin", "lohn", "verwaltung"]);
    const ov = await schreibRechteLesen();
    expect(darfSchreiben("abschluss", "verwaltung", ov)).toBe(true);
    const neu = await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Anna Weber", rolle: "verwaltung", schreibRechte: ov,
    });
    expect(neu.status).toBe("geschlossen");
  });
});

// ------------------------------------------------------------
//  A11 · L ARGENT — LES PORTES N OBEISSENT QU AUX PROFILS AUTORISES
// ------------------------------------------------------------
describe("A11 · l argent : la matrice prouve que les portes d argent n obeissent qu aux profils autorises", () => {
  it("la porte du mois de paie, jouee sous LES QUATORZE PROFILS, au DEPOT", async () => {
    const erlaubt = SCHREIB_BEREICHE.abschluss.standard;
    const durchgekommen = [];
    for (const p of PROFILE) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      try {
        await abschlussRepository.schliessen({ monat: MONAT, akteur: "Test", rolle: p });
        durchgekommen.push(p);
      } catch { /* refuse : c est ce qu on mesure */ }
    }
    expect(durchgekommen.sort()).toEqual([...erlaubt].sort());
    expect(durchgekommen).not.toContain("einsatzleiter");
    // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid, deuxieme de la journee : « il
    // doit avoir acces a tout dans le lohn et ecrire ») : le Teamleiter PASSE
    // desormais cette porte. `SCHREIB_BEREICHE.abschluss.standard` le nomme
    // (roles.js l.1142), et la ligne du dessus le prouve de bout en bout —
    // c'est la matrice qui decide, pas une liste a cote. Clause remplacee 1:1 :
    // le refus mesure reste celui de l'Einsatzleitung, qui planifie et ne
    // ferme pas le mois de paie.
    expect(durchgekommen).toContain("teamleiter");
  });

  it("un appelant SANS profil ne ferme pas le mois (Q26/Q29 : la garde est obligatoire)", async () => {
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript" }))
      .rejects.toThrow(/Rolle fehlt/);
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript", rolle: KEIN_PROFIL }))
      .rejects.toThrow();
    // ni un heritage d Object : `toString` n est pas un profil
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript", rolle: "toString" }))
      .rejects.toThrow();
  });

  it("rouvrir un mois fige est le geste JUMEAU : meme matrice, meme refus", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Wilfrid Nya", rolle: "chefin" });
    await expect(abschlussRepository.oeffnen({
      monat: MONAT, grund: "Abzug korrigieren", akteur: "X", rolle: "einsatzleiter",
    })).rejects.toThrow();
    const wieder = await abschlussRepository.oeffnen({
      monat: MONAT, grund: "Abzug korrigieren", akteur: "Wilfrid Nya", rolle: "chefin",
    });
    expect(wieder.status).toBe("offen");
  });

  it("les cinq domaines qui touchent des euros n ouvrent a personne d autre que leur standard", () => {
    for (const b of ["abschluss", "buero", "kosten", "nachtrag", "nachtrag_entscheiden", "kraftstoff"]) {
      const erlaubt = SCHREIB_BEREICHE[b].standard;
      for (const p of PROFILE) {
        expect(darfSchreiben(b, p), `${b} / ${p}`).toBe(erlaubt.includes(p));
      }
      for (const nichts of [KEIN_PROFIL, "toString", "constructor", "valueOf", "hasOwnProperty", "controlling", " unterkunft", "", null, undefined]) {
        expect(darfSchreiben(b, nichts), `${b} / ${String(nichts)}`).toBe(false);
      }
    }
  });

  it("l ecran des euros (loehne) et le bloc 04 de la Bilanz restent aux profils nommes", () => {
    const sehenLoehne = PROFILE.filter((p) => ansichtenVon(p).includes("loehne"));
    // 01.10.2026, ORDRE DE WILFRID : le Qualitaetsmanagement LIT la paie
    // pour pouvoir signaler ce qui manque (exemple 9 du concept : relever
    // 144 € calcules au lieu de 152 € quand un taux a change de date d effet).
    // Il LIT : aucun domaine d ecriture de la paie ne le nomme, et le bloc 04
    // de la Bilanz, le seul en euros de cet ecran, lui reste ferme.
    //
    // 24.10.2026, RE-VISEE T11 : un CINQUIEME nom entre, et pas de la meme
    // facon. L'ordre de Wilfrid (« il doit avoir acces a tout dans le lohn et
    // ecrire ») donne au Teamleiter les quatre vues de la paie, `loehne`
    // comprise — donc les taux horaires, puisque `darfLohnsaetze` est DERIVE
    // de cette vue (lohnsaetze.js l.153) et qu'il n'y a pas deux autorites.
    // Lui, contrairement au QM, ecrit aussi : les cinq domaines de la paie le
    // nomment. Clause remplacee 1:1 ; le bloc 04 de la Bilanz, lui, ne bouge
    // pour personne — il n'etait pas commande.
    expect(sehenLoehne.sort()).toEqual(["chefin", "lohn", "master", "qm", "teamleiter"]);
    const bloc04 = PROFILE.filter((p) => bilanzAbschnitte(p).includes("04"));
    expect(bloc04).not.toContain("einsatzleiter");   // le profil qui planifie ne lit pas les euros du 04
    expect(bloc04.sort()).toEqual(["chefin", "fuhrpark", "kraftstoff", "master", "statistiker"]);
    // un nom que la matrice ignore ne lit RIEN, jamais les neuf blocs du Master
    for (const nichts of [KEIN_PROFIL, "toString", "controlling"]) {
      expect(bilanzAbschnitte(nichts)).toEqual([]);
    }
  });
});

// ------------------------------------------------------------
//  A13 · LA TRACE — LA PERSONNE D ABORD, LE ROLE ENSUITE
// ------------------------------------------------------------
describe("A13 · la trace des roles", () => {
  it("n159 : un ROLE passe comme acteur ne devient jamais une personne", async () => {
    for (const r of [...PROFILE, ...Object.values(DROLE_LABEL)]) {
      expect(akteurPerson(r), r).toBeNull();
    }
    await logEreignis({ domaene: "stammdaten", aktion: "schreibrechte_geaendert", akteur: "chefin", ref: "abschluss" });
    const log = await sGet(EVENTLOG_KEY, []);
    const e = log[log.length - 1];
    expect(e.akteur).toBe("System");        // pas « Geschäftsführung » deguise en personne
    expect(e.rolle).toBe("chefin");         // le role rejoint SA colonne
  });

  it("la personne ET son role tiennent dans la meme ligne, chacun a sa place", async () => {
    await logEreignis({
      domaene: "stammdaten", aktion: "schreibrechte_geaendert", akteur: "Wilfrid Nya",
      rolle: "chefin", ref: "abschluss",
      vorher: "master, chefin, lohn", nachher: "master, chefin",
    });
    const log = await sGet(EVENTLOG_KEY, []);
    const e = log[log.length - 1];
    expect(e.akteur).toBe("Wilfrid Nya");
    expect(e.rolle).toBe("chefin");
    expect(e.vorher).toBe("master, chefin, lohn");
    expect(e.nachher).toBe("master, chefin");
    expect(e.ref).toBe("abschluss");
  });

  it("Wortlaut 162 : la vue empruntee ne signe RIEN au nom du salarie — ni acte, ni quittance de lecture", () => {
    expect(maAnsichtSchreibrecht(true)).toEqual({ darfSchreiben: false, grund: "fremde_ansicht" });
    expect(maAnsichtLesequittung(true)).toEqual({ quittiert: false, grund: "fremde_augen" });
    // et l inverse tient toujours : chez lui, il agit pour lui-meme
    expect(maAnsichtSchreibrecht(false).darfSchreiben).toBe(true);
    expect(maAnsichtLesequittung(false).quittiert).toBe(true);
  });

  it("la porte d ECRITURE des droits trace (n158) — la ligne existe au seul endroit qui ecrit la surcharge", async () => {
    const { readFileSync } = await import("node:fs");
    const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain('aktion:"schreibrechte_geaendert"');
    expect(APP).toContain("schreibRechteFehler(bereich,liste)");
  });
});
