// ============================================================
//  RECETTE · VIDER LE CACHE N'EMPORTE PAS LA LANGUE DE QUELQU'UN
//  (Speicher-Übersicht, bouton « App-Cache leeren & neu laden »).
//
//  CE QUI A ÉTÉ VU, 13.09.2026, en relisant le bouton : son balayage visait
//  `/^(app:|state:|plan:|file:|josan)/i`, et ce dernier morceau attrapait
//  `josan:anzeige` — le thème, la taille, la police et la LANGUE choisis sur
//  ce poste depuis le 12.09. Rien d'autre ne les garde. La boîte, elle, ne
//  promet que de vider un cache et jure que les données de la base restent.
//  Vider le cache remettait donc silencieusement la personne à l'allemand.
//
//  UN BANC LE PROUVE DÉJÀ (ein-cache-loescht-kopien-keine-entscheidungen) :
//  il lit la RÈGLE. Il ne peut pas prouver que le bouton l'appelle, que la
//  boîte s'ouvre, ni que le réglage survit au rechargement qui suit. Cette
//  recette joue le geste entier, à l'écran, comme une personne le ferait.
//
//  ELLE EST EN QUATRE TEMPS :
//    ① on pose une langue distinctive par le sélecteur de la barre — c'est
//      l'APP qui écrit `josan:anzeige`, pas la sonde ;
//    ② on sème une clé de cache témoin (`app:sonde-cache-probe`) : sans elle,
//      un « rien n'a bougé » ne prouverait pas que le balayage a eu lieu ;
//    ③ on clique le bouton, on confirme la boîte, on laisse l'app recharger ;
//    ④ la clé témoin doit être PARTIE, le réglage d'affichage doit être LÀ,
//      et la langue de la page doit être celle qu'on avait choisie.
//
//  CE QU'ELLE NE TOUCHE PAS : rien de l'entreprise. Tout se passe dans le
//  `localStorage` du profil Chrome de la V10. La langue posée est rendue à
//  la fin ; le témoin, c'est le bouton lui-même qui l'efface.
// ============================================================
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

const SCHLUESSEL = "josan:anzeige";
/** Une clé de cache, dans les règles, que le balayage DOIT emporter. */
const ZEUGE = "app:sonde-cache-probe";
/** La langue distinctive : elle doit survivre au vidage. */
const SPRACHE = process.env.JOSAN_V10_CACHE_SPRACHE || "fr";

const postenLesen = (page) => page.evaluate((k, z) => {
  const lis = (s) => { try { return localStorage.getItem(s); } catch { return null; } };
  let anzeige = null;
  try { anzeige = JSON.parse(lis(k) || "null"); } catch { anzeige = null; }
  return {
    anzeigeRoh: lis(k) || "",
    lang: anzeige && anzeige.lang != null ? anzeige.lang : null,
    zeuge: lis(z),
    htmlLang: document.documentElement.lang || "",
    sprachWahl: (document.querySelector("select.mbt-lang") || {}).value || null,
  };
}, SCHLUESSEL, ZEUGE);

/** Pose la langue par le sélecteur de la barre — le geste d'une personne. */
async function spracheWaehlen(page, o, lang) {
  const ok = await page.evaluate((l) => {
    const s = document.querySelector("select.mbt-lang");
    if (!s) return false;
    const setzer = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value");
    setzer.set.call(s, l);
    s.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, lang);
  await o.attendre(900);
  return ok;
}

export const probe = {
  nom: "cache-leeren-behaelt-die-einstellungen",
  braucht: "sitzung",
  origine: "13.09.2026 — « App-Cache leeren » balayait `josan:anzeige` : un cache efface des copies, pas des décisions",
  joue: async (page, o) => {
    await page.setViewport({ width: 1400, height: 1000 });
    if (!(await anfang(page, o))) return;

    // Le bouton vit sur l'écran SPEICHER (VERWALTUNG › Speicher, App.jsx
    // l.2052 et SpeicherView l.9499), PAS sur System-Health : au premier
    // lauf, la sonde a cherché un bouton là où il n'est pas et rendu deux
    // rouges d'INSTRUMENT sur une app parfaitement saine. Mesuré, corrigé,
    // écrit ici pour que personne ne le recherche.
    const nav = await naviZu(page, o, "VERWALTUNG", "Speicher");
    o.ok(nav.ok, `écran Speicher ouvert${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) return;

    // ① la langue, posée comme une personne la poserait.
    const gesetzt = await spracheWaehlen(page, o, SPRACHE);
    o.mesure("sprache_gesetzt", gesetzt);
    // ② le témoin de cache, qui doit disparaître.
    await page.evaluate((z) => { try { localStorage.setItem(z, "1"); } catch { /* refusé */ } }, ZEUGE);
    const vorher = await postenLesen(page);
    o.mesure("vorher", vorher);
    o.ok(vorher.lang === SPRACHE, `la langue « ${SPRACHE} » est sur le poste avant le vidage`);
    o.ok(vorher.zeuge === "1", "le témoin de cache est en place avant le vidage");

    // ③ le geste : le bouton, puis la boîte. Un clic qui ouvre une question
    //    n'a encore rien fait — c'est la confirmation qui agit.
    const geklickt = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button.btn-ghost")]
        .find((x) => /App-Cache|Cache leeren|vider le cache/i.test(x.innerText || ""));
      if (!b) return false;
      b.scrollIntoView({ block: "center" });
      b.click();
      return true;
    });
    await o.attendre(600);
    o.ok(geklickt, "le bouton « App-Cache leeren » a été trouvé et cliqué");
    const bestaetigt = await page.evaluate(() => {
      // La boîte, jamais un bouton de la page : on vise le conteneur du dialogue.
      const box = document.querySelector(".modal-bg .modal.frage-box");
      const ok = box && box.querySelector("button.btn-prim");
      if (!ok || ok.disabled) return false;
      ok.click();
      return true;
    });
    o.ok(bestaetigt, "la boîte de confirmation s'est ouverte et a été confirmée");
    if (!bestaetigt) return;
    // L'app se recharge d'elle-même (location.reload).
    await o.attendre(1500);
    try { await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 25000 }); }
    catch { /* le rechargement a pu se faire avant qu'on écoute */ }
    await o.attendre(2500);

    // ④ ce qui reste, ce qui part.
    const nachher = await postenLesen(page);
    o.mesure("nachher", nachher);
    o.ok(nachher.zeuge == null, "le cache a bien été balayé — le témoin « app: » est parti");
    o.ok(!!nachher.anzeigeRoh, `le réglage d'affichage a survécu au vidage : ${nachher.anzeigeRoh.slice(0, 80)}`);
    o.ok(nachher.lang === SPRACHE,
      `et la langue est restée « ${SPRACHE} » — l'app lit « ${nachher.lang} », la page dit « ${nachher.htmlLang} »`);

    // On rend le poste comme on l'a trouvé.
    await spracheWaehlen(page, o, "de");
    o.mesure("aufgeraeumt", await postenLesen(page));
  },
};
