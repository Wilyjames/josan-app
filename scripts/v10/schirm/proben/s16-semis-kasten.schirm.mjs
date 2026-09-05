// ============================================================
//  05.09.2026 — SEMIS voie2 (lot S16-S18). La base d'exploitation
//  (reset du 04.09 soir) ne porte AUCUNE troupe P-KETTE ni chantier
//  BS-KETTE : confirme par reconnaissance (s16-recon2..recon8). Cette
//  sonde SEME le premier chantier BS-KETTE-NORD par le geste reel de
//  creation de Kasten au Wochenplan (le seul point d'entree trouve :
//  "Baustellen-Register... se remplit depuis le Wochenplan"). Semer
//  fait partie de la mesure (ordre du lot).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const setReactInput = (el, val) => {
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, val);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
};

export const probe = {
  nom: "s16-semis-kasten",
  braucht: "sitzung",
  origine: "semis voie2 (lot S16-S18) — chantier BS-KETTE-NORD, prealable a S16/S17",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, "Wochenplan atteint");
    await o.attendre(1500);

    const clic = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && (x.innerText||"").trim() === "Baustelle");
      if (b) { b.click(); return true; }
      return false;
    });
    o.ok(clic, "bouton « Baustelle » (creation de Kasten) clique");
    await o.attendre(1000);

    // remplir le nom
    const nomPose = await page.evaluate((JS_SETTER) => {
      const inputs = [...document.querySelectorAll("input[type=text]")].filter((x) => !x.closest(".side-nav"));
      const champ = inputs.find((x) => (x.placeholder||"").includes("Baustellen-Name"));
      if (!champ) return { ok: false, motif: "champ Baustellen-Name introuvable" };
      const proto = window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(champ, "BS-KETTE-NORD");
      champ.dispatchEvent(new Event("input", { bubbles: true }));
      champ.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, relu: champ.value };
    });
    o.mesure("semis_nom_pose", nomPose);
    o.ok(nomPose.ok, `nom « BS-KETTE-NORD » pose dans le champ${nomPose.ok ? "" : ` — ${nomPose.motif}`}`);

    // adresse (optionnel mais utile pour Kraftstoff)
    await page.evaluate(() => {
      const inputs = [...document.querySelectorAll("input[type=text]")].filter((x) => !x.closest(".side-nav"));
      const champ = inputs.find((x) => (x.placeholder||"").includes("Baustellen-Adresse"));
      if (champ) {
        const proto = window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        setter.call(champ, "Hannover-Linden, Gleis 4");
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });

    // choisir les jours Mo-Fr
    const joursPoses = await page.evaluate(() => {
      const jours = ["Mo", "Di", "Mi", "Do", "Fr"];
      const clique = [];
      for (const j of jours) {
        const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && (x.innerText||"").trim() === j);
        if (b) { b.click(); clique.push(j); }
      }
      return clique;
    });
    o.mesure("semis_jours_poses", joursPoses);
    o.ok(joursPoses.length === 5, `5 jours (Mo-Fr) selectionnes (obtenu: ${joursPoses.length})`);
    await o.attendre(1000);

    // etat apres selection des jours — chercher la suite du formulaire
    const suite = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      if (nav) nav.style.display = "none";
      const boutons = [...new Set([...document.querySelectorAll("button")].map((b) => (b.innerText||"").replace(/\s+/g," ").trim()).filter(Boolean))];
      const inputs = [...document.querySelectorAll("input, select, textarea")].map((x) => ({ tag: x.tagName, type: x.type, placeholder: x.placeholder, value: x.value }));
      const texte = (document.body.innerText||"").replace(/\s+/g," ").trim();
      if (nav) nav.style.display = "";
      return { boutons: boutons.filter((b) => !/^(Zahlen-Cockpit|Berichte|Koordination|Alle Aufgaben|Ziele|Überwachung|Cockpit|Monat|Kosten|Rentabilität|Kosten-Zuordnung|Kostenmodell|Defizit|Wochenplan|Wochen|Baustellen-Postfach|Datencenter|Kraftstoff|Material|Leistungsnachweise|Notation|WhatsApp|Bestätigungen|Durchführung|Mitteilungen|Anträge|Abwesenheiten|Meine Aufgaben|Unterkunft|Fahrgemeinschaft|Fahrzeug|Übergabe|Führerscheine|ADAC|TÜV|Ereignisse|Fahrten|Versicherung|Kfz|Dokumente|Schulungen|Urlaub|PSA|Medizin|Lohn|Stundenlöhne|Speicher|Stammdaten|Projekte|Verlauf|System-Health|Mein Konto|Showroom|GESCHÄFTS|PERSONAL|VERWALTUNG|PROJEKTMANAGEMENT|PROTOKOLL|SYSTEM|TEAM|Mitarbeiter-Ansicht|[A-Z]{2}[A-ZÄÖÜ][a-zäöüß].*)/.test(b)),
        textFragment: texte.slice(texte.indexOf("BAUSTELLEN-NAME") >= 0 ? texte.indexOf("BAUSTELLEN-NAME") : 0, (texte.indexOf("BAUSTELLEN-NAME") >= 0 ? texte.indexOf("BAUSTELLEN-NAME") : 0) + 2000) };
    });
    o.mesure("semis_suite_formulaire", suite);

    try { await page.screenshot({ path: "s16-semis-kasten-formulaire.png" }); } catch { /* pas bloquant */ }
    o.ok(true, "etat du formulaire de Kasten releve apres saisie du nom et des jours");
  },
};
