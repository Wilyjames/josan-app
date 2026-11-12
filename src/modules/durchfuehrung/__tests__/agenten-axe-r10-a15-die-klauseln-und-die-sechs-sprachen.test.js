// ============================================================
//  R10 · BATTERIE V10 — A15 (ses clauses du Wortlaut, une par une),
//  A8 (les six langues), A9 (la part de l'écran jouable en mémoire),
//  et le TRANSVERSAL : intégrité et cascades, frontières nommées.
//  Joué en machine le 03.09.2026, magasin en mémoire.
//
//  LES CLAUSES, VERBATIM À LA SOURCE (docs/ANFORDERUNGEN-WORTLAUT.md) :
//
//  (109) l.1581 — « Dans le projet, la ligne IST (h) par fonction est
//        ÉDITABLE : le plan propose (valeur automatique en filigrane), la
//        réalité corrige — une valeur saisie remplace celle du plan pour CE
//        code (budget consommé et candidats Nachtrag suivent la valeur
//        corrigée) ; champ vidé = retour à l'automatique. »
//
//  (116) l.1675 — « un Schicht storniert ou supprimé emporte TOUT ce qui le
//        concerne, dans TOUTE l'app, y compris chez le Mitarbeiter. »
//
//  (132) l.2190 — « L'empreinte d'une Schicht valait
//        date|heure|Baustelle|Treffpunkt. Deux trous, en sens opposés. […]
//        La fonction entre dans l'empreinte, et toute comparaison passe
//        désormais par gleicherFingerprint, qui normalise des deux côtés. »
//
//  (135) l.2226 — « Motif obligatoire et canal enregistré, vérifiés là où le
//        retour prend effet (validieren), pas seulement à l'écran. […] Sur
//        une Schicht à VENIR, rien ne change — le Mitarbeiter peut encore
//        répondre lui-même, personne n'écrit à sa place. »
//
//  (136) l.2235, §5.2 — « on pouvait retourner un constat de Durchführung
//        dans un mois FERMÉ ET PAYÉ, sans profil, sans motif, sans trace. […]
//        Désormais : profil autorisé, motif obligatoire, entrée au Verlauf
//        sous son nom (“späte Korrektur” / “Nachtrag nötig”), et “Alle als
//        durchgeführt” saute ces Schichten EN LE DISANT. »
//
//  (137) l.2256, §11.1 — « le balayage groupé des cloches réglées. Il ne juge
//        QUE les familles dont il sait lire la condition de clôture, et il DIT
//        combien il en a laissées. »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { durchfuehrungRepository, korrekturKontext } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { statusWirkung, istEinsatz } from "../../../lib/lohn.js";
import { DURCH_KEY, dwKey, DURCH_META, durchMeta, AUSFALL_GRUENDE, grundLabel,
  istAbgesagt, arbeitsliste } from "../logic.js";
import { AMPEL_WORT, KORREKTUR_WORT, abschlussAmpel, korrekturPruefen } from "../abschluss.js";
import { KONTROLL_STATUS, kontrollStatus } from "../kontrolle.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// 03.09 (17 h 30) : la source du depot, lue pour prouver que les parties fixes
// de la cloche sont bien des CLEFS de tt() et non des morceaux colles.
const REPO_SRC = readFileSync(fileURLToPath(new URL("../repository.js", import.meta.url)), "utf8");

const TAG = "31.08-06.09.26";
const MONTAG = new Date(2026, 7, 31);
const SCHICHT = "b0:t3:p0";
const MA = "MA-R10-WORT";
const basis = { tag: TAG, name: "Marek Kowal", maId: MA, schichtKey: SCHICHT,
  akteur: "Einsatzleitung", baustelle: "R10-BAU-WORT", datumLabel: "Do 03.09.26",
  schichtDatum: "2026-09-03" };

const spuren = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");
const meineGlocken = async () =>
  (await notificationsRepository.list({ art: "ma", id: MA }) || [])
    .filter((n) => n && n.id === `durchfuehrung:${TAG}:${SCHICHT}`);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  A15 — LES SIX CLAUSES, UNE PAR UNE.
// ------------------------------------------------------------
describe("R10 · A15 — les clauses du Wortlaut, jouées une par une", () => {
  it("(109) l'Ist REMPLACE le plan, et le champ vidé rend la main à l'automatique", () => {
    const e = { id: "e1", name: "Marek Kowal", von: "07:00", bis: "15:00", net: 450 };
    // une valeur saisie remplace celle du plan
    const mit = istEinsatz(e, { st: "ok", von: "08:00", bis: "14:00" });
    expect(mit.ist).toBe(true);
    expect(mit.e.von).toBe("08:00");
    expect(mit.e.net).toBe(330);
    // champ vidé = retour à l'automatique (le plan)
    for (const leer of [null, {}, { st: "ok", von: "", bis: "" },
      { st: "ok", von: "08:00", bis: "" }]) {
      const ohne = istEinsatz(e, leer);
      expect(ohne.ist, "un relevé incomplet ne remplace rien").toBe(false);
      expect(ohne.e.net).toBe(450);
    }
    // et un relevé qui n'est pas arbitré « ok » ne remplace pas non plus
    expect(istEinsatz(e, { st: "streit", von: "08:00", bis: "14:00" }).ist).toBe(false);
  });

  it("(116) STORNIERT = STORNIERT PARTOUT : cinq canaux fermés, zéro exception", () => {
    const w = statusWirkung("Storniert");
    expect([w.zaehlt, w.lohn, w.zuschl, w.fuel, w.pending]).toEqual([false, false, false, false, false]);
    expect(istAbgesagt({ status: "Storniert" }), "et la Schicht quitte la liste").toBe(true);
    const liste = arbeitsliste({ monday: MONTAG, tag: TAG }, {},
      new Date(2026, 8, 7), [{ name: "Marek Kowal", block: 0, tag: 3, pi: 0,
        von: "07:00", bis: "15:00", status: "Storniert" }]);
    expect(liste, "y compris chez celui qui devait la constater").toHaveLength(0);
  });

  it("(132) la VIRGULE et la FONCTION survivent au passage par le module", async () => {
    // La fonction : elle voyage avec la ligne de travail, elle n'est pas perdue.
    const liste = arbeitsliste({ monday: MONTAG, tag: TAG }, {}, new Date(2026, 8, 7),
      [{ name: "Marek Kowal", funktion: "100 SI", block: 0, tag: 3, pi: 0,
        von: "07:00", bis: "15:00", status: "" }]);
    expect(liste[0].funktion, "la fonction entre dans ce que l'on constate").toBe("100 SI");
    // La virgule : 6,25 h ne devient ni 6 ni 7 en traversant la Durchführung.
    const { e } = istEinsatz({ von: "07:00", bis: "15:00", net: 450 },
      { st: "ok", von: "07:00", bis: "13:45" });
    expect(e.net / 60).toBeCloseTo(6.25, 4);
  });

  it("(135) après la Schicht, c'est quelqu'un d'AUTRE qui écrit — et cela se voit", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    const S = await sGet(DURCH_KEY, {});
    const rec = S[dwKey(TAG, basis.name)].schichten[SCHICHT];
    // l'auteur est l'Einsatzplanung ; le Mitarbeiter est le SUJET, pas l'auteur
    expect(rec.akteur).toBe("Einsatzleitung");
    expect(rec.maId).toBe(MA);
    expect(rec.akteur).not.toBe(basis.name);
    // et le canal du constat est ENREGISTRÉ dans la référence (semaine, jour,
    // chantier) : six mois plus tard, on sait de quoi on parlait.
    const [e] = await spuren();
    expect(e.ref.schichtDatum).toBe("2026-09-03");
    expect(e.details.baustelle).toBe("R10-BAU-WORT");
  });

  it("(136) §5.2 — les trois exigences tiennent ENSEMBLE sur un mois fermé", async () => {
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "le propriétaire",
      rolle: "master", schnappschuss: {}, notiz: "R10 · banc du Wortlaut" });
    // ① profil autorisé
    await expect(durchfuehrungRepository.setzen({ ...basis, rolle: "mitarbeiter",
      status: "durchgefuehrt", notiz: "x" })).rejects.toThrow(/Profil/);
    // ② motif obligatoire
    await expect(durchfuehrungRepository.setzen({ ...basis, rolle: "master",
      status: "durchgefuehrt" })).rejects.toThrow(/Grund ist Pflicht/);
    // ③ entrée au Verlauf SOUS SON NOM
    await durchfuehrungRepository.setzen({ ...basis, rolle: "master",
      status: "durchgefuehrt", notiz: "Nachtrag zur Septemberabrechnung" });
    const [e] = await spuren();
    expect(e.aktion).toBe("korrektur_nachtrag");
    expect(e.details.wort).toBe(KORREKTUR_WORT.nachtrag);
    expect(e.details.hinweis).toContain("Nachtrag");
    // ④ « Alle als durchgeführt » saute ces Schichten EN LE DISANT
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG,
      akteur: "Einsatzleitung",
      eintraege: [{ name: "Nina", schichtKey: "b0:t4:p0", datum: "2026-09-04" }] });
    expect(res.anzahl).toBe(0);
    expect(res.uebersprungen.map((x) => x.name)).toEqual(["Nina"]);
  });

  it("(137) §11.1 — la cloche ne se retire QUE quand son fait est réglé", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    expect(await meineGlocken(), "le fait n'est pas réglé : la cloche reste").toHaveLength(1);
    // Un second constat NÉGATIF ne la retire pas — le fait tient toujours.
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    expect(await meineGlocken()).toHaveLength(1);
    // Le fait est réglé : elle part, et une seule fois.
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    expect(await meineGlocken()).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  A8 — LES SIX LANGUES : ce qui est jouable SANS écran, c'est la DETTE.
//  Toute chaîne allemande visible doit être une chaîne de catalogue, pas une
//  chaîne fabriquée à la volée ; c'est cela qui décide si elle est traduisible.
// ------------------------------------------------------------
describe("R10 · A8 — les statuts, leurs motifs, et ce qui doit se traduire", () => {
  it("① les libellés du territoire sont des CONSTANTES nommées, pas des concaténations", () => {
    for (const st of Object.keys(DURCH_META)) {
      const m = durchMeta(st);
      expect(typeof m.label).toBe("string");
      expect(m.label.length, `« ${st} » a un libellé`).toBeGreaterThan(0);
      // un libellé traduisible est une phrase entière, pas un morceau collé
      expect(m.label).not.toMatch(/_/);
    }
    expect(durchMeta("inconnu"), "un statut inconnu retombe sur « offen »")
      .toBe(DURCH_META.offen);
  });

  it("② les six motifs d'Ausfall portent chacun leur nom lisible (n°219)", () => {
    expect(AUSFALL_GRUENDE).toHaveLength(6);
    for (const g of AUSFALL_GRUENDE) {
      expect(g.id, `« ${g.id} » est une CLEF ASCII`).toMatch(/^[a-z_]+$/);
      expect(grundLabel(g.id), `« ${g.id} » a un libellé`).toBe(g.label);
      expect(g.label).not.toMatch(/^[a-z_]+$/);
    }
    expect(grundLabel("inexistant"), "et un motif inconnu ne fabrique pas de nom").toBe("");
  });

  it("③ les mots de l'Ampel et de la correction sont eux aussi catalogués", () => {
    expect(Object.keys(AMPEL_WORT).sort()).toEqual(["gelb", "gruen", "rot"]);
    expect(Object.keys(KORREKTUR_WORT).sort()).toEqual(["nachtrag", "normal", "spaet"]);
    for (const w of [...Object.values(AMPEL_WORT), ...Object.values(KORREKTUR_WORT)])
      expect(w.trim().length).toBeGreaterThan(0);
  });

  it("④ les six états de contrôle sont six phrases entières — donc traduisibles", () => {
    expect(KONTROLL_STATUS).toHaveLength(6);
    for (const s of KONTROLL_STATUS) expect(s.trim()).toBe(s);
    expect(kontrollStatus({ personen: [] }), "sans rien de signalé").toBe("noch nicht gemeldet");
    expect(kontrollStatus({ personen: [{ anwesend: "anwesend", geplant: {} }] }))
      .toBe("vom SAKRA gemeldet");
    expect(kontrollStatus({ personen: [{ anwesend: "abwesend", geplant: {} }] }))
      .toBe("Abweichung gemeldet");
    expect(kontrollStatus({ personen: [] },
      { klaerungen: [{ status: "offen" }] })).toBe("in Klärung");
    for (const s of KONTROLL_STATUS) expect(KONTROLL_STATUS.filter((x) => x === s))
      .toHaveLength(1);
  });

  it("⑤ le TEXTE de la cloche est composé de morceaux traduisibles — la DETTE est nommée", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank", datumLabel: "Do 03.09.26" });
    const [g] = await meineGlocken();
    // 03.09 (17 h 30) : chaîne refondue en parties fixes traduisibles.
    // Le texte n'est plus un bloc allemand : la date, la Baustelle et le motif
    // sont des DONNÉES posées ENTRE des parties fixes, et chaque partie fixe
    // passe par `tt()` au moment de l'écriture (une cloche est écrite une fois
    // et relue longtemps ; on la traduit donc à l'écriture, comme
    // `verwaltung/repository.js`). L'allemand sort au caractère comme avant.
    expect(g.titel).toBe("Schicht als NICHT durchgeführt erfasst");
    expect(g.text).toContain("Krank gemeldet");
    expect(g.text).toContain("Sie wird nicht vergütet");
    const dep = REPO_SRC;
    expect(dep, "① le dépôt importe la porte des langues")
      .toMatch(/import \{ tt \} from "\.\.\/\.\.\/i18n\.js"/);
    for (const clef of ["Schicht als NICHT durchgeführt erfasst", "Deine Schicht",
      "wurde von der Einsatzplanung als nicht durchgeführt erfasst.",
      "Sie wird nicht vergütet", "melde dich bitte, wenn das nicht stimmt."])
      expect(dep, `« ${clef} » doit être une clef de tt()`).toContain(`tt("${clef}")`);
    // ② et plus AUCUN morceau allemand collé au « + » dans le texte de la cloche.
    expect(dep, "un fragment allemand nu est revenu dans la cloche")
      .not.toContain('+ " Sie wird nicht vergütet');
    // ③ la DETTE qui reste n'est plus une réforme de code mais un registre :
    // des clefs en attente de leurs cinq traductions (`i18n_manquant`).
    // 03.09.2026 (soir) — K-1730 : le dernier mot laissé exprès en allemand,
    // « Grund », est entré au catalogue lui aussi, sous une clef qui ne
    // collisionne pas avec l'autre sens (« Grund » → « Base ») : « Grund: »,
    // les deux-points compris. Tant que les cinq langues ne sont pas posées,
    // le repli d'identité rend la chaîne d'hier — le rendu allemand figé plus
    // haut ne bouge pas.
    expect(dep, "« Grund: » est une clef de tt(), désambiguïsée")
      .toContain('${tt("Grund:")} ${warum}.');
    expect(dep, "et le mot allemand nu a disparu du dépôt")
      .not.toContain("` Grund: ${warum}.`");
    // ce qui est déjà juste : le motif vient du CATALOGUE, pas d'une chaîne
    // fabriquée — le jour où le catalogue parle six langues, la cloche suit.
    expect(g.text).toContain(grundLabel("krank"));
  });
});

// ------------------------------------------------------------
//  A9 — L'ÉCRAN, part jouable sans navigateur : la MATIÈRE que l'écran rend.
// ------------------------------------------------------------
describe("R10 · A9 — ce que l'écran reçoit, mesuré sans navigateur", () => {
  it("① chaque statut porte sa couleur, son icône et son chip — trois canaux, pas un", () => {
    // La loi du pouce et le contraste se jugent à l'écran ; ce qui se juge ICI,
    // c'est que la couleur n'est jamais le SEUL porteur de sens.
    for (const st of Object.keys(DURCH_META)) {
      const m = durchMeta(st);
      expect(m.ic, `« ${st} » a une icône`).toBeTruthy();
      expect(m.chip, `« ${st} » a un chip`).toBeTruthy();
      expect(m.label, `« ${st} » a un mot`).toBeTruthy();
    }
    expect(new Set(Object.values(DURCH_META).map((m) => m.ic)).size,
      "trois icônes distinctes").toBe(3);
  });

  it("② l'Ampel ne dit jamais « rouge » sans dire POURQUOI ni OÙ aller", () => {
    const a = abschlussAmpel({ durchgefuehrt: false, statusGesetzt: false,
      zeitenErfasst: false, kostenOhneZuordnung: 2, tankbelegeOffen: 1 });
    expect(a.ampel).toBe("rot");
    expect(a.abschliessbar).toBe(false);
    for (const p of a.punkte) {
      expect(p.was, "chaque point est nommé").toBeTruthy();
      expect(p.wo, "chaque point dit où aller").toBeTruthy();
    }
    expect(a.blocker.length, "quatre points rouges").toBe(4);
    expect(a.text).toContain("Ist-Zeiten fehlen");
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL · INTÉGRITÉ ET FRONTIÈRES NOMMÉES.
//  « Une frontière se prouve des deux côtés » — ci-dessous, LE CÔTÉ R10.
// ------------------------------------------------------------
describe("R10 · transversal — les sept frontières, côté Durchführung", () => {
  it("① R8 (le plan) — la Durchführung LIT le plan, elle ne l'écrit jamais", async () => {
    const einsaetze = [{ id: "e1", name: "Marek Kowal", block: 0, tag: 3, pi: 0,
      von: "07:00", bis: "15:00", status: "" }];
    const avant = JSON.stringify(einsaetze);
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    arbeitsliste({ monday: MONTAG, tag: TAG }, await sGet(DURCH_KEY, {}),
      new Date(2026, 8, 7), einsaetze);
    expect(JSON.stringify(einsaetze), "le plan sort intact de la lecture").toBe(avant);
    // et le constat vit dans SON sidecar, jamais dans celui de la Bestätigung
    const S = await sGet(DURCH_KEY, {});
    expect(Object.keys(S)).toEqual([dwKey(TAG, basis.name)]);
    expect(await sGet("state:conf2", null), "state:conf2 n'a pas bougé").toBeNull();
  });

  it("② R9 (la confirmation) — promesse et constat coexistent, ils ne se confondent pas", () => {
    // Une Schicht NON confirmée porte zaehlt:false — et reste CONSTATABLE :
    // « le terrain ne dépend pas d'un clic ».
    expect(istAbgesagt({ status: "" }), "non confirmée ≠ annulée").toBe(false);
    const liste = arbeitsliste({ monday: MONTAG, tag: TAG }, {}, new Date(2026, 8, 7),
      [{ name: "Marek Kowal", block: 0, tag: 3, pi: 0, von: "07:00", bis: "15:00",
        status: "", wirk: { zaehlt: false } }]);
    expect(liste, "elle reste à constater").toHaveLength(1);
  });

  it("③ R1 (la paie) et R2 (le Stundenzettel) lisent la MÊME wirkung", () => {
    const w = statusWirkung("Ausfallschicht bezahlt");
    expect(w.lohn, "R1 paie").toBe(true);
    expect(w.zaehlt, "R2 compte l'heure").toBe(true);
    const u = statusWirkung("Ausfallschicht unbezahlt");
    expect([u.lohn, u.zaehlt], "et l'un ne paie pas là où l'autre ne compte pas")
      .toEqual([false, false]);
  });

  it("④ R11 (le stock), R14 (le covoiturage), R13 (les lits) — le signal qu'ils lisent", () => {
    // Le territoire n'écrit pas chez eux : il pose un signal, ils le lisent.
    // Ce banc prouve LE SIGNAL. Le silence effectif du stock, du covoiturage et
    // des lits se prouve CHEZ EUX (R11, R14, R13) — c'est l'autre côté.
    const storno = statusWirkung("Storniert");
    expect(storno.fuel, "aucun carburant sur une annulée").toBe(false);
    expect(storno.zaehlt, "elle ne compte nulle part").toBe(false);
    const ausfall = statusWirkung("Ausfallschicht bezahlt");
    expect(ausfall.fuel, "un Ausfall payé ne roule pas non plus (n°186)").toBe(false);
    expect(ausfall.lohn, "… mais il PAIE — c'est toute la distinction").toBe(true);
  });

  it("⑤ R5 (la clôture du mois) — la Durchführung la CONSULTE, elle ne la change pas", async () => {
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "le propriétaire",
      rolle: "master", schnappschuss: {}, notiz: "R10 · frontière" });
    const avant = await sGet("state:monatsabschluss", {});
    const k = await korrekturKontext({ schichtDatum: "2026-09-03", rolle: "master",
      notiz: "Grund" });
    expect(k).toBeTruthy();
    expect(k.erlaubt).toBe(true);
    expect(k.art).toBe("nachtrag");
    expect(await sGet("state:monatsabschluss", {}),
      "consulter ne modifie rien").toEqual(avant);
  });

  it("⑥ le Journal et la question de clôture sont D'ACCORD sur ce qui a été fait", async () => {
    const lot = [
      { name: "Marek Kowal", schichtKey: SCHICHT, datum: "2026-09-03" },
      { name: "Nina", schichtKey: "b0:t3:p1", datum: "2026-09-03" },
    ];
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG,
      eintraege: lot, akteur: "Einsatzleitung" });
    const e = await spuren();
    expect(res.anzahl, "le compteur du geste").toBe(2);
    expect(e.length, "et le nombre de lignes au Journal — le même chiffre").toBe(2);
    const S = await sGet(DURCH_KEY, {});
    const geschrieben = Object.values(S)
      .flatMap((w) => Object.values(w.schichten || {})).length;
    expect(geschrieben, "et le magasin — le même encore").toBe(2);
    for (const x of e) expect(x.details.sammelbestaetigung,
      "chaque ligne dit qu'elle vient d'un lot").toBe(true);
  });

  it("⑦ korrekturPruefen ne se prononce jamais SANS date de clôture", () => {
    const k = korrekturPruefen({ rolle: "master", grund: "x",
      schichtDatum: "2026-09-03", monatsabschlussBis: "" });
    expect(k.nachMonatsabschluss, "sans borne, pas de verdict de clôture").toBe(false);
    expect(k.art).toBe("normal");
    expect(k.erlaubt).toBe(true);
  });
});
