// ============================================================
//  14.10.2026 — L'APPAREIL PARTAGÉ : DEUX COMPTES, UN SEUL ONGLET.
//
//  LA RÈGLE DU 13.10, ET ELLE EST BONNE : le serveur refuse un droit une fois
//  (« Keine Berechtigung », 42501), le client le retient et ne redemande pas.
//  Elle a été posée en urgence après huit refus en quelques minutes sur le
//  compte d'un salarié, et elle couvre depuis les DEUX chemins — la lecture
//  (`fichenAbgleichen`) et l'écriture (`fichenZuerst`, commit dda2877ee).
//
//  LE TROU QUE CE BANC FERME : ce souvenir vivait dans le MODULE, donc aussi
//  longtemps que la PAGE — pas aussi longtemps que la session. Sur un
//  téléphone ou un poste de chantier qui passe de main en main, un salarié se
//  déconnecte et une Verwaltung se connecte dans le même onglet, SANS
//  rechargement : le drapeau de l'homme d'avant était encore levé, et la
//  Verwaltung — qui a pourtant `mitarbeiter.write` — ne mettait plus à jour
//  une seule ligne `mitarbeiter`. Rien n'était perdu (le bloc
//  `app:stammdaten` part toujours, et c'est lui que les écrans lisent), mais
//  les lignes vieillissaient en silence.
//
//  CE QUE LE BANC NE DEMANDE PAS : que le rafraîchissement du jeton oublie
//  quoi que ce soit. Il arrive toutes les heures, pour le même homme, avec
//  les mêmes droits ; l'oubli y rejouerait le refus de production huit fois
//  par journée. Le troisième essai le tient.
//
//  DEUX ÉTAGES, comme ses voisins.
//    UNIT  — la porte seule (`lib/recht-gedaechtnis.js`), sans DOM ni Supabase.
//    KETTE — le vrai chemin `stammdatenLesen` / `stammdatenSchreiben` de
//            `lohnsaetze.js`, puis la preuve que `AuthGate.jsx` appelle bien
//            cette porte PARTOUT où une session arrive. Sans ce dernier essai,
//            la règle serait juste et personne ne l'appellerait.
//
//  Les essais ⓵ ⓶ ⓸ ⓹ sont ROUGES sur la tête d'avant (dda2877ee + f3e00d50b).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";
import { kontoMelden, gemeldetesKonto, rechtGedaechtnisVergessen,
  rechtVerweigert, rechtVerweigertMerken, RECHT_FICHEN, RECHT_LOHN } from "../recht-gedaechtnis.js";

const GATE = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");

const faux = vi.hoisted(() => ({
  zeilen: [], saetze: [], zusaetze: [], aufrufe: [],
  lesenFehler: null, fichenFehler: null, lohnFehler: null,
}));

// Les deux domaines sont ouverts : ce banc suit les fiches ET les Stundenlöhne,
// qui portent la MÊME règle et le même trou.
vi.mock("../../data/backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: () => "tables" };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: (t) => ({
      select: () => ({
        then: (ok, nein) => Promise.resolve({
          data: t === "lohn_stundensaetze" ? faux.saetze : t === "lohn_funktionszusaetze" ? faux.zusaetze : [],
          error: null,
        }).then(ok, nein),
      }),
    }),
    rpc: async (nom, args) => {
      if (nom === "stammdaten_fichen_lesen") {
        faux.aufrufe.push({ art: "lesen", refs: args.p_refs });
        if (faux.lesenFehler) return { data: null, error: faux.lesenFehler };
        return { data: faux.zeilen.filter((r) => !args.p_refs || args.p_refs.includes(r.source_key)), error: null };
      }
      faux.aufrufe.push({ art: "rpc", nom, args });
      if (nom === "stammdaten_fiche_schreiben" && faux.fichenFehler) return { data: null, error: faux.fichenFehler };
      if (nom === "lohnsatz_schreiben" && faux.lohnFehler) return { data: null, error: faux.lohnFehler };
      return { data: { ok: true, fichen: [] }, error: null };
    },
  },
}));

/** Le refus de droit, mot pour mot celui de la production du 13.10. */
const SANS_DROIT = { code: "42501", message: "Keine Berechtigung — Mitarbeiter-Stammdaten" };
/** Les deux hommes de l'appareil partagé : le salarié, puis la Verwaltung. */
const KONTO_MA = "u-mitarbeiter-7f21";
const KONTO_VW = "u-verwaltung-0c94";

const ANNA = { id: "a1", name: "Anna Muster", tel: "0170 1", funktionen: ["150 SA"] };
const BERND = { id: "b1", name: "Bernd Muster", tel: "0171 1", funktionen: ["100 SI"] };
const BLOB = () => ({ mitarbeiter: [{ ...ANNA }, { ...BERND }], dokumentRegel: "nur_abgelaufen" });
/** La ligne telle que la reprise la pose pour une fiche du bloc. */
const zeileVon = (f, version = 3) => ({ id: "uuid-" + f.id, source_key: f.id, fiche_version: version,
  name: f.name, tel: f.tel ?? null, funktionen: f.funktionen || [], aktiv: true, gesperrte_funktionen: [],
  getragene_felder: Object.keys(f).filter((k) => ["name", "tel", "funktionen"].includes(k)), weitere: null });

const LS = () => ({ loehne: { a1: { std: 15.5 } }, funktionsZusaetze: {}, zuschlaege: { regeln: [] } });
const lohnZeile = (satz) => ({ source_key: "state:lohnsaetze|loehne|a1|grundlohn",
  mitarbeiter_ref: "a1", art: "grundlohn", funktion: null, satz, gueltig_ab: "1970-01-01" });

const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const lesen = () => faux.aufrufe.filter((x) => x.art === "lesen");
const rpcs = (nom) => faux.aufrufe.filter((x) => x.art === "rpc" && (!nom || x.nom === nom));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  lohnsaetzeVergessen();            // la page n'a rien lu
  rechtGedaechtnisVergessen();      // … et personne n'est encore entré
  // Les lignes de paie disent DÉJÀ ce que le bloc dit : le chemin des
  // Stundenlöhne se tait, et `rpcs()` ne compte alors que les fiches. Seul
  // l'essai ⓹ met sa ligne en retard, pour ouvrir ce chemin-là exprès.
  faux.zeilen = []; faux.saetze = [lohnZeile(15.5)]; faux.zusaetze = []; faux.aufrufe = [];
  faux.lesenFehler = null; faux.fichenFehler = null; faux.lohnFehler = null;
  MEM[STAMMDATEN_KEY] = BLOB();
  MEM[LOHNSAETZE_KEY] = LS();
});
afterEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  lohnsaetzeVergessen(); rechtGedaechtnisVergessen();
});

// ============================================================
//  UNIT — la porte, seule. Trois cas, et un seul oublie.
// ============================================================
describe("Kontowechsel · UNIT — la mémoire des refus appartient à la session", () => {
  it("un AUTRE compte vide la mémoire, et la porte rend le geste qu'elle a fait", () => {
    kontoMelden(KONTO_MA);
    rechtVerweigertMerken(RECHT_FICHEN);
    expect(kontoMelden(KONTO_VW), "le souvenir de l'autre est tombé ici").toBe(true);
    expect(rechtVerweigert(RECHT_FICHEN)).toBe(false);
    expect(gemeldetesKonto()).toBe(KONTO_VW);
  });

  it("le MÊME compte ne vide rien : le jeton se rafraîchit toutes les heures", () => {
    kontoMelden(KONTO_MA);
    rechtVerweigertMerken(RECHT_FICHEN);
    expect(kontoMelden(KONTO_MA)).toBe(false);
    expect(rechtVerweigert(RECHT_FICHEN), "redemander ici rejouerait le refus du 13.10").toBe(true);
  });

  it("un compte NUL n'est pas une identité : un départ ne sert pas d'ardoise au suivant", () => {
    kontoMelden(KONTO_MA);
    rechtVerweigertMerken(RECHT_LOHN);
    for (const rien of [null, undefined, "", 0, {}]) expect(kontoMelden(rien)).toBe(false);
    expect(rechtVerweigert(RECHT_LOHN)).toBe(true);
    expect(gemeldetesKonto(), "le point de comparaison reste le dernier VRAI compte").toBe(KONTO_MA);
    // … et c'est bien le compte SUIVANT qui l'efface, pas le départ.
    expect(kontoMelden(KONTO_VW)).toBe(true);
    expect(rechtVerweigert(RECHT_LOHN)).toBe(false);
  });

  it("les deux domaines tombent ensemble : un seul homme s'en va, tout son souvenir avec lui", () => {
    kontoMelden(KONTO_MA);
    rechtVerweigertMerken(RECHT_FICHEN); rechtVerweigertMerken(RECHT_LOHN);
    kontoMelden(KONTO_VW);
    expect([rechtVerweigert(RECHT_FICHEN), rechtVerweigert(RECHT_LOHN)]).toEqual([false, false]);
  });
});

// ============================================================
//  KETTE (sens 1) — le vrai chemin de `lohnsaetze.js`.
// ============================================================
describe("Kontowechsel · KETTE — l'appareil partagé, par le chemin réel", () => {
  it("⓵ le salarié essuie le refus, la Verwaltung arrive : la LECTURE des fiches est redemandée, une fois", async () => {
    kontoMelden(KONTO_MA);
    faux.lesenFehler = SANS_DROIT;
    await stammdatenLesen();                       // il essuie le refus
    await stammdatenLesen();                       // et on ne le redemande pas
    expect(lesen(), "la règle du 13.10 tient pour LUI").toHaveLength(1);
    expect(rpcs()).toHaveLength(0);

    // Il se déconnecte, elle se connecte. AUCUN rechargement de page.
    faux.lesenFehler = null;
    faux.aufrufe = [];
    kontoMelden(KONTO_VW);

    await stammdatenLesen();
    expect(lesen(), "le nouveau profil redemande, pour lui").toHaveLength(1);
    // Et elle, le serveur ne lui refuse rien : la règle « une seule fois » est
    // celle du REFUS, pas celle du compte — chacune de ses lectures passe.
    await stammdatenLesen();
    expect(lesen(), "rien ne la bride : elle a le droit").toHaveLength(2);
  });

  it("⓶ et ses fiches repartent dans leurs lignes `mitarbeiter`, sans rechargement", async () => {
    kontoMelden(KONTO_MA);
    faux.lesenFehler = SANS_DROIT;
    await stammdatenLesen();
    faux.lesenFehler = null; faux.aufrufe = [];
    kontoMelden(KONTO_VW);

    const sd = await stammdatenLesen();
    expect(sd.mitarbeiter[0].tel, "le bloc fait foi, comme toujours").toBe("0170 1");
    const pose = rpcs("stammdaten_fiche_schreiben");
    expect(pose, "les lignes absentes sont enfin posées").toHaveLength(1);
    expect(pose[0].args.p_liste).toEqual([{ fiche: ANNA, version: null }, { fiche: BERND, version: null }]);
  });

  it("⓷ le jeton du MÊME salarié se rafraîchit : le refus tient, rien ne repart au serveur", async () => {
    kontoMelden(KONTO_MA);
    faux.lesenFehler = SANS_DROIT;
    await stammdatenLesen();
    faux.aufrufe = [];
    kontoMelden(KONTO_MA);                         // TOKEN_REFRESHED, une heure plus tard
    await stammdatenLesen();
    expect(lesen(), "redemander ici, c'est le défaut de production du 13.10").toHaveLength(0);
    expect(rpcs()).toHaveLength(0);
  });

  it("⓸ l'ÉCRITURE de la Verwaltung reprend aussi : sa saisie va dans la ligne, pas seulement dans le bloc", async () => {
    kontoMelden(KONTO_MA);
    faux.lesenFehler = SANS_DROIT;
    await stammdatenLesen();                       // le refus du salarié, essuyé

    faux.lesenFehler = null;
    faux.zeilen = [zeileVon(ANNA), zeileVon(BERND)];   // les lignes sont à jour
    kontoMelden(KONTO_VW);
    await stammdatenLesen();                       // elle entre et lit
    faux.aufrufe = [];

    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA, tel: "0170 2" }, { ...BERND }] };
    await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" });
    const pose = rpcs("stammdaten_fiche_schreiben");
    expect(pose, "la fiche d'abord, le bloc ensuite").toHaveLength(1);
    expect(pose[0].args.p_liste).toEqual([{ fiche: { ...ANNA, tel: "0170 2" }, version: 3 }]);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[0].tel, "et le bloc suit").toBe("0170 2");
  });

  it("⓹ les Stundenlöhne portent la même règle, et le même oubli au changement de compte", async () => {
    faux.saetze = [lohnZeile(14)];                 // la ligne est en retard sur le bloc (15,5)
    faux.lohnFehler = SANS_DROIT;
    kontoMelden(KONTO_MA);
    await stammdatenLesen();
    await stammdatenLesen();
    expect(rpcs("lohnsatz_schreiben"), "refusé une fois, on ne redemande pas").toHaveLength(1);

    faux.lohnFehler = null; faux.aufrufe = [];
    kontoMelden(KONTO_VW);
    await stammdatenLesen();
    expect(rpcs("lohnsatz_schreiben"), "le nouveau profil retente, pour lui").toHaveLength(1);
  });

  it("⓺ GARDE-FOU : sans changement de compte, rien ne change — la règle du 13.10 n'est pas affaiblie", async () => {
    kontoMelden(KONTO_MA);
    faux.lesenFehler = SANS_DROIT;
    for (let i = 0; i < 5; i++) await stammdatenLesen();
    expect(lesen(), "cinq gestes du salarié, un seul aller-retour").toHaveLength(1);
    // et sa saisie n'est jamais emportée par le refus (dda2877ee).
    await expect(stammdatenSchreiben({ ...BLOB(), mitarbeiter: [{ ...ANNA }, { ...BERND, tel: "0171 2" }] },
      { schreiben: schreiber, drole: "mitarbeiter" })).resolves.not.toBe(false);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[1].tel).toBe("0171 2");
  });
});

// ============================================================
//  KETTE (sens 2) — l'écran appelle la porte, sinon la règle ne sert à rien.
//
//  `AuthGate.jsx` ne peut pas être monté ici (ce dépôt n'a ni jsdom ni
//  testing-library) : on exige donc du fichier livré qu'il joigne la porte et
//  l'appelle PARTOUT où une session arrive. Le jour où un nouveau
//  `setSession(…)` apparaît sans elle, cet essai rougit — c'est le balayage de
//  famille du n°338 ⑧, mot pour mot.
// ============================================================
describe("Kontowechsel · KETTE — AuthGate annonce le compte là où la session arrive", () => {
  it("⓻ l'écran joint la porte, et par son module sans import", () => {
    expect(GATE).toMatch(/import\s*\{[^}]*kontoMelden[^}]*\}\s*from\s*["']\.\/lib\/recht-gedaechtnis\.js["']/);
    // Jamais par `lohnsaetze.js` : la page de connexion emporterait toute la
    // couche des Stammdaten et du Verlauf (mesure du 14.09, 95 morceaux → 4).
    expect(GATE, "l'écran de connexion ne charge pas la paie").not.toMatch(/from\s*["']\.\/lib\/lohnsaetze\.js["']/);
  });

  it("⓼ CHAQUE session qui arrive annonce son compte — balayage de famille", () => {
    // On ne mesure pas une DISTANCE en signes : une explication posée entre
    // deux lignes la ferait varier, et c'est ce piège-là qui a fait rougir le
    // banc n°165 ⑫ le 14.10. On compare les deux LISTES.
    const poses = [...GATE.matchAll(/setSession\(([^)]*)\)/g)].map((m) => m[1].trim());
    expect(poses.length, "aucun setSession() : l'écran a changé de forme").toBeGreaterThan(0);
    const ankuenfte = poses.filter((a) => a !== "null");  // `null` = un départ, aucun compte
    expect(ankuenfte, "les deux seules arrivées de session").toEqual(["data.session", "s"]);
    const gemeldet = [...GATE.matchAll(/kontoMelden\(kontoVonSitzung\(([^)]*)\)\)/g)].map((m) => m[1].trim());
    expect(gemeldet, "une session arrive sans que son compte soit annoncé, ou l'inverse")
      .toEqual(ankuenfte);
  });

  it("⓽ les DEUX entrées de session sont servies : le démarrage et l'événement", () => {
    expect(GATE).toMatch(/(?:getSession\(\)|sitzungLesen\(supabase\.auth\))\.then\([\s\S]{0,200}kontoMelden\(kontoVonSitzung\(data\.session\)\)/);
    const bloc = (GATE.match(/onAuthStateChange\([\s\S]*?\n\s{2,}\}\);/) || [""])[0];
    expect(bloc, "la branche onAuthStateChange est introuvable").not.toBe("");
    expect(bloc).toMatch(/kontoMelden\(kontoVonSitzung\(s\)\)/);
    // L'identité vient de la SESSION, jamais du profil : `profiles` ne rend pas
    // de colonne `id` (AuthGate lit role, drole, mitarbeiter_id, email, aktiv).
    expect(GATE).toMatch(/const kontoVonSitzung = \(s\) => \(s && s\.user && s\.user\.id\) \|\| null;/);
  });
});

// 28.10.2026 · EXT-33 · S02 (Koordinator #20, point 6) — la LECTURE n'écrit plus
// (quellenRegister.js : abgleichBeimLesen aktiv:false pour verwaltung et lohn) ;
// le rapprochement est devenu le pas explicite `stammdatenAbgleichen`, qui
// emploie les MÊMES fonctions (fichenAbgleichen / lohnAbgleichen). Ce banc en
// éprouve la mécanique par `stammdatenLesen` : il rallume donc l'interrupteur
// pour lui seul. Aucune assertion n'est changée ni affaiblie.
import { _abgleichFuerBank as _ext33Abgleich } from "../../data/quellenRegister.js";
beforeEach(() => { _ext33Abgleich("verwaltung", true); _ext33Abgleich("lohn", true); });
afterEach(() => { _ext33Abgleich("verwaltung", undefined); _ext33Abgleich("lohn", undefined); });
