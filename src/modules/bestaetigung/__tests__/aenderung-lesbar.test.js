// ============================================================
//  11.08 · DÉFAUT n°68 — LE BANDEAU « GEÄNDERT » IMPRIMAIT L'URL EN ENTIER.
//
//  le propriétaire, en regardant le compte Mitarbeiter sur téléphone : « le lien
//  google déborde sur la version téléphone :: ce n'est pas responsive
//  mobile ».
//
//  Mesuré à 375 px de large, sur la carte du lundi :
//
//      ⚠ Geändert — bitte neu bestätigen
//      Treffpunkt: — → Haupteingang Tor 3
//      https://www.google.com/maps/place/Hauptbahnhof…   ← coupé au bord
//
//  Le bandeau affichait la valeur BRUTE du champ. Or un Treffpunkt porte
//  souvent son lien de carte dans le même champ : quarante caractères sans
//  espace, que rien ne peut renvoyer à la ligne.
//
//  Le n°64 (04.08) avait déjà tranché la bonne forme AILLEURS — le texte se
//  lit, le lien devient « 🗺 Karte ». Ce bandeau ne l'avait jamais reçue.
//  C'est la parenté du n°65 : deux endroits qui parlent du même fait doivent
//  le lire à la même source. `treffpunktTeile` est cette source.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { treffpunktTeile } from "../../../lib/treffpunkt.js";

const CSS = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
const CMP = readFileSync(new URL("../components/SchichtBestaetigung.jsx", import.meta.url), "utf8");

/** Le rendu du composant, isolé — même règle, même source. */
const lesbar = (v) => {
  const s = String(v == null ? "" : v).trim();
  if (!s) return "—";
  const t = treffpunktTeile(s);
  if (!t.url) return s;
  const marke = "🗺 Karte";
  return t.text ? `${t.text} · ${marke}` : marke;
};

const MIT_LINK = "Haupteingang Tor 3 https://www.google.com/maps/place/Hauptbahnhof+Speyer/@49.3196,8.4312,17z";

describe("n°68 · le bandeau se lit sur un téléphone", () => {
  it("① le défaut, reproduit : la valeur brute est un pavé sans espace", () => {
    const brut = MIT_LINK;
    const plusLong = brut.split(/\s+/).reduce((m, w) => Math.max(m, w.length), 0);
    expect(plusLong, "un mot de 60+ caractères ne se coupe nulle part").toBeGreaterThan(40);
  });

  it("② le texte survit, le lien devient son étiquette", () => {
    expect(lesbar(MIT_LINK)).toBe("Haupteingang Tor 3 · 🗺 Karte");
  });

  it("③ …et plus aucun mot n'est trop long pour l'écran", () => {
    const plusLong = lesbar(MIT_LINK).split(/\s+/).reduce((m, w) => Math.max(m, w.length), 0);
    expect(plusLong).toBeLessThan(20);
  });

  it("④ un Treffpunkt SANS lien n'est pas touché", () => {
    expect(lesbar("Haupteingang Tor 3")).toBe("Haupteingang Tor 3");
  });

  it("⑤ un lien SEUL ne devient pas « — » : il se nomme", () => {
    // Sinon le bandeau annoncerait un changement vers rien du tout.
    expect(lesbar("https://maps.app.goo.gl/abc123")).toBe("🗺 Karte");
  });

  it("⑥ une valeur vide reste le tiret d'origine", () => {
    expect(lesbar("")).toBe("—");
    expect(lesbar(null)).toBe("—");
  });

  it("⑦ le composant lit la MÊME source que le reste de l'app", () => {
    expect(CMP).toMatch(/treffpunktTeile/);
    expect(CMP, "le rendu ne doit plus imprimer la valeur brute")
      .not.toMatch(/\{a\.alt \|\| "—"\}/);
  });

  // ============================================================
  //  13.09.2026 — CE CONTRÔLE EXIGEAIT « anywhere ». IL AVAIT RAISON SUR LE
  //  BUT, TORT SUR LE MOYEN.
  //
  //  Le but est juste et reste tenu : une valeur longue sans espace — une
  //  adresse, un nom de Baustelle — doit revenir à la ligne au lieu de sortir
  //  du cadre sur téléphone. C'est ce que fait « break-word » : un mot qui ne
  //  tient pas sur sa propre ligne est coupé, exactement comme avant.
  //
  //  CE QUE « anywhere » AJOUTAIT EN PLUS, ET QUI ÉTAIT LE DÉFAUT : il rend la
  //  largeur MINIMALE de la boîte égale à UN CARACTÈRE. La boîte pouvait donc
  //  être écrasée à une lettre par ligne même quand la place existait — c'est
  //  ce qui a donné « GESPERR / T FÜR / BÜP » à l'écran de le propriétaire le 13.09,
  //  et « NI / CHT / IM / BEST / AN / D » avant lui. « break-word » garde la
  //  largeur du plus long mot : le cadre doit lui laisser cette place.
  //
  //  On exige donc la césure de SECOURS, sans la permission de couper partout.
  // ============================================================
  it("⑧ ceinture et bretelles : ce qui dépasse revient à la ligne, sans couper un mot en deux", () => {
    const regel = (CSS.match(/\.bst-diff\{([^}]*)\}/) || [])[1] || "";
    expect(regel).toMatch(/overflow-wrap:\s*break-word/);
    expect(regel).toMatch(/word-break:\s*break-word/);
    expect(regel, "« anywhere » écrase la boîte à un caractère de large").not.toMatch(/anywhere/);
  });
});
