// ============================================================
//  RECETTE · LA RÉCEPTION CHEZ UN DESTINATAIRE (Wortlaut 197 bis, 12.09.2026).
//
//  ORDRE DE WILFRID : « et vérifie aussi la réception de la documentation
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
      text: n((it.querySelector(".nc-x") || {}).innerText),
      anhaenge: [...it.querySelectorAll("button.nc-akt")].map((b) => n(b.innerText)),
      fehlend: [...it.querySelectorAll("span.nc-x")].map((s) => n(s.innerText)).filter((t) => t.startsWith("📎")),
    })),
  };
});

const anhangKlicken = (page, index) => page.evaluate((i) => {
  const panel = document.querySelector(".nbell-panel");
  if (!panel) return false;
  const it = [...panel.querySelectorAll(".nc-item")][i];
  if (!it) return false;
  const b = it.querySelector("button.nc-akt");
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center" });
  b.click();
  return true;
}, index);

const vorschauLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bg = document.querySelector(".datei-vorschau-bg");
  if (!bg) return null;
  const box = bg.querySelector(".datei-vorschau");
  const kopf = box ? box.querySelector(".datei-vorschau-h b") : null;
  return {
    titel: kopf ? n(kopf.innerText) : null,
    iframe: !!bg.querySelector("iframe"),
    knoepfe: [...bg.querySelectorAll("button")].map((b) => n(b.innerText)).slice(0, 8),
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

    const karte = (panel.eintraege || []).find((e) => enthaelt(e.titel, TITEL_ANFANG));
    o.mesure("karte", karte || null);
    o.ok(!!karte, `la cloche de « ${ROLLE} » porte l'avis « ${TITEL_ANFANG} — … » (titres lus : ${JSON.stringify((panel.eintraege || []).map((e) => e.titel).slice(0, 12))})`);
    if (!karte) return;
    o.ok(!(karte.fehlend || []).length, `aucune pièce « ${WORTE.anhangFehlt} » (lu : ${JSON.stringify(karte.fehlend)})`);
    o.ok((karte.anhaenge || []).length >= 1, `l'avis porte un bouton de pièce jointe (lu : ${JSON.stringify(karte.anhaenge)})`);
    const anhang = (karte.anhaenge || [])[0] || "";
    o.mesure("anhang", anhang);
    o.ok(/Josan_Dokumentation_.*\.pdf/.test(anhang), `le bouton porte le NOM du fichier (lu : « ${anhang} »)`);
    o.mesure("beweis_glocke", await beweis(page, `${KURZ}-glocke`));

    // ---------- ② l'aperçu ----------
    o.ok(await anhangKlicken(page, karte.index), "le bouton de la pièce se clique (lui seul)");
    let vor = null;
    for (let i = 0; i < 30 && !vor; i += 1) { await warten(600); vor = await vorschauLesen(page); }
    o.mesure("vorschau", vor);
    o.ok(!!vor, "l'aperçu de la maison (DateiVorschau) s'ouvre sur la pièce");
    if (!vor) return;
    const erwartet = anhang.replace(/^📎\s*/, "").trim();
    o.ok(vor.titel === erwartet, `l'aperçu porte le nom annoncé par la cloche : « ${erwartet} » (lu : « ${vor.titel} »)`);
    let mitIframe = vor.iframe;
    for (let i = 0; i < 20 && !mitIframe; i += 1) {
      await warten(700);
      const encore = await vorschauLesen(page);
      mitIframe = !!(encore && encore.iframe);
    }
    o.ok(mitIframe, "le PDF se monte dans l'aperçu (iframe)");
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
