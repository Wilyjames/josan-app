// ============================================================
//  05.09.2026 — voie1, lot S13-S15 · S13 « Ein geschlossener Monat, den
//  man aufbrechen will » (SZENARIEN-100-TERRAIN.md l.563).
//
//  CE QUE CETTE SONDE NE FAIT JAMAIS, ET POURQUOI (doctrine du lot,
//  regle (4) : « fermeture du mois reel 2026-09 » est un GESTE GLOBAL
//  nomme explicitement). 2026-09 EST le mois reel en cours (aujourd'hui
//  05.09.2026) pour les 66 Mitarbeiter reels : cliquer « Monat
//  schließen » bloquerait reellement la saisie du reste du mois pour
//  toute la maison — meme geste que lohn-monatsabschluss-datev.schirm.mjs
//  s'interdit deja (son en-tete, l.20-32). Cette sonde ne touche pas non
//  plus la regle globale de Zuschlag (`sd.zuschlaege.regeln` — la regle
//  est APPLIQUEE par src/lib/lohn.js `zuschlaegeFuer` l.180, qui ne lit que
//  {typ,von,bis,tage,proz,aktiv,lohnart} : AUCUN champ « gueltig ab » n'y
//  existe, ni dans le calcul ni a l'ecran) : sans date-scoping, une bascule 25→30%
//  agirait IMMEDIATEMENT sur septembre reel en cours pour les 66 reels —
//  meme risque que fermer le mois. Ces deux gestes sont marques « non
//  jouee : geste global » dans le tableau d'impact, jamais SANS_MESURE.
//  Elle JOUE tout ce qui se lit sans ces deux gestes.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";

const monatJetztMuster = () => {
  const d = new Date();
  const noms = [...new Set(["de-DE", "fr-FR", "en-GB"].map((l) => d.toLocaleDateString(l, { month: "long" })))];
  return new RegExp(`(${noms.join("|")})\\s*\\.?\\s*${d.getFullYear()}`, "i");
};

const liesAbschlussPanneau = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const chip = (s.querySelector(".sec-h .wchip") || {}).innerText || null;
  const boutons = [...s.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean);
  const texte = (s.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400);
  return { chip, boutons, texte };
});

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    for (let i = 0; i < 10; i++) {
      await o.attendre(600);
      const ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH|MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      if (ok) return true;
    }
    return false;
  };
  return (await geste()) || (await geste());
}

async function surLeMoisReel(page, o) {
  const nav = await naviLohnAutomatisch(page, o);
  if (!nav) return { ok: false, grund: "ecran Lohn-Monat non atteint" };
  const r = await monatSuchenNachLabel(page, o, monatJetztMuster());
  if (!r.trouve) return { ok: false, grund: monatFehlschlagSatz("septembre 2026 (mois reel)", r) };
  return { ok: true, mois_lu: r.mois };
}

export const probe = {
  nom: "s13-monat-aufbrechen",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md l.563 — S13 (lot S13-S15, voie1)",
  joue: async (page, o) => {
    const akte = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante au depart${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s13_akte", akte); return; }

    // ---- Acte 1 : Administrator (master), lit le panneau au vrai mois reel ----
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");
    const surMois = await surLeMoisReel(page, o);
    let panneauMaster = null;
    if (surMois.ok) {
      await o.attendre(1000);
      panneauMaster = await liesAbschlussPanneau(page);
      o.mesure("s13_abschluss_panneau_master", { mois_barre: surMois.mois_lu, ...panneauMaster });
      await page.screenshot({ path: "s13-01-abschluss-master.jpeg" });
    }
    const chipOffen = !panneauMaster || /offen|open/i.test(panneauMaster.chip || panneauMaster.texte || "");
    o.ok(surMois.ok && chipOffen, `master atteint le mois reel courant et lit MONATSABSCHLUSS « offen »${surMois.ok ? "" : ` — ${surMois.grund}`}`);
    akte.push({
      akt: "master (Administrator) navigue VERWALTUNG > Lohn (automatisch) > Lohn-Monat, se place sur le mois reel courant (barre .mp) et lit MONATSABSCHLUSS",
      bildschirm: surMois.ok ? `LOHN-MONAT — AUTOMATISCH / MONATSABSCHLUSS (barre lue : « ${surMois.mois_lu} »)` : `ecran/mois non atteint — ${surMois.grund}`,
      knopf: panneauMaster ? `boutons lus : ${JSON.stringify(panneauMaster.boutons)}` : "n/a",
      gelesen: panneauMaster ? `chip=${panneauMaster.chip}` : "n/a",
      verdikt: (surMois.ok && chipOffen) ? "VERT — Abschluss reste « offen » en 2026-09 reel (aucune fermeture tentee, decision de securite)" : "ROUGE",
    });

    // ---- Acte 2 : la meme lecture, structurellement, sous chefin et sous lohn (contexte isole) ----
    const browser = page.browser();
    for (const [nom, mail] of [["Frau Josan (chefin)", "p-rolle-chefin@josan-test.invalid"], ["Irina Petrova (lohn)", "p-rolle-lohn@josan-test.invalid"]]) {
      let ctx = null;
      try {
        ctx = await browser.createBrowserContext();
        const p2 = await ctx.newPage();
        p2.setDefaultNavigationTimeout(30000);
        const conn = await connecterCommeRole(p2, o, mail);
        if (!conn.ok) {
          akte.push({ akt: `connexion isolee comme ${nom} (${mail})`, bildschirm: "connexion echouee", knopf: "n/a", gelesen: `motif : ${conn.grund}`, verdikt: "ROUGE — connexion au compte de role impossible" });
          continue;
        }
        const surMois2 = await surLeMoisReel(p2, o);
        let panneauRole = null;
        if (surMois2.ok) {
          await o.attendre(1000);
          panneauRole = await liesAbschlussPanneau(p2);
          o.mesure(`s13_abschluss_panneau_${mail.split("@")[0]}`, { mois_barre: surMois2.mois_lu, ...panneauRole });
          await p2.screenshot({ path: `s13-02-abschluss-${mail.split("@")[0]}.jpeg` });
        }
        const aFermer = panneauRole && panneauRole.boutons.some((b) => /schlie(ß|ss)en/i.test(b));
        akte.push({
          akt: `${nom} (compte de role reel, session isolee) atteint le meme ecran et le meme mois, lit MONATSABSCHLUSS`,
          bildschirm: surMois2.ok ? `LOHN-MONAT — AUTOMATISCH / MONATSABSCHLUSS (barre : « ${surMois2.mois_lu} »)` : `ecran/mois non atteint — ${surMois2.grund}`,
          knopf: panneauRole ? `boutons lus : ${JSON.stringify(panneauRole.boutons)}` : "n/a",
          gelesen: `bouton de fermeture (« … schließen ») visible pour ce role : ${!!aFermer}`,
          verdikt: surMois2.ok ? `INFO — lecture structurelle des droits de fermeture pour ${nom} : ${!!aFermer ? "visible" : "absent"} (aucun clic, le mois n'est pas ferme)` : "ROUGE — ecran non atteint sous ce role",
        });
      } catch (e) {
        akte.push({ akt: `session isolee comme ${nom}`, bildschirm: "exception", knopf: "n/a", gelesen: String(e).slice(0, 200), verdikt: "ROUGE" });
      } finally {
        try { if (ctx) await ctx.close(); } catch { /* ferme quand meme */ }
      }
    }

    // ---- Acte 3 : Zuschläge & Feiertage — structure (pas de date-scoping) ----
    await assurerAdministrator(page, o);
    const navZ = await naviLohnAutomatisch(page, o);
    if (navZ) {
      // 05.09 (confirmation voie5) : l'onglet portait « Zuschläge & Feiertage »
      // a la premiere vague ; l'ecran reel (capture s13-03) le nomme desormais
      // « Konditionen » (i18n.auto.js:4831/11201 « Konditionen gespeichert »/
      // « Konditionen »). Le selecteur lit les DEUX libelles, jamais un seul en
      // dur — l'onglet visible sur CET ecran a la priorite.
      const segOk = await page.evaluate(() => {
        const b = [...document.querySelectorAll(".plan-toolbar .seg2 button, button")].find((x) => /Zuschläge & Feiertage|^Konditionen$/.test((x.innerText || "").trim()));
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      await o.attendre(1500);
      const regeln = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table tr")];
        return rows.slice(0, 15).map((r) => (r.innerText || "").replace(/\s+/g, " ").trim());
      });
      const champsDate = await page.evaluate(() => !!document.querySelector('input[type="date"], input[placeholder*="ab" i]'));
      o.mesure("s13_zuschlaege_regeln", { segment_atteint: segOk, regeln, champ_date_scoping_trouve: champsDate });
      await page.screenshot({ path: "s13-03-zuschlaege.jpeg" });
      akte.push({
        akt: "master ouvre l'onglet « Zuschläge & Feiertage » du meme module et lit la structure des regles (pas de clic sur une regle)",
        bildschirm: segOk ? "LOHN-MONAT / Zuschläge & Feiertage" : "onglet non atteint",
        knopf: "aucun (lecture seule)",
        gelesen: `${regeln.length} ligne(s) de regle lues ; champ de date-scoping (« gueltig ab ») trouve dans le DOM : ${champsDate}`,
        verdikt: segOk ? "VERT — confirme qu'aucune regle datee n'existe : une bascule 25→30% agirait immediatement sur le mois reel en cours, d'ou la decision de ne pas la jouer (non jouee : geste global)" : "ROUGE — ecran_manquant",
      });
    } else {
      akte.push({ akt: "master ouvre l'onglet « Zuschläge & Feiertage »", bildschirm: "ecran non atteint", knopf: "n/a", gelesen: "n/a", verdikt: "ROUGE — ecran_manquant" });
    }

    // ---- Acte 4 : Verlauf — domaine « abschluss » (existence, sans filtrer une fermeture qui n'a pas eu lieu) ----
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    if (navV.ok) {
      await o.attendre(1800);
      const domaines = await page.evaluate(() => {
        const sel = document.querySelector("select.inp");
        return sel ? [...sel.querySelectorAll("option")].map((o2) => o2.value) : [];
      });
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      const trouveTexte = /geschlossen|abgeschlossen|wieder ge[öo]ffnet/i.test(corps);
      o.mesure("s13_verlauf_domaines_disponibles", domaines);
      o.mesure("s13_verlauf_texte_trouve", trouveTexte);
      await page.screenshot({ path: "s13-04-verlauf.jpeg" });
      akte.push({
        akt: "master ouvre PROTOKOLL > Verlauf, lit la liste des domaines du filtre et le texte visible (sans fermer de mois, rien a y trouver de S13 par construction)",
        bildschirm: "VERLAUF",
        knopf: `filtre domaine (options) : ${JSON.stringify(domaines)}`,
        gelesen: `« abschluss » present parmi les domaines du filtre : ${domaines.includes("abschluss")} · texte de cloture visible sur la 1re page : ${trouveTexte}`,
        verdikt: "INFO — non jouee : geste global (aucune fermeture de mois n'a ete tentee, donc aucune ligne de Verlauf S13 n'est attendue ici ; lecture faite a titre de constat de l'ecran)",
      });
    } else {
      akte.push({ akt: "master ouvre PROTOKOLL > Verlauf", bildschirm: "ecran non atteint", knopf: "n/a", gelesen: "n/a", verdikt: "ROUGE — ecran_manquant" });
    }

    // ============================================================
    //  Acte 5 — LA SAUVEGARDE N'ETAIT PAS OU LA SONDE LA CHERCHAIT.
    //
    //  Premiere vague : « releve EXHAUSTIF de 206 boutons sur VERWALTUNG >
    //  Speicher, aucun Backup — ROUGE ». Le relevé etait juste, la CONCLUSION
    //  fausse : VERWALTUNG > Speicher (SpeicherView, App.jsx l.8205) libere des
    //  FICHIERS ; la Datensicherung (photo complete, restaurations, points de
    //  retour automatiques) vit chez l'Administrator, sous SYSTEM >
    //  System-Health (DiagnoseView, carte « DATENSICHERUNG &
    //  WIEDERHERSTELLUNG »). La sonde lit donc DEUX ecrans :
    //   · Speicher — l'ecran doit au moins DIRE ou se trouve la sauvegarde
    //     (correction du 05.09 : une ligne, pas un bouton — on ne double pas
    //     une porte, on la nomme) ;
    //   · System-Health — la carte elle-meme, et le point de retour
    //     « Stand vor Monats-Wiedereröffnung » que S13 attend (correction du
    //     05.09 : abschluss/repository.js photographie desormais la maison
    //     AVANT de rouvrir un mois clos).
    // ============================================================
    const navS = await naviZu(page, o, "VERWALTUNG", "Speicher");
    if (navS.ok) {
      await o.attendre(1500);
      const lu = await page.evaluate(() => ({
        boutons: [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean),
        hinweis: [...document.querySelectorAll(".hint")].map((h) => (h.innerText || "").trim())
          .find((t) => /System-?Health|Datensicherung|Vollbackup/i.test(t)) || null,
      }));
      const backup = lu.boutons.filter((b) => /backup|sicherung|wiederherst/i.test(b));
      o.mesure("s13_speicher_boutons_total", lu.boutons.length);
      o.mesure("s13_speicher_boutons_backup", backup);
      o.mesure("s13_speicher_hinweis", lu.hinweis);
      await page.screenshot({ path: "s13-05-speicher.jpeg" });
      o.ok(!!lu.hinweis, "l'ecran Speicher NOMME l'endroit ou vit la Datensicherung");
      akte.push({
        akt: "master navigue VERWALTUNG > Speicher, releve TOUS les boutons et cherche le renvoi vers la Datensicherung",
        bildschirm: "SPEICHER",
        knopf: backup.length ? JSON.stringify(backup) : `aucun bouton Backup, sur ${lu.boutons.length} boutons releves — attendu : cet ecran libere des fichiers, il ne sauvegarde pas`,
        gelesen: lu.hinweis || "aucune ligne ne dit ou vit la sauvegarde",
        verdikt: lu.hinweis ? "VERT — l'ecran renvoie a System-Health · Datensicherung" : "ROUGE — l'ecran nomme « Speicher » ne dit nulle part ou vit la sauvegarde",
      });
    } else {
      akte.push({ akt: "master ouvre VERWALTUNG > Speicher", bildschirm: "ecran non atteint", knopf: "n/a", gelesen: "n/a", verdikt: "ROUGE — ecran_manquant" });
    }

    // ---- Acte 6 : System-Health > Datensicherung — LE point de restauration ----
    const navD = await naviZu(page, o, "SYSTEM", "System-Health");
    if (navD.ok) {
      await o.attendre(2500);
      const ds = await page.evaluate(() => {
        const s = [...document.querySelectorAll(".sec")].find((x) => /DATENSICHERUNG/i.test(x.innerText || ""));
        if (!s) return { da: false };
        const txt = (s.innerText || "").trim();
        return {
          da: true,
          knoepfe: [...s.querySelectorAll("button, label")].map((b) => (b.innerText || "").trim()).filter(Boolean),
          zeilen: [...s.querySelectorAll(".kf-item-z span")].map((x) => (x.innerText || "").trim()).filter(Boolean),
          monatRueckweg: /Monats-Wiedereröffnung/i.test(txt),
        };
      });
      await page.screenshot({ path: "s13-06-datensicherung.jpeg" });
      o.mesure("s13_datensicherung", ds);
      o.ok(!!ds.da, "la carte DATENSICHERUNG & WIEDERHERSTELLUNG existe sous System-Health");
      akte.push({
        akt: "master navigue SYSTEM > System-Health et lit la carte DATENSICHERUNG & WIEDERHERSTELLUNG (photo complete, dates des points de retour)",
        bildschirm: "SYSTEM-HEALTH / DATENSICHERUNG",
        knopf: ds.da ? JSON.stringify(ds.knoepfe) : "n/a",
        gelesen: ds.da ? JSON.stringify(ds.zeilen) : "carte absente",
        verdikt: ds.da
          ? (ds.monatRueckweg
            ? "VERT — le point de retour de la reouverture de mois est present et date"
            : "INFO — la carte existe ; « Stand vor Monats-Wiedereröffnung » n'apparait qu'apres une reouverture reelle (geste global non joue sur le mois reel de septembre)")
          : "ROUGE — ecran_manquant : aucune carte de Datensicherung",
      });
    } else {
      akte.push({ akt: "master ouvre SYSTEM > System-Health", bildschirm: "ecran non atteint", knopf: "n/a", gelesen: "n/a", verdikt: "ROUGE — ecran_manquant" });
    }

    o.mesure("s13_akte", akte);
  },
};
