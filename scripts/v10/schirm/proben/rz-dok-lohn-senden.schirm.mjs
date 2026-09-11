// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — LA DOCUMENTATION S'ENVOIE À LA GESCHÄFTSFÜHRUNG
//  (profil lohn, preuve n°6 du développeur, 11.09.2026).
//
//  CE QU'ELLE PROUVE : « Senden an = Geschäftsführung » puis « 📨 Senden »
//  rend le toast « ✓ Dokumentation an Geschäftsführung gesendet », et la
//  pièce part avec son nom — celui que l'écran annonçait déjà.
//
//  C'EST LA SEULE RECETTE DE CE JEU QUI ÉCRIT DANS LE MONDE, et le pupitre
//  l'a nommée : un fichier au magasin (`file:<id>`), une cloche chez la
//  chefin, deux lignes de journal. Rien ne s'efface derrière : une cloche
//  reçue est justement ce que la preuve n°7 (rz-dok-chefin-glocke) va lire.
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781) :
//   · logic.js#ABTEILUNGEN : le profil `lohn` répond de DEUX Abteilungen —
//     « 🏗 Durchführung » (l.161, `profile:["einsatzleiter","teamleiter","lohn"]`)
//     et « 💶 Lohnbuchhaltung » (l.174). L'ordre du catalogue met la
//     Durchführung EN PREMIER, et l'écran choisit d'emblée `meine[0]`
//     (DokumentationBereich.jsx) : sans un choix explicite, la pièce envoyée
//     serait celle de la Durchführung, et la cloche de la chefin dirait
//     « Dokumentation Durchführung — … ». La recette choisit donc
//     « 💶 Lohnbuchhaltung » et le MESURE.
//   · logic.js#EMPFAENGER l.223 : trois destinataires — Geschäftsführung
//     (`dispo:chefin`), Teamleiter, Administrator. L'écran ouvre sur
//     « chefin » (`useState("chefin")`), ce qui est déjà le bon : on le pose
//     quand même, pour que la preuve ne dépende pas d'un défaut d'usine.
//   · DokumentationBereich.jsx#senden : `erstellen()` puis `pdfDatenUrl()`
//     puis `dokumentationRepository.senden(...)`, et enfin
//     `sagen("Dokumentation an " + res.an.label + " gesendet")` — le toast
//     s'écrit « ✓ » + la phrase (`sagen` préfixe le ✓).
//   · repository.js#senden l.582 : la pièce est DÉPOSÉE d'abord (`saveFile`),
//     la cloche part ensuite avec `dateien:[id]` et `dateiName`, puis la trace
//     « dokumentation_gesendet ». L'ordre compte, et c'est pour cela que la
//     recette attend le toast jusqu'à 120 s plutôt que de conclure en trois
//     secondes (REZEPTE §7.14 : l'écran attend la journalisation).
//
//  Se joue sous profil-vt2609-lohn, horloge APRÈS la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-lohn
//      --filtre rz-dok-lohn-senden
//
//  À JOUER AVANT rz-dok-chefin-glocke : c'est cette recette qui fabrique la
//  cloche que l'autre va lire. Le nom du fichier envoyé est consigné dans la
//  mesure `gesendete_datei` du rapport.
// ============================================================
import {
  WORTE, anfangRolle, zumDokumentation, schirmLesen,
  abteilungWaehlen, zeitraumWaehlen, empfaengerWaehlen, datumSetzen, inhaltAnzeigen,
  klick, toastsHolen, schreibungenAbwarten,
  KAMPAGNE_TAGE, dateinameFuer, enthaelt, warten,
} from "./_rz-dok-gemeinsam.mjs";

const ROLLE = "Lohnbuchhaltung";
const TAG = process.env.JOSAN_V10_DOK_TAG || KAMPAGNE_TAGE[0];
const ERWARTETER_TOAST = `Dokumentation an ${WORTE.empfaengerGf} gesendet`;

/** Ramasse les toasts jusqu'à en voir un qui porte `muster`, ou jusqu'au cap.
 *  `toastsHolen` vide la boîte à chaque passage : on accumule nous-mêmes. */
async function toastAbwarten(page, muster, sekunden) {
  const fin = Date.now() + sekunden * 1000;
  const alle = [];
  for (;;) {
    const neu = await toastsHolen(page).catch(() => []);
    for (const t of neu) alle.push(t);
    const treffer = alle.find((t) => enthaelt(t.text, muster));
    if (treffer) return { ok: true, treffer, alle };
    if (Date.now() > fin) return { ok: false, alle };
    await warten(600);
  }
}

export const probe = {
  nom: "rz-dok-lohn-senden",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuve 6 : « Senden an » = Geschäftsführung, puis le toast de l'envoi",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    const nav = await zumDokumentation(page, o);
    o.ok(nav.ok, `écran « ${WORTE.menuGruppe} › ${WORTE.menuEintrag} » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;

    const schirm = await schirmLesen(page);
    o.mesure("schirm", schirm);
    if (!schirm) { o.ok(false, "la section 📘 de la Dokumentation est rendue"); return; }
    const libelles = (schirm.abteilungen || []).map((x) => x.text);
    o.mesure("abteilungen_angeboten", libelles);
    o.ok(libelles.includes(WORTE.abtLohn), `« ${WORTE.abtLohn} » est offerte au profil (lu : ${JSON.stringify(libelles)})`);
    o.mesure("abteilung_beim_oeffnen", schirm.abteilungGewaehlt);
    o.ok(libelles.includes(WORTE.abtDurchfuehrung),
      `le profil répond aussi de « ${WORTE.abtDurchfuehrung} » — c'est elle qui est choisie d'emblée, il faut donc choisir`);

    const empfaenger = (schirm.empfaenger || []).map((x) => x.text);
    o.mesure("empfaenger_angeboten", empfaenger);
    for (const e of [WORTE.empfaengerGf, WORTE.empfaengerTl, WORTE.empfaengerAdmin]) {
      o.ok(empfaenger.includes(e), `le destinataire « ${e} » est offert (lu : ${JSON.stringify(empfaenger)})`);
    }

    // ---------- la pièce : Lohnbuchhaltung, un jour du cahier ----------
    o.ok(await abteilungWaehlen(page, WORTE.abtLohn), `l'Abteilung « ${WORTE.abtLohn} » est choisie`);
    o.ok(await datumSetzen(page, TAG), `le jour du monde ${TAG} est posé`);
    o.ok(await zeitraumWaehlen(page, "Tag"), "la période « Tag » est choisie");
    await warten(700);

    const kopf = await schirmLesen(page);
    const erwarteterName = dateinameFuer("Lohnbuchhaltung", "Tag", TAG);
    o.mesure("gesendete_datei", kopf && kopf.dateiname);
    o.mesure("kopfzeile", { hinweise: kopf && kopf.hinweise, abteilung: kopf && kopf.abteilungGewaehlt });
    o.ok(!!kopf && kopf.abteilungGewaehlt === WORTE.abtLohn,
      `l'écran travaille bien sur « ${WORTE.abtLohn} » (lu : « ${kopf && kopf.abteilungGewaehlt} »)`);
    o.ok(!!kopf && kopf.dateiname === erwarteterName,
      `l'écran annonce « ${erwarteterName} » (lu : « ${kopf && kopf.dateiname} ») — c'est ce nom que la cloche de la chefin devra porter`);

    // Un aperçu AVANT l'envoi : « une pièce vide qui part à la Geschäftsführung
    // est pire qu'un silence » (en-tête du composant). On mesure ce qui part.
    const vor = await inhaltAnzeigen(page, { sekunden: 120 });
    o.mesure("vorschau_vor_dem_senden", vor.ok ? vor.vorschau : vor);
    o.ok(vor.ok, `l'aperçu dit ce que la pièce contiendra avant qu'elle parte${vor.ok ? "" : " — " + vor.grund}`);

    // ---------- l'envoi ----------
    o.ok(await empfaengerWaehlen(page, WORTE.empfaengerGf), `« ${WORTE.sendenAn} » = « ${WORTE.empfaengerGf} »`);
    await warten(400);
    const vorSenden = await schirmLesen(page);
    o.mesure("empfaenger_gewaehlt", vorSenden && vorSenden.empfaengerGewaehlt);
    o.ok(!!vorSenden && vorSenden.empfaengerGewaehlt === WORTE.empfaengerGf,
      `le destinataire lu à l'écran est « ${WORTE.empfaengerGf} » (lu : « ${vorSenden && vorSenden.empfaengerGewaehlt} »)`);

    await toastsHolen(page).catch(() => []);   // on part d'une boîte vide
    const t0 = Date.now();
    const geklickt = await klick(page, "📨", { tag: "button" });
    o.ok(geklickt, `le bouton « 📨 ${WORTE.senden} » se clique (il est désactivé pendant le travail : un clic qui ne part pas n'est pas un clic)`);
    if (!geklickt) return;

    const toast = await toastAbwarten(page, ERWARTETER_TOAST, 120);
    o.mesure("toasts", toast.alle);
    o.mesure("senden_dauer_s", Math.round((Date.now() - t0) / 100) / 10);
    o.ok(toast.ok,
      `le toast « ✓ ${ERWARTETER_TOAST} » paraît (lu : ${JSON.stringify(toast.alle.map((t) => t.text))})`);
    if (toast.ok) {
      o.ok(String(toast.treffer.text).trim().startsWith("✓"),
        `le toast est un succès, pas une erreur (texte : « ${toast.treffer.text} », type « ${toast.treffer.typ} »)`);
      o.ok(toast.treffer.typ !== "err", `aucun toast d'erreur ne l'accompagne (types lus : ${JSON.stringify(toast.alle.map((t) => t.typ))})`);
    }

    // L'écriture est en trois temps (fichier, cloche, journal) : on ne rend la
    // main qu'une fois la file vide — sinon la cloche que la preuve n°7 doit
    // lire n'est pas encore partie (REZEPTE §7.16).
    const ruhe = await schreibungenAbwarten(page, 150);
    o.mesure("schreibungen_abgewartet", ruhe);
    o.ok(ruhe.ok, `toutes les écritures de l'envoi sont parties avant de rendre la main (${ruhe.sekunden}s, en vol : ${ruhe.inFlight})`);
  },
};
