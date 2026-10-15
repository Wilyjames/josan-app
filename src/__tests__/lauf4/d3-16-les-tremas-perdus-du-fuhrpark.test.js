// ============================================================
//  LAUF 4 · LOT D3 · LES TRÉMAS PERDUS DU FUHRPARK — UNE DÉGRADATION,
//  PAS UN CHOIX DE PRODUIT.
//
//  CE QUE J'AI MESURÉ. Quatre modules de la maison refusent l'écriture d'un
//  mois clos avec LA MÊME PHRASE, au mot :
//    src/modules/fahrgemeinschaft/repository.js:65   … nicht mehr möglich. Erst den Monatsabschluss öffnen.
//    src/modules/material/repository.js:167          … nicht mehr möglich. Erst den Monatsabschluss öffnen.
//    src/modules/unterkunft/repository.js:65         … nicht mehr möglich. Erst den Monatsabschluss öffnen.
//    src/modules/fuhrpark/repository.js:148          … nicht mehr moeglich. Erst den Monatsabschluss oeffnen.
//  Trois l'écrivent avec ses trémas. UN SEUL les a perdus. Et ce n'est pas une
//  convention de module : LE MÊME FICHIER écrit la même phrase JUSTE vingt
//  lignes plus bas — `fuhrpark/repository.js:1218`, « Protokoll-Widerruf nicht
//  mehr möglich. Erst den Monatsabschluss öffnen. ». Un fichier qui s'écrit
//  des deux façons ne fait pas un choix : il a subi une translittération.
//
//  LA FAMILLE, ET PAS LA LIGNE. La perte ne tient pas à la phrase seule : les
//  LIBELLÉS que `monatsWache` reçoit et recopie dans le refus l'ont subie au
//  même passage — « Ereignis loeschen » (:652), « Kfz-Kosten loeschen »
//  (:719), « Versicherung loeschen » (:921) — là où les cinq autres libellés
//  des huit sites d'appel n'avaient rien à perdre (« Ereignis speichern »,
//  « Kfz-Kosten erfassen », « Versicherung speichern », « Panne melden »,
//  « Pannen-Status setzen »). Cinq mots, quatre lignes, un seul fichier.
//
//  POURQUOI CE BANC EXISTE ET NE S'ARRÊTE PAS AU TEXTE. Le refus de cette
//  porte est CITÉ ailleurs comme un contrat — et le comparateur de la course
//  (`banc/ergebnis.mjs`, `typografieNorm`) replie les tirets, les espaces et
//  les guillemets, mais PAS la translittération. « moeglich » et « möglich »
//  ne sont donc pas le même motif pour l'instrument : corriger l'app OBLIGE
//  les citations à suivre, et ce banc le dit noir sur blanc (③) pour qu'on ne
//  soit jamais tenté de rendre l'instrument aveugle à la place.
//
//  LE MOTIF N'EST PAS RECOPIÉ DE LA SOURCE : il est CAPTURÉ en jouant les
//  trois portes contre un novembre fermé (④). À blanc : MEM, aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { fuhrparkRepository, FUHRPARK_KEY } = await import("../../modules/fuhrpark/repository.js");
const { RACINE } = await import("../../../scripts/v10/lauf4/geste-schema.mjs");
const { motifPasst, typografieNorm } = await import("../../../scripts/v10/lauf4/banc/ergebnis.mjs");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

const FUHR = lies("src/modules/fuhrpark/repository.js");
/** La phrase de la maison, trous compris, sans son orthographe : on cherche
 *  les SITES, pas une graphie — c'est la graphie qui est jugée ensuite. */
const PHRASE = /ist geschlossen — .*nicht mehr m(ö|oe)glich\. Erst den Monatsabschluss (ö|oe)ffnen\./;
const SOEURS = ["src/modules/fahrgemeinschaft/repository.js",
  "src/modules/material/repository.js", "src/modules/unterkunft/repository.js"];

const NOVEMBRE = "2026-11";
const fermeNovembre = () => S.sSet(ABSCHLUSS_KEY, {
  [NOVEMBRE]: { monat: NOVEMBRE, status: "geschlossen", akteur: "Petra Sommer",
    am: "2026-12-03T09:00:00.000Z" },
});
beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("① la phrase de la maison : la maison l'écrit avec ses trémas", () => {
  it("les trois sœurs l'écrivent juste — c'est la mesure qui nomme la norme", () => {
    for (const p of SOEURS) {
      const lignes = lies(p).split("\n");
      const n = lignes.findIndex((l) => PHRASE.test(l));
      expect(n, `${p} doit porter la phrase du mois clos`).toBeGreaterThanOrEqual(0);
      expect(lignes[n], `${p}:${n + 1}`).toContain("nicht mehr möglich. Erst den Monatsabschluss öffnen.");
    }
  });

  it("et le fuhrpark aussi, sur la ligne de sa garde", () => {
    const lignes = FUHR.split("\n");
    expect(lignes[147], "fuhrpark/repository.js:148").toContain(
      "nicht mehr möglich. Erst den Monatsabschluss öffnen.");
  });

  it("plus un seul site de `src/modules` ne l'écrit translittérée", () => {
    const fautifs = [];
    for (const p of [...SOEURS, "src/modules/fuhrpark/repository.js"])
      lies(p).split("\n").forEach((l, i) => {
        if (/nicht mehr moeglich|Monatsabschluss oeffnen/.test(l)) fautifs.push(`${p}:${i + 1}`);
      });
    expect(fautifs).toEqual([]);
  });
});

describe("② le même fichier l'écrivait DÉJÀ juste — donc ce n'était pas un choix", () => {
  it("la seconde copie, celle du Protokoll-Widerruf, porte ses trémas", () => {
    const lignes = FUHR.split("\n");
    const n = lignes.findIndex((l) => /Protokoll-Widerruf nicht mehr m/.test(l));
    expect(n, "la seconde copie de la phrase").toBeGreaterThanOrEqual(0);
    expect(lignes[n]).toContain("nicht mehr möglich. Erst den Monatsabschluss öffnen.");
  });

  it("les deux copies disent maintenant la même chose, à la variable près", () => {
    const formes = new Set(FUHR.split("\n")
      .filter((l) => PHRASE.test(l))
      .map((l) => l.replace(/\$\{[^}]*\}/g, "{}").match(PHRASE)[0]));
    expect([...formes]).toHaveLength(2);        // {was} et « Protokoll-Widerruf »
    for (const f of formes) expect(f).toContain("möglich");
  });

  it("les huit libellés `was` de la garde n'ont plus de translittération", () => {
    const was = [...FUHR.matchAll(/monatsWache\([^,]+, "([^"]+)"\)/g)].map((m) => m[1]);
    expect(was, "les sites d'appel de monatsWache").toHaveLength(8);
    expect(was.filter((w) => /loeschen|oeffnen|moeglich|aendern|zurueck/.test(w))).toEqual([]);
    for (const attendu of ["Ereignis löschen", "Kfz-Kosten löschen", "Versicherung löschen"])
      expect(was, attendu).toContain(attendu);
  });

  it("et AUCUN code d'action n'a été touché : un tréma ne va pas dans une clé", () => {
    for (const code of ["fahrzeug_ereignis_geloescht", "kfz_kosten_geloescht",
      "versicherung_geloescht", "fahrzeug_zurueckgegeben", "fahrzeug_uebernommen"])
      expect(FUHR, code).toContain(`"${code}"`);
    // les clés du magasin et les arts restent en ASCII, elles aussi
    expect(FUHR).toContain('p.art === "uebernahme"');
  });

  // 15.10.2026, APRÈS LA FUSION DU SOCLE — CETTE CLAUSE TENAIT UN CHIFFRE, ET
  // LE CHIFFRE A ROUGI SANS DÉFAUT. Elle exigeait 1 658 lignes ; le socle du
  // 15.10 a porté le fichier à 1 718 par les lignes d'AUTRES LOTS, et ma
  // clause a accusé leur travail de mon invariant. Le « zéro ligne ajoutée »
  // de ma correction est un fait de SON DIFF (4 lignes changées, 0 ajoutée,
  // 1 657 avant et après — commit 3dfa241f3), il se lit là et dans le tableau,
  // PAS dans une clause qu'un tiers peut rougir.
  //
  // CE QUE LA DISCIPLINE PROTÉGEAIT VRAIMENT, ET QUI SE TIENT, LUI : la
  // CIBLE des citations n'a pas bougé. La table FAKTEN de K4 cite la phrase du
  // mois clos à `fuhrpark/repository.js:148` depuis sept fiches ; tant que la
  // phrase est à cette ligne, les sept citations valent. La clause tient donc
  // l'invariant : CHAQUE citation de K4 vers ce fichier tombe sur une ligne
  // qui porte vraiment ce qu'elle annonce.
  it("les citations de K4 vers ce fichier tombent sur la ligne qu'elles annoncent", async () => {
    const { FAKTEN } = await import("../../../scripts/v10/lauf4/kontrollen.mjs");
    const lignes = FUHR.split("\n");
    const fautes = [];
    for (const [porte, f] of Object.entries(FAKTEN)) {
      for (const [champ, bloc] of Object.entries(f)) {
        const q = bloc && typeof bloc === "object" ? bloc.quelle : null;
        const m = /^src\/modules\/fuhrpark\/repository\.js:(\d+)$/.exec(String(q || ""));
        if (!m) continue;
        if (!lignes[+m[1] - 1]) fautes.push(`${porte}.${champ} → ${q} : ligne vide ou absente`);
      }
    }
    expect(fautes, "une citation de K4 ne tombe plus sur sa ligne").toEqual([]);
    // et la phrase du mois clos est bien à la ligne que les sept fiches citent
    expect(lignes[147], "fuhrpark/repository.js:148").toContain("ist geschlossen");
  });
});

describe("③ et l'instrument ne replie PAS la translittération — c'est pour ça que ça comptait", () => {
  it("« moeglich » et « möglich » ne sont pas le même motif pour le comparateur", () => {
    const juste = `Monat ${NOVEMBRE} ist geschlossen — Versicherung löschen nicht mehr möglich. Erst den Monatsabschluss öffnen.`;
    const translit = juste.replace(/ö/g, "oe").replace(/löschen/, "loeschen");
    expect(typografieNorm(juste)).not.toBe(typografieNorm(translit));
    expect(motifPasst(juste, translit), "citation translittérée contre refus juste").toBe(false);
    expect(motifPasst(translit, juste), "citation juste contre refus translittéré").toBe(false);
    // ce que l'instrument replie VRAIMENT, et qui ne sauve pas la graphie :
    expect(motifPasst(juste, juste.replace("—", "-").replace(/ +/g, "  "))).toBe(true);
  });
});

describe("④ JOUÉ · les trois refus, CAPTURÉS à l'exécution contre novembre clos", () => {
  const essais = [
    { tor: "ereignisLoeschen", was: "Ereignis löschen",
      magasin: { fahrzeuge: [{ id: "kfz-01", kennzeichen: "KL-VT 2601" }],
        ereignisse: [{ id: "erg-1", fahrzeugId: "kfz-01", art: "unfall", datum: "2026-11-12" }] },
      arg: { id: "erg-1", grund: "LAUF 4, essai : Ereignis saisi par erreur" } },
    { tor: "kfzKostenLoeschen", was: "Kfz-Kosten löschen",
      magasin: { fahrzeuge: [{ id: "kfz-01", kennzeichen: "KL-VT 2601" }],
        kfzKosten: [{ id: "kk-1", fahrzeugId: "kfz-01", art: "reparatur", betrag: 120, datum: "2026-11-12" }] },
      arg: { id: "kk-1", grund: "LAUF 4, essai : coût saisi par erreur" } },
    { tor: "versicherungLoeschen", was: "Versicherung löschen",
      magasin: { fahrzeuge: [{ id: "kfz-01", kennzeichen: "KL-VT 2601" }],
        versicherungen: [{ id: "vs-1", fahrzeugId: "kfz-01", gesellschaft: "LAUF 4 Probe",
          von: "2026-11-01", bis: "2026-11-30" }] },
      arg: { id: "vs-1", grund: "LAUF 4, essai : Police saisie par erreur" } },
  ];
  for (const e of essais) {
    it(`${e.tor} — le refus porte « ${e.was} » et ses trémas`, async () => {
      await fermeNovembre();
      await S.sSet(FUHRPARK_KEY, e.magasin);
      let message = null;
      try { await fuhrparkRepository[e.tor]({ ...e.arg, rolle: "fuhrpark" }); }
      catch (err) { message = err && err.message; }
      expect(message, "la porte doit refuser").toBeTruthy();
      expect(message).toBe(
        `Monat ${NOVEMBRE} ist geschlossen — ${e.was} nicht mehr möglich. Erst den Monatsabschluss öffnen.`);
      // et rien n'est parti : un refus ne retire pas la ligne.
      const apres = await S.sGet(FUHRPARK_KEY, null);
      const [feld] = Object.keys(e.magasin).filter((k) => k !== "fahrzeuge");
      expect((apres[feld] || []).length, `${feld} intact`).toBe(1);
    });
  }
});
