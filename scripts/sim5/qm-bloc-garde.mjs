// ============================================================
//  SIM5 · LOT QM TRAIN 3 — LA GARDE DE BLOC : QUATRE RELEVÉS DU MORCEAU.
//
//  Une passe de ce lot est morte d'un redéploiement survenu en cours de
//  route : les verdicts portaient sur `index-C6paDQ0l`, l'écran servait
//  `index-BpVJWF4F`. On ne se protège pas de ça en espérant que la pose
//  soit lente. On relève le morceau AU DÉBUT ET À LA FIN de chaque bloc,
//  des deux côtés — ce que le bord SERT et ce que la fenêtre EXÉCUTE — et
//  un bloc dont les quatre relevés ne concordent pas est MIXTE : il se
//  jette, il ne se rend pas.
//
//  LA PARADE EST GRATUITE, et c'est ce qui la rend tenable : le morceau se
//  lit par un simple GET de la page d'accueil — pas de navigateur, pas de
//  session, pas de compte. On peut donc la poser autour d'un bloc de deux
//  minutes sans qu'elle coûte rien, ce qui est tout l'intérêt : mieux vaut
//  six blocs de deux minutes qu'un bloc de douze, parce qu'un rejeu de
//  deux minutes ne fait pas réfléchir à deux fois.
//
//  Ce module est né au bloc 5. Le bloc 4 porte sa propre copie de ces deux
//  fonctions, et on l'y laisse : son relevé est poussé, et un relevé doit
//  rester rejouable par le script EXACT qui l'a produit.
// ============================================================

/** Le morceau que le bord SERT, lu sans navigateur. */
export async function morceauVomRand(basis) {
  try {
    const r = await fetch(basis, { redirect: "follow" });
    const html = await r.text();
    const m = /\/(index-[A-Za-z0-9_-]+)\.js/.exec(html);
    return { ok: r.ok, status: r.status, morceau: m ? m[1] : null, gelesenAm: new Date().toISOString() };
  } catch (e) {
    return { ok: false, status: null, morceau: null, fehler: String(e.message || e).slice(0, 160), gelesenAm: new Date().toISOString() };
  }
}

/** Le morceau que CETTE fenêtre exécute. S'évalue dans la page. */
export function morceauImFenster() {
  const m = Array.from(document.querySelectorAll("script[src]"))
    .map((x) => /\/(index-[A-Za-z0-9_-]+)\.js/.exec(x.src)).find(Boolean);
  return m ? m[1] : null;
}

/** Le verdict des quatre relevés. Trois issues, jamais deux : homogène,
 *  MIXTE (le morceau a bougé), ou INCOMPLET — un bloc tombé en panne n'a
 *  pas le droit de se lire « homogène » parce qu'il manque des relevés. */
export function garde(m) {
  const vier = [m.rand_anfang && m.rand_anfang.morceau, m.fenster_anfang,
    m.fenster_ende, m.rand_ende && m.rand_ende.morceau].filter(Boolean);
  const gemischt = new Set(vier).size > 1;
  return {
    ...m, relevés: vier.length, gemischt,
    verdict: gemischt
      ? "BLOC MIXTE — le morceau a changé pendant le bloc. Ce relevé NE SE REND PAS : il se rejoue."
      : vier.length < 4
        ? `bloc INCOMPLET (${vier.length}/4 relevés) sur ${vier[0] || "morceau illisible"} — le bloc n'est pas allé au bout`
        : `bloc homogène sur ${vier[0]}`,
  };
}

/** L'INSTANT D'UNE LECTURE, ET POURQUOI IL MANQUAIT.
 *
 *  Le 25.10, deux lignes ont tenté de recouper leurs mesures pour savoir
 *  qui avait écrit quoi, et aucune des deux n'avait de quoi le faire :
 *  mes relevés ne portaient que l'instant de DÉPART DU BLOC (`erzeugtAm`)
 *  et, par fenêtre, une durée écoulée jusqu'à convergence. L'instant
 *  absolu de chaque lecture n'était nulle part. J'ai donc donné à l'autre
 *  ligne une heure de départ de script en la laissant passer pour une
 *  heure de lecture, et elle a bâti un calcul dessus.
 *
 *  Un relevé qui ne date que son début ne se recoupe avec rien. Toute
 *  lecture inscrite dans un relevé porte désormais son propre instant.
 */
export function stempel() { return new Date().toISOString(); }
