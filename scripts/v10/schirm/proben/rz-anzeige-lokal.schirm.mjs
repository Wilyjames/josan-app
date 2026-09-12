// ============================================================
//  RECETTE · LE RÉGLAGE D'AFFICHAGE NE DESCEND PAS CHEZ LES AUTRES
//  (Wortlaut n°207 et n°207 bis, 12.09.2026).
//
//  ORDRE DE WILFRID : « la selection de la taille ou du fond ne doit agir que
//  sur la session locale et pas influencer tout le monde qui se connecte… »,
//  « chacun doit etre libre de selectionner le fond ou l taille pour sa propre
//  session..ca ne serait que valable pour sa propre session », « mais l admin
//  de son profil peut setzen le fond standart qui simpose a tout le monde ».
//  Puis, sur le droit : « seul a l admin master ».
//
//  POURQUOI CETTE RECETTE EXISTE. C'était un VRAI défaut, pas un goût : les
//  réglages partaient dans le magasin PARTAGÉ (`app:ui`, écrit par `sSet` au
//  même titre qu'une semaine de plan), donc la taille et la police d'un profil
//  descendaient chez tous les autres à leur prochaine lecture. Aucun banc ne
//  pouvait le voir : il faut DEUX sessions, dans DEUX navigateurs, pour qu'un
//  réglage puisse fuir de l'une à l'autre.
//
//  ELLE SE JOUE EN DEUX TEMPS, sous DEUX profils différents :
//    JOSAN_V10_ANZEIGE=setzen  JOSAN_V10_DOK_ROLLE=Lohnbuchhaltung   (profil A)
//    JOSAN_V10_ANZEIGE=pruefen JOSAN_V10_DOK_ROLLE=Geschäftsführung  (profil B)
//    JOSAN_V10_ANZEIGE=zurueck JOSAN_V10_DOK_ROLLE=Lohnbuchhaltung   (profil A)
//  Le premier POUSSE la taille à un cran distinctif et le prouve chez lui ET LA
//  GARDE ; le deuxième vérifie que RIEN n'a bougé chez lui, ni à l'écran ni
//  dans son poste ; le troisième rend ce que le premier a pris.
//
//  POURQUOI TROIS ET PAS DEUX. Au premier essai, le passage « setzen » rendait
//  la taille à la fin. Une fuite éventuelle était donc effacée par la sonde
//  elle-même avant que l'autre profil ne regarde, et le « pruefen » aurait dit
//  « rien n'a bougé » quoi qu'il arrive. Un vert qui ne peut pas rougir ne
//  prouve rien.
//
//  ELLE MESURE AUSSI LE n°207 bis : la section « Standard für alle » de Mein
//  Konto n'est offerte qu'au profil `master` — donc ABSENTE chez la
//  Geschäftsführung, que le drapeau `isAdmin` couvre pourtant.
// ============================================================
import { anfangRolle, klickSelektor, warten, naviZu } from "./_rz-dok-gemeinsam.mjs";

const ROLLE = process.env.JOSAN_V10_DOK_ROLLE || "Lohnbuchhaltung";
const MODUS = (process.env.JOSAN_V10_ANZEIGE || "setzen").toLowerCase();
/** Combien de crans on pousse : deux suffisent à sortir du standard de 100 %. */
const SCHRITTE = Number(process.env.JOSAN_V10_ANZEIGE_SCHRITTE || 2);

/** Ce que l'écran dit de l'affichage, et ce que le poste en garde. */
const anzeigeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const wert = document.querySelector(".fs-wert");
  let lokal = null, roh = "";
  try {
    roh = localStorage.getItem("josan:anzeige") || "";
    lokal = roh ? JSON.parse(roh) : null;
  } catch { lokal = null; }
  const wurzel = getComputedStyle(document.documentElement);
  return {
    // Ce que la barre affiche, « 100 % », « 125 % »…
    prozentText: wert ? n(wert.innerText) : null,
    prozent: wert ? Number(n(wert.innerText).replace(/[^\d]/g, "")) || null : null,
    // Ce que la racine applique réellement. ATTENTION : l'échelle ne passe PAS
    // par `font-size` de la racine mais par les variables `--fs-*` et par
    // `data-fs-prozent` (ui-schrift.js#schriftAnwenden). Viser `font-size`
    // faisait lire « 16px → 16px » sur un réglage qui avait pourtant pris.
    fsWurzel: wurzel.fontSize,
    fsMd: (wurzel.getPropertyValue("--fs-md") || "").trim(),
    fsLg: (wurzel.getPropertyValue("--fs-lg") || "").trim(),
    datenProzent: document.documentElement.dataset ? document.documentElement.dataset.fsProzent || "" : "",
    datenSchrift: document.documentElement.dataset ? document.documentElement.dataset.schrift || "" : "",
    schriftWurzel: (wurzel.getPropertyValue("--jf") || "").trim().slice(0, 60),
    lokalerSchluessel: roh ? roh.slice(0, 200) : "",
    lokalFsProzent: lokal && lokal.fsProzent != null ? lokal.fsProzent : null,
    lokalSchrift: lokal && lokal.schrift != null ? lokal.schrift : null,
    knoepfe: {
      groesser: !!document.querySelector('.fs-grp button[title*="größer"], .fs-grp button[aria-label*="größer"]'),
      kleiner: !!document.querySelector('.fs-grp button[title*="kleiner"], .fs-grp button[aria-label*="kleiner"]'),
    },
  };
});

/** Un cran de plus (ou de moins) sur la taille, par le bouton de la barre. */
async function stufe(page, richtung) {
  const sel = richtung > 0
    ? '.fs-grp button[title*="größer"], .fs-grp button[aria-label*="größer"]'
    : '.fs-grp button[title*="kleiner"], .fs-grp button[aria-label*="kleiner"]';
  const ok = await page.evaluate((s) => {
    const b = document.querySelector(s);
    if (!b || b.disabled) return false;
    b.click();
    return true;
  }, sel);
  await warten(700);
  return ok;
}

/** La section « Standard für alle » de Mein Konto, si elle est offerte. */
const standardAbschnitt = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const txt = n(document.body.innerText);
  // On cherche le titre de la section, pas un mot isolé : « Anzeige » seul
  // apparaît ailleurs et ferait dire oui à tort.
  const da = /Standard f(ü|u)r alle/i.test(txt);
  return { da, umgebung: da ? txt.slice(Math.max(0, txt.search(/Standard f(ü|u)r alle/i) - 80), txt.search(/Standard f(ü|u)r alle/i) + 160) : "" };
});

export const probe = {
  nom: "rz-anzeige-lokal",
  braucht: "sitzung",
  origine: "Wortlaut 207 et 207 bis (12.09.2026) · le réglage d'affichage reste sur le poste, le standard n'est posé que par le master",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;
    o.mesure("modus", MODUS);

    const vorher = await anzeigeLesen(page);
    o.mesure("vorher", vorher);
    o.ok(!!vorher && vorher.prozent != null,
      `la barre montre la taille d'écriture (lu : « ${vorher && vorher.prozentText} »)`);

    if (MODUS === "setzen") {
      o.ok(vorher.knoepfe.groesser, "le bouton « Schrift größer » est dans la barre");
      let n = 0;
      for (let i = 0; i < SCHRITTE; i += 1) { if (await stufe(page, +1)) n += 1; }
      o.mesure("crans_pousses", n);
      o.ok(n === SCHRITTE, `${SCHRITTE} crans sont poussés (réussis : ${n})`);
      const nach = await anzeigeLesen(page);
      o.mesure("nachher", nach);
      o.ok(nach.prozent > vorher.prozent,
        `la taille a AUGMENTÉ chez ${ROLLE} : ${vorher.prozent} % → ${nach.prozent} %`);
      o.ok(nach.fsMd !== vorher.fsMd && String(nach.datenProzent) === String(nach.prozent),
        `la racine APPLIQUE la nouvelle taille : --fs-md ${vorher.fsMd} → ${nach.fsMd}, data-fs-prozent ${nach.datenProzent}`);
      o.ok(nach.lokalFsProzent === nach.prozent,
        `le choix est écrit dans le POSTE et nulle part ailleurs (josan:anzeige.fsProzent = ${nach.lokalFsProzent})`);
      o.mesure("gesetzt_auf", nach.prozent);

      // LA SONDE NE REND PAS ENCORE CE QU'ELLE A PRIS, ET C'EST VOULU.
      // Premier passage : elle remettait la taille AVANT que l'autre profil ne
      // regarde. Une fuite éventuelle était donc effacée par la sonde
      // elle-même, et le second passage aurait dit « rien n'a bougé » quoi
      // qu'il arrive : un vert qui ne prouve rien. L'ordre est donc en TROIS
      // temps, et le troisième est un passage à part (`zurueck`).
      o.mesure("gehalten", true);
    } else if (MODUS === "zurueck") {
      let zurueck = 0;
      for (let i = 0; i < 12 && (await anzeigeLesen(page)).prozent > 100; i += 1) {
        if (await stufe(page, -1)) zurueck += 1; else break;
      }
      const ende = await anzeigeLesen(page);
      o.mesure("zurueckgestellt", { crans: zurueck, prozent: ende.prozent });
      o.ok(ende.prozent === 100,
        `la taille est rendue à celle de la maison (lu : ${ende.prozent} %)`);
      o.ok(ende.lokalFsProzent == null || ende.lokalFsProzent === 100,
        `le poste ne garde plus de surcharge (josan:anzeige.fsProzent = ${ende.lokalFsProzent})`);
    } else {
      // Le lecteur : RIEN ne doit avoir bougé chez lui.
      o.ok(vorher.prozent === 100,
        `chez ${ROLLE}, la taille est celle de la maison — le réglage d'un AUTRE profil n'est pas descendu (lu : ${vorher.prozent} %)`);
      o.ok(vorher.lokalFsProzent == null || vorher.lokalFsProzent === 100,
        `le poste de ${ROLLE} ne porte pas le choix d'autrui (josan:anzeige.fsProzent = ${vorher.lokalFsProzent})`);
      o.mesure("lokaler_schluessel", vorher.lokalerSchluessel);
    }

    // ---------- n°207 bis : qui pose le standard ----------
    let nav = await naviZu(page, o, "TEAM", "Mein Konto").catch(() => ({ ok: false }));
    // REPLI : sous le Master la barre latérale porte seize groupes, et l'entrée
    // « Mein Konto » vit tout en bas. Le premier passage l'a manquée et la
    // mesure du n°207 bis est restée SANS MESURE là où elle comptait le plus.
    // On déroule donc le groupe et on amène l'entrée sous les yeux avant de
    // cliquer, plutôt que de conclure de son absence.
    if (!nav || !nav.ok) {
      const geklickt = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toUpperCase();
        const gruppe = [...document.querySelectorAll(".side-nav *")]
          .find((e) => n(e.innerText) === "TEAM" && e.children.length === 0);
        if (gruppe) { gruppe.scrollIntoView({ block: "center" }); gruppe.click(); }
        return true;
      }).catch(() => false);
      if (geklickt) {
        await warten(900);
        await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const eintrag = [...document.querySelectorAll(".side-nav a, .side-nav button, .side-nav [role=button]")]
            .find((e) => n(e.innerText).startsWith("Mein Konto"));
          if (eintrag) { eintrag.scrollIntoView({ block: "center" }); eintrag.click(); return true; }
          return false;
        }).catch(() => false);
        await warten(1800);
        const daJetzt = await page.evaluate(() => /Mein Konto/i.test(document.body.innerText || ""));
        nav = { ok: !!daJetzt, ueberRueckfall: true };
      }
    }
    o.mesure("navigation_mein_konto", nav);
    if (!nav || !nav.ok) {
      o.ohneMessung(`écran « Mein Konto » non atteint sous ${ROLLE} — le n°207 bis n'est pas mesuré ici`);
      return;
    }
    await warten(1800);
    const std = await standardAbschnitt(page);
    o.mesure("standard_abschnitt", std);
    if (ROLLE === "Administrator") {
      o.ok(std.da, "le Master voit « Standard für alle » dans Mein Konto");
    } else {
      o.ok(!std.da,
        `« Standard für alle » n'est PAS offert à ${ROLLE} — seul le Master le pose (n°207 bis ; lu : ${JSON.stringify(std.umgebung).slice(0, 160)})`);
    }
  },
};
