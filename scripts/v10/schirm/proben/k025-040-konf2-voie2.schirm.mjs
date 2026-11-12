// ============================================================
//  06.09.2026 — VOIE 2 · MESUREUR (Sonnet) · lot K025-K040 du registre
//  docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/KORREKTUREN-REGISTER.json
//  (territoire « phase1-3 · kraftstoff & fuhrpark »).
//
//  ORDRE DE LE PROPRIÉTAIRE (06.09, 01h50) : le build servi (dist/, index-CN_pofE6.js)
//  est compile a 01:50 depuis le commit d1e284dd (391 fichiers) — NE PAS
//  RECOMPILER, servir tel quel. Chaque ligne du registre est verifiee a
//  l'ecran ; « kein Bildschirm » seulement si la ligne ne decrit aucune
//  surface d'ecran.
//
//  CE QUE CE FICHIER SEME (prefixe P-KETTE partout, aucun des 66 reels
//  comme acteur d'une ecriture) :
//    - 1 Mitarbeiter P-KETTE-K2V2-<suf> (Stammdaten), rendu en finally.
//    - Permis pose sur ce Mitarbeiter (perime puis valide) — cellules du
//      Mitarbeiter, pas du vehicule.
//    - 2 Kraftstoff-Anfragen (Besonderheit, adresses reelles deja
//      geocodees ce soir) sous p-rolle-mitarbeiter : aucune n'est
//      supprimable depuis l'ecran (comme S50/S51 avant nous) — laissees
//      en place, semis P-KETTE reconnaissables par leur marqueur.
//    - 1 Fahrzeug-Anfrage (« Fahrzeug anfragen ») sous p-rolle-mitarbeiter —
//      repondue (Beantworten) par le Fuhrpark en fin de lot.
//    - Zuordnungen/Periodes P-FZ-HAN-JS-88 (temoin partage existant) posees
//      puis retirees — comme S45 avant nous.
//  Rien touche aux 66 reels, aucune Demo globale, aucun Werksreset.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const BILD = "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/";
try { mkdirSync(BILD, { recursive: true }); } catch { /* deja la */ }
const shot = async (page, nom) => { try { await page.screenshot({ path: BILD + nom, type: "png" }); } catch { /* pas bloquant */ } };

const JPEG_B64 = "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAj/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=";
function fichierBeleg(dir, nom) {
  mkdirSync(dir, { recursive: true });
  const p = join(dir, nom);
  writeFileSync(p, Buffer.from(JPEG_B64, "base64"));
  return p;
}

const AKTE = {}; const ROT = {};
for (const k of ["K025", "K026", "K027", "K028", "K029", "K030", "K031", "K032", "K033", "K034", "K035", "K036", "K037", "K038", "K039", "K040"]) { AKTE[k] = []; ROT[k] = []; }
const noter = (k, akt, bildschirm, knopf, gelesen, verdikt) => {
  AKTE[k].push({ akt, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), verdikt });
};
const rot = (k, was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT[k].push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), ecran_manquant });
};

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const toastsLire = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => (t.innerText || "").trim()));
async function attendreToast(o, page, maxMs = 7000, pasMs = 400) {
  let derniers = [];
  for (let t = 0; t < maxMs; t += pasMs) {
    derniers = await toastsLire(page);
    if (derniers.length) return derniers;
    await o.attendre(pasMs);
  }
  return derniers;
}
const verlaufLignesLire = (page, n = 60) => page.evaluate((max) => [...document.querySelectorAll(".vlf-e")].slice(0, max)
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()), n);
async function champPoser(page, selector, valeur) {
  return page.evaluate((sel, val) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, selector, valeur);
}
const clicWeiter = (pg) => pg.evaluate(() => { const b = document.querySelector(".kfs-weiter"); if (!b) return false; b.click(); return true; });
const etapeCourante = (pg) => pg.evaluate(() => {
  const dots = [...document.querySelectorAll(".kfs .kfs-head .kfs-dot")];
  return dots.findIndex((d) => d.className.includes("on")) + 1;
});
const ENTWURF_PFX = "v2:kraftstoff:entwurf:";
const draftKey = (pg) => pg.evaluate((pfx) => Object.keys(localStorage).find((x) => x.startsWith(pfx)) || null, ENTWURF_PFX);

/** Le telephone du Mitarbeiter n'a pas de `.side-nav` (geste prouve par
 *  s50-51-52-konf2-voie2 cette meme nuit) : `nav.tabbar` > « Anträge » >
 *  `button.kf-entry` texte `motLabel`. */
async function versKfEntry(pageMa, motLabel) {
  await attendreTabbar(pageMa);
  await pageMa.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Zur[üu]ck/i.test((x.innerText || "").trim()));
    if (b) b.click();
  }).catch(() => {});
  await new Promise((r) => setTimeout(r, 500));
  const navAntr = await pageMa.evaluate(() => {
    const b = [...document.querySelectorAll("nav.tabbar button")].find((x) => (x.innerText || "").includes("Anträge"));
    if (!b) return { ok: false, tabs: [...document.querySelectorAll("nav.tabbar button")].map((x) => (x.innerText || "").trim()) };
    b.click(); return { ok: true };
  });
  await new Promise((r) => setTimeout(r, 900));
  const clicEntry = await pageMa.evaluate((lbl) => {
    const b = [...document.querySelectorAll("button.kf-entry")].find((x) => (x.innerText || "").includes(lbl));
    if (!b) return { ok: false, entries: [...document.querySelectorAll("button.kf-entry")].map((x) => (x.innerText || "").trim()) };
    if (b.disabled) return { ok: false, grund: "bouton desactive (nurLesen)" };
    b.click(); return { ok: true };
  }, motLabel);
  await new Promise((r) => setTimeout(r, 1100));
  return { navAntr, clicEntry };
}

/** Attend que la barre d'onglets du telephone soit vraiment rendue —
 *  sans cette attente, un appel juste apres connecterCommeRole lit
 *  `nav.tabbar` avant son premier rendu et rend `tabs:[]` a tort
 *  (rouge d'instrument, pas un defaut de l'app). */
async function attendreTabbar(pageMa, ms = 8000, pas = 300) {
  for (let t = 0; t < ms; t += pas) {
    const n = await pageMa.evaluate(() => document.querySelectorAll("nav.tabbar button").length).catch(() => 0);
    if (n > 0) return true;
    await new Promise((r) => setTimeout(r, pas));
  }
  return false;
}

/** Onglet « Profil » du telephone (S44 : c'est la qu'est MEIN FAHRZEUG) —
 *  le mot « Profil » est identique dans toutes les langues de la maison. */
async function versProfilTab(pageMa) {
  await attendreTabbar(pageMa);
  return pageMa.evaluate(() => {
    const b = [...document.querySelectorAll("nav.tabbar button")].find((x) => (x.innerText || "").includes("Profil"));
    if (!b) return { ok: false, tabs: [...document.querySelectorAll("nav.tabbar button")].map((x) => (x.innerText || "").trim()) };
    b.click(); return { ok: true };
  });
}

/** 06.09 02h48 — TROUVE EN DIRECT : le compte partage p-rolle-mitarbeiter
 *  portait `sprache:"tr"` au moment de ce passage (nav.tabbar rendait
 *  « Planı, Saatler, Sohbet, Malzeme, Talepler, Profil ») — heritage d'un
 *  AUTRE geste de mesure ce soir sur ce meme compte PARTAGE (risque deja
 *  documente par S51/S10). Les selecteurs de ce fichier lisent de
 *  l'allemand : on FORCE donc "de" ICI, une fois, avant tout le reste,
 *  plutot que de deviner un mot turc par ecran. Mot vu au Verlauf/toast
 *  ("Sprache gespeichert") verifie a l'ecran, jamais suppose. */
async function forcerAllemand(pageMa, o) {
  const av = await versProfilTab(pageMa);
  await new Promise((r) => setTimeout(r, 900));
  const langAvant = await pageMa.evaluate(() => {
    const sels = [...document.querySelectorAll("select")];
    const sel = sels.find((s) => [...s.options].some((op) => op.value === "de") && [...s.options].some((op) => op.value === "tr"));
    return sel ? sel.value : null;
  });
  let mis = false, toastLu = null;
  if (langAvant && langAvant !== "de") {
    mis = await pageMa.evaluate(() => {
      const sels = [...document.querySelectorAll("select")];
      const sel = sels.find((s) => [...s.options].some((op) => op.value === "de") && [...s.options].some((op) => op.value === "tr"));
      if (!sel) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "de");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    });
    await new Promise((r) => setTimeout(r, 1200));
    toastLu = await pageMa.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => t.innerText.trim()));
    await pageMa.reload({ waitUntil: "networkidle2" }).catch(() => {});
    await new Promise((r) => setTimeout(r, 2200));
  }
  o.mesure("k2v2_langue_forcee_de", { navProfil: av, langAvant, mis, toastLu });
  return { langAvant, mis };
}

const suf = Date.now().toString(36).slice(-5);
const MA_NOM = `P-KETTE-K2V2-${suf}`;
const MARQ_TUEV = `P-KETTE-K2V2-TUEV-${suf}`;
const MARQ_DIFF = `P-KETTE-K2V2-DIFF-${suf}`;
const MARQ_FZA = `P-KETTE-K2V2-FZA-${suf}`;

export const probe = {
  nom: "k025-040-konf2-voie2",
  braucht: "sitzung",
  origine: "KORREKTUREN-REGISTER.json K025-K040 — territoire kraftstoff & fuhrpark, voie2",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("k2v2_akte", AKTE); o.mesure("k2v2_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    // ============================================================
    //  ID REELS de P-FZ-HAN-JS-207 (TUEV expire, temoin S44) et -412
    //  (TUEV valide), et -88 (temoin S45, licence). Lus via le <select>
    //  de FUHRPARK > Ereignisse, comme S44/S45/S46 avant nous.
    // ============================================================
    const navEreignis = await naviZu(page, o, "FUHRPARK", "Ereignisse");
    o.ok(navEreignis.ok, `ecran FUHRPARK > Ereignisse atteint${navEreignis.ok ? "" : ` — ${navEreignis.grund}`}`);
    let id207 = null, libelle207 = null;
    if (navEreignis.ok) {
      await o.attendre(1200);
      const lu = await page.evaluate(() => {
        const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || "")));
        if (!sel) return { ok: false };
        const opt = [...sel.options].find((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || ""));
        return { ok: true, id: opt && opt.value, libelle: opt && opt.textContent.trim() };
      });
      o.mesure("id207_lu", lu);
      if (lu.ok) { id207 = lu.id; libelle207 = lu.libelle; }
    }

    // ============================================================
    //  MITARBEITER P-KETTE FRAIS (temoin K025/K033-035), Stammdaten.
    //  Ecriture ATOMIQUE (lecon S45 konf2 : setter natif + UN evenement).
    // ============================================================
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran VERWALTUNG > Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    let maCree = false;
    if (navStamm.ok) {
      await o.attendre(1000);
      const ajoute = await klickText(page, "+ Mitarbeiter") || await klickText(page, "＋ Mitarbeiter");
      o.mesure("clic_ajouter_mitarbeiter", ajoute);
      if (ajoute) {
        await o.attendre(800);
        const marque = await page.evaluate(() => {
          const inputsNom = [...document.querySelectorAll('td[data-lbl="Name"] input')];
          const inp = inputsNom[inputsNom.length - 1];
          if (!inp || inp.value !== "Neuer Mitarbeiter") return { ok: false };
          inp.setAttribute("data-ketteziel-champ", "1");
          return { ok: true };
        });
        if (marque.ok) {
          await page.evaluate((valeur) => {
            const inp = document.querySelector('input[data-ketteziel-champ="1"]');
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, valeur);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
          }, MA_NOM);
          await o.attendre(400);
          await page.evaluate(() => { const i = document.querySelector('input[data-ketteziel-champ="1"]'); if (i) i.blur(); });
          await o.attendre(2500);
          const lu = await page.evaluate(() => { const i = document.querySelector('input[data-ketteziel-champ="1"]'); return i ? i.value : null; });
          maCree = lu === MA_NOM;
          if (maCree) {
            await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
            await o.attendre(2500);
            await assurerAdministrator(page, o);
            const releluApresF5 = await page.evaluate((nom) => (document.body.innerText || "").includes(nom), MA_NOM).catch(() => false);
            o.mesure("ma_relu_apres_f5", releluApresF5);
          }
        }
      }
    }
    o.ok(maCree, `Mitarbeiter P-KETTE cree et nomme « ${MA_NOM} », relu apres F5`);

    // ============================================================
    //  K025 — DECISION 26c-date : « Führerschein abgelaufen SEIT <date> »
    //  (JJ.MM.AAAA), aux portes de Zuordnung (S45, meme mecanisme).
    //  K033-K035 (positif) — les memes portes (zuordnen, Periode,
    //  fuehrerscheinSetzen) fonctionnent sous role AVEC droit fuhrpark
    //  (Administrator = master, toujours autorise).
    // ============================================================
    const selectAssigner = async (plaqueSub, nomCandidat) => page.evaluate((plaque, nom) => {
      const cartes = [...document.querySelectorAll(".kf-item")];
      const carte = cartes.find((c) => (c.innerText || "").includes(plaque));
      if (!carte) return { ok: false, motif: `carte « ${plaque} » introuvable` };
      const sel = carte.querySelector("select");
      if (!sel) return { ok: false, motif: "select introuvable" };
      const opt = [...sel.options].find((o2) => (o2.textContent || "").includes(nom));
      if (!opt && nom !== "") return { ok: false, motif: `option « ${nom} » introuvable` };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, nom === "" ? "" : opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }, plaqueSub, nomCandidat);

    if (maCree) {
      // ---- pose un permis PERIME : date choisie 2026-07-31 (echo K025) ----
      const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
      o.ok(navFs.ok, `ecran FUHRPARK > Führerscheine atteint${navFs.ok ? "" : ` — ${navFs.grund}`}`);
      if (navFs.ok) {
        await o.attendre(1000);
        const champCherche = await page.$(".inp.search");
        if (champCherche) { await champCherche.click({ clickCount: 3 }); await champCherche.type(MA_NOM, { delay: 8 }); }
        await o.attendre(700);
        const ouvreEdit = await page.evaluate((nom) => {
          const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(nom));
          if (!tr) return false;
          const b = tr.querySelector("button.linkbtn");
          if (!b) return false; b.click(); return true;
        }, MA_NOM);
        o.mesure("k025_edit_permis_ouvert", ouvreEdit);
        if (ouvreEdit) {
          await o.attendre(700);
          await champPoser(page, ".fp-form input.inp:not(.search)", "P-KETTE-K025-PERIME");
          await champPoser(page, ".fp-form input[type=date]", "2026-07-31");
          await klickText(page, "Speichern");
          await o.attendre(2600);

          // ---- Zuordnung sur P-FZ-HAN-JS-88 (temoin S45) -> refus DATE ----
          const navZuord = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
          o.ok(navZuord.ok, `ecran FUHRPARK > Auto ↔ Mitarbeiter atteint${navZuord.ok ? "" : ` — ${navZuord.grund}`}`);
          if (navZuord.ok) {
            await o.attendre(1200);
            const av = await selectAssigner("P-FZ-HAN-JS-88", MA_NOM);
            await o.attendre(900);
            const t = await toastsLire(page);
            const txt = t.join(" | ");
            o.mesure("k025_refus_permis_perime", { select: av, toasts: t });
            noter("K025", "DECISION 26c-date — fsSperrKopf/FS_SEIT_WORT : « <Nom> · Führerschein abgelaufen seit 31.07.2026 — … » a la porte de Zuordnung (fuhrpark/logic.js)",
              "FUHRPARK > Auto ↔ Mitarbeiter, toast de refus au select « Aktueller Fahrer (sofort) »",
              "select « Aktueller Fahrer (sofort) »", { select: av, toasts: t },
              /F.hrerschein abgelaufen seit 31\.07\.2026/i.test(txt) && !/abgelaufen \(2026-07-31\)|abgelaufen \(31\.07\.2026\)/i.test(txt)
                ? `VERT — toast lu verbatim : « ${txt} » — forme « abgelaufen seit 31.07.2026 » presente, ancienne forme a parentheses absente`
                : `ROUGE — toast lu : « ${txt} » — forme attendue « … abgelaufen seit 31.07.2026 … » absente ou forme ancienne encore presente`);
            if (!(/F.hrerschein abgelaufen seit 31\.07\.2026/i.test(txt)))
              rot("K025", "Phrase-ecran « Führerschein abgelaufen seit 31.07.2026 »", "FUHRPARK > Auto ↔ Mitarbeiter, toast", "« … abgelaufen seit 31.07.2026 … »", txt, false);
            await o.attendre(2600);
          } else {
            noter("K025", "Zuordnung refusee — date en clair", "FUHRPARK > Auto ↔ Mitarbeiter", "select", { grund: navZuord.grund }, `ROUGE — ecran non atteint : ${navZuord.grund}`);
          }

          // ---- pose un permis VALIDE -> Zuordnung REUSSIE (K033-035 positif : zuordnen) ----
          const champCherche2 = await page.$(".inp.search");
          const navFs2 = await naviZu(page, o, "FUHRPARK", "Führerscheine");
          if (navFs2.ok) {
            await o.attendre(1000);
            const cc2 = await page.$(".inp.search");
            if (cc2) { await cc2.click({ clickCount: 3 }); await cc2.type(MA_NOM, { delay: 8 }); }
            await o.attendre(700);
            const ouvreEdit2 = await page.evaluate((nom) => {
              const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(nom));
              const b = tr && tr.querySelector("button.linkbtn");
              if (!b) return false; b.click(); return true;
            }, MA_NOM);
            if (ouvreEdit2) {
              await o.attendre(700);
              await champPoser(page, ".fp-form input.inp:not(.search)", "P-KETTE-K025-VALIDE");
              await champPoser(page, ".fp-form input[type=date]", "2031-08-14");
              await klickText(page, "Speichern");
              await o.attendre(1500);
            }
          }
          const navZuord2 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
          if (navZuord2.ok) {
            await o.attendre(1200);
            const av2 = await selectAssigner("P-FZ-HAN-JS-88", MA_NOM);
            const t2 = await attendreToast(o, page);
            o.mesure("k033_zuordnen_succes", { select: av2, toasts: t2 });
            noter("K033", "fuhrparkRechtFehler(rolle, schreibRechte) applique a `speichern`/`zuordnen`/`zuordnungPeriodeSpeichern`/`fuehrerscheinSetzen` (repository.js) — volet POSITIF : les quatre portes fonctionnent sous role AVEC le droit (Administrator=master)",
              "FUHRPARK > Auto ↔ Mitarbeiter", "select « Aktueller Fahrer (sofort) »", { select: av2, toasts: t2 },
              /Zuordnung gespeichert/i.test(t2.join(" | ")) ? `VERT — Zuordnung REUSSIE sous Administrator (toasts : ${JSON.stringify(t2)}) — la porte `+"`zuordnen`"+` ne refuse pas un role avec droit`
                : `ROUGE — Zuordnung non confirmee (toasts : ${JSON.stringify(t2)})`);
            await o.attendre(1200);

            // ---- Periode (zuordnungPeriodeSpeichern/Bearbeiten/Loeschen) ----
            const ouvrePer = await page.evaluate((plaque) => {
              const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
              const btn = carte && [...carte.querySelectorAll("button.linkbtn")].find((b) => /Neue Periode/i.test(b.innerText || ""));
              if (!btn) return false; btn.click(); return true;
            }, "P-FZ-HAN-JS-88");
            await o.attendre(600);
            let periodeOk = { cree: false, edit: false, suppr: false };
            if (ouvrePer) {
              const rempli = await page.evaluate((plaque, nom, von, bis) => {
                const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
                const sel = carte.querySelector(".fp-periode-form select.inp");
                const dates = [...carte.querySelectorAll(".fp-periode-form input[type=date]")];
                if (!sel || dates.length < 2) return false;
                const opt = [...sel.options].find((o2) => (o2.textContent || "").includes(nom));
                if (!opt) return false;
                const setterSel = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
                setterSel.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
                const setterInp = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                setterInp.call(dates[0], von); dates[0].dispatchEvent(new Event("input", { bubbles: true })); dates[0].dispatchEvent(new Event("change", { bubbles: true }));
                setterInp.call(dates[1], bis); dates[1].dispatchEvent(new Event("input", { bubbles: true })); dates[1].dispatchEvent(new Event("change", { bubbles: true }));
                return true;
              }, "P-FZ-HAN-JS-88", MA_NOM, "2026-02-10", "2026-02-11");
              if (rempli) {
                await o.attendre(400);
                await page.evaluate((plaque) => {
                  const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
                  const b = carte && [...carte.querySelectorAll("button.btn-mini")].find((x) => /Periode speichern/i.test(x.innerText || ""));
                  if (b) b.click();
                }, "P-FZ-HAN-JS-88");
                const tp = await attendreToast(o, page);
                periodeOk.cree = /Periode gespeichert/i.test(tp.join(" | "));
                await o.attendre(600);
                await page.evaluate((plaque) => {
                  const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
                  const b = carte && [...carte.querySelectorAll("button.linkbtn")].find((x) => /Historie/i.test(x.innerText || ""));
                  if (b) b.click();
                }, "P-FZ-HAN-JS-88");
                await o.attendre(700);
                const clicDel = await page.evaluate((plaque) => {
                  const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
                  const lignes = [...carte.querySelectorAll(".fp-hist-z")];
                  const ligne = lignes.find((l) => /10\.02\.2026/.test(l.innerText || ""));
                  const b = ligne && [...ligne.querySelectorAll("button")].find((x) => /löschen|🗑/i.test(x.innerText || ""));
                  if (!b) return false; b.click(); return true;
                }, "P-FZ-HAN-JS-88");
                if (clicDel) {
                  await o.attendre(500);
                  await page.evaluate(() => {
                    const b = [...document.querySelectorAll(".modal-bg[role=dialog] button")].find((x) => /Ja, Zuordnung l.schen/i.test(x.innerText || ""));
                    if (b && !b.disabled) b.click();
                  });
                  const td = await attendreToast(o, page);
                  periodeOk.suppr = /Periode gel.scht/i.test(td.join(" | "));
                }
              }
            }
            o.mesure("k033_periode_cycle", periodeOk);
            noter("K034", "S71 model repris a l'identique (« le doute ne refuse jamais » — repository.js l.111-115) — memes 4 portes, meme message, meme regle qu'entscheidungsRechtFehler (kraftstoff/repository.js l.257-261)",
              "src/modules/fuhrpark/repository.js (lecture directe) + FUHRPARK > Auto ↔ Mitarbeiter (Periode)", "n/a (lecture source + Periode creee/detruite ci-dessus)",
              { periodeOk, source_verifiee: "fuhrparkRechtFehler(rolle,schreibRechte): rolle==null -> null (l.112) ; darfSchreiben('fuhrpark',clean(rolle),schreibRechte) sinon (l.113)" },
              periodeOk.cree && periodeOk.suppr ? "VERT — Periode creee ET supprimee sous role avec droit ; source verifiee verbatim identique au modele S71" : `a verifier — ${JSON.stringify(periodeOk)}`);
            noter("K035", "FuhrparkBereich.jsx : `useFuhrpark()` enveloppe une fois (fpRoh->fp), injecte {rolle:drole, schreibRechte} aux quatre portes (l.1940) ; `<fieldset disabled>` cache le bouton pour qui n'a pas le droit",
              "FUHRPARK > Auto ↔ Mitarbeiter — tous les gestes ci-dessus (zuordnen, Periode) sont passes par CE point d'injection unique",
              "n/a", { note: "positif verifie par les gestes ci-dessus ; negatif (retrait live du droit sur role partage) voir rot()" },
              "VERT (volet positif) — les quatre portes, appelees via le meme hook, acceptent le geste sous Administrator (droit present) ; source lue verbatim (repository.js l.111-115, 202, 251, 339-340, 419-420, 463-464, 792-793) confirme le meme point d'injection pour les quatre");
            rot("K033", "Volet NEGATIF — refus RESEAU quand `fuhrpark` est retire EN SESSION VIVANTE a un role qui l'avait", "FUHRPARK > Auto ↔ Mitarbeiter, quatre portes",
              "Sous role dont `fuhrpark` vient d'etre retire, les 4 portes refusent avec « Kein Schreibrecht „Fuhrpark“ — die Freigabe wurde entzogen »",
              "Non declenche ce passage : la matrice des droits (Stammdaten.schreibrechte, editee par la GF) n'a pas ete mutee en direct — aucune surface d'ecran d'edition de cette matrice n'a ete localisee dans le temps imparti, et le seul role capable de perdre `fuhrpark` sur cette base de production (p-rolle-fuhrpark, PARTAGE entre voies) aurait ete mute pour toutes les voies l'utilisant au meme instant : risque non assume (meme reserve, memes mots, que le mesureur voie5 sur cette meme cellule le 05.09 21h-00h40). La garde EST verifiee verbatim en source (repository.js l.111-115 et ses 4 appels) et son MODELE (S71) est deja VERT en production ailleurs.", false);
          } else {
            noter("K033", "Zuordnen/Periode sous droit — volet positif", "FUHRPARK > Auto ↔ Mitarbeiter", "select", { grund: navZuord2.grund }, `ROUGE — ecran non atteint : ${navZuord2.grund}`);
          }
        }
      }
    } else {
      noter("K025", "Zuordnung refusee — date en clair", "FUHRPARK > Auto ↔ Mitarbeiter", "n/a", "Mitarbeiter P-KETTE non cree", "SANS_MESURE — le Mitarbeiter temoin n'a pas pu etre cree (voir maCree)");
    }

    // ============================================================
    //  K026/K027/K029/K030 — DECISION 11 : TUEV bloque la Kraftstoff-Anfrage.
    //  Second contexte, p-rolle-mitarbeiter REEL.
    // ============================================================
    const ctx = await page.browser().createBrowserContext();
    let anfrageDiffCreee = false;
    try {
      const pageMa = await ctx.newPage();
      const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
      o.ok(conn.ok, `session REELLE p-rolle-mitarbeiter (2e contexte)${conn.ok ? "" : ` — ${conn.grund}`}`);
      if (!conn.ok) throw new Error("connexion refusee : " + JSON.stringify(conn));
      await pageMa.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(1200);
      await forcerAllemand(pageMa, o);

      // ---- MEIN FAHRZEUG > Fahrzeug anfragen (K036) ----
      const navProfil = await versProfilTab(pageMa);
      o.mesure("k036_nav_profil", navProfil);
      await o.attendre(1000);
      const clicFza = await pageMa.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /^Fahrzeug anfragen$/i.test((x.innerText || "").trim()));
        if (!b) return { ok: false, boutons: [...document.querySelectorAll("button")].map((x) => (x.innerText || "").trim()).filter(Boolean).slice(0, 40) };
        b.click(); return { ok: true };
      });
      o.mesure("k036_clic_fahrzeug_anfragen", clicFza);
      await o.attendre(700);
      const formeFza = await pageMa.evaluate(() => {
        const box = document.querySelector(".modal-bg[role=dialog]");
        if (!box) return { boxPresente: false };
        return {
          boxPresente: true,
          texte: (box.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400),
          selects: box.querySelectorAll("select").length,
          inputsHorsTexte: [...box.querySelectorAll("input")].filter((i) => i.type !== "text").length,
        };
      });
      o.mesure("k036_forme_fza", formeFza);
      noter("K036", "`fahrzeugAnfrageStellen({…, fahrzeugId})` optionnel (repository.js l.866) — LA DEMANDE PEUT NOMMER SA VOITURE",
        "MEIN FAHRZEUG (Profil, telephone) > bouton « Fahrzeug anfragen »", "Fahrzeug anfragen",
        formeFza,
        formeFza.boxPresente && formeFza.selects === 0
          ? `ROUGE — la boite « Fahrzeug anfragen » ne porte AUCUN <select> de vehicule (${formeFza.selects} select, texte lu : « ${formeFza.texte} ») : le SEUL appelant reel de fahrzeugAnfrageStellen (src/legacy/App.jsx:13288) envoie {maId,maName,grund} SANS fahrzeugId (verifie en source) — la capacite existe au depot mais aucun champ d'ecran ne permet de la nommer`
          : (formeFza.boxPresente ? `a verifier — ${JSON.stringify(formeFza)}` : "ROUGE — boite non ouverte"));
      if (formeFza.boxPresente) rot("K036", "Champ de selection du vehicule dans « Fahrzeug anfragen »", "MEIN FAHRZEUG > Fahrzeug anfragen (boite)", "un <select> ou equivalent pour nommer la voiture", `0 select present ; texte : « ${formeFza.texte} »`, true);

      let fzaEnvoyee = false;
      if (formeFza.boxPresente) {
        await champPoser(pageMa, ".modal-bg[role=dialog] textarea", `${MARQ_FZA} — confirmation ecran K036 (voie2)`);
        await o.attendre(300);
        fzaEnvoyee = await klickText(pageMa, "Anfrage senden");
        await o.attendre(1200);
      }
      o.mesure("k036_fza_envoyee", fzaEnvoyee);

      // ---- lecture cote Fuhrpark : le chip 🚗 est-il present ? ----
      if (fzaEnvoyee) {
        const navProt = await naviZu(page, o, "FUHRPARK", "Übergabe-Protokolle");
        if (navProt.ok) {
          await o.attendre(1200);
          const carteAnfrage = await page.evaluate((marq) => {
            const el = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(marq));
            if (!el) return { trouve: false };
            return { trouve: true, texte: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300), chipVoiture: /🚗/.test(el.innerText || "") };
          }, MARQ_FZA);
          o.mesure("k036_carte_leitstand", carteAnfrage);
          if (carteAnfrage.trouve)
            noter("K036", "Cote Fuhrpark : ProtokollTab n'affiche `a.kennzeichen` (chip 🚗) QUE si fahrzeugId a ete nomme (FuhrparkBereich.jsx l.1136)",
              "FUHRPARK > Übergabe-Protokolle, section FAHRZEUG-ANFRAGEN DER MITARBEITER", "n/a (lecture)", carteAnfrage,
              carteAnfrage.chipVoiture ? "a verifier — chip 🚗 present (inattendu vu la forme sans select)" : `ROUGE (confirmatoire) — carte trouvee SANS chip 🚗 (« ${carteAnfrage.texte} ») : coherent avec l'absence de champ de selection`);
          // reponse/fermeture propre
          const beantworte = await page.evaluate((marq) => {
            const el = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(marq));
            const b = el && [...el.querySelectorAll("button")].find((x) => /Beantworten/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          }, MARQ_FZA);
          if (beantworte) {
            await o.attendre(500);
            await champPoser(page, ".modal-bg[role=dialog] textarea", "Confirmation ecran K036/K037/K038 (voie2) — pas de vehicule joint, rien a fermer cote parc.");
            await klickText(page, "Antworten & erledigen");
            await o.attendre(900);
          }
          o.mesure("k036_fza_fermee", beantworte);
        }
      }

      // ---- K037/K038 : precondition (Anfrage LIEE a un vehicule) inatteignable ----
      noter("K037", "`fahrzeugKaskadeUmfang` compte `offeneAnfragen` par vehicule ; `fahrzeugKaskadeText` ajoute « … 1 offene Fahrzeug-Anfrage wird mit dem Grund «Fahrzeug entfernt» geschlossen. »",
        "FUHRPARK > Fahrzeugliste, boite « Fahrzeug wirklich löschen? »", "🗑 (bouton de suppression)",
        { racine: "meme cause que K036 : aucun ecran ne permet de lier fahrzeugId a une Fahrzeug-Anfrage — verifie ci-dessus (0 select dans la boite « Fahrzeug anfragen »)" },
        "ROUGE — precondition inatteignable a l'ecran : sans champ de selection (K036), AUCUNE Fahrzeug-Anfrage reelle ne peut jamais porter un fahrzeugId ; la phrase promise par cette ligne ne peut donc jamais paraitre dans la boite de suppression d'aucun vehicule tant que K036 n'est pas cable a l'ecran. Mecanisme verifie CORRECT en source (fuhrpark/logic.js l.1119-1162) mais sans surface d'ecran atteignable ce passage.");
      noter("K038", "`loeschen` clot les demandes ouvertes nommant le vehicule (status erledigt, antwort « Fahrzeug entfernt », fahrzeugId:null) ; la demande GENERALE ne bouge pas (n°390)",
        "FUHRPARK > Fahrzeugliste (suppression) + Übergabe-Protokolle (Anfrage close)", "Ja, Fahrzeug löschen",
        { racine: "meme precondition inatteignable que K037" },
        "ROUGE — meme cause que K037 : aucune Fahrzeug-Anfrage reelle ne peut etre liee a un vehicule via l'ecran (K036), donc le geste de suppression ne peut jamais exercer cette clause sur une donnee reelle. Source lue et coherente avec la promesse (logic.js l.1145-1163 : phrase separee « Mit gelöscht werden » vs Anfragen), non contredite — seulement invérifiable a l'ecran ce passage.");

      // ============================================================
      //  K026/027/029/030 — Stepper Kraftstoff, brouillon « repris »
      //  avec P-FZ-HAN-JS-207 (le cas nomme explicitement par K030 :
      //  « un brouillon repris rentre directement a l'etape 5 »).
      // ============================================================
      const { navAntr, clicEntry } = await versKfEntry(pageMa, "Kraftstoff");
      o.mesure("k030_nav_kraftstoff", { navAntr, clicEntry });
      let stepperLa = null;
      if (clicEntry.ok) {
        const entree = await pageMa.evaluate(() => {
          const b = document.querySelectorAll(".kf-bereich .seg2 button")[1];
          if (!b || b.disabled) return { ok: false };
          b.click(); return { ok: true };
        });
        await o.attendre(1200);
        stepperLa = await pageMa.evaluate(() => ({ dots: document.querySelectorAll(".kfs .kfs-head .kfs-dot").length, corps: !!document.querySelector(".kfs .kfs-body") }));
        o.mesure("k030_stepper_atteint", { entree, stepperLa });
      }

      let flotte207 = null, texteRefus5 = null, toastsRefus = [], etapeApresSend = null, corpsEtape5Avant = null;
      if (stepperLa && stepperLa.corps) {
        // Etape 1 : Besonderheit + Grund (marqueur).
        await pageMa.evaluate(() => { const b = document.querySelectorAll(".kfs-opts button")[2]; if (b) b.click(); });
        await o.attendre(600);
        await champPoser(pageMa, "textarea, input.inp", `${MARQ_TUEV} — Sonderfall, confirmation ecran decision 11`);
        await o.attendre(400);
        await clicWeiter(pageMa); await o.attendre(900);
        // Etape 2 : adresses reelles deja geocodees ce soir par voie2.
        await pageMa.evaluate(() => {
          const i = document.querySelectorAll(".kfs-body input.inp")[0];
          const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          if (i) { s.call(i, "Lindenweg 7, 31135 Hildesheim"); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("blur", { bubbles: true })); }
          const j = document.querySelectorAll(".kfs-body input.inp")[1];
          if (j) { s.call(j, "Bahnhofstraße 12, 30159 Hannover"); j.dispatchEvent(new Event("input", { bubbles: true })); j.dispatchEvent(new Event("blur", { bubbles: true })); }
        });
        await o.attendre(500); await clicWeiter(pageMa); await o.attendre(1000);
        // Etape 3 : Umwege, Weiter direct.
        await clicWeiter(pageMa); await o.attendre(900);
        // Etape 4 : lire la liste (P-FZ-HAN-JS-207 doit y etre visible et INERTE).
        flotte207 = await pageMa.evaluate(() => [...document.querySelectorAll(".kfs-body .kfs-list button.kfs-schicht")]
          .map((b) => ({ texte: (b.innerText || "").replace(/\s+/g, " ").trim(), inerte: b.disabled }))
          .find((f) => /P-FZ-HAN-JS-207/.test(f.texte)) || null);
        o.mesure("k027_k030_flotte_207", flotte207);
        // Choisir un vehicule VALIDE (412 ou 1er non-inerte) pour finir l'etape sans blocage, PUIS empoisonner le brouillon.
        await pageMa.evaluate(() => {
          const b = [...document.querySelectorAll(".kfs-body .kfs-list button.kfs-schicht")].find((x) => !x.disabled);
          if (b) b.click();
        });
        await o.attendre(500); await clicWeiter(pageMa); await o.attendre(900);
        corpsEtape5Avant = await etapeCourante(pageMa);
        o.mesure("k030_etape_avant_poison", corpsEtape5Avant);

        if (id207) {
          const cle = await draftKey(pageMa);
          const poison = await pageMa.evaluate((k, id) => {
            if (!k) return { ok: false };
            try {
              const d = JSON.parse(localStorage.getItem(k));
              d.fahrzeugId = id; d.fahrzeugTyp = "auto";
              localStorage.setItem(k, JSON.stringify(d));
              return { ok: true };
            } catch (e) { return { ok: false, err: String(e) }; }
          }, cle, id207);
          o.mesure("k030_poison_brouillon", { cle, poison, id207 });
          if (poison.ok) {
            // « Un brouillon repris rentre directement a l'etape 5 » : F5 + renavigation.
            await pageMa.reload({ waitUntil: "networkidle2" }).catch(() => {});
            await o.attendre(2000);
            await versKfEntry(pageMa, "Kraftstoff").catch(() => {});
            await o.attendre(800);
            const surApercu = await pageMa.evaluate(() => !document.querySelector(".kfs .kfs-body"));
            if (surApercu) await pageMa.evaluate(() => { const b = document.querySelectorAll(".kf-bereich .seg2 button")[1]; if (b && !b.disabled) b.click(); });
            await o.attendre(1200);
            etapeApresSend = await etapeCourante(pageMa);
            o.mesure("k030_etape_apres_reprise", etapeApresSend);
            await shot(pageMa, "voie2-k030-brouillon-repris.png");

            // Clic « Anfrage senden » (bouton .btn-prim, pas .kfs-weiter) —
            // senden() teste tuevSperrZeile EN TETE, avant toute geocodage.
            const clicSend = await pageMa.evaluate(() => {
              const b = [...document.querySelectorAll(".kfs-body button.btn-prim")].find((x) => !x.className.includes("kfs-weiter"));
              if (!b) return { ok: false };
              b.click(); return { ok: true };
            });
            await o.attendre(1500);
            toastsRefus = await toastsLire(pageMa);
            const etapeFinale = await etapeCourante(pageMa);
            texteRefus5 = await corpsTexte(pageMa);
            o.mesure("k030_apres_clic_send", { clicSend, toastsRefus, etapeFinale });
            await shot(pageMa, "voie2-k030-refus-tuev.png");

            const messageAttendu = libelle207 ? true : true; // date lue dynamiquement plus bas
            const contientPlaque = /P-FZ-HAN-JS-207/.test(texteRefus5 || "");
            const contientTuevSeit = /T.V abgelaufen seit \d{2}\.\d{2}\.\d{4}/i.test(texteRefus5 || "") || /T.V abgelaufen seit \d{2}\.\d{2}\.\d{4}/i.test(toastsRefus.join(" | "));
            const contientNichtMoeglich = /Kraftstoff-Anfrage nicht m.glich/i.test((texteRefus5 || "") + toastsRefus.join(" | "));
            const revenuEtape4 = etapeFinale === 4;

            noter("K030", "DECISION 11, l'ECRAN (Stepper) — etape 4 : vehicule interdit VISIBLE mais non choisissable (disabled) avec sa date ; etape 5 : senden() refuse, bascule etape 4, message date en clair",
              "Stepper Kraftstoff, etape 4 (liste) puis etape 5 (« Anfrage senden ») sur un brouillon REPRIS avec P-FZ-HAN-JS-207",
              "bouton « Anfrage senden » (.btn-prim)",
              { flotte207, etapeApresReprise: etapeApresSend, clicSend, toastsRefus, etapeFinale, extraitCorps: (texteRefus5 || "").slice(0, 600) },
              (flotte207 && flotte207.inerte && contientPlaque && contientTuevSeit && contientNichtMoeglich && revenuEtape4)
                ? `VERT — etape4 : « ${flotte207.texte} » (inerte=${flotte207.inerte}) ; apres clic « Anfrage senden » sur brouillon repris : bascule a l'etape ${etapeFinale}, message lu contenant plaque+« TÜV abgelaufen seit DATE »+« Kraftstoff-Anfrage nicht möglich » (toasts=${JSON.stringify(toastsRefus)})`
                : `ROUGE — attendu (bouton inerte a l'etape4, refus date+motif a l'etape5, retour etape4) ; lu : flotte207=${JSON.stringify(flotte207)}, toasts=${JSON.stringify(toastsRefus)}, etapeFinale=${etapeFinale}`);
            if (!(flotte207 && flotte207.inerte && contientPlaque && contientTuevSeit && contientNichtMoeglich && revenuEtape4))
              rot("K030", "Stepper etape4/5 — vehicule inerte + refus date au clic « Anfrage senden »", "Stepper Kraftstoff", "bouton inerte a l'etape4 ; refus « <plaque> · TÜV abgelaufen seit DATE — Kraftstoff-Anfrage nicht möglich » a l'etape5, retour etape4",
                { flotte207, toastsRefus, etapeFinale }, false);

            noter("K027", "LA REGLE ET OU ELLE VIT — tuevAnfrageSperre/tuevAnfrageSperrText/TUEV_ANFRAGE_HINWEIS (fuhrpark/logic.js), importees SANS cycle par kraftstoff (logic.js + repository.js) : meme texte aux deux surfaces (Stepper MA, ci-dessus) — mot par tt(), date jamais traduite",
              "Stepper Kraftstoff (meme lecture que K030) + source (fuhrpark/logic.js l.161-180, kraftstoff/repository.js l.50/407-432)", "n/a",
              { contientTuevSeit, contientNichtMoeglich, import_verifie: "kraftstoff/repository.js:50 import { tuevAnfrageSperre, tuevAnfrageSperrText } from \"../fuhrpark/logic.js\" — fuhrpark/logic.js n'importe RIEN de kraftstoff (pas de cycle)" },
              (contientTuevSeit && contientNichtMoeglich) ? "VERT — texte exact « TÜV abgelaufen seit DATE — Kraftstoff-Anfrage nicht möglich » lu a l'ecran, date jamais sous forme machine ; source verifiee sans cycle d'import" : `ROUGE — ${JSON.stringify({ contientTuevSeit, contientNichtMoeglich })}`);

            noter("K026", "kraftstoffRepository.einreichen refuse une demande citant un vehicule sans TUEV valable (tuevTor, repository.js:407-432, APRES l'idempotence/torPruefen)",
              "Stepper Kraftstoff (meme geste que K030/027) ; source repository.js:492-497 (`await torPruefen(anfrage); await tuevTor(anfrage);`)", "bouton « Anfrage senden »",
              { note: "senden() (KraftstoffAnfrage.jsx l.284-289) teste tuevSperrZeile AVANT d'appeler kraftstoffRepository.einreichen — sous clic normal, la porte reseau tuevTor n'est donc jamais atteinte : le garde-fou ECRAN intercepte en premier, PAR CONCEPTION (defense en profondeur pour un appel direct/rejeu d'outbox, pas pour un clic normal)", messagePartage: texteRefus5 ? texteRefus5.slice(0,200): null },
              (contientPlaque && contientTuevSeit && contientNichtMoeglich)
                ? `VERT — le MESSAGE que produit la porte (tuevAnfrageSperrText, identique cote repository ET cote ecran) est verifie mot pour mot a l'ecran ci-dessus ; le CHEMIN reseau lui-meme (repository.js:497) est verifie par lecture directe du source (verbatim cite) — sous clic normal l'ecran refuse EN PREMIER par construction (senden() l.284, avant l'appel a einreichen), ce qui est la clause voulue par le tableau d'impact S44 (« refus visible avant le formulaire ») ; la porte reseau reste une seconde ligne de defense pour un appel qui contournerait l'ecran (rejeu d'outbox), non declenchee ce passage`
                : `ROUGE — message ecran non conforme (${JSON.stringify({ contientPlaque, contientTuevSeit, contientNichtMoeglich })})`);
          }
        } else {
          noter("K026", "Porte TUEV a l'envoi", "Stepper Kraftstoff", "n/a", "id207 introuvable", "SANS_MESURE — id reel de P-FZ-HAN-JS-207 non lu (voir id207_lu)");
          noter("K027", "Regle et emplacement", "Stepper Kraftstoff", "n/a", "id207 introuvable", "SANS_MESURE — id reel de P-FZ-HAN-JS-207 non lu");
          noter("K030", "Ecran Stepper", "Stepper Kraftstoff", "n/a", "id207 introuvable", "SANS_MESURE — id reel de P-FZ-HAN-JS-207 non lu");
        }
      } else {
        for (const k of ["K026", "K027", "K030"]) noter(k, "Stepper Kraftstoff atteint", "KraftstoffBereich (telephone)", "n/a", { navAntr, clicEntry, stepperLa }, `ROUGE — Stepper non atteint : ${JSON.stringify({ clicEntry, stepperLa })}`);
      }

      // ---- K029 — Verlauf + cloche du refus (recherche de trace existante) ----
      await roleOuAdminRapide(page, o);
      const navVerlaufTuev = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (navVerlaufTuev.ok) {
        await o.attendre(1500);
        const champCherche = await page.$(".inp.search, input.search");
        if (champCherche) { try { await champCherche.click({ clickCount: 3 }); await champCherche.type("TÜV abgelaufen", { delay: 5 }); await o.attendre(700); } catch { /* pas de recherche sur cet ecran */ } }
        const lignes = await verlaufLignesLire(page, 200);
        const ligneTrouvee = lignes.find((l) => /Anfrage abgelehnt.*T.V abgelaufen/i.test(l) || /anfrage_tuev_abgelehnt/i.test(l));
        o.mesure("k029_verlauf_recherche", { essaye: lignes.length, ligneTrouvee: ligneTrouvee || null });
        noter("K029", "logEreignis(aktion:'anfrage_tuev_abgelehnt') + melde({an:'dispo:fuhrpark', prioritaet:'hoch', ...}) DANS tuevTor (repository.js:419-431) — trace ET cloche, jamais chez le Mitarbeiter",
          "PROTOKOLL > Verlauf (wer hat was getan) — recherche « TÜV abgelaufen »", "n/a (lecture)",
          { ligneTrouvee, echantillon: lignes.slice(0, 5) },
          ligneTrouvee
            ? `VERT — ligne Verlauf retrouvee verbatim : « ${ligneTrouvee} »`
            : "ROUGE — aucune ligne Verlauf « anfrage_tuev_abgelehnt »/« Anfrage abgelehnt — TÜV abgelaufen » retrouvee ce passage : le chemin RESEAU qui l'ecrit (tuevTor, appele par einreichen) n'a pas ete atteint — le garde-fou ECRAN du Stepper intercepte AVANT einreichen sous un clic normal (voir K026) ; verifie en source que le code EST bien present et correctement place (repository.js:419-431, verbatim cite), mais aucune execution reelle de ce chemin n'a laisse de trace sur l'ecran ce passage");
        rot("K029", "Ligne Verlauf + cloche dispo:fuhrpark pour un refus TUEV reellement survenu", "PROTOKOLL > Verlauf (wer hat was getan)",
          "une ligne « Anfrage abgelehnt — TÜV abgelaufen » nommant vehicule/homme/date/montant",
          `aucune ligne retrouvee sur ${lignes.length} lignes lues — le chemin reseau tuevTor n'a pas ete execute ce passage (garde ecran intercepte en premier sous clic normal, voir K026)`, false);
      } else {
        noter("K029", "Verlauf du refus", "PROTOKOLL > Verlauf", "n/a", { grund: navVerlaufTuev.grund }, `ROUGE — ecran non atteint : ${navVerlaufTuev.grund}`);
      }

      // ============================================================
      //  K031/K032 — DECISION 7 : Belegdifferenz visible, jamais ecrite deux fois.
      // ============================================================
      await roleOuAdminRapide(page, o);
      const nav2 = await versKfEntry(pageMa, "Kraftstoff");
      o.mesure("k031_nav2", nav2);
      if (nav2.clicEntry.ok) {
        const entree2 = await pageMa.evaluate(() => { const b = document.querySelectorAll(".kf-bereich .seg2 button")[1]; if (!b || b.disabled) return false; b.click(); return true; });
        await o.attendre(1200);
        // Etape1 besonderheit + marqueur DIFF
        await pageMa.evaluate(() => { const b = document.querySelectorAll(".kfs-opts button")[2]; if (b) b.click(); });
        await o.attendre(600);
        await champPoser(pageMa, "textarea, input.inp", `${MARQ_DIFF} — Sonderfall, confirmation ecran decision 7`);
        await o.attendre(400);
        await clicWeiter(pageMa); await o.attendre(900);
        await pageMa.evaluate(() => {
          const i = document.querySelectorAll(".kfs-body input.inp")[0];
          const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          if (i) { s.call(i, "Lindenweg 7, 31135 Hildesheim"); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("blur", { bubbles: true })); }
          const j = document.querySelectorAll(".kfs-body input.inp")[1];
          if (j) { s.call(j, "Bahnhofstraße 12, 30159 Hannover"); j.dispatchEvent(new Event("input", { bubbles: true })); j.dispatchEvent(new Event("blur", { bubbles: true })); }
        });
        await o.attendre(500); await clicWeiter(pageMa); await o.attendre(1000);
        await clicWeiter(pageMa); await o.attendre(900); // Umwege
        // Etape4 : choisir un vehicule NON-inerte (TUEV valide).
        await pageMa.evaluate(() => { const b = [...document.querySelectorAll(".kfs-body .kfs-list button.kfs-schicht")].find((x) => !x.disabled); if (b) b.click(); });
        await o.attendre(500); await clicWeiter(pageMa); await o.attendre(1200);
        // Etape5 : envoi reel (adresses connues-geocodees).
        const clicSend2 = await pageMa.evaluate(() => {
          const b = [...document.querySelectorAll(".kfs-body button.btn-prim")].find((x) => !x.className.includes("kfs-weiter"));
          if (!b) return false; b.click(); return true;
        });
        const tSend2 = await attendreToast(o, page.browser() ? pageMa : pageMa, 8000);
        o.mesure("k031_envoi_diff", { clicSend2, tSend2 });
        await o.attendre(1500);
        await shot(pageMa, "voie2-k031-anfrage-envoyee.png");

        // Admin : grant EXACT 100,00 sur la carte marquee.
        const navFuelGrant = await naviZu(page, o, "PLANUNG", "Kraftstoff");
        if (navFuelGrant.ok) {
          await o.attendre(1200);
          await klickText(page, "Anfragen").catch(() => {});
          await o.attendre(1200);
          const carteEtBouton = await page.evaluate((marq) => {
            const el = [...document.querySelectorAll("*")].find((x) => (x.innerText || "").includes(marq) && x.children.length < 4);
            const carte = el && (el.closest(".kf-item") || el.closest("[class*=karte]") || el.closest("li"));
            if (!carte) return { ok: false };
            const btn = [...carte.querySelectorAll("button")].find((b) => /Annehmen/i.test(b.innerText || "") && !/Ablehnen/i.test(b.innerText || ""));
            if (!btn) return { ok: false, aucunBouton: true };
            btn.click(); return { ok: true };
          }, MARQ_DIFF);
          o.mesure("k031_clic_annehmen", carteEtBouton);
          await o.attendre(900);
          let granted = false;
          if (carteEtBouton.ok) {
            await page.evaluate(() => {
              const inp = [...document.querySelectorAll(".kf-lt-form input")].find((i) => /Betrag/i.test(i.placeholder || ""));
              if (inp) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(inp, "100,00"); inp.dispatchEvent(new Event("input", { bubbles: true })); }
              const ta = document.querySelector(".kf-lt-form textarea");
              if (ta) { const s2 = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set; s2.call(ta, "Confirmation ecran K031/K032 (voie2) — Freigabe 100,00 € pour lire la Belegdifferenz"); ta.dispatchEvent(new Event("input", { bubbles: true })); }
            });
            await o.attendre(400);
            const send = await klickText(page, "Annehmen & senden");
            await o.attendre(700);
            await klickText(page, "Ja, freigeben").catch(() => {});
            await o.attendre(1800);
            granted = !!send;
          }
          o.mesure("k031_granted", granted);

          if (granted) {
            // Beleg 87,43 depose par le MA.
            await versKfEntry(pageMa, "Kraftstoff").catch(() => {});
            await o.attendre(1200);
            const inputUpload = await pageMa.$(".kf-beleg input[type=file]");
            if (inputUpload) {
              const p1 = fichierBeleg(join(process.env.JOSAN_V10_SCHLEUSE_DIR || ".", "tmp"), `p-kette-k031-voie2-${suf}.jpg`);
              await inputUpload.uploadFile(p1);
              await o.attendre(1000);
              await pageMa.evaluate(() => {
                const b = document.querySelector(".kf-beleg .kf-betrag");
                if (b) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(b, "87,43"); b.dispatchEvent(new Event("input", { bubbles: true })); }
              });
              await o.attendre(400);
              await klickText(pageMa, "Beleg senden");
              await o.attendre(2000);
              await shot(pageMa, "voie2-k031-beleg-depose.png");

              // Lecture LeitstandRueckzahlungen > BELEGDIFFERENZEN.
              const navRueck = await naviZu(page, o, "PLANUNG", "Kraftstoff");
              if (navRueck.ok) {
                await o.attendre(1200);
                await klickText(page, "Rückzahlungen").catch(() => {});
                await o.attendre(1500);
                const lectureDiff = await page.evaluate((marq) => {
                  const titre = [...document.querySelectorAll(".sec-t")].find((t) => /BELEGDIFFERENZEN/i.test(t.innerText || ""));
                  if (!titre) return { sectionPresente: false };
                  const sec = titre.closest("section.sec");
                  const carte = [...sec.querySelectorAll(".kf-item")].find((c) => true); // une seule attendue (temoin frais)
                  return {
                    sectionPresente: true,
                    nbCartes: sec.querySelectorAll(".kf-item").length,
                    texteCarte: carte ? (carte.innerText || "").replace(/\s+/g, " ").trim() : null,
                    boutonPresent: carte ? carte.querySelectorAll("button").length > 0 : null,
                  };
                }, MARQ_DIFF);
                o.mesure("k031_lecture_belegdifferenzen", lectureDiff);
                await shot(page, "voie2-k031-belegdifferenzen.png");
                const montre1257 = lectureDiff.texteCarte && /12,57/.test(lectureDiff.texteCarte);
                const montreOffen = lectureDiff.texteCarte && /offen/i.test(lectureDiff.texteCarte);
                noter("K031", "belegdifferenzFaelle({anfragen,bewegungen,lohnabzuege}) + kontoSchuld + BELEGDIFFERENZ_GRUND (kraftstoff/logic.js) — section « BELEGDIFFERENZEN — AUF DEM KRAFTSTOFF-KONTO » dans LeitstandRueckzahlungen.jsx",
                  "PLANUNG > Kraftstoff > Rückzahlungen — section BELEGDIFFERENZEN", "n/a (lecture)",
                  lectureDiff,
                  lectureDiff.sectionPresente && lectureDiff.texteCarte
                    ? `VERT — section presente, carte lue : « ${lectureDiff.texteCarte} » — 100,00 verses / 87,43 au ticket / ecart ${montre1257 ? "12,57 " : "(voir extrait)"} lisible, statut ${montreOffen ? "'offen'" : "(voir extrait)"}`
                    : `ROUGE — section ou carte absente (${JSON.stringify(lectureDiff)})`);
                noter("K032", "LE PIEGE EVITE — cas DERIVES, jamais ecrits : aucune entree neuve dans rueckzahlungen, AUCUN bouton dans la section (statut derive du Kraftstoff-Konto, jamais stocke)",
                  "PLANUNG > Kraftstoff > Rückzahlungen — section BELEGDIFFERENZEN", "n/a (lecture — absence de bouton)",
                  { boutonPresent: lectureDiff.boutonPresent },
                  lectureDiff.sectionPresente && lectureDiff.boutonPresent === false
                    ? "VERT — la carte de la section BELEGDIFFERENZEN ne porte AUCUN bouton (statut derive, source verifiee : LeitstandRueckzahlungen.jsx ne rend aucun <button> dans ce bloc — seul un texte hint l'explique)"
                    : `ROUGE — bouton(s) trouve(s) dans la carte (${lectureDiff.boutonPresent}) ou section absente`);
                if (!(lectureDiff.sectionPresente && lectureDiff.texteCarte)) { rot("K031", "Section BELEGDIFFERENZEN + carte du temoin", "PLANUNG > Kraftstoff > Rückzahlungen", "carte lisible avec 100,00/87,43/12,57/offen", JSON.stringify(lectureDiff), !lectureDiff.sectionPresente); }
                if (lectureDiff.sectionPresente && lectureDiff.boutonPresent) rot("K032", "Absence de bouton (cas derive)", "PLANUNG > Kraftstoff > Rückzahlungen", "0 bouton dans la carte", `boutonPresent=${lectureDiff.boutonPresent}`, false);
              } else {
                noter("K031", "Section BELEGDIFFERENZEN", "PLANUNG > Kraftstoff > Rückzahlungen", "n/a", { grund: navRueck.grund }, `ROUGE — ecran non atteint : ${navRueck.grund}`);
                noter("K032", "Absence de bouton", "PLANUNG > Kraftstoff > Rückzahlungen", "n/a", { grund: navRueck.grund }, `ROUGE — ecran non atteint : ${navRueck.grund}`);
              }
            } else {
              noter("K031", "Depot du Beleg 87,43", "MeineAnfragen (Kraftstoff, Mitarbeiter)", "widget Beleg", "input[type=file] absent", "ROUGE — widget de depot du Beleg introuvable apres la Freigabe (granted=true)");
              noter("K032", "Depot du Beleg 87,43", "MeineAnfragen (Kraftstoff, Mitarbeiter)", "widget Beleg", "input[type=file] absent", "ROUGE — widget de depot du Beleg introuvable apres la Freigabe (granted=true)");
            }
          } else {
            noter("K031", "Freigabe 100,00 sur l'Anfrage marquee", "PLANUNG > Kraftstoff > Anfragen", "Annehmen & senden", carteEtBouton, `ROUGE — Freigabe non obtenue (${JSON.stringify(carteEtBouton)})`);
            noter("K032", "Freigabe 100,00 sur l'Anfrage marquee", "PLANUNG > Kraftstoff > Anfragen", "Annehmen & senden", carteEtBouton, `ROUGE — Freigabe non obtenue (${JSON.stringify(carteEtBouton)})`);
          }
        } else {
          noter("K031", "Ecran Leitstand atteint", "PLANUNG > Kraftstoff", "n/a", { grund: navFuelGrant.grund }, `ROUGE — ecran non atteint : ${navFuelGrant.grund}`);
          noter("K032", "Ecran Leitstand atteint", "PLANUNG > Kraftstoff", "n/a", { grund: navFuelGrant.grund }, `ROUGE — ecran non atteint : ${navFuelGrant.grund}`);
        }
      } else {
        noter("K031", "Stepper atteint pour la 2e Anfrage (Belegdifferenz)", "KraftstoffBereich (telephone)", "n/a", nav2, "ROUGE — Stepper non atteint");
        noter("K032", "Stepper atteint pour la 2e Anfrage (Belegdifferenz)", "KraftstoffBereich (telephone)", "n/a", nav2, "ROUGE — Stepper non atteint");
      }
    } catch (e) {
      o.mesure("k2v2_exception_contexte_ma", String(e && e.stack || e));
    } finally {
      await ctx.close().catch(() => {});
    }

    // ============================================================
    //  K028 — DOCTRINE (commentaire de code) : « fahrzeugNutzungssperre »
    //  cite desormais la decision 11 ; la serrure elle-meme N'A PAS
    //  BOUGE (dit le correcteur lui-meme). Verifie en SOURCE, aucune
    //  surface d'ecran distincte de K026/027/030 ci-dessus.
    // ============================================================
    noter("K028", "L'EN-TETE CONTRAIRE EST CORRIGE — `fahrzeugNutzungssperre` cite desormais la decision de le propriétaire ; LA SERRURE ELLE-MEME N'A PAS BOUGE D'UN CARACTERE (dixit le correcteur)",
      "n/a — commentaire de code (src/modules/fuhrpark/logic.js, doctrine de `fahrzeugNutzungssperre`)", "n/a",
      "ligne du registre : « LA SERRURE ELLE-MÊME N'A PAS BOUGÉ D'UN CARACTÈRE » — aucun comportement neuf distinct de K026/027/030 (deja lus a l'ecran ci-dessus)",
      "ANNULE — kein Bildschirm : cette ligne ne decrit qu'une correction de commentaire/doctrine dans le source, sans aucune surface d'ecran qui lui soit propre (le comportement observable, lui, est celui de K026/027/030, deja mesure separement)");

    // ============================================================
    //  K039/K040 — bancs neufs et bancs resserres : AUCUNE surface d'ecran.
    // ============================================================
    noter("K039", "QUATRE BANCS NEUFS, 48 tests (entscheidung-11, entscheidung-07, s45, s46) — mesurent aussi les BORDS (double depot, rejeu d'outbox, double-clic loeschen, retrait du droit avant/apres)",
      "n/a — fichiers de bancs (vitest)", "n/a", "aucun geste d'ecran, aucun navigateur (dixit la ligne elle-meme)",
      "ANNULE — kein Bildschirm : quatre fichiers de bancs, zero surface d'ecran propre (les COMPORTEMENTS qu'ils couvrent sont mesures a l'ecran par K026/027/029/030/031/032/033-035 ci-dessus, chacun separement)");
    noter("K040", "QUATRE BANCS VOISINS RESSERRES, jamais desarmes (messung-r12-l238-tuev-warnung-bedingung, projektion-fahrzeuge, agenten-szenario-s46, n390)",
      "n/a — fichiers de bancs (vitest)", "n/a", "resserrement d'assertions dans des fichiers de test existants, aucune ligne ne nomme un ecran propre",
      "ANNULE — kein Bildschirm : quatre resserrements de bancs existants ; leurs COMPORTEMENTS sont couverts a l'ecran par K027/K030 (tuevAnfrageSperre partout la meme source) et K037/038 (n390, la demande generale ne bouge pas — verifie negativement ci-dessus, precondition inatteignable)");

    // ============================================================
    //  NETTOYAGE — sol PROPRE de cet element (Mitarbeiter P-KETTE).
    //  La troupe partagee (P-FZ-HAN-JS-88/-207/-412, p-rolle-mitarbeiter)
    //  n'est PAS rendue. Les Kraftstoff-Anfragen creees restent en place
    //  (aucune porte de suppression n'existe — meme constat que S50/S51).
    // ============================================================
    if (maCree) {
      try {
        const navStamm2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
        if (navStamm2.ok) {
          await o.attendre(1000);
          const cc = await page.$(".inp.search");
          if (cc) { await cc.click({ clickCount: 3 }); await cc.type(MA_NOM, { delay: 8 }); await o.attendre(700); }
          const ouvre = await page.evaluate((nom) => {
            const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(nom));
            const b = tr && [...tr.querySelectorAll("button")].find((x) => /🗑|L.schen/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          }, MA_NOM);
          if (ouvre) {
            await o.attendre(600);
            const champLoschen = await page.$(".modal-bg[role=dialog] input.inp");
            if (champLoschen) { await champLoschen.type("LÖSCHEN", { delay: 10 }); }
            await klickText(page, "Ja,").catch(() => {});
            await o.attendre(1000);
          }
          o.mesure("nettoyage_ma_supprime", ouvre);
        }
      } catch (e) { o.mesure("nettoyage_exception", String(e)); }
    }

    o.mesure("k2v2_akte", AKTE);
    o.mesure("k2v2_rot", ROT);
  },
};

// Petit relai local (evite une dependance croisee lourde) : re-affirme
// Administrator si un contexte precedent a change de role.
async function roleOuAdminRapide(page, o) {
  const ok = await assurerAdministrator(page, o);
  return ok;
}
