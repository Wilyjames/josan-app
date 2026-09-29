// ============================================================
//  Z5 · UPDATE 17 BIS — LE BÜRO-KALENDER, LA SAISIE PAR EXCEPTION.
//  Clause 227 du Wortlaut (29.09.2026), section « Update 17 bis » du concept
//  de professionnalisation. Clause 228 pour le rendu.
//
//  CE QUE CE BANC PROUVE, À DEUX ÉTAGES.
//
//  UNIT — la logique pure (`bueroKalender.js`), sans React et sans magasin :
//  la proposition du mois, la source de chaque case, les refus nommés, le
//  clavier, et le fait qu'AUCUNE heure n'est inventée.
//
//  KETTE — les vrais voisins : la porte `bueroRepository.eintragen` avec ses
//  gardes, le Nachweis (`kategorienAusDaten`), l'AZK (`nachweisMonat`), la
//  feuille construite (`styles.js`, résolue par le résolveur de cascade) et
//  l'écran rendu (`renderToStaticMarkup`).
//
//  L'ÉGALITÉ EST LE CŒUR. La clause l'exige mot pour mot : « la validation
//  produit le même state:buero et le même Nachweis qu'une saisie jour par
//  jour équivalente ». Deux mondes sont joués, le calendrier et la saisie
//  d'hier, et leurs trois sorties sont comparées : le magasin, les journées
//  du bulletin, le compte-temps.
//
//  CE QU'IL NE PROUVE PAS. Un banc n'est pas un navigateur : il ne rend
//  aucun pixel, il ne connaît pas la largeur d'un glyphe, il ne dit pas si
//  l'écran est beau. Il résout la CASCADE de la feuille à 375 et à 1280 px,
//  dans les deux thèmes — un calcul, pas un rendu. La preuve d'écran reste
//  due au sweep premium.
//
//  FIXTURES INVENTÉES, ET DITES TELLES. « Sabine Bürovoll » et « Mert
//  Halbtag » n'existent pas ; les deux jours fériés du mois d'essai sont
//  choisis pour le banc et ne prétendent être ceux d'aucun Land ; les
//  Anträge, les Konditionen et les écritures sont fabriqués ici. Aucune
//  donnée personnelle n'entre dans ce dépôt.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setActiveLang, ttFor } from "../../../i18n.js";
import { css } from "../../../styles.js";
import { resolveur, ohneKommentare, HEX_SEUL, kontrast } from "../../../__tests__/_kaskade.js";
import {
  bueroRepository, bueroLohnMonat, BUERO_KEY, BUERO_ABSCHLUSS_KEY, BUERO_QUELLEN,
} from "../buero.js";
import { kategorienAusDaten, nachweisMonat } from "../nachweis.js";
import {
  kalenderVorschlag, ausnahmeSetzen, eintraegeAus, kalenderBilanz, tastaturZiel,
  klicksNachUebernahme, antragTage, sollProTag, AUSNAHME_ARTEN, GRUND_PFLICHT,
  EINTRAG_QUELLEN, ART_LABEL, QUELLE_LABEL, LEGENDE,
} from "../bueroKalender.js";
import BueroKalender from "../components/BueroKalender.jsx";

// Les cloches ne sortent pas du banc : on mesure des écritures, pas des avis.
globalThis.__glockenZ5 = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenZ5.push(n); return n; },
    zurueckziehen: async () => {} } };
});

// ------------------------------------------------------------ le monde
const MONAT = "2026-10";                       // 31 jours, 22 Werktage, jeudi 1er
const MA = "z5-sabine";
const NAME = "Sabine Bürovoll";                // INVENTÉ
// Deux fériés en semaine, CHOISIS POUR LE BANC — ils ne prétendent être les
// fériés d'aucun Land : le calendrier lit la liste de la maison, quelle
// qu'elle soit, et c'est cela qu'on mesure.
const FEIERTAGE = ["2026-10-05", "2026-10-15"];
const SD = {
  mitarbeiter: [{ id: MA, name: NAME }, { id: "z5-mert", name: "Mert Halbtag" }],
  loehne: { [MA]: { std: 21 } },
  zuschlaege: { feiertage: FEIERTAGE },
};
// 168 h par mois ET 8 h par jour : le contrat dit les deux, et c'est la
// règle par JOUR que le calendrier lit — il ne divise jamais un mois.
const KONFIG = { modus: "stunden", stundenTag: 8, stundenMonat: 168 };
// Un Urlaub APPROUVÉ, du lundi 12 au mercredi 14 : il doit apparaître dans
// le calendrier SANS qu'on clique, et n'écrire aucune heure.
const ANTRAEGE = [
  { id: "z5-a1", name: NAME, typ: "urlaub", status: "genehmigt", von: "2026-10-12", bis: "2026-10-14" },
  { id: "z5-a2", name: NAME, typ: "urlaub", status: "beantragt", von: "2026-10-22", bis: "2026-10-22" },
];
// Trois jours de Krank, cliqués par le Lohn-Manager (lundi, mardi, mercredi).
const KRANK = ["2026-10-19", "2026-10-20", "2026-10-21"];
// Une écriture déjà saisie à la main, le jeudi 1er : le calendrier ne la
// touche pas.
const VORHANDEN = { id: "z5-e1", maId: MA, datum: "2026-10-01", von: "09:00", bis: "16:00",
  stunden: 6.5, notiz: "Angebote", akteur: "Lohnbüro", ts: "2026-10-01T16:00:00.000Z" };

const bau = (extra = {}) => kalenderVorschlag({
  ma: SD.mitarbeiter[0], konfigMa: KONFIG, monat: MONAT,
  feiertage: FEIERTAGE, antraege: ANTRAEGE, vorhandene: [], ...extra,
});
const tagVon = (k, datum) => k.tage.find((t) => t.datum === datum);

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenZ5.length = 0;
  setActiveLang("de");
  queryClient.clear();
});

// ============================================================
//  UNIT ① — LA PROPOSITION DU MOIS, ET LA SOURCE DE CHAQUE CASE
// ============================================================
describe("Z5 · UNIT ① — le mois se propose, et chaque case dit d'où elle vient", () => {
  it("31 cases, 22 jours ouvrés, 9 jours libres", () => {
    const k = bau();
    expect(k.tage.length).toBe(31);
    expect(k.tage.filter((t) => t.werktag).length).toBe(22);
    expect(k.tage.filter((t) => t.art === "frei").length).toBe(9);
    expect(k.tage[0].datum).toBe("2026-10-01");
    expect(k.tage[0].wochentag, "le 1er octobre 2026 est un jeudi").toBe(4);
  });

  it("les deux fériés de la maison sortent du « nach Vertrag », et le disent", () => {
    const k = bau();
    for (const f of FEIERTAGE) {
      const t = tagVon(k, f);
      expect(t.art, f).toBe("feiertag");
      expect(t.quelle, "la source est la liste de la maison, pas un clic").toBe("feiertag");
      expect(t.stunden, "un férié chômé n'écrit aucune heure de bureau").toBe(0);
    }
  });

  it("l'Urlaub APPROUVÉ apparaît SANS clic — et le simple demandé, jamais", () => {
    const k = bau();
    for (const d of ["2026-10-12", "2026-10-13", "2026-10-14"]) {
      expect(tagVon(k, d).art, d).toBe("urlaub");
      expect(tagVon(k, d).quelle).toBe("antrag");
    }
    expect(tagVon(k, "2026-10-22").art,
      "un Antrag seulement demandé n'est pas une absence").toBe("nach_vertrag");
  });

  it("une écriture déjà saisie à la main tient la case, avec ses heures", () => {
    const k = bau({ vorhandene: [VORHANDEN] });
    const t = tagVon(k, "2026-10-01");
    expect(t.art).toBe("erfasst");
    expect(t.quelle).toBe("erfasst");
    expect(t.stunden).toBe(6.5);
    expect(t.bestehend.map((e) => e.id)).toEqual(["z5-e1"]);
  });

  it("les heures d'un jour ordinaire viennent du CONTRAT, et de nulle part ailleurs", () => {
    const k = bau();
    const t = tagVon(k, "2026-10-06");
    expect(t.art).toBe("nach_vertrag");
    expect(t.quelle).toBe("vertrag");
    expect(t.stunden).toBe(8);
    expect(k.soll.proTag).toBe(8);
    expect(k.soll.quelle).toBe("tag");
    expect(k.fehlt, "rien ne manque : la liste vide veut dire cela").toEqual([]);
  });

  it("n°111 — Krank l'emporte sur Urlaub le jour où les deux tombent", () => {
    const je = antragTage([
      { name: NAME, typ: "urlaub", status: "genehmigt", von: "2026-10-05", bis: "2026-10-09" },
      { name: NAME, typ: "krank", status: "genehmigt", von: "2026-10-07", bis: "2026-10-07" },
    ], SD.mitarbeiter[0], MONAT);
    expect(je.get("2026-10-07")).toBe("krank");
    expect(je.get("2026-10-06")).toBe("urlaub");
    expect(je.has("2026-10-10"), "un samedi n'est pas un jour de congé compté").toBe(false);
  });

  it("le calendrier refuse un mois qui n'en est pas un, et une personne absente", () => {
    expect(() => bau({ monat: "2026-13" })).toThrow();
    expect(() => bau({ monat: "oktober" })).toThrow();
    expect(() => kalenderVorschlag({ ma: null, monat: MONAT })).toThrow();
  });
});

// ============================================================
//  UNIT ② — AUCUNE HEURE INVENTÉE
// ============================================================
describe("Z5 · UNIT ② — sans règle de contrat, le calendrier ne fabrique pas un 8", () => {
  it("un contrat muet donne `null`, jamais 0 — et le manque est NOMMÉ", () => {
    const k = bau({ konfigMa: { modus: "stunden" } });
    const t = tagVon(k, "2026-10-06");
    expect(t.stunden, "zéro serait un mensonge : on ne sait pas").toBe(null);
    expect(t.sollFehlt).toBe(true);
    expect(k.soll.proTag).toBe(null);
    expect(k.soll.quelle).toBe(null);
    expect(k.fehlt.length).toBe(1);
    expect(k.fehlt[0].was).toBe("soll_pro_tag");
    expect(k.fehlt[0].text.length, "un manque sans phrase est un manque muet").toBeGreaterThan(20);
  });

  it("et la validation REFUSE plutôt que d'écrire un demi-mois en silence", () => {
    expect(() => eintraegeAus(bau({ konfigMa: { modus: "stunden" } }))).toThrow();
  });

  it("un contrat qui ne dit QUE le mois ne donne pas de jour : aucun diviseur n'est inventé", () => {
    const s = sollProTag({ stundenMonat: 168 });
    expect(s.proTag, "168 / 21 serait une règle de paie posée en silence").toBe(null);
    expect(s.quelle).toBe(null);
  });

  it("un contrat en SEMAINE se divise par les cinq Werktage de la maison", () => {
    const s = sollProTag({ stundenWoche: 40 });
    expect(s.proTag).toBe(8);
    expect(s.quelle).toBe("woche");
    expect(sollProTag({ stundenWoche: 37.5 }).proTag).toBe(7.5);
    // Le JOUR prime sur la SEMAINE : deux règles, une seule autorité.
    expect(sollProTag({ stundenTag: 6, stundenWoche: 40 }).proTag).toBe(6);
  });

  it("un total à trous n'est pas un total", () => {
    const b = kalenderBilanz(bau({ konfigMa: {} }));
    expect(b.stundenNeu, "somme inconnue : `null`, jamais une addition partielle").toBe(null);
    expect(b.unbekannt).toBeGreaterThan(0);
  });
});

// ============================================================
//  UNIT ③ — LE CLIC, ET SES REFUS NOMMÉS
// ============================================================
describe("Z5 · UNIT ③ — une exception se pose, se reprend, et se refuse en le disant", () => {
  it("trois jours de Krank cliqués : art, source et heures", () => {
    let k = bau({ vorhandene: [VORHANDEN] });
    for (const d of KRANK) k = ausnahmeSetzen(k, d, "krank");
    for (const d of KRANK) {
      expect(tagVon(k, d).art, d).toBe("krank");
      expect(tagVon(k, d).quelle).toBe("klick");
      expect(tagVon(k, d).stunden, "une absence pleine n'écrit aucune heure").toBe(0);
    }
  });

  it("le clic est RÉVERSIBLE : la case retrouve exactement sa proposition", () => {
    const k0 = bau();
    const k1 = ausnahmeSetzen(k0, "2026-10-06", "urlaub");
    const k2 = ausnahmeSetzen(k1, "2026-10-06", null);
    expect(tagVon(k2, "2026-10-06")).toEqual(tagVon(k0, "2026-10-06"));
    expect(tagVon(k0, "2026-10-06").art, "et l'original n'a pas bougé : la fonction est pure")
      .toBe("nach_vertrag");
  });

  it("la demi-journée laisse la moitié TRAVAILLÉE, et elle vient du contrat", () => {
    const k = ausnahmeSetzen(bau(), "2026-10-06", "krank", { halb: true });
    expect(tagVon(k, "2026-10-06").stunden).toBe(4);
    expect(tagVon(k, "2026-10-06").halb).toBe(true);
  });

  it("les cinq refus, chacun avec sa phrase", () => {
    const k = bau({ vorhandene: [VORHANDEN] });
    expect(() => ausnahmeSetzen(k, "2026-11-02", "urlaub"),
      "un jour hors du mois").toThrow(/Monat/);
    expect(() => ausnahmeSetzen(k, "2026-10-01", "urlaub"),
      "un jour saisi à la main n'est jamais écrasé").toThrow(/Hand/);
    expect(() => ausnahmeSetzen(k, "2026-10-03", "urlaub"),
      "un samedi ne porte pas d'exception").toThrow();
    expect(() => ausnahmeSetzen(k, "2026-10-06", "ferien"),
      "une exception inconnue ne se range pas en douce").toThrow();
    expect(() => ausnahmeSetzen(k, "2026-10-06", "unbezahlt"),
      "sans solde sans motif : refusé").toThrow();
    expect(() => ausnahmeSetzen(k, "2026-10-06", "sonstiges", { grund: "  " }),
      "un motif blanc n'est pas un motif").toThrow();
    expect(() => ausnahmeSetzen(bau({ konfigMa: {} }), "2026-10-06", "krank", { halb: true }),
      "la moitié d'un inconnu reste inconnue").toThrow();
  });

  it("L'ORDRE DES REFUS : la case d'abord, le motif ensuite", () => {
    // L'écran s'appuie sur cet ordre pour ne pas faire écrire un motif qu'il
    // refusera de toute façon : il fait un essai à blanc avec un motif de
    // convenance, et n'ouvre la question que si la CASE, elle, accepte. Si
    // cet ordre s'inversait un jour, l'écran redemanderait un motif pour
    // rien — et ce banc rougirait avant l'utilisateur.
    const k = bau({ vorhandene: [VORHANDEN] });
    expect(() => ausnahmeSetzen(k, "2026-10-01", "unbezahlt"),
      "une journée saisie à la main se refuse par ELLE, pas par le motif").toThrow(/Hand/);
    expect(() => ausnahmeSetzen(k, "2026-10-03", "unbezahlt"),
      "un samedi aussi").toThrow(/freier Tag/);
    // …et le motif de convenance ne fait passer que ce qui devait passer.
    expect(() => ausnahmeSetzen(k, "2026-10-01", "unbezahlt", { grund: "?" })).toThrow(/Hand/);
    expect(() => ausnahmeSetzen(k, "2026-10-06", "unbezahlt", { grund: "?" })).not.toThrow();
  });

  it("le motif n'est exigé que là où le NOM ne dit pas la raison", () => {
    expect(GRUND_PFLICHT).toEqual(["unbezahlt", "sonstiges"]);
    const k = ausnahmeSetzen(bau(), "2026-10-06", "unbezahlt", { grund: "Elternzeit-Tag" });
    expect(tagVon(k, "2026-10-06").grund).toBe("Elternzeit-Tag");
    // Urlaub, Krank et Feiertag se suffisent : aucun ne lève.
    for (const a of ["urlaub", "krank", "feiertag"]) {
      expect(() => ausnahmeSetzen(bau(), "2026-10-06", a), a).not.toThrow();
    }
    expect(AUSNAHME_ARTEN).toEqual(["urlaub", "krank", "unbezahlt", "feiertag", "sonstiges"]);
  });
});

// ============================================================
//  UNIT ④ — CE QUE LA VALIDATION POSERAIT, ET SON COMPTE
// ============================================================
describe("Z5 · UNIT ④ — une absence n'écrit rien, une journée pleine écrit sa source", () => {
  const monde = () => {
    let k = bau({ vorhandene: [VORHANDEN] });
    for (const d of KRANK) k = ausnahmeSetzen(k, d, "krank");
    return k;
  };

  it("13 journées neuves : 22 ouvrés − 2 fériés − 3 Urlaub − 3 Krank − 1 déjà saisi", () => {
    const e = eintraegeAus(monde());
    const neuf = e.filter((x) => x.bestehend == null);
    expect(neuf.length).toBe(13);
    expect(neuf.every((x) => x.stunden === 8)).toBe(true);
    expect(neuf.every((x) => x.quelle === "nach_vertrag")).toBe(true);
    expect(neuf.reduce((s, x) => s + x.stunden, 0)).toBe(104);
  });

  it("aucune ligne sur un férié, un Urlaub approuvé ou un Krank cliqué", () => {
    const dates = new Set(eintraegeAus(monde()).map((x) => x.datum));
    for (const d of [...FEIERTAGE, "2026-10-12", "2026-10-13", "2026-10-14", ...KRANK]) {
      expect(dates.has(d), `${d} ne doit écrire aucune heure de bureau`).toBe(false);
    }
  });

  it("l'écriture manuelle revient telle quelle, marquée `manuell`, avec son id", () => {
    const alt = eintraegeAus(monde()).find((x) => x.datum === "2026-10-01");
    expect(alt.quelle).toBe("manuell");
    expect(alt.bestehend).toBe("z5-e1");
    expect(alt.stunden).toBe(6.5);
    expect(alt.von).toBe("09:00");
  });

  it("une demi-journée écrit sa moitié, et dit qu'elle vient d'une exception", () => {
    const k = ausnahmeSetzen(bau(), "2026-10-06", "krank", { halb: true, grund: "" });
    const e = eintraegeAus(k).find((x) => x.datum === "2026-10-06");
    expect(e.stunden).toBe(4);
    expect(e.quelle).toBe("ausnahme");
  });

  it("la balance compte ce qu'il y a, sans rien fondre", () => {
    const b = kalenderBilanz(monde());
    expect(b).toMatchObject({ nachVertrag: 13, erfasst: 1, feiertage: 2, antraege: 3,
      ausnahmen: 3, frei: 9, stundenNeu: 104, stundenErfasst: 6.5, unbekannt: 0 });
  });

  it("les trois sources sont celles que la PORTE accepte, pas une liste parallèle", () => {
    expect(EINTRAG_QUELLEN).toBe(BUERO_QUELLEN);
    expect(BUERO_QUELLEN).toEqual(["nach_vertrag", "ausnahme", "manuell"]);
  });
});

// ============================================================
//  UNIT ④ bis — CE QU'UNE REPRISE CONSOMME, ET CE QU'ELLE NE CONSOMME PAS
//
//  Le piège coûte de l'argent et il est silencieux : une absence pleine
//  n'écrit RIEN, donc rien dans le magasin ne se souvient d'elle. Vider les
//  clics après la reprise ferait redevenir « nach Vertrag », à la seconde
//  même, les jours qu'on venait de déclarer absents — et la porte rouvrirait
//  sur eux.
// ============================================================
describe("Z5 · UNIT ④ bis — un clic d'absence n'est pas consommé par la reprise", () => {
  const KLICKS = { "2026-10-19": { art: "krank", halb: false, grund: "" },
    "2026-10-20": { art: "krank", halb: false, grund: "" },
    "2026-10-06": { art: "krank", halb: true, grund: "" } };

  it("seule la demi-journée ENTRÉE dans le magasin quitte la session", () => {
    const reste = klicksNachUebernahme(KLICKS, ["2026-10-06"]);
    expect(Object.keys(reste).sort()).toEqual(["2026-10-19", "2026-10-20"]);
  });

  it("une écriture qui a ÉCHOUÉ ne consomme rien : son clic tient", () => {
    expect(klicksNachUebernahme(KLICKS, [])).toEqual(KLICKS);
    expect(klicksNachUebernahme(KLICKS, new Set())).toEqual(KLICKS);
  });

  it("TÉMOIN — vider les clics rouvrirait la porte sur les jours d'absence", async () => {
    await sSet(BUERO_KEY, []);
    const rechnen = async (klicks) => {
      let k = kalenderVorschlag({ ma: SD.mitarbeiter[0], konfigMa: KONFIG, monat: MONAT,
        feiertage: FEIERTAGE, antraege: ANTRAEGE, vorhandene: await bueroRepository.liste() });
      for (const [d, a] of Object.entries(klicks)) k = ausnahmeSetzen(k, d, a.art, a);
      return eintraegeAus(k).filter((x) => x.bestehend == null);
    };
    const klicks = { "2026-10-19": { art: "krank", halb: false, grund: "" },
      "2026-10-20": { art: "krank", halb: false, grund: "" },
      "2026-10-21": { art: "krank", halb: false, grund: "" } };
    const geschrieben = new Set();
    for (const e of await rechnen(klicks)) {
      await bueroRepository.eintragen({ maId: e.maId, datum: e.datum, stunden: e.stunden,
        akteur: "Lohnbüro", quelle: e.quelle });
      geschrieben.add(e.datum);
    }
    // Ce que la règle rend : les trois clics de maladie ont survécu…
    const reste = klicksNachUebernahme(klicks, geschrieben);
    expect(Object.keys(reste).length, "aucune absence n'a été consommée").toBe(3);
    expect(await rechnen(reste), "…et un second tour n'a plus rien à poser").toEqual([]);
    // …alors que sans eux, trois journées de huit heures seraient proposées
    // sur trois jours de maladie. C'est la mesure du danger, pas une opinion.
    const ohne = await rechnen({});
    expect(ohne.map((e) => e.datum).sort(), "le témoin du piège")
      .toEqual(["2026-10-19", "2026-10-20", "2026-10-21"]);
    expect(ohne.every((e) => e.stunden === 8)).toBe(true);
  });
});

// ============================================================
//  UNIT ⑤ — LE CLAVIER
// ============================================================
describe("Z5 · UNIT ⑤ — le clavier se mesure par la case atteinte", () => {
  const k = bau();
  it("les flèches avancent d'un jour et d'une semaine", () => {
    expect(tastaturZiel(k, "2026-10-08", "ArrowRight")).toBe("2026-10-09");
    expect(tastaturZiel(k, "2026-10-08", "ArrowLeft")).toBe("2026-10-07");
    expect(tastaturZiel(k, "2026-10-08", "ArrowDown")).toBe("2026-10-15");
    expect(tastaturZiel(k, "2026-10-08", "ArrowUp")).toBe("2026-10-01");
  });
  it("le mois est une fin de course, jamais un anneau", () => {
    expect(tastaturZiel(k, "2026-10-01", "ArrowLeft")).toBe("2026-10-01");
    expect(tastaturZiel(k, "2026-10-31", "ArrowRight")).toBe("2026-10-31");
    expect(tastaturZiel(k, "2026-10-02", "ArrowUp"), "pas de saut au mois d'avant").toBe("2026-10-02");
  });
  it("une touche qui n'est pas une flèche ne déplace rien", () => {
    expect(tastaturZiel(k, "2026-10-08", "Enter")).toBe(null);
    expect(tastaturZiel(k, "2026-10-08", "Escape")).toBe(null);
  });
  it("sans repère, la première case sert de départ", () => {
    expect(tastaturZiel(k, "", "ArrowRight")).toBe("2026-10-01");
  });
});

// ============================================================
//  UNIT ⑥ — LES CINQ LANGUES DU VOCABULAIRE DES CASES
//
//  Ces mots passent par `tt()` sur une EXPRESSION : le garde i18n.coverage
//  ne les voit pas. Sans ce contrôle-ci, un écran entier resterait allemand
//  sans qu'aucun banc ne rougisse.
// ============================================================
describe("Z5 · UNIT ⑥ — chaque mot d'une case existe dans les cinq langues", () => {
  const LANGUES = ["fr", "en", "tr", "pl", "ro"];
  const MOTS = [...new Set([...Object.values(ART_LABEL), ...Object.values(QUELLE_LABEL)])]
    .filter(Boolean);

  it("les mots sont ceux du catalogue, et la légende n'en invente pas", () => {
    expect(MOTS.length).toBeGreaterThan(10);
    for (const a of LEGENDE) expect(ART_LABEL[a], a).toBeTruthy();
    expect(LEGENDE.includes("frei"), "un jour non ouvré n'est pas un état qu'on choisit").toBe(false);
  });

  it("aucun mot ne reste allemand dans les cinq langues", () => {
    const manque = [];
    for (const l of LANGUES) {
      for (const m of MOTS) {
        const t = ttFor(l, m);
        if (!t || t === m) manque.push(`${l} · ${m}`);
      }
    }
    expect(manque, "un mot qui reste allemand ne se corrige pas : on ne le voit pas").toEqual([]);
  });
});

// ============================================================
//  KETTE ① — L'ÉGALITÉ : DEUX CHEMINS, UNE SEULE VÉRITÉ
// ============================================================
describe("Z5 · KETTE ① — le calendrier et la saisie jour par jour disent la même chose", () => {
  /** Le monde du CALENDRIER : la proposition, trois Krank cliqués, la
   *  validation posée par la porte d'hier. */
  async function parKalender() {
    await sSet(BUERO_KEY, [VORHANDEN]);
    let k = kalenderVorschlag({ ma: SD.mitarbeiter[0], konfigMa: KONFIG, monat: MONAT,
      feiertage: FEIERTAGE, antraege: ANTRAEGE, vorhandene: await bueroRepository.liste() });
    for (const d of KRANK) k = ausnahmeSetzen(k, d, "krank");
    for (const e of eintraegeAus(k).filter((x) => x.bestehend == null)) {
      await bueroRepository.eintragen({ maId: e.maId, datum: e.datum, von: e.von, bis: e.bis,
        stunden: e.stunden, notiz: e.notiz, akteur: "Lohnbüro", quelle: e.quelle });
    }
    await bueroRepository.monatPruefen(MONAT, "Lohnbüro");
    return bueroRepository.liste();
  }

  /** Le monde D'HIER : le Lohn-Manager saisit les treize mêmes journées à la
   *  main, une par une, comme « Büro-Tag erfassen » le fait depuis toujours. */
  async function parHand(tage) {
    await sSet(BUERO_KEY, [VORHANDEN]);
    for (const d of tage) {
      await bueroRepository.eintragen({ maId: MA, datum: d, stunden: 8, akteur: "Lohnbüro" });
    }
    await bueroRepository.monatPruefen(MONAT, "Lohnbüro");
    return bueroRepository.liste();
  }

  /** La forme COMPARABLE d'une écriture : ni son id (tiré au sort), ni son
   *  instant (il n'est pas le même), ni sa source (elle DOIT différer — c'est
   *  tout l'objet de la clause : la source est visible). */
  const vergleichbar = (l) => l.map((e) => ({ maId: e.maId, datum: e.datum, von: e.von || "",
    bis: e.bis || "", stunden: e.stunden, notiz: e.notiz || "", akteur: e.akteur,
    geprueft: !!e.geprueft }))
    .sort((a, b) => a.datum.localeCompare(b.datum));

  it("le même state:buero, à la source près", async () => {
    const kal = await parKalender();
    const tage = kal.filter((e) => e.id !== VORHANDEN.id).map((e) => e.datum);
    expect(tage.length, "treize journées neuves").toBe(13);
    const hand = await parHand(tage);
    expect(vergleichbar(kal)).toEqual(vergleichbar(hand));
  });

  it("la SOURCE, elle, se lit — et c'est ce que la clause 227 demande", async () => {
    const kal = await parKalender();
    const neuf = kal.filter((e) => e.id !== VORHANDEN.id);
    expect(neuf.every((e) => e.quelle === "nach_vertrag")).toBe(true);
    const tage = neuf.map((e) => e.datum);
    const hand = (await parHand(tage)).filter((e) => e.id !== VORHANDEN.id);
    expect(hand.every((e) => e.quelle === undefined),
      "une écriture d'hier ne porte pas de source, et on ne lui en invente pas").toBe(true);
  });

  it("le même Nachweis : mêmes journées, mêmes heures, mêmes catégories", async () => {
    const kats = (buero) => kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0],
      antraege: ANTRAEGE, schulungen: [], buero, stundenProTag: 8,
      feiertage: FEIERTAGE, einsaetze: [] });
    const kal = await parKalender();
    const tage = kal.filter((e) => e.id !== VORHANDEN.id).map((e) => e.datum);
    const hand = await parHand(tage);
    expect(kats(kal)).toEqual(kats(hand));
    const k = kats(kal);
    expect(k.filter((x) => x.kuerzel === "Büro").length, "13 journées neuves + celle d'avant").toBe(14);
    expect(k.filter((x) => x.kuerzel === "Urlaub").length, "les trois jours approuvés").toBe(3);
    expect(k.filter((x) => x.kuerzel === "Feiertag").length, "les deux fériés du bureau").toBe(2);
  });

  it("l'AZK ne change pas de méthode : même Soll, même Abbau, même solde", async () => {
    const azk = (buero) => nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: [],
      kategorien: kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0], antraege: ANTRAEGE,
        schulungen: [], buero, stundenProTag: 8, feiertage: FEIERTAGE, einsaetze: [] }),
      sollStunden: 168, azkVormonat: 0 }).azk;
    const kal = await parKalender();
    const tage = kal.filter((e) => e.id !== VORHANDEN.id).map((e) => e.datum);
    const hand = await parHand(tage);
    expect(azk(kal)).toEqual(azk(hand));
    expect(azk(kal).soll, "le Soll du bureau reste celui qu'on lui donne").toBe(168);
  });

  it("l'Urlaub n'est compté qu'UNE fois — c'est le n°143, et il tient", async () => {
    const kal = await parKalender();
    for (const d of ["2026-10-12", "2026-10-13", "2026-10-14"]) {
      expect(kal.some((e) => e.datum === d),
        `${d} : une heure de bureau sur un congé approuvé le paierait deux fois`).toBe(false);
    }
  });
});

// ============================================================
//  KETTE ② — LES REFUS DE LA PORTE D'HIER TIENNENT
// ============================================================
describe("Z5 · KETTE ② — le mois clos refuse, et la main n'est jamais écrasée", () => {
  it("un mois clos refuse la reprise, et il NOMME sa cause", async () => {
    await sSet(BUERO_ABSCHLUSS_KEY, { [MONAT]: { monat: MONAT, status: "geschlossen",
      von: "Lohnbüro", ts: "2026-11-01T06:00:00.000Z" } });
    let tombe = null;
    try {
      await bueroRepository.eintragen({ maId: MA, datum: "2026-10-06", stunden: 8,
        akteur: "Lohnbüro", quelle: "nach_vertrag" });
    } catch (e) { tombe = e.message; }
    expect(tombe, "le verrou du bureau parle").toMatch(/2026-10/);
    expect(await bueroRepository.liste(), "et rien n'est entré").toEqual([]);
  });

  it("une source inconnue ne se range pas en douce dans le magasin", async () => {
    await expect(bueroRepository.eintragen({ maId: MA, datum: "2026-10-06", stunden: 8,
      akteur: "Lohnbüro", quelle: "irgendwoher" })).rejects.toThrow();
  });

  it("un second passage n'ajoute rien : la journée d'avant tient sa case", async () => {
    await sSet(BUERO_KEY, [VORHANDEN]);
    const rechnen = async () => {
      const k = kalenderVorschlag({ ma: SD.mitarbeiter[0], konfigMa: KONFIG, monat: MONAT,
        feiertage: FEIERTAGE, antraege: ANTRAEGE, vorhandene: await bueroRepository.liste() });
      return eintraegeAus(k).filter((x) => x.bestehend == null);
    };
    for (const e of await rechnen()) {
      await bueroRepository.eintragen({ maId: e.maId, datum: e.datum, stunden: e.stunden,
        akteur: "Lohnbüro", quelle: e.quelle });
    }
    const nach = await bueroRepository.liste();
    expect(await rechnen(), "le second tour n'a plus rien à poser").toEqual([]);
    expect((await bueroRepository.liste()).length).toBe(nach.length);
    const premier = nach.find((e) => e.datum === "2026-10-01");
    expect(premier.id, "la journée saisie à la main est restée la même").toBe("z5-e1");
    expect(premier.stunden).toBe(6.5);
    expect(nach.filter((e) => e.datum === "2026-10-01").length, "et elle est seule sur sa case").toBe(1);
  });

  it("les journées reprises naissent NON validées — rien ne compte avant la prüfung", async () => {
    await sSet(BUERO_KEY, []);
    const e = await bueroRepository.eintragen({ maId: MA, datum: "2026-10-06", stunden: 8,
      akteur: "Lohnbüro", quelle: "nach_vertrag" });
    expect(e.geprueft, "la validation reste un geste à part").toBeUndefined();
    expect(bueroLohnMonat(await bueroRepository.liste(), SD, MONAT, {})[MA].stunden,
      "et la paie ne les compte pas encore").toBe(0);
  });
});

// ============================================================
//  KETTE ③ — L'ÉCRAN : CE QU'IL MONTRE, ET CE QU'IL REFUSE EN LE DISANT
// ============================================================
// `null` DIT « la lecture n'a rien rendu ». Il ne peut pas être `undefined` :
// une valeur absente réveillerait le paramètre par défaut, et le banc
// mesurerait alors le monde qu'il croyait avoir retiré.
const rendre = (props = {}, antraege = ANTRAEGE) => {
  if (antraege !== null) queryClient.setQueryData(["antraege", "lohn"], antraege);
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <BueroKalender monat={MONAT} sd={SD} bkonfig={{ [MA]: KONFIG }} liste={[VORHANDEN]}
        geschlossen={false} darfBuchen toast={null} wer="Lohnbüro" {...props} />
    </QueryClientProvider>,
  );
};

describe("Z5 · KETTE ③ — l'écran", () => {
  it("il s'ouvre sur la seule personne qui a des Konditionen, et dessine le mois", () => {
    const html = rendre();
    expect(html).toContain("bk-gitter");
    expect((html.match(/class="bk-tag[ "]/g) || []).length, "31 cases").toBe(31);
    expect(html, "la phrase qui dit le geste").toContain("NICHT da war");
    expect(html, "la journée déjà saisie se lit").toMatch(/6[.,]5/);
    expect(html, "et les trois jours d'Urlaub approuvé apparaissent sans clic")
      .toContain('data-quelle="antrag"');
  });

  it("UN STATUT SE LIT DANS SA PASTILLE — jamais dans la classe d'un bouton", () => {
    const html = rendre();
    const boutons = html.match(/<button[^>]*class="bk-tag[^"]*"/g) || [];
    expect(boutons.length).toBe(31);
    for (const b of boutons) {
      for (const ton of ["green", "amber", "red", "blue", "slate"]) {
        expect(b.includes(ton), `une case ne porte pas le ton « ${ton} » : ${b}`).toBe(false);
      }
    }
    expect(html, "le ton vit dans la pastille").toContain('class="wchip green"');
  });

  it("chaque case verrouillée DIT pourquoi — aucun refus muet (S38)", () => {
    const html = rendre();
    const sans = (html.match(/<button[^>]*class="bk-tag[^"]*"[^>]*disabled[^>]*>/g) || [])
      .filter((b) => !/title="[^"]+"/.test(b));
    expect(sans, "un contrôle désactivé sans motif").toEqual([]);
  });

  it("le mois clos : la porte est fermée et elle s'explique", () => {
    const html = rendre({ geschlossen: true });
    expect(html).toContain("geschlossen");
    expect(html).toMatch(/<button[^>]*class="btn-prim"[^>]*disabled/);
  });

  it("sans droit d'écrire, la porte se ferme en nommant le profil", () => {
    const html = rendre({ darfBuchen: false });
    expect(html).toContain("Lohnbuchhaltung");
    expect(html).toMatch(/<button[^>]*class="btn-prim"[^>]*disabled/);
  });

  it("`null` ≠ `[]` — Anträge non lus : aucune grille, et la raison écrite", () => {
    const html = rendre({}, null);
    expect(html, "on ne dessine pas un mois qu'on ne sait pas lire").not.toContain("bk-gitter");
    // L'état vide DIT pourquoi il est vide (charte 4C, `.empty-grund`), et il
    // n'offre aucune porte : sans grille, il n'y a rien à reprendre.
    expect(html).toContain("empty-grund");
    expect(html).toContain("doppelt");
    expect(html, "pas de porte sans mois").not.toContain('class="btn-prim"');
    // TÉMOIN POSITIF : avec une liste VIDE — une vraie lecture qui ne rend
    // rien — la grille se dessine. Le banc distingue donc bien « refusé » de
    // « aucun », et il ne serait pas vert par simple absence de rendu.
    expect(rendre({}, [])).toContain("bk-gitter");
  });

  it("`null` ≠ `[]` — les Büro-Tage non lus : aucune grille, et la raison écrite", () => {
    // LE SECOND PIÈGE DE LA MÊME FAMILLE, et le plus cher. Une liste vide lue
    // comme « rien n'est saisi » ferait reposer une journée PAR-DESSUS celle
    // qui existe : le mois porterait deux fois les mêmes heures.
    const html = rendre({ liste: null });
    expect(html, "on ne dessine pas un mois dont on ignore ce qu'il porte déjà")
      .not.toContain("bk-gitter");
    expect(html).toContain("empty-grund");
    expect(html).toContain("doppelt geschrieben");
    expect(html, "pas de porte sans mois").not.toContain('class="btn-prim"');
    // TÉMOIN POSITIF : une VRAIE lecture qui ne rend rien dessine la grille —
    // le banc distingue donc « pas encore lu » de « aucune écriture ».
    const vide = rendre({ liste: [] });
    expect(vide).toContain("bk-gitter");
    expect(vide, "et les 22 jours ouvrés y sont proposés").toMatch(/Monat übernehmen/);
  });

  it("un jour d'absence EXPLIQUE ses zéro heures au lieu de les laisser deviner", () => {
    const html = rendre();
    const feier = (html.match(/<button[^>]*data-datum="2026-10-05"[^>]*>/) || [])[0] || "";
    expect(feier, "un férié à « 0 h » sans un mot laisserait croire qu'il n'est pas payé")
      .toMatch(/title="[^"]*Abwesenheit[^"]*"/);
    expect(feier, "…et il reste cliquable : ce n'est pas un refus").not.toContain("disabled");
  });

  it("sans règle de contrat, l'écran le dit et ne propose aucun 8", () => {
    const html = rendre({ bkonfig: { [MA]: { modus: "stunden" } } });
    expect(html).toContain("bk-warn");
    expect(html).toContain("Soll fehlt");
    expect(html).toMatch(/<button[^>]*class="btn-prim"[^>]*disabled/);
  });

  it("la légende nomme les sept états, et la balance ne fond rien", () => {
    const html = rendre();
    expect(html).toContain("bk-legende");
    expect((html.match(/class="bk-lg"/g) || []).length).toBe(LEGENDE.length);
    expect(html).toContain("bk-summe");
  });

  it("la grille porte le clavier, pas ses cases désactivées", () => {
    const html = rendre();
    expect(html, "une case de week-end ne peut pas recevoir le focus")
      .toMatch(/class="bk-gitter"[^>]*tabindex="0"|tabindex="0"[^>]*class="bk-gitter"/);
  });
});

// ============================================================
//  KETTE ④ — LA FEUILLE : CE QUE LA CASCADE REND VRAIMENT
// ============================================================
describe("Z5 · KETTE ④ — le bloc de styles, résolu à 375 et à 1280 px", () => {
  const r = resolveur(css);
  const HTML = { tag: "html", classes: [], attrs: {} };
  const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
  const wurzel = (thema) => (thema === "dunkel" ? HTML_D : HTML);
  /** Une mesure : la racine du thème, puis la chaîne d'ancêtres. */
  const messen = (thema, breite, ...pile) => r.rechnen([wurzel(thema), ...pile], { breite, thema });
  const el = (tag, ...classes) => ({ tag, classes, attrs: {} });
  // Le bloc CSS commence à sa PREMIÈRE règle : découper au milieu du grand
  // commentaire d'en-tête laisserait son texte dans ce qu'on parcourt, et
  // `ohneKommentare` ne peut fermer un commentaire dont il n'a pas l'ouverture.
  const BLOC = (() => {
    const a = css.indexOf(".bk{display:flex");
    const z = css.indexOf("---- fin ANKER-Z5-BUEROKALENDER ----");
    expect(css.indexOf("== ANKER-Z5-BUEROKALENDER =="), "l'ancre d'ouverture").toBeGreaterThan(0);
    expect(a, "la première règle du bloc").toBeGreaterThan(0);
    expect(z, "l'ancre de fermeture").toBeGreaterThan(a);
    return css.slice(a, z);
  })();

  it("aucune couleur écrite en dur : tout vient d'un jeton", () => {
    const fautes = [];
    for (const regle of ohneKommentare(BLOC).split("}")) {
      for (const d of regle.split("{").pop().split(";")) {
        const v = d.split(":").slice(1).join(":");
        if (HEX_SEUL.test(v) || /\brgba?\(/.test(v)) fautes.push(d.trim());
      }
    }
    expect(fautes).toEqual([]);
  });

  it("TÉMOIN POSITIF · le détecteur sait dire non", () => {
    const faux = ".x{color:#A2332F}";
    const trouve = [];
    for (const d of faux.split("{").pop().replace("}", "").split(";")) {
      if (HEX_SEUL.test(d.split(":").slice(1).join(":"))) trouve.push(d);
    }
    expect(trouve.length, "sans ce témoin, un détecteur muet serait vert").toBe(1);
  });

  it("aucun !important neuf dans ce bloc", () => {
    expect((ohneKommentare(BLOC).match(/!important/g) || []).length).toBe(0);
  });

  it("ORDINATEUR — sept colonnes, et la case respire", () => {
    const g = messen("hell", 1280, el("div", "bk"), el("div", "bk-gitter"));
    expect(r.wert(g, "grid-template-columns", "hell")).toContain("repeat(7");
    const t = messen("hell", 1280, el("div", "bk"), el("div", "bk-gitter"), el("button", "bk-tag"));
    expect(r.px(t, "min-height", "hell")).toBe(84);
    expect(r.wert(t, "flex-direction", "hell")).toBe("column");
  });

  it("TÉLÉPHONE — UNE colonne, cible 44 px, et les cases vides disparaissent", () => {
    const g = messen("hell", 375, el("div", "bk"), el("div", "bk-gitter"));
    expect(r.wert(g, "grid-template-columns", "hell")).toBe("minmax(0,1fr)");
    const t = messen("hell", 375, el("div", "bk"), el("div", "bk-gitter"), el("button", "bk-tag"));
    expect(r.px(t, "min-height", "hell"), "--tap vaut 44").toBe(44);
    expect(r.wert(t, "flex-direction", "hell"), "la case se couche pour tenir sur une ligne").toBe("row");
    const l = messen("hell", 375, el("div", "bk-gitter"), el("span", "bk-luecke"));
    expect(r.wert(l, "display", "hell")).toBe("none");
    const w = messen("hell", 375, el("div", "bk"), el("div", "bk-wtage"));
    expect(r.wert(w, "display", "hell"), "l'en-tête des sept jours n'a plus de sens").toBe("none");
    const wt = messen("hell", 375, el("button", "bk-tag"), el("span", "bk-tag-wt"));
    expect(r.wert(wt, "display", "hell"), "…et chaque case porte alors le sien").toBe("inline");
    // …alors qu'au bureau c'est l'inverse, sinon le jour serait écrit deux fois.
    const wtB = messen("hell", 1280, el("button", "bk-tag"), el("span", "bk-tag-wt"));
    expect(r.wert(wtB, "display", "hell")).toBe("none");
  });

  it("AUCUN DÉFILEMENT HORIZONTAL : chaque colonne peut rétrécir", () => {
    for (const breite of [375, 768, 1280]) {
      const g = messen("hell", breite, el("div", "bk"), el("div", "bk-gitter"));
      expect(r.wert(g, "grid-template-columns", "hell"), `${breite} px`).toContain("minmax(0,1fr)");
      expect(r.px(messen("hell", breite, el("div", "bk")), "min-width", "hell")).toBe(0);
      expect(r.px(messen("hell", breite, el("div", "bk"), el("div", "bk-gitter"),
        el("button", "bk-tag")), "min-width", "hell")).toBe(0);
    }
  });

  it("LES DEUX THÈMES — la case et son avertissement changent avec le thème", () => {
    for (const thema of ["hell", "dunkel"]) {
      const t = messen(thema, 1280, el("button", "bk-tag"));
      expect(r.wert(t, "background", thema), thema).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(r.wert(t, "color", thema), thema).toMatch(/^#[0-9A-Fa-f]{6}$/);
      const w = messen(thema, 1280, el("div", "bk-warn"));
      expect(r.wert(w, "background", thema), thema).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(r.wert(w, "color", thema), thema).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
    // Les deux thèmes ne rendent pas la MÊME surface : une règle qui écrirait
    // sa couleur en dur donnerait deux fois la même, et le sombre ne
    // l'atteindrait jamais — c'est exactement le défaut du sweep du 29.09.
    const clair = r.wert(messen("hell", 1280, el("button", "bk-tag")), "background", "hell");
    const sombre = r.wert(messen("dunkel", 1280, el("button", "bk-tag")), "background", "dunkel");
    expect(clair).not.toBe(sombre);
  });

  it("LA LISIBILITÉ DE L'AVERTISSEMENT EST MESURÉE, pas supposée", () => {
    for (const thema of ["hell", "dunkel"]) {
      const w = messen(thema, 1280, el("div", "bk-warn"));
      const fond = r.wert(w, "background", thema);
      const encre = r.wert(w, "color", thema);
      expect(kontrast(fond, encre), `.bk-warn en ${thema}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("LE FOCUS EST VISIBLE — sur la grille comme sur la case", () => {
    const reg = r.regeln().filter((x) => x.selektoren.some((s) => s.includes(".bk-")));
    const anneau = reg.filter((x) => x.decls.some((d) => d.prop === "outline" && d.value.includes("var(--fokus)")));
    expect(anneau.length, "aucun anneau de focus").toBeGreaterThanOrEqual(2);
    for (const x of reg) {
      for (const d of x.decls) {
        expect(d.prop === "outline" && d.value.trim() === "none",
          `outline:none sans remplacement sur ${x.selektoren.join(",")}`).toBe(false);
      }
    }
  });

  it("chaque classe écrite par l'écran existe dans la feuille", () => {
    const KLASSEN = ["bk", "bk-kopf", "bk-kopf-t", "bk-kopf-s", "bk-kopf-a", "bk-ma",
      "bk-werkzeug", "bk-wz-t", "bk-warn", "bk-wtage", "bk-wtag", "bk-gitter", "bk-luecke",
      "bk-tag", "bk-frei", "bk-geklickt", "bk-ohne-soll", "bk-fokus", "bk-tag-kopf",
      "bk-tag-wt", "bk-tag-n", "bk-tag-frei", "bk-tag-std", "bk-tag-q",
      "bk-legende", "bk-lg", "bk-summe", "bk-sz", "bk-hinweis"];
    const manque = KLASSEN.filter((k) => !new RegExp(`\\.${k}(?![\\w-])`).test(css));
    expect(manque, "une classe inconnue n'obtient rien, sans erreur et sans trace").toEqual([]);
  });
});

// ============================================================
//  KETTE ⑤ — LES ANCRES (clause 232 du Wortlaut, 29.09.2026)
//
//  « chaque écran livré entre dans le registre des 191 pages avec ses ancres
//  et sa recette ». Une classe habille et se refait au premier coup de
//  peinture ; un texte se traduit en cinq langues ; ni l'une ni l'autre ne
//  tient une recette. L'ancre, elle, ne change que si le geste change.
//
//  CE BANC EXISTE PARCE QU'UNE ANCRE RETIRÉE NE SE VOIT NULLE PART. Elle ne
//  casse aucun rendu, aucun style, aucun banc de logique : la recette du
//  registre rougirait un mois plus tard, sur le staging, et personne ne
//  saurait quel commit l'a emportée.
// ============================================================
const ankerVon = (html) => new Set([...html.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]));

describe("Z5 · KETTE ⑤ — chaque zone et chaque geste porte son ancre stable", () => {
  /** Les zones et les gestes du plein écran, nommés un par un. Cette liste
   *  EST la recette du registre : ce qui n'y est pas ne se joue pas. */
  const ZONEN = ["bk", "bk-kopf", "bk-werkzeug", "bk-wochentage", "bk-gitter",
    "bk-legende", "bk-summe", "bk-summe-vertrag", "bk-summe-erfasst",
    "bk-summe-abwesend", "bk-summe-stunden", "bk-aktionen", "bk-hinweis",
    "bk-hinweis-abwesenheit"];
  const GESTEN = ["bk-mitarbeiter", "bk-art-urlaub", "bk-art-krank", "bk-art-unbezahlt",
    "bk-art-feiertag", "bk-art-sonstiges", "bk-halb", "bk-zuruecknehmen", "bk-uebernehmen"];

  it("les quatorze zones et les neuf gestes sont là, au nom près", () => {
    const anker = ankerVon(rendre());
    expect([...ZONEN, ...GESTEN].filter((a) => !anker.has(a)),
      "une ancre qui manque, c'est une recette qui ne se joue plus").toEqual([]);
  });

  it("TÉMOIN POSITIF · le détecteur sait dire non", () => {
    const anker = ankerVon('<div class="bk"><button data-anker="bk-uebernehmen">x</button></div>');
    expect(anker.has("bk-uebernehmen")).toBe(true);
    expect(["bk-gitter", "bk-summe"].filter((a) => !anker.has(a)).length,
      "sans ce témoin, un détecteur muet serait vert").toBe(2);
  });

  it("chaque case porte SA date : une recette nomme le jour, pas un rang", () => {
    const anker = ankerVon(rendre());
    const cases = [...anker].filter((a) => a.startsWith("bk-tag-"));
    expect(cases.length, "31 cases, 31 ancres").toBe(31);
    expect(anker.has("bk-tag-2026-10-01"), "le jour déjà saisi à la main").toBe(true);
    expect(anker.has("bk-tag-2026-10-05"), "le premier férié").toBe(true);
    expect(anker.has("bk-tag-2026-10-12"), "le premier jour d'Urlaub approuvé").toBe(true);
    expect(anker.has("bk-tag-2026-10-31"), "le dernier jour du mois").toBe(true);
    // Et chaque ancre de case est portée par le bouton qui porte sa date :
    // deux repères sur un même élément, jamais deux éléments pour un repère.
    const b = (rendre().match(/<button[^>]*data-datum="2026-10-06"[^>]*>/) || [])[0] || "";
    expect(b).toContain('data-anker="bk-tag-2026-10-06"');
  });

  it("chaque case de la légende porte son art", () => {
    const anker = ankerVon(rendre());
    expect(LEGENDE.filter((a) => !anker.has("bk-lg-" + a))).toEqual([]);
  });

  it("les états vides et les avertissements portent aussi leur ancre", () => {
    expect(ankerVon(rendre({}, null)).has("bk-leer-antraege"),
      "Anträge non lus : l'état vide se vise").toBe(true);
    expect(ankerVon(rendre({ liste: null })).has("bk-leer-eintraege"),
      "Büro-Tage non lus : l'état vide se vise aussi").toBe(true);
    expect(ankerVon(rendre({ sd: { mitarbeiter: [], zuschlaege: { feiertage: [] } }, bkonfig: {} }))
      .has("bk-leer-mitarbeiter"), "aucune personne choisie").toBe(true);
    expect(ankerVon(rendre({ bkonfig: { [MA]: { modus: "stunden" } } })).has("bk-fehlt-soll_pro_tag"),
      "le contrat muet nomme son manque, et ce manque se vise").toBe(true);
  });

  it("la phrase qui dit qu'un clic d'absence n'est PAS enregistré existe, en cinq langues", () => {
    const html = rendre();
    expect(html).toContain('data-anker="bk-hinweis-abwesenheit"');
    expect(html, "elle dit d'où vient une absence sur le bulletin").toMatch(/Antrag|Feiertagsliste/);
    const phrase = "Ein Klick auf eine Abwesenheit wird nicht gespeichert — er verhindert nur eine "
      + "Bürostunde. Als Urlaub, Krank oder Feiertag erscheint der Tag nur über einen genehmigten "
      + "Antrag oder die Feiertagsliste.";
    for (const l of ["fr", "en", "tr", "pl", "ro"]) {
      const t = ttFor(l, phrase);
      expect(t && t !== phrase, `${l} : la phrase reste allemande`).toBe(true);
    }
  });
});
