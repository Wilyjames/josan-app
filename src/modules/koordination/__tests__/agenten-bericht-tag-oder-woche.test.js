// ============================================================
//  04.09.2026 (17 h 45) · DÉCISION DE LE PROPRIÉTAIRE — « ÇA DOIT ÊTRE UN RAPPORT
//  SOIT JOURNALIER SOIT DE LA SEMAINE. Ce sont juste les trois qui reçoivent
//  les Berichte (GF, Teamleiter, Admin) ; les rapports ne peuvent s'envoyer
//  qu'à ces trois profils, uniquement. »
//
//  LA DÉCISION A DEUX MOITIÉS, ET CE BANC LES TIENT TOUTES LES DEUX.
//
//  ① CE QUI MANQUAIT — la PÉRIODE et la DATE. Le formulaire (TodoEcke ›
//    BerichtBox) envoyait `periode: "woche"` EN DUR et aucune date ; le dépôt
//    datait alors le rapport du JOUR DE LA FRAPPE. Donc : un rapport de la
//    journée n'existait pas, et celui de la semaine ne disait pas de quelle
//    semaine il parlait — le lundi matin, la Lage de la semaine écoulée se
//    rangeait sous la semaine qui commence.
//
//  ② CE QUI NE DOIT PAS ARRIVER — un destinataire. « uniquement » ces trois
//    profils : `BERICHT_LESER` est déjà cette liste, et la porte ne doit pas
//    s'ouvrir sur un champ de destinataire. Un banc qui ne mesure que ce qui
//    a été construit laisse la porte suivante s'entrouvrir sans témoin ; le
//    ⑥ ci-dessous la relit dans la SOURCE, à la porte comme au formulaire.
//
//  Ce banc joue le repository sur le magasin en mémoire (MEM/DEMO, comme ses
//  voisins), relit par les vrais lecteurs (`berichteVon`, `letzteBerichte`,
//  `notificationsRepository.list`, `verlaufListe`) et RE ND les écrans par
//  react-dom/server : « le choix de la période existe » et « le chip de
//  période se voit » sont des faits d'écran, ils se mesurent à l'écran.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import {
  KOORD_ROLLEN, BERICHT_LESER, BERICHT_PERIODEN,
  berichtFehler, berichtPeriode, montagVon, istTagIso,
  berichteVon, letzteBerichte, berichtGemeldetNotifs,
} from "../logic.js";
import { BerichtFormular } from "../../todo/components/TodoEcke.jsx";
import { BerichteTab } from "../components/GfCockpit.jsx";
import { BerichteBlock } from "../components/TeamleiterBereich.jsx";

// Le 04.09.2026 est un VENDREDI ; le lundi de sa semaine est le 31.08.2026,
// et cette semaine-là est la KW 36 (31.08 – 06.09).
const TAG = "2026-09-04";
const MONTAG = "2026-08-31";
const MITTWOCH = "2026-09-02";
const KW36 = "KW 36 · 31.08–06.09.2026";

const lies = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const TODOECKE = lies("src/modules/todo/components/TodoEcke.jsx");
const REPO = lies("src/modules/koordination/repository.js");

const glocke = (drole) => notificationsRepository.list({ art: "dispo", drole });
const berichtBoxQuelle = () => TODOECKE.slice(
  TODOECKE.indexOf("function BerichtBox("), TODOECKE.indexOf("const tagLbl ="));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

// ============================================================
//  ① LA PORTE — DEUX PÉRIODES, UNE DATE QUI EXISTE
// ============================================================
describe("① berichtSpeichern — Tag ou Woche, et rien d'autre", () => {
  it("deux périodes, pas quatre : le Bericht n'emprunte pas les PERIODEN du carburant", () => {
    expect(BERICHT_PERIODEN).toEqual(["tag", "woche"]);
  });

  it("un TAGESBERICHT s'enregistre avec SON jour — pas le jour de la frappe", async () => {
    const b = await koordinationRepository.berichtSpeichern({
      abteilung: "fuhrpark", titel: "Lage des Tages", text: "Zwei Fahrzeuge in der Werkstatt.",
      periode: "tag", datum: TAG });
    expect(b.periode).toBe("tag");
    expect(b.datum).toBe(TAG);
    const p = berichtPeriode(b);
    expect(p.label).toBe("Tagesbericht");
    expect(p.farbe).toBe("blau");
    expect(p.zeitraum).toBe("04.09.2026");
  });

  it("un WOCHENBERICHT s'enregistre sur le LUNDI de sa semaine, et se lit « KW 36 »", async () => {
    const b = await koordinationRepository.berichtSpeichern({
      abteilung: "lohn", titel: "Lage der Woche", periode: "woche", datum: MONTAG });
    expect(b.periode).toBe("woche");
    expect(b.datum).toBe(MONTAG);
    const p = berichtPeriode(b);
    expect(p.label).toBe("Wochenbericht");
    expect(p.farbe).toBe("grau");
    expect(p.zeitraum).toBe(KW36);
  });

  it("`montagVon` ramène n'importe quel jour de la semaine sur SON lundi — et rend « » d'un jour illisible", () => {
    for (const j of [MONTAG, MITTWOCH, TAG, "2026-09-06"]) expect(montagVon(j)).toBe(MONTAG);
    // Le lundi est idempotent : le repasser ne le déplace pas.
    expect(montagVon(montagVon(MITTWOCH))).toBe(MONTAG);
    // Une semaine à cheval sur le Nouvel An reste dans son année (n°191).
    expect(montagVon("2027-01-01")).toBe("2026-12-28");
    for (const faux of ["", null, undefined, "morgen", "04.09.2026", "2026-02-31"]) {
      expect(montagVon(faux)).toBe("");
    }
  });

  it("une PÉRIODE INVENTÉE est refusée — et elle ne laisse aucune trace", async () => {
    for (const faux of ["monat", "jahr", "Woche", "WOCHE", "semaine", "", "tage"]) {
      expect(berichtFehler({ abteilung: "material", titel: "T", periode: faux }))
        .toBe("Periode wählen (Tag/Woche)");
      await expect(koordinationRepository.berichtSpeichern({
        abteilung: "material", titel: "T", periode: faux, datum: TAG }))
        .rejects.toThrow("Periode wählen (Tag/Woche)");
    }
    const { berichte } = await koordinationRepository.uebersicht();
    expect(berichte, "un dépôt refusé a quand même écrit").toEqual([]);
    expect(await verlaufListe("koordination"), "un dépôt refusé a laissé une ligne").toEqual([]);
  });

  it("une DATE ILLISIBLE est refusée — « 2026-02-31 » n'est pas un jour", async () => {
    for (const faux of ["2026-02-31", "2026-13-01", "04.09.2026", "morgen", "", "2026-9-4",
      "2026-09-04T08:00:00.000Z"]) {
      expect(istTagIso(faux), `« ${faux} » passe pour un jour`).toBe(false);
      expect(berichtFehler({ abteilung: "material", titel: "T", periode: "tag", datum: faux }))
        .toBe("Bitte Datum wählen.");
      await expect(koordinationRepository.berichtSpeichern({
        abteilung: "material", titel: "T", periode: "tag", datum: faux }))
        .rejects.toThrow("Bitte Datum wählen.");
    }
    expect(istTagIso(TAG)).toBe(true);
    const { berichte } = await koordinationRepository.uebersicht();
    expect(berichte).toEqual([]);
    expect(await verlaufListe("koordination")).toEqual([]);
  });

  it("le VERLAUF porte la période et la date du rapport déposé", async () => {
    const b = await koordinationRepository.berichtSpeichern({
      abteilung: "kraftstoff", titel: "Tag der Belege", periode: "tag", datum: TAG });
    const e = (await verlaufListe("koordination"))
      .find((x) => x.aktion === "bericht_erstellt" && x.ref === b.id);
    expect(e, "le dépôt n'atteint pas le Verlauf").toBeTruthy();
    expect(e.details.periode).toBe("tag");
    expect(e.details.datum).toBe(TAG);
    expect(e.details.abteilung).toBe("kraftstoff");
  });
});

// ============================================================
//  ② LES RAPPORTS D'AVANT — ni periode, ni datum, et pourtant lisibles
// ============================================================
describe("② Un rapport ANCIEN se lit encore — rien n'est cassé", () => {
  const alt = { id: "alt-1", abteilung: "lohn", titel: "Lage",
    text: "Vor der Entscheidung geschrieben.", createdAt: "2026-08-31T09:00:00.000Z" };

  it("période absente = « woche » (ce que la porte écrivait en dur), date absente = createdAt", () => {
    const p = berichtPeriode(alt);
    expect(p.periode).toBe("woche");
    expect(p.datum).toBe(MONTAG);
    expect(p.zeitraum).toBe(KW36);
    expect(p.label).toBe("Wochenbericht");
  });

  it("il reste dans la liste, dans la tuile « dernier rapport », et sa cloche le nomme", () => {
    expect(berichteVon([alt], "lohn")).toHaveLength(1);
    expect(letzteBerichte([alt]).get("lohn").id).toBe("alt-1");
    const [n] = berichtGemeldetNotifs(alt);
    expect(n.text).toContain("Wochenbericht");
    expect(n.text).toContain(KW36);
  });

  it("la porte accepte encore un dépôt SANS période ni date — les défauts d'hier tiennent", async () => {
    expect(berichtFehler({ abteilung: "lnb", titel: "T" })).toBeNull();
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "lnb", titel: "T" });
    expect(b.periode).toBe("woche");
    expect(b.datum).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

// ============================================================
//  ③ CHAQUE PROFIL, LES DEUX PÉRIODES — AUX TROIS LECTEURS, ET À PERSONNE
//    D'AUTRE (« uniquement », le propriétaire)
// ============================================================
describe("③ « uniquement ces trois profils » — pour chaque Abteilung et chaque période", () => {
  it("la liste des lecteurs n'a pas bougé d'un nom", () => {
    expect(BERICHT_LESER).toEqual(["chefin", "master", "teamleiter"]);
  });

  it.each(KOORD_ROLLEN)("« %s » remonte un Tagesbericht ET un Wochenbericht", async (rolle) => {
    const tagB = await koordinationRepository.berichtSpeichern({
      abteilung: rolle, titel: `Tag — ${rolle}`, periode: "tag", datum: TAG });
    const wochenB = await koordinationRepository.berichtSpeichern({
      abteilung: rolle, titel: `Woche — ${rolle}`, periode: "woche", datum: MONTAG });

    // LES TROIS LECTEURS, chacun avec les DEUX cloches, et la période DANS
    // le texte : sans elle, deux rapports du même jour se ressemblent.
    for (const leser of BERICHT_LESER) {
      const boite = await glocke(leser);
      const nTag = boite.find((n) => n.id === `bericht:${tagB.id}:${leser}`);
      const nWoche = boite.find((n) => n.id === `bericht:${wochenB.id}:${leser}`);
      expect(nTag, `« ${leser} » n'apprend pas le Tagesbericht de « ${rolle} »`).toBeTruthy();
      expect(nWoche, `« ${leser} » n'apprend pas le Wochenbericht de « ${rolle} »`).toBeTruthy();
      expect(nTag.text).toContain("Tagesbericht");
      expect(nTag.text).toContain(rolle);
      expect(nTag.text).toContain("04.09.2026");
      expect(nWoche.text).toContain("Wochenbericht");
      expect(nWoche.text).toContain(KW36);
    }

    // ET PERSONNE D'AUTRE : aucune boîte `dispo:<autre rolle>` ne porte un
    // avis de rapport. C'est la moitié « uniquement » de la décision.
    for (const autre of KOORD_ROLLEN.filter((r) => !BERICHT_LESER.includes(r))) {
      const fremd = (await glocke(autre)).filter((n) => n.typ === "bericht_gemeldet");
      expect(fremd, `« ${autre} » reçoit un rapport qui ne lui est pas adressé`).toEqual([]);
    }
  });

  it("les cloches d'un rapport visent EXACTEMENT trois adresses — jamais une quatrième", () => {
    const notifs = berichtGemeldetNotifs({ id: "b1", abteilung: "fuhrpark", titel: "T",
      periode: "tag", datum: TAG });
    expect(notifs).toHaveLength(3);
    // 05.09.2026 (09 h 05) · ORDRE DE LE PROPRIÉTAIRE — la liste des lecteurs EST
    // désormais le domaine `berichte_lesen` de la matrice (réglable par la
    // GF), et non plus une copie gravée à côté de la porte. Cette table range
    // `master` en tête partout : c'est du rangement, pas un droit. Le banc se
    // RESSERRE — il exige toujours EXACTEMENT ces trois adresses et aucune
    // quatrième, mesurées comme un ENSEMBLE.
    expect([...notifs.map((n) => n.an)].sort())
      .toEqual(["dispo:chefin", "dispo:master", "dispo:teamleiter"]);
    for (const autre of KOORD_ROLLEN.filter((r) => !BERICHT_LESER.includes(r))) {
      expect(notifs.some((n) => n.an === "dispo:" + autre),
        `une cloche part chez « ${autre} »`).toBe(false);
    }
    // L'id reste l'ADRESSE du fait : un rapport corrigé remplace sa cloche.
    expect([...notifs.map((n) => n.id)].sort())
      .toEqual([...BERICHT_LESER].map((r) => `bericht:b1:${r}`).sort());
    // le propriétaire : « Tagesbericht Fuhrpark, 04.09.2026 ».
    expect(notifs[0].text).toBe("Tagesbericht fuhrpark, 04.09.2026 — T — bitte lesen.");
  });
});

// ============================================================
//  ④ LE FORMULAIRE, RENDU — le choix, la date, et AUCUN destinataire
// ============================================================
describe("④ Le formulaire — Tagesbericht / Wochenbericht + DatumFeld", () => {
  const rendre = (f) => renderToStaticMarkup(createElement(BerichtFormular, {
    f, patch: () => {}, onSenden: () => {}, onAbbrechen: () => {} }));

  it("les DEUX périodes sont proposées, et celle qui est choisie est marquée", () => {
    const html = rendre({ periode: "tag", datum: TAG, titel: "", text: "" });
    expect(html).toContain("Tagesbericht");
    expect(html).toContain("Wochenbericht");
    // Un segment « on » : le choix courant se VOIT, il ne se devine pas.
    expect(html).toMatch(/<button type="button" class="on">☀/);
    const woche = rendre({ periode: "woche", datum: MONTAG, titel: "", text: "" });
    expect(woche).toMatch(/<button type="button" class="on">🗓/);
  });

  it("le DatumFeld de la maison est là — pas un <input type=date> nu", () => {
    const html = rendre({ periode: "tag", datum: TAG, titel: "", text: "" });
    expect(html).toContain("datum-feld");
    expect(html).toContain('type="date"');
    expect(html).toContain(`value="${TAG}"`);
    // `inp` NU : `w-zeit` (8ch + 24px) tronquerait « Fr., 04.09.2026 » à
    // « F… » dans `.datum-anzeige` (left:12px / right:40px + ellipse).
    expect(html).toMatch(/class="datum-feld inp"/);
  });

  it("le formulaire DIT ce qu'il couvre — « 04.09.2026 » ou « KW 36 · 31.08–06.09.2026 »", () => {
    expect(rendre({ periode: "tag", datum: TAG, titel: "", text: "" })).toContain("04.09.2026");
    const woche = rendre({ periode: "woche", datum: MONTAG, titel: "", text: "" });
    expect(woche).toContain(KW36);
    // Un jour QUELCONQUE de la semaine est ramené au lundi, et le hint le dit.
    const mittwoch = rendre({ periode: "woche", datum: MITTWOCH, titel: "", text: "" });
    expect(mittwoch).toContain(KW36);
    expect(mittwoch).toContain("Montag");
  });

  it("le titre et le texte restent — et les classes de la maison portent la mise en page", () => {
    const html = rendre({ periode: "tag", datum: TAG, titel: "", text: "" });
    for (const klasse of ["fp-form", "lbl", "seg2", "kf-item blau", "kf-lt-akt", "hint", "inp ta"]) {
      expect(html, `la classe « ${klasse} » manque`).toContain(klasse);
    }
    expect(html).toContain("Senden");
    expect(html).toContain("Abbrechen");
  });

  it("AUCUNE option de destinataire — ni liste de profils, ni champ « an »", () => {
    for (const f of [{ periode: "tag", datum: TAG }, { periode: "woche", datum: MONTAG }]) {
      const html = rendre({ ...f, titel: "", text: "" });
      expect(html, "un <select> est apparu dans le formulaire").not.toMatch(/<select/);
      // Aucun nom d'Abteilung n'est proposé au choix : on remonte pour SOI.
      for (const rolle of ["Geschäftsführung", "Teamleiter", "Administrator"]) {
        expect(html, `« ${rolle} » est offert comme destinataire`).not.toContain(rolle);
      }
    }
  });
});

// ============================================================
//  ⑤ LES LECTEURS, RENDUS — le chip de période et la date se VOIENT
// ============================================================
describe("⑤ GF et Teamleiter — la période se lit sans ouvrir le rapport", () => {
  const berichte = [
    { id: "b-tag", abteilung: "fuhrpark", titel: "Lage des Tages", text: "Alles im Plan.",
      periode: "tag", datum: TAG, createdAt: "2026-09-04T08:00:00.000Z" },
    { id: "b-woche", abteilung: "lohn", titel: "Lage der Woche", text: "Zwei Punkte offen.",
      periode: "woche", datum: MONTAG, createdAt: "2026-08-31T08:00:00.000Z" },
    // Le rapport d'AVANT la décision : ni periode ni datum.
    { id: "b-alt", abteilung: "material", titel: "Alter Bericht",
      createdAt: "2026-08-31T09:00:00.000Z" },
  ];

  it.each([["GfCockpit ▸ Berichte", BerichteTab], ["TeamleiterBereich ▸ Koordination", BerichteBlock]])(
    "%s montre le chip de période ET le temps couvert", (_wo, Komponente) => {
      const html = renderToStaticMarkup(createElement(Komponente, {
        ko: { berichte }, toast: () => {}, akteur: "chefin" }));
      expect(html).toContain("Tagesbericht");
      expect(html).toContain("04.09.2026");
      expect(html).toContain("Wochenbericht");
      expect(html).toContain(KW36);
      // Le chip est un chip de la maison, pas un texte nu.
      expect(html).toMatch(/class="kf-chip blau">☀ Tagesbericht<\/span>/);
      expect(html).toMatch(/class="kf-chip grau">🗓 Wochenbericht<\/span>/);
      // Et l'ancien rapport n'est ni muet ni « — ».
      expect(html).toContain("Alter Bericht");
    });

  it("l'ARCHIVE garde la période, en gris — ce qui est rangé ne réclame plus l'œil", () => {
    // Le bloc « Archiv » naît REPLIÉ (`archivOffen` false, 04.09 14 h 32) :
    // aucun rendu statique ne peut l'ouvrir. On relit donc les DEUX écrans à
    // la source — la même paire de chips y est, avec `dim`, et les listes
    // courantes restent vides tant que tout est archivé.
    for (const [wo, datei] of [["GfCockpit", "src/modules/koordination/components/GfCockpit.jsx"],
      ["TeamleiterBereich", "src/modules/koordination/components/TeamleiterBereich.jsx"]]) {
      const src = lies(datei);
      const bloc = src.slice(src.indexOf('{tt("ARCHIV")}'));
      expect(bloc, `${wo} : l'archive ne dit pas la période`).toMatch(/<BerichtChips b=\{b\} dim \/>/);
    }
    const archiviert = berichte.map((b) => ({ ...b, archiviert: true,
      archiviertAm: "2026-09-04T10:00:00.000Z" }));
    expect(berichteVon(archiviert)).toEqual([]);
    expect([...letzteBerichte(archiviert).keys()]).toEqual([]);
    const html = renderToStaticMarkup(createElement(BerichteTab, {
      ko: { berichte: archiviert }, toast: () => {}, akteur: "chefin" }));
    expect(html, "le compte de l'archive ment").toContain("ARCHIV (3)");
  });
});

// ============================================================
//  ⑥ LA PORTE RESTE FERMÉE À UN DESTINATAIRE (la seconde moitié de la
//     décision — « uniquement » ces trois profils)
// ============================================================
describe("⑥ Aucun champ de destinataire n'est apparu", () => {
  const tuer = () => REPO.slice(REPO.indexOf("async berichtSpeichern(b) {"),
    REPO.indexOf("async berichtArchivieren("));

  it("`berichtSpeichern` n'écrit QUE les champs du rapport — aucun destinataire", () => {
    const t = tuer();
    // BUGS-947 S143-7 — CE BANC GARDE UNE LISTE BLANCHE, PAS UNE EXPRESSION.
    // Ses deux premieres lignes citaient le membre DROIT de chaque champ
    // (`abteilung: b.abteilung`, `periode: b.periode || "woche"`). Or ces
    // quatre champs-la etaient precisement le defaut : ils ne suivaient pas la
    // regle de conservation du module (« ce que l'appelant ne NOMME pas est
    // conserve »), donc une edition partielle remettait `datum` a aujourd'hui
    // et effacait `autor`. Figer le membre droit interdisait la correction.
    // Ce que ⑥ mesure — la porte n'ecrit QUE les champs du rapport, et AUCUN
    // destinataire — ne depend pas de la facon dont chaque champ est calcule :
    // il depend des NOMS presents, et de ceux qui doivent rester absents (la
    // boucle `verboten` ci-dessous, qui est le vrai garde de ce banc).
    for (const feld of ["abteilung:", "titel: clean(b.titel)", "text: berichtText(b.text)",
      "kennzahlen:", "periode:", "datum:", "autor:", "baustelle:", "sid:"])
      expect(t, `le champ ${feld} a quitte la liste blanche`).toContain(feld);
    expect(t, "le jour du jour reste le defaut d'une CREATION")
      .toContain("isoDay(new Date())");
    for (const verboten of [/empf(ae|ä)nger/i, /\ban\s*[:=]/i, /leser\s*[:=]/i, /zielRolle/]) {
      expect(t, `un champ de destinataire est entré par la porte : ${verboten}`).not.toMatch(verboten);
    }
  });

  it("le formulaire n'offre aucun destinataire — il signe du profil COURANT", () => {
    const box = berichtBoxQuelle();
    // 05.09.2026 (09 h 05) · ORDRE DE LE PROPRIÉTAIRE — « tous les Berichte doivent
    // pouvoir porter un Anlage » et « l'auteur voit toujours SES Berichte ».
    // Le dépôt porte donc DEUX champs de plus : `autor` (celui qui signe) et
    // `anlagen` (les références des pièces déjà déposées par la porte de
    // fichiers). Ce ne sont PAS des destinataires — le banc se RESSERRE : il
    // exige les cinq champs d'hier, mot pour mot, et vérifie séparément qu'AUCUN
    // destinataire n'est apparu (les trois clauses ci-dessous).
    expect(box).toMatch(/ko\.berichtSpeichern\(\{ abteilung: drole, titel: f\.titel, text: f\.text, periode, datum,/);
    expect(box).toMatch(/autor: akteur \|\| null,/);
    expect(box).toMatch(/anlagen: f\.anlagen \|\| \[\] \}\)/);
    expect(box, "un <select> permettrait de choisir pour qui, ou pour qui c'est")
      .not.toMatch(/<select/);
    for (const verboten of [/empf(ae|ä)nger/i, /\ban\s*[:=]/i]) {
      expect(box, `un destinataire est apparu au formulaire : ${verboten}`).not.toMatch(verboten);
    }
  });

  it("l'écran refuse ce que la porte refuse — la MÊME fonction, pas une copie", () => {
    const box = berichtBoxQuelle();
    expect(box).toMatch(/const fehler = berichtFehler\(\{ abteilung: drole, titel: f\.titel, periode, datum \}\);/);
    expect(box).toMatch(/if \(fehler\) throw new Error\(fehler\);/);
    // Le lundi est posé à l'envoi, une seule fois.
    expect(box).toMatch(/periode === "woche" \? montagVon\(f\.datum\)/);
  });
});
