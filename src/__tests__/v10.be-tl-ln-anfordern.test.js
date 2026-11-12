// ============================================================
//  24.09.2026 · BLOC BE, teamleiter-ln-anfordern — LA RECETTE LIT LE REFUS,
//  ET NOMME LE PAQUET QUAND IL EST ANTERIEUR AU CORRECTIF.
//
//  Depuis la decision de le propriétaire (« droit etroit »), la porte des boutons
//  « LN anfordern » juge `ln_anforderung`. Un refus de droit n est plus une
//  question ouverte : son MOTIF dit CE QU IL PEUT DIRE, et le verdict s arrete
//  exactement la — la ou deux etats du monde rendent le meme texte, il les
//  NOMME tous les deux au lieu d en affirmer un
//  (scripts/v10/schirm/proben/be/_ln-anfordern-refus.mjs). Ce banc joue la
//  lecture sans navigateur (n°303), contre le VRAI texte de la porte :
//  torWache est appelee sous le profil, et son message est donne a la
//  recette tel quel.
//
//   UNIT  — la lecture pure (motif → verdict), paquet nomme.
//   KETTE — le texte REEL de la garde (avant / apres le correctif), et le
//           branchement dans teamleiter-3.mjs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  paketName, paketText, refusDeuten, refusUrteil, stummUrteil, LN_ANFORDERN_BEREICH, LN_ANFORDERN_LABEL,
} from "../../scripts/v10/schirm/proben/be/_ln-anfordern-refus.mjs";
import { torWache } from "../lib/torwache.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { SCHREIB_BEREICHE, setSchreibRechteAktuell } from "../lib/roles.js";
import { setDemo } from "../lib/storage.js";

beforeEach(() => { setDemo(true); });
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

const PAKET = { seite: "index-AltAlt01.js", gedient: "index-AltAlt01.js", erwartet: "index-NeuNeu02.js" };

/** Le motif REEL de la garde, sous un profil et un domaine. */
function motif(drole, bereich) {
  setVerlaufAkteur({ name: drole, drole });
  return torWache(bereich)("anfordern");
}

describe("UNIT · paquet et motif", () => {
  it("① le nom du paquet se lit dans un `src` comme dans un index.html", () => {
    expect(paketName("/assets/index-DhlQMt9P.js")).toBe("index-DhlQMt9P.js");
    expect(paketName('<script type="module" crossorigin src="/assets/index-Bc8aVToH.js"></script>')).toBe("index-Bc8aVToH.js");
    expect(paketName("/assets/vendor-x.js")).toBeNull();
    expect(paketName(null)).toBeNull();
  });

  it("② la phrase du paquet dit la page, le monde et l attente, et signale l ecart", () => {
    const t = paketText(PAKET);
    expect(t).toMatch(/index-AltAlt01\.js/);
    expect(t).toMatch(/BE-BUILD\.txt\) : index-NeuNeu02\.js \(differe de la page\)/);
    expect(paketText({})).toMatch(/illisible/);
  });

  it("③ la constante de la recette est celle de la matrice", () => {
    expect(SCHREIB_BEREICHE[LN_ANFORDERN_BEREICH].label).toBe(LN_ANFORDERN_LABEL);
  });

  it("④ un refus qui n est pas de droit reste une precondition (BLOCKED)", () => {
    const u = refusUrteil({ text: "Kein Team auf dieser Baustelle — niemand zum Anfordern.", paket: PAKET });
    expect(u.statut).toBe("BLOCKED");
    expect(u.art).toBe("vorbedingung");
  });

  it("⑤ un refus de droit dans un domaine inconnu est une regression (FAIL)", () => {
    const u = refusUrteil({ text: "Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Dateien & Postfach“ nicht schreiben", paket: PAKET });
    expect(u.statut).toBe("FAIL");
    expect(u.grund).toMatch(/Dateien & Postfach/);
  });

  it("⑥ le refus muet nomme le paquet et les deux correctifs", () => {
    const u = stummUrteil({ zeile: { grund: "Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Leistungsnachweise“ nicht schreiben", zeit: "08:14" }, paket: PAKET });
    expect(u.statut).toBe("BLOCKED");
    expect(u.grund).toMatch(/index-AltAlt01\.js/);
    expect(u.grund).toMatch(/08eca24f/);
  });
});

describe("KETTE · le texte REEL de la garde, lu par la recette", () => {
  it("⑦ AVANT le correctif (porte sous `ln`) : le motif nomme « Leistungsnachweise » → BLOCKED qui NOMME le paquet servi", () => {
    const text = motif("teamleiter", "ln");
    expect(text).toMatch(/„Leistungsnachweise“/);
    expect(refusDeuten(text).art).toBe("vor_korrektur");
    const u = refusUrteil({ text, paket: PAKET });
    expect(u.statut).toBe("BLOCKED");
    expect(u.grund).toMatch(/ANTERIEUR au correctif/);
    expect(u.grund).toMatch(/paquet execute par la page : index-AltAlt01\.js/);
  });

  it("⑧ APRES le correctif, le Teamleiter n est plus refuse par la garde du domaine neuf", () => {
    expect(motif("teamleiter", "ln_anforderung")).toBeNull();
  });

  it("⑨ APRES le correctif, un refus qui nomme « LN anfordern » NOMME LES DEUX causes, et n en tranche aucune", () => {
    setSchreibRechteAktuell({ ln_anforderung: ["master", "chefin", "lnb"] });
    const text = motif("teamleiter", "ln_anforderung");
    expect(text).toMatch(/„LN anfordern“/);
    const u = refusUrteil({ text, paket: PAKET });
    expect(u.statut).toBe("BLOCKED");
    expect(u.art).toBe("schreibrechte");
    // (a) la surcharge posee hors ecran — et l ecran qui la refuse
    expect(u.grund).toMatch(/schreibrechte\.ln_anforderung/);
    expect(u.grund).toMatch(/unentziehbar/);
    // (b) la matrice servie sans le profil : une REGRESSION, nommee par son
    // fichier. C est la cause que le verdict taisait.
    expect(u.grund).toMatch(/roles\.js/);
    expect(u.grund).toMatch(/REGRESSION/);
    // UN INCONNU NE SE MONTRE PLUS COMME UN FAIT.
    expect(u.grund, "plus de conclusion").not.toMatch(/ce n est pas l application/);
    expect(u.grund).toMatch(/ne les separe pas/);
    expect(u.grund).toMatch(/tableau des droits ET dans le paquet/);
    expect(u.grund, "et le paquet reste nomme").toMatch(/index-AltAlt01\.js/);
  });

  it("⑨b POURQUOI ELLE NE LES SEPARE PAS : le motif de la porte ne dit rien de l ORIGINE de la liste — surcharge ou matrice amputee rendent le MEME texte", () => {
    setSchreibRechteAktuell({ ln_anforderung: ["master", "chefin", "lnb"] });
    expect(motif("teamleiter", "ln_anforderung"))
      .toBe("Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „LN anfordern“ nicht schreiben");
    // La garde batit ce texte avec le LIBELLE du domaine et le nom du profil,
    // et rien d autre (torwache.js) : aucune marque n y distingue une liste
    // standard amputee d une surcharge des Stammdaten. La recette lit ce
    // texte, donc elle ne peut pas trancher — et elle ne le pretend plus.
    const TOR = readFileSync(new URL("../lib/torwache.js", import.meta.url), "utf8");
    // 23.10.2026 — pas de la coordination (03 h 07, trouvaille O1) : le motif se
    // traduit sur son GABARIT (tt + {rolle}/{bereich}, torwache.js:80-81), les
    // morceaux posés après. L'intention de la clause ne change pas : le texte se
    // bâtit du libellé du rôle et du domaine, et de RIEN d'autre.
    const bau = TOR.slice(TOR.indexOf("const text = tt("), TOR.indexOf("try { zugriffVerweigert"));
    expect(bau, "le texte se lit a la source").toMatch(/DROLE_LABEL\[drole\]/);
    expect(bau).toMatch(/"\{bereich\}", label\)/);
    expect(bau, "rien de l origine de la liste").not.toMatch(/schreibRechte|surcharge|standard|aktuell/i);
  });

  it("⑩ la recette teamleiter-3 lit le refus par ces fonctions, lit le paquet, et ne porte plus la « DECISION DU PUPITRE »", () => {
    const code = readFileSync(new URL("../../scripts/v10/schirm/proben/be/teamleiter-3.mjs", import.meta.url), "utf8");
    expect(code).toMatch(/import \{ paketName, refusUrteil, stummUrteil \} from "\.\/_ln-anfordern-refus\.mjs";/);
    expect(code).toMatch(/const u = refusUrteil\(\{ text: refus\.text, paket \}\);/);
    expect(code).toMatch(/const u = stummUrteil\(\{ zeile: stumm, paket: lu\.paket \}\);/);
    expect(code).toMatch(/script\[src\]/);
    expect(code).toMatch(/fetch\("\/index\.html", \{ cache: "no-store" \}\)/);
    expect(code).toMatch(/BE-BUILD\.txt/);
    expect(code, "la question est tranchee : plus de renvoi au pupitre").not.toMatch(/DECISION DU PUPITRE/);
    // Le PASS ne change pas : une signature neuve sous le filtre etroit.
    expect(code).toMatch(/if \(neue\.length\) return \{ statut: "PASS", lu \};/);
  });
});
