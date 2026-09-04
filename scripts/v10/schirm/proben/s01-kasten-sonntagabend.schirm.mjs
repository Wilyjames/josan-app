// ============================================================
//  04.09.2026 (nuit) — S01 · « Der Kasten am Sonntagabend »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, lot S01-S05, phase
//  scenarios terrain hors V10).
//
//  DEUXIEME PASSAGE. Le premier passage (recon, garde plus bas dans
//  l'historique git) a etabli deux faits d'instrument :
//   (a) le compte MAITRE (coffre schirm.mjs) porte TOUS les droles de
//       campagne dans son « Profil wechseln » — Einsatzleitung,
//       Verwaltung, Teamleiter, Unterkunft, Fahrgemeinschaft, etc. Un
//       seul login suffit pour les cinq scenarios : on bascule de role
//       PAR « Profil wechseln », jamais par un compte p-rolle-* separe
//       (garde a disposition mais non necessaire).
//   (b) les deux « ecrans manquants » du premier passage etaient un
//       defaut d'INSTRUMENT, pas de l'app : le menu porte "PLANUNG >
//       Material" (pas un groupe "MATERIAL" a part) et "PROTOKOLL >
//       Verlauf (wer hat was getan)" (pas juste "Verlauf"). Corrige ici.
//
//  CE QUE CETTE SONDE SEME (prefixe P-KETTE/BS-KETTE, jamais un des
//  66/44/24 reels) : le Kasten BS-KETTE-NORD KW37 avec Ali Demir, Marek
//  Nowak, Hasan Yilmaz, Piotr Kowal — SEULEMENT si ces quatre Mitarbeiter
//  existent deja dans Stammdaten (semis attendu de la troupe, pose une
//  fois). Si la troupe n'existe pas encore, la sonde le CONSTATE (elle
//  ne fabrique pas sept Mitarbeiter neufs a l'aveugle dans une base
//  d'exploitation reelle sans savoir quel ecran Stammdaten l'exige).
// ============================================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, ARBEITSPLATZ, HANDY } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export const ROLLEN_COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

export function rollenPasswortLire() {
  try {
    const lu = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
      if (Test-Path '${ROLLEN_COFFRE}') {
        $c = Import-Clixml '${ROLLEN_COFFRE}'
        $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
        try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
        finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
      }`], { encoding: "utf8", timeout: 15000, windowsHide: true });
    const pw = lu.trim();
    return { da: !!pw, pw: pw || null, longueur: pw.length };
  } catch (e) {
    return { da: false, pw: null, longueur: 0, motif: String((e && e.message) || e).slice(0, 160) };
  }
}

/** Bascule de role SOUS LA MEME SESSION (le maitre les porte tous —
 *  fait etabli au premier passage). Rend { ok, tuiles }. */
export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

export const probe = {
  nom: "s01-kasten-sonntagabend",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S01 — Der Kasten am Sonntagabend (Nadine Roth cree le Kasten BS-KETTE-NORD, KW37)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ---- (0) La troupe est-elle deja semee ? Lecture seule, Stammdaten.
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran « VERWALTUNG > Stammdaten » atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    let troupePresente = { hommes: [], chantier: false };
    if (navStamm.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      troupePresente.hommes = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"].filter((n) => corps.includes(n));
      o.mesure("s01_troupe_hommes_stammdaten", { trouve: troupePresente.hommes, corps_extrait: corps.slice(0, 300) });
    }

    // ---- (1) Le Wochenplan, sous Einsatzleitung.
    const role = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(role.ok, `role « Einsatzleitung » actif${role.ok ? "" : ` — ${role.grund}`}`);
    if (!role.ok) { o.mesure("s01_arret", "bascule de role Einsatzleitung impossible"); return; }

    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint (sous Einsatzleitung)${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (navWp.ok) {
      await o.attendre(2000);
      const dom = await page.evaluate(() => ({
        boutons: [...document.querySelectorAll("button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 60),
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500),
      }));
      o.mesure("s01_wochenplan_dom", dom);
      const boutonKasten = dom.boutons.find((b) => /neuer? kasten|kasten anlegen|einsatz anlegen|\+ ?kasten|neue schicht|schicht anlegen/i.test(b));
      o.mesure("s01_bouton_creation_kasten", boutonKasten || null);
      await matriceSurEcran(page, o, "s01-wochenplan", [ARBEITSPLATZ]);
    }

    // ---- (2) Ecrans nommes par le tableau d'impact — labels CORRIGES.
    const ecrans = [
      ["KOMMUNIKATION", "Bestätigungen"],
      ["UNTERKUNFT & FAHRTEN", "Unterkunft"],
      ["UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft"],
      ["PLANUNG", "Material"],
      ["PLANUNG", "Material-QR"],
      ["PLANUNG", "Leistungsnachweise"],
      ["STATISTIK", "Rentabilität je Baustelle"],
    ];
    const constats = [];
    for (const [groupe, entree] of ecrans) {
      const nav = await naviZu(page, o, groupe, entree);
      constats.push({ groupe, entree, ok: nav.ok, grund: nav.grund || nav.aktiv });
      o.ok(nav.ok, `ecran « ${groupe} > ${entree} » atteint (sous Einsatzleitung)${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
      if (nav.ok) await o.attendre(700);
    }
    o.mesure("s01_ecrans_impact_einsatzleiter", constats);

    // ---- (3) PROTOKOLL > Verlauf, sous Administrator (seul role a le porter).
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint (label reel : « Verlauf (wer hat was getan) »)${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1500);
      const corpsV = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 600));
      o.mesure("s01_verlauf_corps", corpsV);
    }

    o.mesure("s01_bilan", { troupe_stammdaten: troupePresente, sol_semé: false, motif_non_semé: "aucune ecriture tentee a ce passage — la creation reelle du Kasten attend la lecture du bouton reel (mesure s01_bouton_creation_kasten)" });
  },
};
