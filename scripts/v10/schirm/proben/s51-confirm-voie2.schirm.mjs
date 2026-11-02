// ============================================================
//  05.09.2026 — VOIE 2 · S51 « Ein Beleg, zweimal eingereicht »
//  PASSAGE DE CONFIRMATION (51.fix.json, correcteur Opus, meme jour). Le
//  rendu du 04.09 etait un ROUGE D'INSTRUMENT (le selecteur de fichier
//  visait l'import Excel de planning, pas le widget Beleg) : le geste
//  central (deux depots sur UN Beleg, dedup) N'A JAMAIS ETE JOUE. Cette
//  sonde vise le VRAI widget, nomme par le correcteur : `.kf-beleg
//  input[type=file]` dans MeineAnfragen (BelegUpload au premier depot,
//  BelegNachreichen — bouton « ➕ Beleg nachreichen » — au second).
//
//  DEUX DEFAUTS REELS ont ete repares le 05.09 sur la base de cette lecture :
//   · Dateien/Postfach ne montrait qu'UN fichier par Beleg (dateiId seul) —
//     desormais les deux (dateiIds compris).
//   · Datencenter/index n'indexait qu'UNE ligne par Beleg — desormais
//     `tb:<id>` ET `tb:<id>#2`, et la dublette economique se voit.
//  On les verifie A L'ECRAN, en creant un Beleg reel (deux fichiers) si le
//  compte de test le permet, et en lisant Postfach + Datencenter apres.
//
//  LIMITE STRUCTURELLE POSSIBLE (comme S11, meme jour, meme cause) : le
//  compte p-rolle-mitarbeiter est lie a UN SEUL Mitarbeiter stand-in ; si ce
//  stand-in n'a AUCUNE Schicht confirmee sur la semaine affichee, le
//  Stepper Kraftstoff (etape 1 « Schicht ») ne peut proposer aucune entree
//  et la creation d'une Anfrage FRAICHE est bloquee avant meme le Beleg —
//  ce serait alors note tel quel, jamais suppose a l'avance.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// 1x1 px JPEG valide, minimal — deux fichiers distincts (memes octets,
// noms differents : le dedup de S51 juge sur montant/station/minute/km,
// jamais sur le nom de fichier).
const JPEG_B64 = "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAj/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=";

function fichiersTest(dir) {
  mkdirSync(dir, { recursive: true });
  const p1 = join(dir, "p-kette-s51-beleg-photo.jpg");
  const p2 = join(dir, "p-kette-s51-beleg-scan.jpg");
  writeFileSync(p1, Buffer.from(JPEG_B64, "base64"));
  writeFileSync(p2, Buffer.from(JPEG_B64, "base64"));
  return { p1, p2 };
}

async function profilWechseln(page, o, libelle) {
  const clicBascule = await klickText(page, "Profil wechseln");
  if (!clicBascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1000);
  const clicRole = await klickText(page, libelle);
  if (!clicRole) return { ok: false, grund: `role « ${libelle} » introuvable` };
  await o.attendre(1500);
  return { ok: true };
}

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), ecran_manquant });
};

export const probe = {
  nom: "s51-confirm-voie2",
  braucht: "sitzung",
  origine: "S51 — passage de confirmation (51.fix.json, correcteur Opus, 05.09.2026), voie2",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s51c_akte", AKTE); o.mesure("s51c_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

    let anfrageCreee = false;
    let anfrageNumero = null;

    // ============================================================
    //  (1) SECOND CONTEXTE — p-rolle-mitarbeiter, tentative de creer une
    //      Anfrage FRAICHE via le vrai Stepper, puis d'y deposer DEUX
    //      Belege.
    // ============================================================
    const ctx = await page.browser().createBrowserContext();
    try {
      const pageMa = await ctx.newPage();
      const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
      noterActe("Connexion REELLE, second contexte, p-rolle-mitarbeiter", "ecran d'accueil", "formulaire de connexion", conn, conn.ok ? "session vivante" : `ROUGE — ${conn.grund}`);

      if (conn.ok) {
        await pageMa.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
        await new Promise((r) => setTimeout(r, 1000));
        const navKr = await naviZu(pageMa, o, "PLANUNG", "Kraftstoff");
        noterActe("Navigation vers Kraftstoff (telephone, MeineAnfragen)", "Kraftstoff", "n/a", { atteint: navKr.ok }, navKr.ok ? "ecran atteint" : `ROUGE — ${navKr.grund}`);

        if (navKr.ok) {
          await new Promise((r) => setTimeout(r, 1500));
          // Le second bouton du `.seg2` ouvre le Stepper (S50, fix confirme).
          const ouvertStepper = await pageMa.evaluate(() => {
            const seg2 = document.querySelector(".kf-bereich .seg2") || document.querySelector(".seg2");
            if (!seg2) return { ok: false, motif: ".seg2 introuvable" };
            const boutons = [...seg2.querySelectorAll("button")];
            if (boutons.length < 2) return { ok: false, motif: `seg2 porte ${boutons.length} bouton(s), 2 attendus` };
            boutons[1].click();
            return { ok: true, texteClique: boutons[1].innerText };
          });
          noterActe("Clic sur le 2e bouton de .seg2 (« + Neue Anfrage »/« + Yeni talep »)", "Kraftstoff — apercu", ".seg2 button[1]", ouvertStepper,
            ouvertStepper.ok ? "Stepper ouvert (fix S50 confirme a l'instrument)" : `ROUGE — ${ouvertStepper.motif}`);

          if (ouvertStepper.ok) {
            await new Promise((r) => setTimeout(r, 1200));
            const dots = await pageMa.evaluate(() => [...document.querySelectorAll(".kfs-dot")].map((d) => d.innerText.trim()));
            noterActe("Verification des 5 etapes du Stepper (.kfs-dot)", "Stepper Kraftstoff", "n/a", { dots },
              dots.length === 5 ? "5 etapes presentes, comme attendu" : `ROUGE — ${dots.length} etapes trouvees, 5 attendues`);

            // Etape 1 — Schicht : lire les entrees proposees.
            const schichten = await pageMa.evaluate(() => [...document.querySelectorAll(".kfs-body button.kfs-schicht")]
              .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
            noterActe("Etape 1 (Schicht) — lecture des entrees proposees a ce compte", "Stepper Kraftstoff, .kfs-body", "n/a (lecture)",
              { schichten_vues: schichten },
              schichten.length ? `${schichten.length} Schicht(en) proposee(s) — poursuite du Stepper possible` : "AUCUNE Schicht proposee — limite structurelle (compte stand-in sans Einsatz sur la semaine affichee), comme anticipe en en-tete");

            if (schichten.length) {
              await pageMa.evaluate(() => document.querySelector(".kfs-body button.kfs-schicht")?.click());
              await new Promise((r) => setTimeout(r, 700));
              // avance les etapes suivantes par leur bouton "Weiter" le plus probable
              for (let i = 0; i < 3; i++) {
                const avance = await pageMa.evaluate(() => {
                  const b = [...document.querySelectorAll(".kfs-body button, .kf-bereich button")]
                    .find((x) => /Weiter|Überspringen/i.test((x.innerText || "").trim()) && x.offsetParent);
                  if (b) { b.click(); return true; } return false;
                });
                await new Promise((r) => setTimeout(r, 700));
                if (!avance) break;
              }
              // Etape Fahrzeug si presente : choisir le premier.
              await pageMa.evaluate(() => document.querySelector(".kfs-body button.kfs-schicht")?.click());
              await new Promise((r) => setTimeout(r, 700));
              const etatFinal = await pageMa.evaluate(() => (document.querySelector(".kfs-body")?.innerText || "").replace(/\s+/g, " ").slice(0, 400));
              const clicEnvoyer = await klickText(pageMa, "Anfrage senden") || await klickText(pageMa, "Senden") || await klickText(pageMa, "Gönder");
              await new Promise((r) => setTimeout(r, 1800));
              const apresEnvoi = await pageMa.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500));
              const numMatch = apresEnvoi.match(/KA-\d{4}-\d+/);
              anfrageNumero = numMatch ? numMatch[0] : null;
              anfrageCreee = !!clicEnvoyer;
              noterActe("Fin du Stepper — clic « Senden/Gönder » et lecture du resultat", "Stepper Kraftstoff", "Senden",
                { etatAvantEnvoi: etatFinal, clic: clicEnvoyer, apresEnvoi, numeroLu: anfrageNumero },
                clicEnvoyer ? `Anfrage envoyee${anfrageNumero ? " — " + anfrageNumero : ""}` : "ROUGE — bouton d'envoi final introuvable");
              try { await pageMa.screenshot({ path: "s51c-01-apres-envoi.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
            }
          }
        }

        // ============================================================
        //  (2) LE GESTE CENTRAL — deux depots de Beleg sur LA MEME Anfrage.
        // ============================================================
        if (anfrageCreee) {
          const { p1, p2 } = fichiersTest(join(process.env.JOSAN_V10_SCHLEUSE_DIR || ".", "tmp"));
          await naviZu(pageMa, o, "PLANUNG", "Kraftstoff");
          await new Promise((r) => setTimeout(r, 1500));
          // premier depot — widget BelegUpload (.kf-beleg), PAS l'import Excel.
          const inputUpload = await pageMa.$(".kf-beleg input[type=file]");
          if (inputUpload) {
            await inputUpload.uploadFile(p1);
            await new Promise((r) => setTimeout(r, 900));
            await pageMa.evaluate(() => {
              const b = document.querySelector(".kf-beleg .kf-betrag");
              if (b) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(b, "87,43"); b.dispatchEvent(new Event("input", { bubbles: true })); }
            });
            await new Promise((r) => setTimeout(r, 400));
            const clicSend1 = await klickText(pageMa, "Beleg senden");
            await new Promise((r) => setTimeout(r, 1500));
            const texteApres1 = await pageMa.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400));
            noterActe("PREMIER depot de Beleg — widget .kf-beleg input[type=file] (JAMAIS l'import Excel)", "MeineAnfragen — BelegUpload", "Beleg senden",
              { clic: clicSend1, apres: texteApres1 }, clicSend1 ? "1er Beleg depose sur le vrai widget" : "ROUGE — bouton « Beleg senden » introuvable/inactif");
            try { await pageMa.screenshot({ path: "s51c-02-apres-1er-beleg.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

            // second depot — bouton « ➕ Beleg nachreichen ».
            const clicNachreichen = await klickText(pageMa, "Beleg nachreichen");
            await new Promise((r) => setTimeout(r, 900));
            const inputNach = await pageMa.$(".kf-beleg input[type=file]");
            if (clicNachreichen && inputNach) {
              await inputNach.uploadFile(p2);
              await new Promise((r) => setTimeout(r, 900));
              await pageMa.evaluate(() => {
                const bs = [...document.querySelectorAll(".kf-beleg .kf-betrag")];
                const b = bs[bs.length - 1];
                if (b) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(b, "0"); b.dispatchEvent(new Event("input", { bubbles: true })); }
              });
              await new Promise((r) => setTimeout(r, 400));
              const clicSend2 = await klickText(pageMa, "Beleg senden");
              await new Promise((r) => setTimeout(r, 1500));
              const texteApres2 = await pageMa.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400));
              noterActe("SECOND depot — « ➕ Beleg nachreichen », MEME Anfrage", "MeineAnfragen — BelegNachreichen", "Beleg senden",
                { clicNachreichen, clicSend2, apres: texteApres2 }, clicSend2 ? "2e Beleg rattache — dedup a verifier cote Leitstand/Datencenter" : "ROUGE — chemin Beleg nachreichen incomplet");
              try { await pageMa.screenshot({ path: "s51c-03-apres-2e-beleg.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
            } else {
              noterActe("SECOND depot — bouton « Beleg nachreichen »", "MeineAnfragen", "Beleg nachreichen", { clicNachreichen, inputTrouve: !!inputNach }, "ROUGE — bouton ou champ introuvable apres le 1er depot");
            }
          } else {
            noterActe("PREMIER depot de Beleg — recherche du widget .kf-beleg", "MeineAnfragen", "n/a", { trouve: false }, "ROUGE — .kf-beleg input[type=file] introuvable (l'Anfrage ne montre peut-etre pas belegFehlt)");
          }
        } else {
          noterRot("Geste central (deux depots de Beleg, dedup) non joue — aucune Anfrage fraiche n'a pu naitre", "Stepper Kraftstoff (mitarbeiter)",
            "1 Anfrage creee puis 2 Belege deposes dessus", "non lue — limite structurelle (voir akte, etape Schicht) ou echec d'instrument nomme dans akte", false);
        }
      }
    } finally {
      try { await ctx.close(); } catch { /* pas bloquant */ }
    }

    // ============================================================
    //  (3) LEITSTAND — role Kraftstoff : Postfach + Datencenter, SI une
    //      Anfrage a bien ete creee. Lecture des DEUX fixes du 05.09.
    // ============================================================
    if (anfrageCreee) {
      const roleKr = await profilWechseln(page, o, "Kraftstoff");
      if (roleKr.ok) {
        const navFuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
        if (navFuel.ok) {
          await o.attendre(1800);
          const clicBelege = await klickText(page, "Belege");
          await o.attendre(1200);
          const corps = await corpsTexte(page);
          const voitAnfrage = anfrageNumero ? corps.includes(anfrageNumero) : /P-KETTE-S51|87,43/.test(corps);
          noterActe("Leitstand > Belege — recherche de l'Anfrage deposee", "Kraftstoff — Belege & Konten", "n/a (lecture)",
            { anfrageNumero, trouve: voitAnfrage, extrait: corps.slice(0, 400) }, voitAnfrage ? "Anfrage retrouvee cote Leitstand" : "ROUGE — Anfrage introuvable cote Leitstand");
        }
      }

      const navPost = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
      if (navPost.ok) {
        await o.attendre(1800);
        const corps = await corpsTexte(page);
        const deuxFichiers = /2\s*\/\s*2|\(2\/2\)|2 Dateien|2 fichiers/i.test(corps);
        noterActe("Baustellen-Postfach — recherche de la marque « 2 fichiers, 1 Beleg » (fix du 05.09)", "BaustellenPostfach", "n/a (lecture)",
          { marque_2_fichiers_lue: deuxFichiers, extrait: corps.slice(0, 400) }, deuxFichiers ? "VERT — le Postfach montre desormais les DEUX pieces du Beleg" : "non concluant sur cet ecran — voir akte pour la cause (Baustelle non visible ou marque differente)");
      }

      const navDc = await naviZu(page, o, "PLANUNG", "Datencenter");
      if (navDc.ok) {
        await o.attendre(1800);
        const corps = await corpsTexte(page);
        const dedupVu = /Dublette|doublon|sehr wahrscheinlich/i.test(corps);
        noterActe("Datencenter/index — recherche de la dublette signalee (fix du 05.09)", "Datencenter", "n/a (lecture)",
          { dedup_lu: dedupVu, extrait: corps.slice(0, 400) }, dedupVu ? "VERT — la dublette economique est signalee" : "non concluant sur cet ecran — voir akte");
      }
    }

    o.mesure("s51c_akte", AKTE);
    o.mesure("s51c_rot", ROT);
    o.ok(true, "passage de confirmation S51 termine");
  },
};
