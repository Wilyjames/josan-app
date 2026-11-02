import { preambule, atteindre, corpsTexte, boutonsVisibles } from "./_s49-51-voie3-gemeinsam.mjs";
import { klickText } from "../../gemeinsam.mjs";

export const probe = {
  nom: "s49-51-diag2-voie3",
  braucht: "sitzung",
  origine: "diagnostic tuiles Profil wechseln (voie3)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "DIAG2"))) return;
    const bascule = await klickText(page, "Profil wechseln");
    o.ok(bascule, "diag2 : Profil wechseln clique");
    await o.attendre(1200);
    const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile")].map((e) => ({
      role: e.querySelector(".pw-role") ? e.querySelector(".pw-role").textContent.trim() : null,
      texte: (e.innerText||"").replace(/\s+/g," ").trim().slice(0,80),
    })));
    o.mesure("diag2_tuiles", tuiles);
    const corps = await corpsTexte(page);
    o.mesure("diag2_modal_corps", corps.slice(0, 1400));
  },
};
