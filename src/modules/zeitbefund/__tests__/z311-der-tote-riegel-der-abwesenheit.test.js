// ============================================================
//  Clause 310, constat ① (groupe 1), corrigé sous la clause 311 — LE VERROU
//  MORT DE L'ABSENCE, vérifié à l'écran le 01.10.2026 (build de démonstration,
//  porte Durchführung › « zeit ») : choisir « abwesend » affichait « Grund ist
//  Pflicht », la liste revenait à « offen » et le champ du motif n'apparaissait
//  jamais, parce qu'il n'était rendu que sur une ligne DÉJÀ « abwesend ».
//
//  Ce banc lit la source de la ligne de présence. Son MUTANT reconstitue
//  l'ancien code en mémoire et vérifie que le même banc le refuse : une
//  garde qui ne rougit pas sur le défaut qu'elle garde ne garde rien.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const DATEI = path.resolve(process.cwd(), "src/modules/zeitbefund/components/Zeiterfassung.jsx");
const QUELLE = fs.readFileSync(DATEI, "utf8");

/** La cellule de présence, isolée par son ancre et sa fin de cellule. */
function praesenzZelle(src) {
  const a = src.indexOf('data-label={tt("Präsenz")}');
  const b = src.indexOf("</td>", a);
  return a > -1 && b > a ? src.slice(a, b) : "";
}

/** Les trois propriétés qui lèvent le verrou. */
function pruefen(src) {
  const z = praesenzZelle(src);
  const fehler = [];
  if (!z) fehler.push("cellule de présence introuvable");
  // ① choisir « abwesend » sans motif n'appelle PAS la porte : il ouvre le champ.
  if (!/wert === "abwesend" && !clean\(grund\)[\s\S]{0,80}setAbwesendOffen\(true\); return;/.test(z)) {
    fehler.push("« abwesend » sans motif appelle encore la porte au lieu d'ouvrir le champ");
  }
  // ② le champ du motif paraît dès que l'absence est DEMANDÉE, pas seulement posée.
  if (!/\{zeigtAbwesend && sicht !== "sakra" \? \(\s*<input[^>]*data-anker="ze-praesenz-grund"/.test(z)) {
    fehler.push("le champ du motif n'apparaît encore que sur une ligne déjà « abwesend »");
  }
  // ③ c'est le motif saisi qui pose l'absence, par la même porte.
  if (!/onPraesenz\(z, "abwesend", grund\)/.test(z)) fehler.push("le motif saisi ne pose plus l'absence");
  return fehler;
}

describe("clause 310 ① — on peut enfin poser une absence par la Zeiterfassung", () => {
  it("le choix « abwesend » ouvre le motif, et le motif pose l'absence", () => {
    expect(pruefen(QUELLE)).toEqual([]);
  });

  it("aucune règle n'est assouplie : sans motif, la porte n'est pas appelée avec « abwesend »", () => {
    const z = praesenzZelle(QUELLE);
    expect(z).not.toMatch(/onPraesenz\(z, "abwesend", ""\)/);
    expect(z, "le blur sans motif ne part pas").toMatch(/if \(!clean\(grund\) \|\| clean\(grund\) === clean\(z\.praesenz\.grund\)\) return;/);
  });

  it("MUTANT — l'ancien code (le verrou mort) est refusé par ce banc", () => {
    const alt = QUELLE
      .replace(/onChange=\{\(e\) => \{\s*const wert = e\.target\.value;[\s\S]*?onPraesenz\(z, wert, grund\);\s*\}\}>/,
        "onChange={(e) => onPraesenz(z, e.target.value, grund)}>")
      .replace("{zeigtAbwesend && sicht !== \"sakra\" ? (", "{z.praesenz.status === \"abwesend\" && sicht !== \"sakra\" ? (");
    expect(alt, "le mutant a bien été fabriqué").not.toBe(QUELLE);
    expect(pruefen(alt).length, "le banc doit rougir sur l'ancien code").toBe(2);
  });
});

// ------------------------------------------------------------
//  Constat ② — le retrait « nach Plan » nomme les lignes qu'il a sautées.
// ------------------------------------------------------------
describe("clause 310 ② — un retrait qui saute des lignes le dit", () => {
  const zurueck = (src) => {
    const a = src.indexOf("const zurueck = (e) => mitLauf(");
    // Ancré sur l'APPEL qui parle à l'écran, pas sur le mot : un commentaire
    // qui cite « Zurückgenommen. » couperait la tranche trop tôt.
    const b = src.indexOf("});", src.lastIndexOf('sage(tt("Zurückgenommen.")'));
    return a > -1 && b > a ? src.slice(a, b) : "";
  };
  const pruefen2 = (src) => {
    const z = zurueck(src);
    const f = [];
    if (!/const r = await zeitbefundRepository\.kastenNachPlanZuruecknehmen\(/.test(z)) f.push("le résultat du retrait n'est pas lu");
    if (!/r\.uebersprungen/.test(z)) f.push("les lignes sautées ne sont pas lues");
    if (!/tt\("Nicht zurückgenommen"\)/.test(z)) f.push("les lignes sautées ne sont pas dites");
    return f;
  };
  it("les lignes sautées et leur motif sont dits à l'écran", () => {
    expect(pruefen2(QUELLE)).toEqual([]);
  });
  it("MUTANT — l'ancien « Zurückgenommen. » muet est refusé", () => {
    const alt = QUELLE.replace(/const r = await zeitbefundRepository\.kastenNachPlanZuruecknehmen\(/,
      "await zeitbefundRepository.kastenNachPlanZuruecknehmen(")
      .replace(/sage\(tt\("Zurückgenommen\."\) \+ " " \+ tt\("Nicht zurückgenommen"\)/, 'sage(tt("Zurückgenommen.")');
    expect(alt).not.toBe(QUELLE);
    expect(pruefen2(alt).length).toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
//  Constat ④ — le refus nomme l'écran, pas l'identifiant technique.
// ------------------------------------------------------------
describe("clause 310 ④ — le refus dit « Zeiterfassung », jamais « zeitbefund »", () => {
  it("un profil sans droit reçoit le NOM de l'écran", async () => {
    const { rechteDienst } = await import("../../../lib/dienste.js");
    const t = rechteDienst.fehler("zeitbefund", "statistiker", null);
    expect(t, "ce profil doit être refusé, sinon le cas ne prouve rien").toBeTruthy();
    expect(t).toContain("„Zeiterfassung“");
    expect(t).not.toContain("„zeitbefund“");
  });
  it("MUTANT — l'ancienne phrase (identifiant brut) est refusée par ce banc", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/lib/dienste.js"), "utf8");
    expect(src).toMatch(/darf im Bereich „\$\{nom\}“ nicht schreiben/);
    const alt = src.replace("„${nom}“", "„${bereich}“");
    expect(alt).not.toMatch(/darf im Bereich „\$\{nom\}“ nicht schreiben/);
  });
});
