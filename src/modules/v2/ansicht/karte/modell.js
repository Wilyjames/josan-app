// ============================================================
//  C2-LISTE-KARTE · modell.js (concept 10.2 « Liste oder Karte ») — la CARTE SCHÉMATIQUE de la Lage, PURE.
//  Entrée : la liste DÉJÀ calculée et filtrée par la Lage (`einsatzListe` : gruppen blockiert / fragil / bereit, Umfang
//  appliqué). Sortie : une tuile par Baustelle, au niveau du SITE seulement (son identifiant tel que la Lage le lit),
//  avec ses compteurs et ses Einsätze. Aucune coordonnée n'est lue dans la Lage : la carte est donc un plan schématique
//  ordonné (le site le plus en défaut d'abord), jamais une position inventée. Jamais de ville ni d'adresse ; aucun nom de
//  Mitarbeiter : seuls id, kurz, zustand, baustelle, tag, team (le rôle de l'équipe) passent.
// ============================================================
export const KARTE_HINWEIS = "Schematische Karte · je Baustelle · keine Koordinaten gelesen";
export const DARSTELLUNGEN = Object.freeze([{ key: "liste", text: "Liste" }, { key: "karte", text: "Karte" }]);
const RANG = { blockiert: 0, fragil: 1, bereit: 2 };
const ZUSTAENDE = ["blockiert", "fragil", "bereit"];

/** Tuiles par site. `liste` = résultat de einsatzListe ; l'ordre interne de chaque site garde l'ordre expliqué de la Lage. */
export function ortKarte(liste) {
  const gruppen = liste && Array.isArray(liste.gruppen) ? liste.gruppen : [];
  const orte = new Map();
  for (const g of gruppen) {
    const stufe = ZUSTAENDE.includes(g.key) ? g.key : g.key === "zu_pruefen" ? "fragil" : null;   /* A49 (fix:v2_fermeture_1219) : « zu prüfen » reste une tuile fragile */   // la clé du groupe de la Lage (blockiert / fragil / bereit)
    for (const v of Array.isArray(g.eintraege) ? g.eintraege : []) {
      if (!v || !v.id) continue;
      const ort = String(v.baustelle || "—");
      if (!orte.has(ort)) orte.set(ort, { ort, zaehler: { blockiert: 0, fragil: 0, bereit: 0 }, eintraege: [] });
      const t = orte.get(ort);
      if (stufe) t.zaehler[stufe] += 1;
      t.eintraege.push({ id: v.id, kurz: v.kurz || "", zustand: v.zustand, baustelle: v.baustelle, tag: v.tag || "", team: v.team || "" });
    }
  }
  const tuile = [...orte.values()].map((t) => ({
    ...t,
    stufe: ZUSTAENDE.find((z) => t.zaehler[z] > 0) || "bereit",
    gesamt: t.eintraege.length,
  }));
  return tuile.sort((a, b) => (RANG[a.stufe] - RANG[b.stufe])
    || (b.zaehler.blockiert - a.zaehler.blockiert) || (b.zaehler.fragil - a.zaehler.fragil)
    || (a.ort < b.ort ? -1 : a.ort > b.ort ? 1 : 0));
}

/** Le résumé lisible d'une tuile (mot, jamais la couleur seule). */
export const ortZeile = (t) => ZUSTAENDE.filter((z) => t.zaehler[z] > 0).map((z) => `${t.zaehler[z]} ${z === "blockiert" ? "nicht möglich" : z}`).join(" · ") || "kein Einsatz";
