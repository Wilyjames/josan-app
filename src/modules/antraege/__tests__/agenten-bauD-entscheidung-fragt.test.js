// ============================================================
//  BAU-D · 04.09.2026 — LA DÉCISION PRISE POUR QUELQU'UN D'AUTRE SE DEMANDE.
//
//  DÉCISION DE LA SESSION (sur recommandation, § F de l'audit du 04.09) :
//  les décisions NON destructrices mais importantes, qui se prennent d'un clic
//  direct — Genehmigen / Ablehnen d'un Antrag Tausch, Vorschuss ou Urlaub —
//  reçoivent AUSSI la question « Bist du sicher ? », SANS le mot
//  d'irréversibilité (elles restent révisables : la porte de retour est dans
//  le même fichier, `zuruecknehmen`), avec l'objet et le montant nommés.
//
//  LA MOITIÉ QUE CE BANC PROTÈGE AUTANT QUE L'AUTRE : les deux étapes du
//  MILIEU — « In Prüfung nehmen », « Rückfrage stellen » — n'ont PAS de boîte,
//  et ne doivent pas en recevoir. Elles ne tranchent rien ; demander « es-tu
//  sûr ? » pour un geste sans conséquence est exactement ce qui apprend aux
//  gens à répondre oui sans lire, et use la question là où elle compte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Le chemin part du FICHIER : `process` n'existe pas dans le lint du dépôt.
const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..",
  "components", "SonstigeAntraegeBereich.jsx"), "utf8");

/** Le corps de `wrap`, du `const wrap` jusqu'à `antragBearbeiten`. */
const wrapBloc = () => {
  const i = SRC.indexOf("const wrap = async (status) => {");
  return SRC.slice(i, SRC.indexOf("sa.antragBearbeiten({", i));
};

describe("§F · Genehmigen / Ablehnen — la question, sans le mot d'irréversible", () => {
  it("`frage` est importé", () => {
    expect(SRC).toContain('import { frage } from "../../../lib/frage.js";');
  });

  it("la boîte ne s'ouvre QUE pour les deux vraies décisions", () => {
    const b = wrapBloc();
    expect(b).toContain('if (status === "genehmigt" || status === "abgelehnt") {');
  });

  it("elle précède `sa.antragBearbeiten` et un « non » arrête tout", () => {
    const i = SRC.indexOf("const wrap = async (status) => {");
    const boite = SRC.indexOf("await frage({", i);
    const porte = SRC.indexOf("sa.antragBearbeiten({", i);
    expect(boite).toBeGreaterThan(0);
    expect(boite).toBeLessThan(porte);
    expect(SRC.slice(boite, porte)).toContain("if (!ja) return;");
  });

  it("elle NOMME le type d'Antrag, la personne et — pour un Vorschuss — le montant", () => {
    const b = wrapBloc();
    expect(b).toContain("tt(ti.label)");
    expect(b).toContain("maName(mitarbeiter, a.mitarbeiterId, a.name)");
    expect(b).toContain('a.typ === "vorschuss" && a.betrag != null');
    expect(b).toContain("euro(a.betrag)");
  });

  it("l'okLabel nomme l'acte, jamais un « OK » (n°145)", () => {
    const b = wrapBloc();
    expect(b).toContain('okLabel: status === "genehmigt" ? tt("Genehmigen") : tt("Ablehnen")');
  });

  it("PAS de mot d'irréversibilité — et la boîte DIT que la décision se reprend", () => {
    const b = wrapBloc();
    expect(b, "ces décisions restent révisables : le dire faux userait le mot vrai")
      .not.toMatch(/unwiderruflich|endgültig|rückgängig gemacht/);
    expect(b).toContain("zurückgenommen werden");
    expect(SRC, "la porte de retour doit exister pour justifier cette phrase")
      .toContain("sa.genehmigungZuruecknehmen({");
  });

  it("le motif déjà saisi est RAPPELÉ dans la boîte, jamais redemandé", () => {
    const b = wrapBloc();
    expect(b).toContain("clean(notiz)");
    expect(b, "un second champ pour le même motif apprend à cliquer sans lire")
      .not.toContain("eingabe:");
  });
});

describe("§F · les étapes du MILIEU restent sans boîte — délibérément", () => {
  it("« In Prüfung nehmen » et « Rückfrage stellen » passent par le même wrap, sans question", () => {
    expect(SRC).toContain('onClick={() => wrap("pruefung")}');
    expect(SRC).toContain('onClick={() => wrap("rueckfrage")}');
    const b = wrapBloc();
    expect(b, "la garde ne doit jamais s'élargir à ces deux-là")
      .not.toMatch(/status === "pruefung"\s*\|\|/);
    expect(b).not.toContain('status === "rueckfrage"');
  });

  it("les verrous existants ne sont pas désarmés : refus sans motif, document non ouvert", () => {
    expect(SRC).toContain('if (a.dateiId && !dateiGeprueft) return toast');
    expect(SRC, "n°221 : un refus exige son motif").toContain("disabled={!dateiGeprueft || !(clean(notiz) || ohneGrundOk(a.typ))}");   // A1 25.12 (COORD) : Vorschuss sans motif, Tausch jamais
  });

  it("la garde du document ouvert passe AVANT la boîte — on ne décide pas sans avoir lu", () => {
    const b = wrapBloc();
    const garde = b.indexOf("if (a.dateiId && !dateiGeprueft)");
    const boite = b.indexOf("await frage({");
    expect(garde).toBeGreaterThan(-1);
    expect(garde).toBeLessThan(boite);
  });
});

describe("RÈGLE (3) · les quatre champs de cet écran reprennent l'échelle de la maison", () => {
  it("plus un seul `<input className=\"inp\" style={{ flex: 1, minWidth: 160 }}`", () => {
    expect(SRC, "audit-felder l.216-217 : quatre fois le même style en ligne")
      .not.toContain('<input className="inp" style={{ flex: 1, minWidth: 160 }}');
  });

  it("chacun est devenu une textarea `.ta` de trois lignes sous un <label>", () => {
    const n = (SRC.match(/<textarea className="inp ta" rows=\{3\}/g) || []).length;
    expect(n, "Notiz + Grund (retour) + Grund (Kollege) + Grund (corbeille)").toBeGreaterThanOrEqual(4);
    const l = (SRC.match(/<label className="lbl grow" style=\{\{ minWidth: 0 \}\}>/g) || []).length;
    expect(l, "min-width:0 dans un flex — RÈGLE (4), le texte tient dans son cadre")
      .toBeGreaterThanOrEqual(3);
  });
});
