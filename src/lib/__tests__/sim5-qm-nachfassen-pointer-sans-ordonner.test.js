// ============================================================
//  SIM5 · LE GESTE QUI POINTE SANS ORDONNER — volet (b) du droit QM
//
//  LE SOLL : `CONSIGNES-SIM5.md:278` (origin/sim5/kampagne, 22.10 21 h 05
//  heure réelle), les mots de Wilfrid — « ... et pointer cela pour que ca
//  soit rapidemnt fait » — et la limite de Wortlaut 287 : « il propose, il
//  n'ordonne pas ».
//
//  CE BANC MESURE LA RÈGLE, PAS UN ÉCRAN. La maison l'exige : « le dépôt n'a
//  ni jsdom ni testing-library, aucun banc ne peut monter ce composant, et
//  une copie qui dérive rend un PASS qui commente le désastre »
//  (KraftstoffWaechter.jsx:30-33).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur, verlaufListe } from "../verlauf.js";
import { setDemo } from "../storage.js";
import { nachfassenRepository, NACHFASSEN_KEY } from "../../modules/audit/nachfassenRepository.js";
import { antwortLage, ANTWORT_STUFEN } from "../antwortzeit.js";
import { ttSatzFor } from "../../i18n.js";
import { SCHREIB_BEREICHE, DROLE_LABEL, darfSchreiben, setSchreibRechteAktuell } from "../roles.js";
import { torWache } from "../torwache.js";
import { QM_BEREICH } from "../../modules/audit/rechte.js";
import {
  NACHFASS_DOMAENE, nachfassEmpfaenger, nachfassId, nachfassMeldung, ohneQm,
} from "../../modules/audit/nachfassen.js";

beforeEach(() => { setDemo(true); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("SIM5 · le Nachfassen du QM (§0 bis l.280 · Wortlaut 287)", () => {

  it("① le domaine est NOMMÉ une fois, et il existe dans la matrice", () => {
    expect(QM_BEREICH.nachfassen, "le nom du domaine").toBe("nachfassen");
    expect(SCHREIB_BEREICHE[QM_BEREICH.nachfassen], "et la matrice le connait").toBeTruthy();
    expect(SCHREIB_BEREICHE[QM_BEREICH.nachfassen].label, "il se dit en clair")
      .toMatch(/Nachfassen/);
  });

  it("② le QM PEUT pointer — c'est le seul geste d'écriture que l'ordre lui donne", () => {
    expect(darfSchreiben("nachfassen", "qm", null), "la matrice l'ouvre au QM").toBe(true);
    setVerlaufAkteur({ name: "QM SIM5", rolle: "Qualitätsmanagement", drole: "qm" });
    expect(torWache("nachfassen")("nachfassen"), "et la garde le laisse passer").toBeNull();
  });

  it("③ pointer n'est pas DÉCIDER : les files elles-mêmes restent fermées au QM", () => {
    setVerlaufAkteur({ name: "QM SIM5", rolle: "Qualitätsmanagement", drole: "qm" });
    for (const b of ["kraftstoff", "tankbeleg_zuordnung", "antraege", "abwesenheit"]) {
      expect(darfSchreiben(b, "qm", null), `« ${b} » reste ferme`).toBe(false);
      expect(torWache(b)("irgendeineSchreibung"), `et le refus porte son motif`).toBe(
        `Keine Berechtigung: Rolle „${DROLE_LABEL.qm}“`
        + ` darf im Bereich „${SCHREIB_BEREICHE[b].label}“ nicht schreiben`);
    }
  });

  it("④ un profil sans ce droit est refusé AVEC MOTIF — le geste n'est pas ouvert à tous", () => {
    setVerlaufAkteur({ name: "Material SIM5", rolle: "Material", drole: "material" });
    expect(darfSchreiben("nachfassen", "material", null), "le Material ne pointe pas").toBe(false);
    expect(torWache("nachfassen")("nachfassen"), "et il l'apprend avec le motif").toBe(
      `Keine Berechtigung: Rolle „${DROLE_LABEL.material}“`
      + ` darf im Bereich „${SCHREIB_BEREICHE.nachfassen.label}“ nicht schreiben`);
  });

  it("⑤ LES DESTINATAIRES SONT DEMANDÉS À LA MATRICE — jamais une seconde liste", () => {
    // Une Tankanfrage : le domaine « kraftstoff » EST l'autorite, le module
    // ne portant aucune liste en dur.
    expect(NACHFASS_DOMAENE.tankanfrage).toBe("kraftstoff");
    expect(nachfassEmpfaenger("tankanfrage"), "les porteurs du domaine, tels quels")
      .toEqual([...SCHREIB_BEREICHE.kraftstoff.standard]);
    // Un Antrag : le domaine « antraege ».
    expect(NACHFASS_DOMAENE.antrag).toBe("antraege");
    expect(nachfassEmpfaenger("antrag"), "les porteurs du domaine, tels quels")
      .toEqual([...SCHREIB_BEREICHE.antraege.standard]);
    // ET LE QM NE SE RELANCE PAS LUI-MEME — eprouve sur une liste qui porte
    // VRAIMENT le QM. Verifier son absence dans les deux listes ci-dessus
    // passerait a vide : aucune des deux ne le contient (mesure : une sonde
    // retirant le filtre laissait le banc tout vert).
    expect(SCHREIB_BEREICHE.dokumentation.standard, "une liste de la maison qui porte le QM")
      .toContain("qm");
    expect(ohneQm(SCHREIB_BEREICHE.dokumentation.standard), "le QM en est retire")
      .not.toContain("qm");
    expect(ohneQm(SCHREIB_BEREICHE.dokumentation.standard).length, "et personne d autre")
      .toBe(SCHREIB_BEREICHE.dokumentation.standard.length - 1);
  });

  it("⑥ L'IDENTITÉ DE LA CLOCHE NOMME LA DEMANDE, PAS SON ÂGE (n°453)", () => {
    const a = nachfassId("antrag", "A-77");
    expect(a, "elle nomme la file et la demande").toBe("qm-nachfass:antrag:A-77");
    // Deux relances sur la meme demande portent le MEME identifiant : la
    // seconde REMPLACE la premiere au lieu d'empiler une cloche par matin.
    expect(nachfassId("antrag", "A-77"), "stable").toBe(a);
    expect(a, "aucun compte vivant dans l identifiant").not.toMatch(/\d+ ?(Tage|Stunden|h)\b/);
    expect(nachfassId("tankanfrage", "T-12"), "et les deux files ne se melangent pas")
      .toBe("qm-nachfass:tankanfrage:T-12");
  });

  it("⑦ la cloche porte le motif, l'auteur et l'heure — et NE change aucun état", () => {
    const m = nachfassMeldung({
      art: "antrag", refId: "A-77", autor: "QM SIM5",
      ts: "2026-10-22T09:00:00+02:00", werkstunden: 96,
    });
    expect(m.id, "l identifiant deterministe").toBe("qm-nachfass:antrag:A-77");
    expect(m.rollen, "adressee aux porteurs du domaine").toEqual([...SCHREIB_BEREICHE.antraege.standard]);
    expect(m.autor, "l auteur se nomme").toBe("QM SIM5");
    expect(m.ts, "et l heure").toBe("2026-10-22T09:00:00+02:00");
    expect(JSON.stringify(m), "RIEN dans la cloche ne change un statut")
      .not.toMatch(/"status"\s*:/);
    expect(m.text + " " + m.titel, "le mot dit qu on rappelle, pas qu on tranche")
      .not.toMatch(/genehmig|ablehn|entscheid/i);
  });

  it("⑨ LE GESTE ÉCRIT : la relance est posée, et le Verlauf porte l'auteur et l'heure", async () => {
    setVerlaufAkteur({ name: "QM SIM5", rolle: "Qualitätsmanagement", drole: "qm" });
    const r = await nachfassenRepository.nachfassen({
      art: "antrag", refId: "A-77", werkstunden: 96, jetzt: "2026-10-22T09:00:00+02:00" });
    expect(r.nachgefasstAm, "le geste rend le nouveau dernier regard").toBe("2026-10-22T09:00:00+02:00");
    expect(r.meldung.id, "et la cloche a poser").toBe("qm-nachfass:antrag:A-77");
    const liste = await nachfassenRepository.liste();
    expect(liste.length, "la relance est enregistree").toBe(1);
    expect(liste[0].autor, "l auteur est celui de la SESSION, pas un parametre").toBe("QM SIM5");
    // LE VERLAUF, ASSERTÉ SUR SA PROPRE LIGNE ET NON SUR LA LONGUEUR DE LA
    // LISTE. Mesuré : une clause qui se contentait de `log.length > 0`
    // passait sous une sonde qui DÉSACTIVAIT l'écriture — parce que le
    // magasin du Verlauf n'est pas vidé entre les clauses, et qu'une autre
    // clause du même fichier y écrit aussi. Isolée, elle tombait bien. Une
    // assertion dont le verdict dépend de ce qui a tourné avant ne prouve
    // rien : on nomme donc l'instant, qui n'appartient qu'à cette clause.
    const log = await verlaufListe(QM_BEREICH.nachfassen);
    const mienne = log.filter((e) => e && e.aktion === "qm_nachgefasst"
      && e.nachher && e.nachher.ts === "2026-10-22T09:00:00+02:00");
    expect(mienne.length, "le Verlauf porte MA ligne, nommee par son instant").toBe(1);
    expect(mienne[0].akteur, "et elle porte l auteur de la session").toBe("QM SIM5");
    expect(mienne[0].nachher.refId, "et la demande pointee").toBe("A-77");
  });

  it("⑩ LE DERNIER REGARD éteint le marquage — la cloche ne resonne pas à l'identique", async () => {
    setVerlaufAkteur({ name: "QM SIM5", rolle: "Qualitätsmanagement", drole: "qm" });
    const demande = { art: "antrag", status: "beantragt", ts: "2026-10-12T09:00:00+02:00" };
    const jetzt = "2026-10-22T09:00:00+02:00";
    expect(antwortLage(demande, { jetzt }).ueberfaellig, "dix jours : marquee").toBe(true);

    await nachfassenRepository.nachfassen({ art: "antrag", refId: "A-77", jetzt: "2026-10-21T09:00:00+02:00" });
    const regard = await nachfassenRepository.letzterRegard("antrag", "A-77");
    expect(regard, "le magasin rend le dernier regard").toBe("2026-10-21T09:00:00+02:00");
    expect(antwortLage({ ...demande, nachgefasstAm: regard }, { jetzt }).ueberfaellig,
      "pointee hier : elle n est plus marquee aujourd hui").toBe(false);
    // Et la file entiere se lit d un coup, pas ligne a ligne.
    expect((await nachfassenRepository.regardJe("antrag"))["A-77"]).toBe(regard);
  });

  it("⑪ LE GESTE N'EST PAS OUVERT À TOUS : un profil sans le droit est refusé AVEC MOTIF", async () => {
    setVerlaufAkteur({ name: "Material SIM5", rolle: "Material", drole: "material" });
    await expect(nachfassenRepository.nachfassen({ art: "antrag", refId: "A-77" }))
      .rejects.toThrow(/Keine Berechtigung/);
    expect((await nachfassenRepository.liste()).length, "et un refus n ecrit RIEN").toBe(0);
  });

  it("⑫ LE MAGASIN DE LA RELANCE EST LE SIEN — il ne touche à aucune demande", async () => {
    // Le fichier n importe AUCUN repository de demande : il n en a pas les
    // moyens, donc il n en a pas la tentation. Mesure sur la source.
    const src = await import("node:fs").then((fs) =>
      fs.readFileSync(new URL("../../modules/audit/nachfassenRepository.js", import.meta.url), "utf8"));
    expect(src, "aucun magasin de demande importe").not.toMatch(/antraege\/repository|kraftstoff\/repository/);
    expect(NACHFASSEN_KEY, "et la relance a sa propre cle").toBe("state:nachfassen");
    // LE LITTERAL DE LA GARDE NE PEUT PAS DIVERGER DU NOM. Le lecteur du Gate
    // Sweep exige une chaine entre guillemets au point de garde
    // (gate-sweep.mjs:654) : une constante y rendrait la porte INVISIBLE au
    // balayage — mesure : « WRONG ACTOR » rouge alors que la garde etait la.
    // Les deux ecritures doivent donc coexister, et dire la meme chose.
    expect(src, "la garde porte le domaine en litteral, pour etre vue du balayage")
      .toContain(`torWache("${QM_BEREICH.nachfassen}")`);
  });

  it("⑬ CINQ LANGUES — chaque mot de la relance se dit en fr, en, tr, pl et ro", () => {
    // La maison traduit PAR PHRASE, l'allemand etant la source et le repli
    // (i18n.js:3630 `ttSatz`). Une phrase absente du dictionnaire ressort
    // donc en allemand SANS bruit : c'est exactement ce qu'il faut mesurer.
    // On mesure QU ELLE EST TRADUITE, jamais son libelle — epingler les mots
    // ferait rougir ce banc a la premiere relecture d'un traducteur.
    const saetze = [
      "Nachfassen: Anfrage wartet auf Antwort",
      "Das Qualit\u00e4tsmanagement erinnert an diese offene Anfrage.",
      ...ANTWORT_STUFEN.map((s) => s.titel),
    ];
    for (const s of saetze)
      for (const lang of ["fr", "en", "tr", "pl", "ro"])
        expect(ttSatzFor(lang, s), `« ${s} » se dit en ${lang}`).not.toBe(s);
    // Et le mot allemand reste le mot allemand : la source n'est pas traduite.
    for (const s of saetze) expect(ttSatzFor("de", s), "l allemand est la source").toBe(s);
  });

  it("⑧ une relance sans demande ne part pas — on ne pointe pas le vide", () => {
    expect(nachfassMeldung({ art: "antrag", refId: "", autor: "QM" }), "sans refId").toBeNull();
    expect(nachfassMeldung({ art: "", refId: "A-77", autor: "QM" }), "sans file").toBeNull();
    expect(nachfassMeldung(null), "sans rien").toBeNull();
    expect(nachfassEmpfaenger("une_file_inconnue"), "une file inconnue n a pas de destinataire")
      .toEqual([]);
    // ET SANS DESTINATAIRE, AUCUNE CLOCHE : une relance que personne ne
    // recoit n est pas une relance. (Mesure : une sonde qui rendait un objet
    // au lieu de null laissait le banc tout vert — la clause manquait.)
    expect(nachfassMeldung({ art: "une_file_inconnue", refId: "X-1", autor: "QM" }),
      "file inconnue : la cloche ne part pas").toBeNull();
  });
});
