// ============================================================
//  RECETTE · LES FENÊTRES QUI CROIENT COUVRIR L'ÉCRAN (12.09.2026).
//  (lecture seule : aucune écriture, aucun téléchargement, aucun envoi)
//
//  D'OÙ ELLE VIENT. Le 12.09, la recette de la réception (Wortlaut 197 bis) a
//  trouvé l'aperçu d'une pièce jointe posé à 376 px AU-DESSUS du bord de
//  l'écran : son en-tête, son bouton de téléchargement et sa croix étaient
//  hors de portée, alors que tous les bancs de la maison étaient verts et que
//  la sonde elle-même disait « l'aperçu s'ouvre » — un clic automatique
//  atteint un bouton hors écran (défaut n°422).
//
//  LA CAUSE ÉTAIT STRUCTURELLE, ET ELLE PEUT SE REPRODUIRE AILLEURS.
//  `position: fixed` ne s'ancre à l'écran que si AUCUN ancêtre ne crée de
//  bloc contenant. Or `transform`, `filter`, `backdrop-filter`, `perspective`,
//  `contain` et `will-change` en créent un. La maison a une barre du haut
//  filtrée (`HEADER.mainbar`, backdrop-filter) : tout voile « fixed » rendu
//  SOUS elle se retrouve cadré sur les 68 px de la barre au lieu de l'écran,
//  et une fenêtre de 820 px centrée dans 68 donne exactement (68-820)/2 = -376.
//
//  CE QUE CETTE RECETTE FAIT. Elle parcourt les écrans qu'un profil atteint,
//  ouvre ce qui monte un voile en un seul geste (la cloche, la loupe, le
//  sélecteur de langue), et pour CHAQUE élément `position: fixed` monté :
//   ① elle remonte ses ancêtres et NOMME celui qui crée un bloc contenant ;
//   ② elle compare son rectangle à la fenêtre du navigateur.
//  Est ROUGE un élément fixed, sous un tel ancêtre, dont le rectangle ne
//  couvre pas l'écran alors que sa feuille de style dit qu'il le devrait
//  (`inset: 0`, ou une largeur/hauteur en 100%/100vw/100vh). Est rouge aussi
//  tout voile monté dont l'en-tête tombe hors de l'écran. Le reste part au
//  rapport comme information : un ancêtre filtré n'est pas un défaut tant
//  qu'aucun `fixed` ne vit dessous.
//
//  ELLE NE JUGE PAS LE DÉCOR. Une pastille, un menu ou une info-bulle `fixed`
//  n'a pas à couvrir l'écran : c'est l'INTENTION lue dans la feuille de style
//  qui tranche, jamais la taille seule.
//
//    JOSAN_V10_DOK_ROLLE=Geschäftsführung JOSAN_V10_SCHIRM_RAPPORT=RZ-FIXED-IM-RAHMEN.json
//    node scripts/v10/schirm/schirm.mjs --url <staging>
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-chefin --profilname fixed-rahmen
//      --filtre rz-fixed-im-rahmen
// ============================================================
import { anfangRolle, klickSelektor, warten, naviZu } from "./_rz-dok-gemeinsam.mjs";

const ROLLE = process.env.JOSAN_V10_DOK_ROLLE || "Geschäftsführung";

/** Les ancêtres qui capturent un `position: fixed`, et tout élément fixed
 *  monté, avec son rectangle face à la fenêtre. Pur DOM, aucune écriture. */
const rahmenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const vw = window.innerWidth, vh = window.innerHeight;
  const kurz = (el) => n(el.tagName + "." + String(el.className || "").split(" ").filter(Boolean).slice(0, 2).join("."));

  /** L'ancêtre qui crée un bloc contenant pour les `fixed`, ou null. */
  const rahmenAhne = (el) => {
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const s = getComputedStyle(p);
      const grund = s.transform !== "none" ? "transform"
        : s.filter !== "none" ? "filter"
          : (s.backdropFilter && s.backdropFilter !== "none") ? "backdrop-filter"
            : s.perspective !== "none" ? "perspective"
              : (s.contain && s.contain !== "none") ? "contain"
                : (s.willChange && !["auto", ""].includes(s.willChange)) ? "will-change" : "";
      if (grund) return { wer: kurz(p), grund, wert: n(s[grund === "backdrop-filter" ? "backdropFilter" : grund.replace(/-(\w)/g, (m, c) => c.toUpperCase())]).slice(0, 60) };
    }
    return null;
  };

  /** La feuille de style dit-elle que cet élément doit COUVRIR l'écran ? */
  const willDecken = (s) => {
    const null0 = (v) => v === "0px" || v === "0";
    const voll = (v) => /100%|100vw|100vh/.test(v);
    return (null0(s.top) && null0(s.left) && null0(s.right) && null0(s.bottom))
      || (voll(s.width) && voll(s.height));
  };

  const out = [];
  for (const el of document.querySelectorAll("*")) {
    const s = getComputedStyle(el);
    if (s.position !== "fixed") continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8 && r.height < 8) continue;          // rien de visible à juger
    const ahne = rahmenAhne(el);
    const deckend = r.width >= vw * 0.9 && r.height >= vh * 0.9 && r.top <= 1 && r.left <= 1;
    // L'en-tête de la fenêtre intérieure, s'il y en a une : c'est lui qui porte
    // le nom, les boutons et la croix — le juger vaut mieux que juger le voile.
    const innen = el.firstElementChild;
    const ir = innen ? innen.getBoundingClientRect() : null;
    out.push({
      wer: kurz(el),
      rect: { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) },
      innen: innen ? { wer: kurz(innen), top: Math.round(ir.top), h: Math.round(ir.height),
        obenDrin: ir.top >= 0 && ir.top < vh } : null,
      ahne, deckend, willDecken: willDecken(s),
      stil: { top: s.top, left: s.left, width: s.width, height: s.height, zIndex: s.zIndex },
    });
  }
  return { fenster: { w: vw, h: vh }, gefunden: out };
});

// ------------------------------------------------------------
//  LES EXCEPTIONS, NOMMÉES ET JUSTIFIÉES (12.09.2026, premier lauf).
//
//  Un voile cadré sur la barre n'est un défaut que si quelqu'un COMPTE sur
//  lui. `.nbell-ov` est le rattrape-clic du panneau de la cloche : il déclare
//  `inset: 0` et ne couvre que les 68 px de la barre — mais la fermeture au
//  clic extérieur ne passe PAS par lui. NotificationBell.jsx l.42-53 écoute
//  `pointerdown` au niveau du document, et son commentaire cite lui-même
//  « l'empilement du header (backdrop-filter) ». Le voile est donc un RÉSIDU,
//  pas une porte morte : le panneau se ferme.
//
//  La liste est PLAFONNÉE et chaque ligne porte sa raison : un voile neuf,
//  lui, rougit. Le jour où `.nbell-ov` disparaît ou reprend un rôle, cette
//  ligne saute, et c'est la recette qui le dira.
// ------------------------------------------------------------
const AUSNAHMEN = [
  { wer: "DIV.nbell-ov",
    grund: "rattrape-clic redondant : la fermeture au clic extérieur passe par un écouteur `pointerdown` "
      + "au niveau du document (NotificationBell.jsx l.42-53), qui nomme lui-même le backdrop-filter du header. "
      + "Le voile ne couvre que la barre, et personne ne compte sur lui." },
];
const istAusnahme = (x) => AUSNAHMEN.some((a) => a.wer === x.wer);

/** Les éléments qui trahissent la règle : un `fixed` sous un ancêtre cadrant,
 *  qui voulait couvrir l'écran et ne le couvre pas — exceptions écartées. */
const verdaechtig = (lesung) => (lesung && lesung.gefunden ? lesung.gefunden : [])
  .filter((x) => x.ahne && x.willDecken && !x.deckend && !istAusnahme(x));

/** Les exceptions RENCONTRÉES, rendues au rapport : une exception qu'on ne
 *  voit plus est une ligne à retirer. */
const ausnahmenGesehen = (lesung) => (lesung && lesung.gefunden ? lesung.gefunden : [])
  .filter((x) => x.ahne && x.willDecken && !x.deckend && istAusnahme(x));

/** Une fenêtre intérieure dont l'en-tête est hors de l'écran (le défaut n°422). */
const kopfDraussen = (lesung) => (lesung && lesung.gefunden ? lesung.gefunden : [])
  .filter((x) => x.innen && x.innen.h > 80 && !x.innen.obenDrin);

export const probe = {
  nom: "rz-fixed-im-rahmen",
  braucht: "sitzung",
  origine: "Défaut n°422 (12.09.2026), généralisé : tout voile `position: fixed` rendu sous un ancêtre qui crée un bloc contenant",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    const alleVerdaechtig = [];
    const alleKopfDraussen = [];
    const alleAusnahmen = [];
    const gesehen = [];

    /** Un relevé, après un geste nommé. */
    const messen = async (was) => {
      await warten(1200);
      let l = null;
      try { l = await rahmenLesen(page); } catch (e) { o.mesure(`lesung_fehler_${was}`, String((e && e.message) || e).slice(0, 120)); return; }
      const v = verdaechtig(l), k = kopfDraussen(l);
      for (const x of ausnahmenGesehen(l)) alleAusnahmen.push({ was, wer: x.wer, rect: x.rect });
      gesehen.push({ was, fenster: l.fenster, fixed: l.gefunden.length,
        mitAhne: l.gefunden.filter((x) => x.ahne).length, verdaechtig: v.length, kopfDraussen: k.length });
      for (const x of v) alleVerdaechtig.push({ was, ...x });
      for (const x of k) alleKopfDraussen.push({ was, ...x });
      o.mesure(`fixed_${was}`, l.gefunden.map((x) => ({ wer: x.wer, rect: x.rect, ahne: x.ahne && x.ahne.wer, grund: x.ahne && x.ahne.grund, deckend: x.deckend, willDecken: x.willDecken })).slice(0, 25));
    };

    // ① l'écran nu, tel qu'il s'ouvre
    await messen("startseite");

    // ② la cloche ouverte : c'est là que le défaut n°422 vivait
    if (await klickSelektor(page, "button.nbell")) {
      await messen("glocke_offen");
      // le premier avis qui porte une pièce jointe, ouvert par SON bouton
      const geklickt = await page.evaluate(() => {
        const p = document.querySelector(".nbell-panel");
        if (!p) return false;
        for (const it of p.querySelectorAll(".nc-item")) {
          const b = [...it.querySelectorAll("button.nc-akt")].find((x) => /📎/.test(x.innerText || ""));
          if (b && !b.disabled) { b.click(); return true; }
        }
        return false;
      });
      o.mesure("anhang_geoeffnet", geklickt);
      if (geklickt) {
        await warten(2500);
        await messen("anhang_vorschau");
        await klickSelektor(page, ".datei-vorschau .m-x");
        await warten(800);
      }
      await page.keyboard.press("Escape");
      await warten(600);
    }

    // ③ un autre écran, pour que le relevé ne juge pas la seule page d'accueil
    const nav = await naviZu(page, o, "PROTOKOLL", "Dokumentation").catch(() => ({ ok: false }));
    if (nav && nav.ok) { await warten(1500); await messen("dokumentation"); }

    o.mesure("uebersicht", gesehen);
    o.mesure("verdaechtig", alleVerdaechtig.slice(0, 12));
    o.mesure("kopf_draussen", alleKopfDraussen.slice(0, 12));
    o.mesure("ausnahmen_gesehen", alleAusnahmen.slice(0, 8));
    o.mesure("ausnahmen_liste", AUSNAHMEN);

    o.ok(gesehen.length > 0, `au moins un relevé a pu être fait (relevés : ${gesehen.length})`);
    o.ok(alleVerdaechtig.length === 0,
      `aucun voile « position: fixed » n'est cadré sur un ancêtre au lieu de l'écran `
      + `(trouvés : ${JSON.stringify(alleVerdaechtig.map((x) => `${x.was}: ${x.wer} sous ${x.ahne && x.ahne.wer} (${x.ahne && x.ahne.grund}) — ${JSON.stringify(x.rect)}`))})`);
    o.ok(alleKopfDraussen.length === 0,
      `aucune fenêtre montée n'a son en-tête hors de l'écran `
      + `(trouvées : ${JSON.stringify(alleKopfDraussen.map((x) => `${x.was}: ${x.innen.wer} top ${x.innen.top}`))})`);
  },
};
