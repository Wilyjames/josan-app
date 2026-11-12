// ============================================================
//  SPUR · STATISTIK — LES CINQ ÉCRITURES DE LA PORTE, RELUES DANS LE
//  JOURNAL UNIVERSEL (doctrine n°158, étalon n°273).
//
//  CE QUI L'A FAIT NAÎTRE. La dette du n°158 tolérait encore cinq noms pour
//  ce module (`BEKANNT.statistik`) : kostenmodellSetzen,
//  kostenmodellZuruecksetzen, zuordnungSetzen, eigeneKostenSpeichern,
//  eigeneKostenLoeschen. Les cinq POSENT leur `logEreignis` depuis le
//  02/03.09.2026 — mais rien ne le vérifiait EN MARCHE : le seul banc du
//  territoire (agenten-r19-zuordnung-verlauf) lit le TEXTE de la source, et
//  un texte qui contient « logEreignis » ne prouve pas qu'une ligne arrive
//  au lecteur du Verlauf, ni qu'elle porte le bon domaine, la bonne action,
//  la bonne référence, ni l'euro qui a bougé (Q7).
//
//  CE QUI EST MESURÉ ICI. Le chemin RÉEL : repository (backend kv sur MEM,
//  celui de la recette) → lib/verlauf.js → `verlaufListe("statistik")`, le
//  lecteur de l'écran Verlauf. Aucun mock, aucun réseau.
//
//  ET LA PREUVE QUE LA DETTE EST SOLDÉE : les deux détecteurs de la maison —
//  le LARGE (n°158, clause ⑦) et le FIN (banc SPUR) — rendent zéro écriture
//  muette pour ce repository. `BEKANNT.statistik` peut donc sortir en
//  ENTIER : un nom réparé qui reste dans la liste n'interdit plus rien pour
//  lui, il l'autoriserait à redevenir muet.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
// les VRAIS voisins : le journal universel et son lecteur, non mockés.
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { statistikRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);                                   // KV en mémoire — I/O seulement
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker" });
});

/** La ligne d'un acte, telle que l'écran Verlauf la lit. */
async function zeile(aktion, ref) {
  const log = await verlaufListe("statistik");
  return log.find((e) => e.aktion === aktion && (ref == null || e.ref === ref));
}

/** La forme canonique exigée par le cahier §1 (date, auteur, rôle, ref). */
function formGeprueft(e, { aktion, ref }) {
  expect(e, `aucune entrée « ${aktion} » dans le Verlauf`).toBeTruthy();
  expect(e.domaene, "mauvais domaine — l'écran filtre là-dessus").toBe("statistik");
  expect(e.aktion).toBe(aktion);
  expect(e.ref, "sans référence d'objet").toBe(ref);
  expect(e.ts, "sans horodatage").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(e.akteur, "sans auteur").toBe("le propriétaire");
  expect(e.rolle, "sans rôle — le cahier exige utilisateur ET rôle").toBe("Statistiker");
}

describe("SPUR · statistik — chaque écriture durable se relit dans le Verlauf", () => {
  // ---------- 1) le modèle de coûts ----------
  it("kostenmodellSetzen — la règle d'une catégorie, avec la règle d'AVANT", async () => {
    await statistikRepository.kostenmodellSetzen({ kategorie: "verpflegung", wirkung: "direkt" });
    let e = await zeile("kostenmodell_gesetzt", "verpflegung");
    formGeprueft(e, { aktion: "kostenmodell_gesetzt", ref: "verpflegung" });
    expect(e.vorher, "la première pose n'a pas d'état d'avant").toBeNull();
    expect(e.nachher).toBe("direkt");

    // Régler une SECONDE fois doit nommer ce qui a été remplacé : sans cela,
    // personne ne peut dire vers quoi les euros ont basculé.
    await statistikRepository.kostenmodellSetzen({ kategorie: "verpflegung", wirkung: "pauschal_tage" });
    const alle = (await verlaufListe("statistik")).filter((x) => x.aktion === "kostenmodell_gesetzt");
    expect(alle, "deux réglages, deux lignes").toHaveLength(2);
    e = alle.find((x) => x.nachher === "pauschal_tage");
    expect(e.vorher, "l'ancienne règle manque").toBe("direkt");
    expect(e.details.kategorie).toBe("verpflegung");
  });

  it("kostenmodellZuruecksetzen — le retour au standard nomme la règle effacée", async () => {
    await statistikRepository.kostenmodellSetzen({ kategorie: "unterkunft", wirkung: "aufteilen" });
    await statistikRepository.kostenmodellZuruecksetzen({ kategorie: "unterkunft",
      grund: "Aufteilung war ein Versuch" });
    const e = await zeile("kostenmodell_zurueckgesetzt", "unterkunft");
    formGeprueft(e, { aktion: "kostenmodell_zurueckgesetzt", ref: "unterkunft" });
    expect(e.vorher, "on efface une règle sans dire laquelle").toBe("aufteilen");
    expect(e.nachher, "après un reset il n'y a plus de règle propre").toBeNull();
  });

  // ---------- 2) la Zuordnung : l'argent change de chantier (Q7) ----------
  it("zuordnungSetzen — d'où l'argent part et où il va, à chaque décision", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "bestaetigt" });
    let e = await zeile("kosten_zuordnung", "kp-1");
    formGeprueft(e, { aktion: "kosten_zuordnung", ref: "kp-1" });
    expect(e.vorher, "l'état d'avant est « Vorschlag offen »").toBe("vorschlag");
    expect(e.nachher).toBe("bestaetigt");

    // Réaffectation manuelle : le CHANTIER choisi par l'homme est la moitié
    // de la décision — une ligne qui ne le porte pas ne dit pas où l'euro est parti.
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell", baustelle: "Karlsruhe Gbf" });
    const alle = (await verlaufListe("statistik")).filter((x) => x.aktion === "kosten_zuordnung" && x.ref === "kp-1");
    expect(alle, "deux décisions, deux lignes").toHaveLength(2);
    e = alle.find((x) => x.vorher === "bestaetigt");
    expect(e.nachher, "le chantier d'arrivée manque").toBe("manuell → Karlsruhe Gbf");
    expect(e.details.baustelle).toBe("Karlsruhe Gbf");

    // Remise à zéro : la décision disparaît de la donnée, jamais du journal.
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "vorschlag" });
    const reset = (await verlaufListe("statistik"))
      .filter((x) => x.aktion === "kosten_zuordnung" && x.ref === "kp-1")
      .find((x) => x.nachher === "vorschlag");
    expect(reset, "défaire une Zuordnung est une décision, elle se trace aussi").toBeTruthy();
    expect(reset.vorher).toBe("manuell → Karlsruhe Gbf");
    const u = await statistikRepository.uebersicht();
    expect(u.zuordnungen["kp-1"], "la donnée, elle, est bien revenue au Vorschlag").toBeUndefined();
  });

  // ---------- 3) les Kosten propres : une décision d'argent (Q7) ----------
  it("eigeneKostenSpeichern — le montant en euro à la saisie ET à la modification", async () => {
    const k = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "Nachunternehmer", bezeichnung: "Fremdleistung",
      betrag: 480, baustelle: "Speyer Bf", verteilungsregel: "direkt",
    });
    let e = await zeile("eigene_kosten_erfasst", k.id);
    formGeprueft(e, { aktion: "eigene_kosten_erfasst", ref: k.id });
    expect(e.vorher, "une saisie n'a pas d'état d'avant").toBeNull();
    // Q7 : une décision d'argent se trace AVEC son montant, au format de la maison.
    expect(e.nachher, "le montant manque au journal").toContain("480,00 €");
    expect(e.details.betrag).toBe(480);
    expect(e.details.baustelle).toBe("Speyer Bf");

    await statistikRepository.eigeneKostenSpeichern({ id: k.id, kategorie: "verpflegung", betrag: 90 });
    e = await zeile("eigene_kosten_geaendert", k.id);
    formGeprueft(e, { aktion: "eigene_kosten_geaendert", ref: k.id });
    expect(e.vorher, "l'ancien montant manque — la baisse serait inexplicable").toContain("480,00 €");
    expect(e.nachher).toContain("90,00 €");
  });

  it("eigeneKostenLoeschen — le coût qui disparaît laisse son montant derrière lui", async () => {
    const k = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "verpflegung", bezeichnung: "Kantine", betrag: 125.5,
      baustelle: "Homburg", verteilungsregel: "direkt",
    });
    await statistikRepository.eigeneKostenLoeschen(k.id, undefined, { grund: "Kantine storniert" });
    const e = await zeile("eigene_kosten_geloescht", k.id);
    formGeprueft(e, { aktion: "eigene_kosten_geloescht", ref: k.id });
    expect(e.vorher, "un coût effacé sans son montant fait chuter une rentabilité en silence")
      .toContain("125,50 €");
    expect(e.nachher, "une suppression laisse un « après » vide").toBeNull();
    expect(e.details.betrag).toBe(125.5);
    const u = await statistikRepository.uebersicht();
    expect(u.eigeneKosten, "la donnée est bien partie").toHaveLength(0);
  });

  // ---------- 4) la trace suit l'écriture, elle ne la précède pas ----------
  it("une écriture REFUSÉE n'écrit aucune ligne — la trace vient APRÈS le succès", async () => {
    await expect(statistikRepository.zuordnungSetzen({ kostenId: "kp-9", status: "manuell" }))
      .rejects.toThrow(/Baustelle/);
    await expect(statistikRepository.kostenmodellSetzen({ kategorie: "verpflegung", wirkung: "xxx" }))
      .rejects.toThrow(/Wirkung/);
    await expect(statistikRepository.eigeneKostenSpeichern({ kategorie: "frei", betrag: 10 }))
      .rejects.toThrow();
    expect(await verlaufListe("statistik"), "un refus a laissé une ligne au Verlauf").toEqual([]);
  });

  it("aucun acte n'est écrit DEUX fois", async () => {
    const k = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "verpflegung", betrag: 12, baustelle: "BS Nord", verteilungsregel: "direkt",
    });
    await statistikRepository.eigeneKostenLoeschen(k.id, undefined, { grund: "Falsch gebucht" });
    const log = await verlaufListe("statistik");
    for (const aktion of ["eigene_kosten_erfasst", "eigene_kosten_geloescht"])
      expect(log.filter((e) => e.aktion === aktion && e.ref === k.id).length, `${aktion} écrite deux fois`).toBe(1);
  });
});

// ------------------------------------------------------------
//  LA DETTE, COMPTÉE AVEC LES DEUX DÉTECTEURS DE LA MAISON.
//  Tant que ce banc est vert, `BEKANNT.statistik` (n°158) ne garde plus
//  aucun nom vivant : la ligne entière peut sortir de la liste.
// ------------------------------------------------------------
const NETT = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const REPO = NETT(readFileSync(new URL("../repository.js", import.meta.url), "utf8"));

/** Le détecteur LARGE — celui du n°158, clause ⑦ : chaque corps est coupé à
 *  la méthode SUIVANTE, la dernière avale donc la queue du fichier. */
function stummLarge(src) {
  const re = /^ {2}async ([A-Za-z0-9_]+)\(/gm;
  const marks = []; let m;
  while ((m = re.exec(src))) marks.push({ name: m[1], start: m.index });
  const out = [];
  for (let i = 0; i < marks.length; i++) {
    const body = src.slice(marks[i].start, i + 1 < marks.length ? marks[i + 1].start : src.length);
    if (/\bsSet\(/.test(body) && !/logEreignis\(|spure\(/.test(body)) out.push(marks[i].name);
  }
  return [...new Set(out)];
}

/** Le détecteur FIN — celui du banc SPUR : chaque corps est coupé à SA
 *  propre fermeture. */
function stummFin(src) {
  const L = src.split("\n"); const out = [];
  for (let i = 0; i < L.length; i++) {
    const m = /^ {2}async ([A-Za-z0-9_]+)\(/.exec(L[i]);
    if (!m) continue;
    let j = i;
    if (!/\},\s*$/.test(L[i]))
      for (j = i + 1; j < L.length && !/^ {2}\},?\s*$/.test(L[j]); j++);
    const body = L.slice(i, Math.min(j, L.length - 1) + 1).join("\n");
    if (/\bsSet\(/.test(body) && !/logEreignis\(|spure\(/.test(body)) out.push(m[1]);
  }
  return [...new Set(out)];
}

describe("SPUR · statistik — la dette du n°158 est soldée, des DEUX façons de la compter", () => {
  it("SAIN — les détecteurs voient encore une écriture muette (source-témoin)", () => {
    const TEMOIN = [
      "export const x = {",
      "  async stummSchreiben(a) { await sSet(KEY, a); },",
      "  async lautSchreiben(a) { await sSet(KEY, a); await logEreignis({ domaene: \"t\" }); },",
      "};",
    ].join("\n");
    expect(stummLarge(TEMOIN)).toEqual(["stummSchreiben"]);
    expect(stummFin(TEMOIN)).toEqual(["stummSchreiben"]);
  });

  it("le détecteur FIN ne trouve plus rien dans statistik/repository.js", () => {
    expect(stummFin(REPO)).toEqual([]);
  });

  it("le détecteur LARGE non plus — le seed démo ne ferme plus le fichier", () => {
    // 03.09.2026 : le seed était en queue de fichier, son `sSet` était mis au
    // compte de `kostenmodellZuruecksetzen` (dernière méthode de la façade).
    // Remonté avant la façade, il n'accuse plus personne.
    expect(stummLarge(REPO)).toEqual([]);
    expect(REPO.indexOf("seedeDemoStatistik"), "le seed est retombé après la façade")
      .toBeLessThan(REPO.indexOf("_statistikRepositoryRoh"));
  });

  it("les cinq méthodes appellent bien le journal universel", () => {
    expect(REPO).toContain('from "../../lib/verlauf.js"');
    for (const aktion of ["kostenmodell_gesetzt", "kostenmodell_zurueckgesetzt",
      "kosten_zuordnung", "eigene_kosten_erfasst", "eigene_kosten_geaendert",
      "eigene_kosten_geloescht"])
      expect(REPO, `l'action ${aktion} a disparu de la source`).toContain(aktion);
  });
});
