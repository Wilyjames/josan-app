// ============================================================
//  BLOC BE · master · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S183  master-lupe-datei  Diagnose › SYSTEM-LUPE › Datei-Integrität
//   S183  master-lupe-warteschlange  Diagnose › SYSTEM-LUPE › Warteschlange
//   S184  master-backup-herunterladen  Diagnose › DATENSICHERUNG › Backup herunterladen
//   S184  master-backup-restaurer  Diagnose › DATENSICHERUNG › Aus Datei wiederherstellen
//   S184  master-backup-rueckgaengig  Diagnose › DATENSICHERUNG › Letzte Wiederherstellung rückgängig
//   S185  master-backup-mois-reouvert  Diagnose › DATENSICHERUNG › Stand vor Monats-Wiedereröffnung wiederherstellen
//   S185  master-dashboards-zuruecksetzen  Diagnose › ADMINISTRATOR-WERKZEUGE › Alle Dashboards zurücksetzen
//   S185  master-baustellen-waisen  Diagnose › ADMINISTRATOR-WERKZEUGE › Verwaiste Baustellendaten löschen
//   S186  master-protokolle-leeren  Diagnose › ADMINISTRATOR-WERKZEUGE › Nur Protokolle leeren
//   S186  master-einladen  Mein Konto › Team & Rollen › Einladen
// ============================================================
//
//  CE LOT EST CELUI DES PORTES QUI EFFACENT.
//
//  Neuf des dix fonctions vivent sur le meme ecran que le lot 1 (la vue
//  `diagnose`, routee au seul `drole === "master"`, App.jsx l.3441) ; la
//  dixieme vit sur « Mein Konto » (vue `konto`, groupe TEAM). Et sept des
//  dix, sur le papier, ECRASENT : une restauration remet toute l application
//  a la date d une photo, une remise a zero des dashboards vide les ~54
//  magasins operationnels, un nettoyage des chantiers orphelins efface
//  Fuhrpark, Material, Kraftstoff, Kosten et Dateien de chaque chantier
//  qu il nomme, un vidage des protocoles emporte `state:eventlog` et son
//  archive, et une invitation cree un droit d entrer qui ne se reprend pas.
//
//  L ORDRE DU 13.09 PRIME SUR LE VERT : « ne pas effacer les donnees de
//  test ». Le staging porte la campagne VT2609 des quatorze jours, que les
//  quatorze autres profils du bloc BE relisent au meme moment et sur quoi
//  l oracle ferme au centime. Aucune de ces sept portes ne peut aboutir sans
//  detruire ce monde-la, et aucune n a de precondition fabricable sans y
//  toucher : le point de retour d une restauration n existe qu APRES une
//  restauration, le point de retour d un mois n existe qu APRES la
//  reouverture d un mois clos. Ces ancres rendent donc BLOCKED en NOMMANT ce
//  qui serait detruit — et pas un BLOCKED paresseux : chacune atteint son
//  ecran, ouvre sa porte, RELIT tout ce que la boite exige et annonce (le
//  motif obligatoire, le mot a recopier, ce qui reste debout, la promesse du
//  backup), puis ANNULE. Le geste complet est ecrit juste en dessous de
//  chacune et s arme par une variable d environnement nommee dans le
//  BLOCKED : c est au pupitre de decider, et de donner son creneau.
//
//  CE QUE `nichts_bewegt` VAUT, ET CE QU IL NE VAUT PAS. Les BLOCKED de ce
//  lot relisent apres l annulation le journal d evenements, la carte de la
//  Datensicherung et le compte de l audit, et rangent la comparaison sous
//  `nichts_bewegt`. Cette relecture porte sur le MEME DOM, jamais rechargee :
//  elle est deja vraie AVANT le geste, et elle ne peut donc pas rougir. Ce
//  n est PAS une preuve de non-destruction — c est une OBSERVATION, et chaque
//  ancre le dit maintenant dans `nichts_bewegt_wie_gemessen`. Aucun BLOCKED
//  n en tire un verdict. La seule branche du lot ou la question « quelque
//  chose a-t-il bouge ? » decide d un FAIL est celle de
//  `master-baustellen-waisen` quand le balayage n a rien trouve : la, et la
//  seule, la mesure d apres est prise APRES un rechargement, de sorte que les
//  valeurs renaissent du serveur — et le verdict n y retient que ce qui
//  appartient a CETTE porte, la carte de la Datensicherung et l audit des
//  gestes d administration. Les chiffres du journal d evenements comptent
//  aussi le travail des quatorze autres profils : ils sont rapportes, jamais
//  mis au verdict.
//
//  CE QUI SE JOUE VRAIMENT, ET JUSQU AU BOUT :
//
//   · `lupe-datei` et `lupe-warteschlange` sont deux LECTURES (SystemLupe.jsx
//     l.30-36 : « pas un bouton d ecriture, pas une suppression »). Elles se
//     jouent comme les autres : on atteint l ecran, on relit ce que la fiche
//     annonce, et `lu` porte ce qu on a lu. Chacune porte en plus un
//     RECOUPEMENT, parce qu un ecran qui se contredit est un FAIL et non un
//     PASS de complaisance :
//      – la Datei-Integrität jure l invariant du R21 dans les deux sens ; ses
//        trois compteurs doivent se recoller a ses propres listes
//        (`eindeutig - dateien` = le nombre de lignes mortes affichees, et
//        `zeilen > eindeutig` si et seulement si elle affiche des doublons) ;
//      – la Warteschlange dit d ou vient le chiffre que le PIED DU MENU donne
//        deja (`.fuss-warte`, App.jsx l.2500-2502). Les deux elements sont
//        rendus par le meme `ausstehendeSchreibungen()` : s ils divergent,
//        l un des deux ment, et c est ce que le S86 a paye une fois.
//
//   · `backup-herunterladen` s execute POUR DE BON, et c est la seule des
//     sept portes lourdes qui le peut : elle ne fait que LIRE le KV pour en
//     sortir une copie, et ecrire sa propre trace (`backupSpur`, lib/backup.js
//     l.394). Elle ne touche pas une donnee de la campagne. Le fichier ne
//     quitte pas le poste (« aucune donnee n est envoyee ailleurs »).
//
//   · `backup-restaurer` joue, elle, sa BRANCHE DE REFUS — celle que la fiche
//     nomme en toutes lettres dans ses Etapes : « Si le JSON est invalide :
//     backupAbgelehnt(...) — la tentative laisse SA ligne au Verlauf, meme
//     refusee (S93) ». On presente a la porte un fichier qui n appartient
//     qu a cette recette et qui n est pas du JSON : `JSON.parse` jette AVANT
//     toute ecriture, aucun magasin n est touche, et la ligne de refus se
//     relit au Verlauf. C est la porte exercee jusqu a son verdict, sans une
//     seule donnee detruite. Le statut reste BLOCKED : la restauration
//     elle-meme n a pas ete jouee, et le dire autrement serait un vert paye
//     par une demi-mesure.
//
//   · `baustellen-waisen` a une branche qui n efface RIEN, et elle est la
//     premiere de ses Etapes : `verwaisteBaustellenFinden(weeks)` balaye, et
//     « si aucun resultat, toast Keine verwaisten Baustellendaten gefunden ».
//     Quand le staging n a aucun chantier orphelin, la porte a tourne jusqu au
//     bout et l ecran a dit sa phrase : la fonction est jouee, et c est un
//     PASS. Quand elle en trouve, la boite s ouvre et NOMME les chantiers
//     (n°122, « on ne fait pas taper un mot magique pour un acte dont on cache
//     l ampleur ») : on lit la liste, on annule, et c est un BLOCKED qui cite
//     les chantiers qui auraient ete vides.
//
//  ON VISE LA CLASSE ET LE PICTOGRAMME, JAMAIS LE LIBELLE. Tout le texte de
//  ces ecrans passe par `tt()`, et la langue est propre a chaque POSTE
//  (Wortlaut n°208, `josan:anzeige`) : un profil Chrome laisse en turc ou en
//  roumain rendrait « Backup herunterladen » autrement. Les pictogrammes des
//  `.sec-n` (🗂 📬 💾 🔐 📋 🎛) et ceux qui ouvrent les boutons d outil
//  (⬇ ♻ ↩ ↶) ne se traduisent pas ; les classes non plus. Les trois boutons
//  rouges des ADMINISTRATOR-WERKZEUGE, eux, n ont aucun pictogramme : ils se
//  prennent par leur RANG dans `.mat-admin-danger .dg-tools`
//  (DiagnoseView.jsx l.1175-1177), qui est un fait du DOM et non un mot.
//
//  UN GESTE QUI OUVRE UNE BOITE N EST PAS UN GESTE (10e faux vert). Les six
//  portes lourdes passent toutes par `frage()` : un clic qui s arrete sur la
//  question ne rend ni erreur ni compte. On lit donc la boite par ses CLASSES
//  (`.frage-box`, `.frage-voll`, `.m-actions button.btn-prim`), on distingue
//  le champ du MOTIF du champ du MOT par un attribut qu aucune langue ne
//  traduit (`autocapitalize="characters"`, Bestaetigen.jsx l.118-124), et le
//  mot exige se lit dans le `placeholder` de ce champ — jamais recopie en
//  dur ici.
//
//  ET LA DEMO GLOBALE FAUSSERAIT TOUT — MAIS CE LOT N A PAS LE DROIT DE
//  L ETEINDRE. Quand l interrupteur 🧪 du lot 1 est reste leve, la maison lit
//  l espace `demo:` : la Diagnose relit la COPIE, et une photo prise dans le
//  monde demo est explicitement ECARTEE par `letzteBackupSpurAus`
//  (lib/backup.js l.453-455) — la carte ne redirait rien, et ce serait un
//  FAIL d instrument.
//
//  Cette recette a longtemps abaisse le drapeau elle-meme. C etait un acte
//  destructif, et il est retire. `app:demoglobal` est un objet GLOBAL du
//  monde que ce lot n a pas fabrique : il vaut pour les QUINZE profils a la
//  fois. L abaisser au milieu du bloc BE ferait basculer les quatorze autres
//  fenetres de l espace `demo:` vers le monde REEL en pleine saisie — ce
//  qu elles ecriraient ensuite tomberait sur la campagne VT2609 au lieu de la
//  copie, et ce qu elles ont ecrit avant deviendrait invisible —, et poserait
//  en outre une ligne `demo_global_aus` au Verlauf reel au nom du master. Que
//  « le monde reel n ait jamais ete modifie par la copie » ne couvre ni le
//  travail en vol des autres profils ni le drapeau lui-meme.
//
//  Chaque ancre de ce lot commence donc par CONSTATER l etat du 🧪 : quand il
//  est leve, elle rend BLOCKED en nommant le fait, exactement comme les sept
//  portes lourdes. L extinction appartient a `master-1.mjs`, qui seul a
//  ALLUME et a donc le droit de defaire ce qu il a fait ; au pupitre qui veut
//  la confier a ce lot-ci, la variable `JOSAN_BE_DEMO_AUS=1`.
// ============================================================
import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir, homedir } from "node:os";
import { join } from "node:path";
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
// 24.09.2026 — apres un rechargement : la maison attendue par element, le
// formulaire de connexion releve par la seconde chance d anfang.
import { nachDemNeuladen } from "../_vt2609-gemeinsam.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
// 23.09.2026 — LA SEQUENCE DE FIN : garde d hote, fichier d etat, controle
// hors ligne de la photo A, compte exact du Verlauf, attente par le fait.
import { stagingWache, SICHERUNG_ORDNER, STAND_DATEI, SEPT_MONAT, standLesen, standSchreiben, standSchritt,
  sha256Datei, photoPruefen, photoAusStand, codeZaehlen, seitenMinute, zeileMinute, summenErwartet, summenGleich,
  sicherungsMarkeSetzen, sicherungsArbeitAbwarten, dateiGroesse } from "./_master-gemeinsam.mjs";
// Le panneau MonatsAbschluss vit chez master-4 : on relit septembre avec SES
// outils, pour qu une seule lecture du panneau existe.
import { lohnMonatOeffnen, abschlussLage, abschlussSummen } from "./master-4.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

/** Audit lot 1 (08.10.2026) : le libelle allemand d un profil, retourne en
 *  son code. Recopie de DROLE_LABEL (src/lib/roles.js l.42) : la liste de
 *  l invitation est une JosanWahl dont la valeur n est plus dans le DOM. */
const ROLLE_VON_LABEL = Object.fromEntries(Object.entries({
  master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung",
  statistiker: "Statistiker", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung",
  lohn: "Lohnbuchhaltung", material: "Materialwirtschaft", lnb: "LN-Management", projektmanager: "Projektmanager",
  unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement",
}).map(([code, label]) => [label, code]));

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
/** Les trois ecrans du lot, par leur groupe de menu, leur entree et leur vue.
 *  `wurzel` est une marque qui n existe QUE sur l ecran vise : une entree de
 *  menu active ne prouve pas une page rendue (10e faux vert, « le menu pris
 *  pour la page »), et les composants se chargent paresseusement. */
const SCHIRM = {
  diagnose: { gruppe: "SYSTEM", eintrag: "System-Health", vue: "diagnose", wurzel: ".diagnose" },
  verlauf: { gruppe: "PROTOKOLL", eintrag: "Verlauf (wer hat was getan)", vue: "verlauf", wurzel: ".vlf-filter" },
  // « Mein Konto » n a pas de classe de racine propre. Sa marque sure est la
  // section 🔐 TEAM & ROLLEN, qui ne se rend que pour un `istAdmin` : quand
  // elle manque, l ancre `master-einladen` distingue elle-meme « l ecran n est
  // pas venu » de « l ecran est la, mais ce compte n a pas la section ».
  konto: { gruppe: "TEAM", eintrag: "Mein Konto", vue: "konto", wurzel: null },
};

/** Les sections de l ecran Diagnose visees par ce lot, par le pictogramme de
 *  leur `.sec-n`. */
const SEK = {
  schalter: "🎛",   // MASTER-SCHALTER (la ligne 🧪 de la demo globale)
  journal: "📋",    // ZUSAMMENFASSUNG FEHLER-JOURNAL (le temoin « rien n a bouge »)
  datei: "🗂",      // DATEI-INTEGRITÄT (SystemLupe)
  warte: "📬",      // WARTESCHLANGE (SystemLupe)
  sicherung: "💾",  // DATENSICHERUNG & WIEDERHERSTELLUNG
  admin: "🔐",      // ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN (et, sur Mein Konto, TEAM & ROLLEN)
};

/** Le rang des trois boutons rouges des ADMINISTRATOR-WERKZEUGE dans
 *  `.mat-admin-danger .dg-tools` (DiagnoseView.jsx l.1175-1177). Ils n ont
 *  aucun pictogramme et leurs libelles sont traduits : le rang est le seul
 *  repere qui ne ment pas. */
const ADMIN_KNOPF = { dashboards: 0, waisen: 1, protokolle: 2 };

/** Les codes d action du Verlauf. Le champ de recherche (`input.vlf-such`)
 *  cherche AUSSI dans `e.aktion`, c est-a-dire dans le CODE et non dans son
 *  libelle traduit (lib/konsequenzen.js l.192-197) : on cherche le code. */
const CODE = {
  erstellt: "backup_erstellt",
  abgelehnt: "backup_wiederherstellung_abgelehnt",
  wiederhergestellt: "backup_wiederhergestellt",
  rueckgaengig: "backup_wiederherstellung_rueckgaengig",
  dashboards: "dashboards_zurueckgesetzt",
  protokolle: "protokolle_geloescht",
  eingeladen: "zugang_eingeladen",
};

/** Le nom du fichier que ce lot presente a la porte de restauration pour en
 *  jouer la branche de refus. Il n appartient qu a cette recette, et son
 *  contenu n est pas du JSON : la porte le refuse AVANT d ecrire quoi que ce
 *  soit. */
const UNGUELTIG_DATEI = "BE-Lauf-master-2_kein-gueltiges-JSON.json";
const UNGUELTIG_INHALT = "BE-Lauf master Los 2 — dies ist absichtlich KEIN JSON. { ";

/** LE MOTIF OBLIGATOIRE EST UNE SIGNATURE, PAS UNE FORMALITE.
 *
 *  Depuis que les boites de confirmation des gestes destructeurs exigent un
 *  motif, ce champ est le seul endroit ou une recette peut ECRIRE SON NOM dans
 *  le monde qu elle touche. On y met donc, dans cet ordre, la campagne, le lot,
 *  l ANCRE jouee et le JOUR de l horloge de test — de sorte que la ligne
 *  retrouvee plus tard au Verlauf, ou sur la carte de la Datensicherung, dise
 *  d elle-meme QUI l a posee et POUR QUELLE fonction du document.
 *
 *  C est exactement ce dont l idempotence de ces lots a besoin : au tour
 *  suivant, une ancre qui cherche si elle a deja agi reconnait SA marque au
 *  lieu d en poser une seconde. Le marqueur est en tete de chaine pour qu une
 *  recherche par prefixe suffise, et l ancre y figure entiere. */
const KAMPAGNE = "BE2609";
const LOS = "BE-master-2";
/** Le jour joue, tel que l horloge de test de la campagne le fixe. */
const TAG_GESPIELT = "07.10.2026";
const GRUND = (was, anker = null) =>
  `${KAMPAGNE} · ${LOS}${anker ? ` · ${anker}` : ""} · ${was} · ${TAG_GESPIELT} · Nachweis der Funktion`;

/** CE QUE VAUT LE TEMOIN « RIEN N A BOUGE » DANS LES BLOCKED DE CE LOT.
 *  La relecture d apres porte sur le MEME DOM, sans rechargement : elle etait
 *  deja vraie AVANT le geste, et elle ne peut donc pas rougir. On la garde
 *  parce qu elle se lit — un ecart y serait spectaculaire — mais on ne
 *  l appelle plus une preuve, et aucun verdict de ce lot n en depend. La seule
 *  exception est la branche vide de `master-baustellen-waisen`, ou la mesure
 *  d apres est prise APRES un rechargement complet et ou elle decide. */
const NICHTS_BEWEGT_HINWEIS = "relecture du MEME DOM, sans rechargement : elle etait deja vraie avant le geste — observation, pas preuve de non-destruction, et aucun verdict n en depend";

/** LES ARMEMENTS DU PUPITRE. Aucun n est arme par defaut, et chacun est nomme
 *  dans le BLOCKED qu il leverait. Tant qu ils dorment, aucune de ces portes
 *  n aboutit : c est la garantie que ce lot ne peut pas detruire le monde de
 *  la campagne, meme joue par erreur. */
const SCHARF = {
  wiederherstellen: process.env.JOSAN_BE_BACKUP_WIEDERHERSTELLEN === "1",
  datei: String(process.env.JOSAN_BE_BACKUP_DATEI || "").trim(),
  rueckgaengig: process.env.JOSAN_BE_WIEDERHERSTELLUNG_RUECKGAENGIG === "1",
  monat: process.env.JOSAN_BE_MONAT_RUECKGAENGIG === "1",
  dashboards: process.env.JOSAN_BE_DASHBOARDS_RESET === "1",
  waisen: process.env.JOSAN_BE_BAUSTELLEN_WAISEN === "1",
  protokolle: process.env.JOSAN_BE_PROTOKOLLE_LEEREN === "1",
  einladen: process.env.JOSAN_BE_EINLADEN === "1",
  einladenEmail: String(process.env.JOSAN_BE_EINLADEN_EMAIL || "").trim(),
  // Le role de l invitation armee. Sans ordre du pupitre, la recette prend le
  // moins charge des roles offerts (voir ROLLE_LEICHT) et refuse toujours
  // `master` et `chefin`.
  einladenRolle: String(process.env.JOSAN_BE_EINLADEN_ROLLE || "").trim(),
  // L extinction de la demo globale : un acte sur un objet du monde que ce lot
  // n a pas fabrique, et qui vaut pour les quinze profils a la fois.
  demoAus: process.env.JOSAN_BE_DEMO_AUS === "1",
};

/** Les roles que la recette accepte de poser quand elle invite pour de bon,
 *  du plus leger au moins leger. `master` et `chefin` en sont exclus pour
 *  toujours : `chefin` porte « voller Zugriff (wie Master) » (roles.js,
 *  DROLE_DESC) — l inviter creerait le second maitre de maison que ce lot dit
 *  eviter, avec la paie et le dossier du personnel. */
const ROLLE_LEICHT = ["lnb", "material", "unterkunft", "fahrgemeinschaft", "statistiker"];
const ROLLE_VERBOTEN = ["master", "chefin"];

// ------------------------------------------------------------
//  ATTENDRE UN FAIT, JAMAIS UNE DUREE (REZEPTE §7.7)
// ------------------------------------------------------------
/** `lies` rend la mesure, `passt` dit si elle convient. Rend { ok, letzte, gewartet_s }. */
async function warteBis(lies, passt, { sekunden = 30, pas = 600 } = {}) {
  const t0 = Date.now();
  let letzte = null;
  for (;;) {
    try { letzte = await lies(); } catch (e) { letzte = { lesefehler: String((e && e.message) || e).slice(0, 120) }; }
    if (passt(letzte)) return { ok: true, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** Les nombres d une chaine, dans l ordre. Les compteurs de ces ecrans sont
 *  des entiers nus (`{u.wartend}`) : ni separateur de milliers, ni unite. */
const zahlen = (t) => (String(t || "").match(/-?\d+(?:[.,]\d+)?/g) || []).map((x) => Number(x.replace(",", ".")));
/** Le premier nombre d une chaine, ou `null`. */
const zahl1 = (t) => { const z = zahlen(t); return z.length ? z[0] : null; };

/** La ligne « 💾 » de la carte de la Datensicherung porte-t-elle une photo ?
 *
 *  6e forme du faux rouge — le format lu comme une absence. On ne cherche pas
 *  le mot « Noch keines … », qui passe par `tt()` et change de langue avec le
 *  POSTE ; on lit la FORME. Remplie, la ligne s ecrit
 *  « <libelle>: <date> [· <qui>] · <N> Einträge · <M> Wochen »
 *  (DiagnoseView.jsx l.1098-1100) : au moins deux « · » et au moins deux
 *  nombres. Vide, c est une phrase, qui n en porte aucun. */
const vollbackupGefuellt = (z) => {
  const t = String(z || "");
  return (t.match(/·/g) || []).length >= 2 && zahlen(t).length >= 2;
};

// ------------------------------------------------------------
//  NAVIGATION ET RECHARGEMENT
// ------------------------------------------------------------
/** Ouvre un des ecrans du lot. `naviZu` juge sur le LIBELLE actif, qui est
 *  traduit ; quand il refuse, on relit l etat par `data-view`, le seul nom
 *  unique du menu, avant de conclure que l ecran manque. On attend ensuite la
 *  RACINE de l ecran quand il en a une. */
async function zumSchirm(page, o, wohin) {
  const { gruppe, eintrag, vue, wurzel } = wohin;
  const schon = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return b ? { da: true, on: b.classList.contains("on") } : { da: false };
  }, vue).catch(() => ({ da: false }));
  let wo = null;
  if (schon.da && schon.on) wo = "deja active";
  else {
    const nav = await naviZu(page, o, gruppe, eintrag, { vue });
    if (nav.ok) wo = nav.aktiv;
    else {
      const jetzt = await page.evaluate((v) => {
        const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
        return b ? { da: true, on: b.classList.contains("on"), text: (b.innerText || "").replace(/\s+/g, " ").trim() } : { da: false };
      }, vue).catch(() => ({ da: false }));
      if (!(jetzt.da && jetzt.on)) {
        return { ok: false,
          grund: `ecran « ${eintrag} » (vue ${vue}) hors d atteinte : ${nav.grund || "entree inactive"}`
            + (jetzt.da ? "" : " ; aucun bouton du menu ne porte cette vue — le profil ouvert n est peut-etre pas l Administrator") };
      }
      wo = jetzt.text + " (libelle traduit)";
    }
  }
  if (!wurzel) { await warten(1200); return { ok: true, wo }; }
  const rendu = await warteBis(() => page.evaluate((s) => !!document.querySelector(s), wurzel),
    (x) => x === true, { sekunden: 40, pas: 500 });
  if (!rendu.ok) return { ok: false, grund: `l entree « ${eintrag} » est active mais la racine « ${wurzel} » n est pas rendue en 40 s` };
  return { ok: true, wo };
}

/** Attend que la page ait fini d ecrire (REZEPTE §7.16), recharge, ramene le
 *  role Administrator si la porte du choix de profil est revenue, et retourne
 *  a l ecran demande. C est LUI qui separe « React affiche » de « le serveur a
 *  garde » : la carte de la Datensicherung nait de `letzteBackupSpur()`, donc
 *  du journal du SERVEUR, jamais d un etat React.
 *
 *  ET IL NE RECHARGE PAS PAR-DESSUS UNE ECRITURE EN VOL. `schreibungenAbwarten`
 *  rend `{ ok:false, inFlight }` quand le cap est atteint avec des ecritures
 *  encore en l air ; recharger alors emporte les ecritures garees dans la
 *  seule memoire (`nurImSpeicher`, « perdues a un rechargement ») — y compris
 *  la trace que l ancre vient de poser. La recette conclurait ensuite que le
 *  serveur n a rien garde : un FAIL qu elle aurait fabrique elle-meme. On
 *  refuse le rechargement et on le dit, avec `blockiert: true` pour que
 *  l ancre rende BLOCKED et non FAIL. */
async function neuLaden(page, o, wohin) {
  const schreibungen = await schreibungenAbwarten(page, 150);
  if (schreibungen && schreibungen.ok === false) {
    return { ok: false, blockiert: true, schreibungen,
      grund: `des ecritures sont encore en vol apres ${schreibungen.sekunden} s (window.__josanInFlight = ${schreibungen.inFlight}) : recharger maintenant les emporterait, y compris la trace que ce geste vient de poser. La page n a PAS ete rechargee et rien n a ete perdu ; la relecture cote serveur n a simplement pas pu etre faite.` };
  }
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => null);
  // 24.09.2026 — ce qui revient se LIT (voir master-1, `neuLaden`) : le
  // formulaire de connexion se releve par la seconde chance d anfang, et une
  // session qui ne revient pas rend `blockiert` (BLOCKED par `ladeStatut`).
  const debout = await nachDemNeuladen(page, o);
  if (!debout.ok) return { ok: false, blockiert: !!debout.blockiert, sitzung: debout.nachgeholt || null, schreibungen, grund: debout.grund };
  await toastsHorchen(page).catch(() => null);
  const nav = await zumSchirm(page, o, wohin);
  if (!nav.ok) return { ok: false, schreibungen, sitzung: debout.nachgeholt || null, grund: `apres rechargement, ${nav.grund}` };
  return { ok: true, schreibungen, ...(debout.nachgeholt ? { sitzung_nachgeholt: debout.nachgeholt } : {}) };
}

/** Le statut que vaut un `neuLaden` rate : BLOCKED quand la recette a REFUSE
 *  de recharger (des ecritures etaient en vol — l instrument s est arrete,
 *  l application n a rien dit) ou que la SESSION est tombee au rechargement
 *  (24.09.2026 : le formulaire de connexion ne contredit aucun fait), FAIL
 *  quand le rechargement a bien eu lieu et que l ecran n est pas revenu. */
const ladeStatut = (z) => (z && z.blockiert ? "BLOCKED" : "FAIL");

// ------------------------------------------------------------
//  LES TOASTS — souvent la seule parole d une porte qui n a rien trouve
// ------------------------------------------------------------
/** Arme le collecteur et vide ce qui trainait du geste precedent. Sans ce
 *  vidage, un toast du geste d avant serait relu comme la reponse de
 *  celui-ci (11e faux vert : le rapport d un tour precedent pris pour le
 *  tour en cours). */
async function anfangLot(page) {
  await toastsHorchen(page).catch(() => null);
  await toastsHolen(page).catch(() => []);
  // UNE BOITE LAISSEE OUVERTE EST UN PIEGE MORTEL DANS CE LOT. `frageLesen` et
  // `frageBestaetigen` visent `document.querySelector(".modal.frage-box")`,
  // c est-a-dire la PREMIERE du DOM. Si l ancre precedente a laisse la sienne
  // ouverte, un clic programmatique (qui passe sous le voile) empile une
  // seconde boite, et la confirmation de CELLE-CI executerait la porte de
  // CELLE-LA : le mot a recopier est le meme (« LÖSCHEN ») pour le nettoyage
  // des chantiers et pour le vidage des protocoles. On ferme donc toute boite
  // trouvee ouverte AVANT de commencer, et on le dit.
  const vorgefunden = await frageLesen(page).catch(() => null);
  if (!vorgefunden) return { vorgefundene_frage: null };
  const zu = await frageSchliessen(page);
  return { vorgefundene_frage: {
    titel: vorgefunden.titel, wort: vorgefunden.wort, ganz: (vorgefunden.ganz || "").slice(0, 200),
    geschlossen: zu.zu,
    hinweis: "une boite de question etait DEJA ouverte a l arrivee de cette ancre : elle a ete annulee avant tout geste, sinon la confirmation de la boite suivante aurait actionne celle-ci",
  } };
}

/** Ramasse les toasts pendant `sekunden`, en s arretant des que `passt` est
 *  satisfait. `toastsHolen` VIDE le tampon : on accumule nous-memes. */
async function toastsSammeln(page, { sekunden = 10, passt = null } = {}) {
  const alle = [];
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const neu = await toastsHolen(page).catch(() => []);
    for (const t of neu) alle.push(t);
    if (passt && alle.some(passt)) return alle;
    if (Date.now() > fin) return alle;
    await warten(400);
  }
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`frage()` · Bestaetigen.jsx)
// ------------------------------------------------------------
/** Ce que la boite ouverte DIT. `null` quand aucune boite n est ouverte.
 *
 *  LES DEUX CHAMPS PORTENT LA MEME CLASSE, ET ON NE LES CONFOND JAMAIS.
 *  `.frage-voll` habille le champ du MOTIF comme le champ du MOT a recopier
 *  (Bestaetigen.jsx l.104-125). Les separer par leur libelle serait un piege :
 *  tout le texte de la boite passe par `tt()` et la maison parle six langues.
 *  On les separe donc par la FORME et par un ATTRIBUT que rien ne traduit :
 *
 *   · le champ du MOT est TOUJOURS un `input` portant
 *     `autocapitalize="characters"` (l.121), et son `placeholder` EST le mot ;
 *   · le champ du MOTIF est un `textarea` quand `eingabe.mehrzeilig`, sinon un
 *     `input` — et il ne porte JAMAIS cet attribut ;
 *   · dans le DOM, le bloc du motif vient TOUJOURS avant celui du mot (l.98
 *     avant l.115), donc le PREMIER `.frage-voll` non-mot est bien le motif.
 *
 *  L ancienne regle — « le motif est le premier `.frage-voll` qui n est pas le
 *  champ du mot » — donnait la bonne reponse tant que le selecteur d attribut
 *  attrapait le champ du mot, et la PIRE des reponses des qu il le manquait :
 *  elle rendait alors le champ du MOT comme champ de motif, et la recette y
 *  aurait ecrit sa marque a la place du mot exige. On teste donc la forme
 *  explicitement des deux cotes, au lieu de definir l un par exclusion de
 *  l autre.
 *
 *  `eingabePflicht` n est qu une OBSERVATION : la mention obligatoire est un
 *  « * » colle au libelle (bestaetigenLabel.js), et certains appelants
 *  l ecrivent deja dans leur propre libelle traduit. Aucun verdict n en depend
 *  et la recette ne s en sert pour rien — elle remplit le motif des qu il est
 *  present, obligatoire ou non. */
const frageLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!b) return null;
  const voll = [...b.querySelectorAll(".frage-voll")];
  const istWortFeld = (x) => x.tagName === "INPUT"
    && String(x.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const wortFeld = voll.find(istWortFeld) || null;
  const eingabeFeld = voll.find((x) => !istWortFeld(x)) || null;
  const eingabeBlk = eingabeFeld ? eingabeFeld.closest(".frage-blk") : null;
  return {
    titel: nu((b.querySelector(".modal-h b") || {}).innerText),
    text: nu((b.querySelector(".frage-t") || {}).innerText) || null,
    details: nu((b.querySelector(".frage-det") || {}).innerText) || null,
    hatEingabe: !!eingabeFeld,
    eingabeTag: eingabeFeld ? eingabeFeld.tagName : null,
    eingabeLabel: eingabeBlk ? nu(eingabeBlk.innerText).slice(0, 120) : null,
    // L aria-label du champ EST son libelle traduit (l.106 et l.110) : on le
    // rend tel quel, pour que le rapport dise ce que l ecran demandait.
    eingabeAria: eingabeFeld ? nu(eingabeFeld.getAttribute("aria-label")) || null : null,
    eingabePflicht: eingabeBlk
      ? /\*\s*$/.test(nu((eingabeBlk.querySelector(".frage-lbl") || {}).innerText))
      : null,
    eingabeWert: eingabeFeld ? String(eingabeFeld.value || "") : null,
    wort: wortFeld ? nu(wortFeld.getAttribute("placeholder")) : null,
    wortWert: wortFeld ? String(wortFeld.value || "") : null,
    // Combien de `.frage-voll` la boite porte en tout : si ce nombre depasse
    // ce que les deux champs connus expliquent, le rapport le montre au lieu
    // de le taire.
    vollFelder: voll.length,
    knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => ({
      text: nu(x.innerText), klassen: x.className, aus: !!x.disabled, titel: nu(x.title) || null,
    })),
    ganz: nu(b.innerText).slice(0, 900),
  };
});

/** Attend que la boite s ouvre : elle nait d un `await`, jamais a la
 *  milliseconde du clic. */
const frageAbwarten = (page, sekunden = 10) =>
  warteBis(() => frageLesen(page), (f) => !!f, { sekunden, pas: 300 });

/** Pose une valeur dans un champ de la boite en declenchant les evenements
 *  que React ecoute (le setter natif du prototype d abord, l evenement
 *  ensuite : un `input` CONTROLE ne bouge pas autrement — poser `.value`
 *  seul, React ne le voit jamais).
 *
 *  La cible est choisie par la MEME regle que `frageLesen` : le champ du mot
 *  est l `input` a `autocapitalize="characters"`, le champ du motif est le
 *  premier `.frage-voll` qui n en est pas un (`textarea` ou `input`).
 *
 *  ET ON RELIT CE QU ON VIENT D ECRIRE. Un setter qui ne prend pas — champ
 *  remonte, `readOnly`, re-rendu qui ecrase — rendrait « pose » sans rien
 *  avoir pose, et la recette accuserait ensuite le bouton ferme. On rend donc
 *  la valeur telle que le DOM la relit. */
const frageFeldSetzen = (page, wortFeld, wert) => page.evaluate(({ wortFeld, wert }) => {
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!b) return { ok: false, grund: "la boite a disparu entre la lecture et l ecriture" };
  const voll = [...b.querySelectorAll(".frage-voll")];
  const istWortFeld = (x) => x.tagName === "INPUT"
    && String(x.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const el = wortFeld ? voll.find(istWortFeld) : voll.find((x) => !istWortFeld(x));
  if (!el) {
    return { ok: false, tags: voll.map((x) => x.tagName + (istWortFeld(x) ? "[wort]" : "[frei]")),
      grund: wortFeld
        ? "la boite ne porte aucun input.frage-voll[autocapitalize=characters] : le champ du MOT est introuvable"
        : "la boite ne porte aucun .frage-voll qui ne soit pas le champ du mot : le champ du MOTIF est introuvable" };
  }
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  el.focus(); setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, tag: el.tagName, gelesen: String(el.value || "") };
}, { wortFeld, wert });

/** Confirme la boite ouverte. Elle peut demander DEUX choses, et depuis que
 *  les gestes destructeurs exigent un motif, elle les demande souvent toutes
 *  les deux :
 *
 *   ① le MOTIF (`.frage-blk` · `textarea.frage-voll` ou `input.frage-voll`
 *      sans `autocapitalize`) — on y ecrit la marque du lot, qui devient la
 *      signature du geste dans le Verlauf ;
 *   ② le MOT a recopier (`input.frage-voll[autocapitalize=characters]`) — lu
 *      dans son `placeholder`, jamais recopie en dur ;
 *
 *  puis on clique `.m-actions button.btn-prim` — une CLASSE, jamais le
 *  libelle, qui change a chaque geste et se traduit.
 *
 *  LE BOUTON NE S OUVRE PAS A LA MILLISECONDE OU L ON ECRIT. `frei` est
 *  recalcule au re-rendu de React (`wortStimmt(wort, …) && textOk`) : lire son
 *  `disabled` dans le meme souffle que l ecriture, c est lire l etat D AVANT
 *  (la lecon de la sonde React, un geste par appel). On attend donc le FAIT
 *  « le bouton s est ouvert », jusqu a 10 s.
 *
 *  ET ON NE CONTOURNE JAMAIS LE CHAMP. Si le bouton reste ferme APRES qu on a
 *  rempli tout ce que la boite demandait, c est un fait a DIRE : on rend
 *  `ok:false` en nommant ce qui est reste vide, le titre que le bouton ferme
 *  affiche (Bestaetigen.jsx l.146-149 : il nomme CE QUI MANQUE) et ce que les
 *  champs portaient a cet instant. On ne force pas un clic sur un bouton
 *  `disabled`, et on n appelle pas la porte du magasin par-dessus l ecran. */
async function frageBestaetigen(page, { grund = null } = {}) {
  const f = await frageLesen(page);
  if (!f) return { ok: false, grund: "aucune boite de question n est ouverte (.frage-box absent)" };
  const gefuellt = { grund: null, wort: null };
  if (f.hatEingabe) {
    if (!grund) return { ok: false, frage: f, grund: `la boite demande un motif (« ${f.eingabeAria || f.eingabeLabel || "sans libelle"} », ${f.eingabeTag}) et la recette n en a pas fourni` };
    const gesetzt = await frageFeldSetzen(page, false, grund);
    if (!gesetzt.ok) return { ok: false, frage: f, gesetzt, grund: gesetzt.grund };
    gefuellt.grund = gesetzt.gelesen;
    if (gesetzt.gelesen !== String(grund)) {
      return { ok: false, frage: f, gesetzt,
        grund: `le champ du motif (${gesetzt.tag}) ne garde pas ce qu on y ecrit : on a pose « ${String(grund).slice(0, 80)} », il relit « ${String(gesetzt.gelesen).slice(0, 80)} »` };
    }
    await warten(250);
  }
  if (f.wort) {
    const gesetzt = await frageFeldSetzen(page, true, f.wort);
    if (!gesetzt.ok) return { ok: false, frage: f, gesetzt, grund: `${gesetzt.grund} — or la boite exige le mot « ${f.wort} »` };
    gefuellt.wort = gesetzt.gelesen;
    await warten(250);
  }
  // Le fait attendu : le bouton s ouvre. Tant qu il est ferme, on relit — et
  // on relit AUSSI les champs, pour que le refus qui suit dise leur etat.
  const offen = await warteBis(() => page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
    if (!b) return { weg: true };
    const k = b.querySelector(".m-actions button.btn-prim");
    if (!k) return { fehlt: true };
    const voll = [...b.querySelectorAll(".frage-voll")];
    const istWortFeld = (x) => x.tagName === "INPUT"
      && String(x.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    const w = voll.find(istWortFeld) || null;
    const e = voll.find((x) => !istWortFeld(x)) || null;
    return { aus: !!k.disabled, titel: String(k.title || "").replace(/\s+/g, " ").trim() || null,
      motiv_leer: e ? !String(e.value || "").trim() : null,
      wort_leer: w ? !String(w.value || "").trim() : null };
  }), (x) => x && (x.weg || x.fehlt || x.aus === false), { sekunden: 10, pas: 300 });
  const z = offen.letzte || {};
  if (z.weg) return { ok: false, frage: f, gefuellt, grund: "la boite s est refermee d elle-meme avant la confirmation : rien n a ete confirme" };
  if (z.fehlt) return { ok: false, frage: f, gefuellt, grund: "le bouton de confirmation (.m-actions button.btn-prim) est absent de la boite" };
  if (z.aus) {
    const manque = [
      z.motiv_leer === true ? "le champ du MOTIF est reste vide" : null,
      z.wort_leer === true ? `le champ du MOT (« ${f.wort || "?"} ») est reste vide` : null,
    ].filter(Boolean);
    return { ok: false, frage: f, gefuellt, zustand: z,
      grund: `le bouton de confirmation reste FERME 10 s apres que la recette a rempli tout ce que la boite demandait`
        + (f.hatEingabe ? ` (motif « ${String(gefuellt.grund || "").slice(0, 60)} »)` : "")
        + (f.wort ? ` (mot « ${f.wort} »)` : "")
        + ` — le bouton dit lui-meme pourquoi : « ${z.titel || "sans titre affiche"} »`
        + (manque.length ? ` ; a l ecran, ${manque.join(" et ")}` : "")
        + ". La recette ne force pas un clic sur un bouton disabled et n appelle pas la porte par-dessus l ecran." };
  }
  const klick = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
    const k = b && b.querySelector(".m-actions button.btn-prim");
    if (!k) return { ok: false, grund: "le bouton de confirmation (.btn-prim) est absent de la boite" };
    if (k.disabled) return { ok: false, grund: `le bouton de confirmation reste ferme : « ${k.title || "sans motif donne"} »` };
    k.scrollIntoView({ block: "center", behavior: "instant" });
    // 5e faux vert : un bouton hors cadre reste « clique » sans effet.
    const r = k.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton de confirmation n a aucun rectangle a l ecran" };
    k.click();
    return { ok: true, wo: { x: Math.round(r.left), y: Math.round(r.top) } };
  });
  if (!klick.ok) return { ...klick, frage: f, gefuellt };
  const zu = await warteBis(() => frageLesen(page), (x) => !x, { sekunden: 25, pas: 300 });
  return { ok: true, frage: f, gefuellt, klick, geschlossen: zu.ok };
}

/** Referme une boite restee ouverte : sans ca, le geste suivant tomberait sur
 *  un ecran deja occupe. On vise `.btn-ghost` (le bouton d annulation de la
 *  maison) puis la croix `.m-x` — deux classes, aucun libelle. */
const frageAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  const k = b && (b.querySelector(".m-actions button.btn-ghost") || b.querySelector(".m-x"));
  if (!k) return false;
  k.click();
  return true;
}).catch(() => false);

/** Annule la boite et ATTEND qu elle soit vraiment refermee. */
async function frageSchliessen(page) {
  const geklickt = await frageAbbrechen(page);
  const zu = await warteBis(() => frageLesen(page), (x) => !x, { sekunden: 10, pas: 300 });
  return { geklickt, zu: zu.ok };
}

/** 24.09.2026 — ON NE CONFIRME JAMAIS UNE QUESTION QU ON N A PAS POSEE.
 *
 *  Ce lot porte SIX portes qui ouvrent une boite (`master-backup-restaurer`,
 *  `-rueckgaengig`, `-mois-reouvert`, `master-dashboards-zuruecksetzen`,
 *  `master-baustellen-waisen`, `master-protokolle-leeren`), et
 *  `frageBestaetigen` (plus haut dans ce fichier) lit et confirme QUELLE QUE
 *  SOIT la boite presente : elle ne sait pas dire si c est la SIENNE ou une
 *  boite laissee par une fonction PRECEDENTE dont le propre
 *  `frageSchliessen` aurait echoue. C est exactement le mecanisme que ce
 *  fichier decrit deja pour `master-baustellen-waisen` (voir son en-tete,
 *  plus bas) : « l ancre suivante cliquait son propre bouton par-dessus le
 *  voile, une seconde boite s empilait, frageLesen rendait la PREMIERE
 *  [...] et une confirmation armee aurait recopie le mot [...] puis lance
 *  le nettoyage des chantiers a la place du vidage des protocoles ». Ce
 *  recit ne couvre qu UNE des six portes de ce lot ; le meme risque existe
 *  entre chacune des cinq autres. `master-3.mjs` a ce garde
 *  (`keineModaleOffen`) depuis la meme decouverte ; on le pose ici aussi. */
async function keineModaleOffen(page) {
  const m = await frageLesen(page);
  if (!m) return { ok: true };
  const zu = await frageSchliessen(page);
  return { ok: false, gelesen: m,
    grund: `une boite de decision etait DEJA ouverte a l arrivee de cette fonction : « ${m.titel || "sans titre"}`
      + ` / ${(m.text || "").slice(0, 160)} »` + (m.wort ? ` (mot exige : ${m.wort})` : "")
      + `. Elle vient d une fonction precedente de ce lot. ${zu.zu ? "Elle a ete ANNULEE et rien n a ete ecrit."
        : "Elle n a PAS pu etre fermee : A FERMER A LA MAIN avant de rejouer."}`
      + " Cette fonction ne joue pas : confirmer une question qu on n a pas posee est le chemin par lequel ce lot a"
      + " failli confondre deux portes destructrices." };
}

// ------------------------------------------------------------
//  LECTURE DES SECTIONS DE L ECRAN
// ------------------------------------------------------------
/** Une section reperee par le pictogramme de son `.sec-n`. Le variateur
 *  d emoji (U+FE0F) est retire des deux cotes : « ⚠️ » et « ⚠ » sont le meme
 *  signe pour un humain, deux chaines differentes pour `===`. */
const sektionLesen = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return null;
  return {
    titel: nu((s.querySelector(".sec-t") || {}).innerText),
    unter: nu((s.querySelector(".sec-sub") || {}).innerText) || null,
    chips: [...s.querySelectorAll(".sec-h .kf-chip")].map((c) => ({ text: nu(c.innerText), klassen: c.className })),
    text: nu(s.innerText).slice(0, 1200),
  };
}, sigel);

/** Tous les elements cliquables d une barre `.dg-tools` d une section, dans
 *  l ORDRE DU DOM. On rend aussi les `label` : « ♻ Aus Datei wiederherstellen »
 *  n est pas un bouton mais un `<label>` qui porte le champ de fichier
 *  (DiagnoseView.jsx l.1069-1072), et un selecteur `button` seul ne le voit
 *  jamais. */
const werkzeugeLesen = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return null;
  return [...s.querySelectorAll(".dg-tools button, .dg-tools label")].map((b, i) => ({
    rang: i, tag: b.tagName, text: nu(b.innerText), klassen: b.className,
    aus: !!b.disabled || /(^|\s)disabled(\s|$)/.test(b.className),
    hatDatei: !!b.querySelector('input[type="file"]'),
  }));
}, sigel);

/** Clique l element de rang `rang` de la barre `.dg-tools` d une section.
 *  Un element FERME n est pas clique : on rend son titre, qui DIT pourquoi. */
const werkzeugKlicken = (page, sigel, rang) => page.evaluate(({ sigel, rang }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return { ok: false, grund: `aucune section « ${sigel} » sur l ecran` };
  const liste = [...s.querySelectorAll(".dg-tools button, .dg-tools label")];
  const b = liste[rang];
  if (!b) return { ok: false, grund: `la section « ${sigel} » ne porte aucun outil de rang ${rang} (elle en porte ${liste.length})`,
    da: liste.map((x) => nu(x.innerText)) };
  if (b.disabled || /(^|\s)disabled(\s|$)/.test(b.className)) {
    return { ok: false, grund: `l outil « ${nu(b.innerText)} » est ferme : « ${nu(b.title) || "sans motif affiche"} »` };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  // 5e faux vert : un element hors cadre reste « clique » sans effet. On
  // mesure ou tombe le clic, et on refuse un rectangle vide.
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `l outil « ${nu(b.innerText)} » n a aucun rectangle a l ecran (largeur ${Math.round(r.width)}, hauteur ${Math.round(r.height)})` };
  b.click();
  return { ok: true, text: nu(b.innerText), klassen: b.className,
    wo: { x: Math.round(r.left), y: Math.round(r.top), b: Math.round(r.width), h: Math.round(r.height) } };
}, { sigel, rang });

/** Les trois boutons rouges des ADMINISTRATOR-WERKZEUGE (section 🔐 de la
 *  Diagnose), dans l ordre du DOM, avec le resume du « Protokoll der
 *  Zurücksetzungen » quand il est rendu. */
const adminWerkzeugeLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔐");
  if (!s) return null;
  const box = s.querySelector(".mat-admin-danger");
  if (!box) return { titel: nu((s.querySelector(".sec-t") || {}).innerText), knoepfe: null };
  const det = box.querySelector("details");
  return {
    titel: nu((s.querySelector(".sec-t") || {}).innerText),
    unter: nu((s.querySelector(".sec-sub") || {}).innerText) || null,
    knoepfe: [...box.querySelectorAll(".dg-tools button")].map((b, i) => ({
      rang: i, text: nu(b.innerText), klassen: b.className, aus: !!b.disabled })),
    hinweis: nu((box.querySelector(".dg-tools .fns") || {}).innerText) || null,
    audit: det ? {
      zusammenfassung: nu((det.querySelector("summary") || {}).innerText),
      anzahl: (() => { const m = nu((det.querySelector("summary") || {}).innerText).match(/\((\d+)\)/); return m ? Number(m[1]) : null; })(),
      offen: !!det.open,
      zeilen: [...det.querySelectorAll(".fns")].slice(0, 12).map((x) => nu(x.innerText)),
    } : null,
  };
});

/** Clique le bouton rouge de rang `rang` des ADMINISTRATOR-WERKZEUGE. */
const adminKnopfKlicken = (page, rang) => page.evaluate((rang) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔐");
  const box = s && s.querySelector(".mat-admin-danger");
  if (!box) return { ok: false, grund: "la carte « ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN » (🔐 · .mat-admin-danger) n est pas sur l ecran Diagnose" };
  const liste = [...box.querySelectorAll(".dg-tools button")];
  const b = liste[rang];
  if (!b) return { ok: false, grund: `la carte 🔐 ne porte aucun bouton de rang ${rang} (elle en porte ${liste.length})`, da: liste.map((x) => nu(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `le bouton « ${nu(b.innerText)} » est ferme (un autre geste d administration est en cours)` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${nu(b.innerText)} » n a aucun rectangle a l ecran` };
  b.click();
  return { ok: true, text: nu(b.innerText), klassen: b.className,
    wo: { x: Math.round(r.left), y: Math.round(r.top), b: Math.round(r.width), h: Math.round(r.height) } };
}, rang);

/** LA CARTE DE LA DATENSICHERUNG, par son NOM. `[data-testid=dg-sicherung]`
 *  existe precisement parce que `.kf-item-z.dg-teil` n en est pas un : cette
 *  marge est partagee six fois sur la meme page, et un selecteur de classe
 *  rendait TOUJOURS le resume du plan d auto-reparation, jamais cette carte
 *  (S100 KONF2, DiagnoseView.jsx l.1086-1097). */
/** 25.09.2026 — LA CARTE SE LIT QUAND ELLE A FINI DE SE LIRE.
 *
 *  MESURÉ (sequence de fin, passage 1 apres le filet en morceaux) : le toast
 *  disait « ✓ Wiederhergestellt », aucun toast de filet perdu, le marqueur
 *  ⚠ de 10:02 avait disparu de la carte — donc le filet ETAIT ecrit — et
 *  pourtant la carte relue apres rechargement ne portait ni ↩ ni ⚠ : la
 *  ligne 💾 seule. Or la 💾 est SYNCHRONE, et les lignes ↩ / ↶ / ⚠ viennent
 *  d un effet de montage qui fait un aller-retour reseau chacun
 *  (DiagnoseView.jsx:253-254). Lue tout de suite apres la navigation, la
 *  carte est vraie et incomplete, et « incomplete » se lisait « pas de
 *  chemin de retour » : un FAIL sur une maison rendue, avec son filet.
 *
 *  On relit donc jusqu a ce que deux lectures a 500 ms se repetent, apres
 *  1,5 s au moins (le temps des effets), 8 s au plus. Une carte qui n a
 *  vraiment que sa 💾 coute 2 s ; une carte qui a un retour a rendre est
 *  attendue. Le meme principe que le compteur du Verlauf (codeZaehlen) :
 *  un chiffre qui bouge encore n est pas un chiffre. */
const sicherungKarteLesenEinmal = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const k = document.querySelector("[data-testid=dg-sicherung]");
  if (!k) return null;
  const zeilen = [...k.querySelectorAll("span")].map((x) => nu(x.innerText)).filter(Boolean);
  return {
    ganz: nu(k.innerText),
    zeilen,
    // Les quatre lignes possibles se distinguent par leur pictogramme, qui ne
    // se traduit pas : 💾 la photo volontaire, ↶ les deux points de retour
    // automatiques, ↩ le point de retour d une restauration.
    vollbackup: zeilen.find((z) => z.indexOf("💾") === 0) || null,
    vorReset: zeilen.find((z) => z.indexOf("↶") === 0) || null,
    vorWiederherstellung: zeilen.find((z) => z.indexOf("↩") === 0) || null,
    // LES TROIS CHEMINS DE RETOUR, DANS L ORDRE OU L ECRAN LES REND. Ils sont
    // conditionnels et independants (DiagnoseView.jsx l.1103-1110) : reset
    // « ↶ », puis restauration « ↩ », puis mois « ↶ ». Les rendre bruts est le
    // seul moyen de ne pas confondre le premier et le troisieme quand l un des
    // trois manque — c est le fait du DOM, l interpretation se fait plus bas.
    rueckzeilen: zeilen.filter((z) => z.indexOf("↶") === 0 || z.indexOf("↩") === 0),
    anzahlRueckwege: zeilen.filter((z) => z.indexOf("↶") === 0 || z.indexOf("↩") === 0).length,
  };
});
async function sicherungKarteLesen(page) {
  const t0 = Date.now();
  let vorige = null, letzte = null;
  while (Date.now() - t0 < 8000) {
    letzte = await sicherungKarteLesenEinmal(page).catch(() => null);
    const ganz = letzte ? String(letzte.ganz || "") : null;
    if (vorige !== null && ganz === vorige && Date.now() - t0 >= 1500) return letzte;
    vorige = ganz;
    await warten(500);
  }
  return letzte;
}

/** 01.10.2026 (clause 310, PLAN-42 fiches 27 et 28) : LA CARTE QUI DOIT
 *  PORTER UN CHEMIN DE RETOUR, ATTENDUE COMME UN FAIT.
 *
 *  `sicherungKarteLesen` rend la carte des que deux lectures a 500 ms se
 *  repetent, apres 1,5 s. Or la ligne ↩ (et la ↶ du mois) vient d un effet de
 *  montage qui relit une photo ENTIERE (`vorWiederherstellungBackup`,
 *  DiagnoseView.jsx l.257 a 261) : la carte peut etre « stable » sans elle
 *  pendant plusieurs secondes. Quand le fichier d etat de la sequence dit que
 *  ce chemin de retour DOIT exister (une restauration achevee, un mois rouvert
 *  et relu), on attend donc la ligne elle-meme, bornee, et la carte rendue est
 *  celle qui la porte, ou la derniere lue. Hors de ce cas, la lecture est
 *  celle d avant. */
async function sicherungKarteMitFakt(page, erwarte, { sekunden = 90 } = {}) {
  const t0 = Date.now();
  let karte = await sicherungKarteLesen(page);
  if (!erwarte) return { karte, erwartung: null };
  while (!(karte && erwarte(karte)) && Date.now() - t0 < sekunden * 1000) {
    await warten(1000);
    karte = await sicherungKarteLesen(page);
  }
  return { karte, erwartung: { erfuellt: !!(karte && erwarte(karte)), gewartet_s: Math.round((Date.now() - t0) / 1000) } };
}

/** LEQUEL DES « ↶ » EST CELUI DU MOIS ?
 *
 *  Les deux points de retour automatiques portent le MEME pictogramme. Les
 *  prendre par leur rang — « le mois est le second ↶ » — suppose que celui du
 *  Werksreset existe TOUJOURS. Il n existe que si un Werksreset a laisse sa
 *  photo (`backup:werksreset:latest`) : sur un staging remis a plat autrement,
 *  ou apres une purge du magasin, le point de retour du mois est seul, son
 *  bouton est a l ecran, sa ligne est sur la carte — et la regle du rang le
 *  declarait ABSENT. La porte etait dite « non offerte » alors qu elle l etait.
 *
 *  L ordre du DOM, lui, ne ment pas : reset « ↶ », restauration « ↩ », mois
 *  « ↶ ». Donc, sur la suite des chemins de retour :
 *   · un « ↶ » qui vient APRES un « ↩ » est celui du mois ;
 *   · quand il y a deux « ↶ » et aucun « ↩ », le second est celui du mois ;
 *   · quand il n y en a qu UN et aucun « ↩ », la position ne tranche pas. On
 *     lit alors la LIGNE de la carte : celle du mois porte, apres la date, le
 *     mois protege, l humain et le motif de la reouverture
 *     (DiagnoseView.jsx l.1107-1110), donc au moins un « · » de plus ; celle
 *     du reset n a que sa date. Quand meme cela ne tranche pas, on rend
 *     l ambiguite au lieu de cliquer au hasard : le mauvais bouton lancerait
 *     une restauration complete.
 *
 *  Rend { index, sicher, grund } — `index` est le rang dans la suite des
 *  chemins de retour (la meme suite cote boutons et cote carte, puisque les
 *  deux naissent des trois memes drapeaux dans le meme ordre). */
function monatRueckweg(rueckzeilen) {
  const z = rueckzeilen || [];
  const ist = (s) => String(s || "").indexOf("↶") === 0;
  const iWh = z.findIndex((x) => String(x || "").indexOf("↩") === 0);
  if (iWh >= 0) {
    const i = z.findIndex((x, k) => k > iWh && ist(x));
    return i >= 0 ? { index: i, sicher: true } : { index: -1, sicher: true };
  }
  const rueck = z.map((x, i) => ({ x, i })).filter((e) => ist(e.x));
  if (rueck.length >= 2) return { index: rueck[rueck.length - 1].i, sicher: true };
  if (rueck.length === 1) {
    const t = String(rueck[0].x || "");
    // La date seule ne porte aucun « · » ; le mois, l humain et le motif en
    // ajoutent un au moins.
    if (t.indexOf(" · ") >= 0 || /\d{4}-\d{2}|\d{2}\.\d{4}/.test(t.replace(/^[^:]*:/, ""))) {
      return { index: rueck[0].i, sicher: true };
    }
    return { index: -1, sicher: false,
      grund: `la carte 💾 ne porte qu un seul chemin de retour « ↶ » (« ${t.slice(0, 160)} ») et aucun « ↩ » : rien n y distingue le point de retour du MOIS de celui du dernier Werksreset — la ligne du mois nomme d ordinaire le mois protege, l humain et le motif de la reouverture, celle-ci ne nomme rien. La recette ne clique pas au hasard : le mauvais des deux boutons lancerait une restauration complete de l application.` };
  }
  return { index: -1, sicher: true };
}

/** Le bandeau de coupure d une restauration, s il est affiche
 *  (`.kf-item.rot.dg-liste`, S94). Sa presence dirait qu une restauration
 *  precedente s est arretee au milieu : on le rend toujours dans `lu`. */
const abbruchBandLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = [...document.querySelectorAll(".kf-item.rot.dg-liste")]
    .find((x) => (x.innerText || "").indexOf("⛔") >= 0);
  return b ? nu(b.innerText).slice(0, 400) : null;
});

/** Les quatre chiffres de la section 📋 ZUSAMMENFASSUNG FEHLER-JOURNAL, dans
 *  l ordre du DOM : entrees, erreurs, avertissements, dernier evenement. Ils
 *  servent de TEMOIN : un vidage des protocoles les ferait tomber. */
const journalKpiLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "📋");
  if (!s) return null;
  return [...s.querySelectorAll(".kpi")].map((k) => ({
    wert: nu((k.querySelector(".kv") || {}).innerText),
    marke: nu((k.querySelector(".kl") || {}).innerText),
  }));
});

// ------------------------------------------------------------
//  LA DEMO GLOBALE — le filet du lot
// ------------------------------------------------------------
/** L etat de la demo globale, lu sur la CLASSE du bouton de la ligne 🧪 du
 *  MASTER-SCHALTER (`btn-mini red` quand elle tourne, DiagnoseView.jsx
 *  l.807-808), jamais sur le libelle qui PROPOSE l action (2e faux vert). */
const demoZustand = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🎛");
  if (!s) return { da: false, an: null };
  const r = [...s.querySelectorAll(".drow")].find((x) => nu((x.querySelector(".b") || {}).innerText).indexOf("🧪") >= 0);
  const b = r && r.querySelector("button");
  if (!b) return { da: false, an: null };
  return { da: true, an: b.classList.contains("red"), text: nu(b.innerText), klassen: b.className, aus: !!b.disabled };
});

/** LE FILET DU LOT — ET IL CONSTATE, IL N ETEINT PAS.
 *
 *  Si l interrupteur du lot 1 est reste leve, la Diagnose relit l espace
 *  `demo:` : la carte de la Datensicherung ecarte la photo (elle est marquee
 *  `welt:"demo"`), la Warteschlange et l index des fichiers parlent de la
 *  copie, et tout verdict serait un faux.
 *
 *  On le DIT, et on s arrete la. `app:demoglobal` est un drapeau GLOBAL que ce
 *  lot n a pas leve : l abaisser ferait basculer les quatorze autres profils
 *  du bloc BE de la copie vers le monde reel en plein lauf, et poserait une
 *  ligne `demo_global_aus` au Verlauf reel. Le droit de defaire appartient a
 *  qui a fait : `master-1.mjs`. Le pupitre qui veut le confier a ce lot-ci
 *  pose `JOSAN_BE_DEMO_AUS=1`.
 *
 *  Rend { noetig, ok, blockiert, gelesen, grund }. `blockiert` dit que le
 *  drapeau est leve et que l ancre doit rendre BLOCKED sans rien toucher. */
async function demoAus(page) {
  const z = await demoZustand(page);
  if (!z.da) return { noetig: false, gelesen: z, hinweis: "la ligne 🧪 du MASTER-SCHALTER n est pas rendue : etat de la demo inconnu" };
  if (!z.an) return { noetig: false, gelesen: z };
  if (!SCHARF.demoAus) {
    return { noetig: true, ok: false, blockiert: true, gelesen: z,
      wie_scharf_stellen: "JOSAN_BE_DEMO_AUS=1",
      grund: "la demo globale est ALLUMEE (ligne 🧪 du MASTER-SCHALTER, bouton « btn-mini red ») : tout ce que cet ecran rend parle de la COPIE `demo:`, et la carte de la Datensicherung ecarte meme les photos prises dans ce monde-la — un verdict rendu ici serait un faux d instrument. Cette recette ne l eteint PAS : `app:demoglobal` est un drapeau GLOBAL qu elle n a pas leve, et l abaisser ferait basculer les quatorze autres profils du bloc BE de la copie vers le monde reel en pleine saisie, en posant de surcroit une ligne demo_global_aus au Verlauf reel. L eteindre appartient a `master-1.mjs`, qui l a allume ; sinon le pupitre arme JOSAN_BE_DEMO_AUS=1." };
  }
  // 23.09.2026 : branche armee, donc garde d hote avant le clic.
  const wacheDemo = stagingWache(page);
  if (!wacheDemo.ok) return { noetig: true, ok: false, blockiert: true, gelesen: z, grund: wacheDemo.grund };
  const k = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ohne = (s) => nu(s).replace(/️/g, "");
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🎛");
    const r = s && [...s.querySelectorAll(".drow")].find((x) => nu((x.querySelector(".b") || {}).innerText).indexOf("🧪") >= 0);
    const b = r && r.querySelector("button");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }).catch(() => false);
  if (!k) return { noetig: true, ok: false, grund: "la demo globale est allumee et son bouton ne peut pas etre clique" };
  const aus = await warteBis(() => demoZustand(page), (x) => x && x.da && x.an === false, { sekunden: 180, pas: 1000 });
  return { noetig: true, ok: aus.ok, gewartet_s: aus.gewartet_s,
    grund: aus.ok ? null : "la demo globale etait allumee et n a pas pu etre eteinte : tout ce qui suit parlerait de la COPIE" };
}

/** Le debut commun de chaque ancre de ce lot : les toasts armes, l ecran
 *  Diagnose atteint, la demo eteinte, et l ecran Diagnose de nouveau sur.
 *  Rend { ok, demo, grund }. */
async function aufDiagnose(page, o) {
  const anfang = await anfangLot(page);
  const nav = await zumSchirm(page, o, SCHIRM.diagnose);
  if (!nav.ok) return { ok: false, ...anfang, grund: nav.grund };
  const demo = await demoAus(page);
  if (demo.noetig && !demo.ok) return { ok: false, demo, ...anfang, grund: demo.grund };
  if (demo.noetig) {
    // L extinction recharge les magasins : on laisse l ecran se reposer, et on
    // verifie qu on est toujours sur la Diagnose.
    const wieder = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!wieder.ok) return { ok: false, demo, ...anfang, grund: `apres l extinction de la demo, ${wieder.grund}` };
  }
  return { ok: true, demo, ...anfang, wo: nav.wo };
}

// ------------------------------------------------------------
//  LE VERLAUF — la preuve qui survit au toast et au rechargement
// ------------------------------------------------------------
/** Cherche dans le Verlauf par le CODE de l action (jamais par son libelle
 *  traduit) et rend le compte et les lignes lues. La periode par defaut est
 *  deja « alles » (VerlaufView.jsx l.246) : on ne touche qu au champ de
 *  recherche. `erwartet` dit si l on attend au moins une ligne (une recherche
 *  qui doit rendre ZERO ligne est legitime : c est le releve d avant). */
async function verlaufSuchen(page, o, code, { erwartet = true, sekunden = 20 } = {}) {
  const nav = await zumSchirm(page, o, SCHIRM.verlauf);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const pose = await page.evaluate((q) => {
    const el = document.querySelector("input.vlf-such");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, "");
    el.dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(el, q);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, code);
  if (!pose) return { ok: false, grund: "le champ de recherche du Verlauf (input.vlf-such) est introuvable" };
  const lire = () => page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return {
      // `.vlf-zahl` est rendu inconditionnellement (VerlaufView.jsx l.488),
      // meme a zero : son ABSENCE dit que l ecran n a pas fini de venir, pas
      // que le filtre ne rend rien.
      zahl_da: !!document.querySelector(".vlf-zahl"),
      zahl: nu((document.querySelector(".vlf-zahl") || {}).innerText),
      gerendert: document.querySelectorAll(".vlf-e").length,
      zeilen: [...document.querySelectorAll(".vlf-e")].slice(0, 8).map((e) => ({
        aktion: nu((e.querySelector(".vlf-akt") || {}).innerText),
        zeit: nu((e.querySelector(".vlf-zeit") || {}).innerText),
        bereich: nu((e.querySelector(".vlf-dom") || {}).innerText),
        ganz: nu(e.innerText).slice(0, 220),
      })),
    };
  });
  // 8e faux vert : une lecture rendue trop tot. On laisse le filtre s appliquer
  // et, quand une ligne est attendue, on attend qu elle vienne.
  //
  // ET QUAND ON N EN ATTEND AUCUNE, ON ATTEND QUAND MEME UN FAIT. Le releve
  // d AVANT ne cherche pas de ligne — mais il a besoin d une ecran VENU. Une
  // attente aveugle de 4 s rendait `zahl: null` des que le Verlauf tardait, et
  // ce `null` desarmait ensuite SILENCIEUSEMENT le controle qui compare le
  // compte d avant a celui d apres. On attend donc que `.vlf-zahl` soit RENDU
  // (meme a zero), et `ok` dit s il l a ete.
  const da = await warteBis(lire, (x) => x && (erwartet ? x.gerendert > 0 : !!x.zahl_da),
    { sekunden: erwartet ? sekunden : 20, pas: 700 });
  const letzte = da.letzte || {};
  return {
    ok: da.ok,
    zahl_da: !!letzte.zahl_da,
    zahl: letzte.zahl || null,
    anzahl: zahl1(letzte.zahl),
    gerendert: letzte.gerendert == null ? null : letzte.gerendert,
    zeilen: letzte.zeilen || [],
    gewartet_s: da.gewartet_s,
    grund: da.ok ? null : (erwartet
      ? `aucune ligne de Verlauf pour « ${code} » en ${sekunden} s`
      : "l ecran Verlauf n a pas rendu sa ligne de compte (.vlf-zahl) en 20 s : le releve d avant n a pas pu etre pris, et une absence de compte n est pas un compte de zero"),
  };
}

/** Le compte des lignes de Verlauf portant un code, AVANT un geste. Rend
 *  `null` quand l ecran n a pas pu etre lu : un `null` ne se compare pas, et
 *  la recette le dit au lieu de conclure. */
async function verlaufZaehlen(page, o, code) {
  const r = await verlaufSuchen(page, o, code, { erwartet: false });
  if (!r.ok) return { ok: false, anzahl: null, grund: r.grund };
  // `.vlf-zahl` porte le compte total du filtre ; les `.vlf-e` rendus peuvent
  // etre plafonnes. On prefere le compte, avec le nombre rendu en repli.
  const anzahl = r.anzahl != null ? r.anzahl : r.gerendert;
  if (anzahl == null) {
    return { ok: false, anzahl: null, zahl: r.zahl,
      grund: `l ecran Verlauf a rendu sa ligne de compte pour « ${code} » mais elle ne porte aucun nombre (« ${r.zahl || ""} ») : le releve d avant n est pas exploitable` };
  }
  return { ok: true, anzahl, zahl: r.zahl, oberste: r.zeilen[0] || null };
}

// ------------------------------------------------------------
//  LA SEQUENCE DE FIN (23.09.2026) — ce qui prouve une restauration
// ------------------------------------------------------------
/** Les deux comptes EXACTS qui disent ce qu une restauration a rendu, pris au
 *  Verlauf archive depliee (`codeZaehlen`), puis retour a la Diagnose.
 *  `backup_wiederhergestellt` s ecrit APRES le journal restaure : une
 *  restauration rend donc le compte de sa photo PLUS UN, et une annulation
 *  (qui restaure elle aussi) celui de la photo qu elle rend plus un.
 *
 *  25.09.2026 — ET CE COMPTE SE PREND DANS LE DOMAINE « system », SINON IL EN
 *  COMPTE DEUX. La sequence de fin a mesure 2 la ou cette notice en attend 1,
 *  aux TROIS passages de `master-backup-restaurer` : un point fixe, donc deux
 *  lignes par geste. Le geste ecrit son evenement (`domaene: "system"`) et la
 *  trace de sa cloche (`domaene: "notifications"`, dont les `details` nomment
 *  le type) ; la recherche du Verlauf ratisse les `details` et prend les deux.
 *  Le « PLUS UN » ci-dessus est juste — il l est dans le domaine du geste.
 *
 *  Et les LIGNES sont gardees, desormais. Le 25.09, `gelesen` ne retenait que
 *  { roh, exakt, grund } : quand le compte a surpris, la preuve qui l aurait
 *  explique en un regard n existait plus, et il a fallu relire le code de
 *  l app pour retrouver la seconde ligne. Six lignes de journal pesent moins
 *  qu une sequence destructrice rouverte pour comprendre un chiffre. */
async function sicherungsZaehler(page, o) {
  const oeffnen = () => zumSchirm(page, o, SCHIRM.verlauf);
  const wh = await codeZaehlen(page, CODE.wiederhergestellt, oeffnen, { bereich: "system" });
  const rg = await codeZaehlen(page, CODE.rueckgaengig, oeffnen, { bereich: "system" });
  const zurueck = await zumSchirm(page, o, SCHIRM.diagnose);
  return { wh: wh.zahl, rg: rg.zahl, exakt: !!(wh.exakt && rg.exakt), zurueck: zurueck.ok,
    gelesen: { wh: { roh: wh.roh, exakt: wh.exakt, grund: wh.grund, bereichLu: wh.letzte ? wh.letzte.bereichLu : null, zeilen: wh.zeilen || null },
      rg: { roh: rg.roh, exakt: rg.exakt, grund: rg.grund, bereichLu: rg.letzte ? rg.letzte.bereichLu : null, zeilen: rg.zeilen || null } } };
}

/** LE POINT DE RETOUR « ↩ » EST-IL CELUI DE CE GESTE ? Chaque restauration
 *  photographie la maison avant d ecrire (`VOR_WIEDERHERSTELLUNG_KEY`) : la
 *  ligne ↩ de la carte doit donc porter, apres le geste, un instant qui n est
 *  pas anterieur au clic, et differer de celle d avant quand il y en avait
 *  une. « Le bouton ↩ est apparu » ne prouve rien des qu une restauration a
 *  deja eu lieu dans la sequence : il etait deja la. */
/*  01.10.2026 (clause 310, PLAN-42 fiche 26) : UNE MINUTE AFFICHEE NE DIT PAS
 *  QUAND, SOUS UNE HORLOGE QUI REDEMARRE.
 *
 *  MESURE (fenetre du 26.09) : la passe de reparation de
 *  `master-backup-restaurer` a rendu FAIL « la ligne ↩ est identique a celle
 *  d avant le geste », `zeile_vorher` et `zeile_nachher` valant toutes deux
 *  « ↩ Stand vor letzter Wiederherstellung: 10:01 ». Chaque be-lauf remet
 *  l horloge de la page a 10:00 (be-lauf.mjs, `--uhr`) : deux restaurations
 *  jouees dans deux be-lauf differents ecrivent la meme minute, et l egalite
 *  du texte ne prouvait donc pas que le point de retour etait ancien.
 *
 *  La regle devient :
 *   · pas de ligne, instant illisible, ou instant AVANT le clic : pas frais
 *     (inchange, c est une preuve) ;
 *   · une ligne qui CHANGE et ne date pas d avant le clic : fraiche ;
 *   · une ligne IDENTIQUE alors que le point d avant vient d un AUTRE be-lauf
 *     (`vorige.lauf`, ecrit au fichier d etat par la restauration precedente,
 *     differe de `LAUF`) ou d un lauf inconnu : l egalite ne prouve rien dans
 *     un sens ni dans l autre. On rend `unentscheidbar: true`, et la recette
 *     dit BLOCKED en nommant la limite de l instrument, jamais PASS ni FAIL.
 *     Le conducteur fait avancer l horloge d une etape a l autre
 *     (be-schluss.mjs, `uhrFuer`), si bien que ce cas ne devrait plus venir ;
 *   · une ligne IDENTIQUE alors que le point d avant est de CE be-lauf : c est
 *     l ancien point, pas frais (FAIL, comme avant).
 *  `vorige` est l entree `letzte_wiederherstellung` du fichier d etat LUE
 *  AVANT que ce geste n ecrive la sienne. */
export const LAUF = `${process.pid}-${Date.now()}`;
export function rueckwegFrisch(zeileVorher, zeileNachher, klick, { vorige = null, lauf = LAUF } = {}) {
  const minute = zeileMinute(zeileNachher, klick.tag);
  const nichtVor = !!zeileNachher && minute != null && minute >= klick.schluessel;
  const gleich = !!zeileVorher && zeileVorher === zeileNachher;
  const voriger_lauf = (vorige && vorige.lauf) || null;
  const unentscheidbar = nichtVor && gleich && voriger_lauf !== lauf;
  const frisch = nichtVor && !gleich;
  return { frisch, unentscheidbar, zeile_vorher: zeileVorher || null, zeile_nachher: zeileNachher || null, minute_zeile: minute, minute_klick: klick.schluessel,
    voriger_lauf, dieser_lauf: lauf,
    grund: frisch ? null
      : !zeileNachher ? "la carte ne porte aucune ligne « ↩ Stand vor letzter Wiederherstellung » apres le geste"
      : minute == null ? `l instant de la ligne ↩ ne se lit pas (« ${zeileNachher} »)`
      : minute < klick.schluessel ? `la ligne ↩ date de ${minute}, AVANT le clic (${klick.schluessel}) : c est le point de retour d une restauration precedente, pas celui de ce geste`
      : unentscheidbar ? `la ligne ↩ affiche la meme minute qu avant le geste (« ${zeileNachher} ») et le point d avant vient ${voriger_lauf ? `d un autre be-lauf (${voriger_lauf})` : "d un lauf inconnu"}, dont l horloge de page a demarre a la meme heure : l egalite de la minute affichee ne dit ni « ancien » ni « neuf », et la carte ne porte pas d instant plus fin. Rejouer sous une horloge qui avance (be-schluss.mjs, uhrFuer)`
      : "la ligne ↩ est identique a celle d avant le geste, et le point d avant a ete pose dans CE be-lauf : c est l ancien point de retour" };
}

/** Le verdict d un point de retour qui n est pas frais : BLOCKED quand
 *  l instrument ne peut pas trancher, FAIL sinon. */
export const rueckwegStatut = (frisch) => (frisch.unentscheidbar ? "BLOCKED" : "FAIL");

export const GESTE = {

  // ------------------------------------------------------------
  //  S183 · Diagnose › SYSTEM-LUPE › Datei-Integrität.
  //
  //  Fiche : « Quand — verifier l invariant "aucune ligne d index sans
  //  fichier, aucun fichier sans ligne" avant une sauvegarde ou une
  //  restauration. Avant — lecture seule, master uniquement. Etapes —
  //  fileindexZeilenPruefen croise state:fileindex avec les binaires reels
  //  dans les deux sens. Ce que voit l autre cote — rien. »
  //
  //  UNE LECTURE SE JOUE COMME UN GESTE : on atteint l ecran, on relit ce que
  //  la fiche annonce, et `lu` porte ce qu on a lu. Mais un ecran atteint ne
  //  suffit pas a faire un PASS quand il se CONTREDIT, et celui-ci dit assez
  //  de choses pour qu on puisse le prendre en defaut sans rien savoir du
  //  monde :
  //
  //   ① les trois compteurs se recollent-ils a leurs propres listes ?
  //      `eindeutig - dateien` est, par construction (fileindex.js
  //      l.« zeilenOhneDatei »), exactement le nombre de lignes mortes — et
  //      l ecran les affiche une par une sous « Tote Zeilen (Datei fehlt) ».
  //      Si les deux ne coincident pas, l un des deux ment.
  //   ② `zeilen > eindeutig` si et seulement si l ecran affiche un bloc de
  //      doublons : la difference EST le nombre d occurrences en trop.
  //   ③ le verdict de la ligne d etat (« ✓ » ou « ⚠ », le seul caractere de
  //      cet ecran que `tt()` ne traduit pas) doit s accorder avec les listes :
  //      un « ✓ » au-dessus d une liste de lignes mortes serait le plus cher
  //      des faux verts, puisque c est justement l ecran qui existe pour les
  //      voir.
  //
  //  LES DEUX SENS SONT RENDUS A DEUX ENDROITS. `fileindexZeilenPruefen` ne
  //  peut dire que le premier (elle ne relit que les binaires que l index
  //  nomme) ; le second — un fichier que plus aucun magasin ne reclame — vient
  //  du bloc « Verwaiste Dateien (kein Leser mehr) », nourri par la photo du
  //  Speicher. On relit les deux blocs, et `lu` les nomme separement.
  //
  //  LES LISTES SONT PLAFONNEES A 50 LIGNES (SystemLupe.jsx l.168, 174, 182) :
  //  au-dela, le recoupement ① ne peut plus se faire par comptage et la
  //  recette le DIT (`abgleich: "nicht moeglich — Liste bei 50 gekappt"`)
  //  plutot que d inventer un seuil (9e faux vert).
  // ------------------------------------------------------------
  "master-lupe-datei": async (page, o) => {
    const start = await aufDiagnose(page, o);
    if (!start.ok) return { statut: "BLOCKED", lu: start, grund: start.grund };

    const lesen = () => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🗂");
      if (!s) return null;
      const b = s.querySelector(".sec-b");
      const chip = s.querySelector(".sec-h .kf-chip");
      // Les compteurs vivent dans le PREMIER `.kf-item-z` enfant direct du
      // corps de section, dans l ordre du DOM : Zeilen, eindeutig, Dateien.
      // Leurs libelles sont traduits ; leur RANG ne l est pas.
      const kz = b && [...b.children].find((x) => x.classList && x.classList.contains("kf-item-z"));
      const werte = kz ? [...kz.querySelectorAll("span")].map((x) => ({
        text: nu(x.innerText), zahl: (() => { const m = nu(x.innerText).match(/-?\d+/); return m ? Number(m[0]) : null; })(),
      })) : [];
      const hinweise = b ? [...b.children].filter((x) => x.classList && x.classList.contains("hint")).map((x) => nu(x.innerText)) : [];
      const bloecke = s ? [...s.querySelectorAll(".kf-item-g")].map((g) => ({
        klassen: g.className,
        titel: nu((g.querySelector("b") || {}).innerText) || null,
        zeilen: [...g.querySelectorAll(".fns")].map((x) => nu(x.innerText)).filter(Boolean),
      })) : [];
      return {
        titel: nu((s.querySelector(".sec-t") || {}).innerText),
        unter: nu((s.querySelector(".sec-sub") || {}).innerText) || null,
        ampel: chip ? { text: nu(chip.innerText), klassen: chip.className } : null,
        werte, hinweise, bloecke,
        geladen: werte.length >= 3,
      };
    });

    // La carte se remplit d une promesse (`fileindexZeilenPruefen().then`) :
    // elle affiche « Lädt … » d abord. On attend le FAIT, pas une duree.
    const da = await warteBis(lesen, (x) => x && x.geladen, { sekunden: 60, pas: 800 });
    const l = da.letzte;
    if (!l) return { statut: "BLOCKED", lu: null, grund: "aucune section « DATEI-INTEGRITÄT » (🗂) sur l ecran Diagnose : SystemLupe n est pas monte" };
    if (!da.ok) {
      return { statut: "FAIL", lu: l,
        grund: `la section 🗂 est rendue mais ses trois compteurs (Zeilen / eindeutig / Dateien vorhanden) ne sont pas venus en 60 s : ${l.hinweise.join(" | ").slice(0, 160)}` };
    }

    const [zeilen, eindeutig, dateien] = l.werte.slice(0, 3).map((w) => w.zahl);
    const toteBlock = l.bloecke.find((g) => /dg-log/.test(g.klassen)) || null;
    const andereBloecke = l.bloecke.filter((g) => g !== toteBlock);
    const tote = toteBlock ? toteBlock.zeilen.length : 0;
    // La ligne d etat est celle qui commence par « ✓ » ou « ⚠ » — les deux
    // seuls signes de cette carte que `tt()` ne touche pas.
    const zustandZeile = l.hinweise.find((h) => h.indexOf("✓") === 0 || h.indexOf("⚠") === 0) || null;
    const stimmt = zustandZeile ? zustandZeile.indexOf("✓") === 0 : null;

    const abgleich = { zeilen, eindeutig, dateien, tote_gezeigt: tote, gekappt: tote >= 50 };
    if (zeilen == null || eindeutig == null || dateien == null) {
      return { statut: "FAIL", lu: { ...l, abgleich }, grund: "un des trois compteurs de la carte 🗂 n est pas un nombre : l ecran ne rend pas ce que la fiche annonce" };
    }
    if (eindeutig > zeilen) {
      return { statut: "FAIL", lu: { ...l, abgleich }, grund: `la carte 🗂 annonce plus de lignes UNIQUES (${eindeutig}) que de lignes (${zeilen}) : l ecran se contredit` };
    }
    if (dateien > eindeutig) {
      return { statut: "FAIL", lu: { ...l, abgleich }, grund: `la carte 🗂 annonce plus de fichiers presents (${dateien}) que de lignes uniques (${eindeutig}) : l invariant du R21 dit le contraire` };
    }
    // ① le recoupement par comptage, quand la liste n est pas plafonnee.
    abgleich.erwartet_tote = eindeutig - dateien;
    if (!abgleich.gekappt && abgleich.erwartet_tote !== tote) {
      return { statut: "FAIL", lu: { ...l, abgleich },
        grund: `la carte 🗂 annonce ${eindeutig} lignes uniques pour ${dateien} fichiers presents (donc ${abgleich.erwartet_tote} lignes mortes) mais en affiche ${tote} sous « Tote Zeilen » : les compteurs et la liste ne disent pas la meme chose` };
    }
    if (abgleich.gekappt) abgleich.hinweis = "recoupement par comptage impossible : la liste des lignes mortes est plafonnee a 50 (SystemLupe.jsx l.168)";
    // ② les doublons.
    const doppeltBlock = andereBloecke.find((g) => g.zeilen.length && g.zeilen.every((z) => !/\s/.test(z))) || null;
    abgleich.doppelt_gezeigt = doppeltBlock ? doppeltBlock.zeilen.length : 0;
    abgleich.ueberzaehlige_zeilen = zeilen - eindeutig;
    if ((abgleich.ueberzaehlige_zeilen > 0) !== (abgleich.doppelt_gezeigt > 0) && abgleich.doppelt_gezeigt < 50) {
      return { statut: "FAIL", lu: { ...l, abgleich },
        grund: `la carte 🗂 compte ${abgleich.ueberzaehlige_zeilen} ligne(s) en trop (${zeilen} lignes pour ${eindeutig} uniques) mais affiche ${abgleich.doppelt_gezeigt} doublon(s) : l un des deux ment` };
    }
    // ③ le verdict s accorde-t-il avec ses propres listes ?
    if (stimmt === true && (tote > 0 || abgleich.ueberzaehlige_zeilen > 0)) {
      return { statut: "FAIL", lu: { ...l, abgleich, zustandZeile },
        grund: `la carte 🗂 conclut « ✓ » (« ${zustandZeile} ») alors qu elle affiche ${tote} ligne(s) morte(s) et ${abgleich.ueberzaehlige_zeilen} ligne(s) en trop : c est exactement le constat que cet ecran existe pour rendre` };
    }
    if (stimmt === false && tote === 0 && abgleich.ueberzaehlige_zeilen === 0 && !andereBloecke.length) {
      return { statut: "FAIL", lu: { ...l, abgleich, zustandZeile },
        grund: `la carte 🗂 conclut « ⚠ » (« ${zustandZeile} ») sans afficher une seule ligne morte, un seul doublon ni un seul orphelin : l alerte ne nomme rien` };
    }

    return { statut: "PASS", lu: {
      demo: start.demo, vorgefundene_frage: start.vorgefundene_frage,
      titel: l.titel, unter: l.unter, ampel: l.ampel,
      zaehler: l.werte.map((w) => w.text),
      zustand: zustandZeile,
      nur_lesen: l.hinweise.find((h) => h.indexOf("ⓘ") === 0) || null,
      erster_sinn: { tote_zeilen: tote, titel: toteBlock ? toteBlock.titel : null, beispiele: toteBlock ? toteBlock.zeilen.slice(0, 8) : [] },
      zweiter_sinn: andereBloecke.map((g) => ({ titel: g.titel, anzahl: g.zeilen.length, beispiele: g.zeilen.slice(0, 8) })),
      abgleich,
      gewartet_s: da.gewartet_s,
    } };
  },

  // ------------------------------------------------------------
  //  S183 · Diagnose › SYSTEM-LUPE › Warteschlange.
  //
  //  Fiche : « Quand — comprendre ce qui n est pas parti : ecritures en
  //  attente de confirmation humaine, ecritures garees dans la seule memoire
  //  volatile (perdues a un rechargement), ecritures garees pour un AUTRE
  //  compte, corbeille de la file. Avant — lecture seule, master. Etapes —
  //  ausstehendeSchreibungen, ausstehendeFremdeKonten, verworfeneSchreibungen,
  //  resumees par warteschlangeUebersicht. Ce que voit l autre cote — le pied
  //  de menu de chaque utilisateur donne DEJA un chiffre de file d attente ;
  //  cet ecran seul dit d ou il vient et ce qu il contient. »
  //
  //  LE RECOUPEMENT EST ECRIT DANS LA FICHE ELLE-MEME. Deux elements de la
  //  page rendent le MEME `ausstehendeSchreibungen()` : la carte 📬 et le pied
  //  du menu lateral (`.fuss-warte`, App.jsx l.2500-2502). S ils divergent, la
  //  personne qui lit le menu et celle qui lit la Diagnose ne voient pas la
  //  meme maison. On les compare.
  //
  //  ET LA CARTE DOIT S ACCORDER AVEC ELLE-MEME. La phrase « ✓ Warteschlange
  //  leer » ne se rend QUE si ma file, ma corbeille ET le garage des autres
  //  comptes sont vides tous les trois — c est le S86, paye une fois : la
  //  condition ne regardait que MA file, et la Diagnose disait « leer » a
  //  Ibrahim pendant que trois saisies d Osman dormaient sous `ausstand:fremd`.
  //  Un « leer » au-dessus d un compteur non nul serait ce meme defaut revenu.
  //
  //  LES CINQ COMPTEURS SE PRENNENT PAR LEUR RANG. Leurs libelles sont
  //  traduits ; l ordre du DOM ne l est pas : wartend, bestaetigung,
  //  nurImSpeicher, fremdKonten (+ fremdAnzahl entre parentheses), verworfen.
  // ------------------------------------------------------------
  "master-lupe-warteschlange": async (page, o) => {
    const start = await aufDiagnose(page, o);
    if (!start.ok) return { statut: "BLOCKED", lu: start, grund: start.grund };

    const lesen = () => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const zahlenVon = (t) => (String(t || "").match(/-?\d+/g) || []).map(Number);
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "📬");
      if (!s) return null;
      const b = s.querySelector(".sec-b");
      const chip = s.querySelector(".sec-h .kf-chip");
      const kz = b && [...b.children].find((x) => x.classList && x.classList.contains("kf-item-z"));
      const werte = kz ? [...kz.querySelectorAll("span")].map((x) => ({ text: nu(x.innerText), zahlen: zahlenVon(x.innerText) })) : [];
      const hinweise = b ? [...b.children].filter((x) => x.classList && x.classList.contains("hint")).map((x) => nu(x.innerText)) : [];
      const liste = [...s.querySelectorAll(".kf-liste .kf-item")].map((it) => ({
        was: nu((it.querySelector(".kf-item-t") || {}).innerText),
        roh: (it.querySelector(".kf-item-t") || {}).title || null,
        zeit: nu((it.querySelector(".kf-item-h .fns") || {}).innerText),
        zustand: nu((it.querySelector(".kf-item-z") || {}).innerText),
      }));
      const bloecke = [...s.querySelectorAll(".kf-item-g")].map((g) => ({
        titel: nu((g.querySelector("b") || {}).innerText) || null,
        zeilen: [...g.querySelectorAll(".fns")].map((x) => nu(x.innerText)).filter(Boolean),
      }));
      // Le pied du menu lateral — l AUTRE lecteur du meme fait.
      const fw = document.querySelector(".fuss-warte");
      const fh = document.querySelector(".fuss-warte-halt");
      const fuss = {
        band: fw ? nu(fw.innerText) : null,
        offen: fw ? (zahlenVon((fw.querySelector("b") || {}).innerText)[0] ?? null) : 0,
        verweigert: fh ? (zahlenVon((fh.querySelector("b") || {}).innerText)[0] ?? null) : 0,
        fremd_zeilen: document.querySelectorAll(".fuss-fremd").length,
        korb: (() => { const k = document.querySelector(".fuss-korb-kopf"); return k ? nu(k.innerText) : null; })(),
      };
      return {
        titel: nu((s.querySelector(".sec-t") || {}).innerText),
        unter: nu((s.querySelector(".sec-sub") || {}).innerText) || null,
        ampel: chip ? { text: nu(chip.innerText), klassen: chip.className } : null,
        werte, hinweise, liste, bloecke, fuss,
        geladen: werte.length >= 5,
      };
    });

    const da = await warteBis(lesen, (x) => x && x.geladen, { sekunden: 40, pas: 700 });
    const l = da.letzte;
    if (!l) return { statut: "BLOCKED", lu: null, grund: "aucune section « WARTESCHLANGE » (📬) sur l ecran Diagnose : SystemLupe n est pas monte" };
    if (!da.ok) {
      return { statut: "FAIL", lu: l,
        grund: `la section 📬 est rendue mais elle ne porte pas ses cinq compteurs (Wartend / Bestätigung / nur im Speicher / fremde Konten / Papierkorb) : ${l.werte.map((w) => w.text).join(" | ").slice(0, 200)}` };
    }

    const n = (i, k = 0) => { const w = l.werte[i]; return w && w.zahlen.length > k ? w.zahlen[k] : null; };
    const u = {
      wartend: n(0), bestaetigung: n(1), nurImSpeicher: n(2),
      fremdKonten: n(3, 0), fremdAnzahl: n(3, 1), verworfen: n(4),
    };
    const leerSatz = l.hinweise.find((h) => h.indexOf("✓") === 0) || null;

    // ① la carte contre elle-meme : la liste rendue doit porter autant de
    //    cartes que le compteur l annonce, tant que le plafond de 50 n est pas
    //    atteint (SystemLupe.jsx l.225).
    const abgleich = { ...u, liste_gezeigt: l.liste.length, leer_satz: !!leerSatz };
    if (u.wartend != null && u.wartend < 50 && l.liste.length !== u.wartend) {
      return { statut: "FAIL", lu: { ...l, abgleich },
        grund: `la carte 📬 annonce ${u.wartend} ecriture(s) en attente et en affiche ${l.liste.length} : le compteur et la liste ne disent pas la meme chose` };
    }
    // ② la phrase « leer » ne se dit pas au-dessus d un compteur non nul (S86).
    if (leerSatz && (u.wartend || u.verworfen || u.fremdAnzahl)) {
      return { statut: "FAIL", lu: { ...l, abgleich },
        grund: `la carte 📬 ecrit « ${leerSatz} » alors qu elle compte ${u.wartend} en attente, ${u.verworfen} a la corbeille et ${u.fremdAnzahl} garee(s) au compte d un autre : c est le defaut S86 revenu — la file n est vide que lorsque le garage l est aussi` };
    }
    if (!leerSatz && !u.wartend && !u.verworfen && !u.fremdAnzahl) {
      return { statut: "FAIL", lu: { ...l, abgleich },
        grund: "la carte 📬 ne compte rien en attente, rien a la corbeille et rien de gare, et pourtant elle n ecrit pas « ✓ Warteschlange leer » : le lecteur ne sait pas si la file est vide ou si la carte n a rien lu" };
    }
    // ③ la carte contre le PIED DU MENU — les deux lecteurs du meme fait.
    //
    //    ET LES DEUX NE SONT PAS PRIS AU MEME INSTANT. `Warteschlange` lit
    //    `ausstehendeSchreibungen()` AU RENDU, une seule fois (SystemLupe.jsx
    //    l.194-197) : la carte est une PHOTO prise au montage de la Diagnose.
    //    Le pied du menu, lui, se remesure toutes les 1,5 s et a chaque
    //    ecriture. Toute ecriture qui se gare ou se vide entre les deux les
    //    fait diverger — et accuser l app d avoir deux lecteurs qui mentent
    //    serait alors un faux rouge : les deux disent vrai, a deux instants
    //    differents. Relire le meme DOM ne repare rien, il faut REFAIRE la
    //    photo : on attend que les ecritures soient parties, on REMONTE la
    //    Diagnose (passage par un autre ecran et retour), et on ne conclut a
    //    la divergence que si elle SURVIT a deux mesures consecutives prises
    //    apres ce rafraichissement.
    abgleich.fuss = l.fuss;
    const weicht = (x) => {
      const uu = {
        wartend: (x.werte[0] && x.werte[0].zahlen.length) ? x.werte[0].zahlen[0] : null,
        bestaetigung: (x.werte[1] && x.werte[1].zahlen.length) ? x.werte[1].zahlen[0] : null,
      };
      if (uu.wartend != null && x.fuss.offen != null && x.fuss.offen !== uu.wartend) return { was: "wartend", karte: uu.wartend, fuss: x.fuss.offen, band: x.fuss.band };
      if (uu.bestaetigung != null && x.fuss.verweigert != null && x.fuss.verweigert !== uu.bestaetigung) return { was: "bestaetigung", karte: uu.bestaetigung, fuss: x.fuss.verweigert, band: x.fuss.band };
      return null;
    };
    let divergenz = weicht(l);
    if (divergenz) {
      const erste = divergenz;
      const schreibungen = await schreibungenAbwarten(page, 30).catch(() => null);
      // Remonter la carte : `zumSchirm` vers un autre ecran puis retour
      // demonte et remonte SystemLupe, donc refait la photo.
      await zumSchirm(page, o, SCHIRM.verlauf).catch(() => null);
      const wieder = await zumSchirm(page, o, SCHIRM.diagnose);
      abgleich.nachgemessen = { erste_messung: erste, schreibungen, schirm_wieder: !!wieder.ok };
      if (wieder.ok) {
        const frisch = await warteBis(lesen, (x) => x && x.geladen, { sekunden: 40, pas: 700 });
        const a = frisch.letzte && frisch.letzte.geladen ? weicht(frisch.letzte) : { was: "carte non revenue" };
        await warten(2500);
        const zweite = await lesen();
        const b = zweite && zweite.geladen ? weicht(zweite) : { was: "carte non revenue" };
        abgleich.nachgemessen.zweite_messung = a;
        abgleich.nachgemessen.dritte_messung = b;
        divergenz = (a && b) ? b : null;
      }
    }
    if (divergenz) {
      return { statut: "FAIL", lu: { ...l, abgleich },
        grund: `la carte 📬 compte ${divergenz.karte} (${divergenz.was}) et le pied du menu en annonce ${divergenz.fuss} (« ${divergenz.band || "aucun bandeau"} »), et l ecart SURVIT a deux mesures consecutives prises apres avoir attendu les ecritures et remonte la carte : deux lecteurs du meme ausstehendeSchreibungen() qui ne disent pas la meme chose` };
    }

    return { statut: "PASS", lu: {
      demo: start.demo, vorgefundene_frage: start.vorgefundene_frage,
      titel: l.titel, unter: l.unter, ampel: l.ampel,
      zaehler: l.werte.map((w) => w.text),
      uebersicht: u,
      leer_satz: leerSatz,
      nur_lesen: l.hinweise.find((h) => h.indexOf("ⓘ") === 0) || null,
      wartende_eintraege: l.liste.slice(0, 8),
      bloecke: l.bloecke.map((g) => ({ titel: g.titel, anzahl: g.zeilen.length, beispiele: g.zeilen.slice(0, 6) })),
      fuss: l.fuss,
      abgleich,
      gewartet_s: da.gewartet_s,
    } };
  },

  // ------------------------------------------------------------
  //  S184 · Diagnose › DATENSICHERUNG › Backup herunterladen.
  //
  //  Fiche : bouton « ⬇ Backup herunterladen », libelle qui passe a
  //  « ⏳ Backup wird erstellt … » pendant la collecte (S100) ;
  //  backupHerunterladen({wer:adminName()}) rassemble TOUT le KV et produit un
  //  JSON telechargeable ; trace `backupSpur` NOMMANT L HUMAIN, au Verlauf ET
  //  relisible directement sur la carte (« Letztes Vollbackup heruntergeladen:
  //  date · qui · N entrees · N semaines ») ; personne d autre ne voit rien,
  //  le fichier ne quitte que le poste du master.
  //
  //  C EST LA SEULE DES SEPT PORTES LOURDES DE CE LOT QUI S EXECUTE, et la
  //  raison est simple : elle ne fait que LIRE le KV pour en sortir une copie.
  //  Elle n efface rien, n ecrase rien, ne rouvre rien. La seule chose qu elle
  //  ECRIT est sa propre trace — une ligne de Verlauf et une cloche a la
  //  chefin —, c est-a-dire le recit de son propre geste. Le monde des
  //  quatorze jours en sort intact.
  //
  //  CE QU ON MESURE, ET POURQUOI PAS LE TOAST. Le toast (« ✓ Backup erstellt
  //  (N Einträge) ») s eteint : mesure faite le 05.09, relu VIDE 1,8 s apres
  //  le clic, verdict « inconcluant ». C est exactement ce que la carte S100
  //  est venue reparer. On mesure donc TROIS faits, dans cet ordre :
  //   ① la carte `[data-testid=dg-sicherung]` PORTE une photo : sa ligne 💾 ne
  //      dit plus « Noch keines … » mais la forme remplie — une date, un
  //      nombre d entrees et un nombre de semaines, separes par « · ». Ce
  //      n est PAS un verdict sur le CHANGEMENT de la chaine : le texte est
  //      `date · qui · N Einträge · M Wochen`, et une ancre rejouee dans la
  //      meme minute, par le meme humain, avec le meme nombre d entrees et de
  //      semaines — le cas exact d un rejeu apres correctif — rend la MEME
  //      chaine pour une photo qui a parfaitement abouti. Un texte inchange
  //      est donc rapporte, jamais rougi ; la preuve du geste est ③ ;
  //   ② apres RECHARGEMENT, la carte porte toujours cette photo. Elle nait de
  //      `letzteBackupSpur()`, donc du journal du SERVEUR : un survivant du
  //      rechargement prouve l ecriture, pas un etat React (9e faux vert) ;
  //   ③ LE CRITERE PRINCIPAL : le Verlauf porte UNE LIGNE DE PLUS pour le code
  //      `backup_erstellt`. Le compte est releve AVANT le geste et compare
  //      APRES : `tsLabel` n ecrit aucune date quand elle est celle du jour
  //      (elle ne rend que l heure), et deux photos prises dans la meme minute
  //      auraient la meme etiquette — une comparaison de texte seule ne
  //      trancherait pas. Et quand ce releve d avant n a PAS pu etre pris,
  //      l ancre rend BLOCKED en le nommant : une preuve qui saute en silence
  //      laisserait un PASS paye sur les seules etapes ① et ②.
  //
  //  Le libelle « ⏳ … wird erstellt … » est ramasse au vol et rapporte, parce
  //  que la fiche le nomme dans ses Bords ; il n est JAMAIS le verdict : une
  //  collecte rapide le rendrait invisible, et un vert ne se paie pas sur un
  //  affichage qu on peut manquer.
  // ------------------------------------------------------------
  "master-backup-herunterladen": async (page, o) => {
    const start = await aufDiagnose(page, o);
    if (!start.ok) return { statut: "BLOCKED", lu: start, grund: start.grund };

    const werkzeuge = await werkzeugeLesen(page, SEK.sicherung);
    if (!werkzeuge) return { statut: "BLOCKED", lu: null, grund: "aucune section « DATENSICHERUNG & WIEDERHERSTELLUNG » (💾) sur l ecran Diagnose" };
    const knopf = werkzeuge.find((w) => w.tag === "BUTTON" && w.text.indexOf("⬇") === 0);
    if (!knopf) {
      return { statut: "BLOCKED", lu: { werkzeuge },
        grund: "la barre d outils de la carte 💾 ne porte aucun bouton « ⬇ » (Backup herunterladen) : la porte n est pas offerte a ce compte" };
    }

    const karteVorher = await sicherungKarteLesen(page);
    if (!karteVorher) {
      return { statut: "FAIL", lu: { werkzeuge },
        grund: "la carte de la Datensicherung ([data-testid=dg-sicherung]) n est pas rendue : la preuve durable que la fiche annonce n a pas d endroit ou s ecrire" };
    }
    const abbruchVorher = await abbruchBandLesen(page);

    // ③ le releve d AVANT, sur l ecran Verlauf, puis retour a la Diagnose.
    //    C est la preuve durable de cette ancre : sans lui, le geste ne se
    //    juge plus que sur l affichage. On ne le laisse donc pas sauter en
    //    silence — on s arrete avant d avoir touche a quoi que ce soit.
    const zaehlerVorher = await verlaufZaehlen(page, o, CODE.erstellt);
    if (!zaehlerVorher.ok) {
      await zumSchirm(page, o, SCHIRM.diagnose).catch(() => null);
      return { statut: "BLOCKED", lu: { werkzeuge: werkzeuge.map((w) => w.text), karteVorher, zaehlerVorher },
        grund: `le compte des lignes « ${CODE.erstellt} » n a pas pu etre releve AVANT le geste : ${zaehlerVorher.grund}. C est la seule preuve durable de cette ancre (la carte, elle, peut rendre exactement le meme texte pour deux photos prises dans la meme minute) : la photo n a pas ete prise, et rien n a ete touche.` };
    }
    const zurueckVorher = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!zurueckVorher.ok) return { statut: "BLOCKED", lu: { zaehlerVorher }, grund: `apres le releve du Verlauf, ${zurueckVorher.grund}` };
    await toastsHolen(page).catch(() => []);

    // 23.09.2026 — LE FICHIER EST LE PRODUIT DE LA PORTE, ET LE FILET DE LA
    // SEQUENCE DE FIN. La fiche dit « produit un JSON telechargeable » ; sans
    // lui, aucune restauration ne repare ce que les destructeurs vont vider.
    // Le navigateur le depose dans un dossier connu (geste de la maison,
    // projektmanager-1 « pm-pdf-export » : Page.setDownloadBehavior), HORS du
    // depot et HORS du profil Chrome, et le fichier est ensuite relu hors
    // ligne. Un navigateur qui refuse le dossier n est pas une panne de
    // l application : c est un BLOCKED d instrument, dit comme tel.
    // 26.09.2026 — LA RECETTE REGARDE CE QUE CHROME FAIT DU TELECHARGEMENT, pas
    // seulement le dossier. Mesure (deux fenetres de suite, etape 1) : carte et
    // Verlauf annoncent la photo, page vivante, marge memoire presente, et aucun
    // fichier nulle part — ni dans le dossier, ni ailleurs, ni en .crdownload.
    // Entre la ligne de Verlauf et le fichier il n y a que JSON.stringify, un
    // Blob et le clic sur un lien `download` : si Chrome refuse le
    // telechargement (reglage « telechargements automatiques » memorise par le
    // profil apres un premier passage, ou activation utilisateur expiree), il
    // ne le dit a personne. Les evenements Browser.downloadWillBegin /
    // downloadProgress le disent : jamais commence, commence puis annule, ou
    // termine ailleurs. Le dossier reste pose au niveau du navigateur ; si ce
    // niveau est refuse, on retombe sur celui de la page, comme avant.
    let ablage = { ok: false, grund: "non tente" };
    const dlEreignisse = [];
    try {
      mkdirSync(SICHERUNG_ORDNER, { recursive: true });
      const cdp = typeof page.createCDPSession === "function"
        ? await page.createCDPSession() : await page.target().createCDPSession();
      cdp.on("Browser.downloadWillBegin", (e) => dlEreignisse.push({ was: "begonnen", zeit: new Date().toISOString(), guid: e.guid, datei: e.suggestedFilename, url: String(e.url || "").slice(0, 60) }));
      cdp.on("Browser.downloadProgress", (e) => { if (e.state !== "inProgress") dlEreignisse.push({ was: e.state, zeit: new Date().toISOString(), guid: e.guid, bytes: e.receivedBytes, gesamt: e.totalBytes }); });
      try {
        await cdp.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: SICHERUNG_ORDNER, eventsEnabled: true });
        ablage = { ok: true, wie: "Browser.setDownloadBehavior (+evenements)", ordner: SICHERUNG_ORDNER };
      } catch (e1) {
        await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: SICHERUNG_ORDNER });
        ablage = { ok: true, wie: "Page.setDownloadBehavior", ordner: SICHERUNG_ORDNER, ohne_ereignisse: String((e1 && e1.message) || e1).slice(0, 100) };
      }
    } catch (e) {
      ablage = { ok: false, ordner: SICHERUNG_ORDNER, grund: String((e && e.message) || e).slice(0, 140) };
    }
    const photoDateien = () => { try { return readdirSync(SICHERUNG_ORDNER).filter((d) => /^josan-backup_.*\.json$/i.test(d)); } catch { return []; } };
    const dateienVorher = photoDateien();

    // 26.09.2026 — LA RECETTE PREND LE FICHIER A LA SOURCE, PAS AU TELECHARGEUR.
    // MESURE, apres deux fenetres mortes a l etape 1 : le profil Chrome master
    // portait « automatic_downloads => 2 » (BLOQUE) pour le staging. Chrome
    // memorise ce refus apres un premier telechargement automatique ; les
    // suivants sont jetes sans un mot — pas d erreur JS, pas de toast, page
    // vivante, dossier accepte. La porte, elle, avait fait son travail : un Blob,
    // un lien `download`, un clic. On se met donc entre la porte et Chrome : on
    // retient le Blob que la porte fabrique (URL.createObjectURL) et le nom que
    // le lien porte (a.download), SANS empecher le clic — quand Chrome depose le
    // fichier, il est pris tel quel ; quand il ne depose rien, la recette ecrit
    // les memes octets au meme endroit. L empreinte est celle de la porte dans
    // les deux cas, et `photoPruefen` relit le fichier hors ligne comme avant.
    const haken = await page.evaluate(() => {
      try {
        if (window.__josanBackupHaken) return { ok: true, schon: true };
        const merk = { blob: null, name: null, zeit: null };
        const orig = URL.createObjectURL.bind(URL);
        URL.createObjectURL = (b) => { if (b instanceof Blob) merk.blob = b; return orig(b); };
        const klickOrig = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
          if (this.download && String(this.href || "").indexOf("blob:") === 0 && merk.blob) {
            window.__josanBackup = { name: String(this.download), blob: merk.blob, zeit: new Date().toISOString() };
          }
          return klickOrig.call(this);
        };
        window.__josanBackupHaken = true;
        return { ok: true };
      } catch (e) { return { ok: false, grund: String((e && e.message) || e).slice(0, 120) }; }
    }).catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 120) }));

    const klick = await werkzeugKlicken(page, SEK.sicherung, knopf.rang);
    if (!klick.ok) return { statut: "BLOCKED", lu: { werkzeuge, karteVorher, klick, haken }, grund: klick.grund };

    // Le premier bouton de la barre 💾 : c est celui du telechargement, et son
    // etat dit si la collecte travaille encore.
    const knopfLesen = () => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "💾");
      const b = s && s.querySelector(".dg-tools button");
      return b ? { text: nu(b.innerText), aus: !!b.disabled } : null;
    });

    // Le libelle de travail, ramasse au vol (Bords de la fiche, S100).
    const waehrend = await warteBis(knopfLesen,
      (x) => x && (x.aus || x.text.indexOf("⏳") === 0), { sekunden: 8, pas: 200 });

    // ① la carte porte-t-elle une photo, et la collecte est-elle finie ? La
    //    photo parcourt tout le KV de la campagne des quatorze jours : on
    //    laisse quatre minutes. On n exige PAS que la chaine ait change —
    //    rejouee dans la meme minute, avec le meme nombre d entrees et de
    //    semaines, elle rend exactement le meme texte pour une photo qui a
    //    parfaitement abouti. On exige la FORME remplie ; et quand le texte est
    //    le meme qu avant, on attend en plus que le bouton soit ressorti de
    //    son etat de travail, parce que c est la seule chose qui distingue
    //    « c est fini » de « ca n a pas encore commence ».
    const fertig = await warteBis(
      async () => ({ karte: await sicherungKarteLesen(page), knopf: await knopfLesen() }),
      (x) => {
        const z = x && x.karte && x.karte.vollbackup;
        if (!z || !vollbackupGefuellt(z)) return false;
        if (z !== karteVorher.vollbackup) return true;
        return !!(x.knopf && !x.knopf.aus && x.knopf.text.indexOf("⏳") !== 0);
      }, { sekunden: 240, pas: 1500 });
    const toasts = await toastsSammeln(page, { sekunden: 8 });
    const karteNachKlick = fertig.letzte ? fertig.letzte.karte : null;
    const karteText = karteNachKlick ? karteNachKlick.vollbackup : null;

    if (!fertig.ok) {
      return { statut: "FAIL", lu: { klick, karte_vorher: karteVorher, karte_nachher: karteNachKlick, toasts, waehrend: waehrend.letzte, gewartet_s: fertig.gewartet_s },
        grund: `240 s apres le clic, la ligne « 💾 Letztes Vollbackup heruntergeladen » de la carte ne porte toujours pas de photo lisible (« ${(karteText || karteVorher.vollbackup || "").slice(0, 160)} ») — ni date, ni nombre d entrees, ni nombre de semaines, ou le bouton n est jamais ressorti de son etat de travail : la porte backupHerunterladen n a pas abouti, ou sa trace n a pas ete ecrite` };
    }
    const karteUnveraendert = karteText === karteVorher.vollbackup;

    // Le fichier : il tombe apres la collecte (JSON.stringify puis un lien
    // `download`). On attend qu il soit la, sans « .crdownload » a cote, et
    // que sa taille ne bouge plus entre deux releves — AVANT le rechargement,
    // qui couperait un telechargement en cours.
    // 26.09.2026 — UNE PAGE MORTE PENDANT LA COLLECTE SE DIT, ELLE NE SE
    // DEVINE PAS. Mesure (sequence de fin, etape 1) : « la porte annonce la
    // photo (carte et Verlauf) mais aucun fichier … en 300 s ». La ligne de
    // Verlauf s ecrit AVANT le JSON.stringify de la maison entiere ; une page
    // que Chrome tue faute de memoire ENTRE les deux (neuf Chrome sur sept
    // gigaoctets) laisse exactement cette signature — et la recette attendait
    // ses cinq minutes devant une page qui n existait plus. On sonde la page a
    // chaque tour ; si elle ne repond plus, on s arrete et on le dit.
    let datei = null, groesse = -1, seiteTot = null, herkunft = null;
    const t0Warten = Date.now();
    const seiteLebt = async () => {
      if (page.isClosed && page.isClosed()) return "la page est fermee";
      try { await page.evaluate(() => 1); return null; }
      catch (e) { return `la page ne repond plus : ${String((e && e.message) || e).slice(0, 120)}`; }
    };
    if (ablage.ok) {
      const bis = Date.now() + 300000;
      while (Date.now() < bis) {
        seiteTot = await seiteLebt();
        if (seiteTot) break;
        const neu = photoDateien().filter((d) => !dateienVorher.includes(d));
        const enCours = (() => { try { return readdirSync(SICHERUNG_ORDNER).some((d) => /\.crdownload$/i.test(d)); } catch { return false; } })();
        if (neu.length && !enCours) {
          const kandidat = join(SICHERUNG_ORDNER, neu.sort().slice(-1)[0]);
          const g1 = dateiGroesse(kandidat);
          await warten(1500);
          const g2 = dateiGroesse(kandidat);
          if (g1 > 0 && g1 === g2) { datei = kandidat; groesse = g2; herkunft = "telechargement Chrome"; break; }
        }
        // Chrome n a rien depose (encore) : la porte a-t-elle fabrique son Blob ?
        // On lui laisse d abord 20 s, le temps qu un telechargement normal tombe
        // — le fichier de Chrome reste prefere quand il vient.
        if (haken.ok && Date.now() - t0Warten > 20000) {
          const erfasst = await page.evaluate(async () => {
            const b = window.__josanBackup;
            if (!b || !b.blob) return null;
            return { name: b.name, zeit: b.zeit, text: await b.blob.text() };
          }).catch(() => null);
          if (erfasst && erfasst.text && /^josan-backup_.*\.json$/i.test(erfasst.name)) {
            const ziel = join(SICHERUNG_ORDNER, erfasst.name);
            writeFileSync(ziel, erfasst.text, "utf8");
            datei = ziel; groesse = Buffer.byteLength(erfasst.text, "utf8"); herkunft = `blob retenu par la recette (${erfasst.zeit})`;
            break;
          }
        }
        await warten(1500);
      }
    }

    // ② le rechargement : la carte nait du journal du SERVEUR.
    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { klick, karte_vorher: karteVorher, karte_nachher: karteNachKlick, toasts, schreibungen: zurueck.schreibungen }, grund: zurueck.grund };
    const karteNachLaden = await sicherungKarteLesen(page);
    if (!karteNachLaden || !vollbackupGefuellt(karteNachLaden.vollbackup)) {
      return { statut: "FAIL", lu: { karte_vorher: karteVorher, karte_nach_klick: karteNachKlick, karte_nach_neuladen: karteNachLaden, toasts },
        grund: `apres rechargement, la carte ne porte plus aucune photo (« ${((karteNachLaden && karteNachLaden.vollbackup) || "").slice(0, 160)} ») : la trace que backupHerunterladen doit laisser au journal du SERVEUR n a pas ete gardee, seul l etat React avait bouge` };
    }

    // ③ le Verlauf porte une ligne de plus.
    const spur = await verlaufSuchen(page, o, CODE.erstellt);
    const zurueckZuDiagnose = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!spur.ok) {
      return { statut: "FAIL", lu: { karte_vorher: karteVorher, karte_nach_neuladen: karteNachLaden, toasts, zaehler_vorher: zaehlerVorher },
        grund: `la photo est relue sur la carte mais le Verlauf ne porte aucune ligne « ${CODE.erstellt} » : ${spur.grund}` };
    }
    const vorher = zaehlerVorher.anzahl;   // non nul : le releve rate a deja rendu BLOCKED plus haut
    const nachher = spur.anzahl != null ? spur.anzahl : spur.gerendert;
    if (nachher == null) {
      return { statut: "BLOCKED", lu: { karte_vorher: karteVorher, karte_nach_neuladen: karteNachLaden, toasts, verlauf_vorher: vorher, verlauf_zahl: spur.zahl },
        grund: `le Verlauf rend des lignes « ${CODE.erstellt} » mais aucun compte lisible (« ${spur.zahl || ""} ») : le releve d apres ne peut pas etre compare a celui d avant (${vorher}), et c est la preuve principale de cette ancre` };
    }
    if (nachher <= vorher) {
      return { statut: "FAIL", lu: { karte_vorher: karteVorher, karte_nach_neuladen: karteNachLaden, toasts, verlauf_vorher: vorher, verlauf_nachher: nachher, verlauf_zeilen: spur.zeilen },
        grund: `le Verlauf portait ${vorher} ligne(s) « ${CODE.erstellt} » avant le geste et en porte ${nachher} apres : aucune trace nouvelle n a ete ecrite pour cette photo` };
    }

    // ④ LE FICHIER, RELU HORS LIGNE (23.09.2026). La carte et le Verlauf
    //    prouvent que la porte a photographie ; seul le fichier prouve que la
    //    photo EST la maison. Ce qui est controle : l enveloppe (app, typ,
    //    version 2, welt real), le poids hors journal, les cles et semaines
    //    annoncees, chaque `file:*` present dans l index et porteur de ses
    //    donnees. Ce qui est RELEVE pour les etapes suivantes : les semaines de
    //    LN et leurs binaires, septembre et sa photo de cloture, les comptes
    //    du Verlauf que chaque restauration devra rendre.
    if (!ablage.ok) {
      return { statut: "BLOCKED", lu: { ablage, karte_nach_neuladen: karteNachLaden.vollbackup, verlauf_vorher: vorher, verlauf_nachher: nachher },
        grund: `la photo est prise et tracee (carte relue apres rechargement, Verlauf ${vorher} → ${nachher}), mais le navigateur a refuse le dossier de depot « ${SICHERUNG_ORDNER} » (${ablage.grund}) : le fichier n a pas pu etre capture ni relu, et sans lui la sequence de fin n a pas de filet` };
    }
    if (!datei) {
      // Le fichier est-il tombe AILLEURS ? On regarde ou Chrome depose quand il
      // n ecoute pas le dossier demande : le dossier temporaire par defaut du
      // depot, et les Téléchargements du poste. Un fichier egare se NOMME ; on
      // ne le prend pas (ce n est pas le dossier de la sequence), on le montre.
      const ailleurs = [];
      for (const d of [join(tmpdir(), "josan-be-backup"), join(homedir(), "Downloads")]) {
        try {
          for (const f of readdirSync(d)) {
            if (!/^josan-backup_.*\.json(\.crdownload)?$/i.test(f)) continue;
            const p = join(d, f);
            if (Date.now() - statSync(p).mtimeMs < 20 * 60000) ailleurs.push(p);
          }
        } catch { /* dossier absent */ }
      }
      const enCours = (() => { try { return readdirSync(SICHERUNG_ORDNER).filter((d) => /\.crdownload$/i.test(d)); } catch { return []; } })();
      const begonnen = dlEreignisse.some((e) => e.was === "begonnen");
      const ende = dlEreignisse.filter((e) => e.was !== "begonnen").map((e) => e.was);
      const chrome = ablage.ohne_ereignisse
        ? "" // pas d evenements disponibles : rien a dire de plus
        : !begonnen
          ? " Chrome N A JAMAIS COMMENCE le telechargement (aucun Browser.downloadWillBegin) : il a ete refuse avant de naitre — reglage « telechargements automatiques » du profil (Preferences → automatic_downloads), ou lien jamais clique par la porte."
          : ` Chrome a commence le telechargement puis l a rendu « ${ende.join(", ") || "sans fin"} » : interrompu ou annule par le navigateur.`;
      const warum = seiteTot
        ? `${seiteTot} PENDANT la collecte : la ligne de Verlauf etait ecrite, le fichier jamais produit — Chrome a tres probablement tue la page faute de memoire (fermer les autres Chrome et les grosses applications, puis relancer ; rien n a ete touche)`
        : enCours.length
          ? `un telechargement est encore en cours (${enCours.join(", ")}) : Chrome n a pas fini d ecrire en 300 s — disque ou memoire`
          : ailleurs.length
            ? `le fichier est tombe AILLEURS : ${ailleurs.join(" ; ")} — le navigateur n a pas ecoute le dossier demande`
            : `la photo n est pas sortie de la maison, et aucun fichier n est tombe ailleurs non plus.${chrome} Si le lanceur et Chrome ne voient pas le meme %TEMP% (paquet MSIX), poser JOSAN_BE_BACKUP_ORDNER hors d AppData`;
      const blobGesehen = await page.evaluate(() => !!(window.__josanBackup && window.__josanBackup.blob)).catch(() => null);
      return { statut: "FAIL", lu: { ablage, haken, blob_gesehen: blobGesehen, download_ereignisse: dlEreignisse, toasts, dateien_vorher: dateienVorher, dateien_jetzt: photoDateien(), seite_tot: seiteTot, ailleurs, en_cours: enCours, karte_nach_neuladen: karteNachLaden.vollbackup },
        grund: `la porte annonce la photo (carte et Verlauf) mais aucun fichier josan-backup_*.json n est tombe dans « ${SICHERUNG_ORDNER} » en 300 s alors que le navigateur avait accepte ce dossier : ${warum}` };
    }
    const pruefung = photoPruefen(datei);
    if (ablage.ok) ablage = { ...ablage, herkunft, haken: haken.ok ? (haken.schon ? "deja poses" : "poses") : `refuses : ${haken.grund}` };
    // L empreinte RELUE : une seconde lecture du disque doit rendre la meme.
    let shaRelu = null;
    try { shaRelu = sha256Datei(datei); } catch { shaRelu = null; }
    if (!pruefung.ok) {
      return { statut: "FAIL", lu: { datei, groesse, pruefung },
        grund: `le fichier de la photo ne porte pas la maison : ${pruefung.fehler.join(" ; ")}` };
    }
    if (!shaRelu || shaRelu !== pruefung.sha) {
      return { statut: "BLOCKED", lu: { datei, sha_lecture1: pruefung.sha, sha_lecture2: shaRelu },
        grund: "l empreinte SHA-256 du fichier change entre deux lectures : il est encore ecrit ou modifie par un autre, il ne peut pas servir de photo A" };
    }
    const wache = stagingWache(page);
    const genommen = await seitenMinute(page).catch(() => null);
    const stand = {
      version: 1, host: wache.host, datei, sha256: pruefung.sha, groesse,
      genommen_am: new Date().toISOString(), seiten_uhr: genommen,
      erstelltAm: pruefung.erstelltAm, welt: pruefung.welt, schluessel: pruefung.schluessel, wochen: pruefung.wochen,
      gewicht: pruefung.gewicht, dateien: pruefung.dateien, lnWochen: pruefung.lnWochen, au: pruefung.au, lohn: pruefung.lohn,
      sept: pruefung.sept, zaehler: pruefung.zaehler, warnungen: pruefung.warnungen,
      // Une photo prise ailleurs que sur le staging ne devient JAMAIS le filet
      // d une destruction : la garde d hote vaut aussi pour le fichier d etat.
      bereit: pruefung.bereit && wache.ok,
      bereit_grund: !wache.ok ? wache.grund : pruefung.bereit_grund,
      letzte_wiederherstellung: null, monat_oeffnen: null, speicher: null, schritte: [],
    };
    let standGeschrieben = null;
    try { standGeschrieben = standSchreiben(stand); standSchritt({ anker: "master-backup-herunterladen", datei, sha256: pruefung.sha }); }
    catch (e) { standGeschrieben = { fehler: String((e && e.message) || e).slice(0, 140) }; }
    // L environnement de CE processus seulement : l etape suivante lit le
    // fichier d etat, pas cette variable.
    process.env.JOSAN_BE_BACKUP_DATEI = datei;

    return { statut: "PASS", lu: {
      demo: start.demo, vorgefundene_frage: start.vorgefundene_frage,
      photo_a: {
        datei, groesse, sha256: pruefung.sha, sha256_relu: shaRelu, stand_datei: STAND_DATEI,
        stand_geschrieben: !!(standGeschrieben && !standGeschrieben.fehler), stand_fehler: standGeschrieben && standGeschrieben.fehler || null,
        wie_weiter: `JOSAN_BE_BACKUP_DATEI=${datei} (ecrit aussi dans ${STAND_DATEI})`,
        erstelltAm: pruefung.erstelltAm, welt: pruefung.welt, schluessel: pruefung.schluessel, wochen: pruefung.wochen, gewicht: pruefung.gewicht,
        dateien: pruefung.dateien, ln_wochen: Object.keys(pruefung.lnWochen).length, au: pruefung.au, lohn: pruefung.lohn,
        september: pruefung.sept, verlauf_in_a: pruefung.zaehler,
        sequenz_bereit: stand.bereit, sequenz_bereit_grund: stand.bereit_grund, warnungen: pruefung.warnungen,
      },
      knopf: { text: knopf.text, klassen: knopf.klassen },
      waehrend_der_arbeit: waehrend.ok ? waehrend.letzte : { hinweis: "le libelle « ⏳ … wird erstellt … » n a pas ete surpris (collecte trop rapide) — mesure, pas verdict" },
      karte_vorher: karteVorher.vollbackup,
      karte_nach_klick: karteText,
      karte_nach_neuladen: karteNachLaden.vollbackup,
      karte_text_unveraendert: karteUnveraendert,
      karte_hinweis: karteUnveraendert
        ? "la ligne 💾 rend exactement le meme texte qu avant le geste : c est le cas normal d un rejeu dans la meme minute, avec le meme humain, le meme nombre d entrees et le meme nombre de semaines — ce n est PAS un defaut, et la preuve du geste est le compte du Verlauf ci-dessous"
        : null,
      rueckwege_auf_der_karte: karteNachLaden.anzahlRueckwege,
      toasts,
      verlauf_vorher: vorher, verlauf_nachher: nachher, verlauf_zahl: spur.zahl, verlauf_zeilen: spur.zeilen,
      abbruchband: abbruchVorher,
      wieder_auf_diagnose: zurueckZuDiagnose.ok,
      schreibungen: zurueck.schreibungen,
      // 23.09 : `geaendert` n existait pas (ReferenceError au moment meme ou le
      // geste reussissait, transforme en FAIL par be-montieren) ; l attente
      // s appelle `fertig`, plus haut.
      gewartet_s: fertig.gewartet_s,
    } };
  },

  // ------------------------------------------------------------
  //  S184 · Diagnose › DATENSICHERUNG › Aus Datei wiederherstellen.
  //
  //  CE GESTE NE PART PAS SANS ORDRE, ET CE N EST PAS UNE TIMIDITE.
  //
  //  Ce que la porte fait (lib/backup.js l.900-1031 et suivants) : elle rend
  //  l etat de la photo, « ce qui est ne apres PART », sur tous les ecrans et
  //  pour tout le monde, puis recharge l app. Sur ce staging, « ce qui est ne
  //  apres » serait tout ce que les quatorze autres profils du bloc BE
  //  ecrivent au meme moment, et tout ce que la campagne des quatorze jours a
  //  pose depuis la date de la photo : plan, Bestätigungen, Leistungsnachweise,
  //  Belege, Chats, decisions de paie, notes, et `state:monatsabschluss` avec
  //  eux. L ordre du 13.09 l interdit, et la simple idee de « restaurer une
  //  photo prise il y a trente secondes » ne sauve rien : entre la photo et la
  //  restauration, les autres lots ont ecrit, et ce sont EUX qui partiraient.
  //
  //  CE QUI EST JOUE MALGRE TOUT, ET QUI N EST PAS RIEN. La fiche decrit dans
  //  ses Etapes une branche qui n ecrase RIEN : « Si le JSON est invalide :
  //  backupAbgelehnt({grund:"Datei ist kein gültiges JSON.", datei, wer}) — la
  //  tentative laisse SA ligne au Verlauf, meme refusee (S93) ». On presente
  //  donc a la porte un fichier qui n appartient qu a cette recette
  //  (« BE-Lauf-master-2_kein-gueltiges-JSON.json ») et dont le contenu n est
  //  pas du JSON : `JSON.parse` jette AVANT la moindre ecriture de magasin,
  //  `backupPruefen` n est meme pas atteint, et la seule chose ecrite est la
  //  ligne du refus. On la relit au Verlauf, avec le compte d avant et le
  //  compte d apres.
  //
  //  LE FICHIER SE POSE PAR LE CHAMP DE L ECRAN, pas par un chemin du disque :
  //  `input.dg-datei-in` est `display:none` (styles.js l.5607) mais c est un
  //  vrai champ de fichier, et un `DataTransfer` construit dans la page lui
  //  donne son fichier exactement comme le ferait la fenetre du systeme. Rien
  //  n est ecrit sur le disque de la machine.
  //
  //  POUR LE JOUER POUR DE BON : `JOSAN_BE_BACKUP_WIEDERHERSTELLEN=1` ET
  //  `JOSAN_BE_BACKUP_DATEI=<chemin d une photo>` — le pupitre choisit la
  //  photo, parce que lui seul sait a quel soir il accepte de revenir. Le
  //  geste arme televerse ce fichier par le meme champ, confirme la boite (mot
  //  WIEDERHERSTELLEN), attend le rechargement automatique (1,2 s apres le
  //  toast), et relit : la ligne `backup_wiederhergestellt` au Verlauf, le
  //  bouton « ↩ Letzte Wiederherstellung rückgängig » APPARU sur la carte, et
  //  l absence du bandeau « Wiederherstellung abgebrochen ».
  // ------------------------------------------------------------
  "master-backup-restaurer": async (page, o) => {
    const start = await aufDiagnose(page, o);
    if (!start.ok) return { statut: "BLOCKED", lu: start, grund: start.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };

    const werkzeuge = await werkzeugeLesen(page, SEK.sicherung);
    if (!werkzeuge) return { statut: "BLOCKED", lu: null, grund: "aucune section « DATENSICHERUNG & WIEDERHERSTELLUNG » (💾) sur l ecran Diagnose" };
    const tor = werkzeuge.find((w) => w.hatDatei) || werkzeuge.find((w) => w.text.indexOf("♻") === 0);
    if (!tor) {
      return { statut: "BLOCKED", lu: { werkzeuge },
        grund: "la barre d outils de la carte 💾 ne porte aucun element « ♻ » portant un champ de fichier (input.dg-datei-in) : la porte « Aus Datei wiederherstellen » n est pas offerte" };
    }
    const karteVorher = await sicherungKarteLesen(page);
    const abbruchVorher = await abbruchBandLesen(page);

    // --- Le geste arme : la restauration pour de bon --------------------
    //
    //  23.09.2026 — LA PREUVE EST RENFORCEE, ET RIEN N EST RAMOLLI.
    //   · la photo est CELLE du fichier d etat de la sequence (la photo A),
    //     son empreinte SHA-256 est recalculee sur le disque avant de la
    //     presenter : un fichier change n entre pas ;
    //   · « le bouton ↩ est apparu » ne prouvait rien des la seconde
    //     restauration de la sequence (il etait deja la) : on exige que la
    //     ligne ↩ de la carte date d un instant qui n est PAS anterieur au clic ;
    //   · « une ligne backup_wiederhergestellt existe » ne prouvait rien non
    //     plus (la photo en porte peut-etre) : la restauration ecrit le journal
    //     de A PUIS sa propre ligne, donc le compte EXACT (archive depliee) doit
    //     valoir celui de A plus un, calcule hors ligne dans le fichier ;
    //   · on n attend plus 120 s + 150 s mais le FAIT : le libelle ♻ perd sa
    //     classe `disabled`, ou la page se recharge d elle-meme.
    //  Et une restauration ne se refuse JAMAIS pour l age de la photo ni pour
    //  l etat de septembre : c est la reparation de la sequence.
    if (SCHARF.wiederherstellen) {
      const wache = stagingWache(page);
      if (!wache.ok) return { statut: "BLOCKED", lu: { wache }, grund: wache.grund };
      const photo = photoAusStand();
      if (!photo.ok) {
        return { statut: "BLOCKED", lu: { photo, stand_datei: STAND_DATEI },
          grund: `la photo a presenter n est pas etablie : ${photo.grund}. La recette ne choisit pas elle-meme a quel soir la maison revient.` };
      }
      const erwartetWh = Number(photo.stand.zaehler && photo.stand.zaehler.backup_wiederhergestellt) + 1;
      // Ce que la maison porte AVANT : les comptes (pour le retour que ce geste
      // va rendre possible) et la ligne ↩ (pour la comparer apres).
      const vorZaehler = await sicherungsZaehler(page, o);
      const karteVorKlick = await sicherungKarteLesen(page);
      let feld = null;
      try { feld = await page.$("input.dg-datei-in"); } catch { feld = null; }
      if (!feld) {
        return { statut: "BLOCKED", lu: { werkzeuge },
          grund: "le champ de fichier « input.dg-datei-in » n a pas pu etre saisi par le lanceur : la photo ne peut pas etre presentee a la porte" };
      }
      try { await feld.uploadFile(photo.datei); }
      catch (e) {
        return { statut: "BLOCKED", lu: { datei: photo.datei },
          grund: `le fichier « ${photo.datei} » n a pas pu etre presente au champ : ${String((e && e.message) || e).slice(0, 140)}` };
      }
      const frage = await frageAbwarten(page, 60);
      if (!frage.ok) {
        const toasts = await toastsSammeln(page, { sekunden: 8 });
        return { statut: "FAIL", lu: { datei: photo.datei, toasts },
          grund: "aucune boite « Backup wiederherstellen? » ne s est ouverte 60 s apres la lecture du fichier : la porte l a refuse (backupPruefen) ou ne l a pas lu" };
      }
      const boite = frage.letzte;
      const klickUhr = await seitenMinute(page);
      // 01.10.2026 : l entree de la restauration PRECEDENTE, lue avant d etre
      // remplacee : `rueckwegFrisch` en tire le be-lauf qui a pose le ↩ d avant.
      const vorige = (standLesen() || {}).letzte_wiederherstellung || null;
      // Ce que le retour « ↩ » rendra : la maison d AVANT ce clic. On l ecrit
      // AVANT de confirmer, parce que la porte photographie des qu elle part.
      standSchreiben({ letzte_wiederherstellung: { anker: "master-backup-restaurer", phase: "vor_klick",
        wh_vor: vorZaehler.wh, rg_vor: vorZaehler.rg, exakt: vorZaehler.exakt, klick: klickUhr, datei: photo.datei,
        lauf: LAUF, wirklich_am: new Date().toISOString() } });
      await sicherungsMarkeSetzen(page);
      const ok = await frageBestaetigen(page, { grund: GRUND("Wiederherstellung aus Datei", "master-backup-restaurer") });
      if (!ok.ok) { await frageSchliessen(page); return { statut: "BLOCKED", lu: { frage: boite, ok }, grund: ok.grund }; }
      const arbeit = await sicherungsArbeitAbwarten(page, { sekunden: 3600 });
      const toasts = await toastsSammeln(page, { sekunden: 4 });
      if (!arbeit.ok) return { statut: "BLOCKED", lu: { frage: boite, arbeit, toasts }, grund: arbeit.grund };
      const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
      if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { frage: boite, arbeit, toasts, schreibungen: zurueck.schreibungen }, grund: zurueck.grund };
      const karteNachher = await sicherungKarteLesen(page);
      const abbruch = await abbruchBandLesen(page);
      const werkzeugeNachher = await werkzeugeLesen(page, SEK.sicherung);
      const nachZaehler = await sicherungsZaehler(page, o);
      const rueckweg = (werkzeugeNachher || []).find((w) => w.text.indexOf("↩") === 0) || null;
      const frisch = rueckwegFrisch(karteVorKlick && karteVorKlick.vorWiederherstellung, karteNachher && karteNachher.vorWiederherstellung, klickUhr, { vorige });
      const lu = {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage,
        photo: { datei: photo.datei, sha256: photo.sha, erstelltAm: photo.stand.erstelltAm },
        frage: { titel: boite.titel, text: boite.text, details: boite.details, wort: boite.wort },
        arbeit, toasts, karte_vorher: karteVorher, karte_nachher: karteNachher,
        rueckweg_knopf: rueckweg, rueckweg_frisch: frisch,
        verlauf: { erwartet_wh: erwartetWh, wh_in_a: erwartetWh - 1, vorher: vorZaehler, nachher: nachZaehler },
        schreibungen: zurueck.schreibungen,
      };
      if (abbruch) {
        return { statut: "FAIL", lu: { ...lu, abbruchband: abbruch },
          grund: `la restauration s est arretee en chemin : le bandeau persistant l annonce — « ${abbruch.slice(0, 200)} »` };
      }
      if (!rueckweg) return { statut: "FAIL", lu, grund: "la restauration est confirmee mais le bouton « ↩ Letzte Wiederherstellung rückgängig » n est pas sur la carte : le chemin de retour que la fiche promet n existe pas" };
      if (!frisch.frisch) return { statut: rueckwegStatut(frisch), lu, grund: `le point de retour n est pas celui de ce geste : ${frisch.grund}` };
      if (!nachZaehler.gelesen.wh.exakt) {
        return { statut: "BLOCKED", lu, grund: `le compte des lignes « ${CODE.wiederhergestellt} » n est pas un total apres le geste (${nachZaehler.gelesen.wh.grund || nachZaehler.gelesen.wh.roh}) : la preuve principale ne se lit pas` };
      }
      if (nachZaehler.wh !== erwartetWh) {
        return { statut: "FAIL", lu,
          grund: `le Verlauf porte ${nachZaehler.wh} ligne(s) « ${CODE.wiederhergestellt} » apres la restauration ; la photo A en porte ${erwartetWh - 1}, donc la maison rendue devait en porter ${erwartetWh} (le journal de A, puis la ligne de ce geste). Ce n est pas l etat de la photo` };
      }
      const alt = standLesen() || {};
      standSchreiben({ letzte_wiederherstellung: { ...(alt.letzte_wiederherstellung || {}), phase: "fertig", wh_nach: nachZaehler.wh, rg_nach: nachZaehler.rg } });
      standSchritt({ anker: "master-backup-restaurer", wh_nach: nachZaehler.wh, rueckweg: frisch.zeile_nachher });
      return { statut: "PASS", lu };
    }

    // --- La porte desarmee : sa branche de REFUS, qui n ecrase rien ------
    const zaehlerVorher = await verlaufZaehlen(page, o, CODE.abgelehnt);
    const zurueckVorher = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!zurueckVorher.ok) return { statut: "BLOCKED", lu: { zaehlerVorher }, grund: `apres le releve du Verlauf, ${zurueckVorher.grund}` };
    await toastsHolen(page).catch(() => []);

    const gelegt = await page.evaluate(({ name, inhalt }) => {
      const el = document.querySelector("input.dg-datei-in");
      if (!el) return { ok: false, grund: "le champ input.dg-datei-in est absent de la carte 💾" };
      try {
        const dt = new DataTransfer();
        dt.items.add(new File([inhalt], name, { type: "application/json" }));
        el.files = dt.files;
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, name, anzahl: el.files.length };
      } catch (e) {
        return { ok: false, grund: String((e && e.message) || e).slice(0, 160) };
      }
    }, { name: UNGUELTIG_DATEI, inhalt: UNGUELTIG_INHALT });

    let refus = null;
    if (gelegt.ok) {
      // On mesure l EFFET : un toast d erreur, PAS de boite de confirmation
      // (le JSON illisible n atteint jamais la question), et une ligne de plus
      // au Verlauf.
      const toasts = await toastsSammeln(page, { sekunden: 20, passt: (t) => (t.typ || "") === "err" });
      const boite = await frageLesen(page);
      if (boite) await frageSchliessen(page);
      const spur = await verlaufSuchen(page, o, CODE.abgelehnt);
      const wieder = await zumSchirm(page, o, SCHIRM.diagnose);
      const nachher = spur.ok ? (spur.anzahl != null ? spur.anzahl : spur.gerendert) : null;
      refus = {
        datei: UNGUELTIG_DATEI,
        toasts,
        keine_frage: !boite,
        frage_falls_geoeffnet: boite ? { titel: boite.titel, ganz: boite.ganz } : null,
        verlauf_vorher: zaehlerVorher.anzahl,
        verlauf_vorher_grund: zaehlerVorher.ok ? null : zaehlerVorher.grund,
        verlauf_nachher: nachher,
        verlauf_zeilen: spur.ok ? spur.zeilen : [],
        // `null` quand l un des deux releves manque : une absence de compte
        // n est pas un compte de zero, et ne se lit pas comme « aucune ligne
        // nouvelle ».
        neue_zeile: (zaehlerVorher.anzahl != null && nachher != null) ? nachher > zaehlerVorher.anzahl : null,
        wieder_auf_diagnose: wieder.ok,
      };
    } else {
      refus = { gelegt: false, grund: gelegt.grund };
    }

    const karteNachher = await sicherungKarteLesen(page);
    const nichtsBewegt = !!karteNachher && !!karteVorher && karteNachher.ganz === karteVorher.ganz;

    return { statut: "BLOCKED", lu: {
      demo: start.demo, vorgefundene_frage: start.vorgefundene_frage,
      tor: { text: tor.text, tag: tor.tag, klassen: tor.klassen, traegt_dateifeld: tor.hatDatei },
      werkzeuge: werkzeuge.map((w) => w.text),
      karte_vorher: karteVorher, karte_nachher: karteNachher, nichts_bewegt: nichtsBewegt,
      nichts_bewegt_wie_gemessen: NICHTS_BEWEGT_HINWEIS,
      abbruchband: abbruchVorher,
      ablehnungszweig: refus,
      wie_scharf_stellen: "JOSAN_BE_BACKUP_WIEDERHERSTELLEN=1 et JOSAN_BE_BACKUP_DATEI=<chemin de la photo>",
    }, grund: "la porte est atteinte et sa BRANCHE DE REFUS est jouee (un fichier qui n appartient qu a cette recette, qui n est pas du JSON : backupAbgelehnt laisse sa ligne au Verlauf sans ecrire un seul magasin, S93), mais la RESTAURATION elle-meme n est pas executee : elle rend l etat de la photo et « ce qui est ne apres part », c est-a-dire, sur ce staging, la campagne VT2609 des quatorze jours et tout ce que les quatorze autres profils du bloc BE ecrivent pendant ce lauf — l ordre du 13.09 (« ne pas effacer les donnees de test ») l interdit. Le geste complet est ecrit et s arme par JOSAN_BE_BACKUP_WIEDERHERSTELLEN=1 avec JOSAN_BE_BACKUP_DATEI : le pupitre choisit la photo et le creneau." };
  },

  // ------------------------------------------------------------
  //  S184 · Diagnose › DATENSICHERUNG › Letzte Wiederherstellung rückgängig.
  //
  //  Fiche : « Avant — n apparait que si un point de restauration "avant la
  //  derniere restauration" existe (vorWiederherstellungBackup()). Etapes —
  //  bouton « ↩ », question, motif OBLIGATOIRE (« Grund (Pflicht) »), mot
  //  ZURÜCK, porte letzteWiederherstellungRueckgaengig({wer, grund}) qui remet
  //  l etat d avant en le photographiant lui aussi d abord. Ce que voit l autre
  //  cote — rechargement de l app pour tous. »
  //
  //  DEUX MURS, ET AUCUN DES DEUX NE SE FRANCHIT SANS TOUCHER AU MONDE.
  //
  //   ① LA PRECONDITION. Le bouton n existe que si une restauration a EU LIEU.
  //      La seule facon de la fabriquer serait d en faire une — c est-a-dire
  //      exactement ce que l ancre precedente refuse, pour la meme raison.
  //      « Quand la precondition n existe pas et qu on ne peut pas la fabriquer
  //      sans toucher au monde, on rend BLOCKED en la nommant. »
  //   ② LE GESTE LUI-MEME. Meme si le bouton etait la — parce qu une
  //      restauration aurait ete faite avant ce lauf —, l executer REECRIRAIT
  //      toute l application une seconde fois et rechargerait l app de tout le
  //      monde au milieu du bloc BE.
  //
  //  CE QUI EST JOUE MALGRE TOUT : on atteint la carte, on LIT si le chemin de
  //  retour existe (le bouton « ↩ » dans la barre d outils, et sa ligne « ↩
  //  Stand vor letzter Wiederherstellung: <date> » sur la carte — deux
  //  elements qui doivent s accorder, et ne pas s accorder serait un FAIL), et
  //  quand il existe on ouvre la boite, on relit tout ce qu elle exige (le
  //  motif obligatoire, le mot, la date de la photo qu on remettrait), on
  //  ANNULE, et on verifie que rien n a bouge.
  // ------------------------------------------------------------
  "master-backup-rueckgaengig": async (page, o) => {
    const start = await aufDiagnose(page, o);
    if (!start.ok) return { statut: "BLOCKED", lu: start, grund: start.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };

    // 01.10.2026 (clause 310, PLAN-42 fiche 27) — LA CARTE D ABORD, LA BARRE
    // ENSUITE, ET LA BARRE ATTENDUE. Le bouton ↩ et la ligne ↩ naissent du
    // meme `vorWh`, charge par un effet ASYNCHRONE de DiagnoseView. La barre
    // etait lue une fois, AVANT que `sicherungKarteLesen` (1,5 s au moins)
    // n ait laisse l effet se poser : le 26.09 la barre ne portait que deux
    // outils, la carte relue ensuite la ligne ↩, et la recette a conclu a une
    // contradiction de l ecran. On lit la carte, puis on attend (20 s au plus)
    // que la barre DISE la meme chose qu elle ; la contradiction n est jugee
    // que si elle persiste.
    // 01.10.2026 (suite) : arme, quand le fichier d etat dit une restauration
    // achevee dans la sequence, la ligne ↩ DOIT venir sur la carte : elle est
    // attendue comme un fait (`sicherungKarteMitFakt`, 90 s au plus).
    const lwStand = (standLesen() || {}).letzte_wiederherstellung || null;
    const rueckErwartet = !!(SCHARF.rueckgaengig && lwStand && lwStand.phase === "fertig");
    const karteMitFakt = await sicherungKarteMitFakt(page, rueckErwartet ? (k) => !!k.vorWiederherstellung : null);
    const karteVorher = karteMitFakt.karte;
    const zeile = karteVorher ? karteVorher.vorWiederherstellung : null;
    let werkzeuge = await werkzeugeLesen(page, SEK.sicherung);
    for (let i = 0; i < 40 && werkzeuge && !!werkzeuge.find((w) => w.text.indexOf("↩") === 0) !== !!zeile; i++) {
      await warten(500);
      werkzeuge = await werkzeugeLesen(page, SEK.sicherung);
    }
    if (!werkzeuge) return { statut: "BLOCKED", lu: null, grund: "aucune section « DATENSICHERUNG & WIEDERHERSTELLUNG » (💾) sur l ecran Diagnose" };
    const knopf = werkzeuge.find((w) => w.text.indexOf("↩") === 0) || null;

    // Le bouton et la ligne de la carte naissent du MEME `vorWh`
    // (DiagnoseView.jsx l.1073-1074 et l.1104) : l un sans l autre serait une
    // contradiction de l ecran, pas un manque du monde.
    if (!!knopf !== !!zeile) {
      return { statut: "FAIL", lu: { werkzeuge: werkzeuge.map((w) => w.text), karte: karteVorher },
        grund: knopf
          ? "la carte 💾 offre le bouton « ↩ Letzte Wiederherstellung rückgängig » mais n affiche aucune ligne « ↩ Stand vor letzter Wiederherstellung » : on propose un retour sans dire a quel instant il ramene"
          : "la carte 💾 affiche une ligne « ↩ Stand vor letzter Wiederherstellung » mais n offre aucun bouton pour y revenir : le chemin de retour est annonce et ferme" };
    }

    if (!knopf) {
      return { statut: "BLOCKED", lu: {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage,
        werkzeuge: werkzeuge.map((w) => w.text),
        karte: karteVorher,
        karte_erwartung: karteMitFakt.erwartung,
        rueckwege_auf_der_karte: karteVorher ? karteVorher.anzahlRueckwege : null,
        wie_scharf_stellen: "JOSAN_BE_WIEDERHERSTELLUNG_RUECKGAENGIG=1, apres une restauration decidee par le pupitre",
      }, grund: "le bouton « ↩ Letzte Wiederherstellung rückgängig » n est pas sur la carte 💾 : la fiche le dit, il n apparait que si vorWiederherstellungBackup() trouve une photo, c est-a-dire seulement APRES une restauration. Cette precondition ne se fabrique qu en RESTAURANT, ce qui effacerait la campagne VT2609 du staging (tout ce qui est ne apres la photo part) — l ordre du 13.09 l interdit. Le geste complet est ecrit et s arme par JOSAN_BE_WIEDERHERSTELLUNG_RUECKGAENGIG=1." };
    }

    // Le bouton existe : une restauration a eu lieu avant ce lauf.
    //
    // 23.09.2026 — ARME, LE GESTE SE PREPARE AVANT D OUVRIR LA BOITE. Il
    // reecrit toute la maison : on ne le lance pas sans (1) la garde d hote,
    // (2) le fichier de retour de la sequence intact (la photo A, empreinte
    // recalculee : si le retour ramene un mauvais soir, c est elle qui
    // repare), (3) ce que le ↩ ramene, mesure au moment ou la derniere
    // restauration l a photographie (le fichier d etat) : sans ces comptes-la,
    // on ne saurait pas dire apres coup si la maison rendue est la bonne.
    let vorbereitung = null;
    if (SCHARF.rueckgaengig) {
      const wache = stagingWache(page);
      if (!wache.ok) return { statut: "BLOCKED", lu: { wache }, grund: wache.grund };
      const photo = photoAusStand();
      if (!photo.ok) {
        return { statut: "BLOCKED", lu: { photo, stand_datei: STAND_DATEI },
          grund: `le retour reecrit toute la maison et le fichier qui la reparerait n est pas etabli : ${photo.grund}` };
      }
      const lw = photo.stand.letzte_wiederherstellung;
      if (!lw || !lw.exakt || lw.wh_vor == null || lw.rg_vor == null) {
        return { statut: "BLOCKED", lu: { letzte_wiederherstellung: lw || null },
          grund: "ce que le bouton ↩ ramene n est pas connu : la derniere restauration de la sequence n a pas laisse ses comptes EXACTS du Verlauf dans le fichier d etat (restauration jouee hors de ces lots, ou compte non mesurable). Sans eux, la maison rendue ne peut pas etre jugee" };
      }
      const vorZaehler = await sicherungsZaehler(page, o);
      const karteVorKlick = await sicherungKarteLesen(page);
      vorbereitung = { photo, lw, vorZaehler, karteVorKlick,
        // Le retour rend la photo prise au clic de la derniere restauration
        // (comptes lw.*_vor), puis la porte interne ecrit
        // `backup_wiederhergestellt`, puis le retour ecrit sa propre ligne.
        erwartet: { wh: lw.wh_vor + 1, rg: lw.rg_vor + 1 } };
    }
    const journalVorher = await journalKpiLesen(page);
    const klick = await werkzeugKlicken(page, SEK.sicherung, knopf.rang);
    if (!klick.ok) return { statut: "BLOCKED", lu: { werkzeuge: werkzeuge.map((w) => w.text), karte: karteVorher, klick }, grund: klick.grund };
    const frage = await frageAbwarten(page, 12);
    if (!frage.ok) {
      return { statut: "FAIL", lu: { klick, karte: karteVorher },
        grund: "aucune boite « Letzte Wiederherstellung rückgängig machen? » ne s est ouverte 12 s apres le clic : la fiche exige une question, un motif obligatoire et un mot" };
    }
    const boite = frage.letzte;
    const gelesen = {
      titel: boite.titel, text: boite.text, details: boite.details,
      verlangt_grund: boite.hatEingabe, grund_label: boite.eingabeAria || boite.eingabeLabel, grund_feld: boite.eingabeTag, grund_pflichtzeichen: boite.eingabePflicht,
      verlangt_wort: boite.wort, knoepfe: boite.knoepfe.map((k) => ({ text: k.text, klassen: k.klassen, aus: k.aus })),
      ganz: boite.ganz,
    };

    if (!SCHARF.rueckgaengig) {
      const zu = await frageSchliessen(page);
      const karteNachher = await sicherungKarteLesen(page);
      const journalNachher = await journalKpiLesen(page);
      return { statut: "BLOCKED", lu: {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor: gelesen, abgebrochen: zu.zu,
        karte_vorher: karteVorher, karte_nachher: karteNachher,
        nichts_bewegt: !!karteNachher && !!karteVorher && karteNachher.ganz === karteVorher.ganz
          && JSON.stringify(journalVorher) === JSON.stringify(journalNachher),
        nichts_bewegt_wie_gemessen: NICHTS_BEWEGT_HINWEIS,
        journal_vorher: journalVorher, journal_nachher: journalNachher,
        wie_scharf_stellen: "JOSAN_BE_WIEDERHERSTELLUNG_RUECKGAENGIG=1",
      }, grund: `la porte est ouverte et lue (motif ${boite.hatEingabe ? "obligatoire" : "NON demande"}, mot « ${boite.wort || "aucun"} », l instant que le retour ramenerait) puis ANNULEE : l executer reecrirait TOUTE l application une seconde fois et rechargerait l app de tous les comptes au milieu du bloc BE. Sur ce staging, ce que la photo ne contient pas — tout ce que la campagne VT2609 et les quatorze autres profils ont ecrit depuis — serait perdu ; l ordre du 13.09 (« ne pas effacer les donnees de test ») l interdit. Le geste complet est ecrit et s arme par JOSAN_BE_WIEDERHERSTELLUNG_RUECKGAENGIG=1.` };
    }

    // --- Le geste arme -------------------------------------------------
    const klickUhr = await seitenMinute(page);
    const vorige = (standLesen() || {}).letzte_wiederherstellung || null;
    // Ce que CE retour laissera derriere lui au ↩ : la maison d avant ce clic.
    standSchreiben({ letzte_wiederherstellung: { anker: "master-backup-rueckgaengig", phase: "vor_klick",
      wh_vor: vorbereitung.vorZaehler.wh, rg_vor: vorbereitung.vorZaehler.rg, exakt: vorbereitung.vorZaehler.exakt, klick: klickUhr,
      lauf: LAUF, wirklich_am: new Date().toISOString() } });
    await sicherungsMarkeSetzen(page);
    const ok = await frageBestaetigen(page, { grund: GRUND("Wiederherstellung rückgängig", "master-backup-rueckgaengig") });
    if (!ok.ok) { await frageSchliessen(page); return { statut: "BLOCKED", lu: { tor: gelesen, ok }, grund: ok.grund }; }
    const arbeit = await sicherungsArbeitAbwarten(page, { sekunden: 3600 });
    const toasts = await toastsSammeln(page, { sekunden: 4 });
    if (!arbeit.ok) return { statut: "BLOCKED", lu: { tor: gelesen, arbeit, toasts }, grund: arbeit.grund };
    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { tor: gelesen, arbeit, toasts, schreibungen: zurueck.schreibungen }, grund: zurueck.grund };
    const karteNachher = await sicherungKarteLesen(page);
    const abbruch = await abbruchBandLesen(page);
    const nachZaehler = await sicherungsZaehler(page, o);
    const frisch = rueckwegFrisch(vorbereitung.karteVorKlick && vorbereitung.karteVorKlick.vorWiederherstellung,
      karteNachher && karteNachher.vorWiederherstellung, klickUhr, { vorige });
    const lu = {
      demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor: gelesen, arbeit, toasts,
      karte_vorher: karteVorher, karte_nachher: karteNachher, rueckweg_frisch: frisch,
      verlauf: { erwartet: vorbereitung.erwartet, ramene: vorbereitung.lw, vorher: vorbereitung.vorZaehler, nachher: nachZaehler },
      photo_a_intakt: { datei: vorbereitung.photo.datei, sha256: vorbereitung.photo.sha },
      schreibungen: zurueck.schreibungen,
    };
    if (abbruch) return { statut: "FAIL", lu: { ...lu, abbruchband: abbruch }, grund: `le retour s est arrete en chemin : « ${abbruch.slice(0, 200)} »` };
    if (!frisch.frisch) return { statut: rueckwegStatut(frisch), lu, grund: `le retour ne s est pas photographie avant d ecrire (le chemin inverse doit rester ouvert, fiche) : ${frisch.grund}` };
    if (!nachZaehler.exakt) {
      return { statut: "BLOCKED", lu, grund: "les comptes du Verlauf ne sont pas des totaux apres le retour : la maison rendue ne peut pas etre jugee" };
    }
    if (nachZaehler.wh !== vorbereitung.erwartet.wh || nachZaehler.rg !== vorbereitung.erwartet.rg) {
      return { statut: "FAIL", lu,
        grund: `apres le retour, le Verlauf porte ${nachZaehler.wh} « ${CODE.wiederhergestellt} » et ${nachZaehler.rg} « ${CODE.rueckgaengig} » ; la maison que le ↩ devait rendre en portait ${vorbereitung.lw.wh_vor} et ${vorbereitung.lw.rg_vor}, donc ${vorbereitung.erwartet.wh} et ${vorbereitung.erwartet.rg} apres les deux lignes de ce geste. Ce n est pas l etat d avant la derniere restauration` };
    }
    const alt = standLesen() || {};
    standSchreiben({ letzte_wiederherstellung: { ...(alt.letzte_wiederherstellung || {}), phase: "fertig", wh_nach: nachZaehler.wh, rg_nach: nachZaehler.rg } });
    standSchritt({ anker: "master-backup-rueckgaengig", wh_nach: nachZaehler.wh, rg_nach: nachZaehler.rg });
    return { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S185 · Diagnose › DATENSICHERUNG › Stand vor Monats-Wiedereröffnung
  //  wiederherstellen.
  //
  //  Fiche : « Avant — n apparait que si vorMonatOeffnenBackup() trouve une
  //  photo, posee AUTOMATIQUEMENT par abschlussRepository.oeffnen avant chaque
  //  reouverture d un mois clos. Etapes — question, date + mois + motif
  //  affiches, mot WIEDERHERSTELLEN, porte backupWiederherstellen(vorMonat).
  //  Ce que voit l autre cote — le mois redevient "geschlossen" comme avant la
  //  reouverture, pour toute la paie. »
  //
  //  LA PRECONDITION EST UN ACTE SUR LE MONDE, ET C EST TOUT LE PROBLEME.
  //  Pour que ce bouton existe, il faut qu un mois de paie CLOS ait ete
  //  ROUVERT. Le staging en porte un : septembre, ferme par le geste du 04.10
  //  du Drehbuch (REZEPTE §7.23). Le rouvrir pour fabriquer la precondition
  //  serait defaire un objet TROUVE dans le monde — precisement ce que la
  //  revue adverse a deja releve onze fois sur les premiers lots. Et le geste
  //  lui-meme, une fois joue, ne se contente pas de refermer le mois : c est
  //  un `backupWiederherstellen` COMPLET, qui remet TOUT l etat de
  //  l application a l instant d avant la reouverture.
  //
  //  CE QUI EST JOUE : on atteint la carte, on lit si le point de retour du
  //  MOIS existe, et on le distingue de son voisin. Les deux points de retour
  //  automatiques portent le MEME pictogramme « ↶ », et la premiere version de
  //  cette recette prenait « le second ↶ » : elle supposait donc que celui du
  //  Werksreset existe toujours. Il n existe que si un Werksreset a laisse sa
  //  photo ; sans lui, le point de retour du mois etait seul — bouton a
  //  l ecran, ligne sur la carte — et la recette le declarait ABSENT, en
  //  affirmant que la porte n etait pas offerte alors qu elle l etait.
  //
  //  On juge maintenant sur la SUITE des chemins de retour, qui est un fait du
  //  DOM : reset « ↶ », restauration « ↩ », mois « ↶ »
  //  (DiagnoseView.jsx l.1067-1075 pour les boutons, l.1103-1110 pour les
  //  lignes de la carte). Un « ↶ » qui vient apres un « ↩ » est celui du mois ;
  //  a defaut, le second de deux « ↶ » ; et quand il n y en a qu un seul, sans
  //  « ↩ », on tranche par la LIGNE, qui pour le mois nomme en plus le mois
  //  protege, l humain et le motif — sinon la recette rend l ambiguite plutot
  //  que de cliquer au hasard (voir `monatRueckweg`). Barre d outils et carte
  //  doivent en outre porter la MEME suite : un ecart est une contradiction de
  //  l ecran, et un FAIL. Quand le bouton du mois existe, on ouvre la boite, on
  //  relit ce qu elle annonce, et on ANNULE.
  // ------------------------------------------------------------
  "master-backup-mois-reouvert": async (page, o) => {
    const start = await aufDiagnose(page, o);
    if (!start.ok) return { statut: "BLOCKED", lu: start, grund: start.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };

    // 01.10.2026 (clause 310, PLAN-42 fiche 27) : la carte D ABORD, puis la
    // barre ATTENDUE jusqu a ce qu elle dise la meme suite que la carte (20 s
    // au plus) ; les boutons naissent d effets asynchrones, une barre lue avant
    // eux rendait une fausse contradiction. Voir master-backup-rueckgaengig.
    // Arme, quand le fichier d etat dit septembre rouvert et relu par
    // master-mois-reouvrir, la ligne ↶ qui nomme le mois DOIT venir : attendue
    // comme un fait (`sicherungKarteMitFakt`, 90 s au plus).
    const moStand = (standLesen() || {}).monat_oeffnen || null;
    const monatErwartet = !!(SCHARF.monat && moStand && moStand.phase === "fertig" && moStand.monat === SEPT_MONAT);
    const karteMitFakt = await sicherungKarteMitFakt(page,
      monatErwartet ? (k) => (k.rueckzeilen || []).some((z) => z.indexOf("↶") === 0 && z.indexOf(SEPT_MONAT) >= 0) : null);
    const karteVorher = karteMitFakt.karte;
    // La suite des chemins de retour, des DEUX cotes : la barre d outils et la
    // carte. Les deux naissent des trois memes drapeaux dans le meme ordre
    // (DiagnoseView.jsx l.1067-1075 pour les boutons, l.1103-1110 pour les
    // lignes), donc elles doivent avoir la meme longueur et la meme suite de
    // pictogrammes. Si ce n est pas le cas, c est l ecran qui se contredit.
    const rueckZeilen = (karteVorher && karteVorher.rueckzeilen) || [];
    const sigelVon = (t) => String(t || "").slice(0, 2).trim().charAt(0);
    const folgeZeilen = rueckZeilen.map((z) => sigelVon(z)).join("");
    const rueckVon = (ws) => (ws || []).filter((w) => w.text.indexOf("↶") === 0 || w.text.indexOf("↩") === 0);
    let werkzeuge = await werkzeugeLesen(page, SEK.sicherung);
    for (let i = 0; i < 40 && werkzeuge && rueckVon(werkzeuge).map((w) => sigelVon(w.text)).join("") !== folgeZeilen; i++) {
      await warten(500);
      werkzeuge = await werkzeugeLesen(page, SEK.sicherung);
    }
    if (!werkzeuge) return { statut: "BLOCKED", lu: null, grund: "aucune section « DATENSICHERUNG & WIEDERHERSTELLUNG » (💾) sur l ecran Diagnose" };
    const rueckKnoepfe = rueckVon(werkzeuge);
    const folgeKnoepfe = rueckKnoepfe.map((w) => sigelVon(w.text)).join("");
    if (folgeKnoepfe !== folgeZeilen) {
      return { statut: "FAIL", lu: { werkzeuge: werkzeuge.map((w) => w.text), karte: karteVorher, folge_knoepfe: folgeKnoepfe, folge_zeilen: folgeZeilen },
        grund: `la carte 💾 offre les chemins de retour « ${folgeKnoepfe || "aucun"} » dans sa barre d outils et en annonce « ${folgeZeilen || "aucun"} » dans son tableau : les boutons et les lignes naissent des trois memes points de restauration, un ecart entre eux veut dire qu on propose un retour sans dire ou il ramene, ou l inverse` };
    }
    const wahl = monatRueckweg(rueckZeilen);
    if (!wahl.sicher) {
      return { statut: "BLOCKED", lu: {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage,
        werkzeuge: werkzeuge.map((w) => w.text),
        karte: karteVorher,
        rueckwege: rueckZeilen,
        wie_scharf_stellen: "JOSAN_BE_MONAT_RUECKGAENGIG=1, apres une reouverture de mois decidee par le pupitre",
      }, grund: wahl.grund };
    }
    const knopf = wahl.index >= 0 ? rueckKnoepfe[wahl.index] : null;
    const zeile = wahl.index >= 0 ? rueckZeilen[wahl.index] : null;

    if (!knopf && !zeile) {
      return { statut: "BLOCKED", lu: {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage,
        werkzeuge: werkzeuge.map((w) => w.text),
        karte: karteVorher,
        rueckwege_gezaehlt: rueckKnoepfe.length,
        rueckwege: rueckZeilen,
        wie_scharf_stellen: "JOSAN_BE_MONAT_RUECKGAENGIG=1, apres une reouverture de mois decidee par le pupitre",
      }, grund: "le bouton « ↶ Stand vor Monats-Wiedereröffnung wiederherstellen » n est pas sur la carte 💾, et la carte ne porte aucune ligne de point de retour de mois : la fiche le dit, il n apparait que si vorMonatOeffnenBackup() trouve une photo, posee automatiquement par abschlussRepository.oeffnen AVANT chaque reouverture d un mois clos. Fabriquer cette precondition voudrait dire ROUVRIR un mois de paie du staging (septembre, ferme par le geste du 04.10 de la campagne) : c est defaire un objet trouve dans le monde, ce que l ordre du 13.09 interdit, et la reouverture elle-meme changerait ce que les lots Lohn du bloc BE relisent. Le geste complet est ecrit et s arme par JOSAN_BE_MONAT_RUECKGAENGIG=1." };
    }
    if (!knopf || !zeile) {
      return { statut: "FAIL", lu: { werkzeuge: werkzeuge.map((w) => w.text), karte: karteVorher, rueckwege_gezaehlt: rueckKnoepfe.length },
        grund: knopf
          ? "la carte 💾 offre un bouton « ↶ » pour le point de retour du mois mais n affiche aucune ligne qui dise quel mois il protege ni a quel instant il ramene"
          : "la carte 💾 affiche une ligne « ↶ Stand vor Monats-Wiedereröffnung » mais n offre aucun bouton pour y revenir : le chemin de retour est annonce et ferme" };
    }

    // 23.09.2026 — ARME, LE POINT DE RETOUR DU MOIS DOIT ETRE LE NOTRE, ET ON
    // LE PROUVE AVANT DE CLIQUER. `monatOeffnenSicherung` garde la photo la
    // plus LOURDE (`sicherungAblegen`, lib/backup.js) : une vieille photo plus
    // pleine peut rester en place, et restaurer ELLE ramenerait la maison a un
    // soir qu aucune etape de la sequence n a choisi. La ligne ↶ du mois doit
    // donc nommer 2026-09, porter le motif ecrit par master-mois-reouvrir, et
    // dater d un instant qui n est pas anterieur a son clic. Sinon rien n est
    // clique. Et cette restauration n est pas A : elle exige la photo A
    // intacte, recente et couvrant la sequence, qui reparera derriere elle.
    let vorbereitung = null;
    if (SCHARF.monat) {
      const wache = stagingWache(page);
      if (!wache.ok) return { statut: "BLOCKED", lu: { wache }, grund: wache.grund };
      const photo = photoAusStand({ fuerZerstoerung: true });
      if (!photo.ok) return { statut: "BLOCKED", lu: { photo, stand_datei: STAND_DATEI }, grund: `pas de filet pour une restauration complete : ${photo.grund}` };
      const mo = photo.stand.monat_oeffnen;
      if (!mo || mo.phase !== "fertig" || mo.monat !== SEPT_MONAT || !mo.exakt) {
        return { statut: "BLOCKED", lu: { monat_oeffnen: mo || null },
          grund: `la reouverture de ${SEPT_MONAT} n a pas ete jouee et relue par master-mois-reouvrir dans cette sequence (fichier d etat) : le point de retour du mois n a pas d origine connue, on ne le restaure pas` };
      }
      const monatZeile = String(zeile || "");
      const zeileMin = zeileMinute(monatZeile, mo.klick && mo.klick.tag);
      const passt = monatZeile.indexOf(SEPT_MONAT) >= 0 && monatZeile.indexOf(mo.grund) >= 0
        && zeileMin != null && !!mo.klick && zeileMin >= mo.klick.schluessel;
      if (!passt) {
        return { statut: "BLOCKED", lu: { zeile: monatZeile, erwartet: { monat: SEPT_MONAT, grund: mo.grund, nicht_vor: mo.klick }, minute_zeile: zeileMin },
          grund: `la ligne « ↶ Stand vor Monats-Wiedereröffnung » n est pas celle de la reouverture jouee par master-mois-reouvrir : elle doit nommer ${SEPT_MONAT}, porter le motif « ${mo.grund} » et ne pas dater d avant ${mo.klick ? mo.klick.tag + " " + mo.klick.hh + ":" + mo.klick.mm : "?"} ; elle dit « ${monatZeile.slice(0, 200)} ». Restaurer une autre photo ramenerait la maison a un soir que personne n a choisi : rien n a ete clique` };
      }
      const vorZaehler = await sicherungsZaehler(page, o);
      const karteVorKlick = await sicherungKarteLesen(page);
      vorbereitung = { photo, mo, vorZaehler, karteVorKlick, septErwartet: summenErwartet(photo.stand.sept),
        // La photo du mois est celle du clic de la reouverture : ses comptes
        // sont mo.*_vor, et la restauration ajoute sa propre ligne.
        erwartet: { wh: mo.wh_vor + 1, rg: mo.rg_vor } };
    }

    const journalVorher = await journalKpiLesen(page);
    const klick = await werkzeugKlicken(page, SEK.sicherung, knopf.rang);
    if (!klick.ok) return { statut: "BLOCKED", lu: { werkzeuge: werkzeuge.map((w) => w.text), karte: karteVorher, klick }, grund: klick.grund };
    const frage = await frageAbwarten(page, 12);
    if (!frage.ok) {
      return { statut: "FAIL", lu: { klick, karte: karteVorher },
        grund: "aucune boite « Stand vor der Wiedereröffnung des Monats wiederherstellen? » ne s est ouverte 12 s apres le clic" };
    }
    const boite = frage.letzte;
    const gelesen = {
      titel: boite.titel, text: boite.text, details: boite.details,
      verlangt_grund: boite.hatEingabe, grund_label: boite.eingabeAria || boite.eingabeLabel, grund_feld: boite.eingabeTag, verlangt_wort: boite.wort,
      nennt_monat: /\d{4}-\d{2}|\d{2}\.\d{4}/.test(boite.text || ""),
      knoepfe: boite.knoepfe.map((k) => ({ text: k.text, klassen: k.klassen, aus: k.aus })),
      ganz: boite.ganz,
    };

    if (!SCHARF.monat) {
      const zu = await frageSchliessen(page);
      const karteNachher = await sicherungKarteLesen(page);
      const journalNachher = await journalKpiLesen(page);
      return { statut: "BLOCKED", lu: {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor: gelesen, abgebrochen: zu.zu,
        karte_vorher: karteVorher, karte_nachher: karteNachher,
        nichts_bewegt: !!karteNachher && !!karteVorher && karteNachher.ganz === karteVorher.ganz
          && JSON.stringify(journalVorher) === JSON.stringify(journalNachher),
        nichts_bewegt_wie_gemessen: NICHTS_BEWEGT_HINWEIS,
        wie_scharf_stellen: "JOSAN_BE_MONAT_RUECKGAENGIG=1",
      }, grund: `la porte est ouverte et lue (le mois protege, la date de la photo, le motif de la reouverture, le mot « ${boite.wort || "aucun"} ») puis ANNULEE : la fiche le dit sans detour, cette porte est un backupWiederherstellen COMPLET — « le gesamte aktuelle Stand wird überschrieben ». Tout ce que la campagne VT2609 et les quatorze autres profils du bloc BE ont ecrit depuis la reouverture du mois partirait ; l ordre du 13.09 l interdit. Le geste complet est ecrit et s arme par JOSAN_BE_MONAT_RUECKGAENGIG=1.` };
    }

    // --- Le geste arme -------------------------------------------------
    const klickUhr = await seitenMinute(page);
    const vorige = (standLesen() || {}).letzte_wiederherstellung || null;
    standSchreiben({ letzte_wiederherstellung: { anker: "master-backup-mois-reouvert", phase: "vor_klick",
      wh_vor: vorbereitung.vorZaehler.wh, rg_vor: vorbereitung.vorZaehler.rg, exakt: vorbereitung.vorZaehler.exakt, klick: klickUhr,
      lauf: LAUF, wirklich_am: new Date().toISOString() } });
    await sicherungsMarkeSetzen(page);
    const ok = await frageBestaetigen(page, { grund: GRUND("Stand vor Monats-Wiedereröffnung", "master-backup-mois-reouvert") });
    if (!ok.ok) { await frageSchliessen(page); return { statut: "BLOCKED", lu: { tor: gelesen, ok }, grund: ok.grund }; }
    const arbeit = await sicherungsArbeitAbwarten(page, { sekunden: 3600 });
    const toasts = await toastsSammeln(page, { sekunden: 4 });
    if (!arbeit.ok) return { statut: "BLOCKED", lu: { tor: gelesen, arbeit, toasts }, grund: arbeit.grund };
    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { tor: gelesen, arbeit, toasts, schreibungen: zurueck.schreibungen }, grund: zurueck.grund };
    const karteNachher = await sicherungKarteLesen(page);
    const abbruch = await abbruchBandLesen(page);
    const nachZaehler = await sicherungsZaehler(page, o);
    const frisch = rueckwegFrisch(vorbereitung.karteVorKlick && vorbereitung.karteVorKlick.vorWiederherstellung,
      karteNachher && karteNachher.vorWiederherstellung, klickUhr, { vorige });
    // SEPTEMBRE, relu a l ecran : clos, et avec les chiffres de sa photo de
    // cloture telle que la photo A la porte. Pas « un » mois clos : CELUI-LA.
    const sept = await lohnMonatOeffnen(page, o, SEPT_MONAT);
    const septLage = sept.ok ? await abschlussLage(page) : null;
    const septSummen = sept.ok ? await abschlussSummen(page) : null;
    await zumSchirm(page, o, SCHIRM.diagnose).catch(() => null);
    const lu = {
      demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor: gelesen, arbeit, toasts,
      zeile_des_monats: zeile, karte_vorher: karteVorher, karte_nachher: karteNachher, rueckweg_frisch: frisch,
      verlauf: { erwartet: vorbereitung.erwartet, vorher: vorbereitung.vorZaehler, nachher: nachZaehler },
      september: { erreicht: sept.ok, grund: sept.ok ? null : sept.grund, zeichen: septLage && septLage.zeichen,
        geschlossen: !!(septLage && septLage.geschlossen), werte: septSummen && septSummen.werte,
        erwartet_aus_a: vorbereitung.septErwartet, panel_vor_der_wiedereroeffnung: vorbereitung.mo.panel_vorher },
      schreibungen: zurueck.schreibungen,
    };
    if (abbruch) return { statut: "FAIL", lu: { ...lu, abbruchband: abbruch }, grund: `la restauration du mois s est arretee en chemin : « ${abbruch.slice(0, 200)} »` };
    if (!frisch.frisch) return { statut: rueckwegStatut(frisch), lu, grund: `la restauration ne s est pas photographiee avant d ecrire : ${frisch.grund}` };
    if (!nachZaehler.exakt) return { statut: "BLOCKED", lu, grund: "les comptes du Verlauf ne sont pas des totaux apres la restauration : la maison rendue ne peut pas etre jugee" };
    if (nachZaehler.wh !== vorbereitung.erwartet.wh || nachZaehler.rg !== vorbereitung.erwartet.rg) {
      return { statut: "FAIL", lu,
        grund: `apres la restauration du mois, le Verlauf porte ${nachZaehler.wh} « ${CODE.wiederhergestellt} » et ${nachZaehler.rg} « ${CODE.rueckgaengig} » ; la photo prise a la reouverture en portait ${vorbereitung.mo.wh_vor} et ${vorbereitung.mo.rg_vor}, donc ${vorbereitung.erwartet.wh} et ${vorbereitung.erwartet.rg} attendus. Ce n est pas l etat d avant la reouverture` };
    }
    if (!sept.ok || !septLage) return { statut: "BLOCKED", lu, grund: `le panneau de ${SEPT_MONAT} n a pas pu etre relu apres la restauration : ${sept.grund || "panneau MonatsAbschluss absent"}` };
    if (!septLage.geschlossen) return { statut: "FAIL", lu, grund: `${SEPT_MONAT} n est pas redevenu clos (pictogramme « ${septLage.zeichen} ») : la fiche promet « le mois redevient geschlossen comme avant la reouverture »` };
    if (!summenGleich(septSummen && septSummen.werte, vorbereitung.septErwartet)) {
      return { statut: "FAIL", lu,
        grund: `${SEPT_MONAT} est clos mais ne rend pas les chiffres de sa photo de cloture (${String((vorbereitung.photo.stand.sept || {}).geschlossenAm || "?").slice(0, 10)}) : l ecran dit « ${((septSummen && septSummen.werte) || []).join(" · ")} », la photo A porte « ${vorbereitung.septErwartet.join(" · ")} »` };
    }
    const alt = standLesen() || {};
    standSchreiben({ letzte_wiederherstellung: { ...(alt.letzte_wiederherstellung || {}), phase: "fertig", wh_nach: nachZaehler.wh, rg_nach: nachZaehler.rg } });
    standSchritt({ anker: "master-backup-mois-reouvert", september: septSummen.werte });
    return { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S185 · Diagnose › ADMINISTRATOR-WERKZEUGE › Alle Dashboards zurücksetzen.
  //
  //  Fiche : une seule boite remplace trois anciennes fenetres — motif
  //  OBLIGATOIRE (blancs compris, « Grund ist Pflicht ») + mot ZURÜCKSETZEN ;
  //  la porte `dashboardsZuruecksetzen({wer,grund})` sauvegarde d abord, puis
  //  VIDE les STATE_KEYS sauf `state:dispoprofiles`, `state:lohnkonfig`,
  //  `state:personalakte` et `state:qualis` ; le Material garde son inventaire
  //  (seules Bewegungen/Rückgaben/audit partent), le Fuhrpark garde ses
  //  vehicules, la Verwaltung perd formations, couts et PSA ; une entree
  //  d audit separee, JAMAIS effacee par ce geste, puis une ligne de Verlauf
  //  `dashboards_zurueckgesetzt` et une cloche « hoch » a la chefin ; tous les
  //  ecrans operationnels se vident au rechargement.
  //
  //  CE QUI SERAIT DETRUIT ICI, NOMMEMENT. « Tous les tableaux operationnels »,
  //  sur ce staging, SONT la campagne VT2609 : les Schichten et leurs
  //  Bestätigungen, les Leistungsnachweise, les Tankbelege et les decisions
  //  Kraftstoff, les Rechnungen, les Kfz-Kosten et les Ereignisse du Fuhrpark,
  //  les mouvements de Material, les Chats, les notifications et les
  //  protocoles. Le mois clos, lui, resterait clos (c est la difference d avec
  //  le Werksreset, « le verrou suit la matiere qu il ferme ») — mais la
  //  matiere, elle, ne serait plus la. L ordre du 13.09 l interdit, et les
  //  quatorze autres profils du bloc BE travaillent en meme temps sur
  //  exactement ces magasins.
  //
  //  CE QUI EST JOUE : la boite est ouverte et RELUE en entier — c est la
  //  moitie de la fonction que l ecran offre reellement, et la fiche en fait
  //  un point d honneur (« une seule boite remplace trois anciennes
  //  fenetres »). On verifie qu elle exige bien les DEUX choses que la fiche
  //  promet (un motif et un mot), on lit ce qu elle annonce comme survivant,
  //  on annule, et on prouve que rien n a bouge : ni la carte de la
  //  Datensicherung, ni le compte du « Protokoll der Zurücksetzungen », ni les
  //  quatre chiffres du journal d evenements.
  // ------------------------------------------------------------
  "master-dashboards-zuruecksetzen": async (page, o) => {
    const start = await aufDiagnose(page, o);
    if (!start.ok) return { statut: "BLOCKED", lu: start, grund: start.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };

    const adminVorher = await adminWerkzeugeLesen(page);
    if (!adminVorher || !adminVorher.knoepfe) {
      return { statut: "BLOCKED", lu: adminVorher,
        grund: "la carte « ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN » (section 🔐, .mat-admin-danger) n est pas rendue sur l ecran Diagnose : la porte n est pas offerte a ce compte" };
    }
    if (adminVorher.knoepfe.length < 3) {
      return { statut: "FAIL", lu: adminVorher,
        grund: `la carte 🔐 devrait porter trois boutons d administration (Dashboards, verwaiste Baustellendaten, Protokolle) et en porte ${adminVorher.knoepfe.length}` };
    }
    const karteVorher = await sicherungKarteLesen(page);
    const journalVorher = await journalKpiLesen(page);

    const klick = await adminKnopfKlicken(page, ADMIN_KNOPF.dashboards);
    if (!klick.ok) return { statut: "BLOCKED", lu: { admin: adminVorher, klick }, grund: klick.grund };
    const frage = await frageAbwarten(page, 12);
    if (!frage.ok) {
      return { statut: "FAIL", lu: { klick, admin: adminVorher },
        grund: "aucune boite « Alle operativen Tabellen, Protokolle und Verläufe wirklich leeren? » ne s est ouverte 12 s apres le clic : la fiche exige une question a motif obligatoire et a mot" };
    }
    const boite = frage.letzte;
    const tor = {
      titel: boite.titel, text: boite.text, details: boite.details,
      verlangt_grund: boite.hatEingabe, grund_label: boite.eingabeAria || boite.eingabeLabel, grund_feld: boite.eingabeTag, grund_pflichtzeichen: boite.eingabePflicht,
      verlangt_wort: boite.wort,
      nennt_backup: /[Bb]ackup/.test(boite.details || ""),
      knoepfe: boite.knoepfe.map((k) => ({ text: k.text, klassen: k.klassen, aus: k.aus })),
      ganz: boite.ganz,
    };
    // La fiche promet les DEUX : un motif obligatoire ET un mot. Une boite qui
    // n en demanderait qu un serait un defaut de l application, pas un manque
    // du monde — on le dit avant meme de parler de destruction.
    if (!boite.hatEingabe || !boite.wort) {
      await frageSchliessen(page);
      return { statut: "FAIL", lu: { tor, admin: adminVorher },
        grund: `la boite de la remise a zero des dashboards ${boite.hatEingabe ? "n exige aucun mot a recopier" : "ne demande AUCUN motif"} : la fiche promet un motif OBLIGATOIRE (« Grund ist Pflicht ») ET le mot ZURÜCKSETZEN pour le geste qui vide tous les tableaux operationnels` };
    }

    if (!SCHARF.dashboards) {
      const zu = await frageSchliessen(page);
      const adminNachher = await adminWerkzeugeLesen(page);
      const karteNachher = await sicherungKarteLesen(page);
      const journalNachher = await journalKpiLesen(page);
      const nichtsBewegt = JSON.stringify(journalVorher) === JSON.stringify(journalNachher)
        && (!karteVorher || !karteNachher || karteVorher.ganz === karteNachher.ganz)
        && ((adminVorher.audit && adminVorher.audit.anzahl) === (adminNachher && adminNachher.audit && adminNachher.audit.anzahl));
      return { statut: "BLOCKED", lu: {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor, abgebrochen: zu.zu,
        knopf: klick.text, wo: klick.wo,
        audit_vorher: adminVorher.audit, audit_nachher: adminNachher ? adminNachher.audit : null,
        journal_vorher: journalVorher, journal_nachher: journalNachher,
        karte_vorher: karteVorher ? karteVorher.ganz : null, karte_nachher: karteNachher ? karteNachher.ganz : null,
        nichts_bewegt: nichtsBewegt,
        nichts_bewegt_wie_gemessen: NICHTS_BEWEGT_HINWEIS,
        wie_scharf_stellen: "JOSAN_BE_DASHBOARDS_RESET=1",
      }, grund: `la porte est ouverte et lue (motif obligatoire « ${boite.eingabeLabel || "?"} », mot « ${boite.wort} », ce qui reste debout : Einsatzplanung, Stammdaten, Einstellungen, Fahrzeuge et Material-Inventar, et la promesse du backup automatique) puis ANNULEE : l executer viderait tous les magasins operationnels du staging — les Schichten et leurs Bestätigungen, les Leistungsnachweise, les Tankbelege et les decisions Kraftstoff, les Rechnungen, les Kfz-Kosten, les mouvements de Material, les Chats, les notifications et les protocoles — c est-a-dire la campagne VT2609 des quatorze jours elle-meme, que les quatorze autres profils du bloc BE relisent au meme moment. L ordre du 13.09 (« ne pas effacer les donnees de test ») l interdit. Le geste complet est ecrit et s arme par JOSAN_BE_DASHBOARDS_RESET=1 : il demande son propre creneau, decide par le pupitre.` };
    }

    // --- Le geste arme -------------------------------------------------
    // 23.09.2026 : garde d hote, et le FILET avant la destruction : la photo A
    // de la sequence, intacte (empreinte), recente et couvrant la sequence.
    // Sans elle, rien ne rendrait ce que ce geste va vider.
    const wacheArm = stagingWache(page);
    const netzArm = wacheArm.ok ? photoAusStand({ fuerZerstoerung: true }) : null;
    if (!wacheArm.ok || !netzArm.ok) {
      await frageSchliessen(page);
      return { statut: "BLOCKED", lu: { tor, wache: wacheArm, netz: netzArm, stand_datei: STAND_DATEI },
        grund: !wacheArm.ok ? wacheArm.grund : `la remise a zero des tableaux ne part pas sans filet : ${netzArm.grund}` };
    }
    const ok = await frageBestaetigen(page, { grund: GRUND("Alle Dashboards zurücksetzen", "master-dashboards-zuruecksetzen") });
    if (!ok.ok) { await frageSchliessen(page); return { statut: "BLOCKED", lu: { tor, ok }, grund: ok.grund }; }
    const toasts = await toastsSammeln(page, { sekunden: 120, passt: (t) => /zurückgesetzt|zurueckgesetzt/i.test(t.text) });
    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { tor, toasts, schreibungen: zurueck.schreibungen }, grund: zurueck.grund };
    const adminNachher = await adminWerkzeugeLesen(page);
    const karteNachher = await sicherungKarteLesen(page);
    const spur = await verlaufSuchen(page, o, CODE.dashboards);
    await zumSchirm(page, o, SCHIRM.diagnose);
    if (!spur.ok) {
      return { statut: "FAIL", lu: { tor, toasts, audit_vorher: adminVorher.audit, audit_nachher: adminNachher ? adminNachher.audit : null },
        grund: `la remise a zero a ete confirmee mais le Verlauf ne porte aucune ligne « ${CODE.dashboards} » : ${spur.grund}` };
    }
    const auditVorher = adminVorher.audit && adminVorher.audit.anzahl;
    const auditNachher = adminNachher && adminNachher.audit && adminNachher.audit.anzahl;
    if (auditVorher != null && auditNachher != null && !(auditNachher > auditVorher)) {
      return { statut: "FAIL", lu: { tor, toasts, audit_vorher: adminVorher.audit, audit_nachher: adminNachher.audit, verlauf_zeilen: spur.zeilen },
        grund: `le « Protokoll der Zurücksetzungen » portait ${auditVorher} entree(s) avant le geste et en porte ${auditNachher} apres : l audit separe que la fiche donne pour JAMAIS efface n a pas recu sa ligne` };
    }
    return { statut: "PASS", lu: {
      demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor, toasts,
      audit_vorher: adminVorher.audit, audit_nachher: adminNachher ? adminNachher.audit : null,
      karte_vorher: karteVorher ? karteVorher.ganz : null, karte_nachher: karteNachher ? karteNachher.ganz : null,
      verlauf_zahl: spur.zahl, verlauf_zeilen: spur.zeilen,
      schreibungen: zurueck.schreibungen,
    } };
  },

  // ------------------------------------------------------------
  //  S185 · Diagnose › ADMINISTRATOR-WERKZEUGE › Verwaiste Baustellendaten
  //  löschen.
  //
  //  Fiche : « Avant — la boite MONTRE d abord ce qui va etre touche : liste
  //  des chantiers, jusqu a 12 noms + compte du reste, AVANT de demander le mot
  //  LÖSCHEN (n°122 : on ne fait pas taper un mot magique pour un acte dont on
  //  cache l ampleur). Etapes — verwaisteBaustellenFinden(weeks) ; SI AUCUN
  //  RESULTAT, toast "Keine verwaisten Baustellendaten gefunden" ; sinon,
  //  question detaillee... Bords — mesure en production : 215 chantiers
  //  auraient pu etre touches dont un seul de test. »
  //
  //  CETTE FONCTION A UNE BRANCHE QUI N EFFACE RIEN, ET C EST LA PREMIERE DE
  //  SES ETAPES. `verwaisteBaustellenFinden` est une pure LECTURE : elle
  //  balaye les semaines de plan chargees et tous les magasins de sauvegarde,
  //  et rend des noms. Quand elle ne rend rien, la porte s arrete la et
  //  l ecran dit sa phrase. La fonction a alors tourne jusqu a son terme sans
  //  qu une donnee soit touchee : c est un PASS, et il est honnete.
  //
  //  ON NE JUGE PAS SUR LE TEXTE DU TOAST, qui est traduit (7e faux vert). On
  //  juge sur CE QUI ARRIVE : apres le clic, exactement l une des deux choses
  //  se produit — une BOITE s ouvre (des orphelins ont ete trouves), ou un
  //  TOAST parait sans boite (il n y en a aucun). Le texte du toast est
  //  rapporte pour l humain, il n est pas le verdict. Ni l une ni l autre en
  //  60 s serait un FAIL : la porte n aurait rien dit du tout.
  //
  //  QUAND LA BOITE S OUVRE, ON NE VA PAS PLUS LOIN. Elle nomme des chantiers
  //  du staging, et la fiche est explicite : « Betroffen ist ALLES, was nicht
  //  in den geladenen Planwochen steht — auch alte, ECHTE Baustellen ». On
  //  lit la liste (c est justement ce que le n°122 a rendu lisible), on
  //  annule, et on rend BLOCKED en CITANT les chantiers qui auraient ete vides.
  // ------------------------------------------------------------
  "master-baustellen-waisen": async (page, o) => {
    const start = await aufDiagnose(page, o);
    if (!start.ok) return { statut: "BLOCKED", lu: start, grund: start.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };

    const adminVorher = await adminWerkzeugeLesen(page);
    if (!adminVorher || !adminVorher.knoepfe || adminVorher.knoepfe.length < 3) {
      return { statut: "BLOCKED", lu: adminVorher,
        grund: "la carte « ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN » (section 🔐, .mat-admin-danger) ne porte pas ses trois boutons : la porte « Verwaiste Baustellendaten löschen » n est pas offerte" };
    }
    const karteVorher = await sicherungKarteLesen(page);
    const journalVorher = await journalKpiLesen(page);
    await toastsHolen(page).catch(() => []);

    const klick = await adminKnopfKlicken(page, ADMIN_KNOPF.waisen);
    if (!klick.ok) return { statut: "BLOCKED", lu: { admin: adminVorher, klick }, grund: klick.grund };

    // Le balayage lit tous les magasins de sauvegarde : on laisse 60 s.
    //
    // ET ON N ATTEND QUE LA BOITE. La premiere version s arretait au PREMIER
    // des deux faits — « une boite OU un toast » — et c etait le pire piege du
    // lot : un seul toast etranger (une notification, l ecriture d un autre
    // profil, n importe quel message ne venant pas de cette porte) satisfaisait
    // la condition alors que `frageLesen` du meme tour rendait encore `null`.
    // La recette prenait la branche « rien a nettoyer », ecrivait PASS — et la
    // boite LÖSCHEN s ouvrait juste apres et RESTAIT OUVERTE. L ancre suivante
    // cliquait son propre bouton par-dessus le voile, une seconde boite
    // s empilait, `frageLesen` rendait la PREMIERE (celle des chantiers), et
    // une confirmation armee aurait recopie le mot — le meme, « LÖSCHEN »,
    // pour les deux portes — puis lance le nettoyage des chantiers a la place
    // du vidage des protocoles.
    //
    // La boite est donc le seul fait qui arrete l attente. Les toasts sont
    // ramasses en chemin, et on ne les regarde qu AU CAP, quand 60 s ont passe
    // sans qu aucune boite ne soit venue : c est alors, et alors seulement, que
    // « la porte n a rien trouve » devient une lecture possible.
    const toasts = [];
    const ausgang = await warteBis(async () => {
      for (const t of await toastsHolen(page).catch(() => [])) toasts.push(t);
      const f = await frageLesen(page);
      return { frage: f, toasts: toasts.length };
    }, (x) => x && !!x.frage, { sekunden: 60, pas: 700 });

    const boite = ausgang.ok ? ausgang.letzte.frage : null;
    if (!boite && !toasts.length) {
      return { statut: "FAIL", lu: { klick, admin: adminVorher, toasts, gewartet_s: ausgang.gewartet_s },
        grund: "60 s apres le clic sur « Verwaiste Baustellendaten löschen », l ecran n a ni ouvert de boite ni dit un mot : la porte verwaisteBaustellenFinden n a rien rendu, et l humain qui aurait clique ne saurait pas si elle a travaille" };
    }

    // --- La branche VIDE : la porte a tourne, il n y a rien a nettoyer ---
    if (!boite) {
      // 9e faux vert : on ne conclut pas sur un toast qui aurait pu etre celui
      // du geste precedent. Le tampon a ete vide juste avant le clic, et ce
      // toast-ci est ne apres.
      //
      // ET « RIEN N A BOUGE » SE MESURE APRES UN RECHARGEMENT. Compare sur le
      // meme DOM, le temoin etait deja vrai AVANT le geste : la seule porte de
      // ce lot qui doit attraper un balayage ayant ecrit alors qu il ne
      // trouvait rien ne pouvait pas s ouvrir. Les trois valeurs d apres
      // renaissent donc du serveur. Le rechargement referme de surcroit toute
      // boite qui serait venue apres le cap des 60 s : aucune ne peut plus
      // trainer pour l ancre suivante.
      const neu = await neuLaden(page, o, SCHIRM.diagnose);
      if (!neu.ok) {
        return { statut: ladeStatut(neu), lu: { klick, toasts, journal_vorher: journalVorher, schreibungen: neu.schreibungen },
          grund: `le balayage n a rien rendu, mais la relecture cote serveur n a pas pu etre faite : ${neu.grund}` };
      }
      const adminNachher = await adminWerkzeugeLesen(page);
      const journalNachher = await journalKpiLesen(page);
      const karteNachher = await sicherungKarteLesen(page);
      // CE QUI EST IMPUTABLE A CETTE PORTE, ET CE QUI NE L EST PAS. Un balayage
      // qui aurait ecrit alors qu il ne trouvait rien laisserait deux marques
      // qui n appartiennent qu a lui : le backup automatique que la fiche
      // promet avant le nettoyage (la carte 💾 change), et la ligne d audit des
      // gestes d administration. Les quatre chiffres du journal d evenements,
      // eux, comptent les evenements de TOUTE la maison : les quatorze autres
      // profils du bloc BE ecrivent au meme moment, et leur faire porter un
      // FAIL reviendrait a accuser cette porte du travail des autres. Ils sont
      // donc releves et rapportes, jamais mis au verdict.
      const karteBewegt = !!karteVorher && !!karteNachher && karteVorher.ganz !== karteNachher.ganz;
      const auditVor = adminVorher.audit && adminVorher.audit.anzahl;
      const auditNach = adminNachher && adminNachher.audit && adminNachher.audit.anzahl;
      const auditBewegt = auditVor != null && auditNach != null && auditVor !== auditNach;
      const journalBewegt = JSON.stringify(journalVorher) !== JSON.stringify(journalNachher);
      const fehler = toasts.filter((t) => (t.typ || "") === "err");
      if (fehler.length) {
        return { statut: "FAIL", lu: { klick, toasts, admin_nachher: adminNachher },
          grund: `la porte a repondu par une erreur : « ${fehler[0].text.slice(0, 180)} »` };
      }
      if (karteBewegt || auditBewegt) {
        return { statut: "FAIL", lu: { klick, toasts, journal_vorher: journalVorher, journal_nachher: journalNachher,
          karte_vorher: karteVorher ? karteVorher.ganz : null, karte_nachher: karteNachher ? karteNachher.ganz : null,
          audit_vorher: adminVorher.audit, audit_nachher: adminNachher ? adminNachher.audit : null },
          grund: `la porte a dit qu elle ne trouvait rien a nettoyer, et pourtant ${karteBewegt ? "la carte de la Datensicherung a change (un backup automatique a ete pris, c est-a-dire que le nettoyage a commence)" : ""}${karteBewegt && auditBewegt ? " et " : ""}${auditBewegt ? `l audit des gestes d administration est passe de ${auditVor} a ${auditNach} entree(s)` : ""} : un balayage qui ne trouve rien ne doit RIEN ecrire` };
      }
      return { statut: "PASS", lu: {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage,
        knopf: klick.text, wo: klick.wo,
        zweig: "leer — 60 s sans qu aucune boite ne s ouvre, et un toast : verwaisteBaustellenFinden(weeks) n a rendu aucun chantier orphelin",
        keine_frage: true,
        toasts,
        journal_vorher: journalVorher, journal_nachher: journalNachher,
        audit_vorher: adminVorher.audit ? adminVorher.audit.anzahl : null,
        audit_nachher: adminNachher && adminNachher.audit ? adminNachher.audit.anzahl : null,
        nichts_bewegt: true,
        nichts_bewegt_wie_gemessen: "relecture prise APRES un rechargement complet : les valeurs renaissent du serveur, la comparaison peut donc rougir. Le verdict ne porte que sur ce qui est imputable a cette porte — la carte de la Datensicherung et l audit des gestes d administration ; les chiffres du journal d evenements comptent toute la maison et ne sont qu observes.",
        journal_bewegt: journalBewegt,
        journal_bewegt_hinweis: journalBewegt
          ? "le journal d evenements a bouge pendant ce geste : quatorze autres profils ecrivent au meme moment, ce n est pas un fait imputable a cette porte"
          : null,
        schreibungen: neu.schreibungen,
        gewartet_s: ausgang.gewartet_s,
        hinweis: "la fonction a ete jouee jusqu a son terme sur la branche que la fiche nomme en premier : le balayage a tourne, l ecran a dit sa phrase, et pas une donnee n a ete touchee",
      } };
    }

    // --- La branche PLEINE : des chantiers reels sont en jeu -------------
    const tor = {
      titel: boite.titel, text: boite.text, details: boite.details,
      verlangt_wort: boite.wort, verlangt_grund: boite.hatEingabe, grund_label: boite.eingabeAria || boite.eingabeLabel, grund_feld: boite.eingabeTag,
      // La liste des chantiers est la premiere ligne des details (n°122) :
      // jusqu a 12 noms separes par « · », puis « … (+n) ».
      liste: (boite.details || "").split("\n")[0] || null,
      anzahl_im_titel: zahl1(boite.titel),
      nennt_backup: /[Bb]ackup/.test(boite.details || ""),
      nennt_unwiderruflich: /unwiderruflich/i.test(boite.details || ""),
      knoepfe: boite.knoepfe.map((k) => ({ text: k.text, klassen: k.klassen, aus: k.aus })),
      ganz: boite.ganz,
    };
    const namen = (tor.liste || "").split(" · ").map((x) => x.trim()).filter(Boolean);

    if (!SCHARF.waisen) {
      const zu = await frageSchliessen(page);
      const adminNachher = await adminWerkzeugeLesen(page);
      const journalNachher = await journalKpiLesen(page);
      return { statut: "BLOCKED", lu: {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor, betroffene_baustellen: namen, abgebrochen: zu.zu,
        toasts,
        journal_vorher: journalVorher, journal_nachher: journalNachher,
        nichts_bewegt: JSON.stringify(journalVorher) === JSON.stringify(journalNachher)
          && ((adminVorher.audit && adminVorher.audit.anzahl) === (adminNachher && adminNachher.audit && adminNachher.audit.anzahl)),
        nichts_bewegt_wie_gemessen: NICHTS_BEWEGT_HINWEIS,
        wie_scharf_stellen: "JOSAN_BE_BAUSTELLEN_WAISEN=1",
      }, grund: `la porte a balaye et la boite s est ouverte en NOMMANT ce qu elle toucherait (${tor.anzahl_im_titel != null ? tor.anzahl_im_titel : namen.length} chantier(s) : ${namen.slice(0, 12).join(" · ") || "liste non lisible"}), avec le mot « ${boite.wort || "aucun"} » ; elle a ete ANNULEE. L executer effacerait Fuhrpark, Material/QR, Kosten, Kraftstoff, Dateien et Benachrichtigungen de CHACUN de ces chantiers, et la boite le dit elle-meme : « Betroffen ist ALLES, was nicht in den geladenen Planwochen steht — auch alte, echte Baustellen ». Ces chantiers n ont pas ete fabriques par cette recette : ce sont des objets TROUVES dans le staging de la campagne VT2609, et l ordre du 13.09 interdit de les effacer. Le geste complet est ecrit et s arme par JOSAN_BE_BAUSTELLEN_WAISEN=1.` };
    }

    // --- Le geste arme -------------------------------------------------
    // 23.09.2026 : garde d hote, et le FILET avant la destruction : la photo A
    // de la sequence, intacte (empreinte), recente et couvrant la sequence.
    // Sans elle, rien ne rendrait ce que ce geste va vider.
    const wacheArm = stagingWache(page);
    const netzArm = wacheArm.ok ? photoAusStand({ fuerZerstoerung: true }) : null;
    if (!wacheArm.ok || !netzArm.ok) {
      await frageSchliessen(page);
      return { statut: "BLOCKED", lu: { tor, wache: wacheArm, netz: netzArm, stand_datei: STAND_DATEI },
        grund: !wacheArm.ok ? wacheArm.grund : `le nettoyage des chantiers orphelins ne part pas sans filet : ${netzArm.grund}` };
    }
    const ok = await frageBestaetigen(page, { grund: GRUND("Verwaiste Baustellendaten", "master-baustellen-waisen") });
    if (!ok.ok) { await frageSchliessen(page); return { statut: "BLOCKED", lu: { tor, ok }, grund: ok.grund }; }
    const nachToasts = await toastsSammeln(page, { sekunden: 120, passt: (t) => /bereinigt|Baustellen/i.test(t.text) });
    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { tor, toasts: [...toasts, ...nachToasts], schreibungen: zurueck.schreibungen }, grund: zurueck.grund };
    // La preuve : le meme balayage ne doit plus rien trouver.
    await toastsHolen(page).catch(() => []);
    const wiederKlick = await adminKnopfKlicken(page, ADMIN_KNOPF.waisen);
    const nochmal = wiederKlick.ok ? await warteBis(async () => {
      const f = await frageLesen(page);
      const t = await toastsHolen(page).catch(() => []);
      return { frage: f, toasts: t };
    }, (x) => x && (x.frage || x.toasts.length), { sekunden: 60, pas: 700 }) : null;
    if (nochmal && nochmal.letzte && nochmal.letzte.frage) {
      const reste = nochmal.letzte.frage;
      await frageSchliessen(page);
      return { statut: "FAIL", lu: { tor, toasts: [...toasts, ...nachToasts], rest: { titel: reste.titel, details: reste.details } },
        grund: `le nettoyage a ete confirme mais un second balayage retrouve des chantiers orphelins (« ${reste.titel} ») : la porte n a pas fait ce qu elle annonce` };
    }
    const karteNachher = await sicherungKarteLesen(page);
    return { statut: "PASS", lu: {
      demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor, betroffene_baustellen: namen,
      toasts: [...toasts, ...nachToasts],
      zweiter_lauf_leer: !!(nochmal && nochmal.letzte && !nochmal.letzte.frage),
      karte_vorher: karteVorher ? karteVorher.ganz : null, karte_nachher: karteNachher ? karteNachher.ganz : null,
      schreibungen: zurueck.schreibungen,
    } };
  },

  // ------------------------------------------------------------
  //  S186 · Diagnose › ADMINISTRATOR-WERKZEUGE › Nur Protokolle leeren.
  //
  //  Fiche : « Avant — motif OBLIGATOIRE, blancs compris, meme exigence que sa
  //  carte voisine depuis la decision Q3 du 03.09. Etapes — question "Alle
  //  System- und Materialprotokolle endgültig leeren?", champ Grund (Pflicht),
  //  mot LÖSCHEN ; porte adminProtokolleLoeschen({wer,grund}) : backup
  //  automatique d abord, vide state:eventlog + state:eventlog_archiv +
  //  material.audit, ecrit une entree d audit separee puis une ligne de
  //  Verlauf — "la PREMIERE entree du journal neuf est celle de son propre
  //  effacement". Ce que voit l autre cote — personne. Et ensuite — l ecran
  //  RELIT l audit au lieu de le vider en local : la liste "Protokoll der
  //  Zurücksetzungen" reste visible immediatement apres. Bords — l audit des
  //  remises a zero N est PAS efface par ce geste. »
  //
  //  CE QUI SERAIT DETRUIT, ET POURQUOI C EST LE PIRE DE TOUS ICI. Cette porte
  //  vide `state:eventlog` et son archive : c est-a-dire LE VERLAUF. Or le
  //  Verlauf est la preuve durable de presque tous les autres lots du bloc BE
  //  — la seule chose qui survive au toast, celle que trente recettes
  //  interrogent pour prouver leur geste. La vider au milieu du lauf
  //  n effacerait pas seulement une donnee de la campagne : elle effacerait la
  //  PREUVE de tout le reste, y compris la ligne `backup_erstellt` que l ancre
  //  `master-backup-herunterladen` de ce lot vient d y ecrire. L ordre du
  //  13.09 l interdit deux fois.
  //
  //  CE QUI EST JOUE : l « Et ensuite » de la fiche se lit SANS rien effacer —
  //  la liste « Protokoll der Zurücksetzungen » est la, on la deplie et on la
  //  lit (deplier un `<details>` n ecrit rien). Puis on ouvre la boite, on
  //  verifie qu elle exige bien le motif que la decision Q3 lui a donne (avant
  //  elle n avait qu un mot, et l audit portait `grund:null`), on lit le mot,
  //  on annule, et on prouve que rien n a bouge — en particulier que les
  //  quatre chiffres du journal d evenements sont exactement les memes.
  // ------------------------------------------------------------
  "master-protokolle-leeren": async (page, o) => {
    const start = await aufDiagnose(page, o);
    if (!start.ok) return { statut: "BLOCKED", lu: start, grund: start.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };

    const adminVorher = await adminWerkzeugeLesen(page);
    if (!adminVorher || !adminVorher.knoepfe || adminVorher.knoepfe.length < 3) {
      return { statut: "BLOCKED", lu: adminVorher,
        grund: "la carte « ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN » (section 🔐, .mat-admin-danger) ne porte pas ses trois boutons : la porte « Nur Protokolle leeren » n est pas offerte" };
    }
    // L « Et ensuite » de la fiche : la liste de l audit, depliee et lue.
    // Ouvrir un `<details>` ne touche aucun magasin.
    const auditGeoeffnet = await page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔐");
      const d = s && s.querySelector(".mat-admin-danger details");
      if (!d) return null;
      d.open = true;
      return { offen: !!d.open, zusammenfassung: nu((d.querySelector("summary") || {}).innerText),
        zeilen: [...d.querySelectorAll(".fns")].slice(0, 12).map((x) => nu(x.innerText)) };
    }).catch(() => null);

    const journalVorher = await journalKpiLesen(page);
    const karteVorher = await sicherungKarteLesen(page);

    const klick = await adminKnopfKlicken(page, ADMIN_KNOPF.protokolle);
    if (!klick.ok) return { statut: "BLOCKED", lu: { admin: adminVorher, klick }, grund: klick.grund };
    const frage = await frageAbwarten(page, 12);
    if (!frage.ok) {
      return { statut: "FAIL", lu: { klick, admin: adminVorher },
        grund: "aucune boite « Alle System- und Materialprotokolle endgültig leeren? » ne s est ouverte 12 s apres le clic" };
    }
    const boite = frage.letzte;
    const tor = {
      titel: boite.titel, text: boite.text, details: boite.details,
      verlangt_grund: boite.hatEingabe, grund_label: boite.eingabeAria || boite.eingabeLabel, grund_feld: boite.eingabeTag, grund_pflichtzeichen: boite.eingabePflicht,
      verlangt_wort: boite.wort,
      nennt_backup: /[Bb]ackup/.test(boite.details || ""),
      knoepfe: boite.knoepfe.map((k) => ({ text: k.text, klassen: k.klassen, aus: k.aus })),
      ganz: boite.ganz,
    };
    // La decision Q3 du 03.09 est la raison d etre de cette boite : le motif.
    // Sans lui, l audit de l effacement du journal porterait `grund: null` —
    // ni pourquoi ni qui, pour le geste qui efface justement la memoire.
    if (!boite.hatEingabe) {
      await frageSchliessen(page);
      return { statut: "FAIL", lu: { tor, admin: adminVorher },
        grund: "la boite du vidage des protocoles ne demande AUCUN motif : la decision Q3 du 03.09 lui en impose un (« Grund (Pflicht) »), sans quoi l audit de cet effacement porte grund:null — ni pourquoi ni qui, pour le geste qui efface la memoire de l app" };
    }

    if (!SCHARF.protokolle) {
      const zu = await frageSchliessen(page);
      const adminNachher = await adminWerkzeugeLesen(page);
      const journalNachher = await journalKpiLesen(page);
      const karteNachher = await sicherungKarteLesen(page);
      const nichtsBewegt = JSON.stringify(journalVorher) === JSON.stringify(journalNachher)
        && (!karteVorher || !karteNachher || karteVorher.ganz === karteNachher.ganz)
        && ((adminVorher.audit && adminVorher.audit.anzahl) === (adminNachher && adminNachher.audit && adminNachher.audit.anzahl));
      return { statut: "BLOCKED", lu: {
        demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor, abgebrochen: zu.zu,
        protokoll_der_zuruecksetzungen: auditGeoeffnet,
        journal_vorher: journalVorher, journal_nachher: journalNachher,
        audit_vorher: adminVorher.audit, audit_nachher: adminNachher ? adminNachher.audit : null,
        nichts_bewegt: nichtsBewegt,
        nichts_bewegt_wie_gemessen: NICHTS_BEWEGT_HINWEIS,
        wie_scharf_stellen: "JOSAN_BE_PROTOKOLLE_LEEREN=1",
      }, grund: `la porte est ouverte et lue (motif obligatoire « ${boite.eingabeLabel || "?"} », mot « ${boite.wort || "aucun"} », la promesse du backup automatique) puis ANNULEE, et la liste « Protokoll der Zurücksetzungen » que la fiche donne pour survivante a ete depliee et relue. L executer viderait state:eventlog et son archive, c est-a-dire LE VERLAUF du staging : non seulement une donnee de la campagne VT2609, mais la PREUVE de presque tous les autres lots du bloc BE, qui relisent ce journal pour prouver leur geste — y compris la ligne backup_erstellt que ce lot vient d y ecrire. L ordre du 13.09 (« ne pas effacer les donnees de test ») l interdit. Le geste complet est ecrit et s arme par JOSAN_BE_PROTOKOLLE_LEEREN=1, et sa place est apres tous les lots, jamais avant.` };
    }

    // --- Le geste arme -------------------------------------------------
    // 23.09.2026 : garde d hote, et le FILET avant la destruction : la photo A
    // de la sequence, intacte (empreinte), recente et couvrant la sequence.
    // Sans elle, rien ne rendrait ce que ce geste va vider.
    const wacheArm = stagingWache(page);
    const netzArm = wacheArm.ok ? photoAusStand({ fuerZerstoerung: true }) : null;
    if (!wacheArm.ok || !netzArm.ok) {
      await frageSchliessen(page);
      return { statut: "BLOCKED", lu: { tor, wache: wacheArm, netz: netzArm, stand_datei: STAND_DATEI },
        grund: !wacheArm.ok ? wacheArm.grund : `le vidage des protocoles ne part pas sans filet : ${netzArm.grund}` };
    }
    const ok = await frageBestaetigen(page, { grund: GRUND("Nur Protokolle leeren", "master-protokolle-leeren") });
    if (!ok.ok) { await frageSchliessen(page); return { statut: "BLOCKED", lu: { tor, ok }, grund: ok.grund }; }
    const toasts = await toastsSammeln(page, { sekunden: 120, passt: (t) => /Protokolle/i.test(t.text) });
    // Cet ecran-ci ne recharge PAS la page (a la difference de son voisin) :
    // la liste de l audit doit rester visible tout de suite apres.
    const sofort = await adminWerkzeugeLesen(page);
    const journalSofort = await journalKpiLesen(page);
    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { tor, toasts, sofort, schreibungen: zurueck.schreibungen }, grund: zurueck.grund };
    const adminNachher = await adminWerkzeugeLesen(page);
    const spur = await verlaufSuchen(page, o, CODE.protokolle);
    await zumSchirm(page, o, SCHIRM.diagnose);
    if (!spur.ok) {
      return { statut: "FAIL", lu: { tor, toasts, journal_vorher: journalVorher, journal_sofort: journalSofort },
        grund: `le vidage a ete confirme mais le Verlauf ne porte aucune ligne « ${CODE.protokolle} » : la fiche promet que « la PREMIERE entree du journal neuf est celle de son propre effacement » — ${spur.grund}` };
    }
    if (sofort && (!sofort.audit || !sofort.audit.anzahl)) {
      return { statut: "FAIL", lu: { tor, toasts, audit_sofort: sofort.audit, audit_vorher: adminVorher.audit },
        grund: "immediatement apres le vidage, la liste « Protokoll der Zurücksetzungen » est vide a l ecran : la fiche promet qu elle est RELUE et non videe en local, et l audit des remises a zero n est pas efface par ce geste" };
    }
    return { statut: "PASS", lu: {
      demo: start.demo, vorgefundene_frage: start.vorgefundene_frage, tor, toasts,
      protokoll_der_zuruecksetzungen_vorher: auditGeoeffnet,
      audit_sofort: sofort ? sofort.audit : null, audit_nach_neuladen: adminNachher ? adminNachher.audit : null,
      journal_vorher: journalVorher, journal_sofort: journalSofort,
      verlauf_zahl: spur.zahl, verlauf_zeilen: spur.zeilen,
      schreibungen: zurueck.schreibungen,
    } };
  },

  // ------------------------------------------------------------
  //  S186 · Mein Konto › Team & Rollen › Einladen.
  //
  //  Fiche : « Quand — un nouveau membre de la Disposition doit entrer :
  //  "Zugang nur auf Einladung — niemand kann sich selbst registrieren".
  //  Avant — istAdmin(drole), master OU chefin ; le Teamleiter ne voit pas
  //  cette section. Une meme adresse e-mail n est JAMAIS reinvitee deux fois
  //  (l Auth du serveur le refuserait) — on edite ses roles plutot. Etapes —
  //  champ e-mail + selecteur de role (14 profils + master) → bouton
  //  "Einladen" ; porte serveur admin-accounts action invite. Trace —
  //  logEreignis zugang_eingeladen. Ce que voit l autre cote — la personne
  //  invitee recoit un e-mail, choisit elle-meme son mot de passe ; jusque-la
  //  son entree apparait "⏳ Eingeladen" dans la liste des comptes. Bords —
  //  n°169 : ACCORDER un acces est l acte le plus lourd de toute l app. »
  //
  //  POURQUOI CE GESTE NE PART PAS SANS ORDRE, ALORS QU IL N EFFACE RIEN.
  //  Il ne detruit pas : il AJOUTE, et c est precisement ce qui le rend
  //  irreversible ici. Trois raisons, chacune suffisante :
  //   ① il SORT DE LA MAISON. Le serveur remet une invitation au SMTP, et un
  //      e-mail part vers une adresse reelle. Une recette de recette n envoie
  //      pas de courrier a quelqu un.
  //   ② il cree un COMPTE dans l Auth du staging, avec un droit d entrer et un
  //      role. La recette ne peut pas le reprendre : la fiche dit elle-meme
  //      qu une adresse deja invitee ne se reinvite jamais, et la seule sortie
  //      serait de SUPPRIMER un compte — un acte que ce lot s interdit.
  //   ③ « chaque ancre se rejoue seule » : chaque rejeu deposerait un compte de
  //      plus, pour toujours, dans le staging de la campagne. Le monde se
  //      salirait a chaque passage du pupitre.
  //
  //  CE QUI EST JOUE : l ecran est atteint et la porte entierement LUE, ce qui
  //  n est pas rien, parce que la fiche promet des choses verifiables sans
  //  cliquer — la section n existe que pour un istAdmin, le selecteur doit
  //  offrir le master ET chacun des roles de Disposition, le hint doit dire de
  //  ne pas reinviter une adresse mais d editer ses roles, et la colonne Status
  //  de la liste des comptes doit savoir dire « ⏳ » (invite), « ✓ » (actif) et
  //  « ⛔ » (desactive). On relit tout cela.
  //
  //  ON NE COMPTE PAS LES PROFILS, ON LES NOMME. La fiche dit « 14 profils +
  //  master » et cette recette en avait fait un seuil (`< 15` → FAIL). L ecran
  //  rend `["master", ...DROLE_ORDER]`, et DROLE_ORDER porte TREIZE codes
  //  depuis le regroupement de l Einsatzleitung (src/lib/roles.js l.13) : le
  //  seuil rougissait a chaque lauf, en accusant l application d un manque qui
  //  n existait pas — 9e faux vert retourne, un critere invente qui rougit
  //  toujours. Le controle porte desormais sur le CONTENU : chaque code
  //  attendu est-il offert ? Un role ajoute ne fait donc rien rougir ; un role
  //  disparu, si.
  //
  //  POUR LE JOUER POUR DE BON : `JOSAN_BE_EINLADEN=1` et
  //  `JOSAN_BE_EINLADEN_EMAIL=<adresse que le pupitre accepte de bruler>`, avec
  //  au choix `JOSAN_BE_EINLADEN_ROLLE=<code>`. Le geste arme exige d abord que
  //  la LISTE DES COMPTES ait ete lue — « Lädt … » ou une cellule d erreur ne
  //  sont pas une liste vide, et croire l adresse neuve serait reinviter —,
  //  refuse « master » comme « chefin » (« voller Zugriff (wie Master) » : ce
  //  serait creer un second maitre de maison), pose l adresse, choisit le role
  //  par la VALEUR de l option (le code, que rien ne traduit), clique
  //  « Einladen », puis relit : la ligne de cette adresse APPARUE dans la
  //  table avec le pictogramme « ⏳ », et la ligne `zugang_eingeladen` au
  //  Verlauf — celle que le n°169 a fait naitre.
  // ------------------------------------------------------------
  "master-einladen": async (page, o) => {
    await anfangLot(page);
    // La demo se lit sur la Diagnose : on y passe d abord, comme les autres
    // ancres, sinon la liste des comptes serait celle du monde de la copie.
    const diag = await aufDiagnose(page, o);
    if (!diag.ok) return { statut: "BLOCKED", lu: diag, grund: diag.grund };

    const nav = await zumSchirm(page, o, SCHIRM.konto);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };

    const lesen = () => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const sections = [...document.querySelectorAll("section.sec")];
      const s = sections.find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔐");
      if (!s) {
        return { schirm_da: sections.length > 0, sigel: sections.map((x) => ohne((x.querySelector(".sec-n") || {}).innerText)), sektion: null };
      }
      const feld = s.querySelector('input[type="email"]');
      const wahl = s.querySelector("select");
      // Audit lot 1 : la Rolle est une JosanWahl (App.jsx l.17490), premiere
      // liste de la rangee `.rowbtns` ; un repere sur la section la vise.
      const jw = wahl ? null : s.querySelector(".rowbtns .jw-knopf");
      document.querySelectorAll("[data-be-ziel=\"team-rollen\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
      s.setAttribute("data-be-ziel", "team-rollen");
      const knopf = [...s.querySelectorAll("button.btn-prim")][0] || null;
      const tabelle = s.querySelector("table.tbl");
      return {
        schirm_da: true,
        sigel: sections.map((x) => ohne((x.querySelector(".sec-n") || {}).innerText)),
        sektion: {
          titel: nu((s.querySelector(".sec-t") || {}).innerText),
          unter: nu((s.querySelector(".sec-sub") || {}).innerText) || null,
          feld: feld ? { platzhalter: feld.placeholder || null, wert: feld.value } : null,
          rollen: wahl ? [...wahl.options].map((op) => ({ wert: op.value, text: nu(op.text) })) : null,
          wahlArt: wahl ? "nativ" : (jw ? "hauswahl" : null),
          gewaehlt: wahl ? wahl.value : (jw ? nu((jw.querySelector(".jw-wert") || {}).innerText) : null),
          knopf: knopf ? { text: nu(knopf.innerText), aus: !!knopf.disabled, klassen: knopf.className } : null,
          hinweise: [...s.querySelectorAll(".hint")].map((h) => nu(h.innerText)).slice(0, 4),
          kopf: tabelle ? [...tabelle.querySelectorAll("thead th")].map((th) => nu(th.innerText)) : null,
          zeilen: tabelle ? [...tabelle.querySelectorAll("tbody tr")].map((tr) => {
            const td = [...tr.querySelectorAll("td")];
            return {
              email: nu((td[0] || {}).innerText),
              rollen: nu((td[1] || {}).innerText),
              status: nu((td[2] || {}).innerText),
            };
          }) : null,
        },
      };
    });

    // Audit lot 1 : sur la JosanWahl, les profils se lisent feuille ouverte,
    // par leur LIBELLE ; le code se retrouve par DROLE_LABEL (roles.js l.42),
    // dont l allemand est la langue du compte de campagne. Un libelle inconnu
    // garde `wert: null` : il ne se compte pas comme un profil offert.
    const lesenVoll = async () => {
      const x = await lesen();
      if (x && x.sektion && !x.sektion.rollen && x.sektion.wahlArt === "hauswahl") {
        const r = await wahlOptionenLesen(page, { innerhalb: "[data-be-ziel=\"team-rollen\"] .rowbtns", index: 0 });
        if (r.ok) {
          x.sektion.rollen = r.optionen.map((op) => ({ wert: ROLLE_VON_LABEL[op.text] || null, text: op.text }));
          x.sektion.gewaehlt = ROLLE_VON_LABEL[x.sektion.gewaehlt] || x.sektion.gewaehlt;
        } else x.sektion.rollen_grund = r.grund;
      }
      return x;
    };
    const da = await warteBis(lesenVoll, (x) => x && x.sektion && x.sektion.feld && x.sektion.rollen, { sekunden: 40, pas: 700 });
    const l = da.letzte;
    if (!l || !l.schirm_da) {
      return { statut: "BLOCKED", lu: l, grund: "l ecran « Mein Konto » (vue konto) n a rendu aucune section : la page n est pas venue" };
    }
    if (!l.sektion) {
      return { statut: "BLOCKED", lu: l,
        grund: `l ecran « Mein Konto » est atteint mais il ne porte aucune section « 🔐 TEAM & ROLLEN » (pictogrammes rendus : ${(l.sigel || []).join(" ")}) : la fiche la donne pour reservee a istAdmin(drole) — master ou chefin —, le compte ouvert ne l est donc pas` };
    }
    const k = l.sektion;
    if (!da.ok || !k.feld || !k.rollen) {
      return { statut: "FAIL", lu: l,
        grund: "la section 🔐 TEAM & ROLLEN est rendue mais elle ne porte pas son champ e-mail et son selecteur de role : la porte que la fiche decrit n est pas la" };
    }
    if (!k.knopf) {
      return { statut: "FAIL", lu: l, grund: "la section 🔐 TEAM & ROLLEN porte le champ et le selecteur mais aucun bouton « Einladen » : la porte est ouverte et sans poignee" };
    }
    // LE SELECTEUR SE JUGE SUR SON CONTENU, JAMAIS SUR UN COMPTE RECOPIE.
    //
    // La fiche annonce « 14 profils + master », et cette recette en faisait un
    // seuil : `rollen.length < 15` → FAIL. L ecran rend
    // `["master", ...DROLE_ORDER]` (App.jsx, section TEAM & ROLLEN) et
    // DROLE_ORDER porte TREIZE codes (src/lib/roles.js l.13, apres le
    // regroupement de l Einsatzleitung) : le selecteur en offre donc quatorze,
    // il est juste, et la phrase de la fiche a vieilli. Le seuil rougissait a
    // chaque lauf, en accusant l application d un manque qui n existe pas — et
    // il rougissait AVANT meme d atteindre le BLOCKED de la porte.
    //
    // On verifie donc ce qui est verifiable : que le master est offert, et
    // qu aucun des roles de Disposition que l app connait ne manque. La liste
    // ci-dessous est celle de `DROLE_ORDER` (src/lib/roles.js l.13), recopiee
    // parce qu une sonde d ecran n importe pas le code de l app ; un role AJOUTE
    // ne fait donc rien rougir, seul un role DISPARU du selecteur le fera.
    const DISPO_ROLLEN = ["chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft",
      "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb"];
    const angeboten = k.rollen.map((r) => r.wert);
    const fehlend = ["master", ...DISPO_ROLLEN].filter((r) => !angeboten.includes(r));
    if (fehlend.length) {
      return { statut: "FAIL", lu: { ...l, rollen_angeboten: angeboten, rollen_fehlend: fehlend },
        grund: `le selecteur de role n offre pas ${fehlend.map((r) => `« ${r} »`).join(", ")} : la porte d invitation ne peut donc pas donner ce ou ces profils, alors que l app les connait (roles.js — master + DROLE_ORDER). Offerts : ${angeboten.join(", ")}` };
    }
    const statusZeichen = (k.zeilen || []).map((z) => z.status).filter(Boolean);

    if (!SCHARF.einladen) {
      return { statut: "BLOCKED", lu: {
        demo: diag.demo, vorgefundene_frage: diag.vorgefundene_frage,
        titel: k.titel, unter: k.unter,
        feld: k.feld,
        rollen: k.rollen.map((r) => r.wert),
        rollen_anzahl: k.rollen.length,
        vorgewaehlt: k.gewaehlt,
        knopf: k.knopf,
        hinweise: k.hinweise,
        konten_kopf: k.kopf,
        konten_anzahl: k.zeilen ? k.zeilen.length : null,
        konten_status: statusZeichen.slice(0, 12),
        wie_scharf_stellen: "JOSAN_BE_EINLADEN=1 et JOSAN_BE_EINLADEN_EMAIL=<adresse> (et, au choix, JOSAN_BE_EINLADEN_ROLLE=<code>)",
      }, grund: `la porte est atteinte et entierement lue (le champ e-mail, les ${k.rollen.length} profils du selecteur — le master et tous les roles de Disposition que l app connait —, le bouton « Einladen », le hint qui interdit de reinviter une adresse, et la colonne Status de la liste des comptes) mais le geste n est PAS pose : inviter fait sortir un e-mail de la maison vers une adresse reelle, cree un compte permanent dans l Auth du staging avec un droit d entrer, et la fiche dit elle-meme qu une adresse deja invitee ne se reinvite jamais — la recette ne pourrait donc ni le reprendre ni le rejouer sans deposer un compte de plus a chaque passage, et le seul retour serait de SUPPRIMER un compte, ce que ce lot s interdit. Le geste complet est ecrit et s arme par JOSAN_BE_EINLADEN=1 avec JOSAN_BE_EINLADEN_EMAIL : c est au pupitre de choisir l adresse qu il accepte de bruler.` };
    }

    // --- Le geste arme -------------------------------------------------
    // 23.09.2026 : branche armee, donc garde d hote avant tout champ rempli.
    const wacheEinladen = stagingWache(page);
    if (!wacheEinladen.ok) return { statut: "BLOCKED", lu: { wache: wacheEinladen }, grund: wacheEinladen.grund };
    if (!SCHARF.einladenEmail) {
      return { statut: "BLOCKED", lu: { rollen: k.rollen.map((r) => r.wert) },
        grund: "JOSAN_BE_EINLADEN=1 est pose mais JOSAN_BE_EINLADEN_EMAIL ne nomme aucune adresse : la recette n invente pas l adresse de quelqu un" };
    }
    const ziel = SCHARF.einladenEmail.toLowerCase();
    // UNE LISTE NON LUE N EST PAS UNE LISTE VIDE.
    //
    // Le garde-fou « cette adresse est-elle deja invitee ? » lisait `k.zeilen`
    // et concluait a l absence des qu il n y trouvait rien. Or `zeilen` vaut
    // `null` tant que `konten === null` — l ecran affiche alors « Lädt … » et
    // la table n existe pas — et, quand la porte des comptes a refuse (401/403),
    // la table ne porte qu UNE ligne : une cellule `colSpan=4` qui contient la
    // PHRASE de l erreur, jamais une adresse (App.jsx, TEAM & ROLLEN). Dans les
    // deux cas la recette croyait l adresse neuve et cliquait « Einladen »,
    // alors que la fiche est formelle : « une meme adresse n est JAMAIS
    // reinvitee deux fois ». On exige donc que la liste ait ETE LUE.
    const zeilen = k.zeilen;
    const echteZeilen = (zeilen || []).filter((z) => /\S+@\S+/.test(z.email || ""));
    if (!zeilen || (zeilen.length && !echteZeilen.length)) {
      return { statut: "BLOCKED", lu: { ziel: SCHARF.einladenEmail, konten_zeilen: zeilen, konten_kopf: k.kopf },
        grund: zeilen
          ? `la liste des comptes ne porte aucune ligne qui ressemble a une adresse — elle dit « ${((zeilen[0] || {}).email || "").slice(0, 160)} » : c est la cellule que l ecran rend quand la porte des comptes a refuse de repondre (lib/kontenFehler.js), pas une liste vide. Sans elle, on ne peut pas savoir si « ${SCHARF.einladenEmail} » a deja ete invitee, et la fiche interdit de reinviter deux fois la meme adresse.`
          : `la liste des comptes n a pas ete rendue (l ecran est encore sur « Lädt … ») : une liste non lue n est pas une liste vide, et sans elle on ne peut pas savoir si « ${SCHARF.einladenEmail} » a deja ete invitee — la fiche interdit de reinviter deux fois la meme adresse.` };
    }
    if (echteZeilen.some((z) => (z.email || "").toLowerCase().indexOf(ziel) >= 0)) {
      return { statut: "BLOCKED", lu: { ziel, konten: echteZeilen.map((z) => z.email) },
        grund: `l adresse « ${SCHARF.einladenEmail} » figure DEJA dans la liste des comptes : la fiche est formelle, une meme adresse n est jamais reinvitee deux fois (l Auth du serveur le refuserait) — il faudrait editer ses roles, pas l inviter` };
    }
    // LE ROLE N EST PAS « LE PREMIER DE LA LISTE ».
    //
    // Le selecteur rend `["master", ...DROLE_ORDER]` : le premier qui n est pas
    // `master` est `chefin`, c est-a-dire « voller Zugriff (wie Master) »
    // (roles.js, DROLE_DESC). La recette creait donc exactement le second
    // maitre de maison que son commentaire disait eviter — avec la paie et le
    // dossier du personnel. On choisit le role le MOINS charge des offerts, ou
    // celui que le pupitre nomme, et `master` comme `chefin` sont refuses.
    const gewuenscht = SCHARF.einladenRolle;
    if (gewuenscht && ROLLE_VERBOTEN.includes(gewuenscht)) {
      return { statut: "BLOCKED", lu: { gewuenscht },
        grund: `JOSAN_BE_EINLADEN_ROLLE demande « ${gewuenscht} » : cette recette n invite ni « master » ni « chefin » (« voller Zugriff (wie Master) »). Creer un second maitre de maison dans le staging de la campagne — avec la paie et le dossier du personnel — n est pas un acte qu une sonde d ecran se donne le droit de poser.` };
    }
    if (gewuenscht && !angeboten.includes(gewuenscht)) {
      return { statut: "BLOCKED", lu: { gewuenscht, rollen_angeboten: angeboten },
        grund: `JOSAN_BE_EINLADEN_ROLLE demande « ${gewuenscht} », que le selecteur n offre pas : il offre ${angeboten.join(", ")}` };
    }
    const rolle = gewuenscht || ROLLE_LEICHT.find((r) => angeboten.includes(r)) || null;
    if (!rolle) {
      return { statut: "BLOCKED", lu: { rollen_angeboten: angeboten, leichte_rollen: ROLLE_LEICHT },
        grund: `aucun des roles legers que cette recette accepte de poser (${ROLLE_LEICHT.join(", ")}) n est offert par le selecteur (${angeboten.join(", ")}), et elle refuse « master » comme « chefin » : le pupitre doit nommer lui-meme le role par JOSAN_BE_EINLADEN_ROLLE` };
    }
    const gesetzt = await page.evaluate(({ email, rolle }) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔐");
      if (!s) return { ok: false, grund: "la section 🔐 a disparu" };
      const f = s.querySelector('input[type="email"]');
      const w = s.querySelector("select");
      const jw = s.querySelector(".rowbtns .jw-knopf");
      if (!f || (!w && !jw)) return { ok: false, grund: "le champ e-mail ou le selecteur de role est absent" };
      const setF = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      f.focus(); setF.call(f, email);
      f.dispatchEvent(new Event("input", { bubbles: true }));
      f.dispatchEvent(new Event("change", { bubbles: true }));
      if (!w) return { ok: true, email: f.value, rolle: null, hauswahl: true };
      const setW = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setW.call(w, rolle);
      w.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, email: f.value, rolle: w.value };
    }, { email: SCHARF.einladenEmail, rolle });
    if (!gesetzt.ok) return { statut: "BLOCKED", lu: { gesetzt }, grund: gesetzt.grund };
    // Audit lot 1 : la Rolle de la maison se pose par son RANG dans la liste
    // lue plus haut, se relit sur le bouton, et sans elle rien ne part.
    if (gesetzt.hauswahl) {
      const rang = k.rollen.findIndex((r) => r.wert === rolle);
      const r = rang < 0 ? { ok: false, grund: `« ${rolle} » n est pas dans la liste lue` }
        : await waehlen(page, null, { innerhalb: "[data-be-ziel=\"team-rollen\"] .rowbtns", index: 0 }, rang, { marke: "team-rolle" });
      if (!r.ok || ROLLE_VON_LABEL[r.text] !== rolle) {
        return { statut: "BLOCKED", lu: { gesetzt, wahl: r },
          grund: `la Rolle « ${rolle} » ne se pose pas dans la liste de l invitation (${r.grund || `relu « ${r.text} »`}) : aucune invitation n est envoyee` };
      }
      gesetzt.rolle = rolle;
      await warten(400);
    }

    const geklickt = await page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔐");
      const b = s && [...s.querySelectorAll("button.btn-prim")][0];
      if (!b) return { ok: false, grund: "le bouton « Einladen » est absent" };
      if (b.disabled) return { ok: false, grund: "le bouton « Einladen » est ferme (un autre geste sur les comptes est en cours)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton « Einladen » n a aucun rectangle a l ecran" };
      b.click();
      return { ok: true, wo: { x: Math.round(r.left), y: Math.round(r.top) } };
    });
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { gesetzt, geklickt }, grund: geklickt.grund };

    const toasts = await toastsSammeln(page, { sekunden: 60, passt: (t) => /Einladung/i.test(t.text) });
    // On mesure l EFFET : la ligne de cette adresse doit APPARAITRE dans la
    // table avec le pictogramme « ⏳ » (invite), que rien ne traduit.
    const erschienen = await warteBis(lesen, (x) => {
      const z = x && x.sektion && x.sektion.zeilen;
      return !!(z && z.some((r) => (r.email || "").toLowerCase().indexOf(ziel) >= 0));
    }, { sekunden: 60, pas: 1500 });
    const zeile = erschienen.ok
      ? erschienen.letzte.sektion.zeilen.find((r) => (r.email || "").toLowerCase().indexOf(ziel) >= 0)
      : null;
    if (!zeile) {
      return { statut: "FAIL", lu: { ziel: SCHARF.einladenEmail, rolle, toasts, konten: erschienen.letzte && erschienen.letzte.sektion ? erschienen.letzte.sektion.zeilen : null },
        grund: `60 s apres le clic sur « Einladen », la liste des comptes ne porte aucune ligne pour « ${SCHARF.einladenEmail} » : la porte admin-accounts n a pas cree l entree, ou la liste n a pas ete relue` };
    }
    if (zeile.status.indexOf("⏳") < 0) {
      return { statut: "FAIL", lu: { ziel: SCHARF.einladenEmail, rolle, toasts, zeile },
        grund: `la ligne de « ${SCHARF.einladenEmail} » est apparue mais son statut est « ${zeile.status} » et non « ⏳ » : la fiche dit que l entree reste "Eingeladen" jusqu a ce que la personne choisisse son mot de passe` };
    }
    const spur = await verlaufSuchen(page, o, CODE.eingeladen);
    await zumSchirm(page, o, SCHIRM.konto);
    if (!spur.ok) {
      return { statut: "FAIL", lu: { ziel: SCHARF.einladenEmail, rolle, toasts, zeile },
        grund: `l invitation est relue dans la liste des comptes mais le Verlauf ne porte aucune ligne « ${CODE.eingeladen} » : c est precisement le manque que le n°169 a corrige — « ACCORDER un acces est l acte le plus lourd de toute l app, il ne laissait aucune trace » — ${spur.grund}` };
    }
    return { statut: "PASS", lu: {
      demo: diag.demo, vorgefundene_frage: diag.vorgefundene_frage,
      ziel: SCHARF.einladenEmail, rolle,
      rollen_angeboten: k.rollen.length,
      toasts,
      zeile,
      verlauf_zahl: spur.zahl, verlauf_zeilen: spur.zeilen,
      gewartet_s: erschienen.gewartet_s,
    } };
  },
};
