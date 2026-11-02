// ============================================================
//  06.09.2026 — S51 « Ein Beleg, zweimal eingereicht » · LA NACHMESSUNG DU
//  CORRECTEUR. Sonde de remplacement des lectures S51 de
//  `s50-51-52-konf2-voie2.schirm.mjs` (l.491-580 et l.645-712).
//
//  POURQUOI ELLE EXISTE. S51.confirm.json (voie 2) rend les TROIS lignes
//  `repariert[]` ROUGES, en disant lui-meme son doute : « deux widgets
//  BelegUpload coexistaient AVANT mon 1er envoi (inputsAvantEnvoi=2) ».
//  Le correcteur a relu le code ET la sonde : c'est un FAUX ROUGE
//  D'INSTRUMENT. QUATRE causes, chacune suffisante a elle seule, aucune
//  dans le code de la maison — et une seule des quatre avait ete vue :
//
//   (a) LE SELECTEUR N'ETAIT PAS SCOPE A UNE CARTE. `MeineAnfragen` rend UNE
//       carte `.kf-item` PAR Anfrage, et le widget `.kf-beleg` sur chacune
//       dont le Beleg manque (MeineAnfragen.jsx l.396 : `{fehlt && !nurLesen
//       && <BelegUpload/>}`). La sonde prenait
//       `document.querySelector(".kf-beleg input[type=file]")` — LE PREMIER
//       DE LA PAGE. Avec deux demandes ouvertes chez le meme homme (ce que
//       le temoin partage portait), le 1er depot, le « second depot plein »
//       et le nachreichen ont pu viser TROIS cartes differentes.
//
//   (b) LE SECOND DEPOT PLEIN A ATTERRI SUR L'AUTRE TRANSACTION — et la, il
//       DOIT reussir. La garde ne vaut que par transaction
//       (`belegEinreichen`, repository.js l.537 : `alt && alt.status !==
//       "fehlt"` -> « Tankbeleg bereits eingereicht »). Aucun refus n'etait
//       a lire : la sonde ne mesurait pas l'invariant, elle mesurait un
//       depot legitime sur une AUTRE demande.
//
//   (c) LE BOUTON DU NACHREICHEN NE S'APPELLE PAS « Beleg senden ». Le
//       widget `BelegNachreichen` (MeineAnfragen.jsx l.282) envoie par
//       « Nachreichen » (« Wird nachgereicht … » pendant). La sonde
//       cliquait « Beleg senden » : elle a donc (au mieux) reclique le
//       widget PLEIN d'une autre carte. La seconde piece n'a jamais rejoint
//       le Beleg — et la marque « 1/2 » / « 2/2 » n'existe QUE sur un Beleg
//       a deux pieces (datencenter/logic.js § (3) ; BaustellenPostfach.jsx
//       l.1014-1021). Il n'y avait rien a lire, ni au Postfach ni au
//       Datencenter : les deux ROUGES sont le meme.
//
//   (d) LE POSTFACH A ETE LU SUR LE MAUVAIS KASTEN. `BaustellenPostfach`
//       ouvre sur `baustellen[0].key` (l.473) et ne montre que les Tankbelege
//       RANGES sur CE Kasten (`postfachKraftstoff`, tbZuordnung). La sonde
//       n'a jamais choisi le chantier de la Schicht du Beleg. Et le
//       Datencenter, lui, ouvre sur « Mein Bereich » (`nurMeine=true`,
//       hooks.js l.82) : un profil qui ne possede pas la categorie
//       `tankbeleg` (kraftstoff/lnb, ou tout regard global) n'y voit rien.
//
//  LES QUATRE SONT TENUES AU BANC (6 mesures, vertes du premier coup) :
//  src/modules/kraftstoff/__tests__/agenten-konf2-S51-zwei-widgets-eine-transaktion.test.js
//
//  CE QUE CETTE SONDE JOUE, DANS CET ORDRE — TOUT EST SCOPE A UNE CARTE,
//  retrouvee a chaque re-rendu PAR SA SIGNATURE (titre + « Gesendet: … »),
//  jamais par un index de page :
//   1. session p-rolle-mitarbeiter (2e contexte du meme Chrome), onglet
//      Anträge > Kraftstoff > apercu « Meine Anfragen » ;
//   2. COMPTE des cartes et des widgets AVANT tout geste — c'est la mesure
//      qui explique `inputsAvantEnvoi=2` (et ce n'est pas un defaut) ;
//   3. sur LA carte choisie : photo + montant + « Beleg senden » ;
//   4. sur LA MEME carte : la garde se lit a la FERMETURE de la porte —
//      plus de « Tankbeleg fehlt », plus de widget plein, un « 🧾 Beleg: … »
//      et un « ➕ Beleg nachreichen » (repariert[2]) ;
//   5. sur LA MEME carte : « Beleg nachreichen » -> 2e fichier -> 0 € ->
//      bouton « Nachreichen » ; puis lecture des deux pieces « 📎 1 » « 📎 2 »
//      DANS LA CARTE (Bloc 16) — la preuve la plus proche du geste ;
//   6. Administrator : Baustellen-Postfach, chantier CHOISI par le champ
//      « Suche » avec le nom lu sur la carte, marque « 1/2 » / « 2/2 »
//      (repariert[0]) ;
//   7. Administrator : Datencenter, « 🗄 Ganzes Haus » puis recherche du
//      montant, deux lignes « (1/2) » / « (2/2) » (repariert[1]).
//
//  PRECONDITION, DITE ICI POUR QU'ON NE LA CONFONDE PAS AVEC UN DEFAUT :
//  cette sonde ne cree PAS d'Anfrage (c'est le geste de S50) ; elle a besoin
//  d'une demande DEJA accordee dont le Tankbeleg manque encore. S'il n'y en a
//  aucune, elle le DIT et ne rend aucun verdict — ce n'est ni un vert ni un
//  rouge, et surtout pas « ecran manquant ».
//
//  DOCTRINE : aucun des 66 reels touche, aucune Globale Demo, aucun
//  Werksreset. Le sol : les deux fichiers de test vivent dans l'ecluse, hors
//  du depot ; le Beleg depose reste sur la demande du temoin (P-KETTE / role).
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";
import { profilWechseln, corpsTexte, boutonsVisibles } from "./_s49-51-voie3-gemeinsam.mjs";

// Un JPEG valide de 1x1 px — le meme que la voie 2 : ce qui compte est qu'un
// vrai fichier traverse `prepFile`, pas ce qu'il montre.
const JPEG_B64 = "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAj/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=";

function fichiersTest(dir) {
  mkdirSync(dir, { recursive: true });
  const p1 = join(dir, "p-kette-s51-k2n-foto.jpg");
  const p2 = join(dir, "p-kette-s51-k2n-scan.jpg");
  writeFileSync(p1, Buffer.from(JPEG_B64, "base64"));
  writeFileSync(p2, Buffer.from(JPEG_B64, "base64"));
  return { p1, p2 };
}

const BILD = "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/";
try { mkdirSync(BILD, { recursive: true }); } catch { /* deja la */ }
const shot = async (page, nom) => { try { await page.screenshot({ path: BILD + nom, type: "png" }); } catch { /* pas bloquant */ } };

const AKTE = [];
const ROT = [];
const noter = (akt, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), verdikt });
};
const rot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), ecran_manquant });
};

const dodo = (ms) => new Promise((r) => setTimeout(r, ms));
const MONTANT = "42,00";   // ce que le Mitarbeiter tape — sa saisie fait foi

// ------------------------------------------------------------
//  Le telephone du Mitarbeiter n'a pas de `.side-nav` : on passe par
//  `nav.tabbar` > « Anträge » > bouton `.kf-entry` « Kraftstoff »
//  (correction d'instrument du 06.09, voie 2).
// ------------------------------------------------------------
async function versKraftstoff(pageMa) {
  await pageMa.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Zur[üu]ck/i.test((x.innerText || "").trim()));
    if (b) b.click();
  }).catch(() => {});
  await dodo(500);
  const navAntr = await pageMa.evaluate(() => {
    const b = [...document.querySelectorAll("nav.tabbar button")].find((x) => (x.innerText || "").includes("Anträge"));
    if (!b) return { ok: false, grund: "onglet « Anträge » absent de nav.tabbar" };
    b.click(); return { ok: true };
  });
  await dodo(900);
  const clicEntry = await pageMa.evaluate(() => {
    const b = [...document.querySelectorAll("button.kf-entry")].find((x) => (x.innerText || "").includes("Kraftstoff"));
    if (!b) return { ok: false, grund: "bouton kf-entry « Kraftstoff » absent" };
    if (b.disabled) return { ok: false, grund: "bouton desactive (nurLesen)" };
    b.click(); return { ok: true };
  });
  await dodo(1200);
  return { navAntr, clicEntry };
}

/** L'etat de CHAQUE carte `.kf-item` — c'est la seule unite qui a un sens :
 *  une carte = une Anfrage = une transaction = un Beleg. */
const cartesLire = (pg) => pg.evaluate(() => [...document.querySelectorAll(".kf-item")].map((c, i) => {
  const txt = (c.innerText || "").replace(/\s+/g, " ").trim();
  const gesendet = (txt.match(/Gesendet:\s*([0-9.,]+\s*€)/) || [])[1] || "";
  return {
    i,
    titel: ((c.querySelector(".kf-item-t") || {}).innerText || "").replace(/\s+/g, " ").trim(),
    signatur: [((c.querySelector(".kf-item-t") || {}).innerText || "").trim(), gesendet].filter(Boolean).join(" | "),
    gesendet,
    tankbelegFehlt: /Tankbeleg fehlt/.test(txt),
    uploadWidget: !!c.querySelector(".kf-beleg input[type=file]"),
    belegOk: !!c.querySelector(".kf-belegok"),
    belegZeile: ((c.querySelector(".kf-belegok") || {}).innerText || "").replace(/\s+/g, " ").trim(),
    nachreichenKnopf: [...c.querySelectorAll("button")].some((b) => /Beleg nachreichen/.test(b.innerText || "")),
    klammern: [...c.querySelectorAll(".kf-belegok button")].map((b) => (b.innerText || "").trim()),
    auszug: txt.slice(0, 180),
  };
}));

/** La MEME carte apres un re-rendu — retrouvee par sa signature, jamais par
 *  un index de page (une carte peut naitre ou mourir entre deux lectures). */
async function carteHandle(pg, signatur) {
  const cartes = await pg.$$(".kf-item");
  for (const c of cartes) {
    const s = await c.evaluate((el) => {
      const txt = (el.innerText || "").replace(/\s+/g, " ").trim();
      const g = (txt.match(/Gesendet:\s*([0-9.,]+\s*€)/) || [])[1] || "";
      return [((el.querySelector(".kf-item-t") || {}).innerText || "").trim(), g].filter(Boolean).join(" | ");
    });
    if (s === signatur) return c;
  }
  return null;
}

/** Clic d'un bouton DE CETTE CARTE, par son libelle exact d'ecran. */
const clicDansCarte = (carte, mot) => carte.evaluate((c, m) => {
  const b = [...c.querySelectorAll("button")].find((x) => (x.innerText || "").includes(m));
  if (!b) return { ok: false, grund: `bouton « ${m} » absent de la carte`, boutons: [...c.querySelectorAll("button")].map((x) => (x.innerText || "").replace(/\s+/g, " ").trim()) };
  if (b.disabled) return { ok: false, grund: "bouton desactive", texte: (b.innerText || "").trim() };
  b.click(); return { ok: true, texte: (b.innerText || "").replace(/\s+/g, " ").trim() };
}, mot);

/** Le champ Betrag DE CETTE CARTE (le dernier : le widget ouvert est en bas). */
const betragDansCarte = (carte, val) => carte.evaluate((c, v) => {
  const champs = [...c.querySelectorAll(".kf-beleg .kf-betrag")];
  const el = champs[champs.length - 1];
  if (!el) return { ok: false, grund: "aucun `.kf-beleg .kf-betrag` dans la carte" };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("blur", { bubbles: true }));
  return { ok: true, champs: champs.length };
}, val);

export const probe = {
  nom: "s51-konf2-nachmessung",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S51.confirm.json (ROUGE d'instrument) + 2026-09-05/51.fix.json — les 3 lignes repariert[], rejouees scopees a UNE carte",
  joue: async (page, o) => {
    let ctx = null;
    try {
      await page.goto(o.base, { waitUntil: "networkidle2" });
      const maison = await aufDerMaison(page, o);
      o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
      if (!maison.ok) return;
      o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

      const { p1, p2 } = fichiersTest(join(process.env.JOSAN_V10_SCHLEUSE_DIR || ".", "tmp"));

      // ============================================================
      //  CONTEXTE ISOLE — le telephone du Mitarbeiter.
      // ============================================================
      ctx = await page.browser().createBrowserContext();
      const pageMa = await ctx.newPage();
      const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
      o.ok(conn.ok, `session p-rolle-mitarbeiter vivante${conn.ok ? "" : ` — ${conn.grund}`}`);
      if (!conn.ok) {
        // Compte injoignable : le SEUL motif « sans mesure » admis.
        o.ohneMessung("S51 — le compte p-rolle-mitarbeiter ne se connecte pas : aucune mesure rendue");
        return;
      }
      await pageMa.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await dodo(900);

      const nav = await versKraftstoff(pageMa);
      o.mesure("s51n_nav", nav);
      if (!nav.clicEntry.ok) { o.ohneMessung("S51 — l'ecran Kraftstoff du telephone n'est pas atteint : " + JSON.stringify(nav)); return; }

      // ------------------------------------------------------------
      //  ② LE COMPTE AVANT TOUT GESTE — la mesure qui explique le rouge.
      // ------------------------------------------------------------
      const avant = await cartesLire(pageMa);
      await shot(pageMa, "s51-k2n-01-avant.png");
      const offerts = avant.filter((c) => c.uploadWidget);
      o.mesure("s51n_cartes_avant", avant.slice(0, 12));
      noter("Compte des cartes et des widgets AVANT tout envoi — `inputsAvantEnvoi` de la voie 2 relu a la bonne unite",
        "MeineAnfragen (Kraftstoff, Mitarbeiter)", "n/a (lecture)",
        { cartes: avant.length, cartesAvecWidget: offerts.length, signatures: offerts.map((c) => c.signatur) },
        `LECTURE — ${offerts.length} carte(s) portent un widget de depot sur ${avant.length} carte(s). Un widget PAR Anfrage dont le Beleg manque : ${offerts.length > 1 ? "plusieurs widgets simultanes sont l'etat NORMAL d'un homme qui doit plusieurs tickets, pas un doublon d'ecran" : "un seul chemin de depot ouvert"}.`);

      if (!offerts.length) {
        o.mesure("s51n_precondition", "aucune Anfrage genehmigt dont le Tankbeleg manque — rien a deposer");
        o.ohneMessung("S51 — precondition absente : le temoin n'a aucune demande accordee sans Tankbeleg (jouer S50/une Freigabe d'abord). Ni vert, ni rouge, ni ecran manquant.");
        return;
      }

      // La carte de travail : la PREMIERE qui offre un depot. On garde sa
      // signature — c'est elle, et elle seule, qu'on suivra jusqu'au bout.
      const cible = offerts[0];
      o.mesure("s51n_carte_cible", cible);
      const baustelle = (cible.titel || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();

      // ------------------------------------------------------------
      //  ③ PREMIER DEPOT — DANS LA CARTE.
      // ------------------------------------------------------------
      let carte = await carteHandle(pageMa, cible.signatur);
      if (!carte) { o.ohneMessung("S51 — la carte cible a disparu entre la lecture et le geste"); return; }
      const inp1 = await carte.$(".kf-beleg input[type=file]");
      if (!inp1) { o.ohneMessung("S51 — le widget de la carte cible n'expose pas son input fichier"); return; }
      await inp1.uploadFile(p1);
      await dodo(1500);
      const betrag1 = await betragDansCarte(carte, MONTANT);
      await dodo(400);
      const envoi1 = await clicDansCarte(carte, "Beleg senden");
      await dodo(2200);
      o.mesure("s51n_envoi1", { betrag1, envoi1 });
      await shot(pageMa, "s51-k2n-02-apres-1er-beleg.png");

      // ------------------------------------------------------------
      //  ④ repariert[2] — LA GARDE SE LIT A LA FERMETURE DE LA PORTE.
      //     Le refus « bereits eingereicht » est le mot de la PORTE
      //     (`belegEinreichen`) ; l'ECRAN, lui, ferme le chemin : plus de
      //     widget plein sur CETTE carte, un « Beleg nachreichen » a la
      //     place. C'est cela qu'on lit — sur la MEME carte, jamais sur la
      //     page.
      // ------------------------------------------------------------
      const apres1 = await cartesLire(pageMa);
      const meme = apres1.find((c) => c.signatur === cible.signatur) || null;
      const autresWidgets = apres1.filter((c) => c.uploadWidget && c.signatur !== cible.signatur);
      const ferme = !!(meme && !meme.tankbelegFehlt && !meme.uploadWidget && meme.belegOk && meme.nachreichenKnopf);
      noter("Garde d'invariant (repariert[2]) — apres le 1er depot, un SECOND depot plein sur LA MEME transaction n'a plus de chemin a l'ecran ; seul « Beleg nachreichen » (belegErgaenzen) subsiste",
        "MeineAnfragen — la carte du depot", "Beleg senden",
        { carteApres: meme, autresCartesAvecWidget: autresWidgets.map((c) => c.signatur),
          note: "les widgets qui restent appartiennent a D'AUTRES demandes — c'est sur l'un d'eux que le « 2e depot plein » de la voie 2 a atterri" },
        ferme
          ? "VERT — sur la carte du depot : « Tankbeleg fehlt » a disparu, le widget plein n'existe plus, la ligne « 🧾 Beleg: … » et le bouton « ➕ Beleg nachreichen » sont la. Le second belegEinreichen n'a plus de porte."
          : `ROUGE — la carte du depot montre encore un chemin de depot plein : ${JSON.stringify(meme)}`);
      if (!ferme) rot("Un 2e depot plein sur la meme transaction doit etre impossible depuis l'ecran",
        "MeineAnfragen (Kraftstoff, Mitarbeiter)",
        "sur la carte du depot : plus de « Tankbeleg fehlt », plus de widget plein, « ➕ Beleg nachreichen » a la place",
        JSON.stringify(meme), false);

      // ------------------------------------------------------------
      //  ⑤ LE SECOND FICHIER — PAR SA VRAIE PORTE : « Nachreichen ».
      // ------------------------------------------------------------
      carte = await carteHandle(pageMa, cible.signatur);
      const ouvre = carte ? await clicDansCarte(carte, "Beleg nachreichen") : { ok: false, grund: "carte introuvable" };
      await dodo(900);
      carte = await carteHandle(pageMa, cible.signatur);
      const inp2 = carte ? await carte.$(".kf-beleg input[type=file]") : null;
      let betrag2 = null; let envoi2 = null;
      if (inp2) {
        await inp2.uploadFile(p2);
        await dodo(1500);
        carte = await carteHandle(pageMa, cible.signatur);
        betrag2 = await betragDansCarte(carte, "0");
        await dodo(400);
        // LE BOUTON S'APPELLE « Nachreichen » — jamais « Beleg senden ».
        envoi2 = await clicDansCarte(carte, "Nachreichen");
        await dodo(2200);
      }
      o.mesure("s51n_envoi2", { ouvre, inputTrouve: !!inp2, betrag2, envoi2 });
      await shot(pageMa, "s51-k2n-03-apres-nachreichen.png");

      const apres2 = await cartesLire(pageMa);
      const memeApres = apres2.find((c) => c.signatur === cible.signatur) || null;
      const deuxKlammern = !!(memeApres && memeApres.klammern.filter((k) => /📎/.test(k)).length >= 2);
      noter("Un Beleg, DEUX pieces — lues sur la carte meme (Bloc 16 : « consulter les pieces jointes apres l'envoi »)",
        "MeineAnfragen — ligne « 🧾 Beleg » de la carte", "Nachreichen",
        { belegZeile: memeApres && memeApres.belegZeile, klammern: memeApres && memeApres.klammern },
        deuxKlammern
          ? `VERT — la ligne du Beleg porte DEUX pieces ouvrables (${(memeApres.klammern || []).join(" / ")}) et UN SEUL montant : ${memeApres.belegZeile}`
          : `ROUGE — une seule piece lue sur la carte : ${JSON.stringify(memeApres)}`);
      if (!deuxKlammern) rot("Un Beleg a deux fichiers doit ouvrir ses deux pieces chez le Mitarbeiter",
        "MeineAnfragen — ligne « 🧾 Beleg »", "deux boutons « 📎 1 » et « 📎 2 »",
        JSON.stringify(memeApres), false);

      try { await ctx.close(); } catch { /* pas bloquant */ }
      ctx = null;

      // ============================================================
      //  ⑥ repariert[0] — LE DOSSIER DU CHANTIER, SUR LE BON KASTEN.
      // ============================================================
      await profilWechseln(page, o, "Administrator");
      const navPost = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
      o.ok(navPost.ok, `PLANUNG > Baustellen-Postfach atteint${navPost.ok ? "" : ` — ${navPost.grund}`}`);
      if (navPost.ok) {
        await dodo(1600);
        // LE GESTE QUI MANQUAIT : choisir le chantier. Le champ « Suche » du
        // selecteur saute au 1er resultat (BaustellenPostfach.jsx l.477-479).
        const choisi = await page.evaluate((nom) => {
          const inp = document.querySelector(".plan-toolbar input.inp.search")
            || [...document.querySelectorAll("input.inp.search")][0];
          if (!inp) return { ok: false, grund: "champ « Suche » du selecteur absent" };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, nom);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return { ok: true, gesucht: nom };
        }, baustelle);
        await dodo(1800);
        const gewaehlt = await page.evaluate(() => {
          const s = document.querySelector(".plan-toolbar select.inp");
          return s ? (s.options[s.selectedIndex] || {}).text || "" : "";
        });
        const corpsPostfach = await corpsTexte(page);
        const boutons = await boutonsVisibles(page);
        const marque = /📎\s*\d\s*\/\s*\d/.test(corpsPostfach) || boutons.some((b) => /\d\s*\/\s*\d/.test(b) && /📎/.test(b));
        await shot(page, "s51-k2n-04-postfach.png");
        o.mesure("s51n_postfach", { choisi, gewaehlt, marque, boutonsKlammer: boutons.filter((b) => /📎/.test(b)).slice(0, 10) });
        noter("Baustellen-Postfach (repariert[0]) — le Beleg a deux pieces montre les DEUX, marque « 1/2 » / « 2/2 »",
          `BaustellenPostfach > « ${gewaehlt || baustelle} », section KRAFTSTOFF & TANKBELEGE`, "📎",
          { chantierChoisi: gewaehlt, recherche: baustelle, boutons: boutons.filter((b) => /📎/.test(b)).slice(0, 10),
            extrait: (corpsPostfach.match(/KRAFTSTOFF & TANKBELEGE[\s\S]{0,400}/) || [""])[0] },
          marque
            ? "VERT — les deux pieces du meme Beleg sont ouvrables depuis le dossier (« 📎 1/2 », « 📎 2/2 »)"
            : "ROUGE — marque « 1/2 » / « 2/2 » non lue sur le Kasten choisi (voir gelesen : le Tankbeleg y est-il RANGE ? la Zuordnung se pose au depot avec les Baustellen cochees, sinon a la Prüfung)");
        if (!marque) rot("Le dossier de la Baustelle doit montrer les 2 fichiers d'un Beleg",
          `PLANUNG > Baustellen-Postfach > ${gewaehlt || baustelle}`,
          "« 📎 1/2 » et « 📎 2/2 » sur la ligne du Tankbeleg",
          (corpsPostfach.match(/KRAFTSTOFF & TANKBELEGE[\s\S]{0,300}/) || [""])[0], false);
      } else {
        rot("Le dossier de la Baustelle doit montrer les 2 fichiers d'un Beleg",
          "PLANUNG > Baustellen-Postfach", "ecran atteint", navPost.grund, true);
      }

      // ============================================================
      //  ⑦ repariert[1] — LE DATENCENTER, TOUT LE HAUS.
      // ============================================================
      const navDc = await naviZu(page, o, "PLANUNG", "Datencenter");
      o.ok(navDc.ok, `PLANUNG > Datencenter atteint${navDc.ok ? "" : ` — ${navDc.grund}`}`);
      if (navDc.ok) {
        await dodo(1600);
        // « Mein Bereich » est l'etat de depart : un profil qui ne possede pas
        // la categorie `tankbeleg` n'y verrait rien. On demande TOUT LE HAUS.
        const ganz = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /Ganzes Haus/.test(x.innerText || ""));
          if (!b) return { ok: false, grund: "bouton « Ganzes Haus » absent" };
          b.click(); return { ok: true };
        });
        await dodo(1000);
        const cherche = await page.evaluate((q) => {
          const inp = [...document.querySelectorAll("input.inp.search")].pop();
          if (!inp) return { ok: false, grund: "champ de recherche absent" };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, q);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return { ok: true, gesucht: q };
        }, "Tankbeleg " + MONTANT);
        await dodo(1500);
        const corpsDc = await corpsTexte(page);
        const deuxLignes = /\(1\/2\)/.test(corpsDc) && /\(2\/2\)/.test(corpsDc);
        await shot(page, "s51-k2n-05-datencenter.png");
        o.mesure("s51n_datencenter", { ganz, cherche, deuxLignes, extrait: corpsDc.slice(0, 900) });
        noter("Datencenter (repariert[1]) — le Beleg a deux fichiers est indexe en DEUX lignes « (1/2) » / « (2/2) » (tb:<id>, tb:<id>#2)",
          "PLANUNG > Datencenter — index des documents", "🗄 Ganzes Haus + recherche",
          { deuxLignes, extrait: corpsDc.slice(0, 600) },
          deuxLignes
            ? "VERT — les deux lignes « (1/2) » et « (2/2) » sont dans l'index : aucun fichier sans ligne"
            : "ROUGE — les deux lignes ne sont pas retrouvees (voir extrait)");
        if (!deuxLignes) rot("Le Datencenter doit indexer les 2 fichiers d'un Beleg en 2 lignes",
          "PLANUNG > Datencenter", "« Tankbeleg … (1/2) » et « … (2/2) »", corpsDc.slice(0, 400), false);
      } else {
        rot("Le Datencenter doit indexer les 2 fichiers d'un Beleg en 2 lignes",
          "PLANUNG > Datencenter", "ecran atteint", navDc.grund, true);
      }
    } catch (e) {
      o.mesure("s51n_exception", String((e && e.message) || e).slice(0, 500));
    } finally {
      try { if (ctx) await ctx.close(); } catch { /* pas bloquant */ }
      o.mesure("konf2_akte", AKTE);
      o.mesure("konf2_rot", ROT);
    }
  },
};
