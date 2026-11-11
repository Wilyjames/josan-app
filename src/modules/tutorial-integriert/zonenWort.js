// ============================================================
//  TUTORIAL INTÉGRÉ · LE NOM D'UNE ZONE, LU SUR L'ÉCRAN. (Audit du 11.11.2026.)
//
//  La visite générée nomme chaque zone par ce que l'écran en dit déjà. MESURÉ
//  le 11.11 dans l'app du Mitarbeiter à 360 px (vite + Playwright) :
//   · le titre de la visite était « Team6 », « Tank1 », « Material1 » : le
//     texte de l'onglet ET sa pastille, collés (`textContent`) ;
//   · une zone s'appelait « ⏰ », « 🔕 » ou « 1 » : la première ligne d'un
//     bouton est parfois son pictogramme ou son compteur, pas son nom ;
//   · une carte s'appelait « 07:00 – 19:00vorbei » : deux étiquettes voisines
//     d'un titre, collées sans espace ;
//   · la barre d'onglets s'appelait « Heute » : le nom de son premier onglet.
//
//  Pur : l'élément est INJECTÉ (un banc le joue sans navigateur). Aucun texte
//  n'est fabriqué : tout vient de l'écran.
// ============================================================
const sauber = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();

/** Une ligne NOMME quelque chose si elle porte deux lettres, ou trois lettres
 *  et chiffres (une heure « 07:00 – 19:00 » nomme ; « 1 », « 11 », « ⏰ » non). */
export function zeileNennt(zeile) {
  const z = sauber(zeile);
  return (z.match(/\p{L}/gu) || []).length >= 2 || (z.match(/[\p{L}\p{N}]/gu) || []).length >= 3;
}

/** La première ligne qui nomme, dans le texte VISIBLE d'un élément. */
export function ersteZeile(el) {
  if (!el) return "";
  const roh = String(el.innerText || el.textContent || "");
  return sauber(roh.split("\n").find(zeileNennt) || "");
}

const istLeiste = (el) => {
  const tag = String(el.tagName || "").toLowerCase();
  const rolle = String((el.getAttribute && el.getAttribute("role")) || "").toLowerCase();
  return tag === "nav" || rolle === "tablist" || rolle === "navigation";
};

/** Le libellé d'une zone : ce que l'écran en dit déjà. `""` quand rien ne la nomme. */
export function zonenLabel(el) {
  if (!el) return "";
  const direkt = sauber(el.getAttribute("aria-label") || el.getAttribute("title"));
  if (direkt) return direkt;
  // Une barre d'onglets sans nom se nomme par ses onglets, pas par le premier seul.
  if (istLeiste(el)) {
    const namen = [];
    for (const k of el.querySelectorAll("button,a,[role='tab']")) {
      const n = sauber(k.getAttribute("aria-label")) || ersteZeile(k);
      if (n && !namen.includes(n)) namen.push(n);
    }
    if (namen.length >= 2) return namen.join(" · ");
  }
  const kopf = el.querySelector("h1,h2,h3,h4,legend,summary,[class$='-t'],[class*='-titel']");
  return (kopf && ersteZeile(kopf)) || ersteZeile(el);
}
