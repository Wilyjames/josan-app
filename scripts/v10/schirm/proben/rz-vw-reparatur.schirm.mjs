// ============================================================
//  VT2609 · SONDE DE RÉPARATION (jetable) — elle relit le dossier d'un
//  Mitarbeiter et, si une pièce est restée à l'archive, la rend au dossier
//  par la porte de retour de l'écran (motif obligatoire).
//  11.09.2026 — écrite après que l'essai « Archiv → Restore » du geste
//  libre du 05.10 a laissé le Prüfungsschein de M15 à l'archive.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten, maName } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";

const maWaehlen = (page, nom) => page.evaluate((nom) => {
  const sel = [...document.querySelectorAll("select.inp.w-text")]
    .find((s) => [...s.options].some((o) => /Mitarbeiter wählen/.test(o.textContent || "")));
  if (!sel) return false;
  const opt = [...sel.options].find((o) => (o.textContent || "").trim() === nom);
  if (!opt) return false;
  Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, nom);

const kastenLesen = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /UNTERLAGENKASTEN/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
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
        const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine");
        await warten(2200);
        if (!nav.ok) { gesteErgebnis(o, g, "BLOCKED", null, `écran hors d'atteinte : ${nav.grund}`); continue; }
        const nom = maName(p.maId);
        await maWaehlen(page, nom);
        await warten(1500);
        const avant = await kastenLesen(page);
        if ((avant.aktiv || []).some((x) => x.includes(p.typ))) {
          gesteErgebnis(o, g, "PASS", { avant, deja: true }, "");
          continue;
        }
        // Déplier l'archive et rendre la pièce, avec son motif.
        const klick = await page.evaluate((typ) => {
          const d = [...document.querySelectorAll("details.vw-archiv")][0];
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
        await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine");
        await warten(2200);
        await maWaehlen(page, nom);
        await warten(1500);
        const apres = await kastenLesen(page);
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
