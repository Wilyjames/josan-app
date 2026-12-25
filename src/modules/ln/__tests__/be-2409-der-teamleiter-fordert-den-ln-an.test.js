// ============================================================
//  24.09.2026 (bloc BE) — LE TEAMLEITER RECLAME UN LEISTUNGSNACHWEIS, ET
//  RIEN D AUTRE DU LN. Decision de Proprietaire : « droit etroit ».
//
//  Mesure a l ecran (ancre teamleiter-ln-anfordern, BEWEIS-BE-teamleiter,
//  tours du 23.09 au 24.09) : « 📨 LN anfordern » clique sur une
//  Baustellenbox du LN-Management, toast « Keine Berechtigung: Rolle
//  „Teamleiter“ darf im Bereich „Leistungsnachweise“ nicht schreiben »
//  (muet avant 08eca24f). Les deux boutons (« LN anfordern » / « Erneut
//  erinnern ») passent par `mgmt.lnAnfordern(box)` → hooks.js `lnAnfordern`
//  → `lnAnfrageRepository.anfordern`, gardee par `torWache("ln")`.
//
//  Le remede est un domaine ETROIT, `ln_anforderung` (roles.js) : EXACTEMENT
//  `ln` plus le Teamleiter, pour LA RECLAMATION — ses deux portes, `anfordern`
//  et son retour `erledigen` (carte `je`). Un geste ouvert sans son retour
//  n en est pas un : le Teamleiter depose deja le fichier (`lnHochladen`, sous
//  `dateien` depuis le 03.09), et la cloture suit ce depot dans le meme hook.
//  L acceptation, le refus et la marque « recu » restent, eux, sous `ln`.
//
//  DEUX ETAGES (n°303 : ni jsdom ni testing-library ici) :
//   UNIT  — la vraie porte, sous l acteur de session de chaque profil.
//   KETTE — l ecran → le hook → la porte, lus a la source.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { fileURLToPath } from "node:url";
import { dirname, join, relative, sep } from "node:path";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import {
  SCHREIB_BEREICHE, DISPO_ALLOW, schreibRollen, darfSchreiben, unentziehbar, schreibRechteFehler,
  setSchreibRechteAktuell,
} from "../../../lib/roles.js";
import { _resetDemo, notificationsRepository } from "../../notifications/repository.js";
import { lnAnfrageRepository } from "../anfrageRepository.js";
import { lnManagementRepository } from "../managementRepository.js";
import { lmvQuelle } from "./_ln-struktur-a.js"; import { lmvVorC, boxVorC } from "./_ln-struktur-c.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs

const HIER = dirname(fileURLToPath(import.meta.url));
const SRC_DIR = join(HIER, "..", "..", "..");
const lies = (...p) => readFileSync(join(SRC_DIR, ...p), "utf8");

const BOX = {
  key: "05.10-11.10.26|3|4", tag: "05.10-11.10.26", bi: 3, titel: "BE-EL2 Anforderungskasten 2026-10-09",
  anr: "BE-EL2-A1", von: "2026-10-09", bis: "2026-10-09",
  empfaenger: [{ id: "m02", name: "M02 Emre Kaya" }], ganzesTeam: false,
};

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

const als = (drole, name = drole) => setVerlaufAkteur({ name, drole });
const reklamieren = (wer) => lnAnfrageRepository.anfordern({ ...BOX, wer });
const spuren = async (aktion) => (await verlaufListe()).filter((e) => e.aktion === aktion);

/** `zugriffVerweigert` n est pas attendu par la garde (un refus ne se fait
 *  pas attendre) : sa ligne arrive un tour de boucle plus tard. */
async function refusTrace(porte, rolle) {
  for (let i = 0; i < 100; i++) {
    const e = (await verlaufListe()).find((x) => x.aktion === "zugriff_verweigert" && x.ref === porte && x.rolle === rolle);
    if (e) return e;
    await new Promise((r) => setTimeout(r, 10));
  }
  return null;
}
/** La cloche part sans etre attendue (`melde`, best-effort) : on la guette. */
async function glocke(an) {
  for (let i = 0; i < 100; i++) {
    const l = await notificationsRepository.meldungenVomTyp(["ln_angefordert"]);
    const n = l.find((x) => x.an === an);
    if (n) return n;
    await new Promise((r) => setTimeout(r, 10));
  }
  return null;
}

// ------------------------------------------------------------
//  UNIT — la matrice : un domaine etroit, une mesure et pas un arbitrage
// ------------------------------------------------------------
describe("roles.js · ln_anforderung — `ln` plus le Teamleiter, rien d autre", () => {
  
  it("② le Teamleiter n entre PAS dans `ln` : rien d autre de la famille LN ne lui est ouvert", () => {
    expect(darfSchreiben("ln", "teamleiter")).toBe(false);
    expect(SCHREIB_BEREICHE.ln.standard, "la liste LN n a pas bouge").toEqual(["master", "chefin", "lnb"]);
  });

  it("③ reglable comme les autres ; `unentziehbar` protege master + chefin (Q9 resserree), comme `entscheidung_vorschlag`", () => {
    // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter »). `unentziehbar` ne filtre plus `DARF_RECHTE_AENDERN` mais `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1. La RECLAMATION du 24.09 (« droit etroit », « chasser, pas decider ») lui RESTE : elle n est pas de celles que l ordre retire, c est sa case qui se decoche.
    expect(unentziehbar("ln_anforderung").sort()).toEqual(["chefin", "master"]);
    expect(darfSchreiben("ln_anforderung", "teamleiter"), "il reclame toujours").toBe(true);
    // L ecran ACCEPTE desormais d enregistrer une liste sans le Teamleiter…
    expect(schreibRechteFehler("ln_anforderung", ["master", "chefin", "lnb"])).toBeNull();
    // …et il accepte d y ajouter un profil (la Geschaeftsfuehrung l ouvre d un clic).
    expect(schreibRechteFehler("ln_anforderung", ["master", "chefin", "lnb", "teamleiter", "einsatzleiter"])).toBeNull();
    // MESURE, PAS PROMESSE : une surcharge posee autrement (import, reseau)
    // mord quand meme sur la porte — voir ⑪.
    expect(darfSchreiben("ln_anforderung", "teamleiter", { ln_anforderung: ["master", "chefin", "lnb"] })).toBe(false);
    expect(schreibRollen("ln_anforderung", null)).toContain("teamleiter");
  });
});

// ------------------------------------------------------------
//  UNIT — la vraie porte, profil par profil
// ------------------------------------------------------------
describe("lnAnfrageRepository.anfordern · qui reclame, qui est refuse", () => {
  it("④ le Teamleiter RECLAME : la reclamation est posee « offen », la trace est ecrite a son nom, la cloche part chez l homme", async () => {
    als("teamleiter", "TL Tanja");
    const a = await reklamieren("TL Tanja");
    expect(a.status).toBe("offen");
    expect(a.mahnungen).toBe(0);
    expect(a.wer, "l auteur est ecrit dans la reclamation").toBe("TL Tanja");
    expect((await lnAnfrageRepository.list()).map((x) => x.key)).toEqual([BOX.key]);
    const [spur] = await spuren("ln_angefordert");
    expect(spur, "une ligne au Verlauf").toBeTruthy();
    expect(spur.akteur).toBe("TL Tanja");
    expect(spur.domaene, "la trace reste au domaine ln du Verlauf (filtre de la recette)").toBe("ln");
    expect(spur.ref).toBe(a.id);
    expect(spur.nachher).toBe("offen");
    expect(spur.details.baustelle).toBe(BOX.titel);
    expect(spur.details.empfaenger).toBe("M02 Emre Kaya");
    const n = await glocke("ma:m02");
    expect(n, "la cloche du Mitarbeiter").toBeTruthy();
    expect(n.id).toBe("ln-anfrage:" + a.id + ":m02");   // 26.10 : un id par destinataire (ln-anfordern-erreicht-jeden-sakra)
  });

  it("⑤ …et RELANCE : la meme reclamation passe a « Mahnung 1 », sans doublon, et la trace le dit", async () => {
    als("teamleiter", "TL Tanja");
    const a = await reklamieren("TL Tanja");
    const b = await reklamieren("TL Tanja");
    expect(b.id, "relancer n est pas dupliquer").toBe(a.id);
    expect(b.mahnungen).toBe(1);
    expect(await lnAnfrageRepository.list()).toHaveLength(1);
    const [spur] = await spuren("ln_anfrage_erinnert");
    expect(spur && spur.akteur).toBe("TL Tanja");
    expect(spur.vorher).toBe("Mahnung 0");
    expect(spur.nachher).toBe("Mahnung 1");
  });

  it("⑥ l Einsatzleitung reste refusee — zero ecriture, zero cloche, et le refus est trace sous le domaine neuf", async () => {
    als("einsatzleiter", "Nina");
    await expect(reklamieren("Nina")).rejects
      .toThrow(/Keine Berechtigung: Rolle „Einsatzleitung“ darf im Bereich „LN anfordern“ nicht schreiben/);
    expect(await lnAnfrageRepository.list(), "refus = rien dans le magasin").toEqual([]);
    expect(await spuren("ln_angefordert"), "aucune trace de reclamation").toEqual([]);
    expect(await notificationsRepository.meldungenVomTyp(["ln_angefordert"]), "aucune cloche").toEqual([]);
    const t = await refusTrace("anfordern", "einsatzleiter");
    expect(t, "zugriff_verweigert au Verlauf").toBeTruthy();
    expect(t.details && t.details.domaene).toBe("ln_anforderung");
  });

  it("⑦ le Statistiker reste refuse — zero ecriture", async () => {
    als("statistiker", "Stat");
    await expect(reklamieren("Stat")).rejects.toThrow(/Keine Berechtigung/);
    expect(await lnAnfrageRepository.list()).toEqual([]);
  });

  it("⑧ les autres profils que la decision ne nomme pas restent dehors", async () => {
    const dehors = Object.keys(DISPO_ALLOW).filter((p) => !["master", "chefin", "lnb", "teamleiter", "qm"].includes(p));
    // 01.10.2026 : le compte NE CHANGE PAS, et c est la mesure qui le dit.
    // Quinze profils moins les cinq du domaine font dix dehors, comme quatorze
    // moins quatre en faisaient dix. J avais ecrit onze par raisonnement ; le
    // banc a corrige le raisonnement.
    expect(dehors.length, "dix profils Dispo hors du domaine").toBe(10);
    for (const p of dehors) {
      als(p);
      await expect(reklamieren(p), p).rejects.toThrow(/Keine Berechtigung/);
    }
    expect(await lnAnfrageRepository.list()).toEqual([]);
  });

  it("⑨ lnb, chefin et master reclament comme avant", async () => {
    for (const p of ["lnb", "chefin", "master"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      als(p);
      const a = await reklamieren(p);
      expect(a.status, p).toBe("offen");
      expect(a.wer, p).toBe(p);
    }
  });

  it("⑩ LA CHAINE ENTIERE, SOUS LE TEAMLEITER : il depose le LN (`lnHochladen`, domaine `dateien`) PUIS referme la reclamation (`erledigen`, meme domaine etroit) — un geste ouvert a son retour", async () => {
    als("lnb", "LN");
    await reklamieren("LN");
    als("teamleiter", "TL Tanja");
    // (1) LE DEPOT. C est ce que font les deux gestes de l ecran
    // (`lnSelbstHochladen`, `lnAusDatencenter`) avant d appeler la cloture ;
    // la porte est sous `dateien`, ou le Teamleiter est depuis le 03.09.
    const dep = await lnManagementRepository.lnHochladen({ key: "05.10-11.10.26|3|4",
      fileId: "f-tl-1", fname: "ln.pdf", akteur: "TL Tanja", baustelle: BOX.titel,
      von: BOX.von, bis: BOX.bis, tage: [4] });
    expect(dep.rec.st, "le LN est ECRIT").toBe("hochgeladen");
    // (2) LA CLOTURE, que le hook appelle juste apres. Tant qu elle etait sous
    // `ln`, le Teamleiter ecrivait le fichier puis lisait « Keine Berechtigung
    // … Leistungsnachweise » : la reclamation restait « offen » avec sa cloche
    // « kritisch » chez l homme, et dans `lnSelbstHochladen` la propagation aux
    // Baustellen de meme A-Nummer (`gleicheBaustellenLnRec`) etait sautee.
    const r = await lnAnfrageRepository.erledigen({ key: BOX.key, grund: "hochgeladen" });
    expect(r.geaendert, "la reclamation se referme").toBe(1);
    const [a] = await lnAnfrageRepository.list();
    expect(a.status).toBe("erledigt");
    expect(a.erledigtGrund).toBe("hochgeladen");
    const [spur] = await spuren("ln_anfrage_erledigt");
    expect(spur, "la cloture est tracee").toBeTruthy();
    expect(spur.nachher).toBe("erledigt");
    // ET AUCUN REFUS N EST TOMBE ENTRE LES DEUX.
    expect(await refusTrace("erledigen", "teamleiter"), "aucun zugriff_verweigert sur la cloture").toBeNull();
  });

  it("⑩a la cloture est bien GARDEE, et sur le domaine etroit : un profil qui n y est pas est refuse, mot pour mot, sans rien changer", async () => {
    als("lnb", "LN");
    await reklamieren("LN");
    als("einsatzleiter", "Nina");
    await expect(lnAnfrageRepository.erledigen({ key: BOX.key, grund: "hochgeladen" }))
      .rejects.toThrow(/Keine Berechtigung: Rolle „Einsatzleitung“ darf im Bereich „LN anfordern“ nicht schreiben/);
    expect((await lnAnfrageRepository.list())[0].status, "rien n a bouge").toBe("offen");
    expect(await spuren("ln_anfrage_erledigt")).toEqual([]);
    const t = await refusTrace("erledigen", "einsatzleiter");
    expect(t && t.details && t.details.domaene).toBe("ln_anforderung");
  });

  it("⑩b le Teamleiter n ACCEPTE ni ne REFUSE ni ne RECOIT un LN : les portes de decision du LN restent sous `ln`", async () => {
    als("teamleiter", "TL Tanja");
    const key = "05.10-11.10.26|3|4";
    const rec = { st: "hochgeladen", fileId: "f-1", fname: "ln.pdf", wer: "M02" };
    await expect(lnManagementRepository.akzeptieren({ key, rec, akteur: "TL Tanja", baustelle: BOX.titel, wer: "M02" }))
      .rejects.toThrow(/„Leistungsnachweise“/);
    await expect(lnManagementRepository.alsErhalten({ key, rec, akteur: "TL Tanja", baustelle: BOX.titel, wer: "M02" }))
      .rejects.toThrow(/„Leistungsnachweise“/);
    await expect(lnManagementRepository.ablehnen({ key, rec, grundId: "unleserlich", note: "x", akteur: "TL Tanja",
      baustelle: BOX.titel, wer: "M02" })).rejects.toThrow(/„Leistungsnachweise“/);
    await expect(lnManagementRepository.boxAkzeptieren({ tag: BOX.tag, bi: BOX.bi, von: BOX.von, bis: BOX.bis,
      vonD: 4, bisD: 4, tage: [4], baustelle: BOX.titel, akteur: "TL Tanja" })).rejects.toThrow(/„Leistungsnachweise“/);
    expect(await lnManagementRepository.list(), "rien dans le magasin des LN").toEqual({});
  });

  it("⑩c MESURE, PAS PROMESSE : le DEPOT d un fichier LN (`lnHochladen`) n est pas sous `ln` mais sous `dateien`, ou le Teamleiter est depuis le 03.09 (R21) — ce domaine ne le lui donne pas et ne le lui retire pas", async () => {
    expect(darfSchreiben("dateien", "teamleiter"), "le Postfach (DARF_LN) le porte deja").toBe(true);
    const je = /wache:\s*torWache\("ln",\s*\{\s*je:\s*\{([^}]*)\}/.exec(lies("modules", "ln", "managementRepository.js"));
    const karte = Object.fromEntries([...je[1].matchAll(/([A-Za-z_$][\w$]*)\s*:\s*"([^"]+)"/g)].map((x) => [x[1], x[2]]));
    expect(karte.lnHochladen).toBe("dateien");
    expect(Object.values(karte), "aucune porte du LN-Management sous le domaine neuf").not.toContain("ln_anforderung");
  });

  it("⑪ la surcharge des Stammdaten mord sur la porte : retire, le Teamleiter est refuse ; ajoutee, l Einsatzleitung passe", async () => {
    setSchreibRechteAktuell({ ln_anforderung: ["master", "chefin", "lnb"] });
    als("teamleiter", "TL Tanja");
    await expect(reklamieren("TL Tanja")).rejects.toThrow(/„LN anfordern“/);
    expect(await lnAnfrageRepository.list()).toEqual([]);
    setSchreibRechteAktuell({ ln_anforderung: ["master", "chefin", "lnb", "teamleiter", "einsatzleiter"] });
    als("einsatzleiter", "Nina");
    expect((await reklamieren("Nina")).status).toBe("offen");
  });

  it("⑫ une surcharge de `ln` ne se reporte PAS sur la reclamation : le domaine part de sa propre liste", async () => {
    setSchreibRechteAktuell({ ln: ["master", "chefin"] });
    als("lnb", "LN");
    expect((await reklamieren("LN")).status, "lnb retire de `ln` reclame encore").toBe("offen");
  });

  it("⑬ MESURE, PAS PROMESSE : une session Mitarbeiter n est pas jugee par la garde (torwache.js : « mitarbeiter n est pas un profil ») — c est l absence de tout ecran qui la tient dehors (clause KETTE ⑯)", async () => {
    als("mitarbeiter", "M01");
    const a = await reklamieren("M01");
    expect(a.status, "la porte ecrit : la garde n a rien juge").toBe("offen");
  });
});

// ------------------------------------------------------------
//  KETTE — ecran → hook → porte (source)
// ------------------------------------------------------------
describe("KETTE · les boutons du LN-Management jusqu a la porte", () => {
  const VIEW = boxVorC(lmvVorC(lmvQuelle()));   // M9 (03.12) LN-STRUKTUR C-2 : le source d'avant C (paires exactes) ; l'encart « kompakt » de Fehlend (clé ln:struktur_1203) porte le MÊME geste, vérifié à part (⑭ bis)
  const HOOKS = lies("modules", "ln", "hooks.js");
  const ANF = lies("modules", "ln", "anfrageRepository.js");
  const APP = lies("legacy", "App.jsx");

  it("⑭ les deux boutons « LN anfordern » / « Erneut erinnern » appellent `mgmt.lnAnfordern(box)`, et la vue n appelle aucune porte de reclamation elle-meme", () => {
    expect(VIEW.match(/onClick=\{\(\) => mgmt\.lnAnfordern\(box\)\}/g) || []).toHaveLength(2);
    expect(VIEW.match(/offeneAnfrage\(box\) \? tt\("Erneut erinnern"\) : tt\("LN anfordern"\)/g) || []).toHaveLength(2);
    expect(VIEW, "aucun appel direct du repository").not.toMatch(/lnAnfrageRepository/);
  });
  it("⑭ bis LN-STRUKTUR C-2 : l'encart rangé de « Fehlend » (kompakt) appelle le MÊME geste, une fois — et rien d'autre", () => {
    const jetzt = lmvQuelle();
    expect(jetzt.match(/onClick=\{\(\) => mgmt\.lnAnfordern\(box\)\}/g) || []).toHaveLength(3);
    const k = jetzt.slice(jetzt.indexOf("{box.needsLn && boxHatUpload(box) && kompakt &&"), jetzt.indexOf("{box.needsLn && boxHatUpload(box) && !kompakt &&"));
    expect(k.match(/onClick=\{\(\) => mgmt\.lnAnfordern\(box\)\}/g) || []).toHaveLength(1);
    expect(jetzt, "aucun appel direct du repository").not.toMatch(/lnAnfrageRepository/);
  });

  it("⑮ le hook `lnAnfordern` appelle `lnAnfrageRepository.anfordern` et rien d autre du LN", () => {
    const start = HOOKS.indexOf("const lnAnfordern = async (box) =>");
    expect(start).toBeGreaterThan(-1);
    const koerper = HOOKS.slice(start, HOOKS.indexOf("\n    };", start));
    expect(koerper).toMatch(/lnAnfrageRepository\.anfordern\(/);
    expect(koerper, "ni depot ni acceptation ni cloture").not.toMatch(/lnManagementRepository\.|\.erledigen\(/);
  });

  it("⑯ la porte `anfordern` n a qu un appelant d ecran — ln/hooks.js — monte par la seule vue « ln » ; aucun ecran du Mitarbeiter", () => {
    const rufer = [];
    const lauf = (d) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) { if (n !== "__tests__") lauf(p); continue; }
        if (!/\.(js|jsx)$/.test(n)) continue;
        if (/lnAnfrageRepository\.anfordern\(/.test(readFileSync(p, "utf8")))
          rufer.push(relative(SRC_DIR, p).split(sep).join("/"));
      }
    };
    lauf(SRC_DIR);
    // 17.12 · V6.reprise ln (58db2633ad8, clé vernetzung:wirkung_ln_1217, AUS) : la porte de l'Zwilling (lnReprise.js) est le 2e appelant, hors écran.
    // 24.12 · ordre du Chef de 23:08 (zwilling:loest_alles_1224) : « 6 Personen jetzt erinnern » dans la ville est le 3e ; même porte, même garde `ln_anforderung`.
    expect(rufer.sort()).toEqual(["lib/vernetzung/wirkung/lnReprise.js", "lib/zwilling/loesen/u-erinnern-tueren.js", "modules/ln/hooks.js"]);
    expect(APP).toMatch(/view==="ln"&&<LnManagementView /);
  });

  it("⑰ chaque profil a qui la vue « ln » s ouvre peut reclamer a la porte — et aucun autre : l ecran ne promet plus ce que la porte refuse", () => {
    const mitVue = Object.keys(DISPO_ALLOW).filter((p) => DISPO_ALLOW[p].includes("ln")).sort();
    // 01.10.2026 : + « qm ». L invariant est le point de ce cas, et il TIENT :
    // la liste de ceux qui voient l ecran et celle de ceux qui reclament a la
    // porte sont la MEME, et le quinzieme profil est entre dans les deux.
    expect(mitVue).toEqual(["chefin", "lnb", "master", "qm", "teamleiter"]);
    // 27.10.2026 (Inhaber via coordination) : « QM schreibt NUR QM-Bereiche » — QM VOIT l'écran « ln »
    // (lecture seule, comme chaque menu) mais ne réclame plus : « Menü lesend ≠ Anfordern ». L'invariant
    // tient pour chaque profil qui ÉCRIT ; le QM lecteur en est la seule exception, nommée.
    expect(schreibRollen("ln_anforderung", null).sort()).toEqual(mitVue.filter((p) => p !== "qm"));
  });

  it("⑱ la garde du magasin range LES DEUX PORTES DE LA RECLAMATION sous `ln_anforderung` — et il n y en a pas d autres a ranger", () => {
    const decl = ANF.slice(ANF.indexOf("export const lnAnfrageRepository"));
    expect(decl).toMatch(/wache:\s*torWache\("ln",/);
    const je = /je:\s*\{([^}]*)\}/.exec(decl);
    expect(je, "la carte `je` est lisible").toBeTruthy();
    const karte = Object.fromEntries([...je[1].matchAll(/([A-Za-z_$][\w$]*)\s*:\s*"([^"]+)"/g)].map((x) => [x[1], x[2]]));
    expect(karte).toEqual({ anfordern: "ln_anforderung", erledigen: "ln_anforderung" });
    // Le magasin `state:lnanfragen` n a que ces deux ecritures : rien du
    // domaine `ln` ne se cache derriere une troisieme porte non nommee.
    const roh = ANF.slice(ANF.indexOf("const _lnAnfrageRepositoryRoh"), ANF.indexOf("export const lnAnfrageRepository"));
    const schreibend = [...roh.matchAll(/^\s{2}(?:async\s+)?([A-Za-z_$][\w$]*)\(/gm)].map((m) => m[1]);
    expect(schreibend.sort()).toEqual(["anfordern", "erledigen", "fuerMitarbeiter", "list"]);
    expect(decl, "les deux lectures restent hors garde").toMatch(/nurLesen:\s*\["list",\s*"fuerMitarbeiter"\]/);
  });

  it("⑲ UN REFUS EXIGE SON MOTIF (09.08) : chaque geste du hook qui pousse une porte gardee attrape le refus et le DIT en toast « err »", () => {
    // n°303 : ni jsdom ni testing-library ici — la mesure est de SOURCE, comme
    // ⑮. Les six gestes voisins de `lnAnfordern` laissaient leur rejet partir
    // dans `unhandledrejection` (errorLog.js) : le Teamleiter, que le domaine
    // etroit rend usager legitime de cette carte, cliquait sans un mot.
    const GESTES = ["lnAnfordern", "akzeptieren", "ablehnen", "alsErhalten",
      "boxAkzeptieren", "lnSelbstHochladen", "lnAusDatencenter"];
    const src = HOOKS.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^[ \t]*\/\/.*$/gm, " ");
    for (const g of GESTES) {
      const start = src.indexOf(`const ${g} = async (`);
      expect(start, `hooks.js ne declare plus \`${g}\``).toBeGreaterThan(-1);
      const koerper = src.slice(start, src.indexOf("\n    };", start));
      expect(koerper, `${g} : la porte n est pas poussee dans un \`try\``).toMatch(/try\s*\{/);
      const c = koerper.indexOf("catch (");
      expect(c, `${g} : aucun \`catch\``).toBeGreaterThan(-1);
      const bloc = koerper.slice(c, koerper.indexOf("}", koerper.indexOf("{", c)) + 1);
      expect(bloc, `${g} : le refus ne sort pas en toast « err »`).toMatch(/toast\([^;]*"err"\)/);
    }
  });

  it("⑳ et le haken de `boxAkzeptieren` se pose APRES la porte : un refus ne laisse pas l ecran affirmer un LN qui n a pas ete ecrit", () => {
    const start = HOOKS.indexOf("const boxAkzeptieren = async (box) =>");
    const koerper = HOOKS.slice(start, HOOKS.indexOf("\n    };", start));
    const porte = koerper.indexOf("lnManagementRepository.boxAkzeptieren(");
    const haken = koerper.indexOf("setHakenTage(box.bi, tage, [])");
    expect(porte, "la porte est appelee").toBeGreaterThan(-1);
    expect(haken, "le haken est pose").toBeGreaterThan(-1);
    expect(haken, "le haken suit la porte, il ne la precede plus").toBeGreaterThan(porte);
  });
});
