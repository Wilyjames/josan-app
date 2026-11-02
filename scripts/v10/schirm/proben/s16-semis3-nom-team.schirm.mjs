import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-semis3-nom-team",
  braucht: "sitzung",
  origine: "semis voie2 — ouvrir le Kasten cree, poser son nom BS-KETTE-NORD, voir + Mitarbeiter",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, "Wochenplan atteint");
    await o.attendre(1800);

    // cliquer sur le bloc Mo-Fr existant (le texte "07:00-15:00" ou "MO–FR")
    const clicBloc = await page.evaluate(() => {
      const cand = [...document.querySelectorAll("*")].find((el) =>
        el.children.length === 0 && /07:00-15:00/.test(el.textContent || ""));
      const cible = cand ? (cand.closest("button") || cand.closest("[role=button]") || cand.parentElement) : null;
      if (cible) { cible.scrollIntoView({ block: "center" }); cible.click(); return { ok: true, tag: cible.tagName, cls: cible.className }; }
      return { ok: false };
    });
    o.mesure("s3_clic_bloc", clicBloc);
    await o.attendre(1200);

    const apres1 = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      if (nav) nav.style.display = "none";
      const inputs = [...document.querySelectorAll("input")].map((x, i) => ({ i, type: x.type, placeholder: x.placeholder, value: x.value }));
      const boutons = [...new Set([...document.querySelectorAll("button")].map((b) => (b.innerText||"").replace(/\s+/g," ").trim()).filter(Boolean))]
        .filter((b) => b.length < 40);
      const texte = (document.body.innerText||"").replace(/\s+/g," ").trim().slice(0, 2000);
      if (nav) nav.style.display = "";
      return { inputs, boutons, texte };
    });
    o.mesure("s3_apres_clic_bloc", apres1);

    // essayer de poser le nom si un champ texte vide et proche de "BAUSTELLEN-NAME" existe
    const nomPose = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      if (nav) nav.style.display = "none";
      const inputs = [...document.querySelectorAll("input[type=text]")];
      // le champ nom est generalement le premier input texte vide visible dans le panneau ouvert
      const champ = inputs.find((x) => x.offsetParent !== null && x.value === "" && !(x.placeholder||"").includes("Suchen"));
      let res = { ok: false };
      if (champ) {
        const proto = window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        setter.call(champ, "BS-KETTE-NORD");
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
        champ.dispatchEvent(new Event("blur", { bubbles: true }));
        res = { ok: true, placeholder: champ.placeholder, relu: champ.value };
      }
      if (nav) nav.style.display = "";
      return res;
    });
    o.mesure("s3_nom_pose", nomPose);
    await o.attendre(1000);

    try { await page.screenshot({ path: "s16-semis3-kasten-ouvert.png" }); } catch { /* pas bloquant */ }

    // clic sur + Mitarbeiter pour voir le picker
    const clicPlusMa = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText||"").trim() === "+ Mitarbeiter");
      if (b) { b.scrollIntoView({ block: "center" }); b.click(); return true; }
      return false;
    });
    o.mesure("s3_clic_plus_mitarbeiter", clicPlusMa);
    await o.attendre(1000);
    if (clicPlusMa) {
      const picker = await page.evaluate(() => {
        const nav = document.querySelector(".side-nav");
        if (nav) nav.style.display = "none";
        const texte = (document.body.innerText||"").replace(/\s+/g," ").trim().slice(0, 2500);
        if (nav) nav.style.display = "";
        return texte;
      });
      o.mesure("s3_picker_texte", picker);
      try { await page.screenshot({ path: "s16-semis3-picker-mitarbeiter.png" }); } catch { /* pas bloquant */ }
    }

    o.ok(true, "etape releve");
  },
};
