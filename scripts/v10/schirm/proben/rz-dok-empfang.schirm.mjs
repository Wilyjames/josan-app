// ============================================================
//  RECETTE · LA RÉCEPTION CHEZ UN DESTINATAIRE (Wortlaut 197 bis, 12.09.2026).
//
//  ORDRE DE LE PROPRIÉTAIRE : « et vérifie aussi la réception de la documentation
//  lorsqu'elle est envoyée au gf, au teamleiter ou à l'admin ». Une
//  documentation envoyée n'est livrée que si la cloche du destinataire porte
//  la pièce, si la pièce s'ouvre dans l'aperçu de la maison, et si le PDF reçu
//  est bien le livre annoncé. Se joue sous CHACUN des trois profils :
//    JOSAN_V10_DOK_ROLLE=Geschäftsführung | Teamleiter | Administrator
//
//  CE QU'ELLE MESURE, après rz-dok-senden-drei :
//   ① la cloche du profil porte l'avis « Dokumentation Lohnbuchhaltung — … »
//     et, sous lui, le bouton « 📎 Josan_Dokumentation_Lohnbuchhaltung_Monat_… »
//     (NotificationCenter.jsx#Anhaenge : une pièce disparue dirait
//     « 📎 Anhang nicht mehr im Speicher » — ce serait un défaut bloquant) ;
//   ② le clic sur ce bouton (lui seul, jamais la carte) ouvre l'aperçu de la
//     maison (DateiVorschau) sous le nom du fichier, et le PDF s'y monte ;
//   ③ « ⬇ Herunterladen » de l'aperçu rend le fichier : « %PDF », le titre du
//     livre, l'Abteilung, le numéro DOK-<Jahr>-LO-nnnn (décision ⑮) ;
//   ④ décision ③ : chez le Teamleiter, aucun montant (aucun « € ») dans le PDF
//     reçu ; chez la Geschäftsführung et l'Administrator, les montants du mois.
//  Une capture d'écran (cloche ouverte, aperçu monté) part dans
//  docs/AUTOPILOT/V10/DOK-EMPFANG/ — c'est la preuve d'écran de la clause.
//
//  ELLE N'ÉCRIT RIEN au monde (ouvrir la pièce ne quittance pas la cloche :
//  `stopPropagation` ; la recette ne clique jamais la carte).
//
//    JOSAN_V10_DOK_ROLLE=Teamleiter JOSAN_V10_SCHIRM_RAPPORT=RZ-DOK-EMPFANG-teamleiter.json
//    node scripts/v10/schirm/schirm.mjs --url <staging>
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-teamleiter --profilname dok-empfang-teamleiter
//      --filtre rz-dok-empfang
// ============================================================
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  WORTE, anfangRolle, klickSelektor, warten, enthaelt, ablage, fangeDownload, pdfLesen,
} from "./_rz-dok-gemeinsam.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const WURZEL = resolve(ICI, "..", "..", "..", "..");
const BEWEISE = join(WURZEL, "docs", "AUTOPILOT", "V10", "DOK-EMPFANG");

const ROLLE = process.env.JOSAN_V10_DOK_ROLLE || "Geschäftsführung";
const ABTEILUNG = process.env.JOSAN_V10_DOK_ABTEILUNG || "Lohnbuchhaltung";
const ABK = process.env.JOSAN_V10_DOK_ABK || "LO";
const TITEL_ANFANG = `Dokumentation ${ABTEILUNG}`;
/** La période exacte de la pièce attendue : le titre de l'avis la porte
 *  (« Dokumentation Lohnbuchhaltung — September 2026 »). Sans elle, la sonde
 *  attrape aussi les envois d'un autre jour restés dans la cloche. */
const ZEITRAUM = process.env.JOSAN_V10_DOK_ZEITRAUM || "September 2026";
const OHNE_BETRAEGE = ROLLE === "Teamleiter";
const KURZ = ROLLE.toLowerCase().replace(/[^a-z]+/g, "");

// 12.09.2026 — L'APP SE RECHARGE PARFOIS EN PLEINE LECTURE (« Execution
// context was destroyed » ; mesure `ladungen` : quatre chargements pour une
// sonde). Ce n'est pas le défaut qu'on cherche : la sonde réessaie, et si la
// page est repartie de zéro elle ROUVRE la cloche avant de relire — un panneau
// fermé ne dirait rien, et « aucune cloche » serait un faux rouge.
async function geduldig(fn, { versuche = 4, pause = 1800 } = {}) {
  let letzter = null;
  for (let i = 0; i < versuche; i += 1) {
    try { return await fn(); } catch (e) { letzter = e; await warten(pause); }
  }
  throw letzter;
}

const glockeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const panel = document.querySelector(".nbell-panel");
  if (!panel) return null;
  return {
    leer: !!panel.querySelector(".nc-leer"),
    eintraege: [...panel.querySelectorAll(".nc-item")].map((it, i) => ({
      index: i,
      titel: n((it.querySelector(".nc-t") || {}).innerText),
      zeit: n((it.querySelector(".nc-zeit") || {}).innerText),
      text: n((it.querySelector(".nc-x") || {}).innerText),
      // AUDIT DU 08.10.2026 (lot 2) : `button.nc-akt` porte aussi les actions
      // de la cloche ; seuls les boutons au trombone sont des pièces.
      anhaenge: [...it.querySelectorAll("button.nc-akt")].map((b) => n(b.innerText)).filter((t) => t.startsWith("📎")),
      fehlend: [...it.querySelectorAll("span.nc-x")].map((s) => n(s.innerText)).filter((t) => t.startsWith("📎")),
    })),
  };
});

const anhangKlicken = (page, index) => page.evaluate((i) => {
  const panel = document.querySelector(".nbell-panel");
  if (!panel) return false;
  const it = [...panel.querySelectorAll(".nc-item")][i];
  if (!it) return false;
  const b = [...it.querySelectorAll("button.nc-akt")].find((x) => String(x.textContent || "").trim().startsWith("📎"));
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center" });
  b.click();
  return true;
}, index);

// 12.09.2026 — ON MESURE AUSSI OÙ LA FENÊTRE TOMBE. Les premières captures
// montraient la cloche et pas l'aperçu, alors que les assertions disaient
// qu'il était monté : « monté dans le DOM » et « visible par l'homme qui
// clique » ne sont pas la même chose. Le rectangle et le recouvrement avec la
// fenêtre du navigateur tranchent, au lieu de laisser deviner une capture.
const vorschauLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bg = document.querySelector(".datei-vorschau-bg");
  if (!bg) return null;
  const box = bg.querySelector(".datei-vorschau");
  const kopf = box ? box.querySelector(".datei-vorschau-h b") : null;
  const r = box ? box.getBoundingClientRect() : null;
  const vh = window.innerHeight, vw = window.innerWidth;
  const sichtbar = !!(r && r.width > 40 && r.height > 40
    && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw);
  // L'EN-TÊTE EST CE QUI COMPTE : c'est lui qui porte le nom du fichier, le
  // bouton « ⬇ Herunterladen » et la croix. Une fenêtre dont l'en-tête est
  // au-dessus du bord de l'écran est ouverte pour le DOM et fermée pour l'homme.
  const h = box ? box.querySelector(".datei-vorschau-h") : null;
  const hr = h ? h.getBoundingClientRect() : null;
  const dl = box ? [...box.querySelectorAll("button")].find((b) => /Herunterladen/i.test(b.innerText || "")) : null;
  const dlr = dl ? dl.getBoundingClientRect() : null;
  const imFenster = (x) => !!(x && x.top >= 0 && x.bottom <= vh && x.left >= 0 && x.right <= vw);
  return {
    titel: kopf ? n(kopf.innerText) : null,
    iframe: !!bg.querySelector("iframe"),
    knoepfe: [...bg.querySelectorAll("button")].map((b) => n(b.innerText)).slice(0, 8),
    rect: r ? { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) } : null,
    fenster: { w: vw, h: vh },
    scrollY: Math.round(window.scrollY || 0),
    position: box ? getComputedStyle(box).position : null,
    bgPosition: getComputedStyle(bg).position,
    sichtbar,
    // Ce que le fond CONTIENT : une fenêtre trop haute et deux fenêtres
    // empilées se mesurent pareil par le haut, et ne se réparent pas pareil.
    kinder: [...bg.children].map((c) => ({ klasse: n(c.className).slice(0, 60), h: Math.round(c.getBoundingClientRect().height) })),
    bgStil: { display: getComputedStyle(bg).display, align: getComputedStyle(bg).alignItems,
      justify: getComputedStyle(bg).justifyContent, overflow: getComputedStyle(bg).overflowY, padding: getComputedStyle(bg).padding },
    bgRect: (() => { const b = bg.getBoundingClientRect();
      return { top: Math.round(b.top), left: Math.round(b.left), w: Math.round(b.width), h: Math.round(b.height) }; })(),
    // UN ANCÊTRE TRANSFORMÉ FAIT D'UN `fixed` UN `absolute` : la fenêtre
    // s'ancre alors au panneau de la cloche au lieu de l'écran. On nomme le
    // coupable s'il existe, au lieu de le supposer.
    ahnen: (() => {
      const out = [];
      for (let p = bg.parentElement; p && p !== document.documentElement; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (s.transform !== "none" || s.filter !== "none" || s.perspective !== "none"
          || s.backdropFilter && s.backdropFilter !== "none" || s.contain !== "none" || s.willChange !== "auto") {
          out.push({ klasse: n(p.className).slice(0, 50), tag: p.tagName,
            transform: s.transform, filter: s.filter, backdropFilter: s.backdropFilter, contain: s.contain, willChange: s.willChange });
        }
        if (out.length >= 4) break;
      }
      return out;
    })(),
    elternKette: (() => { const o = []; for (let p = bg.parentElement, i = 0; p && i < 6; p = p.parentElement, i += 1) o.push(p.tagName + "." + n(p.className).split(" ")[0]); return o; })(),
    boxMaxHoehe: box ? getComputedStyle(box).maxHeight : null,
    kopfRect: hr ? { top: Math.round(hr.top), h: Math.round(hr.height) } : null,
    kopfImFenster: imFenster(hr),
    ladenRect: dlr ? { top: Math.round(dlr.top), h: Math.round(dlr.height) } : null,
    ladenImFenster: imFenster(dlr),
  };
});

const herunterladenKlicken = (page) => page.evaluate(() => {
  const bg = document.querySelector(".datei-vorschau-bg");
  if (!bg) return false;
  const b = [...bg.querySelectorAll("button")].find((x) => /Herunterladen/i.test(x.innerText || ""));
  if (!b || b.disabled) return false;
  b.click();
  return true;
});

async function beweis(page, name) {
  try {
    mkdirSync(BEWEISE, { recursive: true });
    const pfad = join(BEWEISE, `${name}.jpeg`);
    await page.screenshot({ path: pfad, type: "jpeg", quality: 72, fullPage: false });
    return pfad;
  } catch (e) { return `keine Aufnahme: ${String((e && e.message) || e).slice(0, 120)}`; }
}

export const probe = {
  nom: "rz-dok-empfang",
  braucht: "sitzung",
  origine: "Wortlaut 197 bis (12.09.2026) · la réception : cloche, pièce, aperçu, PDF reçu — et la décision ③ chez le Teamleiter",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    // ---------- ① la cloche ----------
    const badge = await page.evaluate(() => {
      const b = document.querySelector("button.nbell");
      if (!b) return null;
      const i = b.querySelector(".nbell-badge");
      return { da: true, badge: i ? (i.innerText || "").trim() : null };
    });
    o.mesure("glocke", badge);
    o.ok(!!badge && badge.da, "la cloche `button.nbell` est dans la barre du haut");
    if (!badge || !badge.da) return;
    const oeffnenUndLesen = async () => {
      let p = await glockeLesen(page);
      if (!p) {                                  // panneau fermé (ou page repartie) : on l'ouvre
        await klickSelektor(page, "button.nbell");
        await warten(1500);
        p = await glockeLesen(page);
      }
      for (let i = 0; i < 20 && (!p || (!p.eintraege.length && !p.leer)); i += 1) {
        await warten(700);
        p = await glockeLesen(page);
      }
      if (!p) throw new Error("le panneau de la cloche ne se monte pas");
      return p;
    };
    o.ok(await klickSelektor(page, "button.nbell"), "la cloche s'ouvre");
    await warten(1500);
    let panel = null;
    try { panel = await geduldig(oeffnenUndLesen); } catch { panel = null; }
    o.mesure("glocke_panel", panel);
    o.ok(!!panel, "le panneau `.nbell-panel` est monté");
    if (!panel) return;

    // 12.09.2026, second passage — LA SONDE LISAIT LA PLUS VIEILLE CLOCHE.
    // NotificationCenter.jsx l.339 trie les avis d'un groupe par `created_at`
    // CROISSANT : le premier de la liste est le plus ANCIEN. En prenant
    // `find`, la sonde relisait l'envoi d'avant le correctif et le déclarait
    // rouge — un vrai correctif accusé par une mesure fausse. On prend donc le
    // DERNIER avis qui porte le titre, et on consigne son heure relative.
    //
    // 12.09.2026, troisième passage — L'ADMINISTRATEUR VOIT AUSSI LES AVIS DES
    // AUTRES. Sa cloche portait huit avis de documentation : ceux de plusieurs
    // envois, d'autres périodes, et jusqu'à la fassung SANS MONTANTS destinée
    // au Teamleiter. Prendre le dernier avis dont le titre commence par
    // « Dokumentation Lohnbuchhaltung » attrapait un envoi du 24.09 : la pièce
    // était juste, la sonde regardait ailleurs. On vise donc le titre EXACT de
    // la période, puis la fassung qui revient à CE profil — la pièce sans
    // montants pour le Teamleiter, la pièce entière pour les deux autres.
    const ohneBetr = (name) => /ohne[-_]?betr/i.test(String(name || ""));
    const mitTitel = (panel.eintraege || []).filter((e) => enthaelt(e.titel, `${TITEL_ANFANG} — ${ZEITRAUM}`));
    const treffer = mitTitel.filter((e) => {
      const a = (e.anhaenge || []).find((x) => /📎/.test(x)) || "";
      return OHNE_BETRAEGE ? ohneBetr(a) : !ohneBetr(a);
    });
    const karte = treffer.length ? treffer[treffer.length - 1] : null;
    o.mesure("karten_mit_diesem_titel", mitTitel.map((e) => ({ index: e.index, zeit: e.zeit, anhaenge: e.anhaenge })));
    o.mesure("karten_fuer_dieses_profil", treffer.map((e) => e.index));
    o.ok(mitTitel.length > 0, `la cloche porte au moins un avis « ${TITEL_ANFANG} — ${ZEITRAUM} » (titres lus : ${JSON.stringify((panel.eintraege || []).map((e) => e.titel).slice(0, 10))})`);
    o.mesure("karte", karte || null);
    o.ok(!!karte, `la cloche de « ${ROLLE} » porte l'avis « ${TITEL_ANFANG} — … » (titres lus : ${JSON.stringify((panel.eintraege || []).map((e) => e.titel).slice(0, 12))})`);
    if (!karte) return;
    o.ok(!(karte.fehlend || []).length, `aucune pièce « ${WORTE.anhangFehlt} » (lu : ${JSON.stringify(karte.fehlend)})`);
    o.ok((karte.anhaenge || []).length >= 1, `l'avis porte un bouton de pièce jointe (lu : ${JSON.stringify(karte.anhaenge)})`);
    const anhang = (karte.anhaenge || [])[0] || "";
    o.mesure("anhang", anhang);
    o.ok(/Josan_Dokumentation_.*\.pdf/.test(anhang), `le bouton porte le NOM du fichier (lu : « ${anhang} »)`);
    // 12.09.2026, après le premier lauf : les deux fassungen portaient le MÊME
    // nom, et celui qui reçoit les deux en écrase une. La fassung sans montants
    // dit désormais son nom dans le fichier ; on le mesure là où on la reçoit.
    if (OHNE_BETRAEGE) {
      o.ok(/ohne[-_]?betr/i.test(anhang),
        `la fassung sans montants se distingue par son NOM de fichier (lu : « ${anhang} ») — sinon elle écrase la fassung complète chez qui reçoit les deux`);
    }
    o.mesure("beweis_glocke", await beweis(page, `${KURZ}-glocke`));

    // ---------- ② l'aperçu ----------
    o.ok(await geduldig(() => anhangKlicken(page, karte.index)).catch(() => false),
      "le bouton de la pièce se clique (lui seul)");
    // Le rechargement du build neuf peut tomber ICI aussi : une lecture qui
    // jette pendant qu'il se pose n'est pas un aperçu absent.
    let vor = null;
    for (let i = 0; i < 30 && !vor; i += 1) {
      await warten(600);
      try { vor = await vorschauLesen(page); } catch { vor = null; }
    }
    o.mesure("vorschau", vor);
    o.ok(!!vor, "l'aperçu de la maison (DateiVorschau) s'ouvre sur la pièce");
    if (!vor) return;
    const erwartet = anhang.replace(/^📎\s*/, "").trim();
    o.ok(vor.titel === erwartet, `l'aperçu porte le nom annoncé par la cloche : « ${erwartet} » (lu : « ${vor.titel} »)`);
    let mitIframe = vor.iframe;
    for (let i = 0; i < 20 && !mitIframe; i += 1) {
      await warten(700);
      let encore = null;
      try { encore = await vorschauLesen(page); } catch { encore = null; }
      mitIframe = !!(encore && encore.iframe);
    }
    o.ok(mitIframe, "le PDF se monte dans l'aperçu (iframe)");
    const platz = await geduldig(() => vorschauLesen(page)).catch(() => null);
    o.mesure("vorschau_platz", platz && { rect: platz.rect, fenster: platz.fenster, scrollY: platz.scrollY,
      position: platz.position, bgPosition: platz.bgPosition, sichtbar: platz.sichtbar,
      kinder: platz.kinder, bgStil: platz.bgStil, bgRect: platz.bgRect, ahnen: platz.ahnen, elternKette: platz.elternKette, boxMaxHoehe: platz.boxMaxHoehe,
      kopfRect: platz.kopfRect, ladenRect: platz.ladenRect });
    o.ok(!!platz && platz.sichtbar,
      `la fenêtre de l'aperçu est VISIBLE dans l'écran, pas seulement montée dans le DOM `
      + `(rect ${JSON.stringify(platz && platz.rect)} dans une fenêtre ${JSON.stringify(platz && platz.fenster)}, scrollY ${platz && platz.scrollY})`);
    o.ok(!!platz && platz.kopfImFenster,
      `l'en-tête de l'aperçu (le nom du fichier, la croix) tient dans l'écran `
      + `(en-tête ${JSON.stringify(platz && platz.kopfRect)}, fenêtre ${JSON.stringify(platz && platz.fenster)})`);
    o.ok(!!platz && platz.ladenImFenster,
      `le bouton « ⬇ Herunterladen » de l'aperçu est ATTEIGNABLE à la main `
      + `(bouton ${JSON.stringify(platz && platz.ladenRect)}, fenêtre ${JSON.stringify(platz && platz.fenster)})`);
    o.mesure("beweis_vorschau", await beweis(page, `${KURZ}-vorschau`));

    // ---------- ③ le fichier reçu ----------
    const ordner = ablage(`rz-dok-empfang-${KURZ}`);
    const dl = await fangeDownload(page, o, { ordner, tun: () => herunterladenKlicken(page), mindestens: 1, sekunden: 90 });
    o.mesure("download", { ok: dl.ok, dateien: dl.dateien, grund: dl.grund, dauer_s: dl.dauer_s });
    o.ok(dl.ok, `« ⬇ Herunterladen » de l'aperçu rend le fichier${dl.ok ? "" : " — " + dl.grund}`);
    if (dl.ok) {
      const pfad = join(ordner, dl.dateien[0].name);
      const lu = await pdfLesen(pfad);
      o.mesure("pdf", { name: dl.dateien[0].name, groesse: lu.groesse, kopf: lu.kopf, seiten: lu.seitenZahl, fehler: lu.fehler, anfang: (lu.text || "").slice(0, 600) });
      o.ok(lu.kopf.slice(0, 4) === "%PDF", `le fichier est un PDF (en-tête « ${lu.kopf} »)`);
      o.ok(!lu.fehler, `le PDF se lit (${lu.fehler || "ok"})`);
      const text = lu.text || "";
      o.ok(/Dokumentation/i.test(text) && text.includes(ABTEILUNG), `le PDF est le livre de « ${ABTEILUNG} »`);
      const nummer = text.match(new RegExp(`DOK-\\d{4}-${ABK}-\\d{4}`));
      o.mesure("nummer", nummer ? nummer[0] : null);
      o.ok(!!nummer, `la pièce reçue porte son numéro DOK-<Jahr>-${ABK}-nnnn (décision ⑮)`);
      const euros = (text.match(/€/g) || []).length;
      o.mesure("euro_zeichen", euros);
      if (OHNE_BETRAEGE) o.ok(euros === 0, `Teamleiter : la fassung reçue est SANS montants (décision ③ ; « € » lus : ${euros})`);
      else o.ok(euros > 0, `${ROLLE} : la pièce entière porte les montants du mois (« € » lus : ${euros})`);
    }

    // ---------- fermer, sans quittancer ----------
    await klickSelektor(page, ".datei-vorschau .m-x");
    await warten(800);
    const zu = await vorschauLesen(page);
    o.ok(!zu, "l'aperçu se referme");
    await page.keyboard.press("Escape");
    await warten(500);
  },
};
