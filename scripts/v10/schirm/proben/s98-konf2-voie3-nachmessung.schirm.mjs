// ============================================================
//  06.09.2026 — S98, SONDE CORRIGÉE PAR LE CORRECTEUR (banc :
//  src/modules/unterkunft/__tests__/agenten-konf2-S98-die-warnung-erreicht-
//  den-mann-der-drueckt.test.js).
//
//  POURQUOI UNE SONDE DE PLUS. La confirmation (S98.confirm.json, voie 3) a
//  rendu ROUGE repariert[1]+[2] sur « toast lu vide, 2 fois ». Deux causes,
//  toutes deux réparées AILLEURS qu'ici — la sonde n'était fausse qu'en
//  partie :
//
//    ① INSTRUMENT (faux rouge) — l'ancienne sonde lisait
//       `document.querySelector(".toast, [class*=toast]")` UNE SEULE FOIS,
//       1600 ms après le clic. Ce sélecteur attrape TROIS choses (le
//       conteneur `.toasts`, qui contient « toast » ; le bandeau d'accueil
//       `.wtoast` ; le toast lui-même) et rend la PREMIÈRE du DOM — le
//       conteneur, vide tant que le toast n'est pas né. Or le toast ne naît
//       qu'APRÈS l'aller-retour Supabase du geste (séjour + 2 lignes de
//       Verlauf + 2 cloches + invalidation) : sur la base réelle, bien
//       au-delà de 1600 ms. On ATTEND désormais le repère, on ne le
//       photographie plus au hasard.
//
//    ② ÉCRAN (vrai défaut, réparé) — tous les toasts vivaient 2600 ms, le
//       « Gespeichert ✓ » comme l'avertissement de cinq nuits. `TOAST_MS`
//       (legacy/App.jsx) donne désormais 7 s au `warn` et 9 s à l'`err`, et
//       chaque toast porte `data-testid="toast"` + `data-typ`.
//
//  ET LA LANGUE (repariert[4]) SE LIT SANS RIEN BASCULER. La bascule
//  `select.lang-sel` écrit un état GLOBAL partagé par tous les comptes —
//  elle a mis toute la maison en français le 06.09 à 04 h (correctif
//  `zz-revert-langue-globale-voie3`). On ne la touche plus. La phrase ne
//  contient plus qu'UN mot (`Bett`), traduit dans les six langues au
//  catalogue ; le banc ②b le joue dans les six. Ce qui se mesure ICI est
//  donc la FORME de la phrase : ⚠ · Bett · le lit · ×N · les nuits
//  COMMUNES · le nom — et aucun autre mot allemand.
//
//  Objets : uniquement P-KETTE. Aucun des 66 réels. Règle 15 : le second
//  séjour est ÉCRIT, jamais refusé — la sonde ne cherche aucun refus.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const MARQUE = "P-KETTE-S98K2";
const LIT = "B3";
const VON1 = "2026-11-02", BIS1 = "2026-11-08";
const VON2 = "2026-11-04", BIS2 = "2026-11-06";   // nuits communes : 04 → 06

/** LE REPÈRE, ATTENDU — jamais photographié au hasard. Rend le premier
 *  toast non vide vu dans la fenêtre, avec son type et le délai réel : ce
 *  délai est lui-même une mesure (il dit combien de temps la porte a pris). */
const attendreToast = async (page, msMax = 20000) => {
  const t0 = Date.now();
  for (;;) {
    const vu = await page.evaluate(() => {
      const n = [...document.querySelectorAll('[data-testid="toast"]')];
      const d = n[n.length - 1];
      return d ? { texte: (d.innerText || "").trim(), typ: d.getAttribute("data-typ") || "" } : null;
    });
    if (vu && vu.texte) return { ...vu, apresMs: Date.now() - t0 };
    if (Date.now() - t0 > msMax) return { texte: "", typ: "", apresMs: Date.now() - t0, expire: true };
    await new Promise((r) => setTimeout(r, 200));
  }
};

const remplir = (page, label, val) => page.evaluate((lib, v) => {
  const labels = [...document.querySelectorAll("label")]
    .filter((x) => (x.textContent || "").trim().replace(/\s+/g, " ").startsWith(lib));
  const lab = labels[labels.length - 1];
  const c = lab && lab.querySelector("input, select");
  if (!c) return { ok: false, nbLabels: labels.length };
  const proto = c.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(c, v);
  c.dispatchEvent(new Event("input", { bubbles: true }));
  c.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, relu: c.value };
}, label, val);

const litWaehlen = (page, lit) => page.evaluate((l) => {
  const sels = [...document.querySelectorAll('select[data-testid^="uk-bett-"]')];
  const sel = sels[sels.length - 1];
  if (!sel) return { ok: false, motif: "aucun sélecteur de lit" };
  const opt = [...sel.options].find((o) => new RegExp(`\\b${l}\\b`).test(o.textContent));
  if (!opt) return { ok: false, options: [...sel.options].map((o) => o.textContent) };
  Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, lit);

const ouvrirFormulaire = (page) => page.evaluate(() => {
  const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
  const b = carte && [...carte.querySelectorAll("button")].find((x) => /Einquartieren/i.test(x.innerText || ""));
  if (!b) return { ok: false, carte: !!carte };
  b.scrollIntoView({ block: "center" }); b.click();
  return { ok: true };
});

const soumettre = (page) => page.evaluate(() => {
  const cand = [...document.querySelectorAll("button")].filter((b) => /Einquartieren/i.test(b.innerText || ""));
  const b = cand[cand.length - 1];
  if (!b) return { ok: false };
  b.scrollIntoView({ block: "center" }); b.click();
  return { ok: true, nb: cand.length };
});

/** La phrase porte-t-elle un mot qui n'est pas de la donnée ? Tout ce qui
 *  n'est ni un nom P-KETTE, ni une date, ni un lit, ni une marque (⚠ ×N ·)
 *  doit être « Bett » — et rien d'autre. */
const motsHorsDonnee = (phrase) => (phrase || "")
  .replace(/P-KETTE[-A-Z0-9]*/gi, " ")
  .replace(/\d{4}-\d{2}-\d{2}/g, " ")
  .replace(/[⚠·×…—–\-0-9]/g, " ")
  .replace(/\bB\d+\b/g, " ")
  .split(/\s+/).filter(Boolean);

export const probe = {
  nom: "s98-konf2-voie3-nachmessung",
  braucht: "sitzung",
  origine: "S98 · sonde corrigée (attente du repère data-testid=toast, forme de la phrase) — repariert[1][2][4]",
  joue: async (page, o) => {
    const AKTE = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s98k2_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "rôle Administrator actif");

    const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    if (!nav.ok) {
      AKTE.push({ akt: "Navigation Unterkunft", bildschirm: "Unterkunft", knopf: "n/a",
        gelesen: JSON.stringify(nav), verdikt: "SANS_MESURE — " + nav.grund });
      o.mesure("s98k2_akte", AKTE); return;
    }
    await o.attendre(1600);
    await klickText(page, "Unterkünfte");
    await o.attendre(1300);

    // ---- 1er séjour : le lit est libre, la maison ne dit rien ----------
    const o1 = await ouvrirFormulaire(page);
    await o.attendre(900);
    const r1 = await remplir(page, "Name (frei", `${MARQUE}-EINS`);
    await remplir(page, "von", VON1);
    await remplir(page, "bis", BIS1);
    const l1 = await litWaehlen(page, LIT);
    const s1 = await soumettre(page);
    const t1 = await attendreToast(page);
    AKTE.push({
      akt: "1er séjour sur un lit LIBRE — le bruit tuerait l'alerte : le toast doit rester neutre",
      bildschirm: "Unterkunft > Unterkünfte, carte P-UK-HAUS-ROSSDORF",
      knopf: "Einquartieren",
      gelesen: JSON.stringify({ o1, r1, l1, s1, toast: t1 }),
      verdikt: (t1.texte && t1.typ !== "warn") ? "VERT — toast neutre, aucun conflit annoncé"
        : (t1.expire ? "ROUGE — aucun toast en 20 s" : `A CLARIFIER — typ=${t1.typ}`),
    });

    // ---- 2e séjour : MÊME lit, nuits qui chevauchent ------------------
    await o.attendre(700);
    const o2 = await ouvrirFormulaire(page);
    await o.attendre(900);
    const r2 = await remplir(page, "Name (frei", `${MARQUE}-ZWEI`);
    await remplir(page, "von", VON2);
    await remplir(page, "bis", BIS2);
    const l2 = await litWaehlen(page, LIT);
    const s2 = await soumettre(page);
    const t2 = await attendreToast(page);

    const ditLeLit = new RegExp(`\\b${LIT}\\b`).test(t2.texte);
    const ditLesNuits = t2.texte.includes(VON2) && t2.texte.includes(BIS2);
    const ditQui = /P-KETTE-S98K2-EINS/.test(t2.texte);
    AKTE.push({
      akt: "repariert[1]+[2] — le 2e geste sur le MÊME lit annonce bett_doppelt et le DIT (toast warn nommant lit, nuits communes, occupant)",
      bildschirm: "Unterkunft > Unterkünfte, formulaire Einquartieren",
      knopf: "Einquartieren (2e occupant, même lit)",
      gelesen: `toast="${t2.texte}" · typ=${t2.typ} · vu après ${t2.apresMs} ms`,
      verdikt: (t2.texte && t2.typ === "warn" && ditLeLit && ditLesNuits && ditQui)
        ? "VERT — avertissement distinct, nommant le lit, les nuits communes et qui dort déjà là"
        : (t2.expire ? "ROUGE — aucun toast en 20 s après le 2e geste"
          : `ROUGE — toast="${t2.texte}" typ=${t2.typ} (lit=${ditLeLit} nuits=${ditLesNuits} qui=${ditQui})`),
    });

    // ---- repariert[4] : la FORME de la phrase, sans rien basculer -----
    const hors = motsHorsDonnee(t2.texte);
    AKTE.push({
      akt: "repariert[4] — la phrase de l'écran ne porte plus de mot allemand hors « Bett » (traduit six fois au catalogue ; banc ②b). Aucune bascule de langue : le sélecteur écrit un état GLOBAL (incident du 06.09, correctif zz-revert-langue-globale-voie3)",
      bildschirm: "Unterkunft > Unterkünfte",
      knopf: "n/a (texte du toast)",
      gelesen: `mots hors donnée = ${JSON.stringify(hors)}`,
      verdikt: (hors.length === 1 && /^Bett$/i.test(hors[0]))
        ? "VERT — un seul mot, et il est au catalogue dans les six langues"
        : `ROUGE — mots non traduisibles restants : ${JSON.stringify(hors)}`,
    });

    // ---- ce qui survit au toast : la colonne 🛏 et son infobulle -------
    await o.attendre(800);
    const lignes = await page.evaluate(() => {
      const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
      if (!carte) return null;
      return [...carte.querySelectorAll('[data-testid^="uk-bett-zeile-"]')]
        .map((e) => ({ texte: (e.innerText || "").trim(), titre: (e.querySelector("[title]") || {}).title || null }));
    });
    const dbl = (lignes || []).filter((l) => /⚠/.test(l.texte));
    AKTE.push({
      akt: "repariert[3] — la colonne 🛏 Bett et sa puce ⚠ survivent au toast (F5 compris) ; l'infobulle porte la phrase entière",
      bildschirm: "Unterkunft > Unterkünfte, carte P-UK-HAUS-ROSSDORF",
      knopf: "n/a",
      gelesen: JSON.stringify(lignes),
      verdikt: dbl.length >= 2 ? "VERT — les deux occupants du lit portent la puce"
        : `ROUGE — ${dbl.length} puce(s) ⚠ pour ${LIT}`,
    });

    await page.screenshot({ path: "s98-konf2-nachmessung.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    o.mesure("s98k2_toast", { premier: t1, second: t2, horsDonnee: hors, lignes });
    o.mesure("s98k2_akte", AKTE);
  },
};
