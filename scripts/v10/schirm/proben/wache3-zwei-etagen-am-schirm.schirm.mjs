// ============================================================
//  GARDE ③ : LE MONDE DE DÉMONSTRATION, JOUÉ EN ENTIER, ET RELU DANS L ÉCRAN.
//  À jouer après chaque déploiement, sur le staging, jamais ailleurs.
//
//  POURQUOI CETTE GARDE NE PEUT PAS ÊTRE UN BANC. Les deux premières gardes
//  lisent du texte : la liste des clefs vidées, les classes des tables. Elles
//  prouvent que la doctrine et sa copie disent la même chose. Elles ne peuvent
//  rien dire de ce qui se passe QUAND on appuie : la démonstration globale
//  photographie le monde réel, lève un drapeau au serveur, et chaque navigateur
//  bascule tout seul. Ce trajet là traverse le réseau, le temps réel, le
//  redémarrage de la page et les écrans. Aucun de ces morceaux n existe sous
//  vitest, et les pires défauts de la maison vivent précisément entre le calcul
//  et l écran.
//
//  CE QU ELLE MESURE, ET DANS QUEL ORDRE. Elle prend l empreinte d un écran
//  qui porte de la donnée réelle, allume la démonstration, reprend la même
//  empreinte, éteint, et la reprend une troisième fois. Trois faits sont
//  attendus, et chacun ferme un défaut qui s est déjà produit :
//   ① la démonstration s allume et le DIT avec un chiffre : le nombre de
//      magasins copiés. Un zéro, ou pas de chiffre du tout, signifie une
//      photographie vide, donc une démonstration qui s ouvre sur des écrans
//      blancs. C est le défaut mesuré le 06.08 : quinze magasins n étaient pas
//      copiés, et la démonstration montrait une entreprise sans projets, sans
//      logements et sans trajets.
//   ② en démonstration, l écran porte la MÊME chose qu avant. Ni vide, ni
//      autre chose. Un écran vide veut dire que la copie n a pas tout pris ;
//      un écran différent veut dire que l isolement ne tient plus, et le jour
//      où la lecture basculera sur les tables, c est exactement là que
//      l isolement lâchera : le monde de démonstration se sépare du réel par un
//      PRÉFIXE DE CLEF, et un préfixe ne s applique pas à une table.
//   ③ après extinction, l écran retrouve l empreinte du départ, au caractère
//      près. C est la promesse du 41 et du 68 : chacun retrouve le réel INTACT.
//
//  LA PRÉCAUTION, ET ELLE EST LA PREMIÈRE LIGNE DU CODE. Cette recette APPUIE.
//  Elle ne se contente pas de lire. Jouée contre la production, elle basculerait
//  toute l entreprise en démonstration, et tous ceux qui travaillent à cet
//  instant verraient leur saisie cesser de compter. Elle refuse donc net dès que
//  l adresse visée est celle de la production, et elle le dit SANS MESURE plutôt
//  que de rendre un vert de complaisance. L adresse est le seul signe qu une
//  sonde ait pour distinguer les deux mondes : ce refus ne se contourne pas et
//  ne se commente pas, il se garde.
//
//  ET SI ELLE SÈME, ELLE EFFACE. Elle ne crée aucune donnée d entreprise. Le
//  seul objet qu elle laisse derrière elle est l espace de démonstration, qui
//  est une COPIE et que le prochain branchement refait de zéro. Le drapeau, lui,
//  est rabaissé dans un bloc « finally », même si la recette tombe en route, et
//  si elle n y parvient pas elle passe au ROUGE en le disant : laisser le
//  staging en démonstration empoisonnerait toutes les sondes suivantes, qui
//  mesureraient une copie en croyant mesurer le monde.
//
//  ELLE NE TOUCHE PAS À UNE DÉMONSTRATION QUI N EST PAS LA SIENNE. Si le
//  drapeau est déjà levé en arrivant, quelqu un s en sert : elle n éteint rien
//  et rend SANS MESURE.
// ============================================================
import { warten, klickGeduldig, modalTexte, texte } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, assurerAdministrator, naviZu } from "./_a9-navi.mjs";

const PRODUKTION = /(^|\/\/|\.)josan-cockpit\.de(\/|$|:)/i;

/** L empreinte d un écran qui porte de la donnée réelle. On compte les lignes
 *  du tableau et on garde le début du texte : deux mesures de nature
 *  différente, pour qu un écran qui change sans changer de hauteur se voie. */
const EMPREINTE = `(() => {
  const c = document.querySelector(".content") || document.querySelector(".main") || document.body;
  const t = (c.innerText || "").replace(/\\s+/g, " ").trim();
  return { zeilen: c.querySelectorAll("tbody tr").length, laenge: t.length, anfang: t.slice(0, 400) };
})()`;

async function empreinte(page, o) {
  const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  if (!nav.ok) return { grund: nav.grund || `écran refusé (actif : ${nav.aktiv})` };
  await warten(2500);
  return page.evaluate(EMPREINTE);
}

/** Éteindre, depuis n importe où, et dire si on y est arrivé. */
async function demoAus(page, o) {
  const nav = await naviZu(page, o, "SYSTEM", "System-Health");
  if (!nav.ok) return false;
  await warten(2000);
  if (!/Demo AUSSCHALTEN/i.test(await texte(page))) return true;   // déjà éteinte
  const cliq = await klickGeduldig(page, "Demo AUSSCHALTEN", { sekunden: 8, genau: false });
  if (!cliq) return false;
  await warten(3000);
  return !/Demo AUSSCHALTEN/i.test(await texte(page));
}

export const probe = {
  nom: "wache3-zwei-etagen-am-schirm",
  braucht: "sitzung",
  origine: "Garde ③ des deux étages (12.09.2026) : la démonstration globale jouée en entier sur le staging, "
    + "et les chiffres relus DANS l écran. Wortlaut 41, 42 et 68.",
  joue: async (page, o) => {
    // ---- LE REFUS, AVANT TOUT LE RESTE -------------------------------------
    if (PRODUKTION.test(String(o.base || ""))) {
      o.mesure("wache3_ziel", o.base);
      o.ohneMessung("cette recette APPUIE : elle allume la démonstration globale, ce qui bascule toute l entreprise "
        + "dans une copie où plus rien ne compte. Elle ne se joue jamais contre la production. Rejoue la contre le "
        + "staging (--url), et ne retire pas ce refus : l adresse est le seul signe qu une sonde ait pour distinguer "
        + "les deux mondes.");
      return;
    }
    o.mesure("wache3_ziel", o.base);

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session est ouverte${maison.ok ? "" : ` : ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le rôle master est actif : les deux interrupteurs lui sont réservés");

    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.ok(nav.ok, `l écran de diagnostic se rend${nav.ok ? "" : ` : ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await warten(2500);

    // L état de la démonstration ne se lit que dans le LIBELLÉ du bouton : il
    // n existe pas de pastille pour lui, le libellé est calculé depuis le
    // drapeau. On s en sert donc pour CONDUIRE le geste, jamais pour conclure ;
    // ce qui conclut, ce sont les trois empreintes prises plus bas.
    const avant = await texte(page);
    if (/Demo AUSSCHALTEN/i.test(avant)) {
      o.ohneMessung("la démonstration globale est DÉJÀ allumée sur cette base : quelqu un s en sert. Cette recette "
        + "n éteint pas une démonstration qui n est pas la sienne, et elle ne mesure rien dans une copie qu elle n a "
        + "pas prise elle même.");
      return;
    }
    o.ok(/Demo einschalten/i.test(avant), "la carte « Globale Demo » offre son interrupteur au master");

    const lu = { allume: null, kopiert: null };
    let angemacht = false;
    try {
      // ---- ① l empreinte du monde réel ------------------------------------
      lu.reel_avant = await empreinte(page, o);
      o.ok(!lu.reel_avant.grund && lu.reel_avant.zeilen > 0,
        `l écran des Stammdaten porte de la donnée réelle avant le geste (${JSON.stringify(lu.reel_avant).slice(0, 160)})`);
      if (lu.reel_avant.grund || !lu.reel_avant.zeilen) return;

      // ---- ② allumer, et lire le chiffre que l écran en dit ---------------
      await naviZu(page, o, "SYSTEM", "System-Health");
      await warten(2000);
      o.ok(await klickGeduldig(page, "Demo einschalten", { sekunden: 8 }), "l interrupteur « Demo einschalten » répond");
      await warten(1200);
      const frage = await modalTexte(page);
      lu.frage = frage.slice(0, 200);
      o.ok(/EINSCHALTEN|Einschalten/i.test(frage),
        "la question s ouvre avant le geste : brancher toute la maison en démonstration ne se fait pas d un pouce distrait");
      await klickGeduldig(page, "Einschalten", { sekunden: 8, genau: true });
      angemacht = true;
      await warten(4000);
      const nachKlick = await texte(page);
      const m = /Momentaufnahme erstellt\s*\((\d+)\)/i.exec(nachKlick);
      lu.kopiert = m ? Number(m[1]) : null;
      lu.allume = /Demo AUSSCHALTEN/i.test(nachKlick);
      o.mesure("wache3_einschalten", { kopiert: lu.kopiert, allume: lu.allume, auszug: nachKlick.slice(0, 220) });
      o.gemessen({
        objekte: lu.kopiert == null ? 0 : 1, mindestens: 1, urteil: (lu.kopiert || 0) > 0,
        was: "le nombre de magasins copiés, annoncé par l écran",
        phrase: `la photographie du monde réel a copié quelque chose, et l écran le dit (${lu.kopiert})`,
      });
      o.ok(lu.allume, "l écran passe à « Demo AUSSCHALTEN » : le drapeau est levé");

      // ---- ③ la même page, dans la copie ----------------------------------
      // On recharge : le drapeau se lit au démarrage, et c est ce trajet là
      // qu un déploiement peut casser sans que rien d autre ne bouge.
      await page.reload({ waitUntil: "networkidle2" });
      await warten(3000);
      lu.demo = await empreinte(page, o);
      o.mesure("wache3_demo", lu.demo);
      o.ok(!lu.demo.grund && lu.demo.zeilen > 0,
        `en démonstration, l écran porte encore de la donnée (${JSON.stringify(lu.demo).slice(0, 160)}) : `
        + "une copie incomplète ouvre la démonstration sur des écrans blancs, et c est le défaut du 06.08");
      o.ok(lu.demo.zeilen === lu.reel_avant.zeilen && lu.demo.anfang === lu.reel_avant.anfang,
        "la copie montre EXACTEMENT ce que montrait le monde réel : moins, et la photographie a laissé des magasins "
        + "dehors ; autre chose, et l isolement par préfixe de clef ne tient plus "
        + `(réel ${lu.reel_avant.zeilen} lignes, démo ${lu.demo.zeilen})`);

      // ---- ④ éteindre, et retrouver le réel intact ------------------------
      const aus = await demoAus(page, o);
      o.ok(aus, "l interrupteur rend la maison au monde réel");
      angemacht = !aus;
      await page.reload({ waitUntil: "networkidle2" });
      await warten(3000);
      lu.reel_apres = await empreinte(page, o);
      o.mesure("wache3_reel_apres", lu.reel_apres);
      o.ok(!lu.reel_apres.grund
        && lu.reel_apres.zeilen === lu.reel_avant.zeilen
        && lu.reel_apres.anfang === lu.reel_avant.anfang,
        "le monde réel est retrouvé INTACT après extinction, au caractère près : c est la promesse du 41 et du 68, "
        + `et c est la seule qui rende la démonstration utilisable (avant ${lu.reel_avant.zeilen} lignes, après ${lu.reel_apres.zeilen})`);
    } finally {
      // ---- ELLE EFFACE CE QU ELLE A SEMÉ ----------------------------------
      if (angemacht) {
        const rattrape = await demoAus(page, o).catch(() => false);
        o.ok(rattrape, "la démonstration allumée par cette recette a bien été éteinte avant qu elle ne rende la main. "
          + "Si ce contrôle est rouge, le staging est RESTÉ en démonstration : toutes les sondes suivantes "
          + "mesureront une copie en croyant mesurer le monde, et il faut l éteindre à la main depuis "
          + "SYSTEM puis System-Health avant de conclure quoi que ce soit de ce lauf.");
      }
      o.mesure("wache3_lu", lu);
    }
  },
};
