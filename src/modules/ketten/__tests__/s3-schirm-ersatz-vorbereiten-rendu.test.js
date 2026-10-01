// ============================================================
//  S3 · RENDU — L'ÉCRAN « ERSATZ VORBEREITEN », PEINT ET RELU.
//  (Concept concret v1, §6 ; entreprise vivante v1, §10 ; Wortlaut 268, 274.)
//
//  Ce banc REND l'écran hors ligne (`react-dom/server`) et lit ce qu'il a
//  peint : ses ancres dans les deux sens, les quatre états distingués, les
//  irréversibles nommés AVANT le oui, chaque pastille suivie de SA SOURCE, le
//  libellé du bouton mot pour mot, les gestes gardés (S38) et les six langues.
//
//  CE QU'IL NE PROUVE PAS, ET QUI RESTE DÛ À UNE RECETTE. Un banc n'est pas un
//  navigateur : `renderToStaticMarkup` ne clique sur rien et ne pose aucun
//  pixel. Que le bouton lance vraiment la chaîne, que la pastille soit lisible
//  à 375 px, cela se voit à l'écran — et l'hôte n'est pas encore câblé : les
//  lignes d'`App.jsx` sont dans le rapport de la mission.
//
//  LE MONDE EST INVENTÉ : « Karim Muster » absent à « Musterstadt », remplaçant
//  « Adel Muster ». Aucun vrai nom, aucun vrai motif d'absence.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ErsatzVorbereiten from "../components/ErsatzVorbereiten.jsx";
import { KETTEN_ANKER, KETTEN_SCHRITT_ANKER, KETTEN_KANDIDAT_ANKER } from "../anker.js";
import {
  SCHRITT_WORT, WIRKUNG_WORT, UNUMKEHRBAR_WORT, STAND_WORT, SICHTBAR_WORT,
  VERFUEGBAR_WORT, QUELLE_WORT, QUELLE_UNGELESEN, SCHIRM_WORT,
} from "../wortlaut.js";
import { setActiveLang, tt } from "../../../i18n.js";
import { ABWESENHEIT_KETTE, kandidatLage } from "../../../lib/ketten/abwesenheit.js";
import {
  kettenVorschau, schrittNeu, ketteZaehler, KETTE_START_LABEL,
} from "../../../lib/ketten/kette.js";

afterEach(() => { setActiveLang("de"); });

const KONTEXT = { abwesender: "Karim Muster", ersatz: "Adel Muster",
  baustelle: "Musterstadt", datum: "2026-10-02", funktion: "150 SA" };

const VORSCHAU = kettenVorschau(ABWESENHEIT_KETTE, { darfBereich: () => true });

const dossierNeu = () => ({
  id: "abwesenheit:sid-1:karim muster", kette: "abwesenheit",
  schritte: ABWESENHEIT_KETTE.schritte.map((s) => schrittNeu(s.code)), abgebrochen: null,
});

/** Un dossier qui porte les QUATRE états à la fois — la scène du §10. */
const dossierVierStaende = () => {
  const k = dossierNeu();
  const staende = { plan_ersetzen: "erledigt", bestaetigung_anfordern: "fehlgeschlagen",
    informationen: "blockiert", dokumente_pruefen: "zu_genehmigen" };
  const k2 = { ...k, schritte: k.schritte.map((s) => (staende[s.code]
    ? { ...s, stand: staende[s.code], rang: 2,
      freigabe: { von: "Gerda Muster", rolle: "einsatzleiter", am: "2026-10-01T08:00:00.000Z", rang: 1 },
      refus: s.code === "informationen"
        ? { code: "vorbedingung_offen", text: "Eine Vorbedingung dieses Schrittes ist nicht erfüllt.", ungelesen: ["plan_geschrieben"], offen: [] }
        : null }
    : s)) };
  return { ...k2, zaehler: ketteZaehler(k2) };
};

const peindre = (props) => renderToStaticMarkup(createElement(ErsatzVorbereiten, {
  kontext: KONTEXT, vorschau: VORSCHAU, ...props }));

const ancres = (html) => [...html.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]);

// ============================================================
describe("S3-R ① les ancres, dans les deux sens", () => {
  it("les douze ancres fixes sont peintes — chacune dans le monde qui la porte", () => {
    // UNE SEULE SCÈNE NE SUFFIT PAS : `kette.kandidaten-nicht-bewertet` ne naît
    // que d'une source non lue, et `kette.kandidaten` que d'une source lue. Les
    // chercher dans la même scène aurait obligé à retirer une ancre du registre,
    // c'est-à-dire à promettre une prise de moins.
    const peintes = new Set([
      ...ancres(peindre({
        kandidaten: { kandidaten: [kandidatLage({ name: "Adel Muster", gelesen: true, meldung: "plus", rang: 1 })],
          gelesen: true, gesperrt: { anzahl: 2, personen: [], nachCode: { dokument: 2 }, ohneGrund: 0 }, nachgereiht: null },
        kette: dossierVierStaende(),
        dossier: { abschluss: { fertig: false, offen: ["bestaetigung_anfordern"], ungelesen: ["unterkunft_fahrt"] },
          sichtbarkeit: { code: "im_plan_unbestaetigt", quelle: "bestaetigung" } },
        onStart: () => {}, onJa: () => {}, onSchrittAusfuehren: () => {},
        onSchrittZurueckziehen: () => {}, onErsatzWaehlen: () => {},
      })),
      ...ancres(peindre({ kandidaten: { kandidaten: null, gelesen: false, gesperrt: null, nachgereiht: null } })),
    ]);
    for (const a of KETTEN_ANKER) expect(peintes.has(a), a).toBe(true);
  });

  it("toute ancre peinte est déclarée — aucune prise clandestine", () => {
    const html = peindre({
      kandidaten: { kandidaten: [kandidatLage({ name: "Adel Muster", gelesen: true, rang: 1 })],
        gelesen: true, gesperrt: null, nachgereiht: null },
      kette: dossierVierStaende(), onStart: () => {},
      dossier: { abschluss: { fertig: true, offen: [], ungelesen: [] },
        sichtbarkeit: { code: "bestaetigt", quelle: "bestaetigung" } },
    });
    const bekannt = new Set(KETTEN_ANKER);
    for (const a of ancres(html)) {
      if (bekannt.has(a)) continue;
      expect(a.startsWith(KETTEN_SCHRITT_ANKER) || a.startsWith(KETTEN_KANDIDAT_ANKER), a).toBe(true);
    }
  });

  it("chaque étape porte son ancre, par son CODE et non par sa position", () => {
    const html = peindre({});
    for (const s of ABWESENHEIT_KETTE.schritte) {
      expect(html, s.code).toContain('data-anker="' + KETTEN_SCHRITT_ANKER + s.code + '"');
    }
  });
});

// ============================================================
describe("S3-R ② les quatre états se distinguent à l'écran (§10)", () => {
  it("terminée, échouée, bloquée et à approuver portent chacune son mot", () => {
    const html = peindre({ kette: dossierVierStaende() });
    for (const st of ["erledigt", "fehlgeschlagen", "blockiert", "zu_genehmigen"]) {
      expect(html, st).toContain(STAND_WORT[st]);
    }
  });

  it("le compte de chaque état est un NOMBRE dans son élément, jamais dans une phrase", () => {
    const html = peindre({ kette: dossierVierStaende() });
    // Le bloc d'état porte quatre pastilles de nombre : « 1 » quatre fois ici.
    const bloc = html.slice(html.indexOf('data-anker="kette.stand"'));
    expect((bloc.match(/<span class="kf-chip [a-z]+">1<\/span>/g) || []).length).toBeGreaterThanOrEqual(4);
  });

  it("le motif d'un blocage est rendu, et ce qui n'a pas été lu est NOMMÉ", () => {
    const html = peindre({ kette: dossierVierStaende() });
    expect(html).toContain("Eine Vorbedingung dieses Schrittes ist nicht erfüllt.");
    expect(html).toContain("plan_geschrieben");
  });
});

// ============================================================
describe("S3-R ③ chaque pastille dit sa source — personne n'est accusé à tort", () => {
  it("un candidat dont la source est lue porte la source nommée", () => {
    const html = peindre({ kandidaten: {
      kandidaten: [kandidatLage({ name: "Adel Muster", gelesen: true, meldung: "nein", rang: 1 })],
      gelesen: true, gesperrt: null, nachgereiht: null } });
    expect(html).toContain(VERFUEGBAR_WORT.nicht_verfuegbar);
    // D'OÙ ON LE SAIT : sans cette ligne, l'écran accuserait un homme sans
    // dire qui le dit.
    expect(html).toContain(QUELLE_WORT.verfuegbarkeit);
  });

  it("un candidat dont la source N'EST PAS lue vaut « nicht bewertet », et le dit", () => {
    const html = peindre({ kandidaten: {
      kandidaten: [kandidatLage({ name: "Adel Muster", gelesen: false, meldung: "plus", rang: 1 })],
      gelesen: true, gesperrt: null, nachgereiht: null } });
    expect(html).toContain(VERFUEGBAR_WORT.nicht_bewertet);
    expect(html).toContain(QUELLE_UNGELESEN);
    expect(html, "jamais un faux libre").not.toContain(">" + VERFUEGBAR_WORT.frei + "<");
  });

  it("une liste de candidats NON LUE ne se montre pas comme « personne »", () => {
    const html = peindre({ kandidaten: { kandidaten: null, gelesen: false, gesperrt: null, nachgereiht: null } });
    expect(html).toContain(SCHIRM_WORT.nichtBewertet);
    expect(html).not.toContain(SCHIRM_WORT.keineKandidaten);
  });

  it("le remplaçant au plan non confirmé se montre comme tel, avec sa source", () => {
    const html = peindre({ dossier: { abschluss: { fertig: false, offen: [], ungelesen: [] },
      sichtbarkeit: { code: "im_plan_unbestaetigt", quelle: "bestaetigung" } } });
    expect(html).toContain(SICHTBAR_WORT.im_plan_unbestaetigt);
    expect(html).toContain(QUELLE_WORT.bestaetigung);
  });

  it("ce que la porte a écarté se compte ET se motive (n°325)", () => {
    const html = peindre({ kandidaten: { kandidaten: [], gelesen: true,
      gesperrt: { anzahl: 68, personen: [], nachCode: { dokument: 68 }, ohneGrund: 0 }, nachgereiht: null } });
    expect(html).toContain(SCHIRM_WORT.gesperrt);
    expect(html).toContain(">68<");
    expect(html).toContain("dokument");
  });
});

// ============================================================
describe("S3-R ④ le oui, le bouton et ce qu'il couvre", () => {
  it("le libellé du bouton est celui du §6, mot pour mot, et il vient d'UNE source", () => {
    const html = peindre({ onStart: () => {} });
    expect(SCHIRM_WORT.start).toBe(KETTE_START_LABEL);
    expect(html).toContain(KETTE_START_LABEL);
  });

  it("la phrase sous le bouton dit exactement ce que ce oui couvre (§16 non tranché)", () => {
    const html = peindre({ onStart: () => {} });
    expect(html).toContain(SCHIRM_WORT.startHinweis);
    // Et les cinq étapes qui gardent leur oui sont nommées.
    expect(html).toContain(SCHIRM_WORT.eigenesJa);
    expect(html).toContain(">5<");
  });

  it("sans geste, AUCUN bouton n'est posé (S38)", () => {
    const html = peindre({ kette: dossierVierStaende() });
    expect(html).not.toContain("<button");
  });

  it("le oui porte son auteur, son rôle et son RANG — jamais un ordre déduit de l'heure", () => {
    const html = peindre({ kette: dossierVierStaende() });
    expect(html).toContain(SCHIRM_WORT.freigegebenVon);
    expect(html).toContain("Gerda Muster");
    expect(html).toContain("#1");
  });

  it("« Zurückziehen » n'est proposé QUE là où la porte est réversible", () => {
    const k = dossierNeu();
    const tout = { ...k, schritte: k.schritte.map((s) => ({ ...s, stand: "erledigt", rang: 2 })) };
    const html = renderToStaticMarkup(createElement(ErsatzVorbereiten, {
      kontext: KONTEXT, vorschau: VORSCHAU,
      kette: { ...tout, zaehler: ketteZaehler(tout) },
      onSchrittZurueckziehen: () => {} }));
    // Quatre étapes réversibles sur six : le plan, la demande, la tâche
    // d'Unterkunft et la tâche du client. Le message et la version, non.
    const umkehrbar = ABWESENHEIT_KETTE.schritte.filter((s) => s.umkehrbar).length;
    expect(umkehrbar).toBe(4);
    expect((html.match(new RegExp(SCHIRM_WORT.zurueckziehen, "g")) || []).length).toBe(umkehrbar);
  });
});

// ============================================================
describe("S3-R ⑤ les irréversibles sont nommés AVANT le oui (§10)", () => {
  it("le bloc des irréversibles cite les trois gestes et leur motif", () => {
    const html = peindre({ onStart: () => {} });
    expect(html).toContain(SCHIRM_WORT.unumkehrbar);
    expect(html).toContain(UNUMKEHRBAR_WORT["kette.unumkehrbar.nachricht"]);
    expect(html).toContain(UNUMKEHRBAR_WORT["kette.unumkehrbar.version"]);
    // Y COMPRIS celui qu'un AUTRE posera : la chaîne n'envoie pas au client,
    // mais le profil doit savoir que cet envoi ne se défait pas.
    expect(html).toContain(UNUMKEHRBAR_WORT["kette.unumkehrbar.kunde"]);
  });

  it("chaque étape annonce sa porte, son domaine et l'effet promis", () => {
    const html = peindre({});
    for (const s of ABWESENHEIT_KETTE.schritte) {
      expect(html, s.code).toContain(SCHRITT_WORT[s.label]);
      expect(html, s.code).toContain(WIRKUNG_WORT[s.wirkung]);
      expect(html, s.code).toContain(s.tor);
    }
  });

  it("un domaine que le profil ne peut pas écrire est NOMMÉ sur son étape", () => {
    const html = renderToStaticMarkup(createElement(ErsatzVorbereiten, {
      kontext: KONTEXT,
      vorschau: kettenVorschau(ABWESENHEIT_KETTE, { darfBereich: (b) => b !== "plan" }) }));
    expect(html).toContain(SCHIRM_WORT.ohneRecht);
  });
});

// ============================================================
describe("S3-R ⑥ le dossier ne se ferme pas par le oui", () => {
  it("un dossier ouvert le DIT, et sépare le non satisfait du non lu", () => {
    const html = peindre({ dossier: {
      abschluss: { fertig: false, offen: ["bestaetigung_anfordern"], ungelesen: ["unterkunft_fahrt"] },
      sichtbarkeit: { code: "im_plan_unbestaetigt", quelle: "bestaetigung" } } });
    expect(html).toContain(SCHIRM_WORT.dossierOffen);
    expect(html).toContain(SCHIRM_WORT.nichtBewertet);
    expect(html).toContain(SCHRITT_WORT["kette.schritt.unterkunft_fahrt"]);
  });

  it("TÉMOIN POSITIF — un dossier dont tout est satisfait le dit aussi", () => {
    const html = peindre({ dossier: { abschluss: { fertig: true, offen: [], ungelesen: [] },
      sichtbarkeit: { code: "bestaetigt", quelle: "bestaetigung" } } });
    expect(html).toContain(SCHIRM_WORT.dossierFertig);
    expect(html).not.toContain(SCHIRM_WORT.dossierOffen);
  });
});

// ============================================================
describe("S3-R ⑦ les six langues, et aucun chiffre dans une phrase traduite", () => {
  const LANGUES = ["de", "fr", "en", "tr", "pl", "ro"];

  it("chaque phrase de chaque table a sa traduction dans les six langues", () => {
    const tables = [SCHRITT_WORT, WIRKUNG_WORT, UNUMKEHRBAR_WORT, STAND_WORT,
      SICHTBAR_WORT, VERFUEGBAR_WORT, QUELLE_WORT, SCHIRM_WORT];
    const manque = [];
    for (const lang of LANGUES) {
      setActiveLang(lang);
      for (const t of tables) {
        for (const de of Object.values(t)) {
          if (lang === "de") continue;
          if (tt(de) === de) manque.push(lang + " · " + de);
        }
      }
      if (tt(QUELLE_UNGELESEN) === QUELLE_UNGELESEN && lang !== "de") manque.push(lang + " · " + QUELLE_UNGELESEN);
    }
    expect(manque, "des phrases non traduites rendraient l'allemand à l'écran").toEqual([]);
  });

  it("aucune phrase traduisible ne porte de chiffre : tt() coupe sur la chaîne entière", () => {
    const tables = [SCHRITT_WORT, WIRKUNG_WORT, UNUMKEHRBAR_WORT, STAND_WORT,
      SICHTBAR_WORT, VERFUEGBAR_WORT, QUELLE_WORT, SCHIRM_WORT];
    for (const t of tables) {
      for (const de of Object.values(t)) {
        expect(/[0-9]/.test(de), de).toBe(false);
      }
    }
  });

  it("l'écran rend la langue active, et les nombres restent dehors", () => {
    setActiveLang("fr");
    const html = peindre({ kette: dossierVierStaende(), onStart: () => {} });
    expect(html).toContain(tt(SCHIRM_WORT.titel));
    expect(html).toContain(tt(SCHIRM_WORT.start));
    // Les noms du monde ne se traduisent pas : ce sont des données.
    expect(html).toContain("Karim Muster");
    expect(html).toContain("Musterstadt");
  });
});
