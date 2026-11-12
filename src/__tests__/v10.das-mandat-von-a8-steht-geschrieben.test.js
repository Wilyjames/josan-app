// ============================================================
//  Q24 — LE MANDAT DE A8 EST ÉCRIT, ET SES TROIS CONDITIONS AVEC LUI.
//  Décision de le propriétaire, 02.09.2026 : la bascule de langue se joue.
//
//  CE QUI L'A FAIT NAÎTRE : `app:ui` est un blob SERVEUR unique, partagé par
//  toute la maison — le basculer change la langue de tout le monde le temps de
//  la mesure. Faute d'une règle écrite, la rubrique A8 s'écartait avec la même
//  phrase depuis le 27.08 : treize entrées du BAUJOURNAL, sept ticks distincts,
//  et pas une seule qui pose la question qui l'aurait débloquée. R01 a été
//  redispatché QUATRE fois d'affilée dans la même nuit avec le même dossier.
//
//  CE BANC NE GARDE PAS DU CODE, IL GARDE UNE RÈGLE. Un mandat qui vit dans la
//  mémoire d'une conversation se reperd au tick suivant ; celui-ci est dans le
//  programme que les ticks lisent, et ses trois conditions y sont nommées.
//  Elles ne sont pas décoratives : sans la remise en état, une mesure laisse la
//  maison en turc ; sans le profil de campagne, elle touche le compte de
//  le propriétaire ; sans l'interdit sur les données, ce n'est plus une lecture.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit des FICHIERS,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");
const PROGRAMME = lies("docs", "AUTOPILOT", "V10", "TESTPROGRAMM.md");
const MANDAT = PROGRAMME.slice(PROGRAMME.indexOf("MANDAT DE A8"), PROGRAMME.indexOf("MANDAT DE A8") + 1600);

describe("Q24 — le mandat de A8 est écrit dans le programme que les ticks lisent", () => {
  it("① le mandat existe, daté, et dit que la bascule SE JOUE", () => {
    expect(PROGRAMME).toContain("MANDAT DE A8");
    expect(MANDAT).toMatch(/tranche par le propriétaire le 02\.09\.2026 \(Q24\)/);
    expect(MANDAT).toMatch(/SE JOUE en production/);
  });

  it("② condition 1 — le profil de campagne, jamais le compte de le propriétaire", () => {
    expect(MANDAT).toMatch(/PROFIL DE CAMPAGNE/);
    expect(MANDAT).toMatch(/jamais sur le compte de le propriétaire/);
  });

  it("③ condition 2 — la valeur d'origine est relue avant et remise dans un finally", () => {
    expect(MANDAT).toMatch(/RELUE avant/);
    expect(MANDAT).toMatch(/finally/);
  });

  it("④ condition 3 — aucune donnée métier n'est touchée", () => {
    expect(MANDAT).toMatch(/AUCUNE donnee metier/);
  });

  it("⑤ les deux sondes qui jouent déjà A8 tiennent la condition de remise en état", () => {
    for (const f of ["r07-a8-sechs-sprachen-probe.mjs", "r08-a8-sechs-sprachen-probe.mjs"]) {
      const sonde = lies("scripts", "v10", "oeil", f);
      expect(sonde, f).toMatch(/finally/);
      expect(sonde, f).toMatch(/app:ui/);
    }
  });
});
