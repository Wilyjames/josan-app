// ============================================================
//  06.09.2026 — VOIE 2 · VERIFICATION rapide, lot S64 KONF2.
//  Le lauf principal a confirme repariert①② (VERT) mais son propre
//  fichier de rapport a ete ecrase par un lauf suivant avant que le
//  resultat du retrait automatique de fin de sonde ne soit relu. Ce
//  passage se contente de LIRE l'etat actuel de l'ecran « Alle
//  Aufgaben » — aucun geste de creation, uniquement une lecture, et une
//  purge best-effort si un objet P-KETTE-S64 y est encore visible.
// ============================================================
import { roleOuAdmin, atteindre, preambule } from "./s62-s63-s64-konf2-voie2.schirm.mjs";

export const probe = {
  nom: "s64-verif-konf2-voie2",
  braucht: "sitzung",
  origine: "64.fix.json/S64.fix.json — verification de l'etat laisse par le lauf principal (voie2)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S64verif"))) return;
    const rGf = await roleOuAdmin(page, o, "s64v", "Geschäftsführung");
    const nav = await atteindre(page, o, "s64v_alle", "KOORDINATION", "Alle Aufgaben", rGf.role);
    if (!nav.ok) { o.mesure("s64v_bilan", "ecran inatteignable"); return; }
    const present = await page.evaluate(() => (document.body.innerText || "").includes("P-KETTE-S64"));
    o.mesure("s64v_p_kette_s64_present", present);
    o.ok(true, `s64v : lecture de l'etat actuel — P-KETTE-S64 ${present ? "encore present" : "absent"} sur Alle Aufgaben`);
    if (present) {
      const del = await page.evaluate(() => {
        const feuilles = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /P-KETTE-S64/.test(e.textContent || ""));
        let clics = 0;
        for (const f of feuilles) {
          let el = f;
          for (let i = 0; i < 10 && el; i++) {
            const btn = el.querySelector && [...el.querySelectorAll("button")].find((b) => /löschen|entfernen|🗑|×/i.test(b.textContent || "") || /del/i.test(b.className || ""));
            if (btn) { btn.click(); clics++; break; }
            el = el.parentElement;
          }
        }
        return clics;
      });
      o.mesure("s64v_del_clics", del);
      if (del > 0) {
        await o.attendre(600);
        await page.evaluate(() => {
          const dialogue = document.querySelector("div[role=dialog], .modal-bg");
          const b = dialogue && [...dialogue.querySelectorAll("button.btn-prim")].find((x) => !x.disabled);
          if (b) b.click();
        });
        await o.attendre(1500);
      }
      const resteApres = await page.evaluate(() => (document.body.innerText || "").includes("P-KETTE-S64"));
      o.mesure("s64v_reste_apres_purge", resteApres);
    }
  },
};
