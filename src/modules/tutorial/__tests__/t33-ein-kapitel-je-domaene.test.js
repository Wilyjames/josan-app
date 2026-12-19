// ============================================================
//  BANC T33 · CHAQUE VUE PRINCIPALE A SON CHAPITRE. (12.11.2026 ; concept
//  travail/concepts/T33.md.)
//
//  LE ROUGE QU'IL TIENT, sur la 33a @bcf6e6d236 : chaque profil du bureau a
//  TROIS chapitres propres plus le Kompass et le Josan-Assistent
//  (src/lib/tutorial/kapitel/master.js:18), pour 68 vues chez l'Administrator
//  et 67 chez la Geschäftsführung — quand le Mitarbeiter en a neuf pour cinq
//  onglets. Le premier `it` de ce fichier EST ce rouge : il compte les grands
//  domaines que le registre de la maison laisse sans chapitre.
//
//  CE QUE « VUE PRINCIPALE » VEUT DIRE ICI, et c'est la lecture du concept
//  (« un chapitre par grand DOMAINE ») : toute vue de la matrice des droits
//  appartient à un grand domaine (aucune orpheline), et tout domaine ouvert à
//  un profil a son chapitre — ou se nomme, avec une raison que ce banc vérifie.
//
//  AUCUN FICHIER DE `src/lib` N'EST TOUCHÉ : le banc le tient aussi (le
//  registre de la maison garde ses 82 chapitres, le Mitarbeiter les siens).
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { alleKapitel, kapitelFuer, PROFILE } from "../../../lib/tutorial/kapitel/index.js";
import { kapitelPruefen, kapitelAnker } from "../../../lib/tutorial/lauf.js";
import { sichtAnker, PROFIL_MITARBEITER } from "../../../lib/tutorial/welt.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import { BUERO_PROFILE, DOMAENEN, domaeneVonSicht, domaenenVon } from "../kapitel/domaenen.js";
import { modulKapitelFuer, kapitelFuerAlle, alleKapitelAlle, kapitelNachAlle, sichtKapitelAlle } from "../kapitel/register.js";

const WURZEL = process.cwd();
const SRC = path.join(WURZEL, "src");

// Ordre n°18 / règle 13:18Z : /lohn/i sur le chemin ENTIER (relatif au dépôt) écarte AVANT toute lecture ; seules ces 2 exceptions exactes (« digita·lOhne », « signa·lOhne », pas de la paie) sont lues.
const LOHN_EXAKT = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const lohnEcarte = (p) => { const r = path.relative(process.cwd(), p).split(path.sep).join("/"); return /lohn/i.test(r) && !LOHN_EXAKT.has(r); };
function quellen(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (lohnEcarte(p)) continue;
    if (e.isDirectory()) quellen(p, out);
    else if (/\.(jsx|js)$/.test(e.name)) out.push(p);
  }
  return out;
}
/** La source de l'app, moins le tutoriel lui-même : une ancre ne se prouve
 *  pas par le fichier qui la cite. */
const ALLES = quellen(SRC)
  .filter((p) => !p.includes(path.join("lib", "tutorial")) && !p.includes(path.join("modules", "tutorial")))
  .map((p) => fs.readFileSync(p, "utf8")).join("\n");

/** Les ancres de la source, relevées UNE fois : en toutes lettres, passées à un
 *  composant (`anker="…"`), ou posées par un préfixe (`data-anker={"ln." + id`).
 *  C'est la règle du banc du moteur (lib/tutorial/__tests__), au même sens —
 *  relevée d'avance parce qu'ici il y a des centaines de chapitres à relire. */
const WOERTLICH = new Set([...ALLES.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]));
const GEREICHT = new Set([...ALLES.matchAll(/ anker="([^"]+)"/g)].map((m) => m[1]));
const PRAEFIXE = [...new Set([...ALLES.matchAll(/data-anker=\{\s*"([^"]+)/g)].map((m) => m[1]))];

function ankerExistiert(a) {
  if (WOERTLICH.has(a) || GEREICHT.has(a)) return true;
  return PRAEFIXE.some((p) => a.length > p.length && a.startsWith(p) && /[-.]/.test(p[p.length - 1]));
}
/** Une ancre quelconque d'un préfixe existe-t-elle ? C'est ce qui PROUVE — ou
 *  renverse — une exemption « ohne: anker ». */
function praefixHatAnker(p) {
  const faengt = (s) => s.startsWith(p);
  return [...WOERTLICH].some(faengt) || [...GEREICHT].some(faengt) || PRAEFIXE.some(faengt);
}


describe("T33 · le rouge : la maison seule laisse des domaines sans chapitre", () => {
  it("témoin : la recherche d'ancres sait trouver ET manquer", () => {
    expect(ankerExistiert("ma-tabbar")).toBe(true);
    expect(ankerExistiert("start.heute")).toBe(true);
    expect(ankerExistiert("es-gibt-mich.nicht")).toBe(false);
    expect(praefixHatAnker("start.")).toBe(true);
    expect(praefixHatAnker("es-gibt-mich-nicht.")).toBe(false);
  });

  it("sur le registre de la MAISON seule, la plupart des grands domaines n'ont aucun chapitre", () => {
    const ohne = [];
    for (const p of BUERO_PROFILE) {
      const gedeckt = new Set(kapitelFuer(p).map((k) => domaeneVonSicht(k.sicht)).filter(Boolean));
      for (const d of domaenenVon(p)) if (!d.ohne && !gedeckt.has(d.id)) ohne.push(p + " → " + d.id);
    }
    // Le chiffre du concept : 3 chapitres propres par profil du bureau, et des
    // dizaines de vues. C'est ce que ce lot comble.
    expect(ohne.length).toBeGreaterThan(100);
  });
});

describe("T33 · chaque vue principale a son chapitre", () => {
  it("aucune vue de la matrice n'est hors domaine", () => {
    const orphelines = [...new Set(Object.values(DISPO_ALLOW).flat())].filter((v) => !domaeneVonSicht(v)).sort();
    expect(orphelines).toEqual([]);
  });

  it("chaque domaine ouvert à un profil du bureau a au moins un chapitre, sur une vue de SON menu", () => {
    const manque = [];
    for (const p of BUERO_PROFILE) {
      const vues = new Set(DISPO_ALLOW[p]);
      const parDomaene = {};
      for (const k of kapitelFuerAlle(p)) {
        const d = domaeneVonSicht(k.sicht);
        if (d) (parDomaene[d] = parDomaene[d] || []).push(k);
        expect(vues.has(k.sicht), p + " · " + k.id + " : vue hors du menu du profil").toBe(true);
      }
      for (const d of domaenenVon(p)) {
        if (d.ohne) continue;
        if (!(parDomaene[d.id] || []).length) manque.push(p + " → " + d.id);
      }
    }
    expect(manque).toEqual([]);
  });

  it("un domaine SANS chapitre se nomme, avec sa raison — et « ohne: anker » se prouve", () => {
    for (const d of DOMAENEN) {
      if (!d.ohne) continue;
      expect(["anker", "fremd"], d.id).toContain(d.ohne);
      expect(String(d.grund || "").length, d.id + " : une raison écrite").toBeGreaterThan(20);
      if (d.ohne === "anker") {
        const trouvees = d.anker.filter(praefixHatAnker);
        // L'exemption tombe le jour où l'écran reçoit sa première ancre.
        expect(trouvees, d.id + " : l'écran porte désormais des ancres, le chapitre est dû").toEqual([]);
      }
    }
  });

  it("l'Administrator n'est plus le plus mal servi : il a plus de chapitres que le Mitarbeiter", () => {
    const ma = kapitelFuer(PROFIL_MITARBEITER).length;
    expect(ma).toBeGreaterThanOrEqual(9);
    for (const p of BUERO_PROFILE) {
      expect(kapitelFuerAlle(p).length, p + " : moins de chapitres que le Mitarbeiter").toBeGreaterThan(ma);
    }
  });
});

describe("T33 · les chapitres ajoutés tiennent debout", () => {
  const ajoutes = BUERO_PROFILE.flatMap((p) => modulKapitelFuer(p));

  it("témoin positif : il y en a, et ils portent tous un domaine", () => {
    expect(ajoutes.length).toBeGreaterThanOrEqual(150);
    for (const k of ajoutes) expect(domaeneVonSicht(k.sicht), k.id).toBeTruthy();
  });

  it("tous bien formés, identifiants uniques, profil connu, une à trois minutes", () => {
    const ids = new Set();
    for (const k of ajoutes) {
      expect(kapitelPruefen(k), k.id).toBeNull();
      expect(ids.has(k.id), "identifiant en double : " + k.id).toBe(false); ids.add(k.id);
      expect(PROFILE, k.id).toContain(k.profil);
      expect(k.minuten >= 1 && k.minuten <= 3, k.id + " : une à trois minutes").toBe(true);
      expect(String(k.titel || "").length, k.id + " : un titre").toBeGreaterThan(5);
      expect(String(k.wozu || "").length, k.id + " : à quoi ça sert").toBeGreaterThan(20);
      expect(kapitelNachAlle(k.profil, k.id), k.id).toBe(k);
    }
  });

  it("zéro ancre citée et absente de la source", () => {
    const fehlend = [];
    for (const k of ajoutes) {
      for (const a of kapitelAnker(k)) if (!ankerExistiert(a)) fehlend.push(k.id + " → " + a);
      const tor = sichtAnker(k.profil, k.sicht);
      if (!ankerExistiert(tor)) fehlend.push(k.id + " → (vue) " + tor);
    }
    // NON PROUVÉ (paie) : les ancres des chapitres « -d-lohn » (domaine Lohn) vivent dans des fichiers /lohn/i, écartés AVANT lecture — jamais lus ; ne pas les juger absentes sans preuve.
    expect(fehlend, "NON PROUVÉ (paie) si la liste ne nomme que des chapitres *-d-lohn : leur ancre vit dans un fichier de paie jamais lu").toEqual([]);
  });

  it("aucun nom de personne, nulle part", async () => {
    const { ersetze } = await import("../../../../scripts/demo/namen-ersetzen.mjs");
    expect(ersetze(["Dan", "iel Heb", "inger"].join("")).n, "témoin : l'ancien nom est bien reconnu").toBe(2);
    for (const k of ajoutes) expect(ersetze(JSON.stringify(k)).n, k.id).toBe(0);
  });

  it("chaque étape est en allemand, avec sa phrase et un geste de lecture", () => {
    for (const k of ajoutes) {
      for (const s of k.schritte) {
        expect(String(s.satz || "").length, k.id + " · " + s.id).toBeGreaterThan(15);
        expect(s.geste, k.id + " · " + s.id + " : un chapitre de domaine MONTRE, il ne saisit pas").toBe("lesen");
        expect(/[A-Za-zÄÖÜäöüß]/.test(s.satz), k.id).toBe(true);
      }
    }
  });
});

describe("T33 · le registre de la maison n'a pas bougé", () => {
  it("lib/tutorial garde ses chapitres, et le Mitarbeiter ne reçoit rien de ce module", () => {
    expect(alleKapitel().length, "NON PROUVÉ (paie) si < 82 : lib/tutorial/kapitel/lohn.js (paie) est bouchonné sous la wache, ses chapitres ne sont pas comptés").toBe(82);
    expect(modulKapitelFuer(PROFIL_MITARBEITER)).toEqual([]);
    expect(modulKapitelFuer("es-gibt-mich-nicht")).toEqual([]);
    expect(kapitelFuerAlle(PROFIL_MITARBEITER)).toEqual([...kapitelFuer(PROFIL_MITARBEITER)]);
  });

  it("aucun doublon de domaine pour un profil : la maison gagne toujours", () => {
    for (const p of BUERO_PROFILE) {
      const hausD = new Set(kapitelFuer(p).map((k) => domaeneVonSicht(k.sicht)).filter(Boolean));
      for (const k of modulKapitelFuer(p)) {
        expect(hausD.has(domaeneVonSicht(k.sicht)), p + " · " + k.id + " : domaine déjà servi par la maison").toBe(false);
      }
    }
  });

  it("le registre élargi additionne les deux, sans perte", () => {
    for (const p of BUERO_PROFILE) {
      expect(kapitelFuerAlle(p).length).toBe(kapitelFuer(p).length + modulKapitelFuer(p).length);
    }
    expect(alleKapitelAlle().length).toBe(alleKapitel().length + BUERO_PROFILE.reduce((n, p) => n + modulKapitelFuer(p).length, 0));
  });

  it("les chapitres d'une vue, maison et module, se lisent par `sichtKapitelAlle`", () => {
    const k = modulKapitelFuer("master")[0];
    expect(sichtKapitelAlle("master", k.sicht)).toContain(k);
    expect(sichtKapitelAlle("master", "")).toEqual([]);
    expect(sichtKapitelAlle("master", "es-gibt-mich-nicht")).toEqual([]);
  });
});
