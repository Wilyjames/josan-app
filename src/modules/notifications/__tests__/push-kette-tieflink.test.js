// ============================================================
//  24.09.2026 — « LE PUSH ARRIVAIT, LE DOIGT N'ARRIVAIT NULLE PART ».
//
//  CE QUI L'A FAIT NAÎTRE (cartographie de la chaîne push, trou T12). Le
//  service worker ouvre une adresse quand la personne touche la notification
//  de son téléphone :
//
//    public/sw.js  ·  clients.openWindow(data.url)   avec  url = "/?notif=<id>"
//
//  Deux choses manquaient, et chacune suffisait à rendre le geste vain :
//
//   ① AUCUN code de `src` ne lisait le paramètre `notif` (grep du 24.09 :
//      une seule occurrence, celle qui l'ÉCRIT dans push.js). L'app s'ouvrait
//      à sa page d'accueil. Le doigt avait désigné un avis ; l'app faisait
//      comme s'il n'avait rien désigné.
//
//   ② L'id transporté était celui de la LIGNE de `public.notifications` —
//      un uuid de table. Or la cloche, dans les deux mondes ce jour
//      (`read_from.notifications = "kv"`), liste des avis dont l'id vit dans
//      `quelle_id`. Le lien désignait donc un identifiant que l'écran ne
//      connaît pas.
//
//  CE QUI EST MESURÉ ICI :
//   · `tieflinkLesen` rend l'avis désigné ET l'adresse DÉBARRASSÉE du
//     paramètre — sans quoi il survivrait au rechargement et rouvrirait la
//     cloche sans que personne ne l'ait demandé ;
//   · la cloche l'APPELLE vraiment, et pose l'adresse nettoyée par
//     `replaceState` (jamais `pushState` : le « retour » du téléphone ne doit
//     pas ramener le paramètre) ;
//   · push-dispatch bâtit le lien sur `quelle_id` quand il y en a un, et
//     garde l'id de la LIGNE pour le `topic` (l'idempotence chez le service
//     push porte sur la ligne, pas sur ce que l'écran montre).
//
//  Fonction pure : le harnais de ce dépôt rend en HTML statique
//  (`renderToStaticMarkup`), aucun effet React n'y tourne. On mesure donc la
//  fonction, et on lit dans le TEXTE de la cloche qu'elle s'en sert.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { tieflinkLesen, TIEFLINK_PARAM } from "../logic.js";

//  Les retours chariot sont RETIRÉS à la lecture. Un même fichier arrive en
//  « \n » dans un dépôt cloné et en « \r\n » après un `git archive` suivi d'un
//  `git apply` sous Windows : une lecture qui cherche « \n » y trouve un texte
//  différent et le banc tombe sur une différence qui n'est pas la sienne.
const lies = (p) => readFileSync(join(process.cwd(), p), "utf8").replace(/\r\n/g, "\n");
const BELL = lies("src/modules/notifications/components/NotificationBell.jsx");
const SW = lies("public/sw.js");
const PUSH = lies("src/modules/notifications/push.js");
const DISPATCH = lies("supabase/functions/push-dispatch/index.ts");

describe("① le paramètre que le service worker écrit est bien celui qu'on lit", () => {
  it("sw.js ouvre data.url, et push.js y met « /?notif=<id> »", () => {
    expect(SW).toMatch(/openWindow\(/);
    expect(PUSH).toMatch(/url:\s*"\/\?notif="/);
    expect(TIEFLINK_PARAM).toBe("notif");
  });
});

describe("② tieflinkLesen — l'avis désigné, et l'adresse rendue propre", () => {
  it("sans paramètre : rien à faire", () => {
    expect(tieflinkLesen("https://josan-cockpit.de/")).toBeNull();
    expect(tieflinkLesen("https://josan-cockpit.de/?x=1")).toBeNull();
  });

  it("une adresse illisible ne jette pas", () => {
    expect(tieflinkLesen("")).toBeNull();
    expect(tieflinkLesen(null)).toBeNull();
    expect(tieflinkLesen("pas une adresse")).toBeNull();
  });

  it("avec le paramètre : l'id est rendu, et le paramètre PART de l'adresse", () => {
    const r = tieflinkLesen("https://josan-cockpit.de/?notif=nx-42");
    expect(r.id).toBe("nx-42");
    expect(r.adresse).toBe("/");
    expect(r.adresse).not.toContain("notif");
  });

  it("le RESTE de la requête et le fragment survivent — on n'enlève que « notif »", () => {
    const r = tieflinkLesen("https://josan-cockpit.de/profil?notif=abc&tab=plan#unten");
    expect(r.id).toBe("abc");
    expect(r.adresse).toBe("/profil?tab=plan#unten");
  });

  it("un id de table (uuid) passe aussi : la fonction ne juge pas la forme", () => {
    const r = tieflinkLesen("https://x.de/?notif=3f1c2b40-0000-4000-8000-000000000001");
    expect(r.id).toBe("3f1c2b40-0000-4000-8000-000000000001");
  });
});

describe("③ la cloche s'en sert vraiment, et sans toucher l'historique", () => {
  it("NotificationBell importe tieflinkLesen et l'appelle", () => {
    expect(BELL).toMatch(/import\s*\{[^}]*tieflinkLesen[^}]*\}\s*from\s*"\.\.\/logic\.js"/);
    expect(BELL).toMatch(/tieflinkLesen\(window\.location\.href\)/);
  });

  it("l'ouverture est DÉRIVÉE de l'adresse, jamais posée depuis un effet", () => {
    //  Ouvrir dans un effet ferait un rendu fermé puis un rendu ouvert : la
    //  cloche clignerait. React le refuse (react-hooks/set-state-in-effect) et
    //  le lint de la maison est à zéro : l'état naît de l'initialiseur.
    const etat = BELL.slice(BELL.indexOf("const [open, setOpen] = useState("), BELL.indexOf("const wrapRef"));
    expect(etat).toMatch(/useState\(\(\)\s*=>/);
    expect(etat).toMatch(/tieflinkLesen\(window\.location\.href\)/);
    expect(BELL).not.toMatch(/setOpen\(true\);\s*\n\s*\}, \[\]\)/);
  });

  it("l'adresse est reposée par replaceState — jamais pushState", () => {
    //  TRAIN 3 wagon 4 (17.10.2026) : la fenêtre de 500 caractères était une
    //  largeur figée. La borne se dérive : l'effet court jusqu'à ses
    //  dépendances (`}, [`), et replaceState doit vivre DANS cet effet.
    const i = BELL.indexOf("useEffect(() => {\n    if (typeof window");
    const corps = BELL.slice(i, BELL.indexOf("}, [", i));
    expect(corps).toMatch(/replaceState\(/);
    expect(BELL).not.toMatch(/history\.pushState\(/);
  });

  it("un historique refusé ne referme pas la cloche (le nettoyage est sous try/catch)", () => {
    //  L'initialiseur d'état et l'effet appellent tous deux `tieflinkLesen` :
    //  c'est le SECOND (l'effet, celui qui nettoie) qu'on lit ici — jusqu'à la
    //  fin de SON effet (`}, [`), jamais une largeur figée (train 3, wagon 4).
    const i = BELL.lastIndexOf("tieflinkLesen(window.location.href)");
    expect(i).toBeGreaterThan(BELL.indexOf("tieflinkLesen(window.location.href)"));
    const corps = BELL.slice(i, BELL.indexOf("}, [", i));
    expect(corps).toMatch(/try\s*\{[\s\S]*replaceState[\s\S]*\}\s*\n?\s*catch/);
  });
});

describe("④ push-dispatch bâtit le lien sur l'id que la cloche connaît", () => {
  it("le lien prend quelle_id quand il existe, l'id de la ligne sinon", () => {
    expect(DISPATCH).toMatch(/const zeigeId = n\.quelle_id \|\| n\.id;/);
    expect(DISPATCH).toMatch(/bauePushPayload\(\{\s*id: zeigeId/);
  });

  it("le topic, lui, reste celui de la LIGNE (idempotence de l'envoi)", () => {
    expect(DISPATCH).toMatch(/topic:\s*pushTopic\(n\.id\)/);
  });

  it("la ligne prise porte bien quelle_id (sinon le lien retomberait toujours sur l'uuid)", () => {
    expect(DISPATCH).toMatch(/quelle_id:\s*string \| null/);
  });
});
