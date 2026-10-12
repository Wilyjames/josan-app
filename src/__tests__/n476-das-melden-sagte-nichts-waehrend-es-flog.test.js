// ============================================================
//  n°476 — L'ÉCRAN NE DISAIT RIEN PENDANT L'ENVOI D'UN PROBLÈME DE LOGEMENT,
//  ET LE BOUTON RESTAIT OUVERT.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°75 : « l'écran ne dit rien pendant l'envoi d'un problème de logement,
//  aucun état d'attente, le bouton reste actif »).
//
//  CE QUI SE PASSAIT. Entre le clic sur « Melden » et le toast, l'écriture
//  part chez la Verwaltung et l'Einsatzleitung. Rien ne le disait : sur un
//  téléphone en chantier, le temps d'un aller-retour est celui d'un second
//  appui — et le second appui rouvrait le dialogue, donc envoyait un SECOND
//  signalement pour le même chauffage en panne. La Verwaltung reçoit deux
//  flambeaux et ne sait pas lequel est le vrai.
//
//  LE CORRECTIF pose deux gardes, parce que ce sont deux instants :
//  `sendetRef` tient le GESTE ENTIER (le dialogue puis l'écriture), donc deux
//  appuis n'ouvrent qu'un dialogue ; `sendet` tient l'ÉCRITURE seule, et c'est
//  elle que le bouton dit, avec le mot que la maison emploie déjà ailleurs
//  (« Wird gesendet … », l'Anfrage du Kraftstoff et le dépôt d'un Antrag).
//  Le verrou se relâche dans les DEUX cas, succès et refus : un verrou qui ne
//  se rouvre jamais est une seconde panne (le mot du dépôt d'un Antrag).
//
//  LE BOUTON EST ÉCRIT UNE FOIS pour les deux cas de l'écran (avec et sans
//  logement assigné) : il était copié deux fois, et une garde posée sur une
//  seule des deux copies est une garde qui n'existe pas.
//
//  POURQUOI CE BANC LIT LA SOURCE : le panneau vit dans `src/legacy/App.jsx`,
//  qu'aucun banc ne monte (le fichier entier est l'hôte de l'application).
//  C'est l'usage de la maison pour ce fichier — n°145, n°158 et n°303 le font.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { tt, setActiveLang } from "../i18n.js";

const RACINE = join(import.meta.dirname, "..", "..");
const APP = readFileSync(join(RACINE, "src/legacy/App.jsx"), "utf8");
/** Le panneau « MEINE UNTERKUNFT » du profil Mitarbeiter, seul. */
const PANNEAU = (() => {
  const i = APP.indexOf("function MaUnterkunftPanel(");
  expect(i, "le panneau est encore là").toBeGreaterThan(0);
  return APP.slice(i, APP.indexOf("function MaFahrgemeinschaftPanel(", i));
})();

describe("n°476 · le signalement d'un problème de logement dit qu'il part", () => {
  it("① LE DÉFAUT est parti : le bouton nu, sans garde, n'existe plus", () => {
    expect(PANNEAU, "deux copies du bouton sans état d'attente")
      .not.toContain('<button className="btn-ghost sm" {...gesperrt} onClick={problemMelden}>⚠ {tt("Problem melden")}</button>');
  });

  it("② le geste entier est verrouillé : deux appuis n'ouvrent qu'un dialogue", () => {
    expect(PANNEAU).toContain("const sendetRef=useRef(false);");
    // La garde est AVANT le dialogue, pas avant l'écriture seulement.
    const i = PANNEAU.indexOf("const problemMelden=async()=>{");
    const j = PANNEAU.indexOf("await frage(", i);
    expect(PANNEAU.slice(i, j), "le verrou se prend avant le dialogue")
      .toMatch(/if\(sendetRef\.current\)return;\s*\n?\s*sendetRef\.current=true;/);
  });

  it("③ le verrou se relâche sur un refus comme sur un succès", () => {
    expect(PANNEAU, "l'homme qui annule doit pouvoir recommencer")
      .toContain("if(!a.ok){sendetRef.current=false;return;}");
    expect(PANNEAU, "et une écriture refusée ne ferme pas le bouton pour toujours")
      .toMatch(/finally\{sendetRef\.current=false;setSendet\(false\);\}/);
  });

  it("④ le bouton DIT qu'il envoie, et il est fermé pendant ce temps", () => {
    expect(PANNEAU).toContain("const [sendet,setSendet]=useState(false);");
    const i = PANNEAU.indexOf("const problemKnopf=()=>(");
    expect(i, "le bouton est écrit UNE fois pour les deux cas").toBeGreaterThan(0);
    const knopf = PANNEAU.slice(i, PANNEAU.indexOf("</button>);", i));
    expect(knopf).toContain("disabled={sendet||!!gesperrt.disabled}");
    expect(knopf).toContain('{sendet?"⏳ "+tt("Wird gesendet …"):"⚠ "+tt("Problem melden")}');
    expect(knopf, "et la vue empruntée garde son propre refus (n°303)").toContain("{...gesperrt}");
    expect(knopf).toContain('data-anker="ma-unterkunft-problem"');
    // Les deux emplacements de l'écran emploient CE bouton.
    expect(PANNEAU.split("{problemKnopf()}").length - 1, "avec logement, et sans").toBe(2);
  });

  it("⑤ le mot de l'attente n'est pas un mot neuf : la maison l'a déjà, en six langues", () => {
    for (const langue of ["de", "fr", "en", "tr", "pl", "ro"]) {
      setActiveLang(langue);
      const mot = tt("Wird gesendet …");
      expect(mot, `« Wird gesendet … » en ${langue}`).toBeTruthy();
      if (langue !== "de") expect(mot).not.toBe("Wird gesendet …");
    }
    setActiveLang("de");
    // Et il est employé ailleurs pour le même instant — l'Anfrage du Kraftstoff.
    expect(APP).toContain('{anfrage.busy?tt("Wird gesendet …"):tt("Anfrage senden")}');
  });
});
