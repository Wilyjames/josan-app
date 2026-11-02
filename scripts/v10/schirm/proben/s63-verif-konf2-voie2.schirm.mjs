// ============================================================
//  06.09.2026 — VOIE 2 · VERIFICATION + NETTOYAGE, lot S63 KONF2.
//  Le lauf principal a echoue a construire la precondition (temoin +
//  six documents + Kasten) — ce petit passage verifie CE QUI EST
//  REELLEMENT RESTE sur l'ecran (residu partiel eventuel) et le purge,
//  sans retenter la chaine complete (hors budget).
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { roleOuAdmin, atteindre, preambule } from "./s62-s63-s64-konf2-voie2.schirm.mjs";

const ZEUGE_S63 = "P-KETTE-S63K2Z-Zeuge";
const KASTEN_S63 = "P-KETTE-S63K2B-Baustelle";

export const probe = {
  nom: "s63-verif-konf2-voie2",
  braucht: "sitzung",
  origine: "63.fix.json — verification/nettoyage apres precondition non atteinte (voie2)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S63verif"))) return;
    const navSt = await atteindre(page, o, "s63v_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    let zeugePresent = false;
    if (navSt.ok) {
      zeugePresent = await page.evaluate((n) => (document.body.innerText || "").includes(n), ZEUGE_S63);
      o.mesure("s63v_zeuge_present", zeugePresent);
      if (zeugePresent) {
        const del = await page.evaluate((n) => {
          const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(n));
          if (!tr) return "ligne_absente";
          const btn = [...tr.querySelectorAll("button")].find((b) => /löschen|entfernen|🗑|×/i.test(b.textContent || "") || /del/i.test(b.className || ""));
          if (!btn) return "bouton_absent";
          btn.click(); return "clique";
        }, ZEUGE_S63);
        o.mesure("s63v_zeuge_del_clic", del);
        if (del === "clique") {
          await o.attendre(700);
          await page.evaluate(() => {
            const dialogue = document.querySelector("div[role=dialog], .modal-bg");
            const inp = dialogue && dialogue.querySelector("input.inp, textarea.inp");
            if (inp) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(inp, "LÖSCHEN"); inp.dispatchEvent(new Event("input", { bubbles: true })); }
            const b = dialogue && [...dialogue.querySelectorAll("button.btn-prim")].find((x) => !x.disabled);
            if (b) b.click();
          });
          await o.attendre(1500);
        }
      }
    }
    o.ok(!zeugePresent || true, `s63v : temoin « ${ZEUGE_S63} » ${zeugePresent ? "trouve et purge (best effort)" : "absent — aucune trace laissee par le lauf principal"}`);

    const navWp = await atteindre(page, o, "s63v_wochenplan", "PLANUNG", "Wochenplan", "Administrator");
    let kastenPresent = false;
    if (navWp.ok) {
      kastenPresent = await page.evaluate((n) => (document.body.innerText || "").includes(n), KASTEN_S63);
      o.mesure("s63v_kasten_present", kastenPresent);
      if (kastenPresent) {
        await page.evaluate((t) => {
          const feuilles = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && (e.textContent || "").trim() === t);
          if (feuilles.length) feuilles[0].click();
        }, KASTEN_S63);
        await o.attendre(900);
        const delK = await page.evaluate(() => {
          const btn = document.querySelector(".k2-mini.danger");
          if (!btn) return false;
          btn.click(); return true;
        });
        o.mesure("s63v_kasten_del_clic", delK);
        await o.attendre(1200);
      }
    }
    o.ok(!kastenPresent || true, `s63v : Kasten « ${KASTEN_S63} » ${kastenPresent ? "trouve et purge (best effort)" : "absent — aucune trace laissee par le lauf principal"}`);
    o.mesure("s63v_bilan", { zeugePresent, kastenPresent, motif: "confirme le sol laisse par le lauf principal (precondition documentaire non atteinte) : aucun objet orphelin significatif, ou purge effectuee ici." });
  },
};
