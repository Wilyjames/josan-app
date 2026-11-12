// K3 · 06.11.2026 — la boîte qui défile de la liste Fuhrpark (le propriétaire : « 48 véhicules ne
// doivent plus allonger la page ») ne doit JAMAIS enfermer le formulaire véhicule
// (FuhrparkBereich.jsx : le formulaire s'ouvre DANS .kf-liste, en création comme en édition ;
// en boîte, « Fahrzeug speichern » sortait de la vue), ni une liste `.ganz`
// (« jamais dans une lucarne », règle du 04.09). Le banc ne lit pas une mise en page :
// il lit la feuille rendue et juge chaque règle qui met .kf-liste en boîte.
import { describe, it, expect } from "vitest";
import { REFONTE_FUHRPARK_CSS } from "../../../styles/refonte/fuhrpark.js";

const regles = (css) => {
  const out = []; const re = /([^{}]+)\{([^{}]*)\}/g; let m;
  const plat = css.replace(/\/\*[\s\S]*?\*\//g, "");
  while ((m = re.exec(plat))) out.push({ sel: m[1].trim(), decl: m[2] });
  return out;
};
const boite = (d) => /max-height:\s*(?!none)[^;]+/.test(d) && /overflow(-y)?:\s*(auto|scroll)/.test(d);
// le dernier composé du sélecteur (hors parenthèses) : c'est lui qui reçoit la règle
const dernier = (s) => { let d = 0, i0 = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "(") d++; else if (c === ")") d--; else if (d === 0 && /[\s>+~]/.test(c)) i0 = i + 1; } return s.slice(i0); };
const visantListe = (sel) => sel.split(/,(?![^()]*\))/).map((s) => s.trim()).filter((s) => /^\.kf-liste(?![\w-])/.test(dernier(s)));

describe("K3 · Fuhrpark : la boîte de .kf-liste épargne le formulaire et .ganz", () => {
  const R = regles(REFONTE_FUHRPARK_CSS);
  const enBoite = R.flatMap((r) => (boite(r.decl) ? visantListe(r.sel) : []));

  it("① la liste des véhicules est bien en boîte (la demande de le propriétaire tient)", () => {
    expect(enBoite.length).toBeGreaterThan(0);
  });
  it("② aucune règle de boîte n'atteint une .kf-liste qui porte le formulaire véhicule", () => {
    const fautifs = enBoite.filter((s) => !s.includes(":not(:has(>.rf-fuhrpark-form))"));
    expect(fautifs).toEqual([]);
  });
  it("③ aucune règle de boîte n'atteint une .kf-liste.ganz", () => {
    const fautifs = enBoite.filter((s) => !s.includes(":not(.ganz)"));
    expect(fautifs).toEqual([]);
  });
  it("④ sans boîte, la liste du Fuhrpark lève la borne de la maison (max-height:none, overflow visible)", () => {
    const leve = R.filter((r) => /max-height:\s*none/.test(r.decl) && /overflow:\s*visible/.test(r.decl))
      .flatMap((r) => r.sel.split(",").map((s) => s.trim())).filter((s) => /\.rf-fuhrpark \.kf-liste$/.test(s));
    expect(leve.length).toBeGreaterThan(0);
  });
});
