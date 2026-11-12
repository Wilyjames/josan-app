// ============================================================
//  V10 · LE BANC DE LA GARDE G8 — « UN ÉCRAN PAR PORTE » (04.09.2026).
//
//  La garde G8 accuse : elle nomme des fonctions d'écriture que personne
//  ne peut déclencher. Une garde qui accuse doit être jugeable, sinon
//  personne ne la croit et on la débranche. Ce banc la joue DEUX FOIS :
//
//   ① sur des FIXTURES écrites ici — un faux dépôt de trois fichiers où
//      l'on SAIT ce qui est vrai : une porte avec bouton, une porte sans
//      bouton, un homonyme local qui ne prouve rien, un appel qui
//      appartient à un AUTRE repository, une tolérance vérifiable et une
//      tolérance menteuse ;
//   ② sur le DÉPÔT RÉEL, pour que la garde ne rende jamais un verdict
//      qu'elle ne peut pas soutenir : chaque porte rouge existe vraiment,
//      à la ligne annoncée, et chaque tolérance de G8-BEKANNT.json porte
//      son motif et son appelant.
//
//  Le banc NE FIGE PAS la liste rouge du jour (elle est faite pour
//  fondre, ronde après ronde) : il fige la RÈGLE. Un banc qui exigerait
//  « exactement ces six portes » rougirait le jour d'une réparation —
//  c'est-à-dire le seul jour où tout va bien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { pruefeG8, schreibt, repositoriesVon, libFunktionenVon, ruftAuf, LIB_TORE }
  from "../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// ------------------------------------------------------------
//  ① LE FAUX DÉPÔT
// ------------------------------------------------------------
let boden = null;

const REPO_MODUL = `
import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";

const _rohRoh = {
  async liste() { return sGet("state:x", []); },
  /** Une phrase de commentaire qui contient le mot permis (le piege du
   *  premier essai : un mot dans un bloc /** … *\\/ n'est pas une methode). */
  async anlegen(f, akteur) { await sSet("state:x", f); return f; },
  async loeschen(id, akteur) { await sSet("state:x", id); return id; },
  async kaskadeIntern(id) { await sSet("state:x", id); return id; },
  async mitarbeiterEntfernt(id) { await sSet("state:x", id); return id; },
};
export const demoRepository = seriellesRepository("state:x", _rohRoh, { nurLesen: ["liste"] });
`;

const SCHIRM_JSX = `
import { demoRepository } from "../repository.js";
import { darfSchreiben } from "../../../lib/roles.js";
export default function DemoBereich({ drole }) {
  const darf = darfSchreiben("plan", drole);
  // un homonyme LOCAL : il ne prouve rien pour la porte du repository
  const loeschen = async (d) => { await autreChose(d.id); };
  return <div>
    {darf && <button onClick={() => demoRepository.anlegen({}, "moi")}>Anlegen</button>}
    <button onClick={() => loeschen({})}>Löschen</button>
  </div>;
}
`;

// L'écran d'un AUTRE module qui appelle SA porte à lui, du même nom : la
// preuve appartient à l'autre (le cas mesuré `verwaltungRepository`
// / `fuhrparkRepository.mitarbeiterEntfernt`).
const FREMD_JSX = `
import { anderesRepository } from "../../autre/repository.js";
import { demoRepository } from "../../demo/repository.js";
export default function Fremd() {
  return <button onClick={() => anderesRepository.mitarbeiterEntfernt("x")}>Austritt</button>;
}
`;

const KASKADE = `
import { demoRepository } from "../demo/repository.js";
export const rufer = { async lauf(id) { return demoRepository.kaskadeIntern(id); } };
`;

function schreibeBoden(bekannt) {
  const w = mkdtempSync(join(tmpdir(), "g8-"));
  mkdirSync(join(w, "src", "modules", "demo", "components"), { recursive: true });
  mkdirSync(join(w, "src", "modules", "fremd", "components"), { recursive: true });
  mkdirSync(join(w, "src", "lib"), { recursive: true });
  mkdirSync(join(w, "docs", "AUTOPILOT", "V10"), { recursive: true });
  writeFileSync(join(w, "src", "modules", "demo", "repository.js"), REPO_MODUL);
  writeFileSync(join(w, "src", "modules", "demo", "components", "DemoBereich.jsx"), SCHIRM_JSX);
  writeFileSync(join(w, "src", "modules", "fremd", "components", "Fremd.jsx"), FREMD_JSX);
  writeFileSync(join(w, "src", "modules", "fremd", "kaskade.js"), KASKADE);
  for (const t of LIB_TORE) writeFileSync(join(w, "src", "lib", t), "export function nichts(){return 1;}\n");
  if (bekannt) writeFileSync(join(w, "docs", "AUTOPILOT", "V10", "G8-BEKANNT.json"), JSON.stringify(bekannt));
  return w;
}

beforeAll(() => { boden = schreibeBoden(null); });
afterAll(() => { if (boden) rmSync(boden, { recursive: true, force: true }); });

describe("V10 · G8 ① la règle, jouée sur des fixtures", () => {
  it("la porte qui a un bouton est VERTE, celle qui n'en a pas est ROUGE et NOMMÉE", () => {
    const b = pruefeG8(boden);
    const rot = b.rot.map((r) => r.schluessel);
    expect(b.gruen, "anlegen() est sous un bouton gardé par darfSchreiben")
      .toContain("demo/demoRepository.anlegen");
    expect(rot, "kaskadeIntern() n'a aucun écran — et rien ne la tolère encore")
      .toContain("demo/demoRepository.kaskadeIntern");
    expect(b.verdikt).toBe("ROUGE");
  });

  it("une LECTURE déclarée `nurLesen` n'est jamais une porte d'écriture", () => {
    const b = pruefeG8(boden);
    const alle = [...b.gruen, ...b.gelb.map((g) => g.schluessel), ...b.rot.map((r) => r.schluessel)];
    expect(alle).not.toContain("demo/demoRepository.liste");
  });

  it("un HOMONYME LOCAL ne verdit pas la porte du repository (DatencenterView, 04.09)", () => {
    const b = pruefeG8(boden);
    expect(b.rot.map((r) => r.schluessel),
      "l'écran appelle SON `loeschen` local, pas celui du repository")
      .toContain("demo/demoRepository.loeschen");
  });

  it("un appel qui appartient à un AUTRE repository ne verdit pas celle-ci (fuhrpark, 04.09)", () => {
    const b = pruefeG8(boden);
    expect(b.rot.map((r) => r.schluessel),
      "`anderesRepository.mitarbeiterEntfernt` prouve l'autre porte, pas celle-ci")
      .toContain("demo/demoRepository.mitarbeiterEntfernt");
  });

  it("un mot de COMMENTAIRE n'est pas une porte (« permis », « seulement »)", () => {
    const b = pruefeG8(boden);
    const alle = [...b.gruen, ...b.gelb.map((g) => g.schluessel), ...b.rot.map((r) => r.schluessel)];
    expect(alle.filter((k) => /\.(permis|seulement)$/.test(k))).toEqual([]);
  });

  it("l'écran SANS garde de rôle est JAUNE, pas rouge — et il est nommé", () => {
    // On rejoue le même sol, écran dégarni : la porte garde son bouton,
    // elle perd sa garde de rôle. G8 ne rougit pas là où elle n'a pas la
    // preuve d'un droit ; elle inscrit la file d'attente.
    const w = schreibeBoden(null);
    const p = join(w, "src", "modules", "demo", "components", "DemoBereich.jsx");
    writeFileSync(p, readFileSync(p, "utf8").replace(/darfSchreiben\([^)]*\)/g, "true")
      .replace(/import \{ darfSchreiben \}[^\n]*\n/, ""));
    const b = pruefeG8(w);
    expect(b.gelb.map((g) => g.schluessel)).toContain("demo/demoRepository.anlegen");
    expect(b.rot.map((r) => r.schluessel)).not.toContain("demo/demoRepository.anlegen");
    rmSync(w, { recursive: true, force: true });
  });
});

describe("V10 · G8 ② la tolérance ne se croit pas sur parole", () => {
  const cle = "demo/demoRepository.kaskadeIntern";

  it("une cascade VÉRIFIÉE tolère la porte", () => {
    const w = schreibeBoden({ eintraege: [{ porte: cle, art: "kaskade",
      gerufen_von: ["src/modules/fremd/kaskade.js"],
      grund: "porte interne : la cascade la joue, l'écran vit un cran plus haut" }] });
    const b = pruefeG8(w);
    expect(b.rot.map((r) => r.schluessel)).not.toContain(cle);
    expect(b.zahlen.toleriert).toBe(1);
    rmSync(w, { recursive: true, force: true });
  });

  it("une cascade dont l'appelant N'APPELLE PAS est REFUSÉE, et la porte redevient rouge", () => {
    const w = schreibeBoden({ eintraege: [{ porte: cle, art: "kaskade",
      gerufen_von: ["src/modules/fremd/components/Fremd.jsx"], grund: "un motif écrit" }] });
    const b = pruefeG8(w);
    expect(b.rot.map((r) => r.schluessel)).toContain(cle);
    expect(b.bekanntFehler.join(" ")).toMatch(/n'appelle pas kaskadeIntern/);
    rmSync(w, { recursive: true, force: true });
  });

  it("une tolérance SANS MOTIF est refusée", () => {
    const w = schreibeBoden({ eintraege: [{ porte: cle, art: "kaskade",
      gerufen_von: ["src/modules/fremd/kaskade.js"], grund: "  " }] });
    const b = pruefeG8(w);
    expect(b.bekanntFehler.join(" ")).toMatch(/aucun motif écrit/);
    rmSync(w, { recursive: true, force: true });
  });

  it("une DÉCISION TERMINALE ne se range jamais dans « outil » ni « migration »", () => {
    const w = schreibeBoden({ eintraege: [{ porte: "demo/demoRepository.loeschen",
      art: "werkzeug", grund: "on s'en sert en interne" }] });
    const b = pruefeG8(w);
    expect(b.bekanntFehler.join(" ")).toMatch(/TERMINALE/);
    expect(b.rot.map((r) => r.schluessel)).toContain("demo/demoRepository.loeschen");
    rmSync(w, { recursive: true, force: true });
  });

  it("une tolérance PÉRIMÉE (porte disparue ou renommée) est dénoncée", () => {
    const w = schreibeBoden({ eintraege: [{ porte: "demo/demoRepository.gibtEsNichtMehr",
      art: "migration", grund: "au boot" }] });
    const b = pruefeG8(w);
    expect(b.bekanntFehler.join(" ")).toMatch(/tolérance périmée/);
    rmSync(w, { recursive: true, force: true });
  });

  it("« privat » ne couvre que le préfixe _", () => {
    const w = schreibeBoden({ eintraege: [{ porte: cle, art: "privat", grund: "interne" }] });
    const b = pruefeG8(w);
    expect(b.bekanntFehler.join(" ")).toMatch(/réservé au préfixe _/);
    rmSync(w, { recursive: true, force: true });
  });
});

describe("V10 · G8 ③ les briques, une par une", () => {
  it("une LECTURE déclarée `nurLesen` est lue MÊME si un commentaire la sépare de l'accolade", () => {
    // 15.10.2026 (K12, sur une mesure de K1) — LE TÉMOIN QUI MANQUAIT.
    // La forme (a) exigeait `{` IMMÉDIATEMENT suivi de `nurLesen`
    // (`\{\s*nurLesen`), et `\s*` ne franchit pas un commentaire. Le témoin
    // de ce banc écrivait la déclaration SUR UNE LIGNE, donc le défaut ne
    // pouvait pas s'y voir. La vraie source, elle, commente ses décisions :
    // `src/modules/chat/repository.js:1132` pose NEUF lignes de commentaire
    // entre l'accolade et son `nurLesen`, et les quatre lectures déclarées
    // étaient perdues — `chatRepository.abteilungPosteingang` était comptée
    // porte d'ÉCRITURE. Elle ne portait PAS pour autant un faux rouge, et je
    // l'avais d'abord écrit de travers : son FAIL au banc (LIVE RIGHT
    // REMOVED) est une mesure NOMMÉE par la preuve, que la loi garde même sur
    // une lecture. Le défaut était LATENT — portes d'écriture 513 → 512,
    // lectures 159 → 160, zéro cellule de colonne changée.
    //
    // La forme (a bis) de ce même fichier (`reWache`) ne tombait pas dans ce
    // trou : elle capture une QUEUE puis cherche `nurLesen` dedans. La
    // correction est donc l'idiome que ce fichier possédait déjà, appliqué à
    // sa forme sœur — pas une technique neuve, et surtout pas une seconde
    // vérité sur la même source.
    const quelle = [
      'export const kommentiertesRepository = seriellesRepository("state:k", _kRoh, {',
      "  // Une décision se commente, et le commentaire ne doit pas effacer la",
      "  // décision : les deux lectures ci-dessous sont déclarées, donc elles",
      "  // font autorité.",
      '  nurLesen: ["liste", "bilanz"],',
      "});",
      "const _kRoh = {",
      "  async liste() { return sGet(K); },",
      "  async bilanz() { return sGet(K); },",
      "  async schreiben(x) { await sSet(K, x); },",
      "};",
    ].join("\n");
    const rs = repositoriesVon(quelle, "src/modules/k/repository.js");
    const r = rs.find((x) => x.exportName === "kommentiertesRepository");
    expect(r, "la déclaration n'est plus vue du tout").toBeTruthy();
    expect([...r.nurLesen].sort(), "le commentaire a effacé le `nurLesen` déclaré").toEqual(["bilanz", "liste"]);

    // ET SUR LA VRAIE SOURCE, parce que mon premier témoin a été VERT pendant
    // que le cas réel restait cassé : il était COURT. La première correction
    // prenait une fenêtre de 600 caractères, et l'appel réel en fait 1 107
    // avec son `nurLesen` au caractère 649 — le témoin synthétique passait,
    // la seule porte qui portait le défaut restait fausse. Un témoin qui ne
    // ressemble pas au cas réel ne prouve rien : celui-ci EST le cas réel.
    const echt = repositoriesVon(
      readFileSync(join(RACINE, "src", "modules", "chat", "repository.js"), "utf8"),
      "src/modules/chat/repository.js",
    ).find((x) => x.exportName === "chatRepository");
    expect(echt, "`chatRepository` n'est plus vu du tout").toBeTruthy();
    expect([...echt.nurLesen].sort(), "les quatre lectures déclarées à chat/repository.js:1132 sont perdues")
      .toEqual(["abteilungPosteingang", "bilanz", "meineAbteilungsFaeden", "nachrichten"]);
  });

  it("`nurLesen` fait autorité ; un nom de lecture qui écrit reste une écriture", () => {
    const nl = new Set(["liste"]);
    expect(schreibt({ name: "liste", koerper: "" }, nl)).toBe(false);
    expect(schreibt({ name: "istGeschlossen", koerper: "return 1;" }, nl)).toBe(false);
    expect(schreibt({ name: "statusList", koerper: 'await sSet("k", 1);' }, nl),
      "un nom de lecture qui pose sur le disque n'est pas une lecture").toBe(true);
    expect(schreibt({ name: "faireQuelqueChose", koerper: "" }, nl),
      "sans déclaration, la présomption est l'écriture").toBe(true);
  });

  it("les portes de src/lib se jugent STRICTEMENT (pas de présomption)", () => {
    expect(schreibt({ name: "backupDateiname", koerper: "return n;" }, null, true)).toBe(false);
    expect(schreibt({ name: "sicherungAblegen", koerper: 'await sSet("k", 1);' }, null, true)).toBe(true);
  });

  it("un appel se distingue d'une définition", () => {
    expect(ruftAuf("async mitarbeiterEntfernt(id) {", "mitarbeiterEntfernt")).toBe(false);
    expect(ruftAuf("await x.mitarbeiterEntfernt(id);", "mitarbeiterEntfernt")).toBe(true);
    expect(ruftAuf("await dateiIndexieren(id);", "dateiIndexieren")).toBe(true);
  });

  it("le parseur rend les méthodes du repository, jamais les mots du commentaire", () => {
    const rs = repositoriesVon(REPO_MODUL, "x/repository.js");
    expect(rs).toHaveLength(1);
    expect(rs[0].exportName).toBe("demoRepository");
    expect(rs[0].methoden.map((m) => m.name).sort())
      .toEqual(["anlegen", "kaskadeIntern", "liste", "loeschen", "mitarbeiterEntfernt"]);
    expect(rs[0].nurLesen.has("liste")).toBe(true);
  });

  it("le parseur de src/lib rend les fonctions exportées", () => {
    const fns = libFunktionenVon('export async function a(x){ return 1; }\nexport function b(){ }\n');
    expect(fns.map((f) => f.name)).toEqual(["a", "b"]);
  });
});

describe("V10 · G8 ④ le dépôt RÉEL — la garde soutient ce qu'elle dit", () => {
  const echt = pruefeG8(RACINE);

  it("elle mesure vraiment le dépôt : des dizaines de portes d'écriture, pas zéro", () => {
    expect(echt.zahlen.porten, "un scanner qui ne trouve rien ne garde rien")
      .toBeGreaterThan(100);
    expect(echt.zahlen.gruen + echt.zahlen.gelb).toBeGreaterThan(50);
  });

  it("chaque porte ROUGE existe, à la ligne annoncée, et porte bien ce nom", () => {
    for (const r of echt.rot) {
      const [datei, zeile] = r.wo.split(":");
      const p = join(RACINE, datei);
      expect(existsSync(p), `${r.schluessel} : ${datei} doit exister`).toBe(true);
      const l = readFileSync(p, "utf8").split("\n")[Number(zeile) - 1] || "";
      expect(l, `${r.schluessel} : la ligne ${zeile} doit porter la méthode`)
        .toMatch(new RegExp(`\\b${r.name}\\b`));
    }
  });

  it("aucune tolérance du dépôt n'est refusée — motif écrit, appelant vérifié", () => {
    expect(echt.bekanntFehler, "G8-BEKANNT.json doit se vérifier entièrement").toEqual([]);
    expect(echt.zahlen.toleriert, "la tolérance existe et elle est vérifiée")
      .toBeGreaterThan(0);
  });

  it("la liste rouge du jour RECOUPE l'audit des 100 scénarios", () => {
    // L'audit nomme quatorze portes sans écran. G8 doit en retrouver
    // au moins celles qui n'ont pas encore été réparées — sinon elle
    // mesure autre chose que ce que le propriétaire a fait mesurer.
    const audit = join(RACINE, "docs", "AUTOPILOT", "SZENARIEN-100-BILDSCHIRME.md");
    const texte = readFileSync(audit, "utf8");
    const rot = echt.rot.map((r) => r.name);
    // 04.09.2026 (05 h 55, session) : la ronde 7 a vide la liste rouge (G8 VERT, 0 porte sans ecran).
    // Rien a recouper — le recoupement ne vaut que pour une liste NON vide ; une garde verte n est pas un banc rouge.
    if (rot.length === 0) return;
    const gemeinsam = rot.filter((n) => texte.includes(n));
    expect(gemeinsam.length, `aucune des portes rouges (${rot.join(", ")}) n'est nommée par l'audit`)
      .toBeGreaterThan(0);
  });

  it("le garde de complétude a BRANCHÉ G8, sans perdre l'annexe manuelle (K-1750)", () => {
    const v = readFileSync(join(RACINE, "scripts", "v10", "gardes", "vollstaendigkeit.mjs"), "utf8");
    expect(v).toMatch(/import \{ pruefeG8 \} from "\.\/g8-bildschirm-je-tuer\.mjs"/);
    expect(v).toMatch(/G8 · portes d'écriture avec écran/);
    // la queue humaine se recolle toujours : G8 ne doit pas avoir défait
    // la réparation du 03.09.
    expect(v).toMatch(/const ab = alt\.findIndex/);
    expect(v).toMatch(/writeFileSync\(bericht, md \+ schwanz\)/);
  });

  it("le scanner n'écrit RIEN — il lit, il ne se raconte pas", () => {
    const s = readFileSync(join(RACINE, "scripts", "v10", "gardes", "g8-bildschirm-je-tuer.mjs"), "utf8");
    expect(s).not.toMatch(/writeFileSync/);
  });
});
