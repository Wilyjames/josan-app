// ============================================================
//  01.10.2026 — P-SAAT · UNE SCHICHT LE JOUR MEME SUR B01 FRANKFURT, PAR LE
//  WOCHENPLAN, POUR QUE M1 AIT UN OBJET A MESURER.
//
//  LE FAIT LU AVANT D ECRIRE (sonde p-lese-lnw) : la KW 40 du staging ne porte
//  des Schichten que le LUNDI 28.09, et la Mappe est ancree sur les Schichten
//  DU JOUR. Aucune Mappe ne pouvait donc porter la preparation semee ce matin,
//  et M1 ② ③ ④ restaient sans mesure. Ce n est ni l app ni la sonde : c est
//  le monde de campagne.
//
//  CE QUI L AUTORISE : le propriétaire, 01.10, « corrige fait tt le neccessaire pour
//  tt corriger » (Wortlaut 292), en reponse au point M1 nommement.
//
//  CE QU ELLE FAIT, PAR LES PORTES DE L APP ET PAR RIEN D AUTRE : elle ouvre
//  le Kasten B01, active le jour MERCREDI par la puce du jour (toggleDay), puis
//  clique « Team vom Vortag », qui reprend le dernier jour actif AVANT
//  mercredi, donc le lundi (letzterTagMitTeam), en ne remplissant que les
//  lignes vides et en passant par la porte darfEingeplantWerden. Les trois
//  personnes du lundi recoivent la cloche « Neue Schicht zugewiesen », comme
//  pour toute planification : c est le comportement de l app, pas un effet
//  de bord.
//
//  LE RESIDU EST NOMME : une Schicht du mercredi 01.10 sur B01 Frankfurt avec
//  l equipe du lundi, sur le monde de campagne VT2609. Elle se retire par la
//  meme puce du jour, par un humain, quand M1 aura mesure.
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
      if (!b) return { ok: false };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, view);
  if (r.ok) await o.attendre(2600);
  return r;
}

const t = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";

export const probe = {
  nom: "p-saat-schicht-heute",
  braucht: "sitzung",
  origine: "SEMIS (Wortlaut 292) — une Schicht le jour meme sur B01 Frankfurt par la puce du jour et « Team vom Vortag », pour que la Mappe porte la preparation et que M1 mesure",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif");

    const nav = await zuView(page, o, "plan");
    o.ok(nav.ok, "le Wochenplan se rend");
    if (!nav.ok) return;
    await o.attendre(2400);

    // ---- la semaine et le Kasten B01 ----
    const ouvert = await page.evaluate(() => {
      const tx = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
      const semaine = tx(document.querySelector(".wm-head, .week-head, h2")).slice(0, 80);
      const carte = [...document.querySelectorAll(".wm-card")].find((c) => /VT2609-B01/.test(tx(c)));
      if (!carte) return { ok: false, semaine, grund: "aucune carte B01", cartes: document.querySelectorAll(".wm-card").length };
      carte.scrollIntoView({ block: "center", behavior: "instant" });
      carte.click();
      return { ok: true, semaine };
    });
    o.mesure("saat2_kasten", ouvert);
    o.ok(ouvert.ok, `le Kasten B01 s ouvre (${ouvert.semaine})${ouvert.ok ? "" : ` — ${ouvert.grund}`}`);
    if (!ouvert.ok) return;
    if (!/KW 40|28\.09/.test(ouvert.semaine)) { o.ok(false, `la semaine affichee n est pas la KW 40 : « ${ouvert.semaine} » — rien n est ecrit`); return; }
    await o.attendre(1600);

    const avant = await page.evaluate(() => {
      const tx = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
      const chips = [...document.querySelectorAll(".k2-detail .daychip")].map((c) => ({ t: tx(c), on: c.classList.contains("on") }));
      const jours = [...document.querySelectorAll(".k2-detail .k2-day")].map((d) => tx(d.querySelector(".k2-dn")));
      return { chips, jours };
    });
    o.mesure("saat2_avant", avant);
    o.ok(avant.chips.length === 7, `le Kasten porte sept puces de jour (${avant.chips.map((c) => c.t + (c.on ? "*" : "")).join(" ")}) ; cartes : ${avant.jours.join(", ") || "aucune"}`);
    if (avant.chips.length !== 7) return;
    const mi = avant.chips[2];
    if (mi.on) { o.ok(true, "RIEN ECRIT : le mercredi est deja actif sur B01"); }
    else {
      // LE PREMIER GESTE D ECRITURE : la puce « Mi ».
      await page.evaluate(() => { const c = document.querySelectorAll(".k2-detail .daychip")[2]; c.scrollIntoView({ block: "center", behavior: "instant" }); c.click(); });
      await o.attendre(2600);
    }

    const carteMi = await page.evaluate(() => {
      const tx = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
      const d = [...document.querySelectorAll(".k2-detail .k2-day")].find((x) => /^Mittwoch|^Mercredi|^Wednesday/.test(tx(x.querySelector(".k2-dn"))));
      if (!d) return { ok: false, jours: [...document.querySelectorAll(".k2-detail .k2-day")].map((x) => tx(x.querySelector(".k2-dn"))) };
      const b = [...d.querySelectorAll("button")].find((x) => /Team vom Vortag|quipe de la veille|previous day/i.test(tx(x)) && !x.disabled);
      return { ok: true, vortag_la: !!b, texte: tx(d).slice(0, 200) };
    });
    o.mesure("saat2_carte_mi", carteMi);
    o.ok(carteMi.ok, `la carte du mercredi est rendue${carteMi.ok ? "" : ` — jours vus : ${JSON.stringify(carteMi.jours)}`}`);
    if (!carteMi.ok) return;
    o.ok(carteMi.vortag_la, "elle offre « Team vom Vortag »");
    if (!carteMi.vortag_la) return;

    // LE SECOND GESTE D ECRITURE : « Team vom Vortag » sur le mercredi.
    await page.evaluate(() => {
      const tx = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
      const d = [...document.querySelectorAll(".k2-detail .k2-day")].find((x) => /^Mittwoch|^Mercredi|^Wednesday/.test(tx(x.querySelector(".k2-dn"))));
      const b = [...d.querySelectorAll("button")].find((x) => /Team vom Vortag|quipe de la veille|previous day/i.test(tx(x)) && !x.disabled);
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    });
    await o.attendre(3200);

    const apres = await page.evaluate(() => {
      const tx = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
      const d = [...document.querySelectorAll(".k2-detail .k2-day")].find((x) => /^Mittwoch|^Mercredi|^Wednesday/.test(tx(x.querySelector(".k2-dn"))));
      const noms = d ? [...d.querySelectorAll("input")].map((i) => i.value).filter((v) => /^M\d\d /.test(v)) : [];
      const toast = tx(document.querySelector(".toast, [data-anker='toast'], .tst"));
      return { noms, toast: toast.slice(0, 160) };
    });
    o.mesure("saat2_apres", apres);
    o.ok(apres.noms.length > 0, `le mercredi porte maintenant ${apres.noms.length} personne(s) : ${apres.noms.join(", ") || "aucune"} (toast : ${apres.toast || "aucun"})`);
  },
};
