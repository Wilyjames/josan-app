// ============================================================
//  01.10.2026 — P-LESE · LE LEISTUNGSZEITRAUM DE B01 FRANKFURT, LU DANS SON AKTE.
//
//  POURQUOI. Apres le semis de la preparation (24.09 → ?) et celui d une
//  Schicht du mercredi 01.10 sur B01, la Mappe de M03 et de M05 mesure leur
//  Schicht du jour et ne trouve AUCUN document. Il ne reste qu une condition
//  de `dokumenteDerSchicht` : le Zeitraum du document doit COUVRIR le jour.
//  Le document porte le Leistungszeitraum entier de la Baustelle (clause
//  237), qui commence le 24.09 ; sa fin se lit dans l AKTE, pas ailleurs.
//  Deduire serait la sixieme deduction du jour : on lit.
//
//  LECTURE SEULE : elle ouvre l AKTE depuis la carte du Baustellen-Postfach et
//  releve tout ce que les ancres `akte.*` rendent. Aucune porte d ecriture.
//
//  Usage :
//    JOSAN_V10_SCHIRM_RAPPORT=LESE-AKTE-B01.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre p-lese-akte-b01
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

export const probe = {
  nom: "p-lese-akte-b01",
  braucht: "sitzung",
  origine: "lecture seule : le Leistungszeitraum de B01 Frankfurt dans son AKTE, derniere condition pour que la Mappe porte la preparation semee",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif");

    const nav = await zuView(page, o, "postfach");
    o.ok(nav.ok, "le Baustellen-Postfach se rend");
    if (!nav.ok) return;
    await o.attendre(2400);

    const carte = await evaluateGeduldig(page, () => {
      const tx = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
      // Premier tour : la plus petite boite qui portait « VT2609-B01 » et un
      // bouton etait la carte des DEPOTS (Leistungsnachweis, Rechnung,
      // Tankbeleg…), pas celle du chantier qui porte « Akte ». On cherche
      // donc le BOUTON Akte lui-meme, dans n importe quelle boite qui nomme B01.
      const boites = [...document.querySelectorAll("[data-anker='postfach.karte'], .bp-karte, .bp-card, article, section, div")]
        .filter((c) => /VT2609-B01/.test(tx(c)) && tx(c).length < 4000);
      let b = null, c = null;
      for (const boite of boites) {
        const k = [...boite.querySelectorAll("button")].find((x) => /\bAkte\b|Dossier/i.test(tx(x)) && !/anlegen/i.test(tx(x)) && !x.disabled);
        if (k) { b = k; c = boite; break; }
      }
      if (!b) {
        const tous = [...new Set(boites.flatMap((x) => [...x.querySelectorAll("button")].map((y) => tx(y).slice(0, 24))))];
        return { ok: false, grund: "aucun bouton Akte dans aucune boite qui nomme B01", boutons: tous.slice(0, 30) };
      }
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, carte: tx(c).slice(0, 160) };
    });
    o.mesure("akte_carte", carte);
    o.ok(carte.ok, `l AKTE de B01 s ouvre depuis sa carte${carte.ok ? "" : ` — ${carte.grund} ${JSON.stringify(carte.boutons || carte.vus || "")}`}`);
    if (!carte.ok) return;
    await o.attendre(2800);

    const akte = await page.evaluate(() => {
      const tx = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
      const ancres = [...document.querySelectorAll("[data-anker^='akte']")].map((e) => ({ a: e.getAttribute("data-anker"), t: tx(e).slice(0, 220) }));
      const corps = tx(document.querySelector("[data-anker='akte.schirm'], [data-anker^='akte']") || document.querySelector(".content"));
      const dates = [...new Set((corps.match(/\d\d\.\d\d\.(?:20)?\d\d/g) || []))].slice(0, 20);
      const zeitraum = (corps.match(/(Leistungszeitraum|Zeitraum)[^0-9]{0,40}(\d\d\.\d\d\.(?:20)?\d\d)\s*[–\-bis]+\s*(\d\d\.\d\d\.(?:20)?\d\d)/i) || []).slice(1, 4);
      return { ancres: ancres.slice(0, 40), dates, zeitraum, extrait: corps.slice(0, 500) };
    });
    o.mesure("akte_b01", akte);
    o.ok(akte.ancres.length > 0, `l AKTE rend ${akte.ancres.length} ancre(s) ; dates vues : ${akte.dates.join(", ") || "aucune"} ; Zeitraum lu : ${akte.zeitraum.length ? akte.zeitraum.join(" ") : "non trouve par le motif, lire l extrait"}`);
  },
};
