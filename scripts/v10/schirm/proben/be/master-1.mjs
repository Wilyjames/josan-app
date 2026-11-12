// ============================================================
//  BLOC BE · master · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S180  master-demo-globale-on  Diagnose › MASTER-SCHALTER › Demo einschalten
//   S180  master-demo-globale-off  Diagnose › MASTER-SCHALTER › Demo AUSSCHALTEN
//   S181  master-werksreset  Diagnose › MASTER-SCHALTER › Werksreset ausführen (Sortie d'usine)
//   S181  master-auto-pruefungen  Diagnose › AUTOMATISCHE PRÜFUNGEN — les onze auto-contrôles
//   S182  master-journal-leeren  Diagnose › FEHLER & BUGS › Journal leeren
//   S182  master-warnungen-bereiche  Diagnose › WARNUNGEN ALLER BEREICHE
//   S182  master-backfill-tables  Diagnose › SYNCHRO › Tables aus KV befüllen (Backfill)
//   S182  master-lese-umschalter  Diagnose › SYNCHRO › Lese-Umschalter (Team) — bascule KV/Tables par domaine
//   S183  master-v2-rollen  Diagnose › SYNCHRO › v2-Rollen simulieren / setzen
//   S183  master-lupe-sentinelle  Diagnose › SYSTEM-LUPE › Sentinelle (Konstate)
// ============================================================
//
//  UN SEUL ECRAN, ET UN SECOND POUR LA PREUVE DURABLE.
//
//  Les dix fonctions vivent toutes sur `DiagnoseView.jsx`, atteint par le
//  groupe « SYSTEM » du menu lateral, entree « System-Health » (App.jsx
//  l.2094, vue `diagnose`). La vue n est routee que si `drole === "master"`
//  (App.jsx l.3441) : sous tout autre profil elle n existe pas, et un ecran
//  introuvable serait un BLOCKED, jamais un FAIL.
//
//  Cet ecran rend, de haut en bas et dans cet ordre :
//   🔎 AUTOMATISCHE PRÜFUNGEN  (les onze auto-controles, §13.2)
//   🎛 MASTER-SCHALTER         (les deux interrupteurs : demo globale, Werksreset)
//   🩺 System-Health / Diagnose (l encadre d ensemble et « ↻ neu prüfen »)
//   🐛 FEHLER & BUGS           (le journal technique, et « Journal leeren »)
//   ⚠️ WARNUNGEN ALLER BEREICHE (les six compteurs d anomalies)
//   💾 Supabase-Speicher · 🔄 Synchronisation / Echtzeit (deux cartes cote a cote ;
//      la seconde porte le Backfill, le Lese-Umschalter et les v2-Rollen)
//   📋 ZUSAMMENFASSUNG FEHLER-JOURNAL
//   👁 SENTINELLE · 🗂 DATEI-INTEGRITÄT · 📬 WARTESCHLANGE (SystemLupe.jsx)
//
//  Le second ecran est « PROTOKOLL › Verlauf (wer hat was getan) » : c est la
//  que se relisent les deux lignes de journal des interrupteurs de demo, et
//  c est la SEULE preuve qui survit au toast. Le champ de recherche
//  (`input.vlf-such`) cherche aussi dans `e.aktion`, c est-a-dire dans le CODE
//  de l action (`demo_global_an`, `demo_global_aus`, `werksreset`) et non dans
//  son libelle traduit (lib/konsequenzen.js l.192-197) : on cherche donc le
//  code, jamais le mot allemand.
//
//  ON VISE LA CLASSE ET LE PICTOGRAMME, JAMAIS LE LIBELLE. Tout le texte de
//  cet ecran passe par `tt()`, et la langue est propre a chaque poste
//  (Wortlaut n°208, `josan:anzeige`) : un profil Chrome laisse en turc rendrait
//  « Demo einschalten » autrement, et une recette accrochee au mot chercherait
//  ce qui n existe plus. Les pictogrammes des `.sec-n` et des boutons d outil
//  (🎛 🔎 🐛 ⚠️ 🔄 📋 👁 🧪 🏭 🔁 🎚 🩺 ✅) ne se traduisent pas, les classes non
//  plus. Les deux interrupteurs du MASTER-SCHALTER se distinguent par le
//  pictogramme de leur ligne : 🧪 pour la demo, 🏭 pour le Werksreset.
//
//  UN STATUT SE LIT DANS SON ETAT, PAS DANS LE LIBELLE DU BOUTON QUI LE
//  PROPOSE. « Demo AUSSCHALTEN » est ce que le bouton PROPOSE quand la demo
//  est ALLUMEE : chercher ce mot pour conclure « la demo est eteinte » serait
//  la faute du 11.09 (le pictogramme du bouton pris pour la pastille). L etat
//  vrai se lit sur la CLASSE du bouton — `btn-mini red` quand la demo tourne
//  (DiagnoseView.jsx l.807-808).
//
//  ET LE BOUTON VOISIN N EST PAS UN SECOND TEMOIN. Le Werksreset ferme
//  (`disabled={busy6||demoAn}`, titre « Erst die Demo ausschalten », l.843)
//  sort du MEME `demoAn` que la classe rouge : les deux mentiraient ensemble.
//  C est un controle de COHERENCE de l ecran, jamais un recoupement, et
//  l en-tete d hier le presentait pour ce qu il n est pas. La seule mesure
//  independante de ce lot est la survie au RECHARGEMENT, qui relit
//  `globalDemoStatus()` cote serveur (App.jsx l.885).
//
//  CE QUE CE LOT ECRIT DANS LE MONDE, ET CE QU IL REFUSE D ECRIRE.
//
//   · `demo-globale-on` / `demo-globale-off` forment une PAIRE, mais AUCUNE
//     des deux ne laisse l etat de la maison au voisin. L allumage photographie
//     tout le monde reel vers l espace `demo:` et leve le drapeau durable
//     `app:demoglobal` ; une fois l allumage PROUVE (le rouge survit au
//     rechargement, donc le drapeau lu est celui du serveur), la MEME fonction
//     rabaisse l interrupteur, et elle ne rend PASS que si la maison est
//     revenue au reel. Quand l extinction echoue, l ancre rend FAIL en disant
//     que le staging est RESTE en demo : c est la seule facon de ne pas faire
//     jouer les trois cents fonctions suivantes dans une copie que la prochaine
//     extinction jettera. Le monde reel n est jamais modifie par cette paire :
//     la photographie est une COPIE PROFONDE (demo/global.js l.155 `tief`), et
//     l espace `demo:` n est lu par personne une fois le drapeau tombe. Pour
//     qu un lauf coupe malgre tout ne laisse pas le staging en demo, TOUTES
//     les autres ancres du lot passent par `echteWeltSichern()` — APRES avoir
//     atteint l ecran Diagnose, jamais avant : le filet lit la carte 🎛, et une
//     carte pas encore rendue lui faisait jurer « le monde etait reel » sans
//     avoir rien mesure. Si le drapeau est encore leve, elles l eteignent ; si
//     elles n y arrivent pas, ou si l etat n a pas pu etre LU, elles rendent
//     BLOCKED plutot qu un vert paye par une copie.
//
//   · `werksreset` ne s execute PAS par defaut, et ce n est pas une timidite :
//     la porte vide les ~54 magasins de `KOMPLETT_LEEREN` (plan, Bestätigungen,
//     LN, Belege, Chats, Protokolle) et `state:monatsabschluss` avec eux — le
//     septembre clos de la campagne se rouvrirait. Le monde des quatorze jours
//     du VT2609 est exactement ce que les quatorze autres profils du bloc BE
//     relisent, et ce sur quoi l oracle ferme au centime. L ancre ouvre donc la
//     porte, LIT tout ce que la boite exige (motif obligatoire, mot a recopier,
//     ce qui reste, ce qui bascule), annule, verifie que rien n a bouge, et rend
//     BLOCKED avec ce motif. Le geste complet est ecrit juste en dessous.
//     24.09.2026, decision de le propriétaire (« Oui, staging seul ») : il ne se joue
//     QUE dans la sequence finale, dernier destructeur avant la restauration
//     de A, arme par les DEUX cles `JOSAN_BE_WERKSRESET=1` et
//     `JOSAN_V10_SCHLUSSSEQUENZ=spielen` que pose be-schluss.mjs, et dans une
//     fenetre ouverte (photo A de la sequence, schluss.beruehrt sans
//     schluss.restauriert) et sous la PHOTO A DES TABLES de la sequence,
//     prise et pas encore rendue (`schlussFensterTor`). Il ne clique pas
//     « ↶ Stand vor letztem Reset » (motif dans `werksresetAnker`) ; les
//     tables serveur, qu aucun ecran ne rend, sont photographiees par le
//     conducteur avant la fenetre et rendues apres la restauration de A,
//     empreintes comparees ; son second temps (`nachlesen`) relit la maison
//     apres la restauration.
//
//   · `lese-umschalter` REPOSE la valeur DEJA en place sur un domaine, au lieu
//     d en changer. Le levier vaut pour le GANZE Team au prochain chargement :
//     passer `planung` sur « tables » sans que le hook « Custom Access Token »
//     soit actif viderait les ecrans de tous les comptes du staging pendant
//     cinq minutes (DiagnoseView.jsx l.966-983), au milieu des autres lots du
//     bloc BE. Reposer « kv » sur un domaine deja en « kv » exerce la porte
//     entiere — la question, le mot UMSTELLEN, l ecriture `app_config.read_from`
//     par l Edge Function `konfig`, la relecture apres rechargement — sans
//     changer une seule lecture pour qui que ce soit.
//
//   · `v2-rollen` joue la simulation (`trocken:true`, aucune ecriture) et ne
//     PASSE a l application que si le pupitre l arme (`JOSAN_BE_V2ROLLEN=1`) :
//     « setzen » change les droits SERVEUR des comptes et demande a chacun de
//     se reconnecter (ou une heure de patience) — au milieu d un lauf ou treize
//     autres profils travaillent, ce serait couper la branche. Quand la
//     simulation ne trouve RIEN a changer (`geaendert === 0`), le bouton
//     « v2-Rollen jetzt setzen » n existe pas, par conception : la fonction est
//     alors jouee en entier, et c est un PASS.
//     24.09.2026 — la decision de le propriétaire (« staging seul », dans la sequence
//     finale) a ete examinee pour « setzen » et NE s y applique pas : ce qu il
//     ecrit est `profiles.rolle`, hors du magasin, que la photo A ne porte pas,
//     et AUCUN geste d ecran ne le repose (admin-accounts ne touche que
//     role/drole/droles, le declencheur profiles_rolle_folgt_drole ne remplit
//     que le vide). Sur le staging du 24.09 (lecture SQL), les 45 comptes
//     actifs portent deja le role que la carte v1→v2 de konfig leur donne (les
//     trois drole sans correspondance, fahrgemeinschaft, projektmanager et
//     unterkunft, sont sautes par la carte) : la simulation rend 0, et l ancre
//     est un PASS sans rien armer — « setzen » sur un plan vide n ecrit rien
//     (konfig/index.ts, la meme boucle sur le meme plan).
//
//   · `backfill` NE PART PAS par defaut, et l en-tete d hier mentait. Sa fiche
//     dit « Idempotent — kann mehrfach laufen », et c est vrai des upserts ;
//     mais la porte ne fait pas QUE des upserts. L Edge Function `backfill`
//     SUPPRIME, pour chaque semaine du plan, les `schichten` de l ancien format
//     (`delete().like("source_key", tag + "_%")`, supabase/functions/backfill/
//     index.ts l.192-196), puis toutes les `schichten` de la semaine qui ne
//     sont plus dans le KV (l.290-296), et REMPLACE les `zuweisungen` de chaque
//     Schicht (l.264). Ce sont des lignes TROUVEES, que la recette n a pas
//     posees, et leur nombre est rendu comme un chiffre de succes
//     (`altFormatBereinigt`). Tant qu aucun domaine ne LIT les tables, rien ne
//     se voit a l ecran — mais « invisible » n est pas « inoffensif ». Hors
//     de la sequence finale, l ancre lit la carte et rend BLOCKED sans
//     cliquer ; armee, elle refuse encore de partir si un seul domaine du
//     Lese-Umschalter est pose sur « tables ».
//     24.09.2026, decision de le propriétaire (« Oui, staging seul », photo A avant et
//     restauration apres) : il ecrit des TABLES que la photo A de l app ne
//     porte pas (des tables de REFERENCE, mitarbeiter, fahrzeuge,
//     fuehrerscheine, fahrzeug_dokumente, le lien profiles.mitarbeiter_uuid,
//     et des lignes de saisie) ; la PHOTO A DES TABLES du conducteur
//     (be_schluss_photo, staging seulement) les rend, a l identique, apres la
//     restauration de A. Il ne se joue donc QUE dans la sequence finale, PREMIER
//     destructeur, arme par les DEUX cles `JOSAN_BE_BACKFILL=1` et
//     `JOSAN_V10_SCHLUSSSEQUENZ=spielen` que pose be-schluss.mjs, derriere la
//     meme porte que la sortie d usine (`schlussFensterTor` : garde d hote
//     avant tout clic, photo A de la sequence, fenetre ouverte, photo A des
//     tables prise et pas rendue). Une cle seule, ou aucune : la porte est lue,
//     rien n est clique, BLOCKED.
//
//   · `journal-leeren` a besoin d une entree dans le journal pour que son
//     bouton existe (`fehler.length>0`, l.876). Le journal n est ni une base ni
//     un magasin : c est un tampon en memoire double d un miroir `localStorage`
//     du NAVIGATEUR (diagnose/errorLog.js), alimente par `window.onerror`. La
//     precondition se fabrique donc a l ecran, au sens strict : on fait naitre
//     un vrai evenement « error » dans la page — TOUJOURS, que le journal soit
//     vide ou non — l app le capte comme elle capterait un vrai bug, et c est
//     SUR NOTRE entree, jamais sur un compte global, que se lit l effacement.
//     Mais ce journal porte aussi les vrais bugs captes pendant les heures de
//     campagne, et « Journal leeren » les emporte TOUS : quand il contient une
//     entree qui n est pas la notre, l ancre la recopie en entier dans `lu` et
//     rend BLOCKED. Le pupitre peut decider de l effacer quand meme, en dernier
//     et en connaissance de cause, par `JOSAN_BE_JOURNAL_LEEREN=1`.
//
//  LES TROIS LECTURES (auto-pruefungen, warnungen-bereiche, lupe-sentinelle)
//  se jouent comme les autres : on atteint l ecran, on relit ce que la fiche
//  annonce, et `lu` porte ce qu on a lu. Chacune porte en plus une mesure que
//  l INACTION ne peut pas satisfaire — un recoupement qu un ecran fige rendrait
//  vrai n est pas un recoupement :
//   · « ↻ neu prüfen » ne se juge plus sur « la section est encore la ». On
//     pose AVANT le clic un temoin que seul le bump peut reveler : le journal
//     technique est relu par `useMemo(() => getFehler(), [bump])`
//     (DiagnoseView.jsx l.286), donc une entree nee apres le dernier rendu
//     n apparait a l ecran QU AU bump. Le temoin absent apres le clic rend
//     BLOCKED — le bump muet et la capture `window.onerror` en panne ne se
//     distinguent pas d ici, et aucun des deux n est un vert. Ce temoin est
//     une ligne marquee `BE-Lauf master Los 1` de plus dans le journal du
//     NAVIGATEUR, rien du serveur n est touche, et `lu` le nomme ;
//   · les six compteurs d anomalies doivent s additionner exactement a ce que
//     la ligne d ensemble annonce (`.dg-gesamt-s`), puisque l ecran jure
//     qu il « n en recalcule aucun » (DiagnoseView.jsx l.9-10) ; et une ligne
//     d ensemble qu on ne sait pas LIRE rend BLOCKED, parce qu un recoupement
//     qu on ne peut pas faire n est pas un recoupement reussi ;
//   · la Sentinelle rend DEUX `.hint` dans son `.sec-b` — le sous-titre
//     (SystemLupe.jsx l.71) puis, s il n y a aucun constat, la phrase du vide
//     (l.98). On les lit SEPAREMENT, et la phrase du vide n est tenue pour lue
//     que si elle n est pas le sous-titre.
//
//  LES NOMBRES SE LISENT EN CHIFFRES, JAMAIS EN MOTS. Les compteurs de cet
//  ecran sont des entiers nus (`{k.anzahl}`), sans separateur de milliers et
//  sans unite : on les prend par `/-?\d+/`. Aucun verdict de ce lot ne repose
//  sur une date lue en toutes lettres — `tsLabel` n ecrit meme AUCUNE date
//  quand elle est celle du jour (elle ne rend que l heure), ce qui est
//  exactement le cas du lauf BE.
// ============================================================
import { readFileSync } from "node:fs";
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
// 24.09.2026 — apres un rechargement : la maison attendue par element, le
// formulaire de connexion releve par la seconde chance d anfang.
import { nachDemNeuladen } from "../_vt2609-gemeinsam.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
// 23.09.2026 — toute branche armee des lots master refuse de jouer hors du staging.
// 24.09.2026 — et la sortie d usine de la sequence finale lit la photo A et le
// fichier d etat de la sequence, le Verlauf exact et l heure de la page.
import { stagingWache, photoAusStand, standLesen, SEPT_MONAT, seitenMinute, logZaehlen, codeZaehlen,
  summenErwartet, summenGleich } from "./_master-gemeinsam.mjs";
// 24.09.2026 — la phase de la sequence finale et le carnet entre ses deux temps
// (convention des lots : JOSAN_V10_SCHLUSSSEQUENZ=spielen|nachlesen).
import { SCHLUSS_PHASE, schlussNotizSchreiben, schlussNotizLesen } from "./_verwaltung-gemeinsam.mjs";
// 24.09.2026 — le panneau de septembre se lit avec les outils de master-4 : une
// seule lecture de lui.
import { lohnMonatOeffnen, abschlussLage, abschlussSummen } from "./master-4.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
/** Les deux ecrans du lot, par leur groupe de menu, leur entree et leur vue. */
const SCHIRM = {
  diagnose: { gruppe: "SYSTEM", eintrag: "System-Health", vue: "diagnose", wurzel: ".diagnose" },
  verlauf: { gruppe: "PROTOKOLL", eintrag: "Verlauf (wer hat was getan)", vue: "verlauf", wurzel: ".vlf-filter" },
};

/** Les pictogrammes qui nomment une section ou une ligne. Ils ne se
 *  traduisent pas ; les titres qu ils accompagnent, si. */
const SEK = {
  pruefungen: "🔎",   // AUTOMATISCHE PRÜFUNGEN
  schalter: "🎛",     // MASTER-SCHALTER
  health: "🩺",       // System-Health / Diagnose (porte « ↻ neu prüfen »)
  fehler: "🐛",       // FEHLER & BUGS (porte « Journal leeren »)
  warnungen: "⚠️",    // WARNUNGEN ALLER BEREICHE
  journal: "📋",      // ZUSAMMENFASSUNG FEHLER-JOURNAL
  lupe: "👁",         // SENTINELLE — KONSTATE
};

/** Les deux lignes du MASTER-SCHALTER, par le pictogramme de leur libelle. */
const ZEILE = { demo: "🧪", werksreset: "🏭" };

/** Les quatre outils de la carte 🔄 Synchronisation, par leur pictogramme. */
const WERKZEUG = {
  backfill: "🔁",     // Tables aus KV befüllen (Phase 1+2)
  umschalter: "🎚",   // Lese-Umschalter (Team) anzeigen
  bereitschaft: "🩺", // Bereitschaft prüfen
  simulieren: "🔎",   // v2-Rollen simulieren
  setzen: "✅",       // v2-Rollen jetzt setzen (n existe que si geaendert>0)
};

/** LA MARQUE DU LOT. Tout ce que ce fichier fait naitre dans le monde la
 *  porte, et c est a elle — jamais a un compte, jamais a un rang — que se
 *  reconnait « ce que la recette a fabrique elle-meme ». Depuis que les boites
 *  des gestes destructeurs exigent un MOTIF, cette marque va aussi dans le
 *  champ du motif : le champ oblige devient une trace, et la trace sert
 *  l idempotence des ancres. */
const MARKE = "BE-Lauf master Los 1";

/** Le message que ce lot fait naitre dans le journal technique : il doit etre
 *  reconnaissable entre mille, et ne ressembler a aucun vrai bug de l
 *  application. Aucun des deux ne porte « sync », « 409 » ni « conflict » —
 *  ces mots-la feraient basculer le controle ⑧ des auto-controles
 *  (diagnose/sammler.js l.136-141) et changeraient ce qu on mesure. */
const TESTFEHLER = `${MARKE} · Probe-Eintrag fuer « Journal leeren »`;
const ZEUGE = (n) => `${MARKE} · Zeuge fuer « neu pruefen » #${n}`;

/** Une ligne du journal technique est-elle NOTRE oeuvre ? */
const istUnsere = (meldung) => String(meldung || "").indexOf(MARKE) >= 0;

/** Le jour JOUE par la campagne (horloge de test VT2609), pas celui de la
 *  machine : c est lui qui datera la trace relue dans le Verlauf. */
const TAG = "07.10.2026";

/** LE MOTIF QUE CE LOT ECRIT DANS UNE BOITE. Il porte la marque du lot, l acte
 *  concerne et le jour joue — de sorte que chaque geste destructeur de cette
 *  recette se reconnaisse ensuite dans le Verlauf et sur les cartes, et qu un
 *  tour suivant retrouve SON propre geste au lieu d en poser un second. */
const GRUND = (was) => `${MARKE} · ${was} · ${TAG} · Nachweis der Funktion`;

/** Les armements du pupitre. Aucun n est arme par defaut, et chacun est nomme
 *  dans le BLOCKED qu il leve. Tous protegent la meme chose : une donnee que
 *  la recette n a pas fabriquee et qu elle n a donc pas le droit de defaire. */
const SCHARF_WERKSRESET = process.env.JOSAN_BE_WERKSRESET === "1";
const SCHARF_V2ROLLEN = process.env.JOSAN_BE_V2ROLLEN === "1";
const SCHARF_BACKFILL = process.env.JOSAN_BE_BACKFILL === "1";
const SCHARF_JOURNAL = process.env.JOSAN_BE_JOURNAL_LEEREN === "1";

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

// ------------------------------------------------------------
//  NAVIGATION ET RECHARGEMENT
// ------------------------------------------------------------
/** Ouvre un des deux ecrans du lot. `naviZu` juge sur le LIBELLE actif, qui
 *  est traduit ; quand il refuse, on relit l etat par `data-view`, le seul nom
 *  unique du menu, avant de conclure que l ecran manque. On attend ensuite la
 *  RACINE de l ecran (le composant est charge paresseusement : une entree
 *  active ne veut pas encore dire un ecran rendu). */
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
  const rendu = await warteBis(() => page.evaluate((s) => !!document.querySelector(s), wurzel),
    (x) => x === true, { sekunden: 40, pas: 500 });
  if (!rendu.ok) return { ok: false, grund: `l entree « ${eintrag} » est active mais la racine « ${wurzel} » n est pas rendue en 40 s` };
  return { ok: true, wo };
}

/** Attend que la page ait fini d ecrire (REZEPTE §7.16), recharge, ramene le
 *  role Administrator si la porte du choix de profil est revenue, et retourne
 *  a l ecran demande. C est LUI qui separe « React affiche » de « le serveur a
 *  garde ». */
//
//  24.09.2026 — CE QUI REVIENT APRES LE RECHARGEMENT SE LIT, IL NE SE DEVINE
//  PAS. Au tour 5, le rechargement de master-journal-leeren est tombe sur le
//  formulaire de connexion : l attente ne connaissait que la barre et « Profil
//  wählen », elle a compte 90 s dans le vide et rendu FAIL — un rouge qui
//  accusait l ecran alors que l ecran n avait rien contredit (le journal etait
//  vide, le toast « Fehler-Journal geleert » lu). `nachDemNeuladen`
//  (_vt2609-gemeinsam.mjs) attend l etat par element (240 s), releve le
//  formulaire par la seconde chance d anfang, et rend `blockiert` quand la
//  session ne revient pas : l ancre rend BLOCKED (`ladeStatut`). Et, comme
//  master-2 depuis le 23.09, on ne recharge plus par-dessus une ecriture en
//  vol : ce serait emporter la trace que le geste vient de poser.
async function neuLaden(page, o, wohin) {
  const schreibungen = await schreibungenAbwarten(page, 150);
  if (schreibungen && schreibungen.ok === false) {
    return { ok: false, blockiert: true, schreibungen,
      grund: `des ecritures sont encore en vol apres ${schreibungen.sekunden} s (window.__josanInFlight = ${schreibungen.inFlight}) : recharger maintenant les emporterait. La page n a PAS ete rechargee ; la relecture cote serveur n a pas pu etre faite.` };
  }
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => null);
  const debout = await nachDemNeuladen(page, o);
  if (!debout.ok) return { ok: false, blockiert: !!debout.blockiert, sitzung: debout.nachgeholt || null, schreibungen, grund: debout.grund };
  await toastsHorchen(page).catch(() => null);
  const nav = await zumSchirm(page, o, wohin);
  if (!nav.ok) return { ok: false, schreibungen, sitzung: debout.nachgeholt || null, grund: `apres rechargement, ${nav.grund}` };
  return { ok: true, schreibungen, ...(debout.nachgeholt ? { sitzung_nachgeholt: debout.nachgeholt } : {}) };
}

/** Le statut que vaut un `neuLaden` rate (meme regle que master-2) : BLOCKED
 *  quand la recette a refuse de recharger ou que la SESSION est tombee — l ecran
 *  n a rien contredit —, FAIL quand la page est revenue et que l ecran manque. */
const ladeStatut = (z) => (z && z.blockiert ? "BLOCKED" : "FAIL");

// ------------------------------------------------------------
//  LES TOASTS — souvent la seule parole d un refus de porte
// ------------------------------------------------------------
/** Arme le collecteur et vide ce qui trainait du geste precedent. */
async function anfangLot(page) {
  await toastsHorchen(page).catch(() => null);
  await toastsHolen(page).catch(() => []);
}

/** Attend un toast qui REPOND a `passt`, et non « un toast quelconque ». Le
 *  tampon etant vide a chaque lecture, tout est accumule : un toast arrive au
 *  premier tour et lu au troisieme serait perdu autrement. */
async function toastsWarten(page, passt, { sekunden = 45, pas = 800 } = {}) {
  const alle = [];
  const t0 = Date.now();
  for (;;) {
    for (const t of await toastsHolen(page).catch(() => [])) alle.push(t);
    const treffer = alle.find(passt);
    const gewartet_s = Math.round((Date.now() - t0) / 100) / 10;
    if (treffer) return { ok: true, treffer, alle, gewartet_s };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, treffer: null, alle, gewartet_s };
    await warten(pas);
  }
}

/** Le toast d un succes de porte : l app les ouvre tous par « ✓ », qui ne se
 *  traduit pas (DiagnoseView.jsx l.362, l.417, l.444). Un toast d erreur porte
 *  `data-typ="err"` et n est jamais pris pour un succes. */
const erfolgToast = (t) => !!t && t.typ !== "err" && /✓/.test(t.text || "");
const fehlerToastP = (t) => !!t && t.typ === "err";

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
 *  Les DEUX champs possibles portent la meme classe `.frage-voll` (le motif et
 *  le mot a recopier) : on les separe par un ATTRIBUT que rien ne traduit —
 *  le champ du mot porte `autocapitalize="characters"` (Bestaetigen.jsx
 *  l.118-124), le champ de motif jamais. Le mot exige se lit dans le
 *  `placeholder` de ce champ : on ne le recopie donc pas en dur. */
const frageLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!b) return null;
  // Le DISCRIMINATEUR, qui ne depend d aucune langue : le champ du mot est
  // TOUJOURS un `input` portant `autocapitalize="characters"` ; le champ du
  // motif est un `textarea`, ou un `input` qui ne porte PAS cet attribut. Dans
  // le DOM le bloc du motif vient toujours avant celui du mot, donc le premier
  // qui passe le filtre est le bon.
  const felder = [...b.querySelectorAll(".frage-voll")];
  const wortFeld = felder.find((x) => x.tagName === "INPUT" && x.getAttribute("autocapitalize") === "characters") || null;
  const eingabeFeld = felder.find((x) => x.tagName === "TEXTAREA" || x.getAttribute("autocapitalize") !== "characters") || null;
  const prim = b.querySelector(".m-actions button.btn-prim");
  return {
    titel: nu((b.querySelector(".modal-h b") || {}).innerText),
    text: nu((b.querySelector(".frage-t") || {}).innerText) || null,
    details: nu((b.querySelector(".frage-det") || {}).innerText) || null,
    hatEingabe: !!eingabeFeld,
    eingabeMehrzeilig: eingabeFeld ? eingabeFeld.tagName === "TEXTAREA" : null,
    // `aria-label` est le libelle traduit : on le RAPPORTE, on ne juge jamais
    // dessus (la maison parle six langues).
    eingabeAria: eingabeFeld ? nu(eingabeFeld.getAttribute("aria-label")) || null : null,
    eingabeWert: eingabeFeld ? nu(eingabeFeld.value) : null,
    eingabeLabel: eingabeFeld ? nu((eingabeFeld.closest(".frage-blk") || {}).innerText).slice(0, 120) : null,
    wort: wortFeld ? nu(wortFeld.getAttribute("placeholder")) : null,
    wortWert: wortFeld ? nu(wortFeld.value) : null,
    primAus: prim ? !!prim.disabled : null,
    primTitel: prim ? nu(prim.title) || null : null,
    knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => ({
      text: nu(x.innerText), klassen: x.className, aus: !!x.disabled, titel: nu(x.title) || null,
    })),
    ganz: nu(b.innerText).slice(0, 700),
  };
});

/** Attend que la boite s ouvre : elle nait d un `await`, jamais a la
 *  milliseconde du clic. */
const frageAbwarten = (page, sekunden = 10) =>
  warteBis(() => frageLesen(page), (f) => !!f, { sekunden, pas: 300 });

/** Pose une valeur dans un champ de la boite en declenchant les evenements
 *  que React ecoute. */
const frageFeldSetzen = (page, wortFeld, wert) => page.evaluate(({ wortFeld, wert }) => {
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!b) return false;
  const felder = [...b.querySelectorAll(".frage-voll")];
  const el = wortFeld
    ? felder.find((x) => x.tagName === "INPUT" && x.getAttribute("autocapitalize") === "characters")
    : felder.find((x) => x.tagName === "TEXTAREA" || x.getAttribute("autocapitalize") !== "characters");
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  el.focus(); setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  // On RELIT le champ : poser une valeur qu un composant controle refuse de
  // garder ressemblerait a un succes, et le bouton resterait ferme sans qu on
  // sache pourquoi.
  return el.value === String(wert);
}, { wortFeld, wert });

/** Confirme la boite ouverte : motif si elle en demande un, mot si elle en
 *  exige un, puis `.m-actions button.btn-prim` — une CLASSE, jamais le
 *  libelle, qui change a chaque geste et se traduit. On mesure l EFFET du
 *  clic : la boite s est-elle refermee ? */
async function frageBestaetigen(page, { grund = null } = {}) {
  const f = await frageLesen(page);
  if (!f) return { ok: false, grund: "aucune boite de question n est ouverte (.frage-box absent)" };
  // LE MOTIF N EST PLUS UNE OPTION. Depuis que les gestes destructeurs de la
  // maison exigent un motif, une boite peut en reclamer un la ou elle n en
  // demandait aucun hier. Refuser faute d avoir recu un `grund` en argument
  // ferait rendre un rouge qui accuserait ce changement a tort : la recette
  // porte donc sa PROPRE reponse, marquee, et ne renonce que si l ecran refuse
  // encore apres l avoir ecrite. Ce texte est en meme temps une TRACE : il se
  // relit ensuite dans le Verlauf et sur les cartes, et c est a lui qu un tour
  // suivant reconnait SON geste au lieu d en poser un second.
  const motiv = grund || GRUND(f.titel || "Bestaetigung");
  if (f.hatEingabe) {
    if (!await frageFeldSetzen(page, false, motiv)) {
      return { ok: false, frage: f, grund: `le champ de motif de la boite « ${f.titel || "sans titre"} » (le ${f.eingabeMehrzeilig ? "textarea" : "input"} .frage-voll sans autocapitalize="characters") n a pas garde la valeur posee` };
    }
    await warten(250);
  }
  if (f.wort) {
    if (!await frageFeldSetzen(page, true, f.wort)) return { ok: false, frage: f, grund: `le champ du mot « ${f.wort} » (input.frage-voll[autocapitalize="characters"]) est introuvable ou n a pas garde la valeur posee` };
    await warten(250);
  }
  // Une boite peut porter LES DEUX champs (Notation, Fuhrpark Fahrzeug) : on
  // relit l etat REEL avant de conclure, plutot que de croire ce qu on vient
  // d ecrire. Si le bouton reste ferme, on le DIT — on ne force jamais un clic
  // sur un bouton `disabled`, et on n appelle pas la porte par-dessus l ecran.
  const nachFuellen = await frageLesen(page);
  if (nachFuellen && nachFuellen.primAus) {
    const leer = [];
    if (nachFuellen.hatEingabe && !nachFuellen.eingabeWert) leer.push("le champ de motif (.frage-voll) est reste vide");
    if (nachFuellen.wort && nachFuellen.wortWert !== nachFuellen.wort) leer.push(`le champ du mot « ${nachFuellen.wort} » ne porte pas le mot exige`);
    return { ok: false, frage: nachFuellen,
      grund: `la boite « ${nachFuellen.titel || "sans titre"} » garde son bouton de confirmation ferme apres que tout ce qu elle demande a ete rempli — titre du bouton : « ${nachFuellen.primTitel || "aucun"} »${leer.length ? ` ; ${leer.join(" ; ")}` : " ; les champs de la boite portent pourtant les valeurs posees"}` };
  }
  const klick = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
    const k = b && b.querySelector(".m-actions button.btn-prim");
    if (!k) return { ok: false, grund: "le bouton de confirmation (.btn-prim) est absent de la boite" };
    if (k.disabled) return { ok: false, grund: `le bouton de confirmation reste ferme : « ${k.title || "sans motif affiche"} »` };
    k.scrollIntoView({ block: "center", behavior: "instant" }); k.click();
    return { ok: true };
  });
  if (!klick.ok) return { ...klick, frage: nachFuellen || f };
  // LA BOITE QUI RESTE OUVERTE N EST PAS UNE CONFIRMATION. Ce `geschlossen`
  // etait calcule et lu par personne : le geste suivant mesurait alors l ecran
  // DERRIERE la modale et rendait un rouge au mauvais motif (« clearFehler n a
  // pas vide la liste », alors que la porte n avait jamais ete franchie). Il
  // fait desormais l issue, et les appelants rendent BLOCKED comme ils le font
  // deja pour tout autre refus de porte.
  const zu = await warteBis(() => frageLesen(page), (x) => !x, { sekunden: 25, pas: 300 });
  return { ok: zu.ok, frage: f, geschlossen: zu.ok,
    grund: zu.ok ? null : "la boite de confirmation est restee ouverte 25 s apres le clic sur .btn-prim : la porte n a pas ete franchie" };
}

/** Deux boites peuvent s enchainer (l avertissement « NICHT bereit » puis la
 *  question du Lese-Umschalter). On confirme la chaine, au plus trois, et on
 *  rend ce que chacune disait. */
async function frageKette(page, { grund = null, hoechstens = 3 } = {}) {
  const gelesen = [];
  for (let i = 0; i < hoechstens; i++) {
    const da = await frageAbwarten(page, i === 0 ? 10 : 3);
    if (!da.ok) break;
    const r = await frageBestaetigen(page, { grund });
    gelesen.push(r.frage || null);
    if (!r.ok) return { ok: false, gelesen, grund: r.grund };
  }
  if (!gelesen.length) return { ok: false, gelesen, grund: "aucune boite de question ne s est ouverte apres le clic" };
  return { ok: true, gelesen };
}

/** Referme une boite restee ouverte : sans ca, le geste suivant tomberait sur
 *  un ecran deja occupe. */
const frageAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  const k = b && (b.querySelector(".m-actions button.btn-ghost") || b.querySelector(".m-x"));
  if (!k) return false;
  k.click();
  return true;
}).catch(() => false);

/** 24.09.2026 — ON NE CONFIRME JAMAIS UNE QUESTION QU ON N A PAS POSEE.
 *
 *  `frageBestaetigen` lit et confirme QUELLE QUE SOIT la boite `.frage-box`
 *  presente a l ecran : elle ne sait pas distinguer la sienne d une boite
 *  laissee par une fonction PRECEDENTE de ce lot, dont le propre
 *  `frageAbbrechen` aurait echoue (plusieurs branches de ce fichier nomment
 *  deja ce risque : « A FERMER A LA MAIN »). C est le chemin exact que
 *  l en-tete de `master-baustellen-waisen` (master-2.mjs) decrit pour ce
 *  meme lot : « l ancre suivante cliquait son propre bouton par-dessus le
 *  voile, une seconde boite s empilait, frageLesen rendait la PREMIERE
 *  [...] et une confirmation armee aurait [...] lance le nettoyage des
 *  chantiers a la place du vidage des protocoles ». Sur ce lot, la meme
 *  boite pourrait tout aussi bien etre celle du WERKSRESET : le motif de
 *  « Fehler-Journal leeren » s ecrirait alors dans la question qui efface
 *  le monde de la campagne. `master-3.mjs` a ce garde (`keineModaleOffen`)
 *  depuis la meme decouverte ; on le pose ici pour les portes de ce lot qui
 *  ouvrent une boite (Werksreset, Journal leeren, Backfill, Lese-Umschalter,
 *  v2-Rollen).
 *
 *  Rend `{ ok:true }` quand l ecran est libre. Sinon, la boite etrangere est
 *  ANNULEE (jamais confirmee) et l appelant rend BLOCKED en la nommant. */
async function keineModaleOffen(page) {
  const m = await frageLesen(page);
  if (!m) return { ok: true };
  await frageAbbrechen(page);
  const zu = await warteBis(() => frageLesen(page), (x) => !x, { sekunden: 10, pas: 300 });
  return { ok: false, gelesen: m,
    grund: `une boite de decision etait DEJA ouverte a l arrivee de cette fonction : « ${m.titel || "sans titre"}`
      + ` / ${(m.text || "").slice(0, 160)} »` + (m.wort ? ` (mot exige : ${m.wort})` : "")
      + `. Elle vient d une fonction precedente de ce lot. ${zu.ok ? "Elle a ete ANNULEE et rien n a ete ecrit."
        : "Elle n a PAS pu etre fermee : A FERMER A LA MAIN avant de rejouer."}`
      + " Cette fonction ne joue pas : confirmer une question qu on n a pas posee est le chemin par lequel ce lot a"
      + " failli confondre deux portes destructrices (voir l en-tete de master-baustellen-waisen, master-2.mjs)." };
}

// ------------------------------------------------------------
//  LECTURE DES SECTIONS DE L ECRAN DIAGNOSE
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
    aktionen: [...s.querySelectorAll(".sec-act button")].map((b) => ({ text: nu(b.innerText), klassen: b.className, aus: !!b.disabled })),
    leer: !!s.querySelector(".sec-b .empty"),
    text: nu(s.innerText).slice(0, 1200),
  };
}, sigel);

/** Clique un bouton du `.sec-act` d une section (par exemple « ↻ neu prüfen »
 *  ou « Journal leeren »). On vise la section par son pictogramme, et le
 *  bouton par son rang : son libelle est traduit. */
const sektionAktion = (page, sigel, nth = 0) => page.evaluate(({ sigel, nth }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return { ok: false, grund: `aucune section « ${sigel} » sur l ecran` };
  const b = [...s.querySelectorAll(".sec-act button")][nth];
  if (!b) return { ok: false, grund: `la section « ${sigel} » ne porte aucun bouton d action de rang ${nth}` };
  if (b.disabled) return { ok: false, grund: `le bouton « ${nu(b.innerText)} » est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: nu(b.innerText), klassen: b.className };
}, { sigel, nth });

// ------------------------------------------------------------
//  LE MASTER-SCHALTER (les deux interrupteurs)
// ------------------------------------------------------------
/** Les deux lignes de la carte 🎛, avec l etat REEL de chaque bouton.
 *  `demo.rot` est l etat de la demo globale : la classe, jamais le libelle. */
const schalterLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🎛");
  if (!s) return null;
  const zeilen = [...s.querySelectorAll(".drow")].map((r) => {
    const b = r.querySelector("button");
    return {
      marke: nu((r.querySelector(".b") || {}).innerText),
      erklaerung: nu((r.querySelector(".grow") || {}).innerText).slice(0, 300),
      knopf: b ? {
        text: nu(b.innerText), klassen: b.className, rot: b.classList.contains("red"),
        aus: !!b.disabled, titel: nu(b.title) || null,
      } : null,
    };
  });
  const finde = (sigel) => zeilen.find((z) => z.marke.indexOf(sigel) >= 0) || null;
  return { titel: nu((s.querySelector(".sec-t") || {}).innerText), zeilen: zeilen.length,
    demo: finde("🧪"), werksreset: finde("🏭") };
});

/** Clique le bouton d une ligne du MASTER-SCHALTER. Un bouton FERME n est pas
 *  clique : on rend son titre, qui DIT pourquoi il est ferme. */
const schalterKlickenJetzt = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🎛");
  if (!s) return { ok: false, grund: "la carte « MASTER-SCHALTER » (🎛) n est pas sur l ecran" };
  const r = [...s.querySelectorAll(".drow")].find((x) => nu((x.querySelector(".b") || {}).innerText).indexOf(sigel) >= 0);
  if (!r) return { ok: false, grund: `la carte 🎛 ne porte aucune ligne « ${sigel} »` };
  const b = r.querySelector("button");
  if (!b) return { ok: false, grund: `la ligne « ${sigel} » ne porte aucun bouton` };
  if (b.disabled) return { ok: false, grund: `le bouton « ${nu(b.innerText)} » est ferme : « ${nu(b.title) || "sans motif affiche"} »`, titel: nu(b.title) || null };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const vor = b.getBoundingClientRect();
  b.click();
  return { ok: true, text: nu(b.innerText), klassen: b.className,
    wo: { x: Math.round(vor.left), y: Math.round(vor.top), b: Math.round(vor.width), h: Math.round(vor.height) } };
}, sigel);

// ------------------------------------------------------------
//  24.09.2026 — UN BOUTON FERME SANS MOTIF EST UN BOUTON OCCUPE.
//
//  MESURE (tour 5, BEWEIS-BE-master.jsonl, 02:28:20Z) : master-demo-globale-on
//  rend PASS et relit, apres son extinction de fin d ancre, « Demo
//  einschalten » FERME et le Werksreset FERME, tous deux SANS titre
//  (`demo_knopf_am_ende.aus: true`). Les deux ancres suivantes ont alors rendu
//  BLOCKED « ferme : sans motif affiche » en quelques millisecondes.
//  L ecran dit pourquoi, et ce n est pas un refus : les deux boutons portent
//  `disabled={busy6}` et `disabled={busy6||demoAn}` (DiagnoseView.jsx l.890 et
//  l.926), le titre « Erst die Demo ausschalten » n existe que si la demo
//  tourne, et `busy6` ne retombe qu a la FIN de `demoSchalten` (l.788-816),
//  c est-a-dire quand `globalDemoDeaktivieren` a rendu la main — apres
//  l ecriture durable, la baisse du drapeau local ET la ligne de Verlauf
//  `demo_global_aus` (`logEreignis`, demo/global.js l.192-232). La classe
//  rouge tombe des `setGlobalDemo(false)`, AVANT la ligne de Verlauf : « la
//  demo est eteinte » et « le bouton est libre » sont deux faits distincts.
//
//  ON ATTEND DONC LE FAIT : un bouton ferme SANS titre est relu jusqu a ce
//  qu il s ouvre ou qu il DISE un motif, 240 s au plus. Un bouton ferme AVEC
//  un titre est un refus de l ecran, rendu tout de suite comme avant. Au bout
//  des 240 s, le motif nomme `busy6` : une bascule qui ne rend jamais la main
//  n est plus un chargement, c est un constat a presenter a le propriétaire.
// ------------------------------------------------------------
const SCHALTER_WARTE_S = 240;
async function schalterFreiWarten(page, sigel, sekunden = SCHALTER_WARTE_S) {
  const zeile = sigel === ZEILE.werksreset ? "werksreset" : "demo";
  // Une carte ou une ligne ABSENTE n est pas un bouton occupe : on n attend
  // pas, le clic dira ce qui manque (comme avant).
  const w = await warteBis(() => schalterLesen(page), (s) => {
    const k = s && s[zeile] && s[zeile].knopf;
    return !k || !k.aus || !!k.titel;
  }, { sekunden, pas: 1000 });
  const k = w.letzte && w.letzte[zeile] ? w.letzte[zeile].knopf : null;
  return { ok: w.ok && !!k && !k.aus, knopf: k, gewartet_s: w.gewartet_s, gesagt: !!(k && k.aus && k.titel) };
}
async function schalterKlicken(page, sigel) {
  const frei = await schalterFreiWarten(page, sigel);
  const k = await schalterKlickenJetzt(page, sigel);
  if (k.ok || k.titel || frei.gesagt) return frei.gewartet_s >= 1 ? { ...k, busy_gewartet_s: frei.gewartet_s } : k;
  return { ...k, busy_gewartet_s: frei.gewartet_s,
    grund: `${k.grund} pendant ${frei.gewartet_s} s : le bouton est reste ferme SANS titre, c est-a-dire occupe (busy6, DiagnoseView.jsx l.788, l.890, l.926) — la bascule precedente de la carte 🎛 (globalDemoAktivieren / globalDemoDeaktivieren, demo/global.js) n a pas rendu la main` };
}

/** L etat de la demo globale, en une lecture. */
async function demoZustand(page) {
  const s = await schalterLesen(page);
  if (!s || !s.demo || !s.demo.knopf) return { da: false, an: null, schalter: s };
  return { da: true, an: !!s.demo.knopf.rot, schalter: s };
}

/** LE FILET DU LOT, ET IL NE SE POSE QU UNE FOIS L ECRAN ATTEINT. Toute ancre
 *  autre que l allumage passe par la : si un lauf coupe alors que la demo
 *  tourne, le staging resterait dans la copie, et tout ce que les autres
 *  profils y ecriraient serait perdu a l extinction suivante.
 *
 *  L ABSENCE DE MESURE N EST PAS UNE MESURE. Appele avant `zumSchirm`, ce
 *  filet lisait une carte 🎛 qui n etait pas rendue, rendait `{noetig:false}`
 *  et faisait ecrire aux sept lectures `heil_noetig: false` — l affirmation
 *  explicite « le monde etait reel », sur un fait que personne n avait lu. Il
 *  distingue donc trois etats : mesure et rien a faire, mesure et rattrape,
 *  PAS MESURE. Le troisieme se dit, et bloque. */
async function echteWeltSichern(page, o) {
  const sicht = await warteBis(() => demoZustand(page), (x) => x && x.da, { sekunden: 12, pas: 500 });
  const z = sicht.letzte;
  if (!sicht.ok || !z || !z.da) {
    return { gemessen: false, noetig: null, ungemessen: true,
      grund: "la carte « MASTER-SCHALTER » (🎛) n est pas rendue : l etat de la demo globale n a pas pu etre lu" };
  }
  if (!z.an) return { gemessen: true, noetig: false, demo_war_an: false };
  const k = await schalterKlicken(page, ZEILE.demo);
  if (!k.ok) return { gemessen: true, noetig: true, ok: false, demo_war_an: true, grund: k.grund };
  const aus = await warteBis(() => demoZustand(page), (x) => x && x.da && x.an === false, { sekunden: 180, pas: 1000 });
  return { gemessen: true, noetig: true, ok: aus.ok, demo_war_an: true, gewartet_s: aus.gewartet_s,
    grund: aus.ok ? null : "la demo globale etait encore allumee et n a pas pu etre eteinte" };
}

/** Le filet, joue APRES la navigation, et son verdict. Rend `{ heil,
 *  blockiert }` : quand `blockiert` n est pas nul, c est l objet a rendre tel
 *  quel — on ne joue pas une fonction dans une copie, et on ne jure pas non
 *  plus qu on etait dans le reel quand on ne l a pas lu. */
async function heilOderBlockiert(page, o) {
  const heil = await echteWeltSichern(page, o);
  if (!heil.gemessen) {
    return { heil, blockiert: { statut: "BLOCKED", lu: { heil },
      grund: `${heil.grund} : rien ne dit si cet ecran montre le monde reel ou la copie « demo: », et une lecture dont on ignore le monde ne prouve rien` } };
  }
  if (heil.noetig && !heil.ok) {
    return { heil, blockiert: { statut: "BLOCKED", lu: { heil },
      grund: `la demo globale tournait au debut de cette ancre et n a pas pu etre eteinte (${heil.grund}) : tout ce qui serait lu ou ecrit ici partirait dans la copie « demo: »` } };
  }
  return { heil, blockiert: null };
}

// ------------------------------------------------------------
//  LA CARTE 🔄 SYNCHRONISATION (Backfill, Lese-Umschalter, v2-Rollen)
// ------------------------------------------------------------
/** Tout ce que la carte 🔄 rend : ses lignes clef/valeur, ses boutons
 *  d outil, ses blocs `.dg-mono` (dans l ordre du DOM) et les lignes du
 *  Lese-Umschalter avec le domaine et l etat de ses deux boutons. */
const synchroLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const karte = [...document.querySelectorAll(".dg-card")]
    .find((c) => ohne((c.querySelector(".dg-card-ic") || {}).innerText) === "🔄");
  if (!karte) return null;
  return {
    titel: nu((karte.querySelector(".dg-card-t") || {}).innerText),
    wert: nu((karte.querySelector(".dg-card-v") || {}).innerText) || null,
    kv: [...karte.querySelectorAll(".dg-kv")].map((x) => nu(x.innerText)),
    werkzeuge: [...karte.querySelectorAll(".dg-tools button")].map((b) => ({
      text: nu(b.innerText), aus: !!b.disabled, klassen: b.className })),
    mono: [...karte.querySelectorAll(".dg-mono")].map((x) => ({ text: nu(x.innerText).slice(0, 700), klassen: x.className })),
    bereiche: [...karte.querySelectorAll(".dg-bereit")].map((r) => {
      const kn = [...r.querySelectorAll("button")];
      return {
        domain: nu((r.querySelector(".dg-mono-k") || {}).innerText),
        knoepfe: kn.map((b) => ({ text: nu(b.innerText), an: b.classList.contains("dg-an"), aus: !!b.disabled })),
        gewaehlt: kn.findIndex((b) => b.classList.contains("dg-an")),
      };
    }),
  };
});

/** Clique un outil de la carte 🔄 par le PICTOGRAMME qui ouvre son libelle. */
const werkzeugKlicken = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const karte = [...document.querySelectorAll(".dg-card")]
    .find((c) => ohne((c.querySelector(".dg-card-ic") || {}).innerText) === "🔄");
  if (!karte) return { ok: false, grund: "la carte « Synchronisation / Echtzeit » (🔄) n est pas sur l ecran" };
  const b = [...karte.querySelectorAll(".dg-tools button")].find((x) => ohne(x.innerText).indexOf(ohne(sigel)) === 0);
  if (!b) return { ok: false, grund: `aucun outil « ${sigel} » dans la carte 🔄`,
    da: [...karte.querySelectorAll(".dg-tools button")].map((x) => nu(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `l outil « ${nu(b.innerText)} » est ferme (un autre geste de la carte est en cours)` };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: nu(b.innerText) };
}, sigel);

/** Clique le bouton de rang `nth` (0 = KV, 1 = Tables) de la ligne d un
 *  domaine du Lese-Umschalter. L ordre du DOM ne se traduit pas ; les deux
 *  libelles, si. */
const umschalterKlicken = (page, domain, nth) => page.evaluate(({ domain, nth }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const r = [...document.querySelectorAll(".dg-bereit")]
    .find((x) => nu((x.querySelector(".dg-mono-k") || {}).innerText) === domain);
  if (!r) return { ok: false, grund: `aucune ligne « ${domain} » dans le Lese-Umschalter` };
  const b = [...r.querySelectorAll("button")][nth];
  if (!b) return { ok: false, grund: `la ligne « ${domain} » ne porte pas de bouton de rang ${nth}` };
  if (b.disabled) return { ok: false, grund: `le bouton « ${nu(b.innerText)} » de « ${domain} » est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: nu(b.innerText), schon_an: b.classList.contains("dg-an") };
}, { domain, nth });

// ------------------------------------------------------------
//  LE VERLAUF — la preuve qui survit au toast
// ------------------------------------------------------------
/** Pose une valeur dans le champ de recherche du Verlauf. */
const verlaufFeldSetzen = (page, q) => page.evaluate((q) => {
  const el = document.querySelector("input.vlf-such");
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  el.focus(); setter.call(el, q);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, q);

/** Ce que la liste du Verlauf rend a cet instant. */
const verlaufLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return {
    zahl: nu((document.querySelector(".vlf-zahl") || {}).innerText),
    leer: !document.querySelector(".vlf-e"),
    zeilen: [...document.querySelectorAll(".vlf-e")].slice(0, 12).map((e) => ({
      aktion: nu((e.querySelector(".vlf-akt") || {}).innerText),
      zeit: nu((e.querySelector(".vlf-zeit") || {}).innerText),
      bereich: nu((e.querySelector(".vlf-dom") || {}).innerText),
      ganz: nu(e.innerText).slice(0, 220),
    })),
  };
});

/** OUVRIR LE VERLAUF, ET PROUVER QUE SA RECHERCHE COMMANDE LA LISTE.
 *
 *  « La liste rend au moins une ligne » etait vrai AVANT le geste : c est le
 *  premier defaut de forme du 12.09 (une relecture qui aurait ete vraie sans
 *  le fait cherche). Et la valeur posee dans un `input` CONTROLE par React ne
 *  se relit pas pour se prouver — un champ qui n aurait pas pris la frappe
 *  garderait quand meme le texte a l ecran. On pose donc d abord un mot que
 *  RIEN ne peut porter : la liste doit tomber a zero. C est ce temoin negatif,
 *  et lui seul, qui autorise a conclure quoi que ce soit du temoin positif. */
async function verlaufOeffnen(page, o) {
  const nav = await zumSchirm(page, o, SCHIRM.verlauf);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const unsinn = `zzz-${MARKE.replace(/\s+/g, "-")}-${Date.now()}`;
  if (!await verlaufFeldSetzen(page, unsinn)) {
    return { ok: false, grund: "le champ de recherche du Verlauf (input.vlf-such) est introuvable" };
  }
  const leer = await warteBis(() => verlaufLesen(page), (x) => x && x.zeilen.length === 0, { sekunden: 20, pas: 600 });
  if (!leer.ok) {
    return { ok: false, gegenprobe: leer.letzte,
      grund: `le champ de recherche ne commande pas la liste du Verlauf : « ${unsinn} », que rien ne peut porter, laisse ${leer.letzte ? leer.letzte.zeilen.length : "?"} ligne(s) a l ecran — aucune lecture de ce journal ne peut servir de preuve` };
  }
  return { ok: true, gegenprobe: { wort: unsinn, zahl: leer.letzte.zahl, zeilen: 0 } };
}

/** Cherche un CODE d action (jamais un libelle traduit : `.vlf-akt` ne rend
 *  que `aktionLabel(e.aktion)`, mais le filtre, lui, lit `e.aktion` —
 *  lib/konsequenzen.js l.191-196) et rend les lignes lues. */
async function verlaufFrage(page, code) {
  if (!await verlaufFeldSetzen(page, code)) {
    return { ok: false, grund: "le champ de recherche du Verlauf (input.vlf-such) est introuvable" };
  }
  const da = await warteBis(() => verlaufLesen(page), (x) => x && x.zeilen.length > 0, { sekunden: 20, pas: 700 });
  return { ok: da.ok, code, ...da.letzte, gewartet_s: da.gewartet_s,
    grund: da.ok ? null : `aucune ligne de Verlauf pour « ${code} » en 20 s` };
}

/** Le Verlauf ouvert, son temoin negatif pose, et une recherche. */
async function verlaufSuchen(page, o, code) {
  const auf = await verlaufOeffnen(page, o);
  if (!auf.ok) return { ok: false, gegenprobe: auf.gegenprobe || null, grund: auf.grund };
  const r = await verlaufFrage(page, code);
  return { ...r, gegenprobe: auf.gegenprobe };
}

// ------------------------------------------------------------
//  LECTURES CHIFFREES
// ------------------------------------------------------------
/** Les nombres d une chaine, dans l ordre. Les compteurs de cet ecran sont des
 *  entiers nus : ni separateur de milliers, ni unite collee. */
const zahlen = (t) => (String(t || "").match(/-?\d+(?:[.,]\d+)?/g) || []).map((x) => Number(x.replace(",", ".")));

// ------------------------------------------------------------
//  24.09.2026 — LA SORTIE D USINE DANS LA SEQUENCE FINALE.
//
//  LA DECISION. le propriétaire, 24.09, dans le chat : « Oui, staging seul », dans la
//  sequence finale, photo A avant et restauration apres, jamais en
//  production. Le conducteur (be-schluss.mjs, regle D) place `master-werksreset`
//  en DERNIER destructeur, juste avant restaurer A ×2, et rejoue sa porte
//  devant lui (hote, photo A, restauration planifiee, photo A des tables en
//  base, prise et pas rendue).
//
//  CE QUE LA SORTIE D USINE ECRIT, ET CE QUI LE REND (demo/global.js,
//  `werksReset`, et la migration k4d) :
//   · le MAGASIN — les magasins de KOMPLETT_LEEREN (dont state:monatsabschluss :
//     septembre se rouvre), les magasins mixtes, le plan, les binaires file: et
//     chat:konv:. Tous sont dans BACKUP_KEYS ou emportes par `sammleBackup`
//     (banc interaktion.backup-portee) : la restauration de A les rend ;
//   · les TABLES — `werksreset_tabellen` veut SUPPRIMER les lignes des tables
//     de classe « betrieb » et remettre a zero le consomme d urlaub_konto. Sur
//     le staging du 24.09 (definition en service relue en SQL, lecture seule),
//     elle S ARRETE EN ENTIER avant d avoir rien supprime : ma_konto_bewegungen
//     (classe « betrieb ») porte une ligne, son declencheur BEFORE DELETE
//     trg_00_unveraenderlich leve 42501, et la boucle n attrape que
//     foreign_key_violation ; l appel entier est annule. `werksReset` avale
//     cet echec (`tabellen.fehler`, marque de divergence) et va au bout. La
//     photo A, telechargee, ne porte aucune reference de tables : ce n est pas
//     elle qui les protege. Depuis le 24.09 c est la PHOTO A DES TABLES du
//     conducteur (be_schluss_photo, staging seulement) : prise juste apres la
//     photo A, rendue apres la restauration de A (declencheurs a l ecart,
//     parents d abord, identites gardees, clefs verifiees), empreintes
//     comparees ; un ecart est une ALARME TABLES (code 5). Le compte
//     `betriebsdaten_zaehlen()` d avant et d apres l etape va au journal : il
//     dit si l arret en 42501 a encore eu lieu ;
//   · ce qui RESTE, et c est la meme famille que les destructeurs deja admis :
//     la photo `backup:werksreset:latest` (un point de retour automatique,
//     comme `backup:admin_reset:latest`), la photo serveur des tables (tables
//     `sicherungen` et `sicherung_tabellen`, classe « system »), la cloche a la
//     chefin, et l espace `demo:` vide (neutre : `demoWeltFotografieren`
//     commence par le vider a chaque allumage).
//
//  POURQUOI LA RECETTE NE CLIQUE PAS « ↶ Stand vor letztem Reset ». Ce retour
//  (`letztesResetBackupWiederherstellen`) rend le magasin, que la restauration
//  de A rend deja, et redemande les tables a `wiederherstellung_tabellen`. Or
//  cette fonction, relue en service le 24.09 : (1) s arrete sur le staging
//  pour la meme raison que la sortie d usine, elle ne rendrait donc rien ;
//  (2) si elle atteignait les tables, elle SUPPRIMERAIT aussi la classe
//  « gemischt », que la sortie d usine ne vide pas, puis reinsererait par
//  `select *`, dans l ordre alphabetique, sous `exception when others` :
//  event_log (identite ALWAYS), les tables a colonne generee et chaque table
//  enfant triee avant son parent seraient perdues sans bandeau, et les
//  declencheurs d insertion (« Neue Schicht », verbuchung) sonneraient.
//  Cliquer n apporte donc rien aujourd hui et abimerait les tables le jour ou
//  il porterait. Le retour fidele des tables est la photo A des tables du
//  conducteur, pas un geste de recette.
//
//  CE QUI NE SE LIT PAS A L ECRAN, et on le dit : aucun ecran ne rend
//  `betriebsdaten_zaehlen()`, et le toast de la sortie d usine ne dit rien des
//  tables (DiagnoseView `resetStarten` ignore `r.tabellen`). Aucun verdict de
//  cette recette ne parle donc des tables (`tabellen: null`) : le conducteur
//  les rend et les compare, hors ecran.
// ------------------------------------------------------------
const WERKSRESET = "master-werksreset";
/** Les deux cles, ensemble : l armement du pupitre ET la phase de la sequence
 *  finale que seul le conducteur pose. Une variable oubliee dans un shell
 *  n arme jamais la sortie d usine a elle seule. */
const WERKSRESET_ARMIERT = SCHARF_WERKSRESET && SCHLUSS_PHASE === "spielen";
/** Le backfill, meme regle (24.09) : les deux cles ensemble, jamais une seule. */
const BACKFILL = "master-backfill-tables";
const BACKFILL_ARMIERT = SCHARF_BACKFILL && SCHLUSS_PHASE === "spielen";
/** Ce que chaque ligne armee dit des tables serveur : rien, et pourquoi. */
const TABELLEN_GRUND = "non lisibles a l ecran (aucun ecran ne rend betriebsdaten_zaehlen, le toast ignore r.tabellen) : "
  + "le conducteur les photographie avant la fenetre et les rend apres la restauration de A, empreintes comparees (be-schluss.mjs, regle D, be_schluss_photo)";

/** LA PORTE D UN DESTRUCTEUR DE TABLES DANS LA SEQUENCE FINALE (sortie
 *  d usine, backfill), avant TOUT clic, meme celui du menu : ① la garde
 *  d hote ; ② la photo A de la sequence, intacte sur le disque, celle que le
 *  fichier d etat nomme (schluss.photo_sha) ; ③ la fenetre ouverte (le
 *  conducteur pose `beruehrt: true` avant le premier geste qui ecrit et
 *  `restauriert: true` apres la restauration : un be-lauf lance a la main
 *  apres une sequence terminee porterait encore la photo A et les deux cles,
 *  mais aucune restauration de A ne le suivrait) ; ④ la PHOTO A DES TABLES de
 *  CETTE sequence, prise et pas encore rendue (schluss.tabellen_photo, meme
 *  lauf, schluss.tabellen_zurueck pas vrai) : sans elle rien ne rendrait les
 *  tables. Une seule manque : rien n est touche. Rend { ok, photoA, stand0 }
 *  ou { ok: false, lu, grund }. */
function schlussFensterTor(page, anker) {
  const wache = stagingWache(page);
  const refus = (lu, warum) => ({ ok: false, lu: { schluss: { phase: SCHLUSS_PHASE, ...lu } },
    grund: `${anker} · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ${warum}` });
  if (!wache.ok) return refus({ wache }, wache.grund);
  const photoA = photoAusStand({ fuerZerstoerung: true });
  const stand0 = standLesen() || {};
  const sch = stand0.schluss || {};
  const derSequenz = !!(sch.photo_sha && photoA.ok && sch.photo_sha === photoA.sha);
  if (!photoA.ok || !derSequenz) {
    return refus({ photo: photoA.ok ? photoA.sha : photoA.grund, sequenz: stand0.schluss || null },
      photoA.ok ? "la photo A n est pas celle de cette sequence (schluss.photo_sha)" : `pas de filet pour un destructeur : ${photoA.grund}`);
  }
  const fenster = sch.beruehrt === true && sch.restauriert === false;
  if (!fenster) {
    return refus({ sequenz: stand0.schluss || null },
      "hors d une fenetre ouverte de la sequence finale (le fichier d etat ne dit pas schluss.beruehrt vrai et schluss.restauriert faux) : la restauration de A n est pas planifiee derriere ce geste");
  }
  const tp = sch.tabellen_photo;
  const tabellen = !!(tp && tp.ok === true && tp.photo_id && tp.lauf && tp.lauf === sch.lauf && sch.tabellen_zurueck !== true);
  if (!tabellen) {
    return refus({ tabellen_photo: tp || null, tabellen_zurueck: sch.tabellen_zurueck ?? null },
      "pas de photo A des tables de cette sequence, prise et pas encore rendue (schluss.tabellen_photo) : rien ne rendrait les tables que ce geste ecrit");
  }
  return { ok: true, photoA, stand0 };
}

/** La carte « 💾 Supabase-Speicher » (StatusKarte, DiagnoseView.jsx) : quand
 *  `app_speicher_statistik()` a repondu, six lignes serveur, puis trois
 *  lignes locales, toujours dans cet ordre (les libelles se traduisent, le
 *  rang non). `server` faux : le serveur n a pas repondu (« Nicht
 *  verfügbar ») ou pas encore. */
const speicherKarteLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const karte = [...document.querySelectorAll(".dg-card")]
    .find((c) => ohne((c.querySelector(".dg-card-ic") || {}).innerText) === "💾");
  if (!karte) return null;
  const kv = [...karte.querySelectorAll(".dg-kv")].map((x) => ({ text: nu(x.innerText), wert: nu((x.querySelector("b") || {}).innerText) }));
  const zahl = (t) => { const m = /-?\d+/.exec(String(t || "")); return m ? Number(m[0]) : null; };
  const server = kv.length >= 9;
  return {
    wert: nu((karte.querySelector(".dg-card-v") || {}).innerText), server, zeilen: kv.map((k) => k.text),
    dokumente: server ? zahl(kv[0].wert) : null,
    dateiindex: server ? zahl(kv[2].wert) : null,
    app_state: server ? kv[4].wert : null,
    app_state_eintraege: server ? zahl(kv[4].wert) : null,
  };
});
/** Les compteurs du serveur, ou `null` quand ils ne sont pas rendus en 45 s :
 *  un compteur absent ne se compare a rien (il n est pas un zero). */
const speicherWarten = async (page) => {
  const w = await warteBis(() => speicherKarteLesen(page), (s) => !!s && s.server, { sekunden: 45, pas: 900 });
  return w.ok ? w.letzte : null;
};

/** Le compte EXACT des lignes « werksreset » du Verlauf (archive depliee,
 *  `codeZaehlen`), puis retour a la Diagnose.
 *
 *  01.10.2026 (clause 310, PLAN-42 fiche 24) — LE DOMAINE « system », DES DEUX
 *  COTES. La sortie d usine ecrit DEUX lignes qui nomment « werksreset » :
 *  l acte (`domaene: "system"`, src/modules/demo/global.js l.725) et la trace
 *  de sa cloche a la chefin (`typ: "werksreset"`, l.735), dont les `details`
 *  portent le mot. Le 26.09 le second temps a donc lu 2 lignes et rendu FAIL
 *  sur une sortie d usine reussie. Meme cause, meme remede que
 *  `backup_wiederhergestellt` le 25.09 (_master-gemeinsam.mjs, `logZaehlen`) :
 *  le compte d ecran ET le compte de la photo filtrent « system ». */
const WERKSRESET_BEREICH = "system";
async function werksresetZaehlen(page, o) {
  const z = await codeZaehlen(page, "werksreset", () => zumSchirm(page, o, SCHIRM.verlauf), { bereich: WERKSRESET_BEREICH });
  const zurueck = await zumSchirm(page, o, SCHIRM.diagnose);
  return { ok: !!(z.ok && z.exakt && z.zahl != null), zahl: z.zahl, roh: z.roh || null, exakt: !!z.exakt,
    zurueck: zurueck.ok, grund: z.ok && z.exakt ? null : (z.grund || "compte illisible") };
}

/** LE SECOND TEMPS, apres la restauration de A : la maison est-elle revenue
 *  a la photo A la ou la sortie d usine l avait videe ? Trois lectures, toutes
 *  a l ecran, comparees a ce que la photo A porte (lue hors ligne au premier
 *  temps et notee au carnet) : le Verlauf (compte exact des lignes
 *  « werksreset »), septembre (clos, avec les chiffres de sa photo de
 *  cloture), le Dateiindex du serveur (longueur de state:fileindex). Les
 *  tables serveur ne se relisent pas ici : le conducteur les a rendues et
 *  comparees, et ce second temps exige que le fichier d etat le dise. */
async function werksresetNachlesen(page, o) {
  const wache = stagingWache(page);
  if (!wache.ok) return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache } }, grund: wache.grund };
  const notiz = schlussNotizLesen(WERKSRESET);
  if (!notiz || notiz.gespielt !== true) {
    return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, notiz } },
      grund: "second temps de la sortie d usine : son premier temps n a pas ete joue dans cette sequence (carnet absent ou « gespielt » faux) — rien a relire" };
  }
  const photo = photoAusStand();
  const stand = standLesen() || {};
  if (!photo.ok || photo.sha !== notiz.photo_sha) {
    return { statut: "BLOCKED", lu: { photo: photo.ok ? photo.sha : photo.grund, carnet: notiz.photo_sha },
      grund: "la photo A du fichier d etat n est plus celle que le premier temps a notee : on ne compare pas la maison a une autre photo" };
  }
  if (!(stand.schluss && stand.schluss.restauriert === true)) {
    return { statut: "BLOCKED", lu: { schluss: stand.schluss || null }, grund: "le fichier d etat ne dit pas la maison rendue (schluss.restauriert) : relire maintenant mesurerait une maison detruite" };
  }
  if (stand.schluss.tabellen_photo && stand.schluss.tabellen_photo.ok === true && stand.schluss.tabellen_zurueck !== true) {
    return { statut: "BLOCKED", lu: { schluss: stand.schluss },
      grund: "le fichier d etat dit la photo A des tables prise et PAS rendue (schluss.tabellen_zurueck) : relire maintenant mesurerait des tables detruites" };
  }
  await anfangLot(page);
  const nav = await zumSchirm(page, o, SCHIRM.diagnose);
  if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
  const { heil, blockiert } = await heilOderBlockiert(page, o);
  if (blockiert) return blockiert;
  const erwartet = notiz.erwartet || {};
  const speicher = await speicherWarten(page);
  const zahl = await werksresetZaehlen(page, o);
  const sept = await lohnMonatOeffnen(page, o, SEPT_MONAT);
  const septLage = sept.ok ? await abschlussLage(page) : null;
  const septSummen = sept.ok ? await abschlussSummen(page) : null;
  await zumSchirm(page, o, SCHIRM.diagnose).catch(() => null);
  const lu = { heil, erwartet,
    verlauf: zahl, september: { erreicht: sept.ok, zeichen: septLage && septLage.zeichen, geschlossen: !!(septLage && septLage.geschlossen), werte: septSummen && septSummen.werte },
    speicher, compte_de_cles: speicher ? speicher.app_state : null,
    tabellen: null, tabellen_grund: TABELLEN_GRUND,
    tabellen_im_stand: { zurueck: stand.schluss.tabellen_zurueck ?? null,
      photo: (stand.schluss.tabellen_photo && stand.schluss.tabellen_photo.photo_id) || null,
      bewegung: ((stand.schluss.tabellen_bewegung || {})[WERKSRESET]) || null } };
  if (!zahl.ok) return { statut: "BLOCKED", lu, grund: `le compte des lignes « werksreset » ne se lit pas : ${zahl.grund}` };
  if (erwartet.werksreset_bereich !== WERKSRESET_BEREICH) {
    return { statut: "BLOCKED", lu, grund: `la note du premier temps date d avant le filtre « ${WERKSRESET_BEREICH} » (elle compte aussi la trace de la cloche) : les deux cotes de la comparaison ne se prennent pas de la meme facon, le second temps ne juge pas ; rejouer la sequence depuis le premier temps` };
  }
  if (zahl.zahl !== erwartet.werksreset_zahl) {
    return { statut: "FAIL", lu, grund: `le Verlauf porte ${zahl.zahl} ligne(s) « werksreset » ; la photo A en porte ${erwartet.werksreset_zahl} : le journal n est pas celui de A` };
  }
  if (!sept.ok || !septLage) return { statut: "BLOCKED", lu, grund: `le panneau de ${SEPT_MONAT} ne se relit pas : ${sept.grund || "panneau MonatsAbschluss absent"}` };
  if (!septLage.geschlossen) return { statut: "FAIL", lu, grund: `${SEPT_MONAT} n est pas redevenu clos (pictogramme « ${septLage.zeichen} ») : la sortie d usine l avait rouvert, la photo A le porte clos` };
  if (Array.isArray(erwartet.sept) && erwartet.sept.length && !summenGleich(septSummen && septSummen.werte, erwartet.sept)) {
    return { statut: "FAIL", lu, grund: `${SEPT_MONAT} est clos mais rend « ${((septSummen && septSummen.werte) || []).join(" · ")} », la photo A porte « ${erwartet.sept.join(" · ")} »` };
  }
  if (!speicher) return { statut: "BLOCKED", lu, grund: "la carte « Supabase-Speicher » ne rend pas les compteurs du serveur : le Dateiindex ne se relit pas" };
  if (speicher.dateiindex !== erwartet.fileindex) {
    return { statut: "FAIL", lu, grund: `le Dateiindex du serveur porte ${speicher.dateiindex} entree(s) ; la photo A en porte ${erwartet.fileindex}` };
  }
  return { statut: "PASS", lu };
}

/** LE CORPS DE L ANCRE « master-werksreset » (voir son en-tete dans GESTE).
 *  `lu.werksreset_bestaetigt` dit ce que l ecran sait du clic : `false` (le
 *  clic de confirmation n est pas parti : rien n a ete touche), `true`
 *  (confirme, la boite s est refermee), `"unbekannt"` (le clic est parti et
 *  la boite est restee ouverte : la sortie d usine a peut-etre demarre). Les
 *  tables serveur ne sont jugees que par le conducteur (`tabellen: null`). */
async function werksresetAnker(page, o) {
  if (SCHLUSS_PHASE === "nachlesen") return werksresetNachlesen(page, o);
  // ARME : la porte de la sequence finale passe AVANT tout clic, meme celui
  // du menu (garde d hote, photo A de la sequence, fenetre ouverte, photo A
  // des tables). Rien n est touche si l une manque.
  let photoA = null;
  if (WERKSRESET_ARMIERT) {
    const tor = schlussFensterTor(page, WERKSRESET);
    if (!tor.ok) return { statut: "BLOCKED", lu: tor.lu, grund: tor.grund };
    photoA = tor.photoA;
  }
  await anfangLot(page);
  const nav = await zumSchirm(page, o, SCHIRM.diagnose);
  if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
  const frei = await keineModaleOffen(page);
  if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };

  // La garde de la fiche se mesure AVANT de la lever : demo allumee, le
  // bouton doit etre ferme et DIRE pourquoi.
  const vorZustand = await demoZustand(page);
  const garde = vorZustand.da && vorZustand.an === true
    ? { demo_an: true, knopf: vorZustand.schalter.werksreset && vorZustand.schalter.werksreset.knopf }
    : { demo_an: false };
  const { heil, blockiert } = await heilOderBlockiert(page, o);
  if (blockiert) return { ...blockiert, lu: { garde, heil } };

  const vorher = await schalterLesen(page);
  if (!vorher || !vorher.werksreset || !vorher.werksreset.knopf) {
    return { statut: "BLOCKED", lu: vorher, grund: "la ligne « 🏭 Werksreset » de la carte MASTER-SCHALTER n est pas rendue sur l ecran Diagnose" };
  }
  const backupZeileVorher = vorher.werksreset.erklaerung;

  // ARME : les releves d AVANT, pris avant le clic qui ouvre la boite, et le
  // carnet du second temps, ecrit avant que rien ne soit touche. Ce que la
  // photo A porte se lit HORS LIGNE dans le fichier dont photoAusStand vient
  // de recalculer l empreinte.
  let vor = null;
  if (WERKSRESET_ARMIERT) {
    let keysA = null;
    try { keysA = (JSON.parse(readFileSync(photoA.datei, "utf8")) || {}).keys || null; } catch { keysA = null; }
    if (!keysA) return { statut: "BLOCKED", lu: { photo: photoA.datei }, grund: `${WERKSRESET} · la photo A ne se relit pas hors ligne : ce que la maison doit redevenir ne peut pas etre note, rien n est touche` };
    const speicherVor = await speicherWarten(page);
    const zahlVor = await werksresetZaehlen(page, o);
    if (!zahlVor.ok) return { statut: "BLOCKED", lu: { verlauf: zahlVor }, grund: `${WERKSRESET} · le compte des lignes « werksreset » ne se lit pas avant le geste (${zahlVor.grund}) : l effet ne pourrait pas etre juge, rien n est touche` };
    const frei2 = await keineModaleOffen(page);
    if (!frei2.ok) return { statut: "BLOCKED", lu: frei2.gelesen, grund: frei2.grund };
    vor = { werksreset_zahl: zahlVor.zahl, speicher: speicherVor };
    schlussNotizSchreiben(WERKSRESET, { gespielt: false, phase: "vor_klick", photo_sha: photoA.sha, photo_datei: photoA.datei,
      erwartet: {
        werksreset_zahl: logZaehlen(keysA, "werksreset", { bereich: WERKSRESET_BEREICH }),
        // La marque de la paire : le second temps refuse une note d avant le
        // filtre, dont le chiffre compterait aussi la trace de la cloche.
        werksreset_bereich: WERKSRESET_BEREICH,
        fileindex: Array.isArray(keysA["state:fileindex"]) ? keysA["state:fileindex"].length : 0,
        // Les chiffres de septembre que la photo A porte, quand elle les porte
        // (fichier d etat ecrit par master-backup-herunterladen) ; sinon rien
        // a comparer, et le second temps ne relit que l etat « clos ».
        sept: photoA.stand && photoA.stand.sept && photoA.stand.sept.da ? summenErwartet(photoA.stand.sept) : null,
      },
      vor });
  }

  const klickUhr = await seitenMinute(page);
  const klick = await schalterKlicken(page, ZEILE.werksreset);
  if (!klick.ok) return { statut: "BLOCKED", lu: { garde, vorher: vorher.werksreset, klick }, grund: klick.grund };
  const frage = await frageAbwarten(page, 12);
  if (!frage.ok) return { statut: "FAIL", lu: { klick }, grund: "aucune boite « Werksreset ausführen? » ne s est ouverte 12 s apres le clic" };
  const boite = frage.letzte;
  const tor = {
    titel: boite.titel, text: boite.text,
    verlangt_grund: boite.hatEingabe, grund_label: boite.eingabeLabel,
    verlangt_wort: boite.wort,
    nennt_monatssperre: /Monat/i.test(boite.details || ""),
    nennt_backup: /[Bb]ackup/.test(boite.details || ""),
    details: (boite.details || "").slice(0, 600),
    knoepfe: boite.knoepfe,
  };

  if (!WERKSRESET_ARMIERT) {
    await frageAbbrechen(page);
    const zu = await warteBis(() => frageLesen(page), (x) => !x, { sekunden: 10, pas: 300 });
    const nachher = await schalterLesen(page);
    return { statut: "BLOCKED", lu: {
      garde, tor, abgebrochen: zu.ok,
      vollbackup_zeile_vorher: backupZeileVorher,
      vollbackup_zeile_nachher: nachher && nachher.werksreset ? nachher.werksreset.erklaerung : null,
      nichts_bewegt: !!nachher && nachher.werksreset.erklaerung === backupZeileVorher,
      wie_scharf_stellen: "dans la sequence finale seulement : be-schluss.mjs pose JOSAN_BE_WERKSRESET=1 et JOSAN_V10_SCHLUSSSEQUENZ=spielen sur le staging",
      schluss: { phase: SCHLUSS_PHASE, pupitre_arme: SCHARF_WERKSRESET },
    }, grund: "la porte est ouverte et lue (motif obligatoire, mot « " + (boite.wort || "?") + " », ce qui reste, « Monat geschlossen → offen », la promesse du Vollbackup) puis ANNULEE : l executer effacerait le monde de la campagne VT2609 sur le staging (plan, Bestätigungen, LN, Belege, Chats, Protokolle et state:monatsabschluss — le septembre clos se rouvrirait), dont dependent les quatorze autres profils du bloc BE et l oracle. Le geste complet ne se joue que dans la sequence finale (decision de le propriétaire du 24.09, staging seulement) : be-schluss.mjs le place en dernier destructeur, photo A avant, restauration apres." };
  }

  // --- Le geste arme -----------------------------------------------------
  // 23.09.2026 : branche armee, donc garde d hote avant le geste (la seconde :
  // la premiere a precede tout clic).
  const wacheArm = stagingWache(page);
  if (!wacheArm.ok) { await frageAbbrechen(page); return { statut: "BLOCKED", lu: { wache: wacheArm, werksreset_bestaetigt: false }, grund: wacheArm.grund }; }
  // Le tampon des toasts se vide juste avant la confirmation : le toast lu
  // ensuite est celui de la sortie d usine, jamais celui d une lecture d avant.
  await toastsHolen(page).catch(() => []);
  const ok = await frageBestaetigen(page, { grund: GRUND("master-werksreset · Werksreset ausfuehren") });
  if (!ok.ok) {
    // `geschlossen === false` : le clic sur .btn-prim est PARTI et la boite
    // est restee ouverte 25 s (un gel de la page). La sortie d usine a
    // peut-etre demarre : ce n est ni « rien touche », ni une raison de
    // quitter la page pendant qu elle travaille. On attend le bouton 🏭, et
    // la ligne dit « unbekannt » : FAIL, la fenetre s arrete, la restauration
    // de A se joue, et le conducteur compte les tables.
    const gesendet = ok.geschlossen === false;
    await frageAbbrechen(page);
    if (!gesendet) return { statut: "BLOCKED", lu: { tor, ok, werksreset_bestaetigt: false }, grund: ok.grund };
    schlussNotizSchreiben(WERKSRESET, { ...(schlussNotizLesen(WERKSRESET) || {}), gespielt: true, phase: "unbekannt", klick: klickUhr });
    const fertig0 = await schalterFreiWarten(page, ZEILE.werksreset, 1800);
    const toasts0 = await toastsSammeln(page, { sekunden: 5, passt: (t) => erfolgToast(t) || fehlerToastP(t) });
    return { statut: "FAIL",
      lu: { tor, ok, fertig: fertig0, toasts: toasts0, klick: klickUhr, werksreset_bestaetigt: "unbekannt", tabellen: null, tabellen_grund: TABELLEN_GRUND },
      grund: `${WERKSRESET} · le clic de confirmation est parti et la boite est restee ouverte : la sortie d usine a peut-etre demarre (${fertig0.ok ? "le bouton 🏭 s est rouvert depuis" : `bouton 🏭 encore ferme apres ${fertig0.gewartet_s} s`}) — ${ok.grund}` };
  }
  // A partir d ici la sortie d usine est partie, et le carnet le dit au
  // second temps.
  const basis = schlussNotizLesen(WERKSRESET) || {};
  schlussNotizSchreiben(WERKSRESET, { ...basis, gespielt: true, phase: "bestaetigt", klick: klickUhr });
  // ON ATTEND LA FIN DE LA PORTE, PAS UNE DUREE. `werksReset` est une longue
  // suite d ecritures ; entre deux, `window.__josanInFlight` retombe a zero, et
  // un rechargement pris dans ce creux tuerait la sortie d usine en chemin. Le
  // bouton 🏭 porte `disabled={busy6}` tant qu elle travaille et ne se rouvre
  // qu a son retour (DiagnoseView `resetStarten`, `setBusy6(false)`) : c est le
  // fait qu on attend, trente minutes au plus.
  const fertig = await schalterFreiWarten(page, ZEILE.werksreset, 1800);
  const toasts = await toastsSammeln(page, { sekunden: 15, passt: (t) => erfolgToast(t) || fehlerToastP(t) });
  // Le toast de la porte est sa seule parole : celui d une erreur passe avant
  // tout autre, et il est CITE dans le motif (werksReset jette avec son
  // message : demo durable allumee, profil, serveur).
  const wrToast = toasts.find(fehlerToastP) || toasts.find(erfolgToast) || null;
  const toastFehler = fehlerToastP(wrToast) ? `la porte a repondu par un toast d erreur : « ${String(wrToast.text || "").slice(0, 300)} »` : null;
  const wieder = fertig.ok ? await neuLaden(page, o, SCHIRM.diagnose)
    : { ok: false, blockiert: false, grund: `la sortie d usine travaille encore apres ${fertig.gewartet_s} s (bouton 🏭 toujours ferme) : la page n est PAS rechargee` };
  let effekt;
  if (!fertig.ok) {
    effekt = { statut: "FAIL", grund: `${toastFehler ? `${toastFehler} ; ` : ""}${wieder.grund}`, lu: { fertig, toasts } };
  } else if (!wieder.ok) {
    effekt = { statut: toastFehler ? "FAIL" : ladeStatut(wieder), grund: `${toastFehler ? `${toastFehler} ; ` : ""}${wieder.grund}`,
      lu: { toast: wrToast, sitzung: wieder.sitzung || null } };
  } else {
    const nachher = await schalterLesen(page);
    const speicherNach = await speicherWarten(page);
    const spur = await werksresetZaehlen(page, o);
    const lu = { vollbackup_zeile_vorher: backupZeileVorher,
      vollbackup_zeile_nachher: nachher && nachher.werksreset ? nachher.werksreset.erklaerung : null,
      toast: wrToast, toasts, verlauf: spur, speicher_nachher: speicherNach, schreibungen: wieder.schreibungen };
    if (toastFehler) effekt = { statut: "FAIL", lu, grund: `${toastFehler} ; le Verlauf porte ${spur.ok ? spur.zahl : "un compte illisible de"} ligne(s) « werksreset »` };
    else if (!spur.ok) effekt = { statut: "BLOCKED", lu, grund: `apres la sortie d usine, le compte des lignes « werksreset » ne se lit pas : ${spur.grund}` };
    else if (spur.zahl !== 1) effekt = { statut: "FAIL", lu, grund: `apres la sortie d usine, le Verlauf porte ${spur.zahl} ligne(s) « werksreset » : le journal neuf ne porte que son acte fondateur, une seule` };
    // La photo promise (« Vorher wird ein vollständiges Backup angelegt ») se
    // lit dans le toast : `werksresetToastZeile` relit la cle et compare sa
    // date a l instant d avant le geste, dans l horloge de la PAGE. Une photo
    // d avant (gardee parce que plus lourde) le fait ecrire avec « ⚠ ».
    else if (!wrToast) effekt = { statut: "BLOCKED", lu, grund: "aucun toast de la sortie d usine n a ete lu en 15 s apres son retour : la photo qu elle promet ne se relit pas" };
    else if (String(wrToast.text || "").indexOf("⚠") >= 0) effekt = { statut: "FAIL", lu, grund: `le toast dit que la photo de cette sortie d usine n est pas la sienne : « ${String(wrToast.text || "").slice(0, 200)} »` };
    else if (speicherNach && speicherNach.dateiindex !== 0) effekt = { statut: "FAIL", lu, grund: `apres la sortie d usine, le Dateiindex du serveur porte encore ${speicherNach.dateiindex} entree(s)` };
    else effekt = { statut: "PASS", lu };
  }
  schlussNotizSchreiben(WERKSRESET, { ...(schlussNotizLesen(WERKSRESET) || basis), gespielt: true, phase: "gelesen", statut: effekt.statut });
  const lu = { garde, tor, vor, klick: klickUhr, werksreset: effekt.lu || null,
    werksreset_bestaetigt: true, tabellen: null, tabellen_grund: TABELLEN_GRUND };
  if (effekt.statut !== "PASS") return { statut: effekt.statut, lu, grund: `${WERKSRESET} · la sortie d usine est partie : ${effekt.grund}` };
  return { statut: "PASS", lu };
}

/** Marque, dans la sequence finale armee, une sortie d avant la
 *  confirmation. Une ligne qui porte deja le drapeau (`true`, `false` ou
 *  `"unbekannt"`, dit par la sortie elle-meme) passe telle quelle ; hors de
 *  la branche armee, rien. */
function werksresetMarkiert(r) {
  if (!WERKSRESET_ARMIERT || !r || typeof r !== "object") return r;
  const lu = r.lu && typeof r.lu === "object" && !Array.isArray(r.lu) ? r.lu : { wert: r.lu == null ? null : r.lu };
  if (lu.werksreset_bestaetigt !== undefined) return r;
  return { ...r, lu: { ...lu, werksreset_bestaetigt: false } };
}

export const GESTE = {

  // ------------------------------------------------------------
  //  S180 · Diagnose › MASTER-SCHALTER › Demo einschalten.
  //
  //  Fiche : bouton « Demo einschalten » → frage() « Globale Demo
  //  EINSCHALTEN? » → globalDemoAktivieren(wer,"master") → photographie
  //  profonde de tout le reel vers `demo:`, drapeau durable
  //  `app:demoglobal = {aktiv:true,…}`, drapeau local leve, ligne de Verlauf
  //  `demo_global_an`, aucune cloche.
  //
  //  CE QU ON MESURE, ET POURQUOI PAS LE CLIC. Le clic ouvre une question : il
  //  ne rend ni erreur ni compte. Apres confirmation :
  //   ① le bouton de la demo devient rouge (classe, pas libelle) — c est le
  //      SEUL fait attendu, et il suffit a dire que la porte a abouti ;
  //   ② l ecran ne doit pas se contredire : le bouton voisin du Werksreset
  //      doit etre FERME tant que la demo tourne. Ce n est PAS un recoupement
  //      independant, et l en-tete d hier le presentait comme « la meme verite
  //      dite par un autre element » : les deux sortent du meme `demoAn`
  //      (DiagnoseView.jsx l.706, l.807 et l.843). C est un controle de
  //      COHERENCE de l ecran, pas une seconde source, et il est mesure APRES
  //      le fait ① pour ne pas faire echouer l attente sur lui ;
  //   ③ apres RECHARGEMENT, le rouge tient encore : au demarrage l app relit
  //      `globalDemoStatus()` sur le SERVEUR (App.jsx l.885), donc un rouge qui
  //      survit au rechargement prouve le drapeau durable, pas un etat React.
  //      VOILA la mesure independante, et c est la seule.
  //  Le toast (« Globale Demo AN — Momentaufnahme erstellt (N) ») est ramasse
  //  et rapporte : il donne le NOMBRE de magasins copies, que rien d autre ne
  //  dit. Il n est jamais le verdict — un toast s eteint.
  //
  //  ET L ANCRE NE LAISSE PAS LA MAISON EN DEMO. Elle rendait PASS avec le
  //  staging dans la copie et un `hinweis` qui confiait l extinction a l ancre
  //  voisine : un BLOCKED de celle-ci, ou une coupure entre les deux, et les
  //  trois cents fonctions suivantes du bloc BE ecrivaient dans `demo:`, que la
  //  prochaine extinction jette. Le drapeau durable etant prouve par ③, rien
  //  n oblige a rester dedans : la MEME fonction rabaisse l interrupteur, et le
  //  PASS est conditionne a ce retour au reel.
  //
  //  La ligne de Verlauf de CE geste ne se relit pas ici : tant que la demo
  //  tourne, l ecran Verlauf lit `demo:state:eventlog`, c est-a-dire la COPIE,
  //  prise avant que la ligne ne soit ecrite. Elle se relit dans l ancre
  //  suivante, une fois la maison revenue au reel — et elle y est cherchee.
  // ------------------------------------------------------------
  "master-demo-globale-on": async (page, o) => {
    await anfangLot(page);
    const nav = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };

    let vorher = await demoZustand(page);
    if (!vorher.da) return { statut: "BLOCKED", lu: vorher.schalter, grund: "la carte « MASTER-SCHALTER » (🎛) ou sa ligne « 🧪 Globale Demo » n est pas rendue sur l ecran Diagnose" };

    // La demo tourne deja : on ne peut pas jouer un ALLUMAGE sur une maison
    // deja allumee (la porte rendrait {schonAktiv:true} sans rien faire, et
    // l ecran ne redirait rien de neuf). On l eteint d abord, et on le dit.
    const vorbereitet = { demo_war_an: vorher.an };
    if (vorher.an) {
      const aus = await echteWeltSichern(page, o);
      if (!aus.ok) return { statut: "BLOCKED", lu: { vorher: vorher.schalter, aus }, grund: `la demo globale etait deja active et n a pas pu etre eteinte avant de jouer l allumage : ${aus.grund}` };
      vorbereitet.ausgeschaltet_vorher = true;
      vorher = await demoZustand(page);
    }

    const klick = await schalterKlicken(page, ZEILE.demo);
    if (!klick.ok) return { statut: "BLOCKED", lu: { vorher: vorher.schalter, klick }, grund: klick.grund };

    const frage = await frageAbwarten(page, 12);
    if (!frage.ok) return { statut: "FAIL", lu: { klick }, grund: "aucune boite « Globale Demo EINSCHALTEN? » ne s est ouverte 12 s apres le clic" };
    const gelesen = frage.letzte;
    const ok = await frageBestaetigen(page, { grund: GRUND("master-demo-globale-on · Globale Demo einschalten") });
    if (!ok.ok) { await frageAbbrechen(page); return { statut: "BLOCKED", lu: { frage: gelesen, ok }, grund: ok.grund }; }

    // ① l EFFET, pas le clic. La photographie parcourt tout le KV du staging
    // (la campagne des quatorze jours) : on laisse trois minutes.
    const an = await warteBis(() => demoZustand(page),
      (x) => x && x.da && x.an === true,
      { sekunden: 200, pas: 1200 });
    const toasts = await toastsSammeln(page, { sekunden: 6 });
    if (!an.ok) {
      return { statut: "FAIL", lu: { frage: gelesen, nachher: an.letzte && an.letzte.schalter, toasts, gewartet_s: an.gewartet_s },
        grund: "apres la confirmation, le bouton de la demo n est pas passe a sa classe « red » : la porte globalDemoAktivieren n a pas abouti" };
    }

    // ② l ecran se contredit-il ? Meme source que ①, donc aucune preuve de
    // plus — mais une carte qui montrerait la demo allumee ET le Werksreset
    // ouvert serait un ecran qui ment a son utilisateur.
    const nebenan = an.letzte.schalter.werksreset && an.letzte.schalter.werksreset.knopf;
    if (!nebenan || nebenan.aus !== true) {
      return { statut: "FAIL", lu: { frage: gelesen, nachher: an.letzte.schalter, toasts },
        grund: "la demo globale est allumee mais le bouton « Werksreset » reste ouvert : l ecran se contredit (DiagnoseView.jsx l.843, `disabled={busy6||demoAn}`)" };
    }

    // ③ le drapeau est-il celui du SERVEUR ? Le rechargement seul le dit.
    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) {
      // La demo vient d etre ALLUMEE et la page n est pas revenue : le staging
      // est peut-etre encore dans la copie. On le dit, et l ancre suivante
      // (echteWeltSichern, apres la releve de session du monteur) l eteint.
      return { statut: ladeStatut(zurueck), lu: { frage: gelesen, toasts, nach_klick: an.letzte.schalter, sitzung: zurueck.sitzung || null },
        grund: `${zurueck.grund} — LA DEMO GLOBALE A ETE ALLUMEE PAR CETTE ANCRE ET N A PAS ETE ETEINTE : l ancre suivante du lot l eteint (echteWeltSichern) ; sinon, l eteindre a la main avant de continuer` };
    }
    const nachher = await demoZustand(page);
    if (!nachher.da || nachher.an !== true) {
      return { statut: "FAIL", lu: { frage: gelesen, toasts, nach_klick: an.letzte.schalter, nach_neuladen: nachher.schalter },
        grund: "apres rechargement la demo globale n est plus active : le drapeau durable app:demoglobal n a pas ete ecrit, seul l etat local avait bascule" };
    }

    // L ALLUMAGE EST PROUVE : ON SORT LA MAISON DE LA COPIE, ICI ET MAINTENANT.
    // Le PASS ne se rend pas sur un staging laisse en demo.
    const heraus = await echteWeltSichern(page, o);
    if (!heraus.gemessen || (heraus.noetig && !heraus.ok)) {
      return { statut: "FAIL", lu: {
        frage: gelesen, toasts, nach_klick: an.letzte.schalter, nach_neuladen: nachher.schalter, heraus },
        grund: `l allumage est demontre, mais la demo globale N A PAS PU ETRE ETEINTE ensuite (${heraus.grund}) : LE STAGING RESTE EN DEMO GLOBALE — tout ce que les profils suivants du bloc BE y ecriront partira dans l espace « demo: » et sera jete a la prochaine extinction. Eteindre a la main avant de continuer le lauf.` };
    }
    const zurueckImEchten = await demoZustand(page);
    if (!zurueckImEchten.da || zurueckImEchten.an !== false) {
      return { statut: "FAIL", lu: { frage: gelesen, toasts, nach_neuladen: nachher.schalter, heraus, jetzt: zurueckImEchten.schalter },
        grund: "apres l extinction de fin d ancre, la carte ne redit pas que la maison est revenue au reel : LE STAGING EST PEUT-ETRE ENCORE EN DEMO GLOBALE" };
    }
    // 24.09.2026 — la classe rouge tombe AVANT que l extinction ait rendu la
    // main (voir `schalterFreiWarten`) : on attend le bouton LIBRE, pour que
    // l ancre suivante trouve la carte telle qu un humain la retrouverait, et
    // on rapporte ce que l attente a coute. Ce n est pas une condition du
    // PASS : l allumage est prouve, et la maison est au reel.
    const freiAmEnde = await schalterFreiWarten(page, ZEILE.demo);
    const neuGelesen = freiAmEnde.ok ? await demoZustand(page) : null;
    const amEnde = neuGelesen && neuGelesen.da ? neuGelesen : zurueckImEchten;

    return { statut: "PASS", lu: {
      vorbereitet,
      frage: { titel: gelesen.titel, details: gelesen.details, knoepfe: gelesen.knoepfe.map((k) => k.text) },
      demo_knopf_vorher: vorher.schalter.demo.knopf,
      demo_knopf_nachher: nachher.schalter.demo.knopf,
      werksreset_geschlossen: nachher.schalter.werksreset.knopf,
      toasts, gewartet_s: an.gewartet_s, nach_neuladen: true, schreibungen: zurueck.schreibungen,
      wieder_ausgeschaltet: true,
      demo_knopf_am_ende: amEnde.schalter.demo.knopf,
      werksreset_am_ende: amEnde.schalter.werksreset && amEnde.schalter.werksreset.knopf,
      extinction_rendue: { knopf_frei: freiAmEnde.ok, gewartet_s: freiAmEnde.gewartet_s,
        hinweis: freiAmEnde.ok ? "busy6 est retombe : globalDemoDeaktivieren a rendu la main (Verlauf compris)"
          : `busy6 ne retombe pas en ${freiAmEnde.gewartet_s} s apres l extinction : la carte 🎛 reste fermee sans motif (DiagnoseView.jsx l.788, l.890, l.926) — a presenter a le propriétaire` },
      hinweis: "la maison est ressortie de la demo par CETTE ancre : le drapeau durable a ete prouve par le rechargement, rien n obligeait a y rester. L ancre voisine (master-demo-globale-off) refabrique sa propre precondition.",
    } };
  },

  // ------------------------------------------------------------
  //  S180 · Diagnose › MASTER-SCHALTER › Demo AUSSCHALTEN.
  //
  //  Fiche : bouton ROUGE, AUCUNE confirmation (contrairement a l allumage),
  //  globalDemoDeaktivieren(wer,"master") : ecriture durable
  //  `{aktiv:false,…}` AVANT la baisse du drapeau local (R25 A7), ligne
  //  `demo_global_aus`, et l espace `demo:` qui N EST PAS efface.
  //
  //  PRECONDITION FABRIQUEE A L ECRAN. Le geste n existe que si la demo
  //  tourne : quand l ancre precedente a deja joue, elle tourne ; quand cette
  //  ancre est rejouee seule, on l allume d abord par le meme bouton (la
  //  meme question, confirmee), et `lu.vorbereitet` le nomme.
  //
  //  LA PREUVE DURABLE EST AU VERLAUF, ET ELLE SE MESURE LIGNE PAR LIGNE. Le
  //  retour au reel se voit a l ecran (bouton non rouge, Werksreset rouvert, et
  //  les deux tiennent apres rechargement) ; mais ce que l app PROMET en plus,
  //  c est une trace. On la cherche dans PROTOKOLL › Verlauf par le CODE de
  //  l action — le filtre lit `e.aktion`, qui n est pas traduit
  //  (lib/konsequenzen.js l.191-196), alors que `.vlf-akt` ne rend que le
  //  libelle traduit (VerlaufView.jsx l.536).
  //
  //  « LA LISTE REND AU MOINS UNE LIGNE » NE MESURAIT RIEN. C etait vrai avant
  //  le geste, et ca l aurait ete si le champ de recherche n avait pas pris la
  //  frappe. Trois choses sont donc exigees, dans cet ordre : un temoin NEGATIF
  //  (un mot que rien ne peut porter vide la liste — sans quoi aucune lecture
  //  de ce journal ne prouve rien), puis `demo_global_an`, puis
  //  `demo_global_aus`, chacun cherche SEUL et devant rendre au moins une
  //  ligne, et les deux devant porter des libelles DIFFERENTS (AKTION_LABEL
  //  distingue « Demo-Modus eingeschaltet » de « ... ausgeschaltet »,
  //  verlauf/aktionen.js l.128-129). Les deux lignes sont une CONDITION, plus
  //  une phrase d en-tete.
  // ------------------------------------------------------------
  "master-demo-globale-off": async (page, o) => {
    await anfangLot(page);
    const nav = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };

    let vorher = await demoZustand(page);
    if (!vorher.da) return { statut: "BLOCKED", lu: vorher.schalter, grund: "la carte « MASTER-SCHALTER » (🎛) ou sa ligne « 🧪 Globale Demo » n est pas rendue sur l ecran Diagnose" };

    const vorbereitet = { demo_war_an: vorher.an };
    if (!vorher.an) {
      const ein = await schalterKlicken(page, ZEILE.demo);
      if (!ein.ok) return { statut: "BLOCKED", lu: { vorher: vorher.schalter, ein }, grund: `la demo globale etait eteinte et n a pas pu etre allumee pour jouer l extinction : ${ein.grund}` };
      const frage = await frageAbwarten(page, 12);
      if (frage.ok) {
        const ok = await frageBestaetigen(page, { grund: GRUND("master-demo-globale-off · Vorbereitung, Demo einschalten") });
        if (!ok.ok) { await frageAbbrechen(page); return { statut: "BLOCKED", lu: { ok }, grund: `preparation impossible : ${ok.grund}` }; }
      }
      const an = await warteBis(() => demoZustand(page), (x) => x && x.da && x.an === true, { sekunden: 200, pas: 1200 });
      if (!an.ok) return { statut: "BLOCKED", lu: { vorher: vorher.schalter, nach_versuch: an.letzte && an.letzte.schalter }, grund: "la demo globale n a pas pu etre allumee : l extinction n a pas d objet a jouer" };
      vorbereitet.eingeschaltet_vorher = true;
      await toastsHolen(page).catch(() => []);
      vorher = await demoZustand(page);
    }

    const klick = await schalterKlicken(page, ZEILE.demo);
    if (!klick.ok) return { statut: "BLOCKED", lu: { vorher: vorher.schalter, klick }, grund: klick.grund };
    // La fiche le dit : ce bouton-ci ne pose AUCUNE question. Si une boite
    // s ouvrait quand meme, l ecran ne ferait pas ce que la fiche decrit.
    const boite = await frageAbwarten(page, 3);

    const aus = await warteBis(() => demoZustand(page),
      (x) => x && x.da && x.an === false && x.schalter.werksreset && x.schalter.werksreset.knopf && x.schalter.werksreset.knopf.aus === false,
      { sekunden: 120, pas: 900 });
    const toasts = await toastsSammeln(page, { sekunden: 6 });
    if (!aus.ok) {
      if (boite.ok) await frageAbbrechen(page);
      return { statut: "FAIL", lu: { klick, boite: boite.ok ? boite.letzte : null, nachher: aus.letzte && aus.letzte.schalter, toasts },
        grund: boite.ok
          ? "le bouton « Demo AUSSCHALTEN » a ouvert une boite de confirmation, que la fiche donne pour absente, et la demo est restee allumee"
          : "apres le clic la demo globale est restee allumee : le bouton n a pas quitte sa classe « red » et le Werksreset est reste ferme" };
    }

    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { klick, toasts, sitzung: zurueck.sitzung || null }, grund: zurueck.grund };
    const nachher = await demoZustand(page);
    if (!nachher.da || nachher.an !== false) {
      return { statut: "FAIL", lu: { toasts, nach_klick: aus.letzte.schalter, nach_neuladen: nachher.schalter },
        grund: "apres rechargement la demo globale est de nouveau active : le drapeau durable n a pas ete remis a false" };
    }

    // La trace. Elle vaut pour les DEUX interrupteurs : le journal reel les
    // porte toutes les deux, une fois la maison revenue au reel.
    const auf = await verlaufOeffnen(page, o);
    if (!auf.ok) {
      await zumSchirm(page, o, SCHIRM.diagnose);
      return { statut: "BLOCKED", lu: { toasts, nach_neuladen: nachher.schalter, verlauf: auf },
        grund: `l extinction est relue a l ecran, mais la trace n est pas mesurable : ${auf.grund}` };
    }
    const spurAn = await verlaufFrage(page, "demo_global_an");
    const spurAus = await verlaufFrage(page, "demo_global_aus");
    const zurueckZuDiagnose = await zumSchirm(page, o, SCHIRM.diagnose);

    if (!spurAn.ok || !spurAus.ok) {
      return { statut: "FAIL", lu: { toasts, nach_neuladen: nachher.schalter,
        gegenprobe: auf.gegenprobe, spur_an: spurAn, spur_aus: spurAus, wieder_diagnose: zurueckZuDiagnose.ok },
        grund: `l extinction est relue a l ecran mais le Verlauf ne porte pas les deux lignes attendues : ${!spurAn.ok ? spurAn.grund : ""}${!spurAn.ok && !spurAus.ok ? " ; " : ""}${!spurAus.ok ? spurAus.grund : ""}` };
    }
    const labelAn = spurAn.zeilen[0].aktion;
    const labelAus = spurAus.zeilen[0].aktion;
    if (labelAn === labelAus) {
      return { statut: "FAIL", lu: { toasts, gegenprobe: auf.gegenprobe, spur_an: spurAn, spur_aus: spurAus,
        wieder_diagnose: zurueckZuDiagnose.ok },
        grund: `les deux recherches rendent le MEME acte (« ${labelAn} ») : une seule des deux lignes existe, ou le filtre ne distingue pas les deux codes` };
    }
    return { statut: "PASS", lu: {
      vorbereitet,
      keine_frage: !boite.ok,
      demo_knopf_vorher: vorher.schalter.demo.knopf,
      demo_knopf_nachher: nachher.schalter.demo.knopf,
      werksreset_wieder_offen: nachher.schalter.werksreset.knopf,
      toasts, gewartet_s: aus.gewartet_s, nach_neuladen: true, schreibungen: zurueck.schreibungen,
      verlauf_gegenprobe: auf.gegenprobe,
      verlauf_an: { zahl: spurAn.zahl, label: labelAn, zeilen: spurAn.zeilen },
      verlauf_aus: { zahl: spurAus.zahl, label: labelAus, zeilen: spurAus.zeilen },
      wieder_auf_diagnose: zurueckZuDiagnose.ok,
    } };
  },

  // ------------------------------------------------------------
  //  S181 · Diagnose › MASTER-SCHALTER › Werksreset ausführen.
  //
  //  LE GESTE EST ECRIT EN ENTIER, ET IL NE PART PAS SANS ORDRE.
  //
  //  Ce que la porte fait (demo/global.js l.411-530) : une sauvegarde complete,
  //  puis le vidage de l espace demo, des blobs de fichiers et de chats, des
  //  ~54 magasins de KOMPLETT_LEEREN — `state:monatsabschluss` compris, donc un
  //  mois de paie CLOS se rouvre — du mixte Material/Fuhrpark/Verwaltung/
  //  Statistik/Kraftstoff/Unterkunft/Koordination, et de toutes les semaines du
  //  plan. Sur ce staging, ces magasins SONT la campagne VT2609 des quatorze
  //  jours : le plan, les Bestätigungen, les LN, les Belege, les Chats, les
  //  Protokolle et le septembre clos que les quatorze autres profils du bloc BE
  //  relisent, et sur quoi l oracle ferme au centime.
  //
  //  CE QUI EST JOUE MALGRE TOUT, et qui n est pas rien : la porte est OUVERTE
  //  et LUE. On verifie d abord la garde que la fiche nomme (le bouton est
  //  physiquement ferme tant que la demo globale tourne, avec son titre
  //  « Erst die Demo ausschalten »), puis on ouvre la boite et on relit tout ce
  //  qu elle exige et annonce : le motif OBLIGATOIRE, le mot WERKSRESET, ce qui
  //  reste, le « 🔒 Monat geschlossen → offen », la promesse du backup et la
  //  phrase qui la borne. Puis on ANNULE, et on verifie que rien n a bouge (la
  //  date du dernier Vollbackup affichee sur la carte est la meme qu avant).
  //
  //  POUR LE JOUER POUR DE BON — 24.09.2026, decision de le propriétaire (« Oui,
  //  staging seul »). Le geste ne part QUE dans la sequence finale : les deux
  //  cles `JOSAN_BE_WERKSRESET=1` ET `JOSAN_V10_SCHLUSSSEQUENZ=spielen`, que
  //  seul le conducteur be-schluss.mjs pose, sur l etape placee en DERNIER
  //  destructeur, juste avant la restauration de A. Hors de la sequence (une
  //  cle seule, ou aucune), rien ne change : la porte est lue, annulee,
  //  BLOCKED.
  //  Arme, dans cet ordre : la garde d hote AVANT tout clic (y compris celui
  //  du menu), la photo A de la sequence intacte, la fenetre ouverte
  //  (schluss.beruehrt vrai, schluss.restauriert faux), les releves d avant
  //  (compte exact des lignes « werksreset », Dateiindex du serveur), le
  //  carnet ; puis la confirmation avec son motif, l attente du bouton 🏭
  //  rouvert, et la relecture : le toast de la porte (une erreur y est citee ;
  //  « ✓ » sans « ⚠ » dit que la photo promise est celle de ce geste), la
  //  ligne « werksreset » SEULE du journal neuf, le Dateiindex vide. Aucun
  //  « ↶ Stand vor letztem Reset » n est clique, et aucun verdict ne parle
  //  des tables serveur : le conducteur les compte avant et apres l etape
  //  (voir l en-tete de `werksresetAnker`). Le second temps (`nachlesen`),
  //  apres la restauration de A, relit que la maison est celle de la photo A.
  // ------------------------------------------------------------
  "master-werksreset": async (page, o) => werksresetMarkiert(await werksresetAnker(page, o)),

  // ------------------------------------------------------------
  //  S181 · Diagnose › AUTOMATISCHE PRÜFUNGEN — les onze auto-controles.
  //
  //  Lecture. La fiche promet : onze controles sur ce qui est REELLEMENT
  //  charge, un `befund` classe fehler/warnung/hinweis par controle, le detail
  //  des identifiants derriere « Details (n) » (plafonne a 50 lignes), une
  //  ligne « nicht geprüft » pour ce qui n a pas de donnees — l ecran ne ment
  //  jamais par omission — et une conclusion en deux colonnes, « technisch
  //  reparierbar » contre « braucht eine Freigabe ».
  //
  //  ON RELIT TOUT CELA, ET ON MESURE DEUX FAITS QUE LA FICHE NOMME :
  //   · onze controles, c est `befunde + nichtGeprueft` : un controle sans
  //     donnees ne disparait pas, il se DIT. La somme est rapportee ;
  //   · « ↻ neu prüfen » relance tout sans recharger la page (bump).
  //
  //  UN RECOUPEMENT QUE L INACTION SATISFAIT N EST PAS UN RECOUPEMENT. La
  //  seule chose exigee apres le clic etait « la section porte encore le meme
  //  nombre de lignes » — c est-a-dire ce qu un ecran FIGE rend aussi. Le PASS
  //  tombait quel que soit l effet du clic. On pose donc AVANT le clic un
  //  temoin que seul le bump peut reveler : le journal technique est relu par
  //  `useMemo(() => getFehler(), [bump])` (DiagnoseView.jsx l.286), donc une
  //  entree nee apres le dernier rendu reste invisible tant que le bump n a pas
  //  eu lieu. On fait naitre un vrai `ErrorEvent` marque `BE-Lauf master Los 1`
  //  (la capture de l app le prend comme un vrai bug, App.jsx l.688), on
  //  VERIFIE qu il n est pas encore a l ecran, on clique, et on attend qu il y
  //  soit. Son message ne porte ni « sync », ni « 409 », ni « conflict » : ces
  //  mots-la changeraient le controle ⑧ et donc ce qu on mesure. Rien du
  //  serveur n est touche ; la ligne reste dans le journal du NAVIGATEUR et
  //  `lu.zeuge` la nomme. Ce journal est un anneau de cinquante entrees
  //  (diagnose/errorLog.js, `DIAG_MAX`) : sur un journal DEJA plein, cette
  //  ligne de plus en pousse la plus vieille dehors — c est la regle de l app
  //  elle-meme, pas un effacement de la recette, et c est le seul prix de
  //  cette mesure.
  //
  //  Le detail d un befund se deplie et se replie : c est le seul geste que
  //  cet ecran offre, et il ne s ecrit nulle part (« un temoin, pas un
  //  acteur »).
  // ------------------------------------------------------------
  "master-auto-pruefungen": async (page, o) => {
    await anfangLot(page);
    const nav = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const { heil, blockiert } = await heilOderBlockiert(page, o);
    if (blockiert) return blockiert;

    const lesen = () => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔎");
      if (!s) return null;
      const chip = s.querySelector(".sec-h .kf-chip");
      return {
        titel: nu((s.querySelector(".sec-t") || {}).innerText),
        ampel: chip ? { text: nu(chip.innerText), klassen: chip.className } : null,
        befunde: [...s.querySelectorAll(".kf-liste .kf-item")].map((it) => ({
          klasse: it.className,
          titel: nu((it.querySelector(".kf-item-t") || {}).innerText),
          chip: nu((it.querySelector(".kf-item-h .kf-chip") || {}).innerText) || null,
          aktion: nu((it.querySelector(".kf-item-z") || {}).innerText) || null,
          detailKnopf: nu((it.querySelector(".kf-item-h button.linkbtn") || {}).innerText) || null,
          detailOffen: !!it.querySelector(".kf-item-g.dg-log"),
          detailZeilen: [...it.querySelectorAll(".kf-item-g.dg-log .fns")].length,
        })),
        nichtGeprueft: nu((s.querySelector(".hint.dg-teil") || {}).innerText) || null,
        plan: nu((s.querySelector("[data-testid=dg-plan-text]") || {}).innerText) || null,
      };
    });

    const vorher = await lesen();
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "aucune section « AUTOMATISCHE PRÜFUNGEN » (🔎) sur l ecran Diagnose" };
    if (!vorher.befunde.length) return { statut: "FAIL", lu: vorher, grund: "la section des auto-controles est rendue mais ne porte AUCUN befund : les onze controles n ont rien dit, pas meme « nicht geprüft »" };
    if (!vorher.plan) return { statut: "FAIL", lu: vorher, grund: "la ligne de conclusion (technisch reparierbar / braucht eine Freigabe, [data-testid=dg-plan-text]) est absente de la section" };

    // Le detail d un befund qui en porte un : on deplie, on compte, on replie.
    const mitDetail = vorher.befunde.findIndex((b) => b.detailKnopf);
    let detail = null;
    if (mitDetail >= 0) {
      const auf = await page.evaluate((i) => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const ohne = (s) => nu(s).replace(/️/g, "");
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔎");
        const it = s && [...s.querySelectorAll(".kf-liste .kf-item")][i];
        const b = it && it.querySelector(".kf-item-h button.linkbtn");
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return true;
      }, mitDetail);
      if (auf) {
        const offen = await warteBis(lesen, (x) => x && x.befunde[mitDetail] && x.befunde[mitDetail].detailOffen, { sekunden: 8, pas: 400 });
        detail = { befund: vorher.befunde[mitDetail].titel, geoeffnet: offen.ok,
          zeilen: offen.ok ? offen.letzte.befunde[mitDetail].detailZeilen : 0,
          knopf_nachher: offen.ok ? offen.letzte.befunde[mitDetail].detailKnopf : null };
        await page.evaluate((i) => {
          const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const ohne = (s) => nu(s).replace(/️/g, "");
          const s = [...document.querySelectorAll("section.sec")]
            .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔎");
          const it = s && [...s.querySelectorAll(".kf-liste .kf-item")][i];
          const b = it && it.querySelector(".kf-item-h button.linkbtn");
          if (b) b.click();
        }, mitDetail).catch(() => null);
        await warten(400);
      }
    }

    // « ↻ neu prüfen » : le bump relance les onze controles sans recharger.
    // LE TEMOIN SE POSE AVANT LE CLIC, et il ne peut apparaitre que par lui.
    const marke = ZEUGE(Date.now());
    const journalLesen = () => page.evaluate((m) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const f = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🐛");
      if (!f) return null;
      const zeilen = [...f.querySelectorAll(".dg-err .dg-err-m")].map((e) => nu(e.innerText));
      return { zeilen: zeilen.length, hatZeuge: zeilen.some((z) => z.indexOf(m) >= 0) };
    }, marke);

    const vorSaat = await journalLesen();
    if (!vorSaat) return { statut: "BLOCKED", lu: { vorher, detail }, grund: "la section « FEHLER & BUGS » (🐛) n est pas rendue : le temoin du rafraichissement ne peut pas etre pose" };
    await page.evaluate((msg) => {
      const ev = new ErrorEvent("error", { message: msg, filename: "be/master-1.mjs", lineno: 1, colno: 1, error: new Error(msg) });
      window.dispatchEvent(ev);
    }, marke);
    await warten(500);
    const nachSaat = await journalLesen();
    if (nachSaat && nachSaat.hatZeuge) {
      return { statut: "BLOCKED", lu: { vorher, detail, zeuge: { marke, vor_dem_klick_sichtbar: true } },
        grund: "le temoin pose pour mesurer « ↻ neu prüfen » est apparu a l ecran SANS le clic : quelque chose d autre a relance la lecture, et la relance ne peut plus etre attribuee au bouton" };
    }

    const neu = await sektionAktion(page, SEK.health, 0);
    if (!neu.ok) return { statut: "FAIL", lu: { vorher, detail, neu }, grund: `le bouton « ↻ neu prüfen » de la carte 🩺 est hors d atteinte : ${neu.grund}` };
    const gesehen = await warteBis(journalLesen, (x) => x && x.hatZeuge, { sekunden: 15, pas: 500 });
    if (!gesehen.ok) {
      return { statut: "BLOCKED", lu: { vorher, detail, neu, zeuge: { marke, vor_der_saat: vorSaat, nach_der_saat: nachSaat, nach_dem_klick: gesehen.letzte } },
        grund: "le temoin pose avant le clic n est pas apparu 15 s apres « ↻ neu prüfen » : ou le bump ne relance rien, ou la capture window.onerror de cette page n a pas pris l evenement — d ici les deux ne se distinguent pas, et aucun des deux n autorise un vert" };
    }

    const nachher = await lesen();
    if (!nachher || nachher.befunde.length !== vorher.befunde.length) {
      return { statut: "FAIL", lu: { vorher, detail, neu, nachher },
        grund: `apres « ↻ neu prüfen » la section rend ${nachher ? nachher.befunde.length : "aucun"} befund au lieu de ${vorher.befunde.length}` };
    }

    return { statut: "PASS", lu: {
      heil,
      zeuge: { marke, vor_dem_klick_sichtbar: false, nach_dem_klick_sichtbar: true,
        gewartet_s: gesehen.gewartet_s,
        hinweis: "cette ligne marquee reste dans le journal technique du NAVIGATEUR (tampon + miroir localStorage) : rien du serveur n a ete touche" },
      ampel: vorher.ampel,
      befunde: vorher.befunde.map((b) => ({ titel: b.titel, klasse: b.klasse, chip: b.chip, aktion: b.aktion })),
      anzahl_befunde: vorher.befunde.length,
      nicht_geprueft: vorher.nichtGeprueft,
      plan: vorher.plan,
      detail,
      nach_neu_pruefen: { titel: nachher.titel, anzahl: nachher.befunde.length, ampel: nachher.ampel },
    } };
  },

  // ------------------------------------------------------------
  //  S182 · Diagnose › FEHLER & BUGS › Journal leeren.
  //
  //  Fiche : le bouton n apparait que si `fehler.length>0` ; la boite dit
  //  combien d entrees partent et qu AUCUNE sauvegarde ne les rattrape ;
  //  `clearFehler()` vide le journal en memoire ; pas de trace, pas de cloche.
  //
  //  LA PRECONDITION SE FABRIQUE A L ECRAN, AU SENS STRICT, ET TOUJOURS. Ce
  //  journal n est pas une donnee de l entreprise : c est le tampon de
  //  `window.onerror` de CE navigateur (diagnose/errorLog.js), double d un
  //  miroir `localStorage`. On fait donc naitre dans la page un vrai evenement
  //  « error », que la capture installee au demarrage (App.jsx l.688) prend
  //  comme elle prendrait un vrai bug.
  //
  //  POURQUOI « TOUJOURS ». Le semis n avait lieu que si le journal etait vide,
  //  et la relecture d apres rechargement portait sur NOTRE message : sur un
  //  journal deja alimente — le cas ordinaire d un lauf de campagne — rien
  //  n etait seme, `hatTestfehler` etait faux AVANT le clic comme apres, et la
  //  verification « le miroir localStorage a bien ete retire » ne pouvait pas
  //  echouer. Elle affirmait un fait qu elle n avait pas mesure. Le semis est
  //  donc inconditionnel, et `hatTestfehler === true` est exige AVANT le clic.
  //  La presence du bouton ne sert plus de precondition : le bouton depend de
  //  `fehler.length` (TOUTES les entrees), la liste ne rend que celles de type
  //  « fehler » (DiagnoseView.jsx l.875-877, l.879), et un journal de deux
  //  warnungen montrait un bouton au-dessus d une liste vide.
  //
  //  CE QUE CETTE ANCRE N A PAS LE DROIT D EFFACER. « Journal leeren » emporte
  //  TOUT le journal, et ce journal est la seule trace des vrais bugs JS captes
  //  pendant les heures de campagne de ce profil Chrome. Une recette defait ce
  //  qu elle a fabrique, jamais ce qu elle a trouve : quand le journal porte
  //  une entree qui ne porte pas la marque du lot, l ancre la RECOPIE en entier
  //  dans `lu` (message, meta, horodatage) et rend BLOCKED. Le pupitre peut
  //  passer outre en connaissance de cause, par `JOSAN_BE_JOURNAL_LEEREN=1` ;
  //  la liste lue part alors quand meme au rapport avant le clic.
  //
  //  ON MESURE L EFFET, PAS LE CLIC : apres confirmation, la ligne de notre
  //  entree a disparu de la section, l etat vide est rendu, le bouton lui-meme
  //  n existe plus (il depend de `fehler.length`), et le resume 📋 compte zero.
  //  Puis on RECHARGE : le miroir `localStorage` est efface aussi, donc notre
  //  message ne doit pas revenir — et l app peut tres bien journaliser autre
  //  chose entre temps, ce qui ne prouverait rien contre nous : on juge sur
  //  NOTRE message, jamais sur un compte global.
  // ------------------------------------------------------------
  "master-journal-leeren": async (page, o) => {
    await anfangLot(page);
    const nav = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    const { heil, blockiert } = await heilOderBlockiert(page, o);
    if (blockiert) return blockiert;

    const lesen = () => page.evaluate(({ testfehler, marke }) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const sek = (sigel) => [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
      const f = sek("🐛"), j = sek("📋");
      if (!f) return null;
      const zeilen = [...f.querySelectorAll(".dg-err")].map((e) => ({
        meldung: nu((e.querySelector(".dg-err-m") || {}).innerText),
        meta: nu((e.querySelector(".dg-err-meta") || {}).innerText),
      }));
      return {
        titel: nu((f.querySelector(".sec-t") || {}).innerText),
        knopf: nu((f.querySelector(".sec-act button") || {}).innerText) || null,
        hatKnopf: !!f.querySelector(".sec-act button"),
        leer: !!f.querySelector(".empty"),
        leerText: nu((f.querySelector(".empty") || {}).innerText) || null,
        zeilen,
        hatTestfehler: zeilen.some((z) => z.meldung.indexOf(testfehler) >= 0),
        fremde: zeilen.filter((z) => z.meldung.indexOf(marke) < 0),
        kpis: j ? [...j.querySelectorAll(".kpi")].map((k) => ({
          label: nu((k.querySelector(".kl") || {}).innerText), wert: nu((k.querySelector(".kv") || {}).innerText) })) : [],
      };
    }, { testfehler: TESTFEHLER, marke: MARKE });

    const vorher = await lesen();
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "aucune section « FEHLER & BUGS » (🐛) sur l ecran Diagnose" };

    // CE QUI EST TROUVE NE S EFFACE PAS. Le journal porte-t-il autre chose que
    // nos propres semis ? Alors on le RECOPIE, et on s arrete.
    if (vorher.fremde.length && !SCHARF_JOURNAL) {
      return { statut: "BLOCKED", lu: {
        heil,
        eintraege_im_journal: vorher.zeilen,
        fremde_eintraege: vorher.fremde,
        knopf: vorher.knopf,
        wie_scharf_stellen: "JOSAN_BE_JOURNAL_LEEREN=1",
      }, grund: `le journal technique porte ${vorher.fremde.length} entree(s) que cette recette n a pas fabriquee(s) — les vrais bugs JS captes par window.onerror pendant les heures de campagne de ce navigateur, dont c est la SEULE trace (la boite le dit elle-meme : « es wird nicht gesichert »). « Journal leeren » les emporterait toutes. Elles sont recopiees en entier dans lu.fremde_eintraege ; le geste s arme par JOSAN_BE_JOURNAL_LEEREN=1, au creneau du pupitre.` };
    }

    if (vorher.fremde.length) {
      // 23.09.2026 : branche armee, donc garde d hote avant le geste.
      const wacheArm = stagingWache(page);
      if (!wacheArm.ok) { return { statut: "BLOCKED", lu: { wache: wacheArm }, grund: wacheArm.grund }; }
    }

    // Le semis, TOUJOURS : c est sur NOTRE entree, et sur elle seule, que
    // l effacement se lit.
    const vorbereitet = { journal_war_leer: !vorher.zeilen.length, eintraege_vorher: vorher.zeilen.length,
      fremde_vorher: vorher.fremde.length, knopf_vorher: vorher.hatKnopf };
    if (!vorher.hatTestfehler) {
      await page.evaluate((msg) => {
        const ev = new ErrorEvent("error", { message: msg, filename: "be/master-1.mjs", lineno: 1, colno: 1, error: new Error(msg) });
        window.dispatchEvent(ev);
      }, TESTFEHLER);
      await warten(400);
      const neu = await sektionAktion(page, SEK.health, 0);   // « ↻ neu prüfen » : le bump relit le journal
      if (!neu.ok) return { statut: "BLOCKED", lu: { heil, vorher, neu }, grund: `« ↻ neu prüfen » est hors d atteinte pour faire apparaitre l entree de preparation : ${neu.grund}` };
      const da = await warteBis(lesen, (x) => x && x.hatTestfehler, { sekunden: 15, pas: 600 });
      if (!da.ok) {
        return { statut: "BLOCKED", lu: { heil, vorher, nach_seed: da.letzte },
          grund: "l entree de preparation n est pas entree dans le journal technique : sans elle, l effacement ne se lirait sur aucune ligne dont la recette reponde (le bouton « Journal leeren » n existe que si fehler.length>0, DiagnoseView.jsx l.876)" };
      }
      vorbereitet.testfehler_gelegt = true;
    }

    const mit = await lesen();
    // Le bouton et la liste comptent deux choses differentes : le bouton pese
    // TOUTES les entrees, la liste ne montre que les « fehler ». Apres le
    // semis, les deux doivent dire oui.
    if (!mit || !mit.hatTestfehler || !mit.hatKnopf) {
      return { statut: "BLOCKED", lu: { heil, vorher, vorbereitet, mit },
        grund: `apres le semis, la section ne montre pas l etat attendu (entree de preparation ${mit && mit.hatTestfehler ? "presente" : "absente"}, bouton « Journal leeren » ${mit && mit.hatKnopf ? "present" : "absent"}) : il n y a rien dont l effacement soit mesurable` };
    }
    const klick = await sektionAktion(page, SEK.fehler, 0);
    if (!klick.ok) return { statut: "BLOCKED", lu: { vorher: mit, klick }, grund: klick.grund };
    const frage = await frageAbwarten(page, 10);
    if (!frage.ok) return { statut: "FAIL", lu: { vorher: mit, klick }, grund: "aucune boite « Fehler-Journal wirklich leeren? » ne s est ouverte apres le clic" };
    const boite = frage.letzte;
    const ok = await frageBestaetigen(page, { grund: GRUND("master-journal-leeren · Fehler-Journal leeren") });
    if (!ok.ok) { await frageAbbrechen(page); return { statut: "BLOCKED", lu: { frage: boite, ok }, grund: ok.grund }; }

    const leer = await warteBis(lesen, (x) => x && !x.hatTestfehler && !x.hatKnopf, { sekunden: 20, pas: 600 });
    const toasts = await toastsSammeln(page, { sekunden: 5 });
    if (!leer.ok) {
      return { statut: "FAIL", lu: { vorher: mit, frage: boite, nachher: leer.letzte, toasts },
        grund: "apres confirmation le journal porte encore des entrees (ou son bouton « Journal leeren ») : clearFehler() n a pas vide la liste" };
    }

    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { frage: boite, nachher: leer.letzte, toasts, sitzung: zurueck.sitzung || null }, grund: zurueck.grund };
    // 24.09.2026 — une relecture ABSENTE n est pas une relecture propre : sans
    // la section 🐛 apres le rechargement, rien ne dit que notre entree n est
    // pas revenue, et le PASS se serait rendu sur `nach_neuladen: null`.
    const relu = await warteBis(lesen, (x) => !!x, { sekunden: 30, pas: 600 });
    const nachLaden = relu.letzte && !relu.letzte.lesefehler ? relu.letzte : null;
    if (!nachLaden) {
      return { statut: "BLOCKED", lu: { frage: boite, nachher: leer.letzte, toasts, schreibungen: zurueck.schreibungen, sitzung_nachgeholt: zurueck.sitzung_nachgeholt || null },
        grund: "le journal a ete vide a l ecran (liste vide, bouton disparu, toast lu), mais la section « FEHLER & BUGS » (🐛) n a pas pu etre relue 30 s apres le rechargement : le retrait du miroir localStorage n est pas mesure" };
    }
    if (nachLaden.hatTestfehler) {
      return { statut: "FAIL", lu: { frage: boite, nachher: leer.letzte, nach_neuladen: nachLaden, toasts },
        grund: "apres rechargement l entree effacee est revenue : le miroir localStorage du journal n a pas ete retire" };
    }

    return { statut: "PASS", lu: {
      heil, vorbereitet,
      // Ce que le journal portait AVANT le clic, en entier : une fois
      // « Journal leeren » passe, ce rapport en est la seule copie.
      eintraege_vor_dem_leeren: mit.zeilen,
      anzahl_vor_dem_leeren: mit.zeilen.length,
      fremde_vor_dem_leeren: mit.fremde,
      knopf: mit.knopf,
      frage: { titel: boite.titel, text: boite.text, details: boite.details, knoepfe: boite.knoepfe.map((k) => k.text) },
      leer_text: leer.letzte.leerText,
      knopf_verschwunden: !leer.letzte.hatKnopf,
      kpis_nachher: leer.letzte.kpis,
      toasts, nach_neuladen: nachLaden ? { hatTestfehler: nachLaden.hatTestfehler, zeilen: nachLaden.zeilen.length } : null,
      schreibungen: zurueck.schreibungen,
      // 24.09.2026 : le miroir localStorage du journal survit a une reconnexion ;
      // si la session a du etre relevee apres le rechargement, on le dit.
      sitzung_nachgeholt: zurueck.sitzung_nachgeholt || null,
    } };
  },

  // ------------------------------------------------------------
  //  S182 · Diagnose › WARNUNGEN ALLER BEREICHE.
  //
  //  Lecture. Fiche : la grille agrege `belegeFehlen` (Kraftstoff),
  //  `dokAblauf` / `dokAbgelaufen` (Verwaltung), `lnOffen` (LN),
  //  `schichtUnbestaetigt` (Bestätigung) et `antraegeOffen` — les MEMES
  //  compteurs que le coin todo et le cockpit Teamleiter, « on n en recalcule
  //  aucun » (DiagnoseView.jsx l.9-10). Six cartes chiffrees, la couleur selon
  //  la severite.
  //
  //  LE RECOUPEMENT QUI FAIT LE VERDICT. Un ecran qui se contredit est un
  //  FAIL : la ligne d ensemble de la carte 🩺 annonce « N Fehler [· N
  //  kritisch] · N Warnungen · Speicher X% », et ces deux nombres-la sont
  //  exactement la somme des cartes ouvertes, par severite
  //  (`anomalienNachStufe`, logic.js l.121-127). On les compare. Les labels
  //  etant traduits, on lit les nombres par leur RANG dans la ligne : trois
  //  nombres quand aucune anomalie critique n est ouverte (le « kritisch » ne
  //  se rend pas alors), quatre sinon.
  //
  //  ET UN RECOUPEMENT QU ON NE PEUT PAS FAIRE N EST PAS UN RECOUPEMENT
  //  REUSSI. Quand la ligne d ensemble ne rend ni trois ni quatre nombres — un
  //  separateur de milliers, un pourcentage decimal, une traduction qui porte
  //  un chiffre — le seul verdict de cette ancre s effacait en silence et le
  //  PASS ne disait plus que « la section existe ». L illisibilite rend
  //  desormais BLOCKED, avec la ligne lue telle quelle.
  // ------------------------------------------------------------
  "master-warnungen-bereiche": async (page, o) => {
    await anfangLot(page);
    const nav = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const { heil, blockiert } = await heilOderBlockiert(page, o);
    if (blockiert) return blockiert;

    const lu = await page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const sek = (sigel) => [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
      const w = sek("⚠️");
      if (!w) return null;
      return {
        titel: nu((w.querySelector(".sec-t") || {}).innerText),
        unter: nu((w.querySelector(".sec-sub") || {}).innerText),
        karten: [...w.querySelectorAll(".dg-mini")].map((k) => {
          const v = k.querySelector(".dg-mini-v");
          return { label: nu((k.querySelector(".dg-mini-l") || {}).innerText),
            anzahl: Number(nu(v && v.innerText)), ampel: v ? v.className : null };
        }),
        hinweis: nu((w.querySelector(".hint") || {}).innerText) || null,
        gesamt_zeile: nu((document.querySelector(".dg-gesamt-s") || {}).innerText) || null,
        gesamt_titel: nu((document.querySelector(".dg-gesamt-t") || {}).innerText) || null,
      };
    });

    if (!lu) return { statut: "BLOCKED", lu: null, grund: "aucune section « WARNUNGEN ALLER BEREICHE » (⚠️) sur l ecran Diagnose" };
    if (!lu.karten.length) return { statut: "FAIL", lu, grund: "la section des avertissements est rendue mais ne porte aucune carte chiffree (.dg-mini)" };

    // La somme des cartes ouvertes, par severite : « kritisch » est la classe
    // `ampel-rot` du chiffre, « warn » la classe `ampel-amber`.
    const offen = lu.karten.filter((k) => Number.isFinite(k.anzahl) && k.anzahl > 0);
    const kritisch = offen.filter((k) => /rot/.test(k.ampel || "")).reduce((s, k) => s + k.anzahl, 0);
    const warn = offen.filter((k) => !/rot/.test(k.ampel || "")).reduce((s, k) => s + k.anzahl, 0);
    const n = zahlen(lu.gesamt_zeile);
    const gelesen = n.length === 4 ? { fehler: n[0], kritisch: n[1], warn: n[2], speicher: n[3] }
      : n.length === 3 ? { fehler: n[0], kritisch: 0, warn: n[1], speicher: n[2] } : null;
    const abgleich = { karten_kritisch: kritisch, karten_warn: warn, zeile: gelesen, lesbar: !!gelesen,
      zahlen_in_der_zeile: n };
    if (!gelesen) {
      return { statut: "BLOCKED", lu: { ...lu, abgleich },
        grund: `la ligne d ensemble (.dg-gesamt-s) ne rend ni trois ni quatre nombres mais ${n.length} (« ${lu.gesamt_zeile || "ligne absente"} ») : le recoupement qui fait tout le verdict de cette ancre ne peut pas se faire, et le reussir sans le faire serait le pire des verts` };
    }
    if (gelesen.kritisch !== kritisch || gelesen.warn !== warn) {
      return { statut: "FAIL", lu: { ...lu, abgleich },
        grund: `l ecran se contredit : les cartes ouvertes totalisent ${kritisch} critique(s) et ${warn} avertissement(s), la ligne d ensemble annonce ${gelesen.kritisch} et ${gelesen.warn}` };
    }

    return { statut: "PASS", lu: { heil, ...lu, abgleich,
      anzahl_karten: lu.karten.length, offene_anomalien: offen.reduce((s, k) => s + k.anzahl, 0) } };
  },

  // ------------------------------------------------------------
  //  S182 · Diagnose › SYNCHRO › Tables aus KV befüllen (Backfill).
  //
  //  Fiche : frage() « Tables aus dem KV befüllen? », detail « Idempotent —
  //  kann mehrfach laufen. », appel de l Edge Function `backfill` en phase
  //  « alle », et l affichage des compteurs atteints MEME en cas d echec
  //  partiel (`data.stats`). Indisponible en mode Demo (il s agit du mode banc
  //  `DEMO`, pas de la demo globale : sur le staging il est toujours faux).
  //
  //  POURQUOI CE GESTE NE PART PLUS TOUT SEUL, ET CE QUE LA FICHE NE DIT PAS.
  //  « Idempotent — kann mehrfach laufen » est vrai des upserts par
  //  `source_key`, et c est tout ce que la fiche promet. La porte, elle, fait
  //  aussi trois SUPPRESSIONS (supabase/functions/backfill/index.ts) :
  //   · l.192-196, pour chaque semaine du plan, `schichten` dont la
  //     `source_key` est de l ancien format (`delete().like(tag + "_%")`) ;
  //   · l.290-296, toutes les `schichten` de la semaine qui ne sont plus dans
  //     le KV — « la reconciliation » ;
  //   · l.264, les `zuweisungen` de chaque Schicht, effacees puis reinserees.
  //  Leur nombre revient dans `stats.altFormatBereinigt`, c est-a-dire au
  //  milieu d une ligne de succes. Ce sont des lignes TROUVEES, que la recette
  //  n a pas posees. Une recette defait ce qu elle a fabrique, jamais ce
  //  qu elle a trouve : hors de la sequence finale, l ancre lit la carte et
  //  rend BLOCKED, sans cliquer le bouton.
  //
  //  24.09.2026, DECISION DE LE PROPRIÉTAIRE (« Oui, staging seul », photo A avant et
  //  restauration apres) : ce qu il ecrit et supprime vit dans les TABLES,
  //  et la PHOTO A DES TABLES du conducteur (be_schluss_photo, staging
  //  seulement) les rend a l identique apres la restauration de A, empreintes
  //  comparees. Le geste complet se joue donc dans la sequence finale, et la
  //  seulement : be-schluss.mjs le place en PREMIER destructeur (il lit le
  //  magasin entier) et pose les deux cles.
  //
  //  TROIS VERROUS, ET ILS NE DISENT PAS LA MEME CHOSE. Les deux cles
  //  ensemble (`JOSAN_BE_BACKFILL=1` ET `JOSAN_V10_SCHLUSSSEQUENZ=spielen`) :
  //  la decision du pupitre et la phase que seul le conducteur pose. La
  //  porte de la sequence (`schlussFensterTor`), AVANT tout clic : garde
  //  d hote, photo A de la sequence, fenetre ouverte, photo A des tables prise
  //  et pas rendue. Le troisieme n est pas negociable : si UN SEUL
  //  domaine du Lese-Umschalter lit deja « tables », ces suppressions se
  //  verraient a l ecran de toute la maison — une confirmation de Schicht
  //  ecrite cote tables et absente du KV disparaitrait sans trace. On lit donc
  //  la carte (lecture pure, `leseReadFrom()`) avant de toucher au bouton.
  //
  //  CE QUI FAIT LE VERDICT, QUAND LE GESTE EST ARME : la ligne de compteurs
  //  (`.dg-mono` ouverte par « ✓ ») que l ecran rend APRES l appel, jamais le
  //  clic ni le toast seul — et jamais non plus sa NOUVEAUTE. Le texte de cette
  //  ligne est le meme d un passage a l autre quand rien n a change, et la
  //  juger « neuve » rendait un faux rouge de 180 s a chaque rejeu dans la meme
  //  page. L app vide le bloc au depart (`setBfErgebnis(null)`, DiagnoseView.jsx
  //  l.371) : on attend donc sa DISPARITION, puis sa REAPPARITION.
  // ------------------------------------------------------------
  "master-backfill-tables": async (page, o) => {
    if (BACKFILL_ARMIERT) {
      const tor = schlussFensterTor(page, BACKFILL);
      if (!tor.ok) return { statut: "BLOCKED", lu: tor.lu, grund: tor.grund };
    }
    await anfangLot(page);
    const nav = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    const { heil, blockiert } = await heilOderBlockiert(page, o);
    if (blockiert) return blockiert;

    const vorher = await synchroLesen(page);
    if (!vorher) return { statut: "BLOCKED", lu: { heil }, grund: "la carte « Synchronisation / Echtzeit » (🔄) n est pas rendue sur l ecran Diagnose" };

    if (!BACKFILL_ARMIERT) {
      return { statut: "BLOCKED", lu: {
        heil,
        werkzeuge: vorher.werkzeuge.map((w) => w.text),
        wie_scharf_stellen: "dans la sequence finale seulement : be-schluss.mjs pose JOSAN_BE_BACKFILL=1 et JOSAN_V10_SCHLUSSSEQUENZ=spielen sur le staging, sous la photo A des tables",
        schluss: { phase: SCHLUSS_PHASE, pupitre_arme: SCHARF_BACKFILL },
      }, grund: "l Edge Function « backfill » ne fait pas que des upserts : elle SUPPRIME les schichten de l ancien format (index.ts l.192-196), toutes les schichten d une semaine absentes du KV (l.290-296) et les zuweisungen de chaque Schicht (l.264), et ecrit des tables de reference et le lien profiles.mitarbeiter_uuid : des lignes TROUVEES, que cette recette n a pas posees. Le geste complet ne se joue que dans la sequence finale (decision de le propriétaire du 24.09, staging seulement) : be-schluss.mjs le place en premier destructeur, sous la photo A des tables, qui les rend apres la restauration de A." };
    }

    // 23.09.2026 : branche armee, donc garde d hote avant le geste.
    const wacheArm = stagingWache(page);
    if (!wacheArm.ok) { return { statut: "BLOCKED", lu: { wache: wacheArm }, grund: wacheArm.grund }; }

    // Le second verrou : personne ne doit LIRE les tables pendant qu on les
    // reconcilie. Lecture pure — « 🎚 anzeigen » n appelle que leseReadFrom().
    const zeigen = await werkzeugKlicken(page, WERKZEUG.umschalter);
    if (!zeigen.ok) return { statut: "BLOCKED", lu: { heil, zeigen }, grund: `impossible de lire le Lese-Umschalter avant le Backfill : ${zeigen.grund}` };
    const geladen = await warteBis(async () => {
      const s = await synchroLesen(page);
      return { s, toasts: await toastsHolen(page).catch(() => []) };
    }, (x) => x && x.s && (x.s.bereiche.length > 0 || x.toasts.some(fehlerToastP)), { sekunden: 60, pas: 1200 });
    const karte = geladen.letzte && geladen.letzte.s;
    if (!karte || !karte.bereiche.length) {
      return { statut: "BLOCKED", lu: { heil, toasts: (geladen.letzte && geladen.letzte.toasts) || [] },
        grund: "la source de lecture des domaines (app_config.read_from) n a pas pu etre lue : sans elle, rien ne dit si les suppressions du Backfill seraient visibles a l ecran de toute la maison" };
    }
    const aufTables = karte.bereiche.filter((b) => b.gewaehlt === 1).map((b) => b.domain);
    if (aufTables.length) {
      return { statut: "BLOCKED", lu: { heil, bereiche: karte.bereiche, auf_tables: aufTables },
        grund: `le(s) domaine(s) « ${aufTables.join(", ")} » lisent deja les TABLES : les suppressions du Backfill (schichten de l ancien format, schichten absentes du KV, zuweisungen remplacees) sortiraient aussitot des ecrans de toute la maison, et une confirmation de Schicht ecrite cote tables disparaitrait sans trace. Reposer d abord ces domaines sur KV, ou jouer ce geste hors campagne.` };
    }

    const hatZeile = (s) => !!s && s.mono.some((m) => m.text.indexOf("✓") === 0);
    const klick = await werkzeugKlicken(page, WERKZEUG.backfill);
    if (!klick.ok) return { statut: "BLOCKED", lu: { heil, vorher, klick }, grund: klick.grund };
    const frage = await frageAbwarten(page, 10);
    if (!frage.ok) return { statut: "FAIL", lu: { klick }, grund: "aucune boite « Tables aus dem KV befüllen? » ne s est ouverte apres le clic" };
    const boite = frage.letzte;
    const ok = await frageBestaetigen(page, { grund: GRUND("master-backfill-tables · Tables aus KV befuellen") });
    if (!ok.ok) { await frageAbbrechen(page); return { statut: "BLOCKED", lu: { frage: boite, ok }, grund: ok.grund }; }

    // ① le bloc de compteurs s EFFACE (setBfErgebnis(null)) : c est le depart.
    const weg = await warteBis(() => synchroLesen(page), (s) => !hatZeile(s), { sekunden: 30, pas: 800 });
    // ② puis il revient — identique au precedent si rien n a change, et c est
    //    justement pourquoi on ne juge pas sur sa nouveaute.
    const fertig = await warteBis(async () => {
      const s = await synchroLesen(page);
      return { s, toasts: await toastsHolen(page).catch(() => []) };
    }, (x) => x && (hatZeile(x.s) || x.toasts.some(fehlerToastP)), { sekunden: 180, pas: 1500 });

    const toasts = [].concat(fertig.letzte && fertig.letzte.toasts ? fertig.letzte.toasts : [],
      await toastsSammeln(page, { sekunden: 4 }));
    const nachher = await synchroLesen(page);
    const zeile = nachher ? nachher.mono.map((m) => m.text).find((t) => t.indexOf("✓") === 0) : null;
    const fehlerToast = toasts.find(fehlerToastP);

    if (!fertig.ok) {
      return { statut: "BLOCKED", lu: { frage: boite, bloc_verschwunden: weg.ok, nachher: nachher && nachher.mono.map((m) => m.text), toasts, gewartet_s: fertig.gewartet_s },
        grund: "l Edge Function « backfill » n a rendu ni compteurs ni erreur en 180 s : le bouton est reste sur « Befülle Tables … »" };
    }
    if (!zeile && fehlerToast) {
      return { statut: "BLOCKED", lu: { frage: boite, toasts, stats_nach_panne: nachher && nachher.mono.map((m) => m.text) },
        grund: `l Edge Function « backfill » a refuse : « ${fehlerToast.text} »` };
    }
    if (!zeile) {
      return { statut: "FAIL", lu: { frage: boite, toasts, mono: nachher && nachher.mono.map((m) => m.text) },
        grund: "aucune ligne de compteurs (« ✓ … ») n est apparue sous la carte 🔄 apres le Backfill" };
    }

    return { statut: "PASS", lu: {
      heil,
      bereiche_vor_dem_lauf: karte.bereiche,
      frage: { titel: boite.titel, details: boite.details, knoepfe: boite.knoepfe.map((k) => k.text) },
      bloc_verschwunden_vor_der_antwort: weg.ok,
      zaehler: zeile, toasts, gewartet_s: fertig.gewartet_s,
      werkzeuge: (nachher || vorher).werkzeuge.map((w) => w.text),
      hinweis: "les compteurs incluent altFormatBereinigt : le nombre de lignes schichten SUPPRIMEES par la porte, qui n est pas un chiffre de succes",
      tabellen: null, tabellen_grund: TABELLEN_GRUND,
    } };
  },

  // ------------------------------------------------------------
  //  S182 · Diagnose › SYNCHRO › Lese-Umschalter (Team).
  //
  //  Fiche, dans son ordre : « Bereitschaft prüfen » D ABORD (l etat RLS/JWT,
  //  et si le hook « Custom Access Token » est actif — sans lui `authorize()`
  //  echoue et les ecrans se vident), puis la question « Lesequelle für das
  //  GANZE Team umstellen? » avec le mot UMSTELLEN a taper, puis
  //  `setzeReadFrom(domain, wert)` qui ecrit `app_config.read_from`. « Gilt
  //  für das GANZE Team beim nächsten Laden (max. 5 Min). Zurück auf KV =
  //  sofortiger Rollback. »
  //
  //  ON REPOSE LA VALEUR EN PLACE, ET C EST UN CHOIX, PAS UNE ESQUIVE. Ce
  //  levier vaut pour tous les comptes du staging au prochain chargement. Le
  //  basculer vers « tables » pendant que les autres profils du bloc BE
  //  travaillent viderait leurs ecrans pendant cinq minutes si le hook n est
  //  pas actif — la fiche le dit elle-meme. Reposer sur un domaine la valeur
  //  qu il porte deja exerce la porte ENTIERE (la question, le mot, l ecriture
  //  par l Edge Function `konfig`, la relecture apres rechargement) sans
  //  changer une seule lecture pour qui que ce soit. On prefere `notifications`,
  //  le seul domaine avec `chat` a ne dependre que de l identite et non d un
  //  role (DiagnoseView.jsx l.975-983).
  //
  //  LA PREUVE : la carte relit `read_from` DEPUIS LE SERVEUR apres
  //  rechargement (« 🎚 Lese-Umschalter anzeigen » rappelle `leseReadFrom()`),
  //  et la pastille active doit etre la meme qu avant.
  //
  //  MAIS « LA MEME QU AVANT » EST AUSSI CE QU UNE ECRITURE MORTE RENDRAIT.
  //  C est le prix de reposer la valeur en place : la relecture teste
  //  exactement le critere qui a servi a CHOISIR la cible. Une RLS qui refuse
  //  `config.write`, une Edge Function `konfig` muette, un `setzeReadFrom` qui
  //  jette avant d ecrire — l ecran redirait la valeur d avant dans les trois
  //  cas. Le seul fait qui separe l ecriture de l absence d ecriture est donc
  //  exige : le toast que `rfSetzen` n emet QU APRES le retour de
  //  `setzeReadFrom` (« ✓ Gespeichert … », DiagnoseView.jsx l.444). Le « ✓ »
  //  ne se traduit pas ; un refus porte `data-typ="err"`. Sans l un ni l autre,
  //  l ancre rend BLOCKED en le disant : la valeur reposee est indistinguable
  //  de la valeur trouvee. Un « toast quelconque » ne vaut rien ici.
  // ------------------------------------------------------------
  "master-lese-umschalter": async (page, o) => {
    await anfangLot(page);
    const nav = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    const { heil, blockiert } = await heilOderBlockiert(page, o);
    if (blockiert) return blockiert;
    if (!(await synchroLesen(page))) return { statut: "BLOCKED", lu: { heil }, grund: "la carte « Synchronisation / Echtzeit » (🔄) n est pas rendue sur l ecran Diagnose" };

    // ① La preparation que la fiche exige AVANT toute bascule.
    const pruef = await werkzeugKlicken(page, WERKZEUG.bereitschaft);
    let bereitschaft = null;
    if (pruef.ok) {
      const da = await warteBis(async () => {
        const s = await synchroLesen(page);
        return { s, toasts: await toastsHolen(page).catch(() => []) };
      }, (x) => x && x.s && (x.s.mono.some((m) => /⛔|✅/.test(m.text)) || x.toasts.some((t) => t.typ === "err")),
      { sekunden: 60, pas: 1200 });
      const s = da.letzte && da.letzte.s;
      bereitschaft = { geklickt: true, gewartet_s: da.gewartet_s,
        mono: s ? s.mono.map((m) => m.text) : null,
        toasts: (da.letzte && da.letzte.toasts) || [] };
    } else bereitschaft = { geklickt: false, grund: pruef.grund };

    // ② La liste des domaines et leur source de lecture actuelle.
    const zeigen = await werkzeugKlicken(page, WERKZEUG.umschalter);
    if (!zeigen.ok) return { statut: "BLOCKED", lu: { bereitschaft, zeigen }, grund: zeigen.grund };
    const geladen = await warteBis(async () => {
      const s = await synchroLesen(page);
      return { s, toasts: await toastsHolen(page).catch(() => []) };
    }, (x) => x && x.s && (x.s.bereiche.length > 0 || x.toasts.some((t) => t.typ === "err")),
    { sekunden: 60, pas: 1200 });
    const vorher = geladen.letzte && geladen.letzte.s;
    const ladeToasts = (geladen.letzte && geladen.letzte.toasts) || [];
    if (!vorher || !vorher.bereiche.length) {
      const err = ladeToasts.find((t) => t.typ === "err");
      return { statut: "BLOCKED", lu: { bereitschaft, toasts: ladeToasts, mono: vorher && vorher.mono.map((m) => m.text) },
        grund: err ? `la lecture de app_config.read_from a echoue : « ${err.text} »`
          : "aucune ligne de domaine (.dg-bereit) n est apparue apres « 🎚 Lese-Umschalter anzeigen » en 60 s" };
    }

    // ③ Le domaine sur lequel on repose sa propre valeur.
    const bevorzugt = vorher.bereiche.find((b) => b.domain === "notifications" && b.gewaehlt === 0)
      || vorher.bereiche.find((b) => b.gewaehlt === 0)
      || vorher.bereiche.find((b) => b.gewaehlt >= 0);
    if (!bevorzugt || bevorzugt.gewaehlt < 0) {
      return { statut: "BLOCKED", lu: { bereitschaft, bereiche: vorher.bereiche },
        grund: "aucune ligne du Lese-Umschalter ne porte de source active (.dg-an) : impossible de savoir quelle valeur reposer sans en changer une" };
    }
    const rang = bevorzugt.gewaehlt;
    const klick = await umschalterKlicken(page, bevorzugt.domain, rang);
    if (!klick.ok) return { statut: "BLOCKED", lu: { bereitschaft, bereiche: vorher.bereiche, klick }, grund: klick.grund };

    const kette = await frageKette(page, { hoechstens: 2, grund: GRUND("master-lese-umschalter · Lesequelle unveraendert neu setzen") });
    if (!kette.ok) { await frageAbbrechen(page); return { statut: kette.gelesen.length ? "FAIL" : "BLOCKED", lu: { bereitschaft, klick, kette }, grund: kette.grund }; }
    const wortGefragt = kette.gelesen.some((f) => f && f.wort);

    // LE FAIT QUI DIT QUE LA PORTE A ECRIT, et pas « un toast quelconque ».
    const gespeichert = await toastsWarten(page, (t) => fehlerToastP(t) || erfolgToast(t), { sekunden: 45, pas: 900 });
    const toasts = gespeichert.alle;
    const err = toasts.find(fehlerToastP);
    if (err) {
      return { statut: "BLOCKED", lu: { heil, bereitschaft, domain: bevorzugt.domain, kette: kette.gelesen, toasts },
        grund: `l ecriture de la source de lecture a ete refusee : « ${err.text} »` };
    }
    if (!gespeichert.ok) {
      return { statut: "BLOCKED", lu: { heil, bereitschaft, domain: bevorzugt.domain, kette: kette.gelesen, toasts,
        gewartet_s: gespeichert.gewartet_s },
        grund: `la confirmation est passee mais l Edge Function « konfig » n a rien dit en 45 s : ni le toast de succes (« ✓ … », DiagnoseView.jsx l.444) ni un refus. Comme cette ancre REPOSE a dessein la valeur deja en place, l ecran redirait la meme pastille qu une ecriture ait eu lieu ou non : la valeur reposee est indistinguable de la valeur trouvee, et il n y a rien a conclure.` };
    }
    const direkt = await synchroLesen(page);
    const zeileDirekt = direkt && direkt.bereiche.find((b) => b.domain === bevorzugt.domain);
    if (!zeileDirekt || zeileDirekt.gewaehlt !== rang) {
      return { statut: "FAIL", lu: { bereitschaft, domain: bevorzugt.domain, vorher: bevorzugt, nachher: zeileDirekt, toasts, kette: kette.gelesen },
        grund: `apres confirmation, la ligne « ${bevorzugt.domain} » ne porte plus la source attendue (rang ${rang}) : l ecran ne redit pas ce qui vient d etre pose` };
    }

    // ④ Le serveur a-t-il garde ? Rechargement, puis relecture par la porte.
    const zurueck = await neuLaden(page, o, SCHIRM.diagnose);
    if (!zurueck.ok) return { statut: ladeStatut(zurueck), lu: { domain: bevorzugt.domain, toasts, sitzung: zurueck.sitzung || null }, grund: zurueck.grund };
    const wieder = await werkzeugKlicken(page, WERKZEUG.umschalter);
    if (!wieder.ok) return { statut: "FAIL", lu: { domain: bevorzugt.domain, toasts, wieder }, grund: `apres rechargement, l outil 🎚 est hors d atteinte : ${wieder.grund}` };
    const zurueckGeladen = await warteBis(() => synchroLesen(page), (s) => s && s.bereiche.length > 0, { sekunden: 60, pas: 1200 });
    const nachher = zurueckGeladen.letzte;
    const zeile = nachher && nachher.bereiche.find((b) => b.domain === bevorzugt.domain);
    if (!zeile || zeile.gewaehlt !== rang) {
      return { statut: "FAIL", lu: { domain: bevorzugt.domain, erwartet_rang: rang, nach_neuladen: nachher && nachher.bereiche, toasts },
        grund: `apres rechargement, app_config.read_from ne rend plus la source posee pour « ${bevorzugt.domain} »` };
    }

    return { statut: "PASS", lu: {
      heil,
      bereitschaft,
      bereiche_vorher: vorher.bereiche,
      gewaehlter_bereich: bevorzugt.domain,
      wieder_gesetzter_wert: zeile.knoepfe[rang] ? zeile.knoepfe[rang].text : null,
      unveraendert: true,
      schreib_beleg: gespeichert.treffer,
      gewartet_auf_beleg_s: gespeichert.gewartet_s,
      frage_verlangte_wort: wortGefragt,
      fragen: kette.gelesen.map((f) => f && { titel: f.titel, text: f.text, wort: f.wort }),
      toasts,
      bereiche_nach_neuladen: nachher.bereiche,
      hinweis_zeile: (nachher.mono.find((m) => /leise/.test(m.klassen)) || {}).text || null,
      schreibungen: zurueck.schreibungen,
    } };
  },

  // ------------------------------------------------------------
  //  S183 · Diagnose › SYNCHRO › v2-Rollen simulieren / setzen.
  //
  //  Fiche : la simulation (`setzeRollenV2({trocken:true})`) est TOUJOURS
  //  possible et rend le plan ligne par ligne (compte : ancien role → nouveau) ;
  //  le bouton « v2-Rollen jetzt setzen » N APPARAIT que si la simulation a
  //  trouve des comptes a changer (`rvPlan.geaendert>0`) ; l application relance
  //  ensuite « Bereitschaft prüfen » toute seule.
  //
  //  DEUX ISSUES, ET AUCUNE N EST UN VERT FABRIQUE.
  //   · Quand la simulation ne trouve rien a changer, la fonction est jouee en
  //     ENTIER telle que l app l offre : le plan est lu, le toast « Alle Konten
  //     haben bereits eine v2-Rolle » le dit, et le second bouton n existe pas,
  //     par conception. C est un PASS, et `lu` porte le plan lu.
  //   · Quand elle trouve des comptes a changer, appliquer toucherait les
  //     droits SERVEUR des comptes de la campagne et demanderait a chacun de se
  //     reconnecter (ou une heure de jeton) : au milieu d un lauf, c est couper
  //     la branche. On rend BLOCKED en nommant le plan, et le geste complet
  //     s arme par `JOSAN_BE_V2ROLLEN=1`.
  //
  //  ET « GEAENDERT = 0 » DOIT ETRE UNE MESURE, PAS UNE ABSENCE DE LECTURE. Le
  //  fait attendu etait « le bloc 🔎, OU un toast quelconque » : le second
  //  ramassait n importe quoi, et sans bloc de plan le compte tombait a zero
  //  par defaut — c est-a-dire exactement l issue que l en-tete tient pour un
  //  PASS legitime. On exige donc un fait qui appartienne a la simulation : le
  //  bloc `.dg-mono` ouvert par « 🔎 » (DiagnoseView.jsx l.1009-1013), ou le
  //  toast de succes que `rollenV2` n emet QU APRES le retour de
  //  `setzeRollenV2({trocken:true})` (« ✓ … », l.417). Ni l un ni l autre, et
  //  c est BLOCKED : la porte n a peut-etre jamais repondu.
  // ------------------------------------------------------------
  "master-v2-rollen": async (page, o) => {
    await anfangLot(page);
    const nav = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    const { heil, blockiert } = await heilOderBlockiert(page, o);
    if (blockiert) return blockiert;
    const start = await synchroLesen(page);
    if (!start) return { statut: "BLOCKED", lu: { heil }, grund: "la carte « Synchronisation / Echtzeit » (🔄) n est pas rendue sur l ecran Diagnose" };

    const klick = await werkzeugKlicken(page, WERKZEUG.simulieren);
    if (!klick.ok) return { statut: "BLOCKED", lu: { heil, werkzeuge: start.werkzeuge.map((w) => w.text), klick }, grund: klick.grund };

    // Deux issues possibles, et deux seulement : le bloc du plan, ou le toast
    // que la simulation elle-meme emet (« ✓ Alle Konten haben bereits … »).
    const gesammelt = [];
    const da = await warteBis(async () => {
      for (const t of await toastsHolen(page).catch(() => [])) gesammelt.push(t);
      return { s: await synchroLesen(page), toasts: gesammelt.slice() };
    }, (x) => x && x.s && (x.s.mono.some((m) => m.text.indexOf("🔎") === 0)
      || x.toasts.some((t) => fehlerToastP(t) || erfolgToast(t))),
    { sekunden: 90, pas: 1200 });
    const toasts = (da.letzte && da.letzte.toasts) || [];
    const jetzt = da.letzte && da.letzte.s;
    const err = toasts.find(fehlerToastP);
    if (err) return { statut: "BLOCKED", lu: { heil, toasts }, grund: `la simulation des roles v2 a ete refusee : « ${err.text} »` };

    const planZeile = jetzt ? jetzt.mono.map((m) => m.text).find((t) => t.indexOf("🔎") === 0) : null;
    const setzenKnopf = jetzt ? jetzt.werkzeuge.find((w) => w.text.indexOf(WERKZEUG.setzen) === 0) : null;
    const erfolg = toasts.find(erfolgToast);
    if (!planZeile && !erfolg) {
      return { statut: "BLOCKED", lu: { heil, toasts, mono: jetzt && jetzt.mono.map((m) => m.text), gewartet_s: da.gewartet_s },
        grund: "la simulation n a rendu ni son bloc de plan (« 🔎 Simulation — N Konten ») ni son toast de succes (« ✓ … ») en 90 s : rien ne dit que setzeRollenV2({trocken:true}) a repondu, et « aucun compte a changer » serait ici la valeur par defaut d une absence de lecture, pas une mesure" };
    }
    // Le nombre de comptes a changer : il ouvre la ligne du plan, et il est
    // aussi le compteur entre parentheses du second bouton quand il existe.
    const geaendert = planZeile ? (zahlen(planZeile)[0] || 0) : 0;

    if (!setzenKnopf) {
      if (geaendert > 0) {
        return { statut: "FAIL", lu: { plan: planZeile, geaendert, toasts, werkzeuge: jetzt.werkzeuge.map((w) => w.text) },
          grund: `la simulation annonce ${geaendert} compte(s) a changer mais le bouton « v2-Rollen jetzt setzen » n est pas rendu` };
      }
      return { statut: "PASS", lu: {
        heil,
        simulation: planZeile || null, geaendert: 0, toasts,
        beleg_der_simulation: planZeile ? "bloc 🔎" : `toast « ${erfolg.text} »`,
        zweiter_knopf_da: false,
        werkzeuge: jetzt ? jetzt.werkzeuge.map((w) => w.text) : null,
        hinweis: "aucun compte a changer : le bouton « v2-Rollen jetzt setzen » n existe alors pas (rvPlan.geaendert>0), la fonction est jouee en entier telle que l ecran l offre",
      } };
    }

    if (!SCHARF_V2ROLLEN) {
      return { statut: "BLOCKED", lu: {
        heil, simulation: planZeile, geaendert, toasts,
        zweiter_knopf: setzenKnopf.text, wie_scharf_stellen: "JOSAN_BE_V2ROLLEN=1",
      }, grund: `la simulation (lecture seule) est jouee et relue — ${geaendert} compte(s) a changer — mais l application n a pas ete lancee : « v2-Rollen setzen » change les droits SERVEUR des comptes de la campagne et exige de chacun une reconnexion (ou une heure de rafraichissement du jeton), au milieu du lauf des quinze profils du bloc BE. Le geste complet est ecrit et s arme par JOSAN_BE_V2ROLLEN=1.` };
    }

    // --- Le geste arme -----------------------------------------------------
    // 23.09.2026 : branche armee, donc garde d hote avant le geste.
    const wacheArm = stagingWache(page);
    if (!wacheArm.ok) { return { statut: "BLOCKED", lu: { wache: wacheArm }, grund: wacheArm.grund }; }
    const anwenden = await werkzeugKlicken(page, WERKZEUG.setzen);
    if (!anwenden.ok) return { statut: "BLOCKED", lu: { simulation: planZeile, geaendert, anwenden }, grund: anwenden.grund };
    const frage = await frageAbwarten(page, 10);
    if (!frage.ok) return { statut: "FAIL", lu: { simulation: planZeile, geaendert }, grund: "aucune boite « v2-Rollen für alle aktiven Konten setzen? » ne s est ouverte" };
    const boite = frage.letzte;
    const ok = await frageBestaetigen(page, { grund: GRUND("master-v2-rollen · v2-Rollen setzen") });
    if (!ok.ok) { await frageAbbrechen(page); return { statut: "BLOCKED", lu: { frage: boite, ok }, grund: ok.grund }; }
    const fertig = await warteBis(async () => ({ s: await synchroLesen(page), toasts: await toastsHolen(page).catch(() => []) }),
      (x) => x && x.s && x.s.mono.some((m) => m.text.indexOf("✅") === 0), { sekunden: 120, pas: 1500 });
    const nachToasts = [].concat((fertig.letzte && fertig.letzte.toasts) || [], await toastsSammeln(page, { sekunden: 4 }));
    const nachher = fertig.letzte && fertig.letzte.s;
    const angewendet = nachher ? nachher.mono.map((m) => m.text).find((t) => t.indexOf("✅") === 0) : null;
    if (!angewendet) {
      return { statut: "FAIL", lu: { simulation: planZeile, geaendert, frage: boite, toasts: nachToasts, mono: nachher && nachher.mono.map((m) => m.text) },
        grund: "apres confirmation, le bloc du plan n est pas passe de « 🔎 Simulation » a « ✅ Angewendet »" };
    }
    return { statut: "PASS", lu: {
      heil, simulation: planZeile, geaendert,
      frage: { titel: boite.titel, details: boite.details },
      angewendet, toasts: nachToasts,
      bereitschaft_neu: nachher.mono.map((m) => m.text).filter((t) => /⛔|✅/.test(t)),
    } };
  },

  // ------------------------------------------------------------
  //  S183 · Diagnose › SYSTEM-LUPE › Sentinelle (Konstate).
  //
  //  Lecture, et rien d autre : « la Sentinelle ne corrige rien et n ecrit
  //  rien d autre que ses constats : elle est un temoin, pas un acteur »
  //  (SystemLupe.jsx l.30-36). La carte lit `liesKonstate()` et rend les trois
  //  natures nommees par KONSTAT_WORT — `lohn_cent` (l ecart AU CENTIME entre
  //  le Brutto d un homme et la somme de ses lignes DATEV), `alle_gesperrt` (la
  //  porte du planning qui bloque TOUS les hommes d un coup) et
  //  `schreiben_beim_laden` — avec une puce verte, orange ou rouge.
  //
  //  CE QUI FAIT LE PASS : la section est atteinte et relue, avec sa pastille,
  //  son compte de constats, et le detail de chacun quand il y en a. Un ecran
  //  sans constat n est pas un ecran vide : il porte sa phrase (« Keine
  //  Konstate — die Wächter haben nichts zu melden »), et c est elle qu on
  //  relit. La pastille se lit dans sa CLASSE (`kf-chip gruen|orange|rot`),
  //  jamais dans un mot.
  //
  //  ET CETTE PHRASE-LA N ETAIT JAMAIS LUE. `.sec-b .hint` attrapait le PREMIER
  //  `.hint` du bloc, c est-a-dire le SOUS-TITRE que `LupeSec` rend toujours
  //  (SystemLupe.jsx l.71) : `!!hinweis` etait vrai en toute circonstance, la
  //  moitie « l ecran sans constat porte bien sa phrase » ne testait rien, et
  //  le rapport inscrivait le sous-titre sous le nom de la phrase du vide. Les
  //  deux se lisent donc separement, dans l ordre du DOM (`.sec-b > .hint`), et
  //  la phrase du vide n est tenue pour lue que si elle EXISTE et n est PAS le
  //  sous-titre.
  // ------------------------------------------------------------
  "master-lupe-sentinelle": async (page, o) => {
    await anfangLot(page);
    const nav = await zumSchirm(page, o, SCHIRM.diagnose);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const { heil, blockiert } = await heilOderBlockiert(page, o);
    if (blockiert) return blockiert;

    // La SystemLupe est montee sous les sections du haut : on attend sa
    // section plutot que de conclure sur une lecture unique.
    const da = await warteBis(() => sektionLesen(page, SEK.lupe), (s) => !!s, { sekunden: 30, pas: 700 });
    if (!da.ok) return { statut: "BLOCKED", lu: null, grund: "aucune section « SENTINELLE — KONSTATE » (👁) sur l ecran Diagnose : SystemLupe n est pas rendue" };
    const sek = da.letzte;

    const detail = await page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "👁");
      if (!s) return null;
      // LES DEUX `.hint` DU BLOC, DANS L ORDRE DU DOM. Le premier est le
      // sous-titre, que `LupeSec` rend toujours ; le second, s il existe, est
      // la phrase de l etat vide.
      const hinweise = [...s.querySelectorAll(".sec-b > .hint")].map((h) => nu(h.innerText)).filter(Boolean);
      return {
        kopfzeile: nu((s.querySelector(".sec-b .kf-item-z") || {}).innerText),
        hinweise,
        untertitel: hinweise[0] || null,
        leerSatz: hinweise.length > 1 ? hinweise[1] : null,
        arten: [...s.querySelectorAll(".dg-kats .dg-kat")].map((k) => nu(k.innerText)),
        konstate: [...s.querySelectorAll(".kf-liste .kf-item")].slice(0, 12).map((it) => ({
          art: nu((it.querySelector(".kf-item-t") || {}).innerText),
          wann: nu((it.querySelector(".kf-item-h .fns") || {}).innerText),
          zeile: nu((it.querySelector(".kf-item-z") || {}).innerText).slice(0, 220),
        })),
      };
    });
    if (!detail) return { statut: "FAIL", lu: sek, grund: "la section 👁 a disparu entre deux lectures" };

    const n = zahlen(detail.kopfzeile);
    const gesamt = n.length ? n[0] : null;
    const lohnCent = n.length > 1 ? n[1] : null;
    if (gesamt == null) {
      return { statut: "FAIL", lu: { sek, detail }, grund: "la ligne d en-tete de la Sentinelle ne porte aucun nombre : le compte de constats n est pas lisible" };
    }
    // L ecran doit dire l une OU l autre : la phrase du vide, ou des constats.
    // La phrase du vide est le SECOND `.hint`, et elle doit differer du
    // sous-titre — sans quoi c est le sous-titre qu on relirait a sa place.
    const echterLeerSatz = !!detail.leerSatz && detail.leerSatz !== detail.untertitel;
    if (gesamt === 0) {
      if (detail.konstate.length) {
        return { statut: "FAIL", lu: { sek, detail, gesamt, konstate_gerendert: detail.konstate.length },
          grund: `la section annonce 0 constat et rend pourtant ${detail.konstate.length} ligne(s) : l en-tete et la liste se contredisent` };
      }
      if (!echterLeerSatz) {
        return { statut: "FAIL", lu: { sek, detail, gesamt, untertitel: detail.untertitel, leer_satz: detail.leerSatz },
          grund: "la section annonce 0 constat mais ne rend pas sa phrase d etat vide : le bloc ne porte que son sous-titre (SystemLupe.jsx l.71), pas « Keine Konstate — die Wächter haben nichts zu melden. » (l.98), et un ecran vide sans sa phrase est un ecran qui se tait" };
      }
    } else if (!detail.konstate.length) {
      return { statut: "FAIL", lu: { sek, detail, gesamt, konstate_gerendert: 0 },
        grund: `la section annonce ${gesamt} constat(s) et ne rend aucune ligne : l en-tete et la liste se contredisent` };
    }

    return { statut: "PASS", lu: {
      heil,
      titel: sek.titel, ampel: sek.chips[0] || null,
      kopfzeile: detail.kopfzeile, gesamt, lohn_cent: lohnCent,
      arten: detail.arten, konstate: detail.konstate,
      untertitel: detail.untertitel,
      leerer_satz: gesamt === 0 ? detail.leerSatz : null,
    } };
  },
};
