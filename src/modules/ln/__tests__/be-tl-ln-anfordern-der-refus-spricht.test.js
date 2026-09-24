// ============================================================
//  24.09.2026 · BLOC BE, teamleiter-ln-anfordern — LE REFUS DE LA PORTE
//  ETAIT MUET.
//
//  MESURE (BEWEIS-BE-teamleiter.jsonl, tours du 23.09 20:47, 24.09 02:22 et
//  05:54) : le Teamleiter clique « 📨 LN anfordern » sur une Baustellenbox,
//  et RIEN : aucun toast, le libelle ne passe jamais a « Erneut erinnern »,
//  aucune trace `ln_angefordert`. La recette concluait a un journal
//  « plafonne » ; le geste, lui, n avait jamais eu lieu.
//
//  CAUSE. `lnAnfrageRepository` est garde par `torWache("ln")`
//  (anfrageRepository.js:146-150) ; la matrice `ln` (roles.js,
//  SCHREIB_BEREICHE.ln.standard) ne porte que master, chefin et lnb. La porte
//  refuse donc le Teamleiter — c est la regle, et ce banc ne la change pas —
//  en JETANT (storage.js `seriellesRepository`). Or les deux boutons de
//  LnManagementView appellent `mgmt.lnAnfordern(box)` sans `catch`, et le
//  hook (hooks.js `lnAnfordern`) n en avait pas non plus : la promesse
//  rejetee finissait dans `unhandledrejection`, et l ecran se taisait
//  (decision du 09.08 : « un refus exige son motif »).
//
//  UNIT : le hook entoure la porte d un `catch` qui rend le motif en toast
//         « err », et ne pretend rien d autre (pas de toast de succes, pas de
//         refetch) apres un refus.
//  KETTE : la VRAIE porte refuse un profil hors de la matrice `ln` avec un
//         motif nomme et sans rien ecrire, et laisse passer un profil de la
//         matrice : le texte que le hook affiche est bien celui-la.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell, darfSchreiben } from "../../../lib/roles.js";
import { _resetDemo } from "../../notifications/repository.js";
import { lnAnfrageRepository } from "../anfrageRepository.js";

const ICI = dirname(fileURLToPath(import.meta.url));

/** Le texte source sans ses commentaires. */
const ohneKommentare = (datei) => readFileSync(join(ICI, "..", datei), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, " ")
  .replace(/^[ \t]*\/\/.*$/gm, " ");

/** Le corps de `const lnAnfordern = async (box) => { … };` dans hooks.js. */
function lnAnfordernKoerper() {
  const src = ohneKommentare("hooks.js");
  const start = src.indexOf("const lnAnfordern = async (box) =>");
  expect(start, "hooks.js ne declare plus `lnAnfordern`").toBeGreaterThan(-1);
  const ende = src.indexOf("\n    };", start);
  return src.slice(start, ende);
}

const BOX = { key: "05.10-11.10.26|3|4", tag: "05.10-11.10.26", bi: 3, titel: "BE-EL2 Anforderungskasten 2026-10-07",
  von: "2026-10-09", bis: "2026-10-09", empfaenger: [{ id: "m02", name: "M02 Emre Kaya" }], wer: "TL" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("UNIT — le hook dit le refus de la porte", () => {
  it("la porte est appelee dans un try, et son refus sort en toast « err »", () => {
    const k = lnAnfordernKoerper();
    const i = k.indexOf("lnAnfrageRepository.anfordern(");
    expect(i, "le hook n appelle plus la porte").toBeGreaterThan(-1);
    const avant = k.slice(0, i);
    expect(avant.lastIndexOf("try {"), "la porte n est pas dans un `try`").toBeGreaterThan(-1);
    const apres = k.slice(i);
    expect(apres).toMatch(/catch\s*\(\s*e\s*\)\s*\{[^}]*toast\([^;]*e\.message[^;]*"err"\)/);
  });

  it("apres un refus, rien ne se dit ni ne se relit comme un succes", () => {
    const k = lnAnfordernKoerper();
    const c = k.indexOf("catch (e)");
    const bloc = k.slice(c, k.indexOf("}", k.indexOf("{", c)) + 1);
    expect(bloc).toMatch(/return null;/);
    // Le toast de succes et le refetch suivent le try/catch, jamais dans le catch.
    expect(bloc).not.toMatch(/refetch|LN angefordert|Erinnerung gesendet/);
  });
});

describe("KETTE — la vraie porte, le vrai motif", () => {
  it("un profil hors de la matrice `ln` est refuse avec un motif nomme, et rien n est ecrit", async () => {
    // Le Teamleiter, tant que la matrice ne lui donne pas `ln` (decision du
    // pupitre) ; le Projektmanager sinon — un profil qui ne l a jamais eu.
    const drole = darfSchreiben("ln", "teamleiter", null) ? "projektmanager" : "teamleiter";
    setVerlaufAkteur({ name: "Profil", drole });
    await expect(lnAnfrageRepository.anfordern(BOX)).rejects.toThrow(/Keine Berechtigung/);
    expect(await lnAnfrageRepository.list(), "le refus n a rien ecrit").toEqual([]);
  });

  it("un profil de la matrice `ln` passe, et la reclamation est posee « offen »", async () => {
    setVerlaufAkteur({ name: "LN", drole: "lnb" });
    const a = await lnAnfrageRepository.anfordern(BOX);
    expect(a.status).toBe("offen");
    expect((await lnAnfrageRepository.list()).map((x) => x.key)).toEqual([BOX.key]);
  });

  it("la surcharge des Stammdaten qui donne `ln` au Teamleiter ouvre la meme porte", async () => {
    setSchreibRechteAktuell({ ln: ["master", "chefin", "lnb", "teamleiter"] });
    setVerlaufAkteur({ name: "TL", drole: "teamleiter" });
    const a = await lnAnfrageRepository.anfordern(BOX);
    expect(a.status).toBe("offen");
  });
});
