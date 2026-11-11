/**
 * PROFILS 1111 · Teamleiter · axe F — BANC ROUGE CSS (statique, sur la feuille `css` de src/styles.js).
 *
 * Rouge VOULU tant que les fautes ne sont pas corrigées par le propriétaire (A.u-styles) :
 *  - PR-tl-f-01 : au téléphone (≤ 640 px) la garde anti-zoom iOS de styles.js l.4389
 *    (`.inp{font-size:var(--fs-xl)}`) est battue par des règles plus précises ou plus tardives
 *    (.inp.cell, .inp.sm, .inp.mini, textarea.inp, .inp.ta, .fsearch-bar input, .ja-inp, .kat-suche) :
 *    ces champs restent à 13–15 px, iOS zoome au focus.
 *  - PR-tl-f-02 : du texte LU porte le jeton C.slate2 (#9AA0A8, 2,64:1 sur blanc) :
 *    `.stk .muted`, `.ln-card-tag`, `.datum-feld.leer .datum-anzeige`.
 *  - PR-tl-f-03 : sur tablette tactile (641–1020 px) les boutons de la barre haute restent à 40×40
 *    (styles.js l.3671, l.3673) : la règle 44 px ne vit que sous 640 px.
 *
 * Mesure au navigateur (preuve) : scripts/profils-1111/tl-f-css-rouge.mjs.
 * Lancer : npx vitest run src/__tests__/profils-1111/tl-f-css.rouge.test.js
 */
import { describe, it, expect } from "vitest";
import { css } from "../../styles.js";

/** Découpe la feuille en règles { media, sel, decl } (un niveau d'@media suffit ici). */
function regeln(blatt) {
  const aus = [];
  const ohneKommentar = blatt.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0; const n = ohneKommentar.length; const stapel = [];
  let kopf = "";
  while (i < n) {
    const c = ohneKommentar[i];
    if (c === "{") {
      const k = kopf.trim(); kopf = "";
      if (k.startsWith("@")) { stapel.push(k); i++; continue; }
      const ende = ohneKommentar.indexOf("}", i);
      aus.push({ media: stapel.filter((s) => s.startsWith("@media")).join(" "), sel: k, decl: ohneKommentar.slice(i + 1, ende) });
      i = ende + 1; continue;
    }
    if (c === "}") { stapel.pop(); kopf = ""; i++; continue; }
    kopf += c; i++;
  }
  return aus;
}
const R = regeln(css);
const PX = { "--fs-3xs": 11, "--fs-xxs": 11.5, "--fs-xs": 12, "--fs-sm": 13, "--fs-md": 14, "--fs-lg": 15, "--fs-xl": 16, "--t-text": 14 };
const schrift = (decl) => { const m = /(?:^|;)\s*font-size:\s*([^;!]+)(!important)?/.exec(decl); if (!m) return null; const v = m[1].trim(); const va = /var\((--[\w-]+)\)/.exec(v); const px = va ? PX[va[1]] : parseFloat(v); return Number.isFinite(px) ? { px, wichtig: !!m[2] } : null; };
const selListe = (sel) => sel.split(",").map((s) => s.trim().replace(/\s+/g, " "));
const maxBreite = (media) => { const m = /max-width:\s*(\d+)px/.exec(media); return m ? Number(m[1]) : null; };
const telefon = (r) => { const b = maxBreite(r.media); return b != null && b <= 640 && !/min-width/.test(r.media); };

describe("PR-tl-f-01 — au téléphone, aucun champ sous 16 px (iOS zoome sinon)", () => {
  const SCHULDIGE = [".inp.cell", ".inp.sm", ".inp.mini", "textarea.inp", ".inp.ta", ".fsearch-bar input", ".ja-inp", ".kat-suche"];
  it("témoin : la garde existe pour `.inp` nu (styles.js l.4389)", () => {
    const garde = R.find((r) => telefon(r) && selListe(r.sel).includes(".inp") && (schrift(r.decl) || {}).px >= 16);
    expect(garde, "la règle @media(max-width:640px){.inp{font-size:var(--fs-xl)}} a disparu").toBeTruthy();
  });
  for (const s of SCHULDIGE) {
    it(`${s} : sa taille de base (< 16 px) est relevée à 16 px sous 640 px`, () => {
      const basis = R.filter((r) => !r.media && selListe(r.sel).includes(s)).map((r) => schrift(r.decl)).filter(Boolean).pop();
      expect(basis, `${s} : règle de base introuvable`).toBeTruthy();
      expect(basis.px, `${s} : la base n'est plus sous 16 px — témoin à revoir`).toBeLessThan(16);
      // Couvre : une règle « téléphone » à ≥ 16 px qui nomme CE sélecteur, ou une règle générale !important sur input/select/textarea.
      const deckt = R.some((r) => { if (!telefon(r)) return false; const f = schrift(r.decl); if (!f || f.px < 16) return false; const l = selListe(r.sel);
        return l.includes(s) || (f.wichtig && l.some((x) => /^(input|textarea|select|\.inp)\b/.test(x))); });
      expect(deckt, `${s} reste à ${basis.px} px au téléphone : iOS zoome au focus`).toBe(true);
    });
  }
});

describe("PR-tl-f-02 — un texte lu tient 4,5:1 (le jeton slate2 #9AA0A8 fait 2,64:1 sur blanc)", () => {
  const lum = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const kontrastAufWeiss = (hex) => 1.05 / (lum(hex) + 0.05);
  for (const s of [".stk .muted", ".ln-card-tag", ".datum-feld.leer .datum-anzeige"]) {
    it(`${s} : couleur ≥ 4,5:1 sur blanc`, () => {
      const r = R.filter((x) => !x.media && selListe(x.sel).includes(s) && /(^|;)\s*color:\s*#/.test(x.decl)).pop();
      expect(r, `${s} : règle de couleur introuvable`).toBeTruthy();
      const hex = /(?:^|;)\s*color:\s*(#[0-9a-fA-F]{6})/.exec(r.decl)[1];
      expect(Math.round(kontrastAufWeiss(hex) * 100) / 100, `${s} porte ${hex}`).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe("PR-tl-f-03 — tablette tactile (641–1020 px) : la barre haute offre 44 px", () => {
  const groesse = (decl) => { const w = /(?:^|;)\s*width:\s*(\d+)px/.exec(decl); const h = /(?:^|;)\s*height:\s*(\d+)px/.exec(decl); return w && h ? Math.min(Number(w[1]), Number(h[1])) : null; };
  // vaut à 820 px tactile : pas de max-width sous 820, ou une requête pointer:coarse sans borne de largeur
  const giltBei820 = (media) => { if (!media) return true; const b = maxBreite(media); const min = /min-width:\s*(\d+)px/.exec(media); if (min && Number(min[1]) > 820) return false; if (/pointer:\s*coarse/.test(media) && b == null) return true; return b != null && b >= 820 && !/max-height/.test(media); };
  for (const s of [".mbt", ".mainbar-tools .nbell"]) {
    it(`${s} : la dernière règle de taille qui vaut à 820 px donne ≥ 44 px`, () => {
      const l = R.filter((r) => giltBei820(r.media) && selListe(r.sel).includes(s) && groesse(r.decl) != null);
      expect(l.length, `${s} : aucune règle de taille`).toBeGreaterThan(0);
      expect(groesse(l[l.length - 1].decl), `${s} à 820 px (média « ${l[l.length - 1].media || "aucun"} »)`).toBeGreaterThanOrEqual(44);
    });
  }
});
