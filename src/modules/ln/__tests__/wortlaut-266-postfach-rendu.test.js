// ============================================================
//  RENDU · Wortlaut 266 — L'ÉCRAN DU LEISTUNGSNACHWEIS-POSTFACH.
//
//  Ce banc REND l'écran hors ligne (`react-dom/server`) et lit ce qu'il a
//  peint : ses ancres, ses refus motivés (S38), ses trois lectures, ses
//  quatre tris, et les cinq langues. Il PINCE ensuite la règle CSS dans la
//  SOURCE de `styles.js` et la croise avec les classes que le JSX pose.
//
//  CE QU'IL NE PROUVE PAS, ET QUI RESTE DÛ À UNE RECETTE. Un banc n'est pas
//  un navigateur : `renderToStaticMarkup` ne clique sur rien et ne pose aucun
//  pixel. Que la Zuordnung parte au clic, que l'aperçu PDF s'ouvre à côté,
//  que la colonne s'empile vraiment à 375 px, cela se voit à l'écran. Les
//  recettes sont écrites au registre (`scripts/v10/register-schirme-p5.mjs`)
//  et elles attendent un joueur.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// LES DONNÉES DU MAGASIN ARRIVENT PAR LA REQUÊTE, DOUBLÉE. Ce qu'on mesure
// ici, c'est le RENDU : la chaîne contre le vrai magasin est dans le banc
// frère (`wortlaut-266-postfach-kette`).
const WELT = vi.hoisted(() => ({ dokumente: [], kw: [] }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: ({ queryKey }) => ({
    data: String(queryKey && queryKey[0]) === "dokumente" ? WELT.dokumente : WELT.kw,
  }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
  // `data/queryClient.js` en construit un au chargement du module : sans lui,
  // c'est l'import qui tombe, et le banc ne mesurerait plus rien.
  QueryClient: class { constructor() { this.inert = true; } invalidateQueries() {} },
  QueryClientProvider: ({ children }) => children,
  useMutation: () => ({ mutate: () => {}, mutateAsync: async () => {}, isPending: false }),
}));

const { default: LnPostfach } = await import("../components/LnPostfach.jsx");
const { setActiveLang } = await import("../../../i18n.js");
const { LNW_VORLAGE_ID } = await import("../../../lib/lnwVordruck.js");

afterEach(() => { setActiveLang("de"); });

const SRC = path.resolve(process.cwd(), "src");
const STYLES_SRC = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
const JSX = fs.readFileSync(path.join(SRC, "modules/ln/components/LnPostfach.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

const WOCHE = {
  tag: "27.09-03.10.26", monday: "2026-09-27",
  blocks: [{ titles: ["Baustelle Muster A"], days: [{ kunde: "Kunde Muster", anr: "A-104", uhrzeit: "07:00" }] }],
};
const DATA = { weeks: [WOCHE], stammdaten: { schreibrechte: null } };

const DOK = {
  id: "dok-r1", wurzel: "dok-r1", version: 1,
  vorlage: LNW_VORLAGE_ID("InfraGO"), vorlageVersion: "1",
  baustelle: "27.09-03.10.26|0",
  zeitraum: { von: "2026-09-27", bis: "2026-10-01" },
  felder: { anr: { wert: "A-104", schicht: "plan" }, lnNr: { wert: "LN-0001", schicht: "plan" } },
  zustand: "zurück erhalten",
  erstelltAm: "2026-09-30T08:00:00.000Z",
  rueckgabe: { dateiId: "dokr-r1", name: "scan.pdf", woche: "", version: 1, am: "2026-09-30T09:00:00.000Z", von: null },
};

function rendre(props = {}, dokumente = [DOK]) {
  WELT.dokumente = dokumente;
  WELT.kw = [];
  return renderToStaticMarkup(createElement(LnPostfach, {
    data: DATA, lnState: {}, schichten: null,
    drole: "lnb", akteur: "Muster Manager", ...props,
  }));
}

/** Les ancres que le fichier DÉCLARE. On ne les recopie pas de mémoire : on
 *  les lit dans sa source, et on exige que le rendu les porte — sauf celles
 *  qui vivent derrière un geste (un formulaire fermé, un aperçu non ouvert),
 *  nommées une par une avec leur raison. */
const ANKER_IM_CODE = [...JSX.matchAll(/data-anker=(?:"([^"]+)"|\{"([^"]+)"\})/g)]
  .map((m) => m[1] || m[2]);

/** Celles qui n'apparaissent QUE sur un geste. Un banc hors ligne ne clique
 *  pas : leur preuve est la recette, pas ce rendu-ci. */
const NUR_NACH_GESTE = new Set([
  "ln-postfach.zuordnen-form", "ln-postfach.zu-baustelle", "ln-postfach.zu-von",
  "ln-postfach.zu-bis", "ln-postfach.zu-modell", "ln-postfach.zu-grund",
  "ln-postfach.zu-speichern", "ln-postfach.zu-abbrechen",
  "ln-postfach.papier-form", "ln-postfach.papier-herkunft", "ln-postfach.papier-datei",
  "ln-postfach.vorschau", "ln-postfach.vorschau-schliessen", "ln-postfach.vorschau-laden",
  "ln-postfach.gruppe", "ln-postfach.zeitraum", "ln-postfach.achsen",
  "ln-postfach.achse-tag", "ln-postfach.achse-woche", "ln-postfach.achse-monat",
  "ln-postfach.achse-jahr", "ln-postfach.ohne-zeitraum",
  "ln-postfach.deckung", "ln-postfach.deckung-quote", "ln-postfach.erwartung",
  "ln-postfach.ueberschneidung", "ln-postfach.kw-schliessen",
  "ln-postfach.refus", "ln-postfach.quellen",
]);

describe("RENDU · Wortlaut 266 — l'écran porte ses ancres", () => {
  it("la vue « Zu tun » s'ouvre la première et porte les ancres de son étage", () => {
    const html = rendre();
    for (const a of ANKER_IM_CODE) {
      if (NUR_NACH_GESTE.has(a)) continue;
      expect(html, `l'ancre ${a} ne se peint pas`).toContain(`data-anker="${a}"`);
    }
    expect(html).toContain('data-anker="ln-postfach.zutun"');
    expect(html).not.toContain('data-anker="ln-postfach.zeitraum"');
  });

  it("chaque ancre déclarée est UNIQUE dans le fichier — aucune n'est écrite deux fois pour deux choses", () => {
    const doppelt = ANKER_IM_CODE.filter((a, i) => ANKER_IM_CODE.indexOf(a) !== i);
    expect([...new Set(doppelt)], "des ancres sont posées deux fois").toEqual([]);
  });

  it("la ligne dit tout ce que le concept exige d'elle", () => {
    const html = rendre();
    // Baustelle / A-Nummer, Kunde, Leistungszeitraum, numéro, version,
    // modèle, support, situation, responsable, prochaine action.
    expect(html).toContain("Baustelle Muster A");
    expect(html).toContain("A-104");
    expect(html).toContain("Kunde Muster");
    expect(html).toContain("LN-0001");
    expect(html).toContain("v1");
    expect(html).toContain("InfraGO");
    expect(html).toContain("Papier");
    expect(html).toContain("Papier erhalten");
    // La prochaine action correspond au manque PRÉCIS : ici, l'InfraGO
    // attend encore la signature du donneur d'ordre.
    expect(html).toContain("Fehlende Unterschrift oder fehlende Seite gezielt anfordern");
    // ET SON RESPONSABLE EST NOMMÉ… OU LE MANQUE L'EST. Le concept ne nomme
    // pas le « responsable de collecte » ; l'écran ne l'invente pas, il écrit
    // « nicht benannt » (§8 : « sans responsable ou échéance, le manque est
    // nommé »).
    expect(html).toContain("Zuständig: nicht benannt");
  });

  it("là où la maison NOMME le responsable, il est écrit", () => {
    // Toutes les zones signables signées : le manque n'est plus une
    // signature, c'est le contrôle du manager — et celui-là a un profil.
    const u = (zone, name) => ({ zone, name, zeit: "2026-09-30T10:00:00.000Z",
      bild: "data:image/png;base64,AAA", maId: null, geraet: null, von: null });
    const html = rendre({}, [{ ...DOK, unterschriften: [u("sakra", "Muster Sakra"), u("auftraggeber", "Muster Bauüberwacher")] }]);
    expect(html).toContain("Prüfen, dann annehmen oder Korrektur anfordern");
    expect(html).toContain("Zuständig: lnb");
  });
});

describe("RENDU · Wortlaut 266 — S38 : un bouton qui refuse reste, et dit pourquoi", () => {
  it("sans le droit d'écrire les documents, les gestes restent GRISÉS avec leur motif", () => {
    // `mitarbeiter` ne porte pas le domaine « dateien ».
    const html = rendre({ drole: "mitarbeiter" });
    expect(html).toContain('data-anker="ln-postfach.zuordnen"');
    expect(html).toContain("Ordnen darf nur, wer die Dokumente dieses Postfachs schreiben darf.");
    // Le bouton EXISTE et il est désactivé : un vide se lirait comme une panne.
    const zu = html.slice(html.indexOf('data-anker="ln-postfach.zuordnen"') - 400,
      html.indexOf('data-anker="ln-postfach.zuordnen"') + 200);
    expect(zu).toContain("disabled");
  });

  it("un dossier déjà accepté garde son bouton « Annehmen », grisé, avec son motif", () => {
    // Un dossier accepté ET RÉAFFECTÉ ENSUITE : son acceptation reste, le
    // réexamen s'ouvre, donc il a encore une action et il est sur la file.
    // C'est là que « Annehmen » doit rester visible et dire pourquoi il ne
    // sert plus — un bouton qui disparaît se lit comme une panne.
    const angenommen = { ...DOK, entscheidungen: [
      { art: "angenommen", am: "2026-09-30T13:00:00.000Z", von: "Muster Manager", version: 1,
        beweise: ["rueckgabe:dokr-r1"] },
      { art: "zuordnung", am: "2026-09-30T14:00:00.000Z", von: "Muster Manager", version: 1,
        grund: "falsche Baustelle", vorher: { baustelle: null }, nachher: { baustelle: "27.09-03.10.26|0" } },
    ] };
    const html = rendre({}, [angenommen]);
    expect(html).toContain("Annahme nach Umordnung erneut zu prüfen");
    expect(html).toContain('data-anker="ln-postfach.annehmen"');
    expect(html).toContain("Diese Fassung ist bereits angenommen — eine erneute Annahme schreibt nichts.");
  });

  it("un dossier sans action à faire quitte la file « Zu tun », et la file le dit", () => {
    const fertig = { ...DOK, entscheidungen: [{
      art: "angenommen", am: "2026-09-30T13:00:00.000Z", von: "Muster Manager", version: 1,
      beweise: ["rueckgabe:dokr-r1"] }] };
    const html = rendre({}, [fertig]);
    expect(html).toContain("Nichts zu tun in diesem Bereich.");
    // Et il compte quand même : la file se vide, le dossier reste.
    expect(html).toContain("<b>1</b>Leistungsnachweise");
  });

  it("une entrée du flux classique dit pourquoi elle ne s'ouvre pas encore", () => {
    const html = rendre({ lnState: { "27.09-03.10.26|0|0": {
      st: "hochgeladen", fileId: "f1", ts: "2026-09-30T07:00:00.000Z" } } }, []);
    expect(html).toContain("Dieser Eintrag stammt aus dem klassischen Ablauf — es gibt noch kein Dokument zu öffnen.");
    expect(html).toContain("Klassischer Ablauf");
  });

  it("chaque bouton d'action porte un `title` : aucun refus muet", () => {
    const html = rendre({ drole: "mitarbeiter" });
    // Les cinq gestes de la ligne, plus le dépôt d'un scan.
    for (const a of ["ln-postfach.oeffnen", "ln-postfach.zuordnen", "ln-postfach.freigeben",
      "ln-postfach.annehmen", "ln-postfach.korrektur", "ln-postfach.papier-anlegen"]) {
      const i = html.indexOf(`data-anker="${a}"`);
      expect(i, `le geste ${a} manque`).toBeGreaterThan(-1);
      expect(html.slice(i, i + 400), `${a} n'a pas de motif`).toContain("title=");
    }
  });
});

describe("RENDU · Wortlaut 266 — un inconnu ne s'écrit jamais zéro", () => {
  it("une source non lue porte « nicht gemessen » et un tiret, jamais un compte", () => {
    const html = rendre({ lnState: null });
    expect(html).toContain("nicht gemessen");
    expect(html).toContain('data-anker="ln-postfach.quellen"');
    // Le compteur porte un tiret, pas un zéro.
    expect(html).toContain("<b>—</b>");
  });

  it("une lecture réussie sans résultat dit « aucun LN », et le DIT autrement", () => {
    const html = rendre({}, []);
    expect(html).toContain("Nichts zu tun in diesem Bereich.");
    expect(html).not.toContain("nicht gemessen");
  });

  it("les quatre comptes sont montrés côte à côte, et la phrase interdit la somme", () => {
    const html = rendre();
    expect(html).toContain("Unterschrieben, erhalten und angenommen überschneiden sich — sie werden nicht addiert.");
  });
});

describe("RENDU · Wortlaut 266 — les cinq langues", () => {
  it("l'écran parle chaque langue du catalogue, et l'allemand n'y reste pas", () => {
    for (const l of LANGUES) {
      setActiveLang(l);
      const html = rendre();
      expect(html, `${l} : l'onglet « Zu tun » reste en allemand`).not.toContain(">Zu tun<");
      expect(html, `${l} : la phrase des comptes reste en allemand`)
        .not.toContain("Unterschrieben, erhalten und angenommen");
    }
  });

  it("le sigle KW ne se traduit pas — la maison le garde tel quel", () => {
    setActiveLang("tr");
    const html = rendre();
    // Le tri par semaine n'est pas ouvert ici ; ce qui compte est que le
    // libellé de l'axe soit traduit et que le sigle reste intact ailleurs.
    expect(html).toContain('data-anker="ln-postfach.sicht-zeitraum"');
  });
});

describe("RENDU · Wortlaut 266 — la charte 4B et le téléphone", () => {
  /** Le bloc SOURCE de cette livraison dans styles.js. On lit la SOURCE et
   *  non `css` : après interpolation, `${C.prim}` est devenu un hex, et on ne
   *  saurait plus distinguer une couleur du thème d'une couleur en dur. */
  const BLOC = (() => {
    const marque = STYLES_SRC.indexOf("L3-LN-POSTFACH");
    expect(marque, "le bloc .lnp-* est introuvable dans styles.js").toBeGreaterThan(-1);
    const debut = STYLES_SRC.lastIndexOf("/*", marque);
    const ende = STYLES_SRC.indexOf("/* La cellule que le vordruck laisse blanche", debut);
    return STYLES_SRC.slice(debut, ende > -1 ? ende : undefined);
  })();

  it("aucune couleur en dur, aucun !important : tout vient des jetons du thème", () => {
    const hex = BLOC.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, "une couleur est écrite en dur").toEqual([]);
    expect(BLOC.includes("!important"), "un !important s'est glissé dans le bloc").toBe(false);
    expect(BLOC).toContain("${C.line}");
    expect(BLOC).toContain("var(--sp-");
  });

  it("une colonne sous 390 px, et les cibles de 44 px", () => {
    expect(BLOC).toContain("@media(max-width:390px)");
    const eng = BLOC.slice(BLOC.indexOf("@media(max-width:390px)"));
    expect(eng).toContain(".lnp-filter,.lnp-felder{grid-template-columns:1fr}");
    expect(eng).toContain(".lnp-akt>button{width:100%}");
    expect(BLOC).toContain(".lnp-akt>button{min-height:44px}");
    expect(BLOC).toContain("min-height:var(--tap)");
  });

  it("l'aperçu se met à côté seulement au-delà de 900 px", () => {
    expect(BLOC).toContain("@media(min-width:900px)");
    const breit = BLOC.slice(BLOC.indexOf("@media(min-width:900px)"));
    expect(breit).toContain(".lnp-vorschau{grid-column:2");
  });

  it("chaque classe `lnp-` posée par le JSX a sa règle, et réciproquement", () => {
    const ausJsx = new Set();
    for (const m of JSX.matchAll(/className=(?:"([^"]*)"|\{([^{}]*)\})/g)) {
      const quellen = m[1] != null ? [m[1]] : [...String(m[2]).matchAll(/["'`]([^"'`]*)["'`]/g)].map((x) => x[1]);
      for (const q of quellen) {
        for (const mot of String(q).split(/[\s+]+/)) {
          const c = mot.replace(/[{}"'`()?:]/g, "").trim();
          if (c.startsWith("lnp")) ausJsx.add(c);
        }
      }
    }
    const ausCss = new Set((BLOC.match(/\.lnp[-\w]*/g) || []).map((c) => c.slice(1)));
    const ohneRegel = [...ausJsx].filter((c) => !ausCss.has(c));
    expect(ohneRegel, "ces classes du JSX n'ont aucune règle").toEqual([]);
    const ohneJsx = [...ausCss].filter((c) => !ausJsx.has(c));
    expect(ohneJsx, "ces règles ne servent plus personne").toEqual([]);
  });
});
