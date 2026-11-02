// ============================================================
//  05.09.2026 — S43, POURSUITE DU DIAGNOSTIC : le champ Menge ne se
//  pose PAS par un setter JS + Event("input") sur ce formulaire
//  (React ne voit pas la frappe synthetique sur ce input number
//  precis) mais REUSSIT par une vraie frappe clavier (page.keyboard.type).
//  Une fois Menge/Baustelle/Empfaenger poses par frappe/selection reelle,
//  un champ SUPPLEMENTAIRE et jusque-la invisible au lauf precedent
//  apparait comme obligatoire : « Warum NICHT ein Eingeplanter? (Pflicht) »
//  — Kowalski n'est pas planifie sur P-S41-BAHNHOF-NORD a la date par
//  defaut du formulaire, et l'app exige alors un motif ecrit. Ce fichier
//  pose ce motif par frappe reelle et acheve la soumission.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function frapperInputParLabel(page, o, labelRx, texte) {
  const pos = await page.evaluate((rxSrc) => {
    const rx = new RegExp(rxSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test(l.innerText || ""));
    const input = lbl && lbl.querySelector("input,textarea");
    if (!input) return null;
    input.scrollIntoView({ block: "center" });
    input.focus();
    const r = input.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, labelRx.source);
  if (!pos) return false;
  await page.mouse.click(pos.x, pos.y);
  await o.attendre(200);
  await page.keyboard.type(texte, { delay: 40 });
  return true;
}

export const probe = {
  nom: "s43-ausgabe-complete-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S43 — reetablissement du sol (Ausgabe complete par frappe reelle)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s43 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s43 : Administrator actif au depart");
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `s43 : role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;
    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `s43 : Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    await o.attendre(1200);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
    await o.attendre(1200);
    const ouvert = await page.evaluate(() => {
      const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-ART-ROTLICHT"));
      let noeud = feuille;
      for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
        const btn = [...noeud.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
        if (btn) { btn.click(); return true; }
      }
      return false;
    });
    o.ok(ouvert, "s43 : carte P-ART-ROTLICHT ouverte");
    await o.attendre(1000);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(1000);

    const okBaustelle = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /BAUSTELLE/i.test(l.innerText || ""));
      const sel = lbl && lbl.querySelector("select");
      const opt = sel && [...sel.options].find((o2) => /P-S41-BAHNHOF-NORD/.test(o2.textContent));
      if (!opt) return false;
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    });
    o.ok(okBaustelle, "s43 : Baustelle P-S41-BAHNHOF-NORD choisie");
    await o.attendre(400);

    const okMenge = await frapperInputParLabel(page, o, /^MENGE/, "2");
    o.ok(okMenge, "s43 : Menge=2 saisie par VRAIE frappe clavier");
    await o.attendre(400);

    const okEmpf = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /NIMMT ES MIT/i.test(l.innerText || ""));
      const sel = lbl && lbl.querySelector("select");
      const opt = sel && [...sel.options].find((o2) => /P-MA-KOWALSKI/.test(o2.textContent));
      if (!opt) return false;
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    });
    o.ok(okEmpf, "s43 : Empfaenger P-MA-KOWALSKI choisi");
    await o.attendre(600);

    let etat = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Ausgabe verbindlich buchen/i.test(x.innerText || ""));
      return b ? { disabled: b.disabled, title: b.title } : "absent";
    });
    o.mesure("s43_bouton_avant_motif_eingeplant", etat);

    // Le champ "Warum NICHT ein Eingeplanter?" — motif texte, requis parce
    // que Kowalski n'est pas planifie sur P-S41-BAHNHOF-NORD ce jour-la.
    const okMotif = await frapperInputParLabel(page, o, /Warum NICHT ein Eingeplanter/, "Materialverlust-Klaerung ausserhalb der Planwoche (P-KETTE-TEST-S43)");
    o.mesure("s43_motif_eingeplant_pose", okMotif);
    await o.attendre(600);

    etat = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Ausgabe verbindlich buchen/i.test(x.innerText || ""));
      return b ? { disabled: b.disabled, title: b.title } : "absent";
    });
    o.mesure("s43_bouton_apres_motif_eingeplant", etat);
    o.ok(etat !== "absent" && etat.disabled === false, `s43 : le bouton d'Ausgabe s'active une fois le motif « pas planifie » pose (lu: ${JSON.stringify(etat)})`);

    if (etat !== "absent" && etat.disabled === false) {
      const submit = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Ausgabe verbindlich buchen/i.test(x.innerText || ""));
        b.click();
        return "clique";
      });
      o.mesure("s43_submit_final", submit);
      await o.attendre(2500);

      // Relecture INDEPENDANTE : sortie et retour sur l'ecran.
      await naviZu(page, o, "PLANUNG", "Material");
      await o.attendre(800);
      await naviZu(page, o, "PLANUNG", "Material-QR");
      await o.attendre(1200);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
      await o.attendre(1000);
      const apresTxt = await corps(page);
      const iApres = apresTxt.indexOf("P-ART-ROTLICHT");
      const extrait = iApres >= 0 ? apresTxt.slice(iApres, iApres + 40) : "ABSENT";
      o.mesure("s43_bestand_apres_submit_final_relecture_independante", extrait);
      o.ok(/6\s*im Lager/.test(extrait), `s43 : ACTE CENTRAL — Bestand P-ART-ROTLICHT 8 -> 6 im Lager apres l'Ausgabe de 2 unites a Kowalski (lu : « ${extrait} »)`);
    }
  },
};
