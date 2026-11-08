// ============================================================
//  VT2609 · SONDE DE RÉPARATION (jetable) — elle relit le dossier d'un
//  Mitarbeiter et, si une pièce est restée à l'archive, la rend au dossier
//  par la porte de retour de l'écran (motif obligatoire).
//  11.09.2026 — écrite après que l'essai « Archiv → Restore » du geste
//  libre du 05.10 a laissé le Prüfungsschein de M15 à l'archive.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten, maName } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { selWaehlen } from "./_rz-lot7-gemeinsam.mjs";

// ============================================================
//  AUDIT LOT 7 (08.10.2026). (1) Le Mitarbeiter de l'Unterlagenkasten est
//  une JosanWahl (ancre `verwaltung.ma-wahl`) depuis la clause 459 :
//  `maWaehlen` cherchait un `select.inp.w-text`, rendait faux, et ce faux
//  n'était pas lu ; le dossier lu ensuite était celui d'AUCUN homme (ou du
//  précédent), et `kastenLesen` rendait null, d'où une exception. Le choix
//  passe par `waehlen()`, et la liste doit RELIRE l'homme avant toute
//  lecture ou écriture. (2) La pièce à rendre se cherchait dans le PREMIER
//  `details.vw-archiv` de la page : l'écran Dokumente & Scheine en porte
//  un autre plus haut, l'archive des TYPES de documents. Elle se cherche
//  dans l'archive de l'Unterlagenkasten (ancre `verwaltung.unterlagenkasten`).
// ============================================================
const maWaehlen = async (page, nom) => {
  const r = await selWaehlen(page, null, '[data-anker="verwaltung.ma-wahl"]', nom, { marke: "vw-ma-wahl" });
  return r.ok && r.relu === nom;
};

const kastenLesen = (page) => page.evaluate(() => {
  const s = document.querySelector('[data-anker="verwaltung.unterlagenkasten"]');
  if (!s) return null;
  return {
    aktiv: [...s.querySelectorAll(".kf-liste > .kf-item")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 160)),
    archiv: [...s.querySelectorAll("details.vw-archiv .kf-item")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 160)),
  };
});

async function dialog(page, text) {
  await warten(800);
  return page.evaluate((text) => {
    const box = document.querySelector(".modal.frage-box");
    if (!box) return { da: false };
    const champ = box.querySelector(".inp.frage-voll");
    if (champ && text) {
      const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      champ.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(champ, String(text));
      champ.dispatchEvent(new Event("input", { bubbles: true }));
      champ.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const ok = box.querySelector(".m-actions .btn-prim");
    if (!ok) return { da: true, sans_bouton: true };
    if (ok.disabled) return { da: true, gesperrt: true };
    ok.click();
    return { da: true, geklickt: true };
  }, text);
}

export const probe = {
  nom: "rz-vw-reparatur",
  braucht: "sitzung",
  origine: "VT2609 · rendre au dossier une pièce restée à l'archive",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Verwaltung connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) return;
    for (const g of gestenLesen()) {
      const p = g.params || {};
      try {
        await uhrSetzen(page, berlin(g.tag, "06:00"));
        await page.reload({ waitUntil: "domcontentloaded" });
        await warten(3200);
        const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
        await warten(2200);
        if (!nav.ok) { gesteErgebnis(o, g, "BLOCKED", null, `écran hors d'atteinte : ${nav.grund}`); continue; }
        const nom = maName(p.maId);
        if (!(await maWaehlen(page, nom))) { gesteErgebnis(o, g, "BLOCKED", null, `l'Unterlagenkasten n'affiche pas « ${nom} » après le choix : aucun dossier n'est lu ni touché`); continue; }
        await warten(1500);
        const avant = await kastenLesen(page);
        if (!avant) { gesteErgebnis(o, g, "BLOCKED", null, "section UNTERLAGENKASTEN absente de l'écran"); continue; }
        if ((avant.aktiv || []).some((x) => x.includes(p.typ))) {
          gesteErgebnis(o, g, "PASS", { avant, deja: true }, "");
          continue;
        }
        // Déplier l'archive DE L'UNTERLAGENKASTEN et rendre la pièce, avec son motif.
        const klick = await page.evaluate((typ) => {
          const d = document.querySelector('[data-anker="verwaltung.unterlagenkasten"] details.vw-archiv');
          if (!d) return { ok: false, grund: "bloc d'archive absent" };
          d.open = true;
          const carte = [...d.querySelectorAll(".kf-item")].find((e) => (e.innerText || "").includes(typ));
          if (!carte) return { ok: false, grund: `« ${typ} » absent de l'archive` };
          const b = [...carte.querySelectorAll("button")].find((x) => /Wiederherstellen/.test(x.innerText || ""));
          if (!b) return { ok: false, grund: "bouton « ↩ Wiederherstellen » absent" };
          b.scrollIntoView({ block: "center" }); b.click(); return { ok: true };
        }, p.typ);
        if (!klick.ok) { gesteErgebnis(o, g, "BLOCKED", { avant, klick }, klick.grund); continue; }
        const rep = await dialog(page, p.grund || "VT2609 — retour au dossier après l'essai du chemin Archiv/Restore");
        await warten(4000);
        await page.reload({ waitUntil: "domcontentloaded" });
        await warten(3400);
        await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
        await warten(2200);
        const relu = await maWaehlen(page, nom);
        await warten(1500);
        const apres = relu ? await kastenLesen(page) : null;
        if (!apres) { gesteErgebnis(o, g, "FAIL", { avant, dialog: rep }, `après rechargement, l'Unterlagenkasten de « ${nom} » ne se relit pas`); continue; }
        const radar = await page.evaluate(() => {
          const t = (document.body.innerText || "").replace(/\s+/g, " ");
          return (t.match(/WER IST NICHT PLANBAR \(\d+\)[^⏳]*/) || [])[0] || null;
        });
        const ok = (apres.aktiv || []).some((x) => x.includes(p.typ));
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", { avant, dialog: rep, apres, radar },
          ok ? "" : `« ${p.typ} » n'est pas revenu au dossier de ${nom}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 250));
      }
    }
  },
};
