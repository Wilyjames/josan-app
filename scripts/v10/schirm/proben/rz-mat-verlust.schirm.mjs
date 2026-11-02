// ============================================================
//  VT2609 · RECETTE « mat-verlust » — l'article sorti n'est pas revenu : le
//  Material déclare le Verlust, avec motif.
//
//  Joué sous le profil material. Écran : MaterialVerfolgung.jsx, onglet
//  « 🕓 Journal » — chaque ligne « ➡ Ausgabe » encore ouverte (pas
//  storniert, pas fehlgeschlagen) porte un bouton « ✖ Verlust » (colonne
//  Aktionen). Le clic ouvre TROIS boîtes de la maison (frage(), jamais un
//  prompt) dans cet ordre : (1) la Menge perdue (« Weiter »), (2) le motif —
//  Pflicht, repository.js « Der Grund des Verlusts ist Pflicht » — (« Weiter »),
//  (3) le porteur, optionnel, préposé au nom déjà inscrit sur la ligne
//  (« Verlust buchen »).
//
//  Le Drehbuch NOMME le porteur mais ne porte aucun motif réel (le texte
//  s'arrête sur le mot « motif », sans phrase) : cette recette en compose un
//  générique, traçable, puisque la porte du repository refuse toute Buchung
//  sans lui.
//
//  Params par geste : { menge, artikel, baustelle, maId }.
//
//  IRRÉVERSIBLE À L'ÉCRAN : `verlustBuchen` (repository.js) n'a pas de
//  porte symétrique (contrairement à une Rückgabe, qui se démentit par
//  « Entscheidung ändern ») — une fois buché, aucun bouton ne « lève » un
//  Verlust. Ne jouer l'essai que sur une Ausgabe qui n'a AUCUN autre
//  mouvement scénarisé dans le Drehbuch (vérifié à la main avant la mise au
//  point), pour que la répétition ne collisionne pas avec le jour réel.
// ============================================================
import { gestenLesen, gesteErgebnis, feld, klick, modalTexte, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { anfang, tabelleAbwarten } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

async function tabKlick(page, label) {
  return page.evaluate((label) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")].find((x) => nu(x.innerText).includes(label));
    if (!b) return false;
    b.click();
    return true;
  }, label);
}

/** La ligne « ➡ Ausgabe » encore ouverte de cet article/cette
 *  Baustelle/ce Mitarbeiter, et son bouton « ✖ Verlust » — jamais le
 *  premier « Verlust » de la page, qui viserait la première Ausgabe venue
 *  si le Journal en porte plusieurs. */
async function journalVerlustKlick(page, { artikel, bsName, maNameStr }) {
  return page.evaluate(({ artikel, bsName, maNameStr }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const zeilen = [...document.querySelectorAll("table.mv-journal tbody tr")];
    const zeile = zeilen.find((tr) => {
      const t = nu(tr.innerText);
      return t.includes(artikel) && t.includes(bsName) && t.includes(maNameStr)
        && /➡/.test(t) && !/storniert/.test(t) && !/fehlgeschlagen/.test(t);
    });
    if (!zeile) return "ligne_absente";
    const btn = [...zeile.querySelectorAll("button")].find((b) => /Verlust/.test(b.innerText || ""));
    if (!btn) return "bouton_absent";
    btn.click();
    return "ok";
  }, { artikel, bsName, maNameStr });
}

// ============================================================
//  08.10.2026, AUDIT DU LAUF 3 (lot 6). TROIS FAUTES D'INSTRUMENT.
//
//  1. Aucune garde avant d'écrire, sur le SEUL geste que l'écran ne sait pas
//     reprendre (l'en-tête le dit : un Verlust ne se lève pas). Un rejeu du
//     jour bookait un second Verlust. On lit d'abord le Journal : une ligne
//     vivante « ✖ Verlust » de cet article, ce chantier, cette Menge EXACTE
//     et ce jour EST ce geste, déjà joué ; on ne réécrit rien.
//  2. La Menge se comparait en sous-chaîne de N'IMPORTE QUELLE cellule : la
//     date « 26.11.2026, 06:00 » contient « 1 », « 2 » et « 6 ». On lit la
//     colonne Menge (4e cellule, MaterialVerfolgung.jsx, `td.r.tnum`) et on
//     l'égale.
//  3. Les trois boîtes se remplissaient par `feld` et `klick` sur la PAGE
//     entière (« Menge », « Weiter ») : on vise la boîte ouverte
//     (`.modal.frage-box`), dont le champ porte le label attendu en
//     `aria-label` (Bestaetigen.jsx) : « Menge », puis « Grund des
//     Verlusts », puis « Empfänger ». Les deux premières boîtes ont le MÊME
//     titre ; seul ce label dit laquelle est ouverte.
// ============================================================
const journalZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.mv-journal");
  if (!t) return null;
  return [...t.querySelectorAll("tbody tr")].map((tr) => ({
    cells: [...tr.querySelectorAll("td")].map((td) => n(td.innerText)),
    storniert: !!tr.querySelector(".mv-storno"),
  }));
});
const verlustZeile = ({ artikel, bsName, menge, wann }) => (z) => !z.storniert
  && /Verlust/.test(z.cells[1] || "") && (z.cells[2] || "").includes(artikel)
  && (z.cells[3] || "") === String(menge) && (z.cells[4] || "").includes(bsName)
  && (!wann || (z.cells[0] || "").includes(wann));

/** Attend la boîte `frage()` dont le champ porte `label`, y pose `wert`
 *  (si non nul) et la valide par son bouton principal. */
async function boiteValider(page, label, wert) {
  let etat = null;
  for (let i = 0; i < 24; i++) {
    etat = await page.evaluate((label) => {
      const m = document.querySelector(".modal.frage-box");
      if (!m) return { da: false };
      const el = m.querySelector(".frage-voll");
      const aria = el ? String(el.getAttribute("aria-label") || "") : "";
      return { da: true, passt: aria.includes(label), aria };
    }, label);
    if (etat.da && etat.passt) break;
    await warten(250);
  }
  if (!etat || !etat.da || !etat.passt) return { ok: false, grund: `boîte « ${label} » non ouverte (lu : ${etat && etat.aria ? "« " + etat.aria + " »" : "aucune boîte"})` };
  if (wert != null) {
    await page.evaluate((wert) => {
      const el = document.querySelector(".modal.frage-box .frage-voll");
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.focus(); setter.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, wert);
    await warten(300);
  }
  const clic = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return { ok: false, texte: (document.querySelector(".modal.frage-box") || {}).innerText || "" };
    b.click(); return { ok: true };
  });
  if (!clic.ok) return { ok: false, grund: `bouton de la boîte « ${label} » fermé : « ${String(clic.texte).replace(/\s+/g, " ").slice(0, 200)} »` };
  await warten(500);
  return { ok: true };
}

async function modalFermer(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-x");
    if (b) { b.click(); return true; }
    return false;
  });
}

export const probe = {
  nom: "rz-mat-verlust",
  braucht: "sitzung",
  origine: "VT2609 · famille mat-verlust (Drehbuch, profil material) — déclarer le Verlust d'un article sorti et non revenu",
  joue: async (page, o) => {
    // 12.09.2026 — SORTIR MUET LAISSAIT LE GESTE « SANS VERDICT ». Le joueur
    // de campagne l'inscrivait alors « OHNE, la recette n'a pas rendu de
    // verdict », ce qui est vrai mais ne dit pas POURQUOI. Le motif est
    // pourtant connu ici : la porte d'entree n'a pas rendu la main.
    if (!(await anfang(page, o))) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "session non atteinte : la porte d'entree n'a pas rendu la main");
      return;
    }
    const gestes = gestenLesen();
    const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(nav.ok, `écran Material-QR atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, `écran Material-QR non atteint — ${nav.grund}`);
      return;
    }
    await warten(1200);
    const onJournal = await tabKlick(page, "Journal");
    o.ok(onJournal, "onglet « Journal » ouvert");
    if (!onJournal) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, "onglet « Journal » introuvable sur l'écran Material-QR");
      return;
    }
    await warten(900);

    for (const g of gestes) {
      const { menge, artikel, baustelle, maId } = g.params || {};
      try {
        if (!menge || !artikel || !baustelle || !maId) throw new Error(`params incomplets : ${JSON.stringify(g.params)}`);
        const bsName = baustelleName(baustelle);
        const maNameStr = maName(maId);

        // Garde avant d'écrire (voir le bloc du 08.10 plus haut).
        const wann = g.tag ? String(g.tag).split("-").reverse().join(".") : null;
        const passt = verlustZeile({ artikel, bsName, menge, wann });
        const vorher = (await journalZeilen(page)) || [];
        const schon = vorher.filter(passt);
        o.mesure(`journal:${g.id}:verlust_deja`, schon.length);
        if (schon.length) {
          gesteErgebnis(o, g, "PASS", { schonDa: true, ligne: schon[0].cells.join(" · ") });
          continue;
        }

        const clique = await journalVerlustKlick(page, { artikel, bsName, maNameStr });
        if (clique !== "ok") {
          gesteErgebnis(o, g, "BLOCKED", null, `Journal : ${clique} pour ${artikel} · ${bsName} · ${maNameStr} (l'Ausgabe a-t-elle été jouée avant ce geste ?)`);
          continue;
        }

        // Boîte 1/3 : la Menge perdue.
        const b1 = await boiteValider(page, "Menge", String(menge));
        if (!b1.ok) { gesteErgebnis(o, g, "FAIL", null, `boîte Menge : ${b1.grund}`); await modalFermer(page); continue; }

        // Boîte 2/3 : le motif (Pflicht — le Drehbuch n'en porte pas de réel).
        const motif = `VT2609 Kampagne · Verlust constaté (${artikel} · ${bsName} · porteur ${maNameStr})`;
        const b2 = await boiteValider(page, "Grund des Verlusts", motif);
        if (!b2.ok) { gesteErgebnis(o, g, "FAIL", null, `boîte Grund : ${b2.grund}`); await modalFermer(page); continue; }

        // Boîte 3/3 : le porteur (optionnel, déjà préposé, on le confirme),
        // validée par « Verlust buchen ».
        const b3 = await boiteValider(page, "Empfänger", maNameStr);
        if (!b3.ok) {
          gesteErgebnis(o, g, "BLOCKED", null, `boîte Empfänger, bouton « Verlust buchen » : ${b3.grund}`);
          await modalFermer(page);
          await warten(400);
          continue;
        }
        await warten(800);

        // 11.09.2026 : LE JOURNAL SE RELIT AVEC PATIENCE (doctrine B), sur le
        // tuple complet et daté ; depuis le 08.10, Menge EXACTE et une ligne
        // de PLUS qu'avant.
        let lignes = [];
        const t0 = Date.now();
        for (let i = 0; i < 30; i++) {
          lignes = ((await journalZeilen(page)) || []).filter(passt);
          if (lignes.length > schon.length) break;
          await warten(500);
        }
        const gewartet_s = Math.round((Date.now() - t0) / 100) / 10;
        const ligne = lignes.length > schon.length ? lignes[0].cells : null;
        const lu = ligne ? ligne.join(" · ") : `Journal lu en ${gewartet_s} s, aucune ligne Verlust ${menge} × ${artikel}/${bsName}${wann ? " du " + wann : ""}`;
        const ok = !!ligne;
        o.mesure(`journal:${g.id}:gewartet_s`, gewartet_s);
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `le Journal ne relit pas le Verlust posé (attendu ✖ Verlust ${menge} × ${artikel} sur ${bsName})`);

        await warten(400);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
        await modalFermer(page);
        await warten(400);
      }
    }
  },
};
