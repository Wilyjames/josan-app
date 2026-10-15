// ============================================================
//  LAUF 4 · LOT D3 · `anschlaegeRepository.erstellen` (5 GESTES) —
//  LE SEUL ACTE D'AUSHANG QUE LA MAISON NE JOURNALISAIT PAS.
//
//  D'OÙ IL VIENT. Schwarzes Brett → D3, par attribution de la coordination.
//  Famille `D-JOURNAL-MUET`. Le banc du Vollunternehmenstest juge le contrôle
//  AUDIT en échec : aucune entrée au journal pour la publication d'un Aushang.
//
//  LE CRITÈRE QUI TRANCHE, de M4 et resserré par la coordination :
//  **une condition sur une trace est une DÉCISION quand la maison dit
//  pourquoi ET que les portes sœurs font pareil. Il en manque une ? C'est un
//  défaut.** Ici les deux manquent :
//
//  ① LA CONDITION N'A PAS DE RAISON DITE. Le corps de `erstellen` ne contient
//     qu'UN SEUL `logEreignis`, et il est **sous garde** : il journalise
//     l'ÉVICTION des vieux Aushänge quand la limite `MAX` est atteinte
//     (`aktion: "verdraengt"`), avec sa raison écrite — « ce que la rétention
//     emporte, elle l'emporte en ENTIER, et elle le DIT ». Rien, nulle part,
//     ne dit pourquoi la PUBLICATION elle-même se tairait.
//
//  ② LES TROIS SŒURS DU MÊME FICHIER TRANCHENT CONTRE LA PORTE, et elles sont
//     unanimes : `aendern`, `lesungZuruecknehmen` et `loeschen` écrivent
//     chacune une ligne SANS CONDITION. La maison journalise donc bien ses
//     actes d'Aushang — **la création est la seule qui ne le faisait pas.**
//     Son propre fichier est le témoin.
//
//  ET CE N'EST PAS UN ACTE ANODIN : publier un Aushang RÉCLAME UNE
//  LESEBESTÄTIGUNG À TOUTE LA MAISON. Le fichier le dit lui-même — républier
//  après une faute de virgule, c'était « soixante-neuf accusés de lecture à
//  refaire ». L'acte qui déclenche soixante-neuf signatures ne laissait
//  aucune trace, quand le retrait d'UNE seule de ces signatures en laisse
//  une. Doctrine n°158 : kein Akt ohne Spur.
//
//  CE QUE CE BANC NE DEMANDE PAS. La ligne `verdraengt` RESTE conditionnelle :
//  elle a sa raison dite, et une éviction qui n'a pas eu lieu n'a rien à
//  raconter. Une clause le tient. Et le refus du vide (`leer: true`) ne
//  journalise rien non plus — rien n'a été écrit, il n'y a pas d'acte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { anschlaegeRepository, ANSCHLAEGE_KEY } = await import("../../modules/anschlaege/repository.js");
const SRC = readFileSync(new URL("../../modules/anschlaege/repository.js", import.meta.url), "utf8");

const VON = "Ruben Alt";
const ROLLE = "projektmanager";
const GESTE = {
  titel: "LAUF 4, essai : Betriebsversammlung am Freitag",
  text: "Liebe Kolleginnen und Kollegen, am Freitag um 15:00 Uhr findet die Betriebsversammlung im Lager statt. Bitte pünktlich erscheinen.",
  zielgruppe: "alle", gueltigBis: "2026-12-04", dateiName: null, dateiId: null,
  von: VON, vonRolle: ROLLE,
};

const spur = async (aktion) => ((await verlaufListe("anschlaege")) || [])
  .filter((e) => e.aktion === aktion);

/** Le CORPS d'une porte, par comptage d'accolades. */
function corpsDe(nom) {
  const z = SRC.split("\n");
  const re = new RegExp(`(?:^|[\\s,{])(?:async\\s+)?${nom}\\s*[:(]`);
  for (let i = 0; i < z.length; i++) {
    if (!re.test(z[i])) continue;
    let t = 0, ouvert = false; const out = [];
    for (let j = i; j < Math.min(z.length, i + 400); j++) {
      out.push(z[j]);
      for (const c of z[j]) { if (c === "{") { t++; ouvert = true; } else if (c === "}") t--; }
      if (ouvert && t <= 0) break;
    }
    return out.join("\n");
  }
  return null;
}

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: VON, rolle: ROLLE });
});

// ------------------------------------------------------------
//  ① LE CRITÈRE — la condition n'a pas de raison, les sœurs tranchent contre
// ------------------------------------------------------------
describe("① le critère qui tranche : pas de raison dite, sœurs unanimes contre", () => {
  it("les TROIS sœurs journalisent SANS condition", () => {
    for (const [nom, aktion] of [
      ["aendern", "anschlag_geaendert"],
      ["lesungZuruecknehmen", "lesung_zurueckgenommen"],
      ["loeschen", "geloescht"],
    ]) {
      const corps = corpsDe(nom);
      expect(corps, `corps de ${nom}`).toBeTruthy();
      expect(corps).toContain(`aktion: "${aktion}"`);
      // la ligne n'est pas sous un `if` : elle suit directement un `await`
      expect(corps).toMatch(new RegExp(`\\n {4}await logEreignis\\(\\{[\\s\\S]{0,400}aktion: "${aktion}"`));
    }
  });

  it("et la seule ligne SOUS GARDE du fichier, `verdraengt`, a sa raison DITE", () => {
    const corps = corpsDe("erstellen");
    expect(corps).toContain('if (verdraengt.length) {');
    expect(SRC).toContain("elle l'emporte en ENTIER, et elle le DIT");
  });
});

// ------------------------------------------------------------
//  ② LE DÉFAUT : publier ne laissait aucune trace
// ------------------------------------------------------------
describe("② publier un Aushang entre au journal", () => {
  it("LE DÉFAUT : la publication écrit sa ligne", async () => {
    const r = await anschlaegeRepository.erstellen(GESTE);
    expect(r.anschlag && r.anschlag.id).toBeTruthy();
    const l = await spur("anschlag_erstellt");
    expect(l).toHaveLength(1);
    expect(l[0].ref).toBe(r.anschlag.id);
    expect(l[0].akteur).toBe(VON);
    expect(l[0].rolle).toBe(ROLLE);
  });

  it("la ligne dit ce qui a été publié, et à qui on va demander de signer", async () => {
    const r = await anschlaegeRepository.erstellen(GESTE);
    const [l] = await spur("anschlag_erstellt");
    expect(l.nachher).toBe(r.anschlag.titel);
    expect(l.details).toMatchObject({ zielgruppe: "alle", gueltigBis: "2026-12-04",
      lesebestaetigungFaellig: true });
  });

  it("deux publications font DEUX lignes : un journal garde chaque acte (n°158)", async () => {
    await anschlaegeRepository.erstellen(GESTE);
    await anschlaegeRepository.erstellen({ ...GESTE, titel: "LAUF 4, essai : second Aushang" });
    expect(await spur("anschlag_erstellt")).toHaveLength(2);
  });
});

// ------------------------------------------------------------
//  ③ LES TÉMOINS CONTRAIRES — rien d'autre ne change
// ------------------------------------------------------------
describe("③ les témoins contraires", () => {
  it("le refus du VIDE ne journalise rien : il n'y a pas d'acte", async () => {
    const r = await anschlaegeRepository.erstellen({ ...GESTE, titel: "  ", text: "" });
    expect(r.leer).toBe(true);
    expect(await spur("anschlag_erstellt")).toHaveLength(0);
  });

  it("`verdraengt` RESTE conditionnelle — elle a sa raison dite", async () => {
    await anschlaegeRepository.erstellen(GESTE);
    expect(await spur("verdraengt")).toHaveLength(0);
    // et la garde est toujours dans le corps : on ne la retire pas.
    expect(corpsDe("erstellen")).toContain('if (verdraengt.length) {');
  });

  it("l'Aushang est toujours écrit au magasin, et une seule fois", async () => {
    const r = await anschlaegeRepository.erstellen(GESTE);
    const store = await S.sGet(ANSCHLAEGE_KEY, { items: [] });
    expect((store.items || []).map((x) => x.id)).toEqual([r.anschlag.id]);
  });

  it("le refus de DROIT reste premier : rien n'est écrit, rien n'est tracé", async () => {
    // `lohn` est un PROFIL réel que la matrice prive du domaine `anschlaege`
    // (mesuré sur `darfSchreiben`). Un rôle qui n'est pas un profil n'est pas
    // jugé du tout — `rollenSperre` rend `null` — et c'est le dessein de la
    // maison : la porte ne devine pas un droit qu'on ne lui a pas nommé.
    await expect(anschlaegeRepository.erstellen({ ...GESTE, vonRolle: "lohn" }))
      .rejects.toThrow("Diese Rolle darf keine Aushänge verwalten");
    expect(await spur("anschlag_erstellt")).toHaveLength(0);
    const store = await S.sGet(ANSCHLAEGE_KEY, { items: [] });
    expect(store.items || []).toEqual([]);
  });
});
