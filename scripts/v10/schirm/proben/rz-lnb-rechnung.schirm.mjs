// ============================================================
//  VT2609 · RECETTE « lnb-rechnung » (11.09.2026) — rattacher une Rechnung
//  de l'acte 3 (numéro, montant, Baustelle) au jour g.tag, sous le profil
//  lnb (écran « Leistungsnachweise » → onglet « Rechnungen », mode « Manuell
//  (eine Baustelle) », cahier §12/§13, Wortlaut §133).
//
//  params attendus (posés par le classement de spielen.mjs pour la famille
//  « lnb-rechnung ») : { nummer, betrag, baustelle, nachtrag }.
//    nummer    "RE-VT2609-9005"  — repris TEL QUEL de l'Ausgangstabelle (§90) ;
//              une Rechnung ne se saisit jamais à la main ici.
//    betrag    21000             — le montant attendu (comparé à l'écran).
//    baustelle "B05"             — la clé du monde (BAUSTELLE["B05"] rend
//              "VT2609-B05 Darmstadt", le nom que porte l'écran).
//    nachtrag  true|false        — vrai pour le Nachtrag de B03
//              (RE-VT2609-9003-N1) : même geste, la Baustelle porte alors
//              DEUX Rechnungen (l'original de l'acte 1 + celle-ci) — la
//              recette vérifie qu'elle s'AJOUTE et n'écrase pas l'autre.
//
//  Doctrine (REZEPTE.md §2.3) : PASS seulement quand l'écran RELIT la
//  Rechnung rattachée à SA Baustelle avec SON montant (section « ZUGEORDNET »).
//  BLOCKED quand l'écran ne permet pas le geste (Ausgangstabelle absente,
//  Rechnung absente du registre, Baustelle absente de la semaine) — jamais
//  deviné, toujours lu.
//
//  Nettoyage : Wilfrid a demandé un geste D'ESSAI, annulé ensuite (storno/
//  löschen) si l'écran le permet. Une Rechnung tout juste rattachée PAR CETTE
//  RECETTE est donc « aufheben »-ée en fin de geste ; une Rechnung DÉJÀ là au
//  début (semée par le monde) n'est jamais touchée — seul ce qu'on a soi-même
//  posé se reprend.
// ============================================================
import { gestenLesen, gesteErgebnis, klick, texte, baustelleName, warten, hatBetrag } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { waehlen, wahlOptionenLesen } from "./_hauswahl.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();

/** Le début propre à cette recette : PAS d'`assurerAdministrator` — le profil
 *  Chrome `profil-vt2609-lnb` est DÉJÀ connecté comme lnb, jamais comme
 *  Administrator (contraire à `_vt2609-gemeinsam.mjs#anfang`, écrit pour les
 *  sondes-oracle qui lisent, elles, sous le master). */
async function anfangLnb(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session lnb connectée${maison.ok ? "" : " — " + maison.grund}`);
  return maison.ok;
}

// ============================================================
//  08.10.2026, AUDIT DU LOT 5 (LAUF 3) : AUCUNE LISTE DE CET ÉCRAN N'EST
//  PLUS UN <select>.
//  Clause 459 : le WeekPicker (App.jsx, `aria-label="Woche wählen"` posé sur
//  le BOUTON) et les deux listes du mode Manuel (RechnungAbgleich.jsx :
//  « Rechnung aus dem Ausgang », « Baustelle wählen ») sont des JosanWahl.
//  `select[aria-label=…]` ne trouvait rien : chaque geste rendait BLOCKED
//  « sélecteur Woche wählen absent ». Les lignes d'une JosanWahl n'existent
//  que feuille ouverte (`.jw-blatt .jw-zeile`, dans le corps du document) :
//  on ouvre, on lit, on choisit ou on referme. Un <select> natif reste servi.
//
//  ET LE NUMÉRO SE LIT JUSQU'À SON SÉPARATEUR. « Nr. RE-VT2609-9003 » est le
//  début de « Nr. RE-VT2609-9003-N1 » : une recherche par `includes`
//  choisissait la première des deux. L'option s'écrit « Nr. <nr> · <montant>
//  · … » : on exige « Nr. <nr> · », ou le texte entier.
// ============================================================
async function jwKnoepfeSichtbar(page) {
  return page.evaluate(() => [...document.querySelectorAll(".jw-knopf")]
    .filter((k) => k.getBoundingClientRect().width > 0 && k.getAttribute("aria-label") !== "Woche wählen").length);
}
/** Ouvre la i-ème JosanWahl visible (hors semaine), cherche la ligne voulue,
 *  la choisit ou referme. Rend le texte choisi, ou null. */
//
// AUDIT DU 09.10.2026 (lot 9, reporté du lot 3), CONTRE RechnungAbgleich.jsx
// l.181-213. Les deux listes du mode Manuel sont bien des JosanWahl ; leurs
// options s'écrivent « Nr. <nr> · <montant> · <Kunde>… » (l.186) et
// « 🏗 <title> · Nr. <rechnr>? · <n> Tage » (l.211) : les deux motifs de
// `choisirOptionContenant` (« ^Nr. <nr>( ·|$) », « ^🏗 <Baustelle>( ·|$) »)
// collent à ces écritures. Trois défauts restaient dans le geste :
//  ① la feuille cherchée par `.jw-blatt` TOUT COURT : une feuille restée
//    ouverte d'une autre liste prêtait ses lignes ;
//  ② une feuille sans la ligne voulue se refermait par Échap, qui ne
//    l'atteint pas (le bouton n'a pas le focus) : elle restait ouverte ;
//  ③ le choix n'était pas relu sur le bouton.
// Le geste passe maintenant par `_hauswahl.mjs` : la feuille de CE bouton
// (ancre ou `aria-controls`), refermée par un second clic, et le choix relu.
async function jwChoisir(page, i, pruefen) {
  const cible = { sel: '.jw-knopf:not([aria-label="Woche wählen"])', index: i, sichtbar: true };
  const alle = await wahlOptionenLesen(page, cible);
  if (!alle.ok) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const idx = alle.optionen.findIndex((x) => !x.gesperrt && pruefen.test(n(x.text)));
  if (idx < 0) return null;
  const r = await waehlen(page, null, cible, idx, { marke: "rechnung_manuell" });
  return r.ok ? r.text : null;
}
const reEchap = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Choisit, dans la liste visible qui porte une option répondant à `pruefen`
 *  (une RegExp), cette option, et rend son texte (ou null si aucune liste ne
 *  la porte). JosanWahl d'abord, <select> natif ensuite. */
export async function choisirOptionContenant(page, teil, pruefen = null) {
  const re = pruefen || new RegExp(reEchap(teil));
  const zahl = await jwKnoepfeSichtbar(page);
  for (let i = 0; i < zahl; i++) {
    const t = await jwChoisir(page, i, re);
    if (t) { await warten(300); return t; }
  }
  return page.evaluate(({ quelle, flags }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const re = new RegExp(quelle, flags);
    const sels = [...document.querySelectorAll("select")].filter((s) => s.getBoundingClientRect().width > 0);
    for (const sel of sels) {
      const opt = [...sel.options].find((o) => re.test(n(o.text)));
      if (opt) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, opt.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return n(opt.text);
      }
    }
    return null;
  }, { quelle: re.source, flags: re.flags });
}

/** La semaine affichée : le <select> natif d'autrefois, ou le bouton de la
 *  JosanWahl (sa valeur se lit dans `.jw-wert`). L'index et le total ne se
 *  lisent sur la JosanWahl qu'en ouvrant la feuille : `semaineDuJour` y
 *  choisit directement la bonne ligne. */
async function lireSelectAria(page, aria) {
  return page.evaluate((aria) => {
    const sel = document.querySelector(`select[aria-label="${aria}"]`);
    if (sel) {
      const opt = sel.options[sel.selectedIndex];
      return { texte: opt ? opt.text : "", index: sel.selectedIndex, total: sel.options.length, nativ: true };
    }
    const k = document.querySelector(`.jw-knopf[aria-label="${aria}"]`);
    if (!k) return null;
    return { texte: String((k.querySelector(".jw-wert") || k).textContent || "").replace(/\s+/g, " ").trim(), nativ: false };
  }, aria);
}

/** Sur la JosanWahl « Woche wählen » : ouvre la feuille et choisit la ligne
 *  « KW NN · DD.MM-DD.MM.YY » qui couvre `tagISO`. */
async function semaineJwWaehlen(page, tagISO) {
  const auf = await page.evaluate(() => {
    const k = document.querySelector('.jw-knopf[aria-label="Woche wählen"]');
    if (!k) return false;
    if (k.getAttribute("aria-expanded") !== "true") k.click();
    return true;
  });
  if (!auf) return { ok: false, grund: "sélecteur « Woche wählen » absent de l'écran" };
  await warten(350);
  const r = await page.evaluate((tagISO) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cible = new Date(tagISO + "T12:00:00");
    const zeilen = [...document.querySelectorAll(".jw-blatt .jw-zeile")];
    for (const z of zeilen) {
      const t = n((z.querySelector(".jw-zeile-t") || z).textContent);
      const m = t.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
      if (!m) continue;
      const [, jd, jm, ed, em, ey] = m;
      const anneeFin = 2000 + Number(ey);
      const fin = new Date(anneeFin, Number(em) - 1, Number(ed), 12);
      const debut = new Date(Number(jm) > Number(em) ? anneeFin - 1 : anneeFin, Number(jm) - 1, Number(jd), 12);
      if (cible >= debut && cible <= fin) { z.click(); return { ok: true, texte: t }; }
    }
    return { ok: false, grund: `aucune semaine de la liste ne couvre ${tagISO} (${zeilen.length} lignes)` };
  }, tagISO);
  // Audit du lot 9 : Échap n'atteint pas la feuille ; un second clic sur le
  // bouton la referme.
  if (!r.ok) {
    await page.evaluate(() => {
      const k = document.querySelector('.jw-knopf[aria-label="Woche wählen"]');
      if (k && k.getAttribute("aria-expanded") === "true") k.click();
    }).catch(() => null);
  }
  return r;
}

async function cliquerAria(page, aria) {
  return page.evaluate((aria) => {
    const b = document.querySelector(`button[aria-label="${aria}"]`);
    if (!b || b.disabled) return false;
    b.click();
    return true;
  }, aria);
}

/** Amène le WeekPicker (`aria-label="Woche wählen"`) sur la semaine qui
 *  couvre `tagISO`. Le libellé de l'option est celui de `weekLabel()`
 *  (lib/dates.js) : « KW NN · DD.MM-DD.MM.YY » — LU, jamais deviné. */
async function semaineDuJour(page, tagISO) {
  const cible = new Date(tagISO + "T12:00:00");
  for (let essai = 0; essai < 8; essai++) {
    const info = await lireSelectAria(page, "Woche wählen");
    if (!info) return { ok: false, grund: "sélecteur « Woche wählen » absent de l'écran" };
    if (!info.nativ) {
      const w = await semaineJwWaehlen(page, tagISO);
      if (!w.ok) return w;
      await warten(900);
      const relu = await lireSelectAria(page, "Woche wählen");
      return relu && relu.texte === w.texte ? { ok: true, texte: w.texte, essai } : { ok: false, grund: `la liste montre « ${relu && relu.texte} » après le choix de « ${w.texte} »` };
    }
    const m = info.texte.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
    if (!m) return { ok: false, grund: `libellé de semaine illisible : « ${info.texte} »` };
    const [, jd, jm, ed, em, ey] = m;
    const anneeFin = 2000 + Number(ey);
    const fin = new Date(anneeFin, Number(em) - 1, Number(ed), 12);
    const debut = new Date(Number(jm) > Number(em) ? anneeFin - 1 : anneeFin, Number(jm) - 1, Number(jd), 12);
    if (cible >= debut && cible <= fin) return { ok: true, texte: info.texte, essai };
    if (cible > fin) {
      if (info.index >= info.total - 1) return { ok: false, grund: `dernière semaine (${info.texte}) encore avant ${tagISO}` };
      await cliquerAria(page, "Nächste Woche");
    } else {
      if (info.index <= 0) return { ok: false, grund: `première semaine (${info.texte}) encore après ${tagISO}` };
      await cliquerAria(page, "Vorherige Woche");
    }
    await warten(900);
  }
  return { ok: false, grund: "8 essais sans converger sur la bonne semaine" };
}

/** La section « ZUGEORDNET » (RechnungAbgleich.jsx) : lignes {baustelle, nr}. */
export async function lignesZugeordnet(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /^ZUGEORDNET/.test(n((s.querySelector(".sec-t") || {}).innerText || "")));
    if (!sec) return null;
    return [...sec.querySelectorAll(".drow")].map((d) => n(d.innerText || ""));
  });
}

/** 11.09.2026 — la recette rendait FAIL « ne se relit pas dans ZUGEORDNET » sans jamais dire
 *  POURQUOI (aucune écriture en base : `state:rechnungzuordnung` absent après sept essais).
 *  On relève désormais les erreurs de page, les erreurs de console et les toasts pendant le
 *  geste, l'état du bouton AVANT le clic, et on attend le fait jusqu'à 10 s. */
export async function unGesteRechnung(page, o, g) {
  const diag = { fehler: [], toasts: [] };
  const onErr = (e) => diag.fehler.push("page: " + String((e && e.message) || e).slice(0, 200));
  const onCons = (m) => { try { if (m.type() === "error") diag.fehler.push("console: " + String(m.text()).slice(0, 200)); } catch {} };
  // Les écritures vers le serveur pendant le geste : méthode, statut, clé — un
  // 401/403 (RLS) ou une écriture jamais partie se lisent ici, pas dans un toast.
  diag.http = [];
  const onResp = (r) => {
    try {
      const url = r.url(); const m = r.request().method();
      if (!/rest\/v1\/app_state|\/rpc\//.test(url) || m === "GET" || m === "OPTIONS") return;
      const body = r.request().postData() || "";
      const key = (body.match(/"key":"([^"]+)"/) || [, (url.match(/key=eq\.([^&]+)/) || [])[1] || ""])[1];
      diag.http.push(`${m} ${r.status()} ${decodeURIComponent(key || "").slice(0, 40)}`);
    } catch {}
  };
  page.on("pageerror", onErr); page.on("console", onCons); page.on("response", onResp);
  try { return await unGesteRechnungKern(page, o, g, diag); }
  finally { page.off("pageerror", onErr); page.off("console", onCons); page.off("response", onResp); }
}

/** Les toasts visibles maintenant (`.toasts .toast`, App.jsx), ajoutés à `diag.toasts` sans doublon. */
async function toastsRelever(page, diag) {
  const t = await page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((x) => String(x.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
  for (const x of t) if (!diag.toasts.includes(x)) diag.toasts.push(x);
}

async function unGesteRechnungKern(page, o, g, diag) {
  const p = g.params || {};
  const baustelleTxt = baustelleName(p.baustelle); // ex. "VT2609-B05 Darmstadt"
  const nachtragTxt = p.nachtrag ? " (Nachtrag)" : "";

  // 1) Atteindre l'écran « Leistungsnachweise » (landing de lnb — n'échoue
  //    que si la session a repris ailleurs) puis l'onglet « Rechnungen ».
  const dejaLa = await page.evaluate(() => /BAUSTELLEN\s*·\s*|Ohne LN|Rechnungen|BAUSTELLEN OHNE/.test(document.body.innerText || ""));
  let atteint = dejaLa;
  if (!atteint) {
    const nav = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    atteint = nav.ok;
    if (!atteint) return gesteErgebnis(o, g, "BLOCKED", null, `écran Leistungsnachweise inatteignable — ${nav.grund}`);
  }
  await warten(500);
  await klick(page, "Rechnungen");
  await warten(900);

  // 2) Le préalable de TOUT le module : l'Ausgangstabelle (Rechnungsausgang)
  //    doit être chargée. Sans elle, ni le Vorschlag ni le mode « Manuell »
  //    n'offrent la moindre Rechnung — ce n'est pas un geste raté, c'est la
  //    porte qui manque (Wortlaut §90 : la Nr. est TOUJOURS reprise du
  //    registre, jamais saisie à la main).
  let page1 = await texte(page);
  // 08.10.2026, audit du lot 5 : la phrase de l'écran est « Kein
  // Rechnungsausgang geladen — Tab „Daten“ → Register hochladen. »
  // (RechnungAbgleich.jsx) ; « Noch kein … » ne se lisait plus, et le manque
  // passait pour « Nr. absente du menu ». On reconnaît les deux.
  if (/(Noch kein|Kein) Rechnungsausgang geladen/.test(page1)) {
    await page.screenshot({ path: `v10-rz-lnb-rechnung-${p.baustelle}-ausgang-absent.jpeg` });
    const debut = page1.search(/(Noch kein|Kein) Rechnungsausgang/);
    return gesteErgebnis(o, g, "BLOCKED", debut >= 0 ? page1.slice(debut, debut + 200) : norm(page1).slice(0, 200),
      "Ausgangstabelle (Rechnungsausgang) non chargée — l'onglet « Rechnungen » n'offre alors aucune Rechnung à rattacher, ni en Vorschlag ni en mode Manuel (RechnungAbgleich.jsx exige rechnreg.stand). Le profil lnb n'a par ailleurs pas accès à l'écran « Kosten & Erlöse » (Finanzen) qui l'importe.");
  }

  // 3) La bonne semaine — celle qui couvre g.tag (la Rechnung se rattache
  //    « au jour g.tag », et le mode Manuel liste les Baustellen de la
  //    semaine AFFICHÉE, `alleBaustellen = eintraege` de `week` seul).
  const sem = await semaineDuJour(page, g.tag);
  if (!sem.ok) return gesteErgebnis(o, g, "BLOCKED", null, `semaine du ${g.tag} introuvable — ${sem.grund}`);
  await klick(page, "Rechnungen"); // la vue peut être retombée sur un autre onglet au changement de semaine
  await warten(900);

  // 4) Déjà rattachée (idempotence — ne jamais reposer un geste déjà posé,
  //    ne jamais toucher à ce qu'on n'a pas soi-même posé) ?
  const zAvant = await lignesZugeordnet(page);
  const dejaBonne = (zAvant || []).some((l) => l.includes(baustelleTxt) && l.includes(p.nummer));
  if (dejaBonne) {
    return gesteErgebnis(o, g, "PASS", (zAvant.find((l) => l.includes(baustelleTxt)) || "").slice(0, 200),
      `déjà rattachée avant ce geste (monde/semis) — non re-posée, non touchée${nachtragTxt}`);
  }

  // 5) Mode « Manuell (eine Baustelle) » — direct 1:1, sans Leistungszeitraum
  //    (Wortlaut §133). C'est le mode par défaut de l'écran ; on le clique
  //    quand même, geste explicite plutôt que supposé.
  await klick(page, "Manuell (eine Baustelle)");
  await warten(400);

  // 6) ① la Rechnung — reprise TELLE QUELLE de l'Ausgangstabelle.
  const nrChoisi = await choisirOptionContenant(page, `Nr. ${p.nummer}`, new RegExp(`^Nr\\. ${reEchap(p.nummer)}( ·|$)`));
  if (!nrChoisi) {
    return gesteErgebnis(o, g, "BLOCKED", norm(await texte(page)).slice(0, 200),
      `« Nr. ${p.nummer} » absente du menu « Rechnung aus dem Ausgang » — la Rechnung n'est pas (encore) dans le Rechnungsausgang importé`);
  }
  // ② la Baustelle — celle de la semaine affichée.
  const bstChoisi = await choisirOptionContenant(page, `🏗 ${baustelleTxt}`, new RegExp(`^🏗 ${reEchap(baustelleTxt)}( ·|$)`));
  if (!bstChoisi) {
    return gesteErgebnis(o, g, "BLOCKED", norm(await texte(page)).slice(0, 200),
      `« ${baustelleTxt} » absente du menu « Baustelle wählen » de la semaine ${sem.texte} — la Rechnung ${p.nummer} a été trouvée dans le registre, la Baustelle non`);
  }
  o.mesure(`geste:${g.id}:choix`, { nrChoisi, bstChoisi, semaine: sem.texte });

  // 7) Le geste — « Rechnung dieser Baustelle zuordnen » (sans confirmation :
  //    hooks.js#rechnungManuellZuordnen exécute directement).
  //    AVANT le clic : l'état du bouton et des deux sélecteurs, LUS (le bouton est
  //    `disabled={!zrNr || zrBst == null}` — un clic sur un bouton désactivé ne fait rien).
  const etat = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll("button")].find((x) => n(x.innerText).includes("Rechnung dieser Baustelle zuordnen"));
    // Ce que REACT tient pour vrai (ses props sur le nœud), pas seulement ce que le DOM montre :
    // un <select> dont la valeur DOM a changé sans que l'état React suive rend un bouton actif
    // qui ne fait rien — c'est précisément ce qu'on cherche à voir.
    const reactProps = (el) => { const k = el && Object.keys(el).find((x) => x.startsWith("__reactProps")); return (k && el[k]) || {}; };
    const sels = [...document.querySelectorAll("select")].filter((s) => s.getBoundingClientRect().width > 0)
      .map((s) => ({ aria: s.getAttribute("aria-label") || "", valeur: s.value, react: reactProps(s).value, texte: n((s.options[s.selectedIndex] || {}).text || "").slice(0, 80) }));
    const pb = reactProps(b);
    // Diagnostic du clic lui-même : le DOM le reçoit-il, React appelle-t-il son gestionnaire,
    // et celui-ci finit-il (résolu / rejeté / levé) ? Mémoire de page seulement, aucune donnée.
    window.__diagKlick = [];
    document.addEventListener("click", (e) => { try { window.__diagKlick.push("dom:" + e.target.tagName + ":" + String(e.target.innerText || "").slice(0, 40)); } catch {} }, true);
    if (b && typeof pb.onClick === "function") {
      const orig = pb.onClick;
      pb.onClick = (...a) => {
        window.__diagKlick.push("react:onClick");
        try {
          const r = orig(...a);
          if (r && typeof r.then === "function") r.then(() => window.__diagKlick.push("react:resolved"), (err) => window.__diagKlick.push("react:rejected:" + String((err && err.message) || err).slice(0, 160)));
          return r;
        } catch (err) { window.__diagKlick.push("react:threw:" + String((err && err.message) || err).slice(0, 160)); throw err; }
      };
    }
    return { bouton: b ? { da: true, disabled: !!b.disabled, reactDisabled: !!pb.disabled, onClick: typeof pb.onClick === "function" } : { da: false }, selects: sels };
  });
  o.mesure(`geste:${g.id}:avant_clic`, etat);
  if (!etat.bouton.da) return gesteErgebnis(o, g, "BLOCKED", etat, "bouton « Rechnung dieser Baustelle zuordnen » introuvable");
  if (etat.bouton.disabled) return gesteErgebnis(o, g, "BLOCKED", etat, `bouton « Rechnung dieser Baustelle zuordnen » DÉSACTIVÉ (Rechnung ou Baustelle non retenue par l'écran) — sélecteurs : ${JSON.stringify(etat.selects).slice(0, 300)}`);
  const pose = await klick(page, "Rechnung dieser Baustelle zuordnen");
  if (!pose) return gesteErgebnis(o, g, "BLOCKED", etat, "bouton « Rechnung dieser Baustelle zuordnen » introuvable ou désactivé au moment du clic");
  await warten(800);
  await toastsRelever(page, diag);
  o.mesure(`geste:${g.id}:juste_apres_clic`, { toasts: [...diag.toasts], zugeordnet: await lignesZugeordnet(page), klick: await page.evaluate(() => window.__diagKlick || null) });
  // On attend le FAIT (la ligne ZUGEORDNET), jusqu'à 10 s, en relevant les toasts au passage.
  let zApresPoll = null;
  for (let i = 0; i < 20; i++) {
    await warten(500);
    await toastsRelever(page, diag);
    zApresPoll = await lignesZugeordnet(page);
    if ((zApresPoll || []).some((l) => l.includes(baustelleTxt) && l.includes(p.nummer))) break;
  }

  // 8) PREUVE — l'écran RELIT la Rechnung rattachée à SA Baustelle, avec SON
  //    montant, dans la section « ZUGEORDNET ». Un bouton cliqué sans erreur
  //    n'est pas un PASS (doctrine « un banc n'est pas un navigateur »).
  await page.screenshot({ path: `v10-rz-lnb-rechnung-${p.baustelle}-${p.nachtrag ? "nachtrag" : "pose"}.jpeg` });
  const zApres = zApresPoll || await lignesZugeordnet(page);
  const ligne = (zApres || []).find((l) => l.includes(baustelleTxt) && l.includes(p.nummer)) || null;
  const betragLu = ligne ? hatBetrag(ligne, p.betrag) : false;
  const pass = !!ligne && betragLu;
  const cause = [diag.toasts.length ? `toasts : ${diag.toasts.join(" | ")}` : "", diag.fehler.length ? `erreurs : ${diag.fehler.join(" | ")}` : "", (diag.http || []).length ? `écritures : ${diag.http.join(" | ")}` : "aucune écriture partie vers le serveur", diag.klick ? `clic : ${diag.klick.join(" > ")}` : ""].filter(Boolean).join(" · ").slice(0, 600);
  diag.klick = await page.evaluate(() => window.__diagKlick || null);
  o.mesure(`geste:${g.id}:diag`, diag);
  gesteErgebnis(o, g, pass ? "PASS" : "FAIL", ligne ? ligne.slice(0, 220) : norm(await texte(page)).slice(0, 220),
    pass ? "" : !ligne
      ? `« ${baustelleTxt} · Nr. ${p.nummer} » ne se relit pas dans la section ZUGEORDNET 10 s après le clic${cause ? " — " + cause : " — aucun toast, aucune erreur de page"}`
      : `la ligne existe mais son montant ne relit pas ${p.betrag} € : « ${ligne}»`);

  // 9) Si c'est B03 (Nachtrag), vérifier que l'ORIGINAL n'a pas été écrasé —
  //    la Baustelle doit porter maintenant DEUX lignes ZUGEORDNET distinctes
  //    (une par semaine, chacune sa Nr.), pas une seule qui aurait remplacé
  //    l'autre. Mesure seule (pas de 2ᵉ geste dédié dans le Drehbuch) : un
  //    écrasement silencieux serait un défaut à consigner.
  if (p.nachtrag) {
    const autres = (zApres || []).filter((l) => l.includes(baustelleTxt));
    o.mesure(`geste:${g.id}:lignes_baustelle_apres_nachtrag`, autres);
  }

  // 10) Nettoyage — geste d'essai, annulé ensuite (storno/löschen) : « ✕
  //     aufheben » puis confirmer la question de la maison (frage(), pas de
  //     fenêtre système) par son okLabel exact.
  // 11.09.2026 — LE NETTOYAGE N'EST PAS UN GESTE DE CAMPAGNE. Cette recette est née
  //     comme répétition (elle défaisait son propre rattachement) ; en campagne, la
  //     Rechnung DOIT rester rattachée — c'est le fait que l'oracle relit sur la carte
  //     de la Baustelle. Le premier PASS réel (9005, clic corrigé) a été aussitôt
  //     défait par cette étape. Elle ne joue plus que sur demande explicite
  //     (JOSAN_V10_AUFRAEUMEN=1), jamais pendant la campagne.
  if (pass && process.env.JOSAN_V10_AUFRAEUMEN === "1") {
    const aufheben = await klick(page, "aufheben");
    let annule = false, motifAnnulation = "bouton « aufheben » introuvable";
    if (aufheben) {
      await warten(500);
      const confirm = await klick(page, "Zuordnung aufheben");
      if (confirm) {
        await warten(1200);
        const zFinal = await lignesZugeordnet(page);
        const encoreLa = (zFinal || []).some((l) => l.includes(baustelleTxt) && l.includes(p.nummer));
        annule = !encoreLa;
        motifAnnulation = annule ? "" : "la ligne se relit encore après « aufheben »";
      } else motifAnnulation = "la question de confirmation (« Zuordnung aufheben ») ne s'est pas présentée";
    }
    o.mesure(`geste:${g.id}:nettoyage`, { tente: true, reussi: annule, motif: motifAnnulation });
  } else {
    o.mesure(`geste:${g.id}:nettoyage`, { tente: false, motif: "geste principal non PASS — rien à annuler" });
  }
}

export const probe = {
  nom: "rz-lnb-rechnung",
  braucht: "sitzung",
  origine: "VT2609 · famille lnb-rechnung (Drehbuch, profil lnb) — Leistungsnachweise → Rechnungen → Manuell (eine Baustelle)",
  joue: async (page, o) => {
    if (!(await anfangLnb(page, o))) return;
    for (const g of gestenLesen()) {
      try {
        await unGesteRechnung(page, o, g);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
