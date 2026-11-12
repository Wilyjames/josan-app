// ============================================================
//  24.09.2026 · BLOC BE, teamleiter-ln-anfordern — CE QUE DIT UN REFUS DE
//  « LN anfordern », LU SANS NAVIGATEUR.
//
//  LA DECISION (le propriétaire, 24.09, « droit etroit ») : la porte des boutons
//  « 📨 LN anfordern » / « 📨 Erneut erinnern », `lnAnfrageRepository.anfordern`
//  (src/modules/ln/anfrageRepository.js, carte `je` de torWache), juge le
//  domaine etroit `ln_anforderung` (src/lib/roles.js : master, chefin, lnb,
//  teamleiter ; libelle « LN anfordern »). Le Teamleiter RECLAME, et referme
//  sa reclamation quand le Nachweis arrive (`erledigen`, MEME domaine : un
//  geste ouvert sans son retour n en est pas un). Il n accepte, ne refuse ni
//  ne marque recu aucun Nachweis : ces portes-la restent sous `ln`.
//
//  UN REFUS DE DROIT N EST DONC PLUS UNE QUESTION OUVERTE, et le motif de la
//  porte (torwache.js : « Keine Berechtigung: Rolle „…“ darf im Bereich „…“
//  nicht schreiben ») dit lequel des cas se presente :
//   · il nomme « Leistungsnachweise » : la porte juge encore `ln`, le paquet
//     servi est ANTERIEUR au correctif → BLOCKED, et le paquet est nomme ;
//   · il nomme « LN anfordern » : la porte est la bonne, et sa liste effective
//     ne porte pas ce profil. DEUX etats donnent ce motif et cette lecture ne
//     les separe pas — une surcharge `schreibrechte.ln_anforderung` posee hors
//     ecran (que l ecran refuse pourtant, `unentziehbar`, et dont aucun des
//     deux mondes ne portait trace le 24.09), ou une REGRESSION de
//     `SCHREIB_BEREICHE.ln_anforderung.standard` dans le paquet servi →
//     BLOCKED qui NOMME les deux et ne conclut pas ;
//   · il nomme un autre domaine : regression de la garde → FAIL.
//  Un refus qui n est pas de droit (« Kein Team auf dieser Baustelle »,
//  hooks.js `lnAnfordern`) est une precondition du monde → BLOCKED.
//  Un refus MUET (aucun toast, et le Verlauf porte `zugriff_verweigert`) vient
//  d un paquet anterieur aux DEUX correctifs du 24.09 (08eca24f : le hook dit
//  le refus ; puis le domaine) → BLOCKED, paquet nomme.
//
//  Fonctions PURES, sans import : le banc src/__tests__/v10.be-tl-ln-anfordern
//  .test.js les joue sans navigateur (n°303), la recette teamleiter-3.mjs les
//  appelle avec ce qu elle a lu a l ecran.
// ============================================================

export const LN_ANFORDERN_BEREICH = "ln_anforderung";
export const LN_ANFORDERN_LABEL = "LN anfordern";

/** Le nom du paquet `index-<hash>.js` dans un `src` ou un HTML, ou null. */
export function paketName(text) {
  const m = /\/assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(String(text || ""));
  return m ? m[1] : null;
}

/** Le paquet en une phrase : ce que la page EXECUTE, ce que le monde SERT a
 *  cet instant, ce que la campagne ATTEND (BE-BUILD.txt). */
export function paketText({ seite = null, gedient = null, erwartet = null } = {}) {
  const teile = [`paquet execute par la page : ${seite || "illisible"}`];
  if (gedient) teile.push(`servi a cet instant : ${gedient}${seite && gedient !== seite ? " (differe de la page)" : ""}`);
  if (erwartet) teile.push(`attendu par la campagne (BE-BUILD.txt) : ${erwartet}${seite && erwartet !== seite ? " (differe de la page)" : ""}`);
  return teile.join(" ; ");
}

/** Le domaine que nomme un refus de torWache (« … im Bereich „X“ … »), ou null. */
export function refusBereich(text) {
  const m = /im Bereich\s+„([^“”"]+)[“”"]/.exec(String(text || ""));
  return m ? m[1].trim() : null;
}

/** La nature d un refus lu en toast. */
export function refusDeuten(text) {
  const t = String(text || "");
  if (!/Keine Berechtigung/i.test(t)) return { art: "vorbedingung", bereich: null };
  const bereich = refusBereich(t);
  if (bereich === "Leistungsnachweise") return { art: "vor_korrektur", bereich };
  if (bereich === LN_ANFORDERN_LABEL) return { art: "schreibrechte", bereich };
  return { art: "anderes_recht", bereich };
}

const DOMAINE = "la porte `lnAnfrageRepository.anfordern` juge depuis la decision de le propriétaire du 24.09 le domaine etroit "
  + "`ln_anforderung` (« LN anfordern » : master, chefin, lnb, teamleiter ; src/lib/roles.js, et la carte `je` de "
  + "src/modules/ln/anfrageRepository.js)";

/** Le verdict d un refus en toast : { statut, grund }. */
export function refusUrteil({ text, paket = {} } = {}) {
  const d = refusDeuten(text);
  const zitat = `la porte refuse la reclamation, mot pour mot : « ${String(text || "").slice(0, 300)} »`;
  if (d.art === "vor_korrektur") {
    return { statut: "BLOCKED", art: d.art,
      grund: `${zitat}. Le refus nomme encore « Leistungsnachweise » : la porte juge `
        + `toujours \`ln\`, le paquet servi est ANTERIEUR au correctif (${paketText(paket)}). ${DOMAINE}. `
        + "Geste : deployer la tete et refixer BE-BUILD.txt, puis rejouer l ancre" };
  }
  if (d.art === "schreibrechte") {
    // 24.09.2026 (relecture) — UN INCONNU NE SE MONTRE PAS COMME UN FAIT. Ce
    // verdict AFFIRMAIT que le tableau des Schreibrechte de ce monde avait
    // retire le Teamleiter, et renvoyait l operateur au tableau (« ce n est pas
    // l application »). La recette ne lit pourtant qu UNE chose — le motif de
    // la porte — et DEUX etats du monde donnent exactement ce motif, qu elle ne
    // separe pas. Pire : la cause qu elle nommait comme certaine est celle que
    // l ecran INTERDIT (`unentziehbar`, roles.js), et la relecture SELECT des
    // deux mondes le 24.09 n en a trouve aucune. La lecture la plus probable
    // d un tel refus est donc une REGRESSION de la matrice dans le paquet
    // servi — ce qui merite un rouge, pas un renvoi au tableau des droits. On
    // nomme les deux causes, et on ne conclut pas.
    return { statut: "BLOCKED", art: d.art,
      grund: `${zitat}. La porte juge bien le domaine « ${LN_ANFORDERN_LABEL} », et sa liste effective ne porte pas `
        + "ce profil. DEUX causes donnent ce motif, et cette lecture ne les separe pas : (a) une surcharge "
        + "`schreibrechte.ln_anforderung` posee hors ecran — l ecran la refuse (`unentziehbar`, src/lib/roles.js), et "
        + "la relecture SELECT des deux mondes le 24.09 n en a trouve aucune ; (b) `SCHREIB_BEREICHE.ln_anforderung"
        + ".standard` servi SANS `teamleiter`, c est a dire une REGRESSION de src/lib/roles.js dans le paquet servi. "
        + "Le motif cite nomme lui-meme la Rolle : si ce n est pas « Teamleiter », c est le profil du tour qui n est "
        + `pas celui du lot. A lire au tableau des droits ET dans le paquet (${paketText(paket)})` };
  }
  if (d.art === "anderes_recht") {
    return { statut: "FAIL", art: d.art,
      grund: `${zitat}. Le refus nomme le domaine « ${d.bereich || "illisible"} », ni « LN anfordern » ni `
        + `« Leistungsnachweise » : regression de la garde de anfrageRepository.js. ${DOMAINE} (${paketText(paket)})` };
  }
  return { statut: "BLOCKED", art: d.art, grund: `${zitat} — precondition du monde, pas un refus de droit` };
}

/** Le verdict d un refus MUET (aucun toast, `zugriff_verweigert` au Verlauf). */
export function stummUrteil({ zeile = {}, paket = {} } = {}) {
  return { statut: "BLOCKED", art: "stumm",
    grund: `aucun toast et aucune trace de reclamation neuve, et le Verlauf porte le refus de la porte `
      + `(« ${String(zeile.grund || "").slice(0, 240)} », ${zeile.zeit || "heure illisible"}) : la porte a refuse EN SILENCE. `
      + `Le paquet servi est ANTERIEUR aux deux correctifs du 24.09 (08eca24f, le refus dit a l ecran ; puis le domaine `
      + `\`ln_anforderung\`) : ${paketText(paket)}. Geste : deployer la tete et refixer BE-BUILD.txt` };
}
