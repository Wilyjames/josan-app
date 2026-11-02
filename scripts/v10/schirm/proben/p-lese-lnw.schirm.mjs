// ============================================================
//  01.10.2026 — P-LESE · LIRE CE QUE LE SEMIS A POSE, SANS RIEN ECRIRE.
//
//  POURQUOI. La sonde M1 rend « sans mesure » : aucune Mappe ne porte de
//  document AUJOURD HUI. La fenetre 2 a lu la condition exacte dans
//  `dokumenteDerSchicht` : il faut (a) une personne avec une Schicht du jour
//  sur un bloc, (b) un document dont `baustelle` vaut `<weekTag>|<block>` de
//  ce bloc, (c) un Zeitraum qui COUVRE ce jour. Deduire laquelle manque
//  serait la cinquieme deduction du jour ; on LIT.
//
//  CE QU ELLE LIT, ET RIEN D AUTRE : l en-tete du document seme (Zeitraum,
//  Baustelle, etat) et le Kasten du Wochenplan de la semaine courante, bloc
//  par bloc, pour savoir qui a une Schicht le jour meme. Elle ne clique que
//  pour OUVRIR et pour FERMER. Aucune porte d ecriture n est appelee.
//
//  Usage :
//    JOSAN_V10_SCHIRM_RAPPORT=LESE-LNW.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre p-lese-lnw
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";

async function zuView(page, o, view) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (v) => {
    let b = document.querySelector(`.side-nav [data-view="${v}"]`);
    if (!b) {
      for (const h of document.querySelectorAll(".side-nav .side-grp:not(.mvs-grp) .side-grp-h")) {
        const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
        if (!items || items.getClientRects().length === 0) h.click();
      }
      b = document.querySelector(`.side-nav [data-view="${v}"]`);
      if (!b) return { ok: false, vues: [...document.querySelectorAll(".side-nav [data-view]")].map((x) => x.getAttribute("data-view")) };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, view);
  if (r.ok) await o.attendre(2600);
  return r;
}

async function klickText(page, o, motifs, dans = null) {
  const r = await evaluateGeduldig(page, (m, sel) => {
    const racine = sel ? document.querySelector(sel) : document;
    if (!racine) return { ok: false, grund: `conteneur « ${sel} » absent` };
    const re = new RegExp(m, "i");
    const b = [...racine.querySelectorAll("button, summary")]
      .find((x) => re.test((x.textContent || "").replace(/\s+/g, " ").trim()) && !x.disabled);
    if (!b) return { ok: false, grund: `aucun bouton actif qui porte ${m}` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, texte: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
  }, motifs, dans);
  if (r.ok) await o.attendre(2400);
  return r;
}

const txt = (s) => String(s || "").replace(/\s+/g, " ").trim();

export const probe = {
  nom: "p-lese-lnw",
  braucht: "sitzung",
  origine: "lecture seule : le Zeitraum et la Baustelle du document seme, et qui a une Schicht AUJOURD HUI sur ce bloc (condition de dokumenteDerSchicht lue par la fenetre 2)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif");

    // ---- 1. le document seme : son en-tete ------------------------------
    const nav = await zuView(page, o, "ln");
    o.ok(nav.ok, "l ecran « Leistungsnachweise » se rend");
    if (!nav.ok) return;
    const volet = await klickText(page, o, "LNW-Vorbereitung|LNW preparation|Préparation LNW");
    o.ok(volet.ok, "le volet LNW-Vorbereitung s ouvre");
    if (!volet.ok) return;
    await o.attendre(2000);

    const mis = await page.evaluate(() => {
      const s = document.querySelector('[data-anker="lnw.baustelle-waehlen"]');
      if (!s) return { ok: false, grund: "pas de choix de Baustelle" };
      const opt = [...s.options].find((x) => /VT2609-B01/.test(x.textContent || ""));
      if (!opt) return { ok: false, grund: "B01 absent", options: [...s.options].map((x) => (x.textContent || "").trim().slice(0, 50)).slice(0, 8) };
      s.value = opt.value; s.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, option: (opt.textContent || "").trim(), valeur: opt.value };
    });
    o.mesure("lese_b01", mis);
    o.ok(mis.ok, `la Baustelle B01 est choisie${mis.ok ? ` (valeur du selecteur : ${mis.valeur})` : ` — ${mis.grund}`}`);
    if (!mis.ok) return;
    await o.attendre(2200);

    const oeffnen = await klickText(page, o, "^Öffnen$|^Ouvrir$|^Open$", '[data-anker="lnw.schirm"]');
    o.ok(oeffnen.ok, `le document seme s ouvre${oeffnen.ok ? "" : ` — ${oeffnen.grund}`}`);
    if (!oeffnen.ok) return;
    await o.attendre(2600);

    const kopf = await page.evaluate(() => {
      const t = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || null;
      const k = document.querySelector('[data-anker="dokument.kopf"]');
      const schirm = document.querySelector('[data-anker="dokument.schirm"]');
      return {
        kopf_la: !!k, kopf: t(k) && t(k).slice(0, 600),
        schirm_attrs: schirm ? Object.fromEntries([...schirm.attributes].filter((a) => a.name.startsWith("data-")).map((a) => [a.name, a.value])) : null,
        dimensionen: t(document.querySelector('[data-anker="dokument.dimensionen"]')),
        synthese: t(document.querySelector('[data-anker="dokument.synthese"]')),
      };
    });
    o.mesure("lese_dokument", kopf);
    o.ok(kopf.kopf_la, `l en-tete du document est lu : ${kopf.kopf || "(vide)"}`);
    await klickText(page, o, "^Schließen$|^Fermer$|^Close$|^Zurück$");

    // ---- 2. le Wochenplan de la semaine courante : qui est la AUJOURD HUI ---
    const plan = await zuView(page, o, "plan");
    o.ok(plan.ok, "le Wochenplan se rend");
    if (!plan.ok) return;
    await o.attendre(2400);

    const heute = await page.evaluate(async () => {
      const t = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
      const dodo = (ms) => new Promise((r) => setTimeout(r, ms));
      const semaine = t(document.querySelector(".wm-head, .week-head, h2")) .slice(0, 120);
      const cartes = [...document.querySelectorAll(".wm-card")];
      const out = { semaine, kaesten: cartes.length, blocs: [] };
      for (let i = 0; i < Math.min(cartes.length, 12); i++) {
        cartes[i].scrollIntoView({ block: "center", behavior: "instant" });
        cartes[i].click();
        await dodo(900);
        const det = document.querySelector(".k2-detail");
        const titre = t(document.querySelector(".k2-detail .k2-name")) || t(document.querySelector(".k2-detail input.k2-name")) ||
          (document.querySelector(".k2-detail input.k2-name") || {}).value || "";
        const jours = [...document.querySelectorAll(".k2-detail .k2-day")].map((d) => ({
          jour: t(d.querySelector(".k2-dn")),
          personnes: [...d.querySelectorAll("input[placeholder*='Name'], .k2-ma-name, .ma-name, td input")].map((x) => (x.value || t(x))).filter(Boolean).slice(0, 12),
          texte: t(d).slice(0, 240),
        }));
        out.blocs.push({ index: i, titre: titre || t(cartes[i]).slice(0, 80), detail_la: !!det, jours });
      }
      return out;
    });
    o.mesure("lese_heute", heute);
    o.ok(heute.kaesten > 0, `le Wochenplan porte ${heute.kaesten} Kasten ; ${heute.blocs.filter((b) => b.detail_la).length} ouverts et lus`);
  },
};
