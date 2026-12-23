// ============================================================
//  LE REGISTRE DES ÉCRANS NÉS APRÈS L'ABBILDUNG — la seconde source (F7).
//  29.09.2026 · Z4 de la phase C bis, clause 232.
//
//  POURQUOI CE FICHIER EXISTE, ET CE QU'IL NE FAIT PAS.
//
//  Le registre des 191 pages (`seiten-abdeckung.test.js`) est bâti sur le
//  jumeau HTML du 05.09.2026 : ses 469 blocs `<article class="fn">` sont
//  FIGÉS — c'est le document, et le document ne se réécrit pas. Un écran né le
//  29.09 ne peut donc pas y entrer. La clause 232 exige pourtant que « tout
//  écran que tu livres porte des ancres stables » et que son registre porte
//  « ses ancres et une recette ». Z5 l'a mesuré et nommé le 29.09 : « ce
//  mécanisme N'EXISTE PAS dans le dépôt ». Le voici.
//
//  IL N'AFFAIBLIT RIEN. Il ne touche pas au premier registre, ne baisse aucun
//  seuil, n'ajoute aucune dispense. Il ajoute une seconde liste, et il la
//  MESURE contre les sources.
//
//  CE QUI FAIT QU'IL N'EST PAS UNE DÉCLARATION. Une liste d'ancres recopiée à
//  la main est un vœu : elle reste verte quand l'ancre disparaît du JSX, et le
//  défaut se découvre un mois plus tard sur le staging
//  ([[couverture-par-ancre-pas-par-mot]]). Ici, CHAQUE ancre citée doit se
//  retrouver dans le fichier qu'elle nomme — littérale (`data-anker="x"`) ou
//  de gabarit (`data-anker={`x-…`}` ou `data-anker={"x-" + …}`). Une ancre
//  retirée par distraction rougit ICI, au banc, le jour même.
//
//  ET IL PORTE SON TÉMOIN POSITIF : une ancre inventée doit être DÉTECTÉE
//  comme absente. Sans lui, une recherche cassée rendrait tout vert
//  ([[un-pass-qui-commente-le-desastre]]).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const REGISTER_PFAD = join(RACINE, "src", "diagnose", "schirme-nach-abbildung.json");
const ABBILDUNG_HTML = join(RACINE, "docs", "AUTOPILOT", "V10",
  "ABBILDUNG-JOSAN-COCKPIT-2026-09-05.html");

const REG = JSON.parse(readFileSync(REGISTER_PFAD, "utf8"));
const SCHIRME = REG.schirme || [];

/** Le texte d'un fichier du dépôt, ou "" quand il n'existe pas — le test qui
 *  suit nomme alors le fichier manquant, plutôt que de lever une exception
 *  dont personne ne lit la pile. */
// n°66 (C3 NP-1220) : un fichier dont le NOM est de la paie n'est jamais ouvert (exclu par le nom AVANT la lecture, compté).
const PAIE_NOM = /lohn|AbwesenheitenView|vertretungQuelle|(^|\/)woche\.js$|maLohnSicht|lohnPruefung/i;
const paie = (rel) => PAIE_NOM.test(String(rel || ""));
const quelle = (rel) => {
  if (paie(rel)) throw new Error("n°66 : fichier de paie, jamais lu — l'exclure par le nom avant l'appel");
  const p = join(RACINE, ...String(rel || "").split("/"));
  return existsSync(p) ? readFileSync(p, "utf8") : "";
};

/** Une ancre LITTÉRALE est présente quand le JSX la pose telle quelle — par
 *  `data-anker` (la forme de la maison), par `id` (les zones anciennes), ou
 *  par la propriété `anker` d'un composant de la maison qui la repose en
 *  `data-anker` (les sections `Sec` d'App.jsx et du module ln, 30.09.2026).
 *  Les trois écritures POSENT la même chose ; n'en reconnaître qu'une ferait
 *  lire une ancre bien posée comme une ancre absente. */
// ============================================================
//  13.10.2026 (LAUF 4, relevé du lot K12) — TROIS ATTRIBUTS POSENT UNE ANCRE,
//  ET N'EN RECONNAÎTRE QU'UN FABRIQUE DES « SANS ANCRE » FAUX.
//
//  Mesuré sur `koordinationRepository.berichtStatusSetzen` : son bouton porte
//  son ancre en `data-testid={"bericht-setz-" + s}` (BerichtEingang.jsx). Ce
//  contrôle savait DÉJÀ lire une ancre construite — c'est tout l'objet de
//  `gabaritDa` — mais il ne lisait que `data-anker` et `id`. Ce n'était donc
//  pas la paramétrisation qui bloquait, c'était le NOM DE L'ATTRIBUT, et la
//  distinction compte : sans elle on aurait corrigé la lecture des gabarits,
//  qui n'était pas en cause.
//
//  Comptés le 13.10 sur `src/**/*.jsx` : 51 `data-testid` construits dans 14
//  fichiers et 188 littéraux, contre 172 `data-anker` construits déjà lus. Une
//  ancre que l'app pose elle-même et que l'outil ignore n'est pas une ancre
//  absente : c'est un trou de l'outil, et il se grave en chiffre de couverture.
//
//  `data-geste` entre par la même porte, sur décision de la coordination prise
//  pour les dix portes à un seul bouton du dossier.
// ============================================================
const ANKER_ATTRIBUTE = ["data-anker", "data-testid", "data-geste", "id", "anker"];

const literalDa = (src, anker) =>
  ANKER_ATTRIBUTE.some((attr) => src.includes(`${attr}="${anker}"`)
    // 23.12.2026 (S5-LAGE) : un même bloc rendu en deux parts, attr={part==="rest"?"lage.tor-rest":"lage.tor"} — l'ancre entière, en littéral, dans une des deux branches
    || [...src.matchAll(new RegExp(`${attr}=\\{[^{}?]*\\?"([^"{}]*)":"([^"{}]*)"\\}`, "g"))].some((m) => m[1] === anker || m[2] === anker));

/** 23.12.2026 (80909030e0e : la Lage en deux morceaux, `data-anker={teil==="rest"?"lage.tor-rest":"lage.tor"}`) · UNE ANCRE CHOISIE ENTRE DEUX MOTS ÉCRITS
 *  EN ENTIER est posée. Seule cette forme compte : une comparaison à un mot, puis deux littéraux ; tout le reste reste une absence. */
const zweiWege = (src, anker) => ANKER_ATTRIBUTE.some((attr) =>
  [...src.matchAll(new RegExp(attr + "=\\{\\s*[\\w$]+\\s*===\\s*\"[^\"]*\"\\s*\\?\\s*\"([^\"]+)\"\\s*:\\s*\"([^\"]+)\"\\s*\\}", "g"))].some((m) => m[1] === anker || m[2] === anker));

/** 02.10.2026 · UNE ANCRE POSÉE PAR UNE CONSTANTE EST PRÉSENTE, quand le JSX
 *  écrit `data-anker={NOM}`, que NOM est importé d'un fichier du dépôt, et que
 *  ce fichier l'exporte avec EXACTEMENT la valeur de l'ancre. C'est l'écriture
 *  que le K2 du Datencenter impose à son hôte (`DC_PAKET_TOR`) pour qu'un
 *  renommage ne se fasse jamais d'un seul côté ; ce banc la lisait comme une
 *  absence. On ne devine rien : la constante est relue chez son producteur, et
 *  une valeur différente reste une absence. */
const parKonstante = (src, wirt, anker) => {
  for (const m of src.matchAll(/(?:data-anker|data-testid|data-geste|id|anker)=\{([A-Za-z_$][\w$]*)\}/g)) {
    const name = m[1];
    const imp = new RegExp("import\\s*\\{[^}]*\\b" + name + "\\b[^}]*\\}\\s*from\\s*[\"']([^\"']+)[\"']").exec(src);
    if (!imp) continue;
    const roh = join(RACINE, ...dirname(String(wirt)).split("/"), ...imp[1].split("/"));
    const datei = existsSync(roh) ? roh : (existsSync(roh + ".js") ? roh + ".js" : null);
    if (!datei) continue;
    const wert = anker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp("export\\s+const\\s+" + name + "\\s*=\\s*[\"']" + wert + "[\"']").test(readFileSync(datei, "utf8"))) return true;
  }
  return false;
};

/** Une ancre de GABARIT est présente quand le JSX construit le préfixe — les
 *  deux écritures de la maison, mesurées le 29.09 :
 *     data-anker={`ze-filter-${f.id}`}      (littéral de gabarit)
 *     data-anker={"bk-art-" + a}            (concaténation)
 *  On ne cherche PAS l'ancre complète : elle n'existe qu'à l'exécution.
 *
 *  30.09.2026 · P5 — ET PAR `id`, COMME SA JUMELLE LITTÉRALE. `literalDa`
 *  reconnaît depuis toujours `id="…"` : les zones anciennes posent leur ancre
 *  ainsi, et le corps d'un groupe du menu est visé par `aria-controls`, donc
 *  il DOIT être un id. Ce contrôle-là ne reconnaissait que `data-anker` : un
 *  id construit se lisait comme une ancre absente, alors qu'il est posé. Les
 *  deux moitiés de la même règle jugent maintenant les mêmes écritures. */
const gabaritDa = (src, praefix) =>
  ANKER_ATTRIBUTE.some((attr) =>
    src.includes(attr + "={`" + praefix) || src.includes(`${attr}={"${praefix}"`));

describe("REGISTRE DES ÉCRANS NÉS APRÈS L'ABBILDUNG · la forme", () => {
  it("le fichier existe, et il porte au moins un écran", () => {
    expect(REG.erzeugtAm, "un registre sans date ne se relit pas").toBeTruthy();
    expect(SCHIRME.length, "un registre vide n'est pas un registre").toBeGreaterThan(0);
  });

  it("chaque écran nomme son fichier, son profil, sa clause et sa phase", () => {
    const fehlt = [];
    for (const s of SCHIRME) {
      for (const f of ["id", "titel", "geboren", "klausel", "phase", "datei"])
        if (!s[f]) fehlt.push(`${s.id || "?"} sans ${f}`);
      if (!Array.isArray(s.profile) || !s.profile.length)
        fehlt.push(`${s.id} sans profil — on ne sait pas qui le joue`);
    }
    expect(fehlt).toEqual([]);
  });

  it("TÉMOIN — l'ancre par constante se lit chez son producteur, et une autre valeur reste une absence", () => {
    const hote = "src/modules/datencenter/components/DatencenterView.jsx";
    const src = quelle(hote);
    expect(parKonstante(src, hote, "datencenter.nachweis-paket-tor")).toBe(true);
    expect(parKonstante(src, hote, "datencenter.es-gibt-mich-nicht")).toBe(false);
    expect(parKonstante('<div data-anker={UNBEKANNT}/>', hote, "datencenter.nachweis-paket-tor")).toBe(false);
  });

  it("une ancre choisie entre deux mots compte ; un mot voisin ou une forme libre, non", () => {
    const src = '<div data-anker={teil==="rest"?"lage.tor-rest":"lage.tor"}><i data-anker={x ? "frei" : y}/>';
    expect(["lage.tor", "lage.tor-rest", "lage", "rest", "frei"].map((a) => zweiWege(src, a))).toEqual([true, true, false, false, false]);
  });

  it("les identifiants d'écran sont uniques", () => {
    const ids = SCHIRME.map((s) => s.id);
    expect(ids.length - new Set(ids).size, "deux écrans sous un seul nom").toBe(0);
  });
});

describe("REGISTRE DES ÉCRANS NÉS APRÈS L'ABBILDUNG · les ancres EXISTENT", () => {
  it("le fichier de chaque écran est dans le dépôt", () => {
    expect(SCHIRME.filter((s) => paie(s.datei)).length, "écrans de paie exclus par le nom (limite déclarée, n°66)").toBe(1);
    const fehlt = SCHIRME.filter((s) => !paie(s.datei) && !quelle(s.datei)).map((s) => `${s.id} → ${s.datei}`);
    expect(fehlt, "un registre qui cite un fichier absent ne mesure rien").toEqual([]);
  });

  it("chaque ancre littérale est POSÉE dans le fichier de son écran", () => {
    const fehlt = [];
    for (const s of SCHIRME.filter((x) => !paie(x.datei))) {
      const src = quelle(s.datei);
      for (const a of s.anker || []) if (!literalDa(src, a)) fehlt.push(`${s.id} · ${a}`);
    }
    expect(fehlt,
      "une ancre citée et non posée : la recette suivante viserait dans le vide").toEqual([]);
  });

  it("chaque gabarit d'ancre est CONSTRUIT dans le fichier de son écran", () => {
    const fehlt = [];
    for (const s of SCHIRME) {
      const src = paie(s.datei) ? null : quelle(s.datei);
      for (const g of s.ankerGabarit || []) {
        if (src !== null && !gabaritDa(src, g.praefix)) fehlt.push(`${s.id} · ${g.praefix}…`);
        if (!g.beispiel || !String(g.beispiel).startsWith(g.praefix))
          fehlt.push(`${s.id} · ${g.praefix} sans exemple qui lui ressemble`);
        if (!g.was) fehlt.push(`${s.id} · ${g.praefix} sans un mot sur ce qu'il compte`);
      }
    }
    expect(fehlt).toEqual([]);
  });

  it("chaque porte nomme son chemin, sa vue, son hôte — et ses ancres y sont", () => {
    const fehlt = [];
    let wirtePaie = 0;
    for (const s of SCHIRME) {
      expect(Array.isArray(s.tueren) && s.tueren.length,
        `${s.id} sans porte : personne ne sait par où on l'ouvre`).toBeTruthy();
      for (const t of s.tueren) {
        if (!t.weg) fehlt.push(`${s.id} · une porte sans chemin`);
        if (!t.sicht) fehlt.push(`${s.id} · ${t.weg} sans vue`);
        if (!t.wirt) fehlt.push(`${s.id} · ${t.weg} sans hôte`);
        // ============================================================
        //  29.09.2026 · Z4 — UNE PORTE SANS ANCRE PASSAIT EN SILENCE.
        //
        //  La boucle d'en dessous ne juge que les ancres DÉCLARÉES : une
        //  liste vide ne lui donne rien à refuser, et l'onglet « Präsenz »
        //  du LN est resté enregistré avec `"anker": []` — une porte que le
        //  registre annonce et qu'aucune recette ne peut viser. Le manque
        //  s'écrivait dans le fichier même qui devait le dénoncer.
        //
        //  Le vide n'est pas une valeur ici : il ne dit pas « cette porte
        //  n'a pas besoin d'ancre », il dit qu'on ne l'a pas posée
        //  [[ein-unbekanntes-als-tatsache-zeigen]].
        // ============================================================
        if (!Array.isArray(t.anker) || !t.anker.length)
          fehlt.push(`${s.id} · ${t.weg} · porte sans ancre : aucune recette ne peut l'ouvrir`);
        if (paie(t.wirt)) { wirtePaie++; continue; }
        const src = quelle(t.wirt);
        if (!src) { fehlt.push(`${s.id} · hôte absent : ${t.wirt}`); continue; }
        for (const a of t.anker || []) if (!literalDa(src, a) && !zweiWege(src, a) && !parKonstante(src, t.wirt, a))
          fehlt.push(`${s.id} · ${t.weg} · ancre ${a} absente de ${t.wirt}`);
      }
    }
    expect(fehlt).toEqual([]);
    expect(wirtePaie, "portes dont l’hôte est de paie, exclues par le nom (limite déclarée, n°66)").toBe(1);
  });

  it("l'hôte de chaque porte MONTE vraiment l'écran", () => {
    const fehlt = [];
    for (const s of SCHIRME) {
      // Le nom du composant, tel que son fichier le nomme.
      const bauteil = String(s.datei).split("/").pop().replace(/\.jsx?$/, "");
      for (const t of s.tueren || []) {
        // ============================================================
        //  30.09.2026 · P5 — UN ÉCRAN PEUT VIVRE DANS SON PROPRE HÔTE.
        //
        //  Trois zones livrées le 30.09 (la bande du Zusatz d'une cellule, la
        //  table de Material, les Kombinationen) n'ont pas de fichier à
        //  elles : elles sont écrites DANS `src/legacy/App.jsx`, le fichier
        //  réservé aux intégrateurs. Chercher « <App » dans App.jsx aurait
        //  rougi pour une raison qui n'est pas un défaut.
        //
        //  Ce n'est pas une dispense : la règle devient « l'écran est monté
        //  par son hôte, OU il EST son hôte », et le second cas se déclare en
        //  écrivant le même fichier des deux côtés — donc il se voit dans le
        //  registre, il ne se devine pas.
        // ============================================================
        // ============================================================
        //  13.10.2026 (LAUF 4, lot K12) — UN ÉCRAN PEUT ÊTRE UNE FAMILLE DE
        //  PIÈCES, ET SES HÔTES LES MONTENT UNE À UNE.
        //
        //  Mesuré sur `BerichtEingang.jsx` : le fichier n'exporte AUCUN
        //  composant de son nom, mais quatre pièces nommées
        //  (`BerichtFilterLeiste`, `BerichtGelesenZeile`,
        //  `BerichtStatusAktionen`, `BerichtAnlagen`) que la chefin et le
        //  Teamleiter montent séparément. Chercher « <BerichtEingang » y
        //  rougissait pour une raison qui n'est pas un défaut : l'écran EST
        //  monté, par ses pièces.
        //
        //  Ce n'est pas une dispense, et cela ne se devine pas : la pièce doit
        //  être EXPORTÉE par le fichier de l'écran lui-même, et MONTÉE dans
        //  l'hôte. Une porte déclarée et non câblée rougit toujours.
        // ============================================================
        if (t.wirt === s.datei) continue;
        if (paie(t.wirt) || paie(s.datei)) continue;   // n°66 : compté par les deux cas plus haut
        const src = quelle(t.wirt);
        const stuecke = [...quelle(s.datei).matchAll(/export\s+(?:default\s+)?function\s+([A-Z][\w$]*)/g)].map((m) => m[1]);
        const montiert = [bauteil, ...stuecke].some((n) => src.includes(`<${n}`));
        if (!montiert)
          fehlt.push(`${s.id} · ${t.wirt} ne monte ni <${bauteil}> ni une pièce exportée par ${s.datei}`);
      }
    }
    expect(fehlt,
      "une porte déclarée et non câblée est exactement le défaut que ce registre cherche")
      .toEqual([]);
  });

  it("TÉMOIN POSITIF : une ancre inventée est DÉTECTÉE comme absente", () => {
    const src = quelle(SCHIRME[0].datei);
    expect(literalDa(src, SCHIRME[0].anker[0]), "l'ancre vraie est trouvée").toBe(true);
    expect(literalDa(src, "ze-diese-anker-gibt-es-nicht-29-09"),
      "…et l'ancre inventée ne l'est pas").toBe(false);
    expect(gabaritDa(src, "zz-kein-gabarit-"), "un gabarit inventé non plus").toBe(false);
    // 30.09.2026 · P5 — LES QUATRE ÉCRITURES D'UN GABARIT, ET LEUR TÉMOIN.
    // Élargir un détecteur sans le mesurer, c'est ouvrir une porte sans
    // savoir sur quoi. Les quatre formes sont donc jouées sur un texte
    // inventé, et une cinquième — le mot posé en dur — ne passe pas.
    const probe = "data-anker={`zz-a-${x}`} data-anker={\"zz-b-\" + x} "
      + "id={`zz-c-${x}`} id={\"zz-d-\" + x} data-anker=\"zz-e-fest\"";
    for (const p of ["zz-a-", "zz-b-", "zz-c-", "zz-d-"])
      expect(gabaritDa(probe, p), `${p} est reconnu comme gabarit`).toBe(true);
    expect(gabaritDa(probe, "zz-e-"), "une ancre écrite en dur n'est pas un gabarit").toBe(false);
  });
});

describe("REGISTRE DES ÉCRANS NÉS APRÈS L'ABBILDUNG · les recettes", () => {
  it("chaque écran porte au moins une recette, et chacune ses deux moitiés", () => {
    const fehlt = [];
    for (const s of SCHIRME) {
      if (!Array.isArray(s.rezepte) || !s.rezepte.length) {
        fehlt.push(`${s.id} sans recette — une ancre sans geste ne prouve rien`);
        continue;
      }
      for (const r of s.rezepte) {
        if (!r.id) fehlt.push(`${s.id} · une recette sans identifiant`);
        if (!r.titel) fehlt.push(`${s.id} · ${r.id} sans titre`);
        if (!Array.isArray(r.gesten) || !r.gesten.length)
          fehlt.push(`${s.id} · ${r.id} sans un seul geste`);
        // LA MOITIÉ QU'ON OUBLIE : ce qui doit se LIRE. Une recette qui ne dit
        // que les gestes se joue et ne prouve rien — c'est un clic mesuré au
        // lieu d'un effet ([[un-bouton-qui-ouvre-une-question]]).
        if (!Array.isArray(r.lesen) || !r.lesen.length)
          fehlt.push(`${s.id} · ${r.id} ne dit pas ce qui doit se LIRE`);
      }
    }
    expect(fehlt).toEqual([]);
  });

  it("les identifiants de recette sont uniques dans tout le registre", () => {
    const ids = SCHIRME.flatMap((s) => (s.rezepte || []).map((r) => r.id));
    const doppelt = ids.filter((x, i) => ids.indexOf(x) !== i);
    expect([...new Set(doppelt)]).toEqual([]);
  });

  it("chaque recette cite au moins une ancre de son écran", () => {
    const fehlt = [];
    for (const s of SCHIRME) {
      const bekannt = [...(s.anker || []),
        ...(s.ankerGabarit || []).map((g) => g.praefix),
        ...(s.tueren || []).flatMap((t) => t.anker || [])];
      for (const r of s.rezepte || []) {
        const text = [...(r.gesten || []), ...(r.lesen || [])].join(" · ");
        if (!bekannt.some((a) => text.includes(a)))
          fehlt.push(`${s.id} · ${r.id} ne vise aucune ancre connue`);
      }
    }
    expect(fehlt).toEqual([]);
  });
});

describe("REGISTRE DES ÉCRANS NÉS APRÈS L'ABBILDUNG · pas de collision avec les 469", () => {
  it("aucune ancre de la seconde source ne reprend une ancre du document du 05.09", () => {
    // Le document est la PREMIÈRE source ; s'il manque, on le dit au lieu de
    // rendre un vert par absence de comparaison.
    expect(existsSync(ABBILDUNG_HTML),
      "le jumeau HTML du 05.09 manque — la comparaison n'a pas eu lieu").toBe(true);
    const html = readFileSync(ABBILDUNG_HTML, "utf8");
    const alte = new Set();
    const re = /<article class="fn" id="([^"]+)">/g;
    let m;
    while ((m = re.exec(html))) alte.add(m[1]);
    expect(alte.size, "les 469 blocs du document").toBeGreaterThan(400);

    const kollision = [];
    for (const s of SCHIRME)
      for (const a of s.anker || []) if (alte.has(a)) kollision.push(`${s.id} · ${a}`);
    expect(kollision,
      "deux écrans sous une seule ancre : le registre montrerait l'un pour l'autre")
      .toEqual([]);
  });

  // ============================================================
  //  30.09.2026 · P5 — CE QUE « DEUX FOIS » VEUT DIRE, ET CE QU'IL NE VEUT
  //  PAS DIRE.
  //
  //  L'ANCRE D'UN ÉCRAN (`anker`) ne peut appartenir qu'à un écran : deux
  //  écrans sous une seule ancre, et le registre montrerait l'un pour
  //  l'autre. Cette règle ne bouge pas, et elle est mesurée seule ci-dessous.
  //
  //  L'ANCRE D'UNE PORTE (`tueren[].anker`), elle, appartient à l'HÔTE, pas
  //  à l'écran. Quatre panneaux de la phase C sont montés par un seul hôte
  //  (`PhaseCSchirme.jsx`) : `phasec.voile` et `phasec.panel` sont ce que
  //  toute recette lit pour savoir qu'un panneau s'est ouvert, quel qu'il
  //  soit. Interdire le partage obligerait à inventer une ancre par panneau
  //  dans un hôte qui n'en a qu'une — c'est-à-dire à écrire une ancre pour
  //  satisfaire un banc, jamais pour viser quelque chose.
  //
  //  Le partage se DÉCLARE (`REG.gemeinsameWirtAnker`) : une ancre de porte
  //  répétée sans être déclarée reste un défaut, et le banc la nomme.
  // ============================================================
  it("aucune ancre d'ÉCRAN n'est citée deux fois", () => {
    const alle = SCHIRME.flatMap((s) => s.anker || []);
    const doppelt = alle.filter((x, i) => alle.indexOf(x) !== i);
    expect([...new Set(doppelt)]).toEqual([]);
  });

  it("une ancre de PORTE partagée par deux écrans est DÉCLARÉE comme telle", () => {
    const geteilt = new Set(Array.isArray(REG.gemeinsameWirtAnker) ? REG.gemeinsameWirtAnker : []);
    const alle = SCHIRME.flatMap((s) => (s.tueren || []).flatMap((t) => t.anker || []));
    const doppelt = [...new Set(alle.filter((x, i) => alle.indexOf(x) !== i))];
    const unerklaert = doppelt.filter((a) => !geteilt.has(a));
    expect(unerklaert,
      `ancres de porte répétées sans être déclarées communes : ${unerklaert.join(", ")}`).toEqual([]);
    // …et l'inverse : une ancre DÉCLARÉE commune qui ne l'est plus ment aussi.
    const nieGeteilt = [...geteilt].filter((a) => !doppelt.includes(a));
    expect(nieGeteilt,
      `déclarées communes mais employées une seule fois : ${nieGeteilt.join(", ")}`).toEqual([]);
  });

  it("une ancre d'écran ne sert jamais aussi d'ancre de porte", () => {
    // Les deux listes disent deux choses : ce que l'écran POSE, et ce que son
    // hôte pose pour l'ouvrir. Les confondre ferait juger l'un par l'autre.
    const eigen = new Set(SCHIRME.flatMap((s) => s.anker || []));
    const tuer = SCHIRME.flatMap((s) => (s.tueren || []).flatMap((t) => t.anker || []));
    expect(tuer.filter((a) => eigen.has(a))).toEqual([]);
  });
});
