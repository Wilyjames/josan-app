// ============================================================
//  n°301 — LE « × » ÉTAIT SOUS L'EN-TÊTE, ET LA MODALE HORS DE L'ÉCRAN.
//
//  FAMILLE (iii) — LE DÉCLENCHEUR MANQUANT, DANS SA FORME LA PLUS PURE :
//  le `onClick` de fermeture est juste, il est lu, il est monté — et plus
//  rien ne peut l'atteindre.
//
//  LA RÈGLE FAUTIVE (`src/styles.js`) :
//      .content>*{animation:fadeUp .30s ease both}
//      @keyframes fadeUp{from{opacity:0;transform:translateY(7px)}
//                        to{opacity:1;transform:none}}
//  `animation-fill-mode: both` fige l'état FINAL pour toujours. Cet état
//  porte un `transform` — que Chromium calcule en `matrix(1,0,0,1,0,0)` :
//  l'identité, mais qui n'est PAS `none`. Or un transform non nul fait de
//  l'élément un BLOC CONTENEUR pour ses descendants `position:fixed` ET un
//  contexte d'empilement. Chaque vue de premier niveau devenait donc la
//  « fenêtre » de ses propres modales.
//
//  MESURE EN PRODUCTION LE 20.08 (chunk `index-CFQtxrWI.js`,
//  Material-Verfolgung ▸ Material-QR ▸ 📷 Scannen) :
//    · `.content > .ln-mgmt.mat-verf` → `transform: matrix(1, 0, 0, 1, 0, 0)`,
//      `animation-name: fadeUp`, `animation-fill-mode: both` ;
//    · `.modal-bg` (`position:fixed; inset:0`) → `262, 91 · 1142×1137`
//      au lieu de `0, 0 · 1440×900` — la boîte de la VUE, pas l'écran ;
//    · en 1440×420 : `.modal-bg` → `262, −309 · 1142×840`, le `×` à
//      `y = −40`, et `document.elementFromPoint(1007.7, −27)` → **null**.
//      Le bouton n'est pas « difficile à cliquer » : il est HORS DE L'ÉCRAN.
//  La conséquence VISIBLE dépend de la géométrie (le 20.08 au matin, avec
//  une vue haute de 197 px, le `×` tombait à `y = 52`, sous un en-tête de
//  69 px) — le MÉCANISME, lui, ne dépend de rien : il est vrai pour toute
//  vue et toute modale.
//
//  DEUX ÉTAGES.
//
//  UNIT  — la feuille de style RÉELLE (`export const css`, celle que l'app
//          sert, interpolations résolues) : la règle `.content>*` ne doit
//          plus créer de bloc conteneur, ni maintenant, ni figé après coup.
//  KETTE — les vrais modules voisins, dans les DEUX sens :
//          ① feuille → écran : le sélecteur `.content>*` atteint bien les
//            conteneurs que les vues RÉELLES rendent (`MaterialVerfolgung`
//            rend `ln-mgmt mat-verf`, monté en enfant DIRECT de `.content`
//            par `App.jsx`) ;
//          ② écran → feuille : les vraies modales (`MaterialScan`,
//            `DateiVorschau`) posent leur voile en `position:fixed` DANS
//            cette vue — aucun `createPortal` nulle part dans `src/` — donc
//            leur ancrage dépend entièrement de la règle de ①.
//  GARDE — LE BALAYAGE DE FAMILLE, qui est l'objet même de la ligne de
//          file : le motif « animation qui FIGE un transform » est recensé
//          dans TOUTE la feuille, et comparé à une liste explicite dont
//          chaque membre a été vérifié SANS descendant `position:fixed`.
//          Une occurrence neuve fait échouer le banc et force le recensement
//          — « compter les portes avant d'écrire la règle ».
//
//  D'OÙ VIENNENT LES VALEURS ATTENDUES — pas du code mesuré : la liste des
//  propriétés qui créent un bloc conteneur pour `position:fixed` est celle
//  de la spécification CSS (CSS Transforms 1 §3, CSS Containment, Filter
//  Effects), et la géométrie citée est celle RELEVÉE à l'écran le 20.08.
//
//  CE QUE CE BANC NE DIT PAS, ET QUI EST CONSIGNÉ AILLEURS : `MaterialScan`
//  n'a pas de fermeture par `Escape` (contrairement à `DateiVorschau`,
//  `Bestaetigen`, `GlobalSearch`, `MaSearch`). Ce n'est pas le défaut n°301
//  et aucune clause du Wortlaut ne l'exige — c'est une observation, portée
//  au registre, pas une règle que ce banc s'autoriserait à inventer.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { join } from "node:path";
// La feuille RÉELLE, telle que l'app la sert — pas le texte du fichier.
import { css } from "../styles.js";

// Vitest tourne depuis la racine du dépôt — même convention que le n°299.
const RACINE = "src";

// ---------------------------------------------------------------
//  Un mini-lecteur de CSS : on ne cherche pas une chaîne, on lit des
//  RÈGLES. Une regexp sur le texte brut se ferait berner par un
//  commentaire, une media-query ou un simple espace.
// ---------------------------------------------------------------
function lireRegles(texte) {
  const src = texte.replace(/\/\*[\s\S]*?\*\//g, "");
  const regles = [];
  const keyframes = {};
  const pile = [];
  let i = 0, debut = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === "{") {
      const tete = src.slice(debut, i).trim();
      let prof = 1, j = i + 1;
      while (j < src.length && prof > 0) {
        if (src[j] === "{") prof++;
        else if (src[j] === "}") prof--;
        j++;
      }
      if (/^@keyframes/i.test(tete)) {
        keyframes[tete.replace(/^@keyframes\s+/i, "").trim()] = src.slice(i + 1, j - 1);
        i = j; debut = i; continue;
      }
      if (tete.startsWith("@")) {
        // @media / @supports : on descend dedans en gardant le contexte
        pile.push(tete);
        i++; debut = i; continue;
      }
      regles.push({ selecteur: tete, contexte: pile.join(" "), decls: src.slice(i + 1, j - 1) });
      i = j; debut = i; continue;
    }
    if (c === "}") { pile.pop(); i++; debut = i; continue; }
    i++;
  }
  return { regles, keyframes };
}

const { regles, keyframes } = lireRegles(css);

// Sélecteurs normalisés (« .content > * » et « .content>* » sont le même).
const norme = (s) => s.replace(/\s*([>+~,])\s*/g, "$1").trim();

const reglesDe = (sel) =>
  regles.filter((r) => norme(r.selecteur).split(",").includes(norme(sel)));

const decl = (decls, prop) => {
  const m = decls.match(new RegExp("(?:^|;)\\s*" + prop + "\\s*:([^;]*)", "i"));
  return m ? m[1].trim() : null;
};

// La liste vient de la SPÉCIFICATION, pas du code mesuré : ces propriétés
// font de l'élément le bloc conteneur de ses descendants `position:fixed`.
const PROPS_BLOC_CONTENEUR = [
  "transform", "translate", "rotate", "scale", "perspective",
  "filter", "backdrop-filter", "-webkit-backdrop-filter",
];
const cree_bloc = (decls) => {
  const trouve = [];
  for (const p of PROPS_BLOC_CONTENEUR) {
    const v = decl(decls, p);
    if (v && v !== "none") trouve.push(p + ":" + v);
  }
  const wc = decl(decls, "will-change");
  if (wc && /transform|perspective|filter/i.test(wc)) trouve.push("will-change:" + wc);
  const ct = decl(decls, "contain");
  if (ct && /layout|paint|strict|content/i.test(ct)) trouve.push("contain:" + ct);
  return trouve;
};

// « fige » = l'état final de l'animation persiste (forwards ou both).
const figeApresCoup = (valeurAnimation) =>
  /(^|\s)(forwards|both)(\s|$)/i.test(valeurAnimation || "");

const nomsAnimation = (valeurAnimation) =>
  (valeurAnimation || "")
    .split(",")
    .map((part) => part.trim().split(/\s+/).find((mot) => Object.hasOwn(keyframes, mot)))
    .filter(Boolean);

const keyframesPortentUnTransform = (nom) => {
  const corps = keyframes[nom];
  if (!corps) return [];
  return PROPS_BLOC_CONTENEUR.filter((p) => {
    const re = new RegExp("(?:^|[;{\\s])" + p + "\\s*:\\s*([^;}]*)", "gi");
    let m, dur = false;
    while ((m = re.exec(corps))) if (m[1].trim() !== "none") dur = true;
    return dur;
  });
};

// ---------------------------------------------------------------
//  UNIT — la vue ne doit plus être la fenêtre de ses propres modales
// ---------------------------------------------------------------
describe("n°301 · UNIT — `.content>*` n'est plus un bloc conteneur", () => {
  const cibles = reglesDe(".content>*");

  it("① la règle existe toujours : on corrige le mécanisme, on ne le supprime pas", () => {
    expect(cibles.length).toBeGreaterThan(0);
    // et elle anime toujours quelque chose : l'apparition douce est conservée
    expect(cibles.some((r) => decl(r.decls, "animation"))).toBe(true);
  });

  it("② aucune de ses déclarations ne crée de bloc conteneur", () => {
    for (const r of cibles) {
      expect({ ou: r.contexte + " " + r.selecteur, fautes: cree_bloc(r.decls) })
        .toEqual({ ou: r.contexte + " " + r.selecteur, fautes: [] });
    }
  });

  it("③ son animation ne FIGE aucun transform — c'était le cœur du défaut", () => {
    for (const r of cibles) {
      const a = decl(r.decls, "animation");
      if (!a) continue;
      for (const nom of nomsAnimation(a)) {
        const dur = keyframesPortentUnTransform(nom);
        // Une seule des deux conditions suffit à casser la chaîne :
        // soit les keyframes ne portent aucun transform, soit l'animation
        // ne fige pas son état final. Ici on exige la PREMIÈRE, la seule
        // qui tienne aussi PENDANT les 300 ms d'exécution.
        expect({ animation: nom, transformsFiges: dur }).toEqual({ animation: nom, transformsFiges: [] });
        if (dur.length) expect(figeApresCoup(a)).toBe(false);
      }
    }
  });

  it("④ les keyframes qu'elle nomme existent vraiment dans la feuille servie", () => {
    for (const r of cibles) {
      const a = decl(r.decls, "animation");
      if (!a) continue;
      expect(nomsAnimation(a).length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------
//  KETTE — les vrais modules voisins, dans les deux sens
// ---------------------------------------------------------------
const lire = (rel) => readFileSync(join(RACINE, rel), "utf8");

describe("n°301 · KETTE — la feuille et les écrans, aux deux bouts", () => {
  it("① feuille → écran : `.content>*` atteint le conteneur que la vue RÉELLE rend", () => {
    const app = lire("legacy/App.jsx");
    const verf = lire("modules/material/components/MaterialVerfolgung.jsx");
    // la vue rend bien ce conteneur — c'est celui mesuré à l'écran le 20.08
    expect(verf).toContain('className="ln-mgmt mat-verf"');
    // et App.jsx la monte en enfant DIRECT de `.content` : le `>` du
    // sélecteur porte donc jusqu'à elle.
    const i = app.indexOf('<div className="content">');
    expect(i).toBeGreaterThan(0);
    // ============================================================
    //  07.10.2026 — LE BLOC SE CALCULE, IL NE SE COMPTE PLUS EN OCTETS.
    //
    //  La première version prenait `app.slice(i, i + 6000)`. Six mille, c était
    //  la distance MESURÉE en août entre l ouverture de `.content` et ce
    //  montage. Chaque vue posée depuis l a repoussée ; au 07.10 elle vaut
    //  6 625, et le banc est devenu rouge sans qu aucune règle ait bougé.
    //  C est le « chiffre périmé » : un seuil qui dit la taille d hier et
    //  qu on relance à la hausse à chaque fois, jusqu à ce qu il n interdise
    //  plus rien.
    //
    //  Le bloc de `.content` se délimite donc par ses PROPRES balises : on
    //  compte les `<div>` ouvrants et fermants jusqu à revenir à zéro. Ce
    //  n est pas un analyseur de JSX, et ça n a pas à l être : si le compte
    //  dérapait, le bloc déborderait ou s arrêterait trop tôt, et les deux
    //  témoins ci-dessous le diraient tout de suite.
    // ============================================================
    let profondeur = 0;
    let fin = -1;
    for (const m of app.slice(i).matchAll(/<div\b[^>]*?(\/?)>|<\/div>/g)) {
      if (m[0] === "</div>") profondeur -= 1;
      else if (m[1] !== "/") profondeur += 1;
      if (profondeur === 0) { fin = i + m.index + m[0].length; break; }
    }
    expect(fin, "la balise `.content` ne se referme pas : le compte a dérapé")
      .toBeGreaterThan(i);
    const bloc = app.slice(i, fin);
    // TÉMOINS DE L INSTRUMENT. Sans eux, un compte cassé rendrait soit le
    // fichier entier (et tout serait « dans `.content` »), soit presque rien.
    expect(bloc.length, "le bloc avale tout le fichier").toBeLessThan(app.length / 2);
    expect(bloc.length, "le bloc est trop court pour être `.content`").toBeGreaterThan(5000);
    expect(bloc, "la bande de Wily vit DANS `.content`").toContain("<JosanBand");
    expect(bloc, "le bouton de Wily vit HORS de `.content`").not.toContain("<JosanKnopf");

    expect(bloc).toContain("<MatVerfolgungStandalone");
    // aucun élément intermédiaire : le montage est `{view===... && <Vue/>}`
    expect(bloc).toMatch(/\{\s*view\s*===\s*"matverfolgung"\s*&&\s*<MatVerfolgungStandalone/);
  });

  it("② écran → feuille : les vraies modales sont `position:fixed` DANS la vue", () => {
    const scan = lire("modules/material/components/MaterialScan.jsx");
    const vorschau = lire("components/DateiVorschau.jsx");
    expect(scan).toContain('className="modal-bg"');
    expect(vorschau).toContain('className="datei-vorschau-bg"');
    // …et la feuille servie les pose bien en `fixed; inset:0`
    for (const sel of [".modal-bg", ".datei-vorschau-bg"]) {
      const rs = reglesDe(sel);
      expect(rs.length).toBeGreaterThan(0);
      expect(rs.some((r) => decl(r.decls, "position") === "fixed")).toBe(true);
      expect(rs.some((r) => (decl(r.decls, "inset") || "").startsWith("0"))).toBe(true);
    }
  });

  it("③ le déclencheur de fermeture existe — c'est bien l'ACCÈS qui manquait", () => {
    const scan = lire("modules/material/components/MaterialScan.jsx");
    const vorschau = lire("components/DateiVorschau.jsx");
    // un vrai <button>, une vraie main sur onClose : le n°301 n'est pas un
    // handler absent, c'est un handler devenu inatteignable.
    expect(scan).toMatch(/<button className="m-x"[\s\S]{0,120}onClick=\{\(\) => \{ stopKamera\(\); onClose\(\); \}\}/);
    expect(vorschau).toMatch(/<button className="m-x"[\s\S]{0,120}onClick=\{onClose\}/);
  });

  it("④ un seul portail, celui de l'aperçu, et il vise document.body", () => {
    // ============================================================
    //  RELECTURE DU 12.09.2026 — CE BANC L'AVAIT DEMANDÉE LUI-MÊME.
    //
    //  L'assertion disait « aucun portail nulle part », avec sa raison :
    //  tant que le voile reste descendant de la vue, c'est la RÈGLE de la
    //  feuille qui doit garantir l'ancrage, et l'assertion ① la garde.
    //
    //  Mesuré à l'écran le 12.09 (staging, 1280×900, aperçu ouvert depuis
    //  la cloche) : `.datei-vorschau` à `top = -376`, son en-tête et son
    //  bouton « Herunterladen » au-dessus du bord. La cloche rend son
    //  panneau sous `HEADER.mainbar`, qui porte un `backdrop-filter` —
    //  lequel crée lui aussi un bloc conteneur pour les `position:fixed`.
    //  La feuille ne pouvait donc PAS garantir l'ancrage : la barre a
    //  besoin de son filtre, c'est le dessin de la maison.
    //
    //  Le voile de l'aperçu se pose désormais sur `document.body`. Ce banc
    //  ne compte plus zéro portail : il exige que CE portail existe, et
    //  qu'il n'y en ait pas d'autre sans raison écrite. L'assertion ①
    //  garde tout son sens pour les modales restées dans la vue
    //  (`MaterialScan`, `.modal-bg`, et toutes les suivantes).
    // ============================================================
    const portails = [];
    (function marche(dir) {
      for (const nom of readdirSync(dir)) {
        const p = join(dir, nom);
        if (statSync(p).isDirectory()) { if (nom !== "__tests__") marche(p); continue; }
        if (!/\.(js|jsx)$/.test(nom)) continue;
        // Chaîne 13 : un portail est un APPEL ou un IMPORT de createPortal ; le
        // bloc WORTLAUT 511 de styles.js nomme le mot dans un commentaire CSS
        // (« createPortal, JosanWahl.jsx ») sans rien poser, et le simple
        // includes() le comptait comme un septième portail.
        if (/\bcreatePortal\s*\(|import[^;]*\bcreatePortal\b/.test(readFileSync(p, "utf8"))) portails.push(p.slice(RACINE.length + 1).split("\\").join("/"));
      }
    })(RACINE);
    // ============================================================
    //  01.10.2026 · LE SECOND PORTAIL, ET SA RAISON ÉCRITE (mission L5,
    //  fusionnée dans v2-socle). `components/KundenModus.jsx` est le mode
    //  client : le téléphone du Sakra dans la main du Bauüberwacher. Son voile
    //  doit couvrir TOUT l'écran, menu et cloche compris, sinon le client
    //  atteint ce qu'il ne doit pas toucher (concept LN digital v1 §3.5). Posé
    //  plus bas dans l'arbre, un `position: fixed` se ferait recadrer par le
    //  premier ancêtre à `transform` ou à `backdrop-filter`, exactement le
    //  défaut de ce n°301 et de la cloche du 12.09. Il se pose donc sur
    //  `document.body`, comme l'aperçu, et son en-tête cite le n°301. Vérifié
    //  ici comme le premier : la cible est le corps, et la raison est écrite.
    // ============================================================
    // ============================================================
    //  02.10.2026 · LE TROISIEME ET LE QUATRIEME PORTAIL, ET LEUR RAISON
    //  ECRITE (Wortlaut 360). La feuille d accueil du Tutorial
    //  (`modules/tutorial/TutorialStart.jsx`) et son lecteur
    //  (`modules/tutorial/TutorialSpieler.jsx`) montraient en Administrator
    //  « 0 / 0 Kapitel » et un titre invisible : poses dans la vue, leur
    //  `position: fixed` se cadrait sur un ancetre transforme. Le halo et la
    //  carte doivent couvrir tout l ecran, barres comprises. Ils se posent donc
    //  sur `document.body`, comme l apercu et le mode client, et chacun cite
    //  le n°301. Verifies ici comme les deux premiers : un seul appel, la cible
    //  est le corps, la raison est ecrite.
    // ============================================================
    // ============================================================
    //  08.10.2026 · LE CINQUIÈME PORTAIL, ET SA RAISON ÉCRITE (Wortlaut 475).
    //  Le lecteur plein écran du document avant la signature
    //  (`components/DokumentLeser.jsx`) se pose PAR DESSUS le mode client et
    //  par dessus les panneaux de la Disposition : il doit couvrir tout
    //  l'écran, barres comprises. Il vise donc `document.body` et cite le
    //  n°301, vérifié ici comme les deux du Tutorial.
    // ============================================================
    // ============================================================
    //  08.10.2026 · LE SIXIÈME PORTAIL, ET SA RAISON ÉCRITE (Wortlaut 511,
    //  posé par la chaîne 13). La feuille de choix de `JosanWahl`
    //  (`modules/gemeinsam/JosanWahl.jsx`) était coupée par la section `.sec`
    //  à `overflow:hidden` : dans la LNW-Vorbereitung, sept lignes sur onze
    //  n'existaient pour personne et le chantier ne se choisissait pas. Le
    //  même défaut que ce n°301, venu d'un autre ancêtre : un conteneur qui
    //  coupe au lieu d'un conteneur qui recadre. Elle se pose donc dans
    //  `document.body`, et son en-tête dit pourquoi (la section qui coupe).
    //  Vérifiée ici : un seul appel, la cible est le corps, la raison écrite.
    // ============================================================
    //  03.11.2026 · LE SEPTIÈME PORTAIL : le fenêtre du Dispo-Team
    //  (`modules/dispoteam/components/DispoTeamKopf.jsx`) naît dans la
    //  barre du haut, qui porte un backdrop-filter : sans portail, .modal-bg
    //  y serait lié à la barre au lieu de l'écran (mesuré : en-tête coupé).
    //  08.11.2026 · LE PORTAIL DE « Gruppe umbenennen » (KOMM-11 a979ba37bb, demande de Proprietaire) :
    //  `modules/dispoteam/komm/KommTeam.jsx` ouvre la fenêtre de gestion du groupe depuis le fil. Le cadre
    //  KOMM porte `container-type`, qui devient le bloc conteneur des `position: fixed` : la fenêtre y serait
    //  prise, le défaut de ce n°301. Elle vise donc `document.body` (vérifié ci-dessous) et son import le dit.
    {
      const kt = readFileSync(join(RACINE, "modules", "dispoteam", "komm", "KommTeam.jsx"), "utf8");
      expect((kt.match(/createPortal\(/g) || []).length).toBe(1);
      expect(kt).toMatch(/<GruppeBearbeiten[\s\S]*?<\/Suspense>, document\.body\)/);
      expect(kt).toContain("hors du cadre (container-type");
    }
    //  09.11.2026 · KOMM-11 (ordre de Proprietaire 08.11 23:52Z + audit de parité d'A) — DEUX PORTAILS DE PLUS, qui ne visent PAS le corps :
    //  · `legacy/App.jsx` rend l'ancienne vue « Mitteilungen » (file des Anfragen, Baustellen-Chat, Posteingang, MsgsView) DANS la colonne
    //    du milieu de Team › Anfragen (`.km-postfach-inhalt`, cible donnée par KommTeam) : les props (msgs, topics, antraege, lnState…)
    //    ne vivent que dans App ; c'est une PLACE dans la vue, pas un voile — aucun `position: fixed` n'y est posé.
    //  · `modules/dispoteam/komm/kommTeile.jsx` (FadenKopfAv) pose le rond du service dans l'emplacement du 💬 de l'en-tête de DispoFaden
    //    (`.sec-h .sec-n`), DispoChatFaeden.jsx ne se touchant pas (banc ma-chat-sprache-ui ⑥). Une place, pas un voile.
    {
      const app = readFileSync(join(RACINE, "legacy", "App.jsx"), "utf8");
      expect((app.match(/createPortal\(/g) || []).length).toBe(1);
      expect(app).toMatch(/view==="showroom"&&anfrZiel&&createPortal\(<div className="mz-mod"[\s\S]*?<\/div>,anfrZiel\)\}/);
      expect(app).not.toMatch(/createPortal\([\s\S]{0,4000}?document\.body\)/);
      const teile = readFileSync(join(RACINE, "modules", "dispoteam", "komm", "kommTeile.jsx"), "utf8");
      expect((teile.match(/createPortal\(/g) || []).length).toBe(1);
      expect(teile).toContain('return ziel ? createPortal(<AbtAv ik={ik} cls="sm km-abt-kopf" />, ziel) : null;');
      expect(teile).toContain('querySelector(".sec-h .sec-n")');
    }
    // KOMM-12 (09.11) : la fenêtre de recadrage d'une photo de groupe s'ouvre DEPUIS une feuille (profil de groupe Dispo, TeamGruppen MA)
    // dont le cadre coupe (overflow) — elle va au corps, une seule fois, et elle le dit dans son en-tête.
    {
      const bz = readFileSync(join(RACINE, "modules", "gemeinsam", "BildZuschnitt.jsx"), "utf8");
      expect((bz.match(/createPortal\(/g) || []).length).toBe(1);
      expect(bz).toMatch(/document\.body,\s*\);/);
      expect(bz).toContain("la fenêtre vit dans");
    }
    //  17.11.2026 · LE PORTAIL DE LA CLOCHE (hotfix cloche, clé glocke:panel_v2, AUS ; fiche docs/schalter/glocke-panel-v2.md).
    //  `modules/notifications/components/NotificationBell.jsx` : sous la clé EIN seulement, le panneau des notifications
    //  part sur `document.body`, au-dessus de tout. Rendu dans `HEADER.mainbar` (sticky + backdrop-filter, z 15-20), son
    //  `position: fixed` se cadrait sur la barre, et la barre d'action de l'écran derrière passait par-dessus : le défaut
    //  de ce n°301 et de la cloche du 12.09. Clé AUS : le panneau reste à sa place d'avant, AUCUN portail n'est monté.
    //  Vérifié ici : un seul appel, la cible est le corps, monté seulement sous la clé, la raison écrite.
    {
      const nb = readFileSync(join(RACINE, "modules", "notifications", "components", "NotificationBell.jsx"), "utf8");
      expect((nb.match(/createPortal\(/g) || []).length, "NotificationBell.jsx : un seul appel").toBe(1);
      expect(nb, "NotificationBell.jsx : le corps, seulement sous glocke:panel_v2").toMatch(/const panelNeu = schalterAn\(GLOCKE_PANEL_SCHALTER\);[\s\S]{0,200}?panelNeu && typeof document !== "undefined" && document\.body \? createPortal\(x, document\.body\) : x/);
      expect(nb, "NotificationBell.jsx : et il dit pourquoi").toContain("EIN = le panneau dans un portail sur <body>, au-dessus de tout ; AUS = à sa place d'avant");
    }
    //  17.11.2026 · HF22 — L'OUTIL « LEISTUNGSNACHWEIS DREHEN » (clé ln:drehen, AUS ; fiche docs/schalter/ln-drehen.md).
    //  `modules/ln/components/LnDrehAnsicht.jsx` est la fenêtre de DateiVorschau avec les boutons de rotation : même voile
    //  (.datei-vorschau-bg), même raison (la cloche et les barres filtrées), donc le même portail sur le corps. Un seul appel.
    {
      const ld = readFileSync(join(RACINE, "modules", "ln", "components", "LnDrehAnsicht.jsx"), "utf8");
      expect((ld.match(/createPortal\(/g) || []).length, "LnDrehAnsicht.jsx : un seul appel").toBe(1);
      expect(ld, "LnDrehAnsicht.jsx : le portail vise le corps").toMatch(/createPortal\(voile, document\.body\)/);
    }
    //  20.11.2026 · HOTFIX PLANUNG NACH VERTRAG (clé planung:vertrag_kontingent_durchgehend_1120, AUS ;
    //  fiche docs/schalter/planung-vertrag-kontingent-durchgehend-1120.md). `KontingentMarke.jsx` : sous la clé AN, un
    //  clic sur la pastille du quota ouvre KontingentPanel sur le corps, au-dessus de tout (même raison que la cloche :
    //  la cellule du plan est sous un en-tête collant). Clé AUS : aucun bouton, aucun portail. Un seul appel.
    {
      const km = readFileSync(join(RACINE, "modules", "einsatzsteuerung", "components", "KontingentMarke.jsx"), "utf8");
      expect((km.match(/createPortal\(/g) || []).length, "KontingentMarke.jsx : un seul appel").toBe(1);
      expect(km, "KontingentMarke.jsx : le portail vise le corps, après un clic").toMatch(/\{auf && typeof document !== "undefined" && createPortal\(<KontingentPanel [^>]*\/>, document\.body\)\}/);
      expect(km, "KontingentMarke.jsx : et il dit pourquoi").toContain("LE PORTAIL (n°301)");
    }
    //  26.11.2026 · TAGESBERICHT DESIGN TB.2 n° 15 / n° 16 (M9, c7fdc48f4f ; clé tagesbericht:design ; R2a du k97p final) —
    //  UN PORTAIL QUI N'EST PAS UN VOILE : `modules/tagesbericht/components/TagEditor.jsx` (imFach) rend la carte du soir
    //  « Josan · Dein Tag » et le bloc « Seit deinem letzten Bericht » / « Aus dem Cockpit » dans les CASES de la colonne de
    //  contexte que « Mein Tagesbericht » pose dans sa grille (.tb-zwei, nœuds passés par kontextFach.js) : ces blocs vivent
    //  de l'état de saisie du TagEditor, mais leur place est dans la colonne. Aucun `position: fixed`, jamais le corps.
    //  Clé AUS (ou lecture d'un autre, autres vues) : la case est null, AUCUN portail n'est monté, tout reste à sa place
    //  d'hier. Vérifié ici : un seul appel, la cible est la case, jamais le corps, et seulement quand la case existe.
    {
      const te = readFileSync(join(RACINE, "modules", "tagesbericht", "components", "TagEditor.jsx"), "utf8");
      expect((te.match(/createPortal\(/g) || []).length, "TagEditor.jsx : un seul appel").toBe(1);
      expect(te, "TagEditor.jsx : la cible est la case de contexte, seulement si elle existe")
        .toContain("const imFach = (fach, inhalt) => (fach && inhalt ? createPortal(inhalt, fach) : inhalt);");
      expect(te, "TagEditor.jsx : jamais le corps").not.toMatch(/document\.body/);
      const kf = readFileSync(join(RACINE, "modules", "tagesbericht", "kontextFach.js"), "utf8");
      expect(kf, "kontextFach.js : la case vient de la grille de Mein Tagesbericht, null hors clé").toContain("Hors de ce contexte (clé AUS, lecture d'un autre, autres vues) : null");
    }
    //  30.11.2026 · MOBIL-B (P2-5) — `components/Hinweis.jsx` : la bulle d'un `title` au tap et au focus. Elle se pose
    //  sur le CORPS, en `position: fixed`, pour la même raison que la cloche : une puce vit dans une cellule, une carte,
    //  une ligne de tableau (`overflow`, en-tête collant) qui la couperait. Un seul appel, monté seulement quand la bulle
    //  est ouverte ; fermée au tap extérieur, à Échap, au défilement.
    {
      const hw = readFileSync(join(RACINE, "components", "Hinweis.jsx"), "utf8");
      expect((hw.match(/createPortal\(/g) || []).length, "Hinweis.jsx : un seul appel").toBe(1);
      expect(hw, "Hinweis.jsx : le portail vise le corps").toContain("document.body);");
    }
    //  08.12.2026 · M3 HOTFIX TANKBELEG ZUSCHNEIDEN (9970261ab6 ; clé kraftstoff:beleg_zuschneiden_1208, le parent ne monte rien
    //  sous AUS) — `modules/kraftstoff/components/BelegZuschnitt.jsx` : la boîte de rognage d'une pièce de Tankbeleg (.modal)
    //  est ouverte DEPUIS une ligne « Lexoffice: » (.hint) ou une carte ; même raison que BildZuschnitt : sur place elle
    //  hériterait la police et le contexte d'empilement de la ligne (coupée par son cadre). Elle va au corps, une seule fois,
    //  et elle le dit ; sans DOM (rendu serveur des bancs), en place. Rangé ici le 10.12 (rot-b).
    {
      const bz = readFileSync(join(RACINE, "modules", "kraftstoff", "components", "BelegZuschnitt.jsx"), "utf8");
      expect((bz.match(/createPortal\(/g) || []).length, "BelegZuschnitt.jsx : un seul appel").toBe(1);
      expect(bz, "BelegZuschnitt.jsx : le portail vise le corps").toContain("createPortal(el, document.body) : el;");
      expect(bz, "BelegZuschnitt.jsx : et il dit pourquoi").toContain("au corps du document : monté sous une ligne");
    }
    //  13.12.2026 · Z1 ÉTAPE 1 (clé zwilling:katalog_verteilung_1213 ; AUS : jamais monté) —
    //  `modules/zwillingRegler/components/VerteilungRegler.jsx` : le panneau plein écran « Verteilung nach Katalog » s'ouvre
    //  depuis « Mein digitaler Zwilling », dont le cadre porte `container-type` (bloc conteneur des `position:fixed`) : sur
    //  place, le voile se recadrerait sur la carte. Il va au corps, après un clic, une seule fois, et il le dit.
    {
      const vr = readFileSync(join(RACINE, "modules", "zwillingRegler", "components", "VerteilungRegler.jsx"), "utf8");
      expect((vr.match(/createPortal\(/g) || []).length, "VerteilungRegler.jsx : un seul appel").toBe(1);
      expect(vr, "VerteilungRegler.jsx : le portail vise le corps, après un clic").toMatch(/\{offen && typeof document !== "undefined"\s*\? createPortal\(<VerteilungPanel [^\n]*?\/>, document\.body\) : null\}/);
      expect(vr, "VerteilungRegler.jsx : et il dit pourquoi").toContain("LE PORTAIL (n°301)");
    }
    //  13.12.2026 · Z1 ÉTAPE 7 (clé zwilling:regler_1213 ; AUS : jamais monté) — `modules/zwillingRegler/etape7/ReglerSeite.jsx` :
    //  le panneau « Regler & Simulation » s'ouvre depuis la même carte de « Mein digitaler Zwilling » (cadre à
    //  `container-type`) : même raison, même geste — au corps, après un clic, une seule fois. La page du menu « Regler »
    //  (ReglerAnsicht) n'a PAS de portail : posée dans la vue, sans voile.
    {
      const rg = readFileSync(join(RACINE, "modules", "zwillingRegler", "etape7", "ReglerSeite.jsx"), "utf8");
      expect((rg.match(/createPortal\(/g) || []).length, "ReglerSeite.jsx : un seul appel").toBe(1);
      expect(rg, "ReglerSeite.jsx : le portail vise le corps, après un clic").toMatch(/\{offen && typeof document !== "undefined" \? createPortal\(<ReglerPanel [^\n]*?\/>, document\.body\) : null\}/);
      expect(rg, "ReglerSeite.jsx : et il dit pourquoi").toContain("LE PORTAIL (n°301)");
    } { /* 14.12.2026 · AUTO-GELD HOTFIX (clé hotfix:lexoffice_vorschau_1214 ; AUS : jamais monté) — la feuille « Vor dem Senden prüfen » s'ouvre depuis une ligne « Lexoffice: » (.hint) : même raison que BelegZuschnitt ; au corps, une seule fois, et elle le dit. */ const lv = readFileSync(join(RACINE, "modules", "kraftstoff", "components", "LexofficeVorschauBlatt.jsx"), "utf8"); expect((lv.match(/createPortal\(/g) || []).length, "LexofficeVorschauBlatt.jsx : un seul appel").toBe(1); expect(lv, "LexofficeVorschauBlatt.jsx : le portail vise le corps").toContain("createPortal(el, document.body) : el;"); expect(lv, "LexofficeVorschauBlatt.jsx : et il dit pourquoi").toContain("LE PORTAIL (n°301) : au corps du document : monté sous une ligne"); }
    //  21.12.2026 · C2-ROUGES-SUITE — deux portails posés par des hotfix derrière leur clé (AUS : jamais montés), qui ne visent
    //  PAS le corps : ils déplacent une partie du Wochenplan dans un conteneur posé à côté du planning, parce que App.jsx et la
    //  grille sont épinglés. Chacun le dit dans son en-tête ; un seul appel, et sans conteneur trouvé, le contenu reste sur place.
    //  · fix:wochenplan_assistent_oben_1220 (05450dae4ec, n°137) : la ligne du Planungsassistent sous la barre des jours ;
    //  · fix:wochenplan_v2_unten_1220 (877553df3bb, n°122/123) : la section « Analyse der Woche » sous le planning.
    {
      const ao = readFileSync(join(RACINE, "modules", "einsatzsteuerung", "assistentOben1220.jsx"), "utf8");
      expect((ao.match(/createPortal\(/g) || []).length, "assistentOben1220.jsx : un seul appel").toBe(1);
      expect(ao, "assistentOben1220.jsx : le portail vise le conteneur sous la barre des jours, sinon sur place").toContain("return ort ? createPortal(children, ort) : children;");
      expect(ao, "assistentOben1220.jsx : et il dit pourquoi").toContain("est montée par un\n//  portail React dans un conteneur posé JUSTE APRÈS la barre des jours");
      const wu = readFileSync(join(RACINE, "modules", "v2", "ansicht", "wochenplanUnten1220.jsx"), "utf8");
      expect((wu.match(/createPortal\(/g) || []).length, "wochenplanUnten1220.jsx : un seul appel").toBe(1);
      expect(wu, "wochenplanUnten1220.jsx : le portail vise le conteneur sous le planning, sinon sur place").toContain("{ort ? createPortal(sektion, ort) : ort === null ? sektion : null}");
      expect(wu, "wochenplanUnten1220.jsx : et il dit pourquoi").toContain("section « Analyse der Woche » (portail React) dans un conteneur placé juste APRÈS la racine du planning");
    }
    //  21.12.2026 · C2-QUELLEN-UNTEN (f319c651f8b, clé css:v2_quellen_unten_1221, AUS ; fiche docs/schalter/css-v2-quellen-unten-1221.md).
    //  `modules/v2/ansicht/quellenUnten1221.jsx` : le bandeau des sources V2 descend en FIN DE PAGE, replié. Le portail vise un
    //  emplacement posé après la dernière section `.v2e` du conteneur de page — une PLACE dans la page, pas un voile, PAS le corps,
    //  aucun `position: fixed`. Sans section V2 autour, le contenu reste sur place. Clé AUS : `quellenUnten(el)` rend `el` lui-même,
    //  le composant n'est pas monté, AUCUN portail. Vérifié ici : un seul appel, la cible est l'emplacement, la raison est écrite.
    {
      const qu = readFileSync(join(RACINE, "modules", "v2", "ansicht", "quellenUnten1221.jsx"), "utf8");
      expect((qu.match(/createPortal\(/g) || []).length, "quellenUnten1221.jsx : un seul appel").toBe(1);
      expect(qu, "quellenUnten1221.jsx : le portail vise l'emplacement de fin de page, sinon sur place").toContain("{!ort ? null : ort.vorOrt ? falte : ort.eigen ? createPortal(falte, ort.host) : null}");
      expect(qu, "quellenUnten1221.jsx : et il dit pourquoi").toContain("monté (portail React) dans un emplacement posé APRÈS la dernière");
      const punkt = readFileSync(join(RACINE, "modules", "v2", "ansicht", "quellenUnten1221Punkt.js"), "utf8");
      expect(punkt, "quellenUnten1221Punkt.js : AUS → l'élément tel quel, aucun portail").toContain("export const quellenUnten = (el) => (quellenUntenAn() ? createElement(QuellenUnten, { band: el }) : el);");
    }
    //  22.12.2026 · C2-PLAN-1222 (f5ad9e857c0, clé planspiel:plan_konzept_1222, AUS : le dossier plan1222 n'est pas chargé ; fiche
    //  docs/schalter/planspiel-plan-konzept-1222.md). `modules/planspiel1215/host/plan1222/bild/Plaetze.jsx` : la fiche à droite de la
    //  ville appartient au script de la ville (hors React) ; le morceau React du lieu choisi y entre par un portail, dans un <div>
    //  posé au-dessus de son contenu, qui reste. Pas un voile, PAS le corps. Rien de choisi ou pas de fiche : aucun portail.
    {
      const pz = readFileSync(join(RACINE, "modules", "planspiel1215", "host", "plan1222", "bild", "Plaetze.jsx"), "utf8");
      expect((pz.match(/createPortal\(/g) || []).length, "Plaetze.jsx : un seul appel").toBe(1);
      expect(pz, "Plaetze.jsx : le portail vise la fiche de la ville, seulement si un lieu est choisi").toContain('{ficheDiv && wahl ? createPortal(<Platz name="fiche" k={k} teile={teile} />, ficheDiv) : null}');
      expect(pz, "Plaetze.jsx : jamais le corps").not.toMatch(/document\.body/);
      expect(pz, "Plaetze.jsx : et il dit pourquoi").toContain("dans la fiche à droite, au-dessus de son contenu (qui reste)");
    }
    //  22.12.2026 · C4 ville-modi (K12, clé planspiel:ville_modi_1222, AUS : le dossier n'est pas chargé ; fiche docs/schalter/).
    //  `modules/planspiel1215/host/plan1222/ville-modi/stadt.jsx` : UNE racine React pour le poste du mode, et deux morceaux d'elle
    //  ailleurs dans la ville (hors React) — le bandeau des modes dans l'en-tête de la ville (KOPF), la phrase « Simulation » (SIM).
    //  Les deux cibles sont des <div> créés ici et posés DANS la ville : une place, pas un voile, PAS le corps.
    {
      const vm = readFileSync(join(RACINE, "modules", "planspiel1215", "host", "plan1222", "ville-modi", "stadt.jsx"), "utf8");
      expect((vm.match(/createPortal\(/g) || []).length, "ville-modi/stadt.jsx : deux appels").toBe(2);
      expect(vm, "ville-modi/stadt.jsx : le bandeau des modes vise l'en-tête").toContain("{createPortal(<Leiste modus={z.modus} setzen={T.modus} />, KOPF)}");
      expect(vm, "ville-modi/stadt.jsx : la phrase Simulation, seulement en mode Szenarien").toMatch(/\{createPortal\(z\.modus === "szenarien" \? <p className="vm-sim" role="note">\{SIMULATION_SATZ\}<\/p> : null, SIM\)\}/);
      expect(vm, "ville-modi/stadt.jsx : KOPF est posé dans l'en-tête de la ville").toMatch(/KOPF = dok\.createElement\("div"\);[^\n]*kopf\.appendChild\(KOPF\);/);
      expect(vm, "ville-modi/stadt.jsx : SIM est posé dans la ville").toMatch(/SIM = dok\.createElement\("div"\);[^\n]*pl\.appendChild\(SIM\);/);
      expect(vm, "ville-modi/stadt.jsx : jamais le corps").not.toMatch(/document\.body|dok\.body/);
      expect(vm, "ville-modi/stadt.jsx : et il dit pourquoi").toContain("le bandeau des modes dans l'en-tête ; le poste du mode en tête du panneau existant");
    }
    //  22.12.2026 · C4 ville-passation (K5, clé planspiel:ville_passation_1222, AUS : non chargé). `ville-passation/teil.js`,
    //  PassationInnen : la passation se lit en premier dans l'intérieur d'un profil — sous la barre « Zurück », que la ville redessine hors
    //  de React. La cible est un <div> posé derrière cette barre ; sans barre, le bloc reste à sa place, AUCUN portail. PAS le corps.
    {
      const vp = readFileSync(join(RACINE, "modules", "planspiel1215", "host", "plan1222", "ville-passation", "teil.js"), "utf8");
      expect((vp.match(/createPortal\(/g) || []).length, "ville-passation/teil.js : un seul appel").toBe(1);
      expect(vp, "ville-passation/teil.js : le portail vise la place derrière la barre, sinon sur place").toContain("platz ? createPortal(inhalt, platz) : inhalt);");
      expect(vp, "ville-passation/teil.js : la place est posée derrière la barre du bâtiment").toContain('const l = rumpf.querySelector(".pi-leiste"); if (l && l.nextSibling !== el) l.after(el); setPlatz(l ? el : null);');
      expect(vp, "ville-passation/teil.js : jamais le corps").not.toMatch(/document\.body/);
      expect(vp, "ville-passation/teil.js : et il dit pourquoi").toContain("la passation se lit en premier : sous la barre « Zurück », avant la scène du bâtiment");
    }
    //  23.12.2026 · les deux « oreilles » de l'app pour la page du Planspiel (clés planspiel:fassung_geste_1223 et
    //  planspiel:fassung_einstellen_1223, AUS : non chargées). La page vit dans un cadre plein écran ; la liste à valider vient de l'app et
    //  doit passer DEVANT ce cadre : un <dialog> ouvert par showModal(), posé dans le corps. Rien n'est écrit avant le Ja d'une personne.
    expect(readFileSync(join(RACINE, "modules", "planspiel1215", "host", "plan1222", "design", "Bauteile.jsx"), "utf8"), "Blatt : onZu pose la croix")
      .toContain('{onZu ? <Knopf art="zeichen" aria-label="Schließen" onClick={onZu}>×</Knopf> : null}');
    for (const [d, klasse] of [["geste/GesteEmpfang.jsx", "pfg-dialog"], ["regeln/EinstellenEmpfang.jsx", "pfe-dialog"]]) {
      const e = readFileSync(join(RACINE, "modules", "planspielFassung", d), "utf8");
      expect((e.match(/createPortal\(/g) || []).length, `${d} : la feuille et la phrase du refus, rien d'autre`).toBe(2);
      expect((e.match(new RegExp(`createPortal\\(\\s*<dialog ref=\\{ref\\} className="${klasse}"`, "g")) || []).length, `${d} : chaque portail est un <dialog>`).toBe(2);
      expect((e.match(/<\/dialog>, document\.body\)/g) || []).length, `${d} : et il vise le corps`).toBe(2);
      expect((e.match(/d\.showModal\(\)/g) || []).length, `${d} : ouvert en modal, au-dessus du cadre`).toBe(2);
      // et chacun se ferme : la feuille par la croix de Blatt (onZu), la phrase du refus par « Schließen » ; les deux par Échap
      expect(e, `${d} : la feuille a sa croix`).toMatch(/<Blatt titel=[^>]*? unter="Aus dem Digitalen Zwilling" onZu=\{\w+\}/);
      expect(e, `${d} : la phrase du refus a son bouton`).toMatch(/fuss=\{<Gesten><Knopf onClick=\{onZu\}>Schließen<\/Knopf><\/Gesten>\}><p>\{satz\}<\/p><\/Blatt>/);
      expect((e.match(/onCancel=/g) || []).length, `${d} : Échap ferme les deux`).toBe(2);
    }
    //  23.12.2026 (h96e) · la troisième oreille, le vrai Stopp d'un Bereich (planspiel:fassung_stopp_1223) : même cadre plein écran, même <dialog> dans le corps.
    //  Ses refus repartent à la page. Fermable par la croix, « Schließen » ou « Abbrechen », et Échap, sauf pendant l'écriture.
    const stopp = readFileSync(join(RACINE, "modules", "planspielFassung", "stopp", "StoppEmpfang.jsx"), "utf8");
    for (const [re, quoi] of [[/createPortal\(/g, "un seul appel"], [/createPortal\(\s*<dialog ref=\{ref\} className="pfs-dialog"/g, "le portail est un <dialog>"], [/<\/dialog>, document\.body\)/g, "il vise le corps"], [/d\.showModal\(\)/g, "ouvert en modal"], [/onCancel=/g, "Échap ferme"], [/<Blatt titel=[^>]*? unter="Aus dem Digitalen Zwilling" onZu=\{zu\}/g, "la feuille a sa croix"], [/<Knopf onClick=\{zu\}>Schließen<\/Knopf>/g, "et son bouton"]]) expect((stopp.match(re) || []).length, `StoppEmpfang.jsx : ${quoi}`).toBe(1);
    //  23.12.2026 (C2-ANTWORTEN) · la quatrième oreille, les réponses aux propositions du Zwilling (planspiel:fassung_antwort_1223) : même cadre plein écran,
    //  même <dialog> dans le corps, une seule feuille, fermable par la croix, « Schließen » ou « Abbrechen », et Échap, sauf pendant l'écriture.
    const antw = readFileSync(join(RACINE, "modules", "planspielFassung", "antwort", "AntwortEmpfang.jsx"), "utf8");
    for (const [re, quoi] of [[/createPortal\(/g, "un seul appel"], [/createPortal\(\s*<dialog ref=\{ref\} className="pfa-dialog"/g, "le portail est un <dialog>"], [/<\/dialog>, document\.body\)/g, "il vise le corps"], [/d\.showModal\(\)/g, "ouvert en modal"], [/onCancel=/g, "Échap ferme"], [/<Blatt titel=[^>]*? unter="Aus dem Digitalen Zwilling" onZu=\{zu\}/g, "la feuille a sa croix"], [/<Knopf onClick=\{zu\}>Schließen<\/Knopf>/g, "et son bouton"]]) expect((antw.match(re) || []).length, `AntwortEmpfang.jsx : ${quoi}`).toBe(1);
    //  23.12.2026 (A2-TERRAIN lot 6, clé doku:bautagebuch) · la feuille du Bautagebuch s'ouvre depuis la carte de Heute et passait DESSOUS les
    //  barres : même place que Blatt.jsx, la racine .maapp, jamais le corps ; sans racine, elle reste en place.
    const bt = readFileSync(join(RACINE, "modules", "bautagebuch", "components", "BautagebuchEintrag.jsx"), "utf8");
    expect((bt.match(/createPortal\(/g) || []).length, "BautagebuchEintrag.jsx : un seul appel").toBe(1);
    expect(bt, "BautagebuchEintrag.jsx : la cible est la racine .maapp").toMatch(/document\.querySelector\("\.maapp"\);\s*return wurzel \? createPortal\(blatt, wurzel\) : blatt;/);
    expect(bt, "BautagebuchEintrag.jsx : jamais le corps").not.toMatch(/document\.body/);
    expect(bt, "BautagebuchEintrag.jsx : et il dit pourquoi").toContain("née dans la carte de Heute, elle passait dessous");
    //  23.12.2026 · MA-TELEFON (ma:platz_1223) — « Dein Stand » de Heute : aucun voile, aucune position fixe. La même carte garde ses
    //  lectures une seule fois et pose sa partie d'information en bas de la page, dans une place de MaHeute.jsx.
    //  24.12.2026 · deux portails de BAS DE PAGE (ordres du Chef, 23.12., 22:28 et 23:05 : « soit tu mets ça ganz unten »). `gemeinsam/GanzUnten.jsx` : la carte
    //  d'une clé, fermée sur une ligne, dans une place posée comme dernier enfant de la page. `profile/PlanLink.jsx` : « Im Digitalen Zwilling zeigen », sur une
    //  ligne tout en bas. Ni l'un ni l'autre n'est un voile ; jamais le corps ; sans page autour, rien ne part ailleurs.
    const gu = readFileSync(join(RACINE, "modules", "gemeinsam", "GanzUnten.jsx"), "utf8"), pl = readFileSync(join(RACINE, "modules", "planspiel1215", "host", "plan1222", "profile", "PlanLink.jsx"), "utf8");
    for (const [n, q] of [["GanzUnten.jsx", gu], ["PlanLink.jsx", pl]]) {
      expect((q.match(/createPortal\(/g) || []).length, `${n} : un seul appel`).toBe(1);
      expect(q, `${n} : jamais le corps`).not.toMatch(/document\.body/);
    }
    expect(gu, "GanzUnten.jsx : la place est le dernier enfant de la page").toContain('const SEITE = ".content,.macontent"');
    expect(gu, "GanzUnten.jsx : et il dit pourquoi").toContain("tout en bas de la page, après tout le reste, fermée sur une ligne");
    //  24.12.2026 · LE BLOC UNIQUE du bas (seite:ein_block_1224, AUS). `gemeinsam/ImBlock.jsx` et `premium/BandImBlock.jsx` posent une pièce de la page dans sa
    //  place du bloc fermé (EinBlock.jsx, dernier enfant de la page). Pas un voile ; jamais le corps ; sans le bloc, la pièce reste où elle était.
    for (const p of [["gemeinsam", "ImBlock.jsx"], ["zwillingRegler", "premium", "BandImBlock.jsx"]]) {
      const q = readFileSync(join(RACINE, "modules", ...p), "utf8"), n = p[p.length - 1];
      expect((q.match(/createPortal\(/g) || []).length, `${n} : un seul appel`).toBe(1);
      expect(q, `${n} : jamais le corps`).not.toMatch(/document\.body/);
      expect(q, `${n} : et il dit pourquoi`).toContain("bloc unique");
    }
    expect(pl, "PlanLink.jsx : et il dit pourquoi").toContain("TOUT EN BAS de l'écran, sur une ligne");
    //  24.12.2026 · `lib/infoUnten1223.jsx` (clé css:info_unten_1223) : la ligne « Weiter unten » posée devant le tableau, dans un nœud qu'elle crée ;
    //  ni voile ni couche, rien à fermer. `document.body` n'y sert qu'à chercher l'écran quand la page n'a pas de .main, jamais de cible.
    { const iu = readFileSync(join(RACINE, "lib", "infoUnten1223.jsx"), "utf8");
      expect((iu.match(/createPortal\(/g) || []).length, "infoUnten1223.jsx : un seul appel").toBe(1);
      expect(iu, "infoUnten1223.jsx : la cible est sa propre ligne").toMatch(/<\/button>\)\}<\/div>, ort\) : null\}/);
      expect(iu, "infoUnten1223.jsx : aucune couche").not.toMatch(/position:\s*fixed/); }
    //  24.12.2026 · `modules/stammdaten/StammFalten.jsx` : le bouton d'une section repliée au téléphone, posé dans le titre de cette section
    //  (un nœud qu'il crée) ; ni voile ni couche, rien à fermer, jamais le corps.
    { const sf = readFileSync(join(RACINE, "modules", "stammdaten", "StammFalten.jsx"), "utf8");
      expect((sf.match(/createPortal\(/g) || []).length, "StammFalten.jsx : un seul appel").toBe(1);
      expect(sf, "StammFalten.jsx : la cible est le titre de la section").toMatch(/querySelector\(":scope>\.sec-h"\)\.appendChild\(ort\)/);
      expect(sf, "StammFalten.jsx : jamais le corps, aucune couche").not.toMatch(/document\.body|position:\s*fixed/); }
    //  25.12.2026 · `modules/zielPlan1224/stadt/DreiPlaeneEmpfang.jsx` (zwilling:drei_plaene_stadt_1225, AUS) : « Plan A, B oder C » au-dessus de la ville.
    //  Un vrai <dialog> ouvert par showModal : le navigateur le met devant tout, garde le focus et ferme par Escape. Sa croix est visible ; rien ne ferme pendant une écriture.
    { const dp = readFileSync(join(RACINE, "modules", "zielPlan1224", "stadt", "DreiPlaeneEmpfang.jsx"), "utf8");
      expect((dp.match(/createPortal\(/g) || []).length, "DreiPlaeneEmpfang.jsx : un seul appel").toBe(1);
      expect(dp, "DreiPlaeneEmpfang.jsx : un <dialog> du navigateur").toMatch(/createPortal\(\s*<dialog ref=\{ref\}/);
      expect(dp, "DreiPlaeneEmpfang.jsx : ouvert par showModal").toContain("d.showModal()");
      expect(dp, "DreiPlaeneEmpfang.jsx : sa croix, et Escape").toMatch(/onCancel=[\s\S]*data-zps-zu="" onClick=\{zu\}/);
      expect(dp, "DreiPlaeneEmpfang.jsx : fermé quand il part").toMatch(/return \(\) => \{ if \(d && d\.open && d\.close\) d\.close\(\); \}/); }
    //  25.12.2026 · `modules/wilyTeam1224/buero/WilyGast.jsx` (team:wily_buero_1225, AUS) : « Frag Wily » dans le Team du bureau. Un seul appel, vers la place que Team lui prête
    //  (la colonne de la conversation, buero/WilyZeile.jsx#WilyPlatz) ; ni voile ni couche, jamais le corps ; « Zurück » de son en-tête le ferme, comme les autres fils.
    { const wg = readFileSync(join(RACINE, "modules", "wilyTeam1224", "buero", "WilyGast.jsx"), "utf8");
      expect((wg.match(/createPortal\(/g) || []).length, "WilyGast.jsx : un seul appel").toBe(1);
      expect(wg, "WilyGast.jsx : la place prêtée par Team").toMatch(/, p\.knoten\)/); expect(wg).not.toMatch(/document\.body|position:\s*fixed/); }
    //  25.12.2026 · `modules/wilyTeam1224/buero/WilyBuero.jsx` (même clé) : sous la dernière réponse de Wily, les portes vers l'endroit du Zwilling dont elle parle. Un seul appel, dans le fil, dans le flux ; ni voile ni couche, rien à fermer.
    { const wb = readFileSync(join(RACINE, "modules", "wilyTeam1224", "buero", "WilyBuero.jsx"), "utf8");
      expect((wb.match(/createPortal\(/g) || []).length, "WilyBuero.jsx : un seul appel").toBe(1);
      expect(wb, "WilyBuero.jsx : la dernière réponse du fil").toMatch(/createPortal\(<Links [^>]*data-ort="antwort" \/>, platz\)/); expect(wb).not.toMatch(/document\.body|position:\s*fixed/); }
    //  25.12.2026 · `modules/planspielFassung/team/TeamEmpfang.jsx` (zwilling:team_1225, AUS) : le fil Team à côté de la ville. Le corps, parce que la ville y est (9000) ;
    //  au-dessus d'elle, sous Wily (9002) et sous les cartes de l'app (9650). Son bouton de fermeture est toujours en haut ; Escape et « Zurück » du téléphone ferment aussi.
    { const te = readFileSync(join(RACINE, "modules", "planspielFassung", "team", "TeamEmpfang.jsx"), "utf8"), css = readFileSync(join(RACINE, "modules", "planspielFassung", "team", "team.css"), "utf8");
      expect((te.match(/createPortal\(/g) || []).length, "TeamEmpfang.jsx : un seul appel").toBe(1);
      expect(te, "TeamEmpfang.jsx : sa sortie est visible").toContain('className="ts-zu" onClick={onZu}');
      expect(te, "TeamEmpfang.jsx : Escape et popstate ferment").toMatch(/e\.key === "Escape"[\s\S]*"popstate"/);
      expect(css, "team.css : entre la ville et Wily").toMatch(/\.ts\{position:fixed;z-index:9001;/); }
    //  26.12.2026 · `modules/verfuegbarkeit1226/Blatt.jsx` (plan:verfuegbarkeit_woche_1226) : la feuille « Wer ist da? » au-dessus du Wochenplan. Le corps, parce qu'elle couvre
    //  l'écran : une rangée du plan la couperait. Sa croix est en haut de la feuille, donc jamais sous l'en-tête de l'app ; Escape la ferme aussi.
    { const wd = readFileSync(join(RACINE, "modules", "verfuegbarkeit1226", "Blatt.jsx"), "utf8"), css = readFileSync(join(RACINE, "modules", "verfuegbarkeit1226", "blatt.css"), "utf8");
      expect((wd.match(/createPortal\(/g) || []).length, "Blatt.jsx (Wer ist da?) : un seul appel").toBe(1);
      expect(wd, "Blatt.jsx (Wer ist da?) : sa croix, et Escape").toMatch(/e\.key === "Escape"[\s\S]*className="wid-x" aria-label=\{tt\("Schließen"\)\} onClick=\{zu\}/);
      expect(css, "blatt.css : au-dessus de l'en-tête").toMatch(/\.wid:not\(#_\) \{ position: fixed; inset: 0; z-index: 9000;/); }
    expect(portails.sort(), "un portail de plus se justifie par écrit, ici")
      .toEqual(["components/DateiVorschau.jsx", "components/DokumentLeser.jsx", "components/Hinweis.jsx", "components/KundenModus.jsx", "legacy/App.jsx", "lib/infoUnten1223.jsx",   // CSS-BUERO (23.12, css:info_unten_1223 AUS) : la ligne « Weiter unten » posée dans le flux de l'écran, aucune couche par-dessus, rien à fermer
        "modules/bautagebuch/components/BautagebuchEintrag.jsx", "modules/dispoteam/components/DispoTeamKopf.jsx", "modules/dispoteam/komm/KommTeam.jsx", "modules/dispoteam/komm/kommTeile.jsx", "modules/einsatzsteuerung/assistentOben1220.jsx", "modules/einsatzsteuerung/components/KontingentMarke.jsx", "modules/gemeinsam/BildZuschnitt.jsx", /* 23.12 : une carte fermée posée en dernier dans la page (.content, .macontent), dans le flux ; aucune couche par-dessus, rien à fermer */ "modules/gemeinsam/GanzUnten.jsx", "modules/gemeinsam/ImBlock.jsx", /* A1 24.12 (seite:ein_block_1224) : le bloc unique posé dans la page, dans le flux, aucune couche */ "modules/gemeinsam/JosanWahl.jsx", "modules/kraftstoff/components/BelegZuschnitt.jsx", "modules/kraftstoff/components/LexofficeVorschauBlatt.jsx", "modules/ln/components/LnDrehAnsicht.jsx", "modules/ma-design/MaKopfSlot.jsx", "modules/maDesign2/Blatt.jsx", "modules/maHeute/components/DeinStand.jsx", "modules/notifications/components/NotificationBell.jsx", "modules/planspiel1215/host/plan1222/bild/Plaetze.jsx", /* 23.12 : un seul bouton tout en bas de l'écran, dans le flux ; aucune couche par-dessus, rien à fermer */ "modules/planspiel1215/host/plan1222/profile/PlanLink.jsx", "modules/planspiel1215/host/plan1222/ville-modi/stadt.jsx", "modules/planspiel1215/host/plan1222/ville-passation/teil.js", "modules/planspielFassung/antwort/AntwortEmpfang.jsx", "modules/planspielFassung/geste/GesteEmpfang.jsx", "modules/planspielFassung/regeln/EinstellenEmpfang.jsx", "modules/planspielFassung/stopp/StoppEmpfang.jsx", "modules/planspielFassung/team/TeamEmpfang.jsx", "modules/stammdaten/StammFalten.jsx" /* 24.12 : la ligne à toucher de chaque section des Stammdaten au téléphone, posée dans la page à côté de son titre ; ni feuille ni fenêtre */, "modules/tagesbericht/components/TagEditor.jsx", "modules/tutorial-integriert/SeitenFuehrung.jsx", "modules/tutorial/TutorialSpieler.jsx", "modules/tutorial/TutorialStart.jsx", "modules/v2/ansicht/quellenUnten1221.jsx", "modules/v2/ansicht/wochenplanUnten1220.jsx", "modules/verfuegbarkeit1226/Blatt.jsx", "modules/wilyTeam1224/buero/WilyBuero.jsx", "modules/wilyTeam1224/buero/WilyGast.jsx", "modules/zielPlan1224/stadt/DreiPlaeneEmpfang.jsx", "modules/zwillingRegler/components/VerteilungRegler.jsx", "modules/zwillingRegler/etape7/ReglerSeite.jsx", "modules/zwillingRegler/premium/BandImBlock.jsx" /* idem */]);
    const wahl = readFileSync(join(RACINE, "modules", "gemeinsam", "JosanWahl.jsx"), "utf8");
    expect((wahl.match(/createPortal\(/g) || []).length, "JosanWahl.jsx : un seul appel").toBe(1);
    expect(wahl, "JosanWahl.jsx : le portail vise le corps").toMatch(/createPortal\(\s*feuille\s*,\s*document\.body\s*\)/);
    expect(wahl, "JosanWahl.jsx : et il dit pourquoi").toMatch(/overflow:hidden/);
    //  05.11.2026 · LE HUITIÈME PORTAIL : la visite sur place d'un écran
    //  (`modules/tutorial-integriert/SeitenFuehrung.jsx`, tutoriel intégré,
    //  phase 2). Son voile, son halo et sa carte couvrent tout l'écran,
    //  barres comprises, comme le lecteur du Tutorial : même raison (n°301).
    for (const [ordner, nom] of [["modules/tutorial", "TutorialSpieler.jsx"], ["modules/tutorial", "TutorialStart.jsx"], ["modules/tutorial-integriert", "SeitenFuehrung.jsx"], ["components", "DokumentLeser.jsx"]]) {
      const q = readFileSync(join(RACINE, ...ordner.split("/"), nom), "utf8");
      expect((q.match(/createPortal\(/g) || []).length, nom + " : un seul appel").toBe(1);
      expect(q, nom + " : le portail vise l écran, pas un conteneur quelconque").toMatch(/createPortal\([\s\S]*?,\s*document\.body\s*\)/);
      expect(q, nom + " : et il dit pourquoi").toMatch(/n°301/);
    }
    //  08.11.2026 · MA-DESIGN — LE PORTAIL QUI N'EST PAS UN VOILE : `modules/ma-design/MaKopfSlot.jsx` (A 05:12Z,
    //  team.png) porte le geste d'un écran (« Anträge & Belege ») dans la place à droite du titre de l'en-tête palette
    //  (`KopfSlotPlatz`). Il ne couvre rien et ne vise jamais `document.body` : il vise CETTE place, et sans elle
    //  (repli ma.kopf=alt) l'écran garde son bouton d'avant (`ersatz`). Vérifié ici : un seul appel, la cible est la
    //  place de l'en-tête, jamais le corps.
    const slot = readFileSync(join(RACINE, "modules", "ma-design", "MaKopfSlot.jsx"), "utf8");
    expect((slot.match(/createPortal\(/g) || []).length, "MaKopfSlot.jsx : un seul appel").toBe(1);
    expect(slot, "MaKopfSlot.jsx : la cible est la place de l'en-tête").toMatch(/createPortal\(\s*children\s*,\s*ziel\s*\)/);
    expect(slot, "MaKopfSlot.jsx : jamais le corps").not.toMatch(/document\.body/);
    //  08.11.2026 · MA-DESIGN-2b — LA FEUILLE DU PLAN ET DES STUNDEN : `modules/maDesign2/Blatt.jsx` (A, essai de train
    //  de 1b). La feuille (.mx-sheet, fixe) s'ouvre depuis une carte au fond de .macontent et doit couvrir la fenêtre MA,
    //  barre du bas comprise : elle se pose à la RACINE .maapp (ses styles `.maapp .mx-…` y valent), jamais dans le corps
    //  — sans racine, elle reste en place. Vérifié ici : un seul appel, la cible est la racine, jamais le corps, la
    //  raison écrite.
    const feuille = readFileSync(join(RACINE, "modules", "maDesign2", "Blatt.jsx"), "utf8");
    expect((feuille.match(/createPortal\(/g) || []).length, "Blatt.jsx : un seul appel").toBe(1);
    expect(feuille, "Blatt.jsx : la cible est la racine .maapp").toMatch(/const wurzel = document\.querySelector\("\.maapp"\);\s*return wurzel \? createPortal\(blatt, wurzel\) : blatt;/);
    expect(feuille, "Blatt.jsx : jamais le corps").not.toMatch(/document\.body/);
    expect(feuille, "Blatt.jsx : et il dit pourquoi").toMatch(/n°301/);
    const quelle = readFileSync(join(RACINE, "components", "DateiVorschau.jsx"), "utf8");
    expect(quelle, "le portail vise l'écran, pas un conteneur quelconque").toMatch(/createPortal\(\s*voile\s*,\s*document\.body\s*\)/);
    expect(quelle, "et il dit pourquoi").toMatch(/backdrop-filter/);
    const kunde = readFileSync(join(RACINE, "components", "KundenModus.jsx"), "utf8");
    expect(kunde, "le voile du mode client vise l'écran, pas un conteneur quelconque")
      .toMatch(/createPortal\(\s*node\s*,\s*document\.body\s*\)/);
    expect((kunde.match(/createPortal\(/g) || []).length, "un seul appel, celui du voile").toBe(1);
    expect(kunde, "et il dit pourquoi").toMatch(/n°301/);
  });
});

// ---------------------------------------------------------------
//  GARDE — le balayage de famille : compter les portes
// ---------------------------------------------------------------
describe("n°301 · GARDE — le motif « animation qui fige un transform »", () => {
  // Recensé sur TOUTE la feuille par ce banc même, puis chaque occurrence
  // ouverte dans `App.jsx` — c'est le « compter les portes » de la ligne
  // de file, et il a corrigé au passage une supposition : `.wtoast` FIGE
  // bien un transform (`wtOut{to{…transform:translate(-50%,-14px)}}`,
  // l. 143), ce que la lecture rapide avait manqué.
  //   · `.pw-panel` / `.pw-tile` (App.jsx l. 1221-1237) — ne contiennent
  //     QUE des boutons ; et `.pw-panel` crée de toute façon un bloc
  //     conteneur par son `backdrop-filter`, qui est son dessin même
  //     (verre dépoli) et ne peut pas être retiré ;
  //   · `.wtoast` (App.jsx l. 349-352) — un `<div>` et deux `<span>` ; il
  //     est lui-même `position:fixed`, et son `transform:translateX(-50%)`
  //     est son CENTRAGE : le retirer déplacerait le toast.
  // Aucun des trois n'a de descendant `position:fixed` : leur bloc
  // conteneur n'a rien à contenir. L'assertion ③ le re-mesure.
  const TOLERES = [".pw-panel", ".pw-tile", ".wtoast"];

  it("① la feuille ne contient pas d'occurrence NEUVE du motif", () => {
    const trouves = [];
    for (const r of regles) {
      const a = decl(r.decls, "animation");
      if (!a || !figeApresCoup(a)) continue;
      const dur = nomsAnimation(a).flatMap((n) => keyframesPortentUnTransform(n));
      if (dur.length) trouves.push(norme(r.selecteur));
    }
    // Toute entrée NEUVE fait échouer ici : elle devra être ouverte et
    // instruite (a-t-elle un descendant `position:fixed` ?) avant d'être
    // ajoutée à `TOLERES` — jamais l'inverse.
    expect([...new Set(trouves)].sort()).toEqual([...TOLERES].sort());
  });

  it("② `.content>*` n'est plus dans la liste — c'est le défaut n°301 lui-même", () => {
    const cibles = reglesDe(".content>*");
    for (const r of cibles) {
      const a = decl(r.decls, "animation") || "";
      const dur = nomsAnimation(a).flatMap((n) => keyframesPortentUnTransform(n));
      expect(dur).toEqual([]);
    }
  });

  it("③ les conteneurs tolérés n'ont toujours aucun descendant `position:fixed`", () => {
    const app = lire("legacy/App.jsx");
    // Les classes de voile de l'app, telles qu'elles existent dans la feuille.
    const VOILES = ["modal-bg", "datei-vorschau-bg", "k2-modal", "side-ov", "drp-ov", "nbell-ov", "toasts", "cbar"];
    const sousArbres = {
      // `.pw-panel` / `.pw-tile` vivent tous deux dans `pw-root`
      "pw-root": [app.indexOf('className="pw-root"'), app.indexOf("function DemoRolePicker")],
      // `.wtoast` : le corps du composant qui le rend
      wtoast: [app.indexOf('className="wtoast"'), app.indexOf('className="wtoast"') + 400],
    };
    for (const [nom, [d, f]] of Object.entries(sousArbres)) {
      expect({ nom, trouve: d > 0 }).toEqual({ nom, trouve: true });
      const sous = app.slice(d, f);
      for (const voile of VOILES) {
        expect({ nom, voile, dedans: sous.includes('className="' + voile) })
          .toEqual({ nom, voile, dedans: false });
      }
    }
  });
});
