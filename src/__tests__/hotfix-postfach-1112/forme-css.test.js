// H-CSS-POSTFACH (12.11.2026) — FORME de la feuille de densité téléphone.
// Mesure STATIQUE de la chaîne CSS : aucun navigateur, aucune base, aucun réseau.
// Le banc navigateur (banc-postfach.mjs) dit que l'écran est juste AUJOURD'HUI ;
// ce banc-ci dit que la feuille garde la forme qui le rend juste — c'est lui qui
// rougira si quelqu'un remet une taille de police là où il faut un ::after.
import { describe, it, expect } from "vitest";
import { POSTFACH_TELEFON_CSS, STIL_ID, stilEinsetzen, schirmMarkieren } from "../../modules/dateien/postfachTelefon.js";

const sansKommentar = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** Toutes les règles de la feuille : { sel, decl }, @media aplatis. */
function regeln(css) {
  css = sansKommentar(css);
  const out = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const kopf = m[1].trim();
    if (kopf.startsWith("@")) continue;            // l'en-tête @media n'est pas une règle
    for (const s of kopf.split(",")) out.push({ sel: s.trim(), decl: m[2] });
  }
  return out;
}
const wert = (decl, prop) => {
  const m = [...decl.matchAll(new RegExp("(?:^|;)\\s*" + prop + "\\s*:([^;]+)", "g"))];
  return m.length ? m[m.length - 1][1].trim() : undefined;
};
const regel = (rs, sel) => rs.filter((r) => r.sel === sel).map((r) => r.decl).join(";");

/** L'échelle --fs-* telle que la feuille la RECALIBRE dans son périmètre. */
function leiter(rs) {
  const l = {};
  for (const r of rs) for (const m of r.decl.matchAll(/(--fs-[\w-]+)\s*:\s*([\d.]+)px/g)) l[m[1]] = +m[2];
  return l;
}
/** Une taille déclarée, en px : soit un nombre, soit un palier de l'échelle ci-dessus. */
function px(v, l) {
  if (v === undefined) return undefined;
  const m = String(v).match(/var\(\s*(--fs-[\w-]+)\s*\)/);
  if (m) return l[m[1]];
  const n = parseFloat(v);
  return Number.isNaN(n) ? undefined : n;
}

/** Un document de poche : la feuille n'a besoin de rien d'autre. */
function papierDoc() {
  const kinder = [];
  const wurzel = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; }, hasAttribute(k) { return k in this.attrs; } };
  return {
    kinder, documentElement: wurzel,
    head: { appendChild: (n) => kinder.push(n) },
    createElement: () => ({ id: "", textContent: "" }),
    getElementById: (id) => kinder.find((k) => k.id === id) || null,
  };
}

describe("h-css-postfach · forme de la feuille de densité téléphone", () => {
  const RS = regeln(POSTFACH_TELEFON_CSS);
  const L = leiter(RS);

  it("⓪ aucune taille brute hors de l'échelle : la maison ne l'autorise que dans styles/refonte", () => {
    // design.schrift-einheitlich lit ce fichier. L'échelle n'est pas contournée,
    // elle est RECALIBRÉE : on déclare ses paliers, puis on n'écrit que var(--fs-*).
    const sansDeclaration = sansKommentar(POSTFACH_TELEFON_CSS).replace(/--fs-[\w-]+\s*:\s*[\d.]+px/g, "");
    expect(sansDeclaration.match(/font-size:\s*[\d.]+px/g)).toBeNull();
    // l'échelle recalibrée est complète et strictement croissante
    const ordre = ["--fs-3xs", "--fs-xxs", "--fs-xs", "--fs-sm", "--fs-md", "--fs-lg", "--fs-xl", "--fs-2xl", "--fs-3xl", "--fs-4xl", "--fs-5xl"];
    for (const k of ordre) expect(L[k], `palier ${k} manquant`).toBeGreaterThan(0);
    for (let i = 1; i < ordre.length; i++) expect(L[ordre[i]], ordre[i]).toBeGreaterThanOrEqual(L[ordre[i - 1]]);
    // et elle tient les deux bornes du propriétaire : corps ≤ 16, plus rien au-dessus de 20
    expect(L["--fs-md"]).toBeLessThanOrEqual(16);
    expect(Math.max(...ordre.map((k) => L[k]))).toBeLessThanOrEqual(20);
  });

  it("① tout est scopé par le marqueur de l'écran : le cadre n'est repris nulle part ailleurs", () => {
    expect(RS.length).toBeGreaterThan(15);
    const hors = RS.filter((r) => !r.sel.startsWith("html[data-schirm-postfach]"));
    expect(hors.map((r) => r.sel)).toEqual([]);
  });

  it("② rien ne s'applique au-delà du téléphone : chaque bloc est un @media max-width ≤ 480 px", () => {
    const kopfe = [...sansKommentar(POSTFACH_TELEFON_CSS).matchAll(/@media([^{]+)\{/g)].map((m) => m[1].trim());
    expect(kopfe.length).toBeGreaterThan(0);
    for (const k of kopfe) {
      const m = k.match(/max-width\s*:\s*(\d+)px/);
      expect(m, `bloc @media sans plafond de largeur : ${k}`).toBeTruthy();
      expect(Number(m[1])).toBeLessThanOrEqual(480);
    }
    // et aucune règle hors @media (sinon le bureau la prendrait aussi)
    const ohneMedia = sansKommentar(POSTFACH_TELEFON_CSS).replace(/@media[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "").trim();
    expect(ohneMedia).toBe("");
  });

  it("③ ni :has ni !important ni sniff d'agent — interdits sur ce lot", () => {
    expect(POSTFACH_TELEFON_CSS).not.toMatch(/:has\(/);
    expect(POSTFACH_TELEFON_CSS).not.toMatch(/!important/);
    expect(POSTFACH_TELEFON_CSS).not.toMatch(/-webkit-touch|navigator|userAgent/i);
  });

  it("④ la zone de tap d'un bouton vient d'un ::after de 44 px, JAMAIS de la taille de police", () => {
    const knopfe = RS.filter((r) => /\.(btn-ghost|btn-prim|btn-dark|linkbtn|wm-navi-knopf|zentrale-glied)$/.test(r.sel) || /\.kontakt-akt\s*>\s*\*$/.test(r.sel));
    expect(knopfe.length).toBeGreaterThan(0);
    for (const r of knopfe) {
      const fs = px(wert(r.decl, "font-size"), L);
      if (fs !== undefined) expect(fs, `${r.sel} grossit la police pour atteindre 44 px`).toBeLessThanOrEqual(20);
      expect(parseFloat(wert(r.decl, "min-height") || wert(r.decl, "height") || "40"), r.sel).toBeGreaterThanOrEqual(40);
      expect(wert(r.decl, "position"), `${r.sel} doit porter le ::after`).toBe("relative");
    }
    const nach = RS.filter((r) => r.sel.endsWith("::after") && !r.sel.includes("mobbar"));
    expect(nach.length).toBeGreaterThan(0);
    for (const r of nach) {
      expect(wert(r.decl, "position")).toBe("absolute");
      expect(parseFloat(wert(r.decl, "height")), r.sel).toBeGreaterThanOrEqual(44);
      expect(wert(r.decl, "pointer-events"), `${r.sel} ne doit pas voler le clic`).toBe("none");
    }
  });

  it("⑤ le titre de carte bat un style EN LIGNE en redéfinissant --fs-xl sur le nœud", () => {
    // BaustellenPostfach.jsx pose style={{fontSize:"var(--fs-xl)"}} ; un style en
    // ligne bat toute règle, donc la seule prise est la variable elle-même.
    const d = regel(RS, 'html[data-schirm-postfach] [data-anker="postfach"] .ln-card-t');
    expect(d, "la règle scopée sur la racine de l'écran manque").toBeTruthy();
    expect(wert(d, "--fs-xl")).toBe("18px");
    expect(px(wert(d, "font-size"), L)).toBeLessThanOrEqual(20);
  });

  it("⑥ le chiffre .kv porte la racine de l'écran : sans elle dispo.js (0-4-0) gagne", () => {
    const sel = RS.map((r) => r.sel);
    expect(sel).toContain("html[data-schirm-postfach] .ln-mgmt.rf-dispo-postfach .kpi .kv");
    const d = regel(RS, "html[data-schirm-postfach] .ln-mgmt.rf-dispo-postfach .kpi .kv");
    expect(px(wert(d, "font-size"), L)).toBeLessThanOrEqual(20);
  });

  it("⑦ la barre du bas revient à UNE ligne : le clamp ET la hauteur plancher sont défaits", () => {
    const d = regel(RS, "html[data-schirm-postfach] nav.mobbar>button>span");
    expect(d, "la règle du libellé manque").toBeTruthy();
    expect(wert(d, "-webkit-line-clamp")).toBe("1");          // styles.js en pose 2
    expect(parseFloat(wert(d, "min-height"))).toBe(0);        // styles.js pose calc(2em * var(--lh-eng))
    expect(wert(d, "white-space")).toBe("nowrap");
    expect(wert(d, "text-overflow")).toBe("ellipsis");

    // écart au concept tranché par chef-css (12.11, 08:31Z) : la bascule vers
    // « Postfach » vaut jusqu'à 480 px, pas sous 400 px — le téléphone du
    // propriétaire fait 412 px et doit tenir UNE ligne SANS élision.
    const nach = regel(RS, 'html[data-schirm-postfach] nav.mobbar>button[data-anker="mobbar-postfach"]>span::after');
    expect(nach, "la bascule du libellé manque").toBeTruthy();
    expect(wert(nach, "content")).toBe('"Postfach"');
    const bloc480 = sansKommentar(POSTFACH_TELEFON_CSS).match(/@media\s*\(max-width:480px\)\{[\s\S]*$/);
    expect(bloc480 && bloc480[0], "la bascule doit vivre dans le bloc 480 px, pas dans un bloc plus étroit")
      .toContain('button[data-anker="mobbar-postfach"]>span::after');
  });

  it("⑧ les champs font 44 px de haut, pas plus, et 16 px de police (pas de zoom iOS)", () => {
    const champs = RS.filter((r) => /input|select|\.inp|\.datum-feld/.test(r.sel) && wert(r.decl, "height"));
    expect(champs.length).toBeGreaterThan(0);
    for (const r of champs) {
      expect(parseFloat(wert(r.decl, "height")), r.sel).toBe(44);
      expect(parseFloat(wert(r.decl, "min-height")), r.sel).toBe(44);
      expect(px(wert(r.decl, "font-size"), L), `${r.sel} sous 16 px fait zoomer iOS`).toBeGreaterThanOrEqual(16);
    }
  });

  it("⑨ la ligne de contact ne peut pas sortir : le nom passe à la ligne, les actions ne rétrécissent pas", () => {
    const pille = regel(RS, "html[data-schirm-postfach] .team-pill");
    expect(wert(pille, "overflow")).toBe("hidden");
    expect(wert(pille, "min-width")).toBe("0");
    const name = regel(RS, "html[data-schirm-postfach] .team-pill .bp-name");
    expect(wert(name, "white-space")).toBe("normal"); expect(wert(name, "overflow-wrap")).toBe("break-word");   // 23.12 : un nom long s'écrit en entier (ordre du Chef), il ne s'élide plus
    expect(wert(name, "min-width")).toBe("0");
    const akt = regel(RS, "html[data-schirm-postfach] .team-pill .kontakt-akt");
    expect(wert(akt, "flex")).toMatch(/^0 0 auto/);
  });

  it("⑩ le bandeau Ressort dit qu'il défile par le dégradé de la barre, dans sa couleur : aucun masque ne la rend blanche", () => {
    // 26.12.2026 (MA-TELEFON) : le masque d'ici effaçait la barre sombre à droite, par-dessus son propre dégradé (data-ueberlauf)
    for (const r of RS.filter((x) => /\.zentrale$/.test(x.sel))) expect(wert(r.decl, "mask-image"), r.sel).toBeFalsy();
  });

  it("⑩b téléphone, WhatsApp et e-mail : trois liens ronds de 44 px, aucune largeur fixe sur leur enveloppe", () => {
    const huelle = regel(RS, "html[data-schirm-postfach] .team-pill .kontakt-akt .contact-actions");
    expect(wert(huelle, "width")).toBe("auto");
    const knopf = regel(RS, "html[data-schirm-postfach] .team-pill .kontakt-akt .ca-btn.ca-btn");
    expect(wert(knopf, "width")).toBe("44px"); expect(wert(knopf, "border-radius")).toBe("999px");
    expect(RS.some((r) => /\.kontakt-akt\s*>\s*\*$/.test(r.sel))).toBe(false);
  });

  it("⑪ la feuille se pose UNE fois, et le marqueur se retire au démontage", () => {
    const doc = papierDoc();
    expect(stilEinsetzen(doc)).toBe(true);
    expect(stilEinsetzen(doc)).toBe(false);              // deux montages, un seul <style>
    expect(doc.kinder.length).toBe(1);
    expect(doc.kinder[0].id).toBe(STIL_ID);
    expect(doc.kinder[0].textContent).toBe(POSTFACH_TELEFON_CSS);

    const ab = schirmMarkieren(doc);
    expect(doc.documentElement.hasAttribute("data-schirm-postfach")).toBe(true);
    ab();
    expect(doc.documentElement.hasAttribute("data-schirm-postfach")).toBe(false);
  });

  it("⑫ sans document, rien ne casse (rendu serveur, banc sans DOM)", () => {
    expect(stilEinsetzen(null)).toBe(false);
    expect(() => schirmMarkieren(null)()).not.toThrow();
  });
});
