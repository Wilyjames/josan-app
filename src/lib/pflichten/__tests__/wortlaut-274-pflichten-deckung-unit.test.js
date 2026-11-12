// ============================================================
//  UNITÉ · Wortlaut 274 — LE REGISTRE DES OBLIGATIONS ET SES SEPT RÉSULTATS.
//
//  CE QUI FAIT FOI : `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md`,
//  VERSION 1 (Wortlaut 274, 30.09.2026 : « c est uniquement l version 1 de
//  chaque md document que u vas executer..je refuse tes version 2 »), §4, §5,
//  §14 étape 2 et §15 critères 4, 6 et 8.
//
//  CE BANC LIT LE CONCEPT. Les sept résultats ne sont pas recopiés de mémoire :
//  le banc OUVRE le fichier du concept et vérifie que chacun des sept mots de
//  `DECKUNG_WORTLAUT` s'y trouve, dans le tableau du §5. Un mot déplacé d'une
//  lettre rougit ici, et c'est la seule façon de tenir « mot pour mot » dans le
//  temps : une liste recopiée diverge au premier raffinement du texte.
//
//  CE QU'IL NE PROUVE PAS. Un banc n'est pas un navigateur : aucun clic, aucun
//  pixel, aucune preuve d'écran. La recette de l'écran est au registre.
//
//  LES MONDES SONT INVENTÉS : « Anna Muster », « G25-Untersuchung Beispiel »,
//  « Musterstadt », « A-MUSTER-1 ». Aucune donnée réelle n'entre ici.
//
//  LE TÉMOIN POSITIF EST OBLIGATOIRE. Chaque garde de ce banc est accompagnée
//  d'un monde où la chose RÉUSSIT : sans lui, un banc qui rendrait toujours
//  « Non évalué » serait tout vert pour la pire des raisons.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import {
  pflichtenFuer, offeneEntscheidungen, PFLICHT_ART, GRENZE, QUELLE_STAND,
  FAELLIG_NACHHER, FAELLIG_VORHER, NICHT_GEMESSEN,
  deckungVon, deckungenVon, deckungsScore, ausnahmeLesen,
  DECKUNG, DECKUNG_ERGEBNISSE, DECKUNG_WORTLAUT, DECKUNG_SATZ,
  NICHT_ZULAESSIG, OEFFNET_ENTSCHEIDUNG,
  pflichtenQuellen, abschlussBedingung, betroffenePflichten,
} from "../index.js";
import { ERWARTUNG_STAND } from "../../../modules/ln/postfach.js";

const JETZT = new Date("2026-10-01T08:00:00");
const PERSON = { art: "person", id: "ma-muster", name: "Anna Muster" };

/** Un type de document exigé de tout le monde. */
const TYP_PFLICHT = { id: "typ-muster", name: "G25-Untersuchung Beispiel", kategorie: "medizinisch",
  pflicht: true };

/** Les sources minimales d'un monde où les documents ont RÉPONDU. */
const quellenDok = (maDokumente, zusatz = {}) => ({
  dokumentTypen: [TYP_PFLICHT], maDokumente, funktionen: [], ...zusatz,
});

/** Une obligation de document, prête à juger. */
function pflichtDokument(maDokumente = [], zeitraum = null) {
  const r = pflichtenFuer({ objekt: PERSON, zeitraum,
    quellen: quellenDok(maDokumente), jetzt: JETZT });
  const p = (r.pflichten || []).find((x) => x.art === PFLICHT_ART.DOKUMENT);
  expect(p, "le monde inventé n'a produit aucune obligation de document").toBeTruthy();
  return p;
}

// ============================================================
//  ① LE WORTLAUT DU §5, LU DANS LE CONCEPT LUI-MÊME
// ============================================================
describe("① les sept résultats sont ceux du §5, mot pour mot", () => {
  const texte = fs.readFileSync(
    path.resolve(process.cwd(), "docs", "KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md"),
    "utf8");

  it("le concept lu est bien la VERSION 1, et il porte son §5", () => {
    // Un banc qui lirait une « version 2 » serait vert pour un texte que
    // le propriétaire a refusé. On vérifie donc l'en-tête AVANT de comparer.
    expect(texte, "ce fichier n'annonce pas la version 1").toContain("Version 1.");
    expect(texte).toContain("## 5. Le registre des obligations et la couverture");
  });

  it("chacun des sept mots est dans le concept, et il n'y en a pas un huitième", () => {
    expect(DECKUNG_ERGEBNISSE).toHaveLength(7);
    for (const code of DECKUNG_ERGEBNISSE) {
      const mot = DECKUNG_WORTLAUT[code];
      expect(mot, `le résultat ${code} n'a pas de Wortlaut`).toBeTruthy();
      expect(texte, `« ${mot} » n'est pas le mot du §5`).toContain("| " + mot + " |");
    }
    // Et chaque résultat a sa phrase d'écran, qui est une CLÉ : aucun nombre,
    // aucun gabarit — sinon elle ne se traduit plus.
    for (const code of DECKUNG_ERGEBNISSE) {
      expect(DECKUNG_SATZ[code]).toBeTruthy();
      expect(DECKUNG_SATZ[code]).not.toMatch(/\$\{/);
      expect(DECKUNG_SATZ[code]).not.toMatch(/\d/);
    }
  });

  it("les trois phrases du §5 que ce module applique sont bien dans le texte", () => {
    expect(texte).toContain("Une source inaccessible n'établit pas un manque.");
    expect(texte).toContain("une exigence bloquante ne disparaît pas derrière un bon pourcentage");
    expect(texte).toContain("elle ne transforme jamais une preuve absente en preuve reçue");
  });
});

// ============================================================
//  ② `null` N'EST PAS `[]` — LES TROIS ÉTATS, JAMAIS DEUX
// ============================================================
describe("② une lecture qui n'a pas répondu ne se rend pas comme une liste vide", () => {
  it("sans aucune source, le registre rend `null` et le dit — pas un tableau vide", () => {
    const r = pflichtenFuer({ objekt: PERSON, jetzt: JETZT });
    expect(r.gemessen).toBe(false);
    expect(r.pflichten, "un tableau vide se lirait « aucune obligation »").toBeNull();
    expect(r.nichtGemessen).toBe(NICHT_GEMESSEN);
    // Et la limite est NOMMÉE : l'écran peut la dire.
    expect(r.grenzen.map((g) => g.grund)).toContain(GRENZE.QUELLE_STUMM);
  });

  it("TÉMOIN POSITIF : avec ses sources, le même monde rend une liste mesurée", () => {
    const r = pflichtenFuer({ objekt: PERSON, quellen: quellenDok([]), jetzt: JETZT });
    expect(r.gemessen).toBe(true);
    expect(Array.isArray(r.pflichten)).toBe(true);
    expect(r.pflichten).toHaveLength(1);
    expect(r.nichtGemessen).toBeNull();
  });

  it("les sources ont trois états, et une source vide n'est pas une source muette", () => {
    const r = pflichtenFuer({ objekt: PERSON, jetzt: JETZT,
      quellen: { dokumentTypen: [TYP_PFLICHT], maDokumente: [], funktionen: [],
        unterweisungen: "pas une liste" } });
    expect(r.quellenStand.dokumentTypen).toBe(QUELLE_STAND.GELESEN);
    expect(r.quellenStand.maDokumente).toBe(QUELLE_STAND.GELESEN);   // vide = répondu
    expect(r.quellenStand.qualis).toBe(QUELLE_STAND.STUMM);          // absente
    expect(r.quellenStand.unterweisungen).toBe(QUELLE_STAND.UNLESBAR);
  });

  it("un nom de source que le registre ne connaît pas est SIGNALÉ, pas avalé", () => {
    const r = pflichtenFuer({ objekt: PERSON, jetzt: JETZT,
      quellen: { ...quellenDok([]), maDokumenteXX: [] } });
    const g = r.grenzen.find((x) => x.grund === GRENZE.QUELLE_UNBEKANNT);
    expect(g, "une faute de frappe passerait pour « rien à déclarer »").toBeTruthy();
    expect(g.quelle).toBe("maDokumenteXX");
  });
});

// ============================================================
//  ③ LES SEPT RÉSULTATS, OBTENUS CHACUN AU MOINS UNE FOIS
// ============================================================
describe("③ chacun des sept résultats du §5 est atteint par un monde", () => {
  const vus = new Set();
  const note = (d) => { vus.add(d.ergebnis); return d; };

  it("Couvert — une pièce valable, contrôlée, qui couvre la période", () => {
    const p = pflichtDokument([{ id: "d1", typId: TYP_PFLICHT.id, ablaufAm: "2027-01-01",
      pruefung: { status: "geprueft" } }]);
    const d = note(deckungVon(p, [{ id: "d1", typId: TYP_PFLICHT.id,
      gueltigBis: "2027-01-01", pruefung: "geprueft" }]));
    expect(d.ergebnis).toBe(DECKUNG.GEDECKT);
    expect(d.wortlaut).toBe("Couvert");
    expect(d.gemessen).toBe(true);
  });

  it("Manquant — la recherche complète autorisée n'a trouvé aucune preuve admissible", () => {
    const d = note(deckungVon(pflichtDokument([]), []));
    expect(d.ergebnis).toBe(DECKUNG.FEHLT);
    expect(d.wortlaut).toBe("Manquant");
  });

  it("À vérifier — la pièce existe, son contrôle reste ouvert", () => {
    const p = pflichtDokument([{ id: "d1", typId: TYP_PFLICHT.id, ablaufAm: "2027-01-01" }]);
    const d = note(deckungVon(p, [{ id: "d1", typId: TYP_PFLICHT.id,
      gueltigBis: "2027-01-01", pruefung: "ungeprueft" }]));
    expect(d.ergebnis).toBe(DECKUNG.ZU_PRUEFEN);
    expect(d.wortlaut).toBe("À vérifier");
    expect(d.teile[0].gruende.map((g) => g.grund)).toContain(NICHT_ZULAESSIG.NICHT_GEPRUEFT);
  });

  it("Échu ou pas encore valable — la validité ne couvre pas la période DU BESOIN", () => {
    // §8, mot pour mot : « Une affectation prévue dans dix jours est contrôlée à
    // cette date future, y compris les qualifications qui expireront
    // entre-temps. » La pièce est valable AUJOURD'HUI (01.10) et périmée le
    // 12.10 : jugée à la date du besoin, elle est échue.
    const p = pflichtDokument([{ id: "d1", typId: TYP_PFLICHT.id, ablaufAm: "2026-10-11",
      pruefung: { status: "geprueft" } }], { von: "2026-10-12", bis: "2026-10-16" });
    const d = note(deckungVon(p, [{ id: "d1", typId: TYP_PFLICHT.id,
      gueltigBis: "2026-10-11", pruefung: "geprueft" }]));
    expect(d.ergebnis).toBe(DECKUNG.ABGELAUFEN);
    expect(d.wortlaut).toBe("Échu ou pas encore valable");
    // ET l'app DÉCIDE que cela bloque : le régime des documents est réglé.
    expect(p.blockierend).toBe(true);
  });

  it("Refusé ou en conflit — une décision motivée, puis des faits contradictoires", () => {
    const p = pflichtDokument([{ id: "d1", typId: TYP_PFLICHT.id, ablaufAm: "2027-01-01" }]);
    const refuse = note(deckungVon(p, [{ id: "d1", typId: TYP_PFLICHT.id,
      gueltigBis: "2027-01-01", pruefung: "ungueltig" }]));
    expect(refuse.ergebnis).toBe(DECKUNG.ABGELEHNT);
    expect(refuse.wortlaut).toBe("Refusé ou en conflit");
    // Deux pièces qui revendiquent la même partie avec un contenu DIFFÉRENT :
    // un conflit, jamais une fusion ni un double compte.
    const konflikt = deckungVon(p, [
      { id: "d1", typId: TYP_PFLICHT.id, gueltigBis: "2027-01-01", pruefung: "geprueft",
        inhaltsKennung: "aaa" },
      { id: "d2", typId: TYP_PFLICHT.id, gueltigBis: "2027-01-01", pruefung: "geprueft",
        inhaltsKennung: "bbb" }]);
    expect(konflikt.ergebnis).toBe(DECKUNG.ABGELEHNT);
  });

  it("Non évalué — une source inaccessible N'ÉTABLIT PAS un manque (§5)", () => {
    const p = pflichtDokument([]);
    const muet = note(deckungVon(p, null));
    expect(muet.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(muet.wortlaut).toBe("Non évalué");
    expect(muet.nichtGemessen).toBe(NICHT_GEMESSEN);
    // Et une recherche DÉCLARÉE incomplète ne vaut pas davantage : un appelant
    // qui n'avait pas le droit de tout lire ne produit pas un manque.
    const partiel = deckungVon(p, { liste: [], vollstaendig: false });
    expect(partiel.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(partiel.erklaerung).toBe("suche_unvollstaendig");
    // TÉMOIN POSITIF : la MÊME liste vide, déclarée complète, rend « Manquant ».
    expect(deckungVon(p, { liste: [], vollstaendig: true }).ergebnis).toBe(DECKUNG.FEHLT);
  });

  it("Partiellement couvert — des JOURS précis restent à établir", () => {
    // Une obligation de LN sur trois jours, dont un seul est couvert.
    const r = pflichtenFuer({ jetzt: JETZT,
      quellen: {
        lnErwartungen: [
          { sid: "S-1", datum: "2026-09-28", baustelleKey: "k1", baustelle: "Musterstadt",
            bestaetigt: true, stand: ERWARTUNG_STAND.LN_FEHLT, einheit: "Schicht" },
        ],
        zeitBefunde: [{ sid: "S-1" }],
      } });
    const p = r.pflichten[0];
    expect(p.art).toBe(PFLICHT_ART.LEISTUNGSNACHWEIS);
    // Trois signatures attendues, une seule reçue : le §5 nomme exactement ce cas.
    const avecUnterschriften = { ...p,
      nachweisVerlangt: { ...p.nachweisVerlangt, unterschriften: ["sakra", "kunde", "manager"] } };
    const d = note(deckungVon(avecUnterschriften, [{ id: "ln-1",
      baustelleKey: "k1", deckt: { sids: ["S-1"] }, pruefung: "geprueft" }]));
    expect(d.ergebnis).toBe(DECKUNG.GEDECKT);   // le LN couvre les trois zones ici
    // La vraie couverture partielle : deux jours, un seul couvert.
    const surDeuxJours = { ...p,
      umfang: { ...p.umfang, tage: ["2026-09-28", "2026-09-29"] } };
    const partiel = note(deckungVon(surDeuxJours, [{ id: "ln-1", baustelleKey: "k1",
      deckt: { tage: ["2026-09-28"] }, pruefung: "geprueft" }]));
    expect(partiel.ergebnis).toBe(DECKUNG.TEILWEISE);
    expect(partiel.wortlaut).toBe("Partiellement couvert");
    expect(partiel.teile.map((t) => t.wortlaut))
      .toEqual(["Couvert", "Manquant"]);
  });

  it("LE COMPTE : les sept résultats ont tous été atteints par ce banc", () => {
    // Ce cas doit rester LE DERNIER du bloc : il compte ce que les précédents
    // ont obtenu. Sans lui, un résultat jamais atteint passerait inaperçu.
    expect([...vus].sort()).toEqual([...DECKUNG_ERGEBNISSE].sort());
  });
});

// ============================================================
//  ④ §15 CRITÈRE 4 — « une prestation inconnue n'est pas inventée »
// ============================================================
describe("④ une prestation soumise à obligation se signale ; une inconnue ne s'invente pas", () => {
  const monde = (bestaetigt) => pflichtenFuer({ jetzt: JETZT,
    quellen: { lnErwartungen: [{ sid: "S-9", datum: "2026-09-28", baustelleKey: "k1",
      baustelle: "Musterstadt", bestaetigt, stand: bestaetigt ? ERWARTUNG_STAND.LN_FEHLT
        : ERWARTUNG_STAND.ZU_BESTAETIGEN }], zeitBefunde: [] } });

  it("une prestation CONFIRMÉE sans LN reçu est signalée « Manquant »", () => {
    const p = monde(true).pflichten[0];
    expect(p.vorlaeufig).toBe(false);
    expect(p.grundlage).toBe("befund");
    const d = deckungVon(p, { liste: [], vollstaendig: true,
      lnStand: ERWARTUNG_STAND.LN_FEHLT });
    expect(d.ergebnis).toBe(DECKUNG.FEHLT);
    // Et elle ouvre une entrée de la file unique.
    expect(OEFFNET_ENTSCHEIDUNG).toContain(d.ergebnis);
  });

  it("une prestation seulement PLANIFIÉE reste prévisionnelle et n'est PAS un manque", () => {
    const p = monde(false).pflichten[0];
    expect(p.vorlaeufig).toBe(true);
    expect(p.faellig, "la preuve d'un LN est due APRÈS la prestation")
      .toBe(FAELLIG_NACHHER);
    const d = deckungVon(p, { liste: [], vollstaendig: true,
      lnStand: ERWARTUNG_STAND.ZU_BESTAETIGEN });
    expect(d.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(d.erklaerung).toBe("vorlaeufig_aus_dem_plan");
  });

  it("un Zeitbefund rend l'attente EFFECTIVE, et rien d'autre ne le fait", () => {
    const r = pflichtenFuer({ jetzt: JETZT,
      quellen: { lnErwartungen: [{ sid: "S-9", datum: "2026-09-28", baustelleKey: "k1",
        bestaetigt: false, stand: ERWARTUNG_STAND.ZU_BESTAETIGEN }],
      zeitBefunde: [{ sid: "S-9" }] } });
    expect(r.pflichten[0].grundlage).toBe("befund");
    expect(r.pflichten[0].vorlaeufig).toBe(false);
  });

  it("MAIS un titre prévisionnel SE MESURE : le §8 l'exige, et le court-circuit ne l'atteint pas", () => {
    // Le piège qu'il fallait éviter : court-circuiter tout le prévisionnel
    // aurait éteint la Vorschau, dont tout l'objet est de juger une date future.
    const r = pflichtenFuer({ objekt: PERSON, taetigkeit: "150 SA",
      zeitraum: { von: "2026-10-12", bis: "2026-10-16" },
      quellen: { qualis: [] }, jetzt: JETZT });
    const q = r.pflichten.find((x) => x.art === PFLICHT_ART.QUALIFIKATION);
    expect(q.vorlaeufig).toBe(true);
    expect(q.faellig).toBe(FAELLIG_VORHER);
    expect(deckungVon(q, []).ergebnis, "un titre prévisionnel doit se mesurer")
      .toBe(DECKUNG.FEHLT);
  });
});

// ============================================================
//  ⑤ §15 CRITÈRE 6 — une limite lisible, jamais un faux zéro
// ============================================================
describe("⑤ une source absente, refusée ou partielle produit une limite lisible", () => {
  it("l'absence de catalogue des Unterweisungen est DITE, pas déduite en « aucun manque »", () => {
    const r = pflichtenFuer({ objekt: PERSON, jetzt: JETZT,
      quellen: { unterweisungen: [{ id: "u1", titel: "Unterweisung Beispiel",
        ablaufAm: "2026-10-20" }] } });
    expect(r.gemessen).toBe(true);
    expect(r.grenzen.map((g) => g.grund)).toContain(GRENZE.KEIN_KATALOG);
    // Ce qui EXISTE est jugé : l'échéance est lue par `unterweisungStand`.
    const u = r.pflichten.find((p) => p.art === PFLICHT_ART.UNTERWEISUNG);
    expect(u.frist.am).toBe("2026-10-20");
    expect(u.nachweisVerlangt.stand).toBe("laeuft_ab");
  });

  it("une fonction hors du catalogue des titres rend « Non évalué », jamais « Manquant »", () => {
    const r = pflichtenFuer({ objekt: PERSON, taetigkeit: "999 FANTAISIE",
      quellen: { qualis: [] }, jetzt: JETZT });
    const q = r.pflichten.find((p) => p.art === PFLICHT_ART.QUALIFIKATION);
    expect(q.nachweisVerlangt, "une règle inconnue ne nomme aucune preuve").toBeNull();
    expect(r.grenzen.map((g) => g.grund)).toContain(GRENZE.FUNKTION_UNBEKANNT);
    const d = deckungVon(q, []);
    expect(d.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(d.erklaerung).toBe("regel_unbekannt");
  });

  it("un Zeiger NON confirmé ne prouve rien (§4), et le motif le dit", () => {
    const p = pflichtDokument([]);
    const d = deckungVon(p, [{ id: "z1", typId: TYP_PFLICHT.id, zeiger: true,
      bestaetigt: false, gueltigBis: "2027-01-01", pruefung: "geprueft" }]);
    expect(d.ergebnis).toBe(DECKUNG.FEHLT);
    expect(d.teile[0].gruende.map((g) => g.grund))
      .toContain(NICHT_ZULAESSIG.ZEIGER_NICHT_BESTAETIGT);
    // TÉMOIN POSITIF : le MÊME Zeiger, confirmé, couvre.
    expect(deckungVon(p, [{ id: "z1", typId: TYP_PFLICHT.id, zeiger: true,
      bestaetigt: true, gueltigBis: "2027-01-01", pruefung: "geprueft" }]).ergebnis)
      .toBe(DECKUNG.GEDECKT);
  });
});

// ============================================================
//  ⑥ LE SCORE — périmètre, inconnues, blocages, et aucun mélange
// ============================================================
describe("⑥ une exigence bloquante ne disparaît pas derrière un bon pourcentage", () => {
  const monde = () => {
    const r = pflichtenFuer({ objekt: PERSON, jetzt: JETZT,
      zeitraum: { von: "2026-10-12", bis: "2026-10-16" },
      quellen: quellenDok([{ id: "d1", typId: TYP_PFLICHT.id, ablaufAm: "2026-10-11",
        pruefung: { status: "geprueft" } }], { unterweisungen: [{ id: "u1",
        titel: "Unterweisung Beispiel", ablaufAm: null }] }) });
    return deckungenVon(r.pflichten, (p) => (p.art === PFLICHT_ART.DOKUMENT
      ? [{ id: "d1", typId: TYP_PFLICHT.id, gueltigBis: "2026-10-11", pruefung: "geprueft" }]
      : null));   // l'Unterweisung n'est pas cherchée : elle reste inconnue
  };

  it("le score dit son périmètre, ses inconnues et ses blocages, séparément", () => {
    const s = deckungsScore(monde());
    expect(s.gemessen).toBe(true);
    expect(s.umfang.pflichten).toBe(2);
    expect(s.unbekannt, "l'Unterweisung non cherchée reste une inconnue").toBe(1);
    expect(s.blockierend.anzahl, "le document échu bloque, et l'app l'a décidé").toBe(1);
    expect(s.blockierend.offen).toHaveLength(1);
    // Et les champs que le §16 laisse à le propriétaire sont comptés à part.
    expect(s.blockierend.nichtEntschieden.length).toBeGreaterThan(0);
  });

  it("le taux ne MÊLE PAS un inconnu à un fait : il dit son dénominateur", () => {
    const s = deckungsScore(monde());
    expect(s.anteil.grundlage).toBe("nur_bewertete");
    expect(s.anteil.bewertet, "seule la population évaluée est au dénominateur").toBe(1);
    expect(s.anteil.unbewertet).toBe(1);
    expect(s.anteil.gedeckt).toBe(0);
  });

  it("sans population évaluée, il n'y a PAS de taux — et non un zéro pour cent", () => {
    const r = pflichtenFuer({ objekt: PERSON, quellen: quellenDok([]), jetzt: JETZT });
    const s = deckungsScore(deckungenVon(r.pflichten, () => null));
    expect(s.anteil).toBeNull();
    expect(s.anteilGrund).toBe(NICHT_GEMESSEN);
  });

  it("un score sur une couverture non mesurée ne compte rien", () => {
    const s = deckungsScore(deckungenVon(null, () => []));
    expect(s.gemessen).toBe(false);
    expect(s.je).toBeNull();
    expect(s.umfang).toBeNull();
  });
});

// ============================================================
//  ⑦ L'EXCEPTION AUTORISÉE — quatre champs, et jamais une preuve
// ============================================================
describe("⑦ une exception permet un geste ; elle ne transforme pas une absence en preuve", () => {
  const COMPLETE = { grund: "Beispiel: Nachweis beim Aussteller",
    umfang: "Nur diese Woche", autor: "Muster Verwaltung", dauer: "7 Tage" };

  it("les quatre champs du §5 sont EXIGÉS : sans l'un d'eux, ce n'est pas une exception", () => {
    expect(ausnahmeLesen(COMPLETE)).toBeTruthy();
    for (const k of ["grund", "umfang", "autor", "dauer"]) {
      const ampute = { ...COMPLETE }; delete ampute[k];
      expect(ausnahmeLesen(ampute), `une exception sans ${k} a été acceptée`).toBeNull();
    }
    expect(ausnahmeLesen(null)).toBeNull();
  });

  it("elle ouvre le geste ET laisse le résultat dire « Manquant »", () => {
    const d = deckungVon(pflichtDokument([]), [], { ausnahme: COMPLETE });
    expect(d.ergebnis, "l'exception a maquillé une absence en couverture")
      .toBe(DECKUNG.FEHLT);
    expect(d.gesteErlaubt).toBe(true);
    expect(d.ausnahme.autor).toBe("Muster Verwaltung");
    expect(d.ausnahme.dauer).toBe("7 Tage");
  });

  it("une exception incomplète n'ouvre AUCUN geste", () => {
    const d = deckungVon(pflichtDokument([]), [], { ausnahme: { grund: "Beispiel" } });
    expect(d.gesteErlaubt).toBe(false);
    expect(d.ausnahme).toBeNull();
  });
});

// ============================================================
//  ⑧ LA FILE UNIQUE (§9) ET LE RECALCUL (§15 critère 8)
// ============================================================
describe("⑧ un manque devient UNE entrée de la file existante, avec sa clôture vérifiable", () => {
  const monde = () => {
    const r = pflichtenFuer({ objekt: PERSON, jetzt: JETZT,
      zeitraum: { von: "2026-10-12", bis: "2026-10-16" },
      quellen: quellenDok([]) });
    return { r, D: deckungenVon(r.pflichten, () => []) };
  };

  it("la source de la file nomme l'objet, la preuve attendue et son motif en allemand", () => {
    const { D } = monde();
    const q = pflichtenQuellen(D, { jetzt: JETZT });
    expect(q.pflichtVorEinsatz).toHaveLength(1);
    const e = q.pflichtVorEinsatz[0];
    expect(e.person).toBe("Anna Muster");
    expect(e.titel).toBe("G25-Untersuchung Beispiel");
    expect(e.tag).toBe("2026-10-12");
    // Le motif est une clé ALLEMANDE : la file s'affiche en six langues.
    expect(e.grund).toBe(DECKUNG_SATZ[DECKUNG.FEHLT]);
    expect(e.grund).not.toContain("Manquant");
  });

  it("une couverture NON mesurée rend `null` — la file écrira « nicht gemessen », pas zéro", () => {
    expect(pflichtenQuellen(null).pflichtVorEinsatz).toBeNull();
    expect(pflichtenQuellen({ gemessen: false, liste: null }).pflichtVorEinsatz).toBeNull();
    // TÉMOIN POSITIF : une couverture mesurée SANS manque rend un tableau vide,
    // qui est une réponse — « rien à décider ».
    const r = pflichtenFuer({ objekt: PERSON, quellen: quellenDok([]), jetzt: JETZT });
    const vide = pflichtenQuellen(deckungenVon(r.pflichten,
      () => [{ id: "d1", typId: TYP_PFLICHT.id, gueltigBis: "2030-01-01", pruefung: "geprueft" }]),
    { jetzt: JETZT });
    expect(vide.pflichtVorEinsatz).toEqual([]);
  });

  it("une obligation d'une période PASSÉE n'ouvre pas d'alarme d'avant-départ", () => {
    const r = pflichtenFuer({ objekt: PERSON, jetzt: JETZT,
      zeitraum: { von: "2026-08-01", bis: "2026-08-31" }, quellen: quellenDok([]) });
    const q = pflichtenQuellen(deckungenVon(r.pflichten, () => []), { jetzt: JETZT });
    expect(q.pflichtVorEinsatz).toEqual([]);
  });

  it("la condition de clôture est VÉRIFIABLE, et ce n'est pas « quelqu'un a accepté »", () => {
    const { r } = monde();
    const a = abschlussBedingung(r.pflichten[0]);
    expect(a.pruefbar).toBe(true);
    expect(a.erwartet).toBe(DECKUNG.GEDECKT);
    // §15 critère 8 : accepter une proposition ne clôt pas le dossier.
    expect(a.text.toLowerCase()).not.toContain("akzept");
    expect(a.text.toLowerCase()).not.toContain("angenommen");
  });

  it("le contrôle d'une preuve nomme les obligations à RECALCULER, sans rendre un verdict", () => {
    const r = pflichtenFuer({ objekt: PERSON, quellen: quellenDok([
      { id: "d1", typId: TYP_PFLICHT.id, ablaufAm: "2027-01-01" }]), jetzt: JETZT });
    const D = deckungenVon(r.pflichten, () => [{ id: "d1", typId: TYP_PFLICHT.id,
      gueltigBis: "2027-01-01", pruefung: "ungeprueft" }]);
    const touchees = betroffenePflichten("d1", D);
    expect(touchees).toEqual([r.pflichten[0].id]);
    // Une preuve que personne ne porte ne touche rien ; une liste non mesurée
    // rend `null` et non un tableau vide.
    expect(betroffenePflichten("d-inconnu", D)).toEqual([]);
    expect(betroffenePflichten("d1", null)).toBeNull();
  });
});

// ============================================================
//  ⑨ LES DÉCISIONS DU §16 SONT MONTRÉES, PAS DEVINÉES
// ============================================================
describe("⑨ une autorité, une échéance ou une sperrwirkung non décidée sort `null` avec son motif", () => {
  it("les trois champs ouverts portent leur motif, et jamais une valeur inventée", () => {
    const r = pflichtenFuer({ objekt: PERSON, taetigkeit: "150 SA",
      quellen: { qualis: [] }, jetzt: JETZT });
    const q = r.pflichten.find((p) => p.art === PFLICHT_ART.QUALIFIKATION);
    expect(q.freigabeAutoritaet).toBeNull();
    expect(q.freigabeGrund).toBe(GRENZE.AUTORITAET_OFFEN);
    expect(q.frist).toBeNull();
    expect(q.fristGrund).toBe(GRENZE.KEINE_FRIST_IM_DOMAENE);
    expect(q.blockierend, "un `false` ici affirmerait un non-blocage que personne n'a décidé")
      .toBeNull();
    expect(q.blockierendGrund).toBe(GRENZE.BLOCKIEREND_OFFEN);
  });

  it("TÉMOIN POSITIF : là où l'app NOMME l'autorité et la version, elles sortent", () => {
    // La QM-Freigabe est la seule obligation dont le dépôt porte déjà les deux.
    const r = pflichtenFuer({ objekt: { art: "akte", id: "A-MUSTER-1" }, jetzt: JETZT,
      quellen: { qmFreigabe: { version: "2.0", von: "Muster QM", am: "2026-09-30" } } });
    const k = r.pflichten.find((p) => p.art === PFLICHT_ART.KONTROLLE);
    expect(k.regel.autoritaet).toBe("qm");
    expect(k.regel.version).toBe("2.0");
    expect(k.freigabeAutoritaet).toBe("qm");
    expect(k.blockierend, "une libération à la bonne version ne bloque pas").toBe(false);
    // Et une libération d'une AUTRE version bloque, parce que la porte le dit.
    const mauvaise = pflichtenFuer({ objekt: { art: "akte", id: "A-MUSTER-1" }, jetzt: JETZT,
      quellen: { qmFreigabe: { version: "1.0", von: "Muster QM" } } });
    expect(mauvaise.pflichten[0].blockierend).toBe(true);
    expect(mauvaise.pflichten[0].nachweisVerlangt.refus).toBe("falsche_freigabe");
  });

  it("le compte des décisions ouvertes se lit, et il ne se lit pas sans mesure", () => {
    const r = pflichtenFuer({ objekt: PERSON, taetigkeit: "150 SA",
      quellen: { qualis: [] }, jetzt: JETZT });
    const o = offeneEntscheidungen(r);
    expect(o.gemessen).toBe(true);
    expect(o.autoritaet.length).toBe(1);
    const rien = offeneEntscheidungen(pflichtenFuer({ objekt: PERSON, jetzt: JETZT }));
    expect(rien.gemessen).toBe(false);
    expect(rien.autoritaet).toBeNull();
    expect(rien.nichtGemessen).toBe(NICHT_GEMESSEN);
  });
});

// ============================================================
//  ⑩ L'IDENTITÉ D'UNE OBLIGATION
// ============================================================
describe("⑩ une obligation porte le même identifiant d'un recalcul à l'autre", () => {
  it("l'identifiant est déterministe et nomme l'art, l'objet et la clé", () => {
    const a = pflichtDokument([]);
    const b = pflichtDokument([]);
    expect(a.id).toBe(b.id);
    expect(a.id).toBe("dokument:person-ma-muster:typ-muster");
  });

  it("deux personnes ne partagent pas l'identifiant d'une même obligation", () => {
    const autre = pflichtenFuer({ objekt: { art: "person", id: "ma-beispiel", name: "Bea Beispiel" },
      quellen: quellenDok([]), jetzt: JETZT }).pflichten[0];
    expect(autre.id).not.toBe(pflichtDokument([]).id);
  });
});
