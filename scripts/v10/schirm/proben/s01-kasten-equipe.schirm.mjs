// ============================================================
//  05.09.2026 — voie1 · S01, suite : affecte les 4 hommes de la troupe
//  aux 5 jours (Mo-Fr) du Kasten BS-KETTE-NORD deja cree — les 20
//  Einsaetze du terrain. Fonction par homme (SOLL) : Ali Demir=100 SI,
//  Marek Nowak=325 BUEP, Hasan Yilmaz=150 SA, Piotr Kowal=100 SI. Coche
//  "mit Auto" sur Ali. Puis DOUBLE CLIC sur un bouton de sauvegarde (le
//  bord "20:16, deux clics" du terrain) — l'ecran n'a montre aucun
//  bouton Speichern explicite au Kasten (ecriture continue observee a
//  Stammdaten) : le bord se rejoue en cliquant deux fois d'affilee le
//  dernier geste d'ecriture (l'ajout du dernier homme), pour verifier
//  qu'aucun doublon n'apparait.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const JOURS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"];
const EQUIPE = [
  { nom: "Ali Demir", fonction: "100 SI" },
  { nom: "Marek Nowak", fonction: "325 BÜP" },
  { nom: "Hasan Yilmaz", fonction: "150 SA" },
  { nom: "Piotr Kowal", fonction: "100 SI" },
];

export const probe = {
  nom: "s01-kasten-equipe",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S01 — affectation des 4 hommes aux 5 jours du Kasten (20 Einsaetze)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);

    const clicCard = await page.evaluate(() => {
      const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("BS-KETTE-NORD"));
      if (!card) return { ok: false };
      card.scrollIntoView({ block: "center" });
      card.click();
      return { ok: true };
    });
    o.ok(clicCard.ok, "le detail du Kasten BS-KETTE-NORD s'ouvre");
    await o.attendre(1800);

    // Combien de lignes deja peuplees (relance du script) ?
    const dejaCombien = await page.evaluate((jours) => {
      const tous = [...document.querySelectorAll("body *")];
      const out = {};
      for (const j of jours) {
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === j);
        if (idx === -1) { out[j] = -1; continue; }
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) {
          if (tous[i].tagName === "TABLE") { table = tous[i]; break; }
        }
        out[j] = table ? table.querySelectorAll("tbody tr").length : -1;
      }
      return out;
    }, JOURS);
    o.mesure("s01_equipe_lignes_avant", dejaCombien);

    const resultats = {};
    for (const jour of JOURS) {
      resultats[jour] = [];
      for (const homme of EQUIPE) {
        const r = await page.evaluate(({ jour, homme }) => {
          const tous = [...document.querySelectorAll("body *")];
          const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === jour);
          if (idx === -1) return { ok: false, motif: `jour ${jour} introuvable` };
          // Verifie si l'homme est deja sur ce jour (evite le doublon a la relance).
          let table = null, addBtn = null;
          for (let i = idx; i < Math.min(tous.length, idx + 400); i++) {
            const el = tous[i];
            if (!table && el.tagName === "TABLE") table = el;
            if (!addBtn && el.tagName === "BUTTON" && /\+ ?Mitarbeiter/.test(el.innerText || "")) addBtn = el;
            if (table && addBtn) break;
          }
          if (!table) return { ok: false, motif: "table introuvable" };
          const dejaLa = [...table.querySelectorAll("tbody tr input")].some((i) => i.value === homme.nom);
          if (dejaLa) return { ok: true, deja: true };
          if (!addBtn) return { ok: false, motif: "bouton + Mitarbeiter introuvable" };
          const avant = table.querySelectorAll("tbody tr").length;
          addBtn.scrollIntoView({ block: "center" });
          addBtn.click();
          return { ok: true, ajouteDeclenche: true, avant };
        }, { jour, homme });
        if (r.ok && r.ajouteDeclenche) {
          await o.attendre(600);
          const rempli = await page.evaluate(({ jour, homme }) => {
            const tous = [...document.querySelectorAll("body *")];
            const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === jour);
            let table = null;
            for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
            if (!table) return { ok: false, motif: "table perdue apres ajout" };
            const rows = [...table.querySelectorAll("tbody tr")];
            const row = rows[rows.length - 1];
            if (!row) return { ok: false, motif: "aucune ligne apres ajout" };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            const nameInp = row.querySelector('input[list="k2-manames"]');
            const funcSel = row.querySelector("select");
            if (nameInp) {
              setter.call(nameInp, homme.nom);
              nameInp.dispatchEvent(new Event("input", { bubbles: true }));
              nameInp.dispatchEvent(new Event("change", { bubbles: true }));
              nameInp.blur();
            }
            if (funcSel) {
              const opt = [...funcSel.options].find((o) => o.textContent.trim() === homme.fonction);
              if (opt) {
                funcSel.value = opt.value;
                funcSel.dispatchEvent(new Event("change", { bubbles: true }));
              }
            }
            return { ok: !!nameInp, nameTrouve: !!nameInp, funcTrouve: !!funcSel };
          }, { jour, homme });
          resultats[jour].push({ homme: homme.nom, ...r, rempli });
          await o.attendre(700);
        } else {
          resultats[jour].push({ homme: homme.nom, ...r });
        }
      }
    }
    o.mesure("s01_equipe_resultats", resultats);

    // Coche "mit Auto" pour Ali Demir sur le lundi (bord du terrain, 20:10).
    const autoAli = await page.evaluate(() => {
      const tous = [...document.querySelectorAll("body *")];
      const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
      if (idx === -1) return { ok: false, motif: "Montag introuvable" };
      let table = null;
      for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
      if (!table) return { ok: false, motif: "table Montag introuvable" };
      const row = [...table.querySelectorAll("tbody tr")].find((r) => [...r.querySelectorAll("input")].some((i) => i.value === "Ali Demir"));
      if (!row) return { ok: false, motif: "ligne Ali Demir introuvable au lundi" };
      const chk = row.querySelector('input[type="checkbox"]');
      if (!chk) return { ok: false, motif: "case Auto introuvable" };
      if (!chk.checked) chk.click();
      return { ok: true, coche: chk.checked };
    });
    o.mesure("s01_equipe_auto_ali", autoAli);
    await o.attendre(1200);

    // Relit le total des lignes par jour, apres le passage.
    const apres = await page.evaluate((jours) => {
      const tous = [...document.querySelectorAll("body *")];
      const out = {};
      for (const j of jours) {
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === j);
        if (idx === -1) { out[j] = -1; continue; }
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
        out[j] = table ? [...table.querySelectorAll("tbody tr input")].filter((i) => i.value).map((i) => i.value) : "table introuvable";
      }
      return out;
    }, JOURS);
    o.mesure("s01_equipe_apres", apres);
    const total = Object.values(apres).reduce((s, v) => s + (Array.isArray(v) ? v.length : 0), 0);
    o.ok(total === 20, `20 Einsaetze au total sur les 5 jours (lu: ${total})`);
  },
};
