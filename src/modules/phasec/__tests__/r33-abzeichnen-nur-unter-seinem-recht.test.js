// ============================================================
//  R3.3 · 27.10.2026 — Inhaber-Entscheid (Etappe 2, Punkt 2): das Abzeichnen
//  eines Checklisten-Punktes hängt NUR an `checkliste_abzeichnen` (A14).
//
//  Die Checkliste zeigt die Abzeichnen-Kästchen nur, wenn `darfSchreiben`
//  UND `onPunktGeprueft` gesetzt sind (Checkliste.jsx, OkKasten). Das Hostschirm
//  gab `darfSchreiben={kannSchreiben || kannAkteAnlegen}`: ein Profil mit
//  `checkliste_abzeichnen`, aber ohne `dateien` und ohne `akte` — der QM nach
//  dem Entzug von `akte` (Punkt 1) — bekam `onPunktGeprueft`, aber
//  `darfSchreiben=false`: die Kästchen blieben Bilder, er konnte nicht mehr
//  abzeichnen. Die anderen Gesten der Checkliste hängen weiter an IHREM
//  eigenen Callback (`onAkteAnlegen`, `onEntwurfSpeichern`), die nur unter
//  ihrem Recht übergeben werden.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../PhaseCSchirme.jsx", import.meta.url), "utf8");

function balise(src, nom) {
  const m = new RegExp(`<${nom}[\\s/>]`).exec(src);
  if (!m) return null;
  let p = 0;
  for (let j = m.index; j < src.length; j++) {
    if (src[j] === "{") p++;
    else if (src[j] === "}") p--;
    else if (src[j] === ">" && !p) return src.slice(m.index, j + 1);
  }
  return null;
}

/** Wertet einen Prop-Ausdruck der Checkliste mit den drei Rechten aus. */
function prop(name, rechte) {
  const ckl = balise(SRC, "Checkliste");
  const m = new RegExp(`${name}=\\{([^}]*)\\}`).exec(ckl);
  if (!m) throw new Error(`${name} fehlt`);
  // eslint-disable-next-line no-new-func
  return new Function("kannSchreiben", "kannAkteAnlegen", "kannPunktPruefen", "punktPruefen",
    `return (${m[1]});`)(rechte.dateien, rechte.akte, rechte.abzeichnen, () => {});
}

describe("R3.3 · Phase C — Abzeichnen nur unter checkliste_abzeichnen", () => {
  it("ohne dateien und akte, aber mit checkliste_abzeichnen: die Kästchen sind bedienbar", () => {
    const r = { dateien: false, akte: false, abzeichnen: true };
    expect(typeof prop("onPunktGeprueft", r)).toBe("function");
    expect(!!prop("darfSchreiben", r), "darfSchreiben darf das Abzeichnen nicht sperren").toBe(true);
  });

  it("ohne checkliste_abzeichnen bleibt das Abzeichnen zu, auch mit dateien und akte", () => {
    const r = { dateien: true, akte: true, abzeichnen: false };
    expect(prop("onPunktGeprueft", r)).toBeUndefined();
  });
});
