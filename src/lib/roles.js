import { emLow } from "./format.js"; import { kontoProfile } from "./lohnKontoProfile.js"; import { liveRollen, paieGesperrt, rechtOderStandard, ansichtOffen, rechteGeladen } from "./rechteSpeicher.js"; import { ansichtenGemerkt } from "./ansichtenGedaechtnis.js"; // W4 · 27.10.2026 : la table vivante des droits (role_permissions), module-feuille

// ---------- Rollen & Zugriff Disposition (V10) ----------
// P5 (décision 18.07) : ROLLEN_DEF porte le code démo (PIN) de chaque profil
// Dispo — les 3 nouveaux profils = teamleiter / verwaltung / fuhrpark.
// n°108 : + « projektmanager » — le profil qui porte Projekte & Nachträge.
export const ROLLEN_DEF={chefin:"",teamleiter:"",einsatzleiter:"",statistiker:"",kraftstoff:"",fuhrpark:"",verwaltung:"",lohn:"",material:"",lnb:"",projektmanager:"",unterkunft:"",fahrgemeinschaft:"",qm:""};
// DÉCISION 08.08 (Proprietaire) : « le unterkunft doit etre un profil a part … le
// fahrgemeinschaft doit egalement etre un profil a part ». Ils étaient des
// ÉCRANS partagés entre Einsatzleitung, Verwaltung et Fuhrpark ; ils
// deviennent des MÉTIERS, avec quelqu'un qui en répond. Placés juste après
// l'Einsatzleitung : ce sont ses deux satellites d'exploitation.
export const DROLE_ORDER=["chefin","teamleiter","einsatzleiter","unterkunft","fahrgemeinschaft","statistiker","projektmanager","lohn","kraftstoff","fuhrpark","verwaltung","material","lnb","qm"];
// P3→P5 : « Kraftstoff » et « Fuhrpark » sont deux profils DISTINCTS (Wortlaut
// 17.07 : « fuhrpark est un profil a lui tt seul il ne doit pas etre melanger a
// krafstoff »). Décision 18.07 : les 3 nouveaux profils = Teamleiter / Verwaltung
// / Fuhrpark ; « Controlling » est renommé « Statistiker » (Wortlaut : « tu vas
// changer u vs mettre statistiker »). Einsatzleiter = Einsatzplaner (un seul profil).
// ============================================================
//  01.10.2026 · WORTLAUT 286 ET 287 — LE QUINZIÈME PROFIL.
//
//  Proprietaire a tranché : « on est entrain de le creer », « oui personne a part
//  entiere rien avoir avec le teamleiter », et l'avertissement qui commande
//  tout ce bloc : « Attention le qualitätsmanager n est pas le teamleiter..
//  tout ces roles et ses droit sont exactement decrit dans le concept. »
//  Puis (287) : « il ne donne pas d ordre il vorschlagen ».
//
//  CE QUE CELA INTERDIT, ET C'EST UNE CONSIGNE CONTRE UNE TENTATION PRÉCISE :
//  copier la ligne du Teamleiter et l'ajuster. Chaque droit de ce profil est
//  lu dans `docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md`, section par
//  section, et rien n'est déduit d'un profil voisin. Là où le concept se
//  taisait, le trou a été RELEVÉ et rendu à Proprietaire, jamais comblé en silence
//  ni fermé par prudence : un refus silencieux est ce que cette maison traque.
//
//  « IL PROPOSE, IL N'ORDONNE PAS » se lit dans la matrice et pas seulement
//  dans le concept : trois écritures, et pas une de plus, aucune qui décide à
//  la place d'une Abteilung. Il libère un modèle, il ouvre un dossier d'écart,
//  il prépare une pièce de preuve. Il ne détermine ni salaire, ni tarif, ni
//  affectation, ni sanction (concept §7), et il ne règle aucune règle de la
//  file de décision (Wortlaut 286, réponse 10).
// ============================================================
import { DROLE_LABEL } from "./profilWort.js"; export { DROLE_LABEL };
// ------------------------------------------------------------
//  L'ICÔNE D'UN PROFIL DIT SON MÉTIER (10.08.2026).
//
//  Douze profils portaient le symbole de leur travail — la couronne, la
//  boussole, la pompe, le fourgon — et deux portaient un CLASSEUR :
//  `verwaltung: "🗂️"` et `projektmanager: "📁"`. Sur la page de choix du
//  profil, ces deux-là étaient donc les seuls à ne rien dire de ce qu'on
//  fait derrière : deux dossiers gris au milieu d'un jeu de métiers.
//
//  🪪 — la Verwaltung tient les DOSSIERS DES PERSONNES : Scheine,
//       Prüfungsscheine, pièces médicales, formations et leurs Ablaufdaten.
//       Sa description commence par « Mitarbeiter-Dossiers ».
//  📐 — le Projektmanager tient le CADRE CONTRACTUEL : le Soll commandé
//       contre le Ist exécuté, et le Nachtrag quand l'un dépasse l'autre.
//
//  Une icône par profil, jamais deux fois la même : c'est ce qui la rend
//  reconnaissable d'un coup d'œil (garde-fou dans roles.test.js).
// ------------------------------------------------------------
export const DROLE_IC={master:"👑",chefin:"💼",teamleiter:"🎯",einsatzleiter:"🧭",statistiker:"📊",lohn:"💶",kraftstoff:"⛽",fuhrpark:"🚐",verwaltung:"🪪",material:"📦",lnb:"✅",projektmanager:"📐",unterkunft:"🏠",fahrgemeinschaft:"🚗",qm:"🔍"};
export const DROLE_DESC={chefin:"voller Zugriff (wie Master)",teamleiter:"Koordination · Aufgaben zuweisen & überwachen · Eskalationen · Sakra-Kanal · Verlauf global",
  // ============================================================
  //  12.08 · DÉFAUT n°107 — LA FICHE ANNONÇAIT MOINS QUE LE PROFIL NE PEUT.
  //
  //  S-049 mesuré à l'écran : en Einsatzleitung, la section « UNTERKUNFT &
  //  FAHRTEN » est bien là, avec Unterkunft ET Fahrgemeinschaft. La décision
  //  du 08.08 est donc appliquée dans la matrice (`DROLE_VIEWS`).
  //
  //  Mais la fiche qu'on lit AVANT de choisir son profil, elle, s'était
  //  arrêtée à l'état d'avant : « Cockpit · Planung · Bilanz · WhatsApp ·
  //  Mitteilungen · Anträge ». Ni logements ni covoiturage.
  //
  //  Deux conséquences réelles : celui qui choisit son profil ignore qu'il
  //  aura la main sur les lits et les trajets ; et celui qui cherche « qui
  //  s'occupe des logements ? » ne pensera pas à l'Einsatzleitung — alors que
  //  la décision du 08.08 en fait justement « ses deux satellites
  //  d'exploitation ».
  //
  //  Miroir du S-087 : là, le libellé annonçait PLUS que la règle. Ici, moins.
  // ============================================================
  einsatzleiter:"Cockpit · Planung · Bilanz · Unterkunft & Fahrgemeinschaft · WhatsApp · Mitteilungen · Anträge (nur Urlaub/Krank/Tausch)",
  statistiker:"Rentabilität je Baustelle · Kosten-Zuordnung (Vorschläge) · Kostenmodell · Defizit-Analyse",kraftstoff:"Kraftstoff-Anfragen · Belege & Konten · Bericht · Wochenplan (nur Lesen, Spalte „mit Auto“)",
  fuhrpark:"Fahrzeugliste · Zuordnung Auto↔MA · TÜV & Wartung · Ereignisse · Fahrten je Fahrzeug · Kfz-Kosten · Wochenplan (Lesen)",
  verwaltung:"Mitarbeiter-Dossiers (inkl. medizinisch) · Schulungen · Urlaub-Verwaltung · Kosten · PSA & Kleidung",
  lohn:"Lohnabrechnungen & Stundenlöhne",material:"nur Material je Woche",
  lnb:"Leistungsnachweise prüfen & verwalten",
  projektmanager:"Projekte je Kunde/Projekt-Nr · Budget & Soll einstellen · Soll/Ist je KW/Monat/Jahr · Nachträge erkennen, einreichen, exportieren",
  unterkunft:"Unterkünfte · Belegung & Kapazität · Verträge & Zahlungen · Leerstand · Wochenplan (Lesen) · Abwesenheiten",
  fahrgemeinschaft:"Fahrgemeinschaften vorschlagen & bestätigen · Startpunkt Unterkunft · Fahrzeugliste (Lesen) · Wochenplan (Lesen)",
  // 01.10.2026 · Wortlaut 286 et 287. La fiche COMMENCE par l'écran
  // d'atterrissage (règle n°156), et le premier mot de celle-ci est donc le
  // Baustellen-Postfach, tranché par le §18 du concept contre la proposition
  // de son §12. Chaque segment qui suit est une Aufgabe du concept et non une
  // vue de plus : la libération des modèles (Aufgabe 1), les contrôles de
  // chantier (3), les écarts et leurs mesures (4 et 5), la qualité des
  // données (9). Aucun segment ne promet un pouvoir : « il ne donne pas
  // d'ordre il vorschlagen ».
  qm:"QM-Übersicht · Baustellen-Postfach · Audit-Probe & Nachweis-Paket · Baustellenkontrollen · Abweichungen & Maßnahmen · QM-Freigabe der Vorlagen · Datenqualität · Berichte"};
// 06.11.2026 · Inhaber : « qu'on ne voie plus les e-mails » (+ relecture coord. 06.11 : B1, M5, m3). nameSauber : un « nom » qui contient @ est VIDE. nameAusEmail : « anna.meier » → « Anna Meier », « p.nom » → « P. Nom », « o'brien » → « O'Brien », coupé au +, NFC.
export const FUNKTIONS_ADRESSEN=Object.freeze(["dispo","admin","master","info","office","kontakt","buero","service","test","chef","team","zentrale","disposition"]); export function nameSauber(x){if(typeof x!=="string")return "";const s=x.normalize("NFC").trim();return s.includes("@")?"":s;}
const grossAnfang=(x)=>{const g=x[0].toUpperCase();return (g.length===1?g:x[0])+x.slice(1).toLowerCase();}; export function nameAusEmail(email){if(typeof email!=="string")return "";const e=email.normalize("NFC").trim();if(!e)return "";return e.split("@")[0].split("+")[0].split(/[._\s]+/).map(t=>t.replace(/[^\p{L}'’-]/gu,"").replace(/^['’-]+|['’-]+$/g,"")).filter(Boolean).map(t=>t.length===1?(t.toUpperCase().length===1?t.toUpperCase()+".":t):t.split("-").filter(Boolean).map(x=>x.split(/(['’])/).map(y=>!y||/^['’]$/.test(y)?y:grossAnfang(y)).join("")).join("-")).join(" ");}
export function dpAvatarId(email){return "d:"+emLow(email);}       // clé photo réutilisant le mécanisme foto:
const istFunktionsWort=(w)=>{const f=(x)=>String(x||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").normalize("NFKD").replace(/[̀-ͯ]/g,"").toLowerCase().trim();const v=f(w);return !!v&&(FUNKTIONS_ADRESSEN.includes(v)||Object.keys(DROLE_LABEL).some(k=>f(k)===v)||Object.values(DROLE_LABEL).some(l=>f(l)===v));};
export function dispoName(email,dispoProfiles,konten){void konten;return personName(email,dispoProfiles);} // 06.11 (relecture P2C, B1) : passe par LA fonction des noms ; plus jamais un libellé de rôle comme nom
const istFunktionsAdresse=(a)=>istFunktionsWort(a)||istFunktionsWort(String(a||"").split(" ")[0]); export const GEMEINSAMES_KONTO="Gemeinsames Konto";
// 06.11.2026 (relecture P2C, B1) — LA fonction des noms (cloche, push, Verlauf, Dispo-Team, chat) : nom du profil (ou `name` donné) → nom tiré de l'e-mail → « Kollege ». Une adresse de fonction (FUNKTIONS_ADRESSEN, rôle) n'est JAMAIS la source d'un nom : « Gemeinsames Konto ». Jamais l'e-mail.
export function personName(email,dispoProfiles,name){const p=(dispoProfiles||{})[emLow(email)];const n=nameSauber(typeof name==="string"?name:"")||nameSauber(p&&p.name);if(n)return n;const a=nameAusEmail(typeof email==="string"?email:"")||nameAusEmail(typeof name==="string"?name:"");if(!a)return "Kollege";return istFunktionsAdresse(a)?GEMEINSAMES_KONTO:a;}
// Prénom de l'utilisateur connecté (Dispo) pour les SALUTATIONS — Wortlaut 19.07 : « Guten Morgen <Prénom> », JAMAIS le libellé de rôle ; "" si aucun nom.
// 06.11.2026 (relecture coord., B1) : le prénom tiré de l'e-mail est refusé s'il est une initiale, un rôle (clé ou libellé de DROLE_LABEL) ou une adresse de fonction (FUNKTIONS_ADRESSEN).
export function dispoVorname(email,dispoProfiles){
  const p=(dispoProfiles||{})[emLow(email)], n=nameSauber(p&&p.name), v=n?"":(nameAusEmail(email).split(" ")[0]||"");
  return n?n.split(/\s+/)[0]:(v.endsWith(".")||istFunktionsWort(v)?"":v);}
// 30.09.2026 · Wortlaut 260 : « le nom complet de qui signe, sinon son e-mail » — REMPLACÉ le 06.11.2026 (Proprietaire, via la coordination) : « nom tiré de l'e-mail ». name → nameAusEmail → "" ; jamais l'e-mail, jamais un rôle, jamais un tiret.
export function unterzeichnerName(email,dispoProfiles){const p=(dispoProfiles||{})[emLow(email)];const a=nameAusEmail(email);return nameSauber(p&&p.name)||(istFunktionsWort(a)?"":a);}
// Prénom générique depuis un nom complet (MA ou Dispo) — 1er token, jamais vide-rôle.
export function vornameVon(name){return String(name||"").trim().split(/\s+/)[0]||"";}
// ============================================================
//  n°307 · L'ANNUAIRE DISPO SE RÉ-ÉCRIVAIT SANS FIN DÈS QUE DEUX SESSIONS
//  DU MÊME ACCÈS PORTAIENT DEUX PROFILS (21.08.2026).
//
//  L'auto-inscription (App.jsx, écran Disposition) promettait « n'écrit que
//  si absent / rôle changé », et elle tenait parole POUR UNE SEULE session :
//  mesuré en production, entrer et sortir de la Disposition, entrer et
//  sortir d'une Mitarbeiter-Ansicht, n'écrivait RIEN.
//
//  Mais l'annuaire garde UN drole par E-MAIL, alors que le drole est un fait
//  de SESSION : le profil que CE navigateur affiche en ce moment. Deux
//  onglets du même accès — Administrator ici, Geschäftsführung là — voyaient
//  donc chacun, au balayage des 15 s, « le rôle a changé », et le
//  corrigeaient. Chacun défaisait l'autre, POUR TOUJOURS, sans un seul geste
//  humain : versions 3472 → 3482 en deux minutes, une écriture par session et
//  par cycle, un pas de deux par tour (la signature des relevés du 20 et du
//  21.08). Et le Showroom, qui adresse un message à une FONCTION
//  (`roster.filter(p => p.drole === r)`), voyait cette fonction clignoter.
//
//  La clause qui manquait n'est pas « ne plus jamais réécrire » — c'est
//  « ce que CETTE session a déjà inscrit, elle ne le ré-inscrit pas ». Une
//  divergence qu'on n'a pas causée vient de quelqu'un d'autre : ce n'est pas
//  à nous de la corriger dans son dos, à son insu, en boucle.
//
//  `zuletzt` = le drole que cette session a déjà établi (null quand la
//  session est neuve). L'ABSENCE de fiche passe avant tout le reste (raison
//  d'être de l'auto-inscription : messagerie & Showroom, même sans Master),
//  mais UNE fois par session — R3.4 : refusée, elle repartait à chaque vue
//  (Prod 3.3 lesend : 137 ×) ; elle se rattrape à la session suivante.
// ============================================================
export function dispoEintragFaellig({email,drole,dispoProfiles,zuletzt}={}){
  const em=emLow(email);
  if(!em)return{schreiben:false,grund:null,schluessel:"",eintrag:null};
  const cur=(dispoProfiles||{})[em];
  const eintrag={...(cur||{}),email,drole};
  if(!cur)return zuletzt===drole?{schreiben:false,grund:"versucht",schluessel:em,eintrag}:{schreiben:true,grund:"neu",schluessel:em,eintrag};
  if(cur.drole===drole)return{schreiben:false,grund:null,schluessel:em,eintrag};
  if(zuletzt===drole)return{schreiben:false,grund:"fremde_sitzung",schluessel:em,eintrag};
  return{schreiben:true,grund:"rollenwechsel",schluessel:em,eintrag};}
// A4 (Wortlaut §8/§21 : « tout les profils doivent avoir la vue du plannung
// general et les statistiques ») : socle LECTURE commun à TOUS les profils
// Dispo = le Wochenplan + le pack statistiques de base. L'ÉCRITURE du plan
// reste restreinte (PlanEdit : seul einsatzleiter/master/chefin éditent ;
// kraftstoff = colonne « mit Auto » uniquement ; material/lnb éditent depuis
// LEUR vue dédiée, pas le plan). Voir DISPO_PLAN_SCHREIBT plus bas.
// P6 : « postfach » (Baustellen-Postfach — dossier chantier en LECTURE, §3.3)
// et « datencenter » (toutes les pièces de l'app, classées automatiquement)
// font partie du socle commun à TOUS les profils Dispo. Wortlaut 24.07 :
// « regarde le concept derriere eingang..copie le dans datacenter et efface
// eingang » — le Datencenter a absorbé le Posteingang (routage par domaine,
// cycle de vie neu→bearbeitet→archiviert, badge) ; l'écran Eingang a disparu.
// 11.09.2026 · ORDRE DE PROPRIETAIRE — « CHAQUE Abteilung doit pouvoir télécharger
// une documentation de tout ce qui se fait dans son Abteilung ». L'écran entre
// donc au SOCLE COMMUN, comme le Wochenplan et le Baustellen-Postfach : il
// n'existe pas de profil sans Abteilung. Ce que chacun y VOIT reste borné par
// le catalogue (`modules/dokumentation/logic.js#abteilungenFuer`) — un profil
// ne documente jamais une autre Abteilung, et l'écran le dit en toutes lettres
// à qui n'a rien à documenter.
// 01.10.2026 · QM2 — « abweichungen » ENTRE AU SOCLE COMMUN, et c est une
// decision, pas une commodite. SIGNALER un ecart est ouvert aux quinze profils
// depuis QM1 (`nichtkonformitaet_melden`), et un droit qui n a pas de porte
// n est pas un droit : la lettre de la Deutsche Bahn nomme le signalement d un
// collaborateur et la reclamation d un client parmi les sept origines d une
// non-conformite. L ecran s ouvre donc a tous, comme le Baustellen-Postfach.
// CE QUE CHACUN Y VOIT RESTE BORNE, et par le module, pas par l ecran :
// `nkSichtbarFuer` ne montre le registre entier qu a ceux qui tiennent
// `nichtkonformitaet` ; les onze autres n y voient que ce qu ils ont
// eux-memes signale. Et les gestes, eux, restent fermes par `torWache`.
// 01.10.2026 · Wortlaut 325 : « assistent » — le Josan-Assistent, le collegue
// virtuel de CHAQUE profil (concept version 4). L ecran est au socle commun ;
// ce que l assistant repond se juge question par question, par le droit du
// profil (lib/assistent/faktenraum.js), jamais par l entree du menu.
// 07.10.2026 · SMART v2, lot B (clause 384, réponse 1 : « Écran d'arrivée »,
// et réponse 2 : le groupe SMART au menu) — « lage » ENTRE AU SOCLE COMMUN.
// La Lage est l'écran par lequel CHAQUE profil entre désormais : son Kompass,
// ses horizons, les sept dimensions et ses ordres à Josan. Le droit de la voir
// est celui d'avoir un profil ; ce qu'elle MONTRE reste jugé fait par fait par
// la file unique (entscheidungenFuer), jamais par l'entrée du menu.
export const LAGE_ANSICHT="lage";
export const STATS_BASE=[LAGE_ANSICHT,"plan","quartal","bilanz","monat","postfach","datencenter","dokumentation","abweichungen","assistent"];
export const DISPO_ALLOW={
 // P5 : GF (chefin) refondue → atterrit sur le Zahlen-Cockpit (gfcockpit) ;
 // Berichte = rapports remontés par toutes les Abteilungen. La GF peut aussi
 // coordonner (koord/todosall/ziele/ueberwachung, Wortlaut 18.07 : « elle peut
 // aussi assigner des tâches à tout le monde … überwachen »). Admin = tout.
 // CORRECTION 3 : « diagnose » (Cockpit System-Health) = EXCLUSIF Administrator
 // (Wortlaut : « Accessible uniquement à l'Administrator »). Absent de chefin
 // & de tous les autres profils → n'apparaît que dans le menu du master.
 // ------------------------------------------------------------
 //  30.09.2026 · D5 (clause 219, section 4A) — « entscheidungen », LA SEULE
 //  VUE NEUVE DE TOUT LE CONCEPT.
 //
 //  Elle va au master et à la Geschäftsführung, et à eux DEUX : le concept la
 //  pose « en première position du groupe GESCHÄFTSFÜHRUNG », et ce groupe
 //  n'existe aujourd'hui que pour ces deux profils (ce sont les seuls à porter
 //  `gfcockpit` et `berichte`). L'ouvrir au Teamleiter ferait paraître chez lui
 //  un groupe qu'il n'a jamais eu, avec une seule entrée dedans : ce serait une
 //  refonte de SON menu, et le n°60 la réserve à Proprietaire. Le Teamleiter atteint
 //  la MÊME file par son radar de Koordination (D4) — il ne perd aucun fait.
 //
 //  ELLE EST AJOUTÉE EN FIN DE LISTE, jamais en tête : `allow[0]` est la vue
 //  d'atterrissage (`startAnsicht`, n°156), et personne ne doit se retrouver
 //  devant un autre écran que celui qu'il ouvrait hier.
 // ------------------------------------------------------------
 master:["datencenter","dokumentation","abweichungen","qmcockpit","unterkunft","fahrgemeinschaft","cockpit","gfcockpit","berichte","koord","todosall","ziele","ueberwachung","monat","finanzen","rentab","statzuord","statkosten","defizit","plan","quartal","bilanz","postfach","fuel","fzliste","fzzuord","fzprotokoll","fzpostfach","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","fzversicherung","fzkosten","material","matverfolgung","ln","wa","unbest","durchfuehrung","msgs","antr","abwesenheiten","lohnauto","lohn","lohnmonat","loehne","speicher","verlauf","projekte","diagnose","stamm","dokumente","schulungen","urlaubverw","bestaetigungen","kosten","psakleidung","medizinisch","notation","todos","konto","showroom","entscheidungen","assistent","lage","auditmappe"],
 chefin:["datencenter","dokumentation","abweichungen","qmcockpit","unterkunft","fahrgemeinschaft","gfcockpit","berichte","cockpit","koord","todosall","ziele","ueberwachung","monat","finanzen","rentab","statzuord","statkosten","defizit","plan","quartal","bilanz","postfach","fuel","fzliste","fzzuord","fzprotokoll","fzpostfach","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","fzversicherung","fzkosten","material","matverfolgung","ln","wa","unbest","durchfuehrung","msgs","antr","abwesenheiten","lohnauto","lohn","lohnmonat","loehne","speicher","verlauf","projekte","stamm","dokumente","schulungen","urlaubverw","bestaetigungen","kosten","psakleidung","medizinisch","notation","todos","konto","showroom","entscheidungen","assistent","lage","auditmappe"],
 // Décision 18.07 : le Teamleiter coordonne et überwacht TOUT (objectifs
 // jour/semaine, s'assure que tous les Anfragen sont répondus, tâches
 // bidirectionnelles avec la GF, escalades LN/Bestätigungen, canal Sakras,
 // Verlauf global). Niveau stats_voll (§3.4). Ses vues propres = koord
 // (Koordinations-Cockpit), todosall (Aufgaben aller Abteilungen + zuweisen),
 // ziele (Tages-/Wochenziele), ueberwachung (Fortschritt zugewiesener Aufgaben).
 // ------------------------------------------------------------
 //  04.09.2026, ronde 7 — « stamm » : LE DROIT EXISTAIT, L'ÉCRAN ÉTAIT FERMÉ.
 //
 //  CE QUI ÉTAIT MESURÉ. Le Wortlaut dit : « la règle d'accès et d'écriture en
 //  détail du tableau de planification peut être changée par l'administrateur,
 //  le geschäftsführer ou LE CHEF D'ÉQUIPE ». `DARF_RECHTE_AENDERN` (plus bas)
 //  le nomme, et l'écran qui porte ce réglage le laisse passer :
 //  `Stammdaten#darfRegelnAendern` (App.jsx) rend les deux sections
 //  « SCHREIBRECHTE » et « NACHWEISE — SPERRREGEL » pour lui. Mais `stamm`
 //  n'était pas dans SA liste de vues : `go()` filtre sur cette liste, et le
 //  Teamleiter ne pouvait JAMAIS atteindre l'écran. Un droit écrit trois fois
 //  dans le code, et hors d'atteinte de la personne à qui il est adressé —
 //  exactement le mensonge d'écran que cette ronde répare.
 //
 //  CE QU'IL GAGNE, NOMMÉ : l'écran Stammdaten dans l'état où la Verwaltung
 //  l'a déjà (Parameter, Pausenregel, liste des Mitarbeiter, Excel), PLUS les
 //  deux sections `darfRegelnAendern` qui sont l'objet de la clause. Ce qui
 //  reste réservé à l'Administrator ne bouge pas d'un octet : DEMO-MODUS,
 //  « App-Datei mit Daten », DISPOSITION-ZUGÄNGE (dispoPin & rôles) sont sous
 //  `istAdmin(drole)` dans le composant, pas sous la liste des vues.
 //  Personne ne PERD rien : c'est un ajout en fin de liste, et `allow[0]`
 //  (la vue d'atterrissage, n°156) reste « unterkunft ».
 // ------------------------------------------------------------
 // 17.09.2026, DECISION DE PROPRIETAIRE (« le teamleiter peut trancher ») — LE DROIT
 // AVAIT SON HOMME, IL LUI MANQUAIT SON ECRAN. Le domaine « entscheidung » (plus
 // bas) nomme le Teamleiter, `entscheidungUmsetzen` (befehle.metier.js) le juge
 // sur ce domaine, et l'ecran qui porte la commande ECRIT SA PROMESSE en toutes
 // lettres : « Nur Geschaeftsfuehrung, Administrator und Teamleiter bewegen eine
 // Entscheidung » (WirtschaftCockpit.jsx). Or ce cockpit ne se monte que sous la
 // vue `rentab` (StatistikBereich.jsx, branche view === "rentab"), qui manquait
 // ici : `go()` filtrait, et le droit restait adresse a quelqu'un qui ne pouvait
 // pas l'atteindre. La fiche « teamleiter-entscheidung-umsetzen » du document
 // d'Abbildung le releve, et le bloc BE l'a mesure a l'ecran.
 // CE QU'IL GAGNE, NOMME : la Rentabilitaet je Baustelle et le Wirtschafts-
 // Cockpit du meme ecran. Les CHIFFRES ne sont pas un gain, il a deja
 // « finanzen » et le socle STATS_BASE. CE QU'IL NE GAGNE PAS : « Regeln
 // aendern » et la Kosten-Zuordnung restent sous darfSchreiben("kosten", …), ou
 // il n'est pas. `allow[0]` reste « unterkunft », sa vue d'atterrissage reste
 // « koord ».
 teamleiter:["unterkunft","fahrgemeinschaft","koord","todosall","ziele","ueberwachung","cockpit",...STATS_BASE,"finanzen","fuel","material","matverfolgung","ln","wa","unbest","durchfuehrung","msgs","antr","abwesenheiten","notation","verlauf","projekte","stamm","rentab","todos","konto","showroom","fzteam"],  // fzteam (12.11.2026, PROPRIÉTAIRE 14:18Z, DECISIONS.md:47) : « Fahrzeuge meines Teams », LECTURE SEULE (TÜV, permis + Kontrolle de son équipe de la semaine, option A) ; FUHRPARK_SCHREIBT inchangé ; la vue ne s ouvre que sous read_from["fuhrpark:team_sicht"]="ein" (ansichtenLive, l.570)
 // Wortlaut 23.07 (11) : l'Einsatzleitung a accès au FUHRPARK (Übersicht
 // voitures, Führerscheine, protocoles) pour planifier entsprechend.
 // Cahier §9 (Bloc 3, 04.08) : Unterkunft (🏠) + Fahrgemeinschaft — la planification
 // les voit et les tient (avec Verwaltung pour les logements, Fuhrpark pour les fahrten).
 // Bloc 15 (mission 48) : « Le suivi doit être accessible au : Lohnmanager ;
 // Einsatzleiter ; Geschäftsführer ; Admin. » — l'Einsatzleitung reçoit
 // lohnauto en LECTURE : le LohnBereich ne lui montre QUE le suivi Büro/
 // Baustelle (segments réduits), sans saisie ni validation.
 // 30.09.2026 . Wortlaut 264 : « le Einsaztleiter doit avoir acces a tout ce qui concerne le material » : la vue « material » entre dans son menu, a cote de Material-QR.
 einsatzleiter:["cockpit",...STATS_BASE,"material","matverfolgung","unterkunft","fahrgemeinschaft","fzliste","fzzuord","fzprotokoll","fzpostfach","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","wa","unbest","durchfuehrung","msgs","antr","abwesenheiten","notation","todos","konto","showroom","stamm","todosall"],  // §0 bis 23 h 25 (Proprietaire) : « le einsatzleiter doit pouvoir voir les stammdaten » — LECTURE ; l'ecriture du registre reste au domaine « verwaltung » [master, chefin, verwaltung]   // QCM C5 (Inhaber b, 30.10.2026) : « Seulement attribuer des tâches » — Alle Aufgaben + Zuweisen ; die Ziele bleiben zu   // G40 (Proprietaire 09.11) : « l'Einsatzleitung ne voit EN AUCUN CAS les salaires » — plus de vue lohnauto (remplace Q23 du 02.09)
 // P7 : le Statistiker consolide TOUS les Kosten qui remontent (Lohn/Kraftstoff/
 // Material/kosten_positionen) avec Vorschlag de Zuordnung, calcule la rentabilité
 // par chantier (auto + Pauschal-Umlage carburant), erfasst ses propres Kosten
 // (flexible) et analyse les chantiers déficitaires (mesures + chiffres).
 // DÉCISION 08.08 — UNTERKUNFT, profil à part entière. Son module, plus ce
 // qu'il faut pour en répondre : le plan (qui dort où dépend de qui travaille
 // où), les ABSENCES (un absent libère un lit — c'est la donnée qui commande
 // le taux d'occupation) et la Fahrgemeinschaft en LECTURE, puisque le départ
 // d'un covoiturage part de l'hébergement actif avant l'adresse privée.
 unterkunft:["unterkunft","fahrgemeinschaft",...STATS_BASE,"abwesenheiten","msgs","todos","konto","showroom"],
 // DÉCISION 08.08 — FAHRGEMEINSCHAFT, profil à part entière. Son module, plus
 // les deux sources dont sa logique dépend : l'UNTERKUNFT (point de départ) et
 // la flotte en lecture (Fahrzeugliste + Auto↔Mitarbeiter : savoir qui a une
 // voiture est la condition d'un covoiturage).
 fahrgemeinschaft:["fahrgemeinschaft","unterkunft",...STATS_BASE,"fzliste","fzzuord","abwesenheiten","msgs","todos","konto","showroom"],
 // AUDIT 08.08 — le Statistiker était le SEUL profil sans « msgs ». Personne
 // ne pouvait lui écrire depuis l'app, et lui ne pouvait répondre à personne :
 // il devait consolider les coûts de toutes les Abteilungen sans messagerie.
 statistiker:[...STATS_BASE,"rentab","statzuord","statkosten","defizit","projekte","finanzen","msgs","todos","konto","showroom"],
 // A4 : + le pack STATS_BASE (dont "plan" en LECTURE SEULE — PlanEdit gèle
 // toute mutation pour ce rôle, sauf la colonne « mit Auto » §3.2).
 // ------------------------------------------------------------
 //  LES DEUX CONSIGNES, DANS L'ORDRE — à lire avant de « corriger » ceci.
 //
 //  Le Wortlaut dit DEUX choses sur Kraftstoff et Fuhrpark, et la seconde
 //  révise la première :
 //
 //   ① « tout le menu fuhrpark qui est dans kraftstoß doit etre transferer
 //      au profil fuhrpark et EFFACER de kraftstoff » → transfert net.
 //   ② plus tard : « le kraftstoß manager doit avoir COMPLETEMENT ACCES au
 //      fuhrparkt EN MODE LESEN UNIQUEMENT nur ».
 //
 //  ② l'emporte : le Kraftstoff garde donc les onze écrans `fz*`, mais EN
 //  LECTURE. « Ne pas mélanger les profils » (17.07) sépare les MÉTIERS et
 //  l'écriture — pas le droit de regarder.
 //
 //  Le 11.08 j'ai retiré ces onze vues en ne citant que ① ; le test
 //  `audit.menues` (d) l'a refusé, et il avait raison. La séparation qui
 //  compte est celle de l'ÉCRITURE : voir SCHREIB_BEREICHE plus bas, où
 //  `fuhrpark` n'appartient qu'au Fuhrpark.
 // ------------------------------------------------------------
 kraftstoff:["fzliste","fzzuord","fzprotokoll","fzpostfach","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","fzversicherung","fzkosten",...STATS_BASE,"fuel","msgs","todos","konto","showroom"],
 // Fuhrpark = profil SÉPARÉ de Kraftstoff (Wortlaut 17.07 : « fuhrpark est
 // un profil à lui tout seul … ses menus doivent être ultra détaillés » ;
 // 18.07 : transfert net depuis Kraftstoff). SIX menus détaillés :
 // Fahrzeugliste (fzliste) · Zuordnung Auto↔MA (fzzuord) · TÜV & Wartung
 // J-60/J-30 (fzwartung) · Ereignisse (fzereignis) · Fahrten je Fahrzeug
 // reconstituées (fzfahrten) · Kfz-Kosten → Statistiker/Verwaltung (fzkosten).
 // + Wochenplan (Lesen, colonne fahrzeug) & pack stats de base (§3.4).
 fuhrpark:["fahrgemeinschaft",...STATS_BASE,"fzliste","fzzuord","fzprotokoll","fzpostfach","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","fzversicherung","fzkosten","msgs","todos","konto","showroom"],
 // Verwaltung (P5) : cinq menus DÉTAILLÉS — Dokumente/Scheine (pilote le blocage
 // planbar J-30/J-7), Ausbildung/Schulungen, Urlaub-Verwaltung (Übertrag verfällt 30.03),
 // Kosten (remontent au Statistiker P7), medizinische Unterlagen (accès loggé
 // DSGVO). + Stammdaten, Anträge (Urlaub/Krank), stats de base & Wochenplan.
 // DÉCISION 08.08 (Proprietaire) : « le module kfz versicherung et kfz kosten doit
 // etre vue egalement par le profil verwaltung ». C'est cohérent avec son
 // métier — elle tient déjà les Kosten, les assurances et taxes véhicules en
 // font partie ; elles ne remontaient qu'au Kraftstoff et au Fuhrpark.
 // (« Abwesenheiten » y était déjà : rien à ajouter de ce côté.)
 verwaltung:["unterkunft",...STATS_BASE,"dokumente","schulungen","urlaubverw","bestaetigungen","kosten","psakleidung","medizinisch","fzversicherung","fzkosten","stamm","antr","abwesenheiten","msgs","todos","konto","showroom"],
 // 11.08 (Proprietaire) : « durchfuhrung doit aussi etre vue et bearbeitet par le
 // lohn manager », puis « oui le lohn doit voir tout ça ».
 //
 // Le Prüfassistent envoie la Lohnbuchhaltung là où le problème se trouve —
 // mais `go()` filtre sur CETTE liste et ignore en silence ce qui n'y est pas.
 // Trois destinations manquaient : le clic promettait, puis rien.
 //   durchfuehrung → le constat qui COMMANDE la paie (règle ①)
 //   unbest        → la confirmation, l'autre porte de l'argent (règle ②)
 //   fuel          → la retenue carburant qui n'est pas arrivée (règle ⑧)
 // (`plan`, visé par les règles ⓪ et ③, venait déjà de STATS_BASE.)
 //
 // C'est un droit de VOIR. Le droit d'écrire reste séparé (`rechteDienst`) :
 // seul `durchfuehrung` a été ouvert à l'écriture, parce que Proprietaire l'a
 // nommé — « vue ET bearbeitet ».
 lohn:[...STATS_BASE,"lohnauto","lohnmonat","lohn","loehne","unbest","durchfuehrung","fuel","antr","abwesenheiten","msgs","todos","konto","showroom","urlaubverw"],   // QCM B7 (Inhaber b, 30.10.2026) : « la paie voit les jours des congés »
 material:[...STATS_BASE,"material","matverfolgung","msgs","todos","konto","showroom"],
 lnb:[...STATS_BASE,"ln","projekte","speicher","msgs","todos","konto","showroom"],   // 04.12 (Proprietaire : « oui c est neccessaire ») : VOIR Projekte pour atteindre LN-Versand ; l arrivée reste la Lage (startAnsicht), « ln » reste son écran de métier ; aucun droit d'écrire (rechteDienst inchangé)
 // n°108 : le Projektmanager — Projekte & Nachträge + le socle commun.
 // « projekte » en TÊTE : c'est sa vue d'atterrissage (allow[0]).
 projektmanager:["projekte",...STATS_BASE,"rentab","msgs","todos","konto","showroom"],
 // ------------------------------------------------------------
 //  01.10.2026 · LE QUALITÄTSMANAGEMENT — LU DANS LE CONCEPT, SECTION PAR
 //  SECTION, ET JAMAIS DÉDUIT D'UN PROFIL VOISIN (Wortlaut 286).
 //
 //  `postfach` EN TÊTE, donc écran d'atterrissage (n°156). Tranché par le §18
 //  du concept CONTRE la proposition de son §12 : les trois portes de son
 //  travail, l'AKTE, la Checkliste et « Kontrolle vorbereiten », sont des
 //  boutons de la carte du chantier dans le Baustellen-Postfach, tandis que
 //  `projekte` montrerait le cadre contractuel et les montants des avenants
 //  que le §11 lui ferme, et y signerait ses gestes « Projektmanager ».
 //  `postfach` est retiré du socle pour n'y figurer qu'une fois : une vue en
 //  double ne casse rien, mais une liste qui se répète ne se relit pas.
 //
 //  CE QUE CHAQUE VUE FAIT LÀ, par le concept : `projekte` en LECTURE pour la
 //  concordance du plan, du constat, du nachweis et de la facture (Aufgabe 6) ;
 //  `entscheidungen` pour lire la file par son périmètre (§12 rang 2 ; il n'y
 //  règle aucune règle, Wortlaut 286 réponse 10) ; `dokumentation` et
 //  `datencenter` pour l'audit documentaire et les empreintes ; `ln` pour la
 //  couverture et les divergences ; `plan`, `durchfuehrung` et `bestaetigungen`
 //  pour les trois états que le §9 interdit de confondre ; `dokumente` et
 //  `schulungen` pour la validité des pièces à la date de la prestation, avec
 //  le masque du médical (Wortlaut 286 réponse 9) ; `material`, `fzliste`,
 //  `unterkunft`, `fahrgemeinschaft` et `fuel` pour les faits qu'un même écart
 //  traverse (exemple transversal du §6) ; `berichte` pour ce qui monte et pour
 //  le sien ; `verlauf` pour l'analyse de cause ; `msgs` pour son périmètre.
 //
 //  CE QUI N'Y EST PAS, ET POURQUOI, car un refus doit dire son motif :
 //  `medizinisch` (le contenu reste à la Verwaltung, §19) ; `lohn`, `lohnauto`,
 //  `lohnmonat`, `loehne` (« Il NE VOIT PAS la paie », réponse 8) ; `rentab`,
 //  `statzuord`, `statkosten`, `defizit` (les tarifs et la Kosten-Zuordnung,
 //  fermés par le §11) ; `diagnose` et `stamm` (§12, nommés) ; `koord`,
 //  `todosall`, `ziele`, `ueberwachung` (ce sont les vues du Teamleiter, et le
 //  concept ne les lui donne pas : « il ne donne pas d'ordre ») ;
 //  `matverfolgung`, que le §12 ne nomme pas et que je n'ajoute donc pas.
 //
 //  QUATRE VUES QUE LE §12 PROPOSAIT ET QUE DES DÉCISIONS ANTÉRIEURES FERMENT.
 //  Je les retire toutes les quatre, et la règle que j'applique est la même à
 //  chaque fois : le §12 est une section de PROPOSITION écrite le 01.10, pas la
 //  version 1 du concept qui fait foi, et une proposition n'étend pas un
 //  cloisonnement décidé. Chacune est rendue à Proprietaire, et chacune est un mot
 //  dans cette liste s'il la veut.
 //
 //   · `entscheidungen` — réservée au master et à la Geschäftsführung ; le
 //     commentaire de cette matrice dit déjà qu'ouvrir cette vue à un profil de
 //     plus ferait paraître chez lui le groupe « GESCHÄFTSFÜHRUNG » avec une
 //     seule entrée, « et le n°60 la réserve à Proprietaire ». Le dessin tient sans
 //     elle, et même mieux : une règle de la file peut le nommer PROPRIÉTAIRE
 //     d'un fait (Wortlaut 287) sans qu'il voie la file, et ce sont la
 //     Geschäftsführung et le Teamleiter qui la lisent par le filtre
 //     « Qualität ». C'est exactement « il propose, ils voient ».
 //   · `berichte` — la direction seule, mesuré par `audit.kommunikation-rechte`
 //     (« gfcockpit et berichte restent à la direction »). Son Aufgabe 8 n'est
 //     pas perdue : il DÉPOSE son Bericht et le relit par le flux des
 //     Abteilungen, ce que le banc `agenten-jede-abteilung-meldet` mesure pour
 //     lui depuis qu'il est dans `KOORD_ROLLEN`.
 //   · `durchfuehrung` — réservée à ceux qui planifient, surveillent ou paient.
 //     Sa comparaison du plan et du constat (Aufgabe 6) passe par `plan`, par
 //     `ln` et par les deux blocs 07 et 08 de la Wochenbilanz, qui disent
 //     précisément ce qui est sans Leistungsnachweis et sans libération.
 //   · `dokumente` et `schulungen` — et celles-ci ne sont pas un cloisonnement
 //     mais une RÈGLE DE COHÉRENCE que le banc
 //     `die-schreibtuer-von-state-verwaltung` tient : tout profil qui porte un
 //     écran d'écriture de la Verwaltung doit aussi porter la permission
 //     d'écrire, sinon l'écran lui montre des commandes que la porte refuse.
 //     Or le concept lui ferme la Personalakte (§7 : « le service compétent
 //     modifie ses données métier »), et lui donner le droit d'écriture pour
 //     justifier une lecture serait l'inverse de ce qu'il demande. Il lit donc
 //     la validité des pièces là où elle VIT : le `datencenter`, source unique
 //     des documents, qu'il a. Et le masque du médical reste entier et
 //     nécessaire, parce qu'il porte sur les MOTIFS de blocage, que le plan et
 //     les radars lui montrent, et non sur l'écran de la Verwaltung.
 //   · `verlauf`, et c'était le conflit le plus net, retiré et rendu
 //  à Proprietaire. Le §12 du concept, qui est une section de PROPOSITION écrite le
 //  01.10 et non la version 1 qui fait foi, le donnait au neuvième rang pour
 //  l'analyse de cause. Mais la vue du journal entier est un cloisonnement
 //  DÉCIDÉ (n°99) tenu à trois profils, et le banc `szenario.28` le mesure. Or
 //  la version 1 du concept dit l'inverse de l'ouverture, au §7 : « les accès
 //  sensibles restent ciblés et traçables. Un statut suffit lorsque le contenu
 //  détaillé n'est pas nécessaire. » Entre une proposition et une décision, la
 //  décision tient : une proposition n'étend pas un cloisonnement. Son Aufgabe
 //  7 n'est pas pour autant aveugle, car le Verlauf d'un objet qu'il atteint se
 //  lit depuis cet objet ; ce qui lui manque est le journal GLOBAL, et c'est
 //  précisément ce que le n°99 a voulu fermer. À Proprietaire de l'ouvrir s'il le
 //  veut : ce serait un mot dans cette liste.
 //
 //  TROIS VUES QUE LE CONCEPT NE NOMME NI EN OUVERTURE NI EN FERMETURE, et qui
 //  sont relevées à Proprietaire au lieu d'être comblées en silence ou fermées par
 //  prudence : `todos`, `konto` et `showroom`. Les quatorze autres profils les
 //  portent tous ; `konto` est l'écran de son propre compte, celui vers lequel
 //  `startAnsicht` replie même un compte sans profil. Les fermer ferait de lui
 //  le seul homme de la maison sans accès à son propre compte, ce qui serait
 //  une déduction aussi forte que l'inverse. Elles sont donc ouvertes, dites
 //  ici, et rendues à Proprietaire dans le rapport. Même remarque pour `quartal`,
 //  `bilanz` et `monat`, qui viennent du socle et que le §12 ne nomme pas,
 //  mais dont le §20 suppose l'accès puisqu'il règle les blocs de la
 //  Wochenbilanz pour ce profil.
 // ------------------------------------------------------------
 // ------------------------------------------------------------
 //  01.10.2026, CORRECTION DE PROPRIETAIRE : « nn il doit lire ca..pour pouvoir
 //  signaler quand linfo est manquante ».
 //
 //  La réponse 8 de la clause 286 avait fermé la paie, et j'avais écrit que la
 //  paie était sauve. Proprietaire corrige, et son propre concept lui donne raison :
 //  l'exemple 9 de la section 3 fait relever au Qualitätsmanagement « 144 €
 //  calculés au lieu de 152 € » parce qu'un taux validé est passé de 18 à
 //  19 €/h le 1er octobre et que huit heures du 2 octobre portent encore
 //  l'ancien. Sans lire la paie, ce constat est impossible. Et la section 4
 //  nomme déjà sa matière : « taux applicables, fonctions, dates d'effet,
 //  historique, suppléments et données horaires nécessaires au calcul ».
 //
 //  DEUX VUES, ET SEULEMENT DEUX, parce que c'est ce que le constat demande :
 //  `loehne` porte le taux et sa date d'effet, `lohnauto` porte le résultat
 //  calculé. L'exemple 9 compare exactement ces deux-là. `lohn` et `lohnmonat`
 //  sont les pièces d'abrechnung et le mois clos : ils ne servent pas à voir
 //  qu'une information MANQUE, et ils ne sont donc pas ouverts.
 //
 //  ET L'ÉCRITURE RESTE ENTIÈREMENT FERMÉE : les domaines `lohn`,
 //  `lohn_abzuege`, `lohn_export`, `abschluss` et `buero` ne le nomment pas.
 //  Il lit, il signale, il ne corrige pas : « il ne donne pas d'ordre il
 //  vorschlagen » (Wortlaut 287), et le concept §7 le dit aussi, « le QM ne
 //  détermine pas les salaires ».
 // ------------------------------------------------------------
 // ------------------------------------------------------------
 //  01.10.2026 · QM3, QUESTION DE PROPRIETAIRE : « U as vraiment tout appliquer ce
 //  que je t ai demander pour creer ce profile ? »
 //
 //  NON, ET VOICI CE QUI MANQUAIT, mesure a l appui. La clause 287 dit en
 //  toutes lettres : « Les regles neuves portent besitzer: "qm" (…) Sa file s
 //  ouvre par defaut sur "Meine". » Une file qui s ouvre sur un filtre suppose
 //  un ecran pour la montrer, et QM1 avait FERME la vue `entscheidungen` a ce
 //  profil, au motif qu une proposition du §12 n etend pas un cloisonnement
 //  decide. Le motif etait juste le matin ; la clause 287 est venue l apres-midi
 //  et elle tranche l inverse. Mesure le 01.10 : `entscheidungenFuer("qm", …)`
 //  rendait SEIZE faits, et il n avait aucune porte pour en voir un seul.
 //
 //  DEUX VUES ENTRENT DONC, et pas une de plus.
 //  `qmcockpit` est son Ubersicht — ce que Proprietaire demande le meme jour : « un
 //  module qui guide le Qualitatsmanager a avoir un Ubersicht general de tt ce
 //  qu il a a faire ». Il y lit ce qui l attend, puis ou il en est dans les six
 //  espaces du §8 de son concept.
 //  `entscheidungen` est la file elle-meme, celle que la clause 287 lui donne.
 //  Elle reste UNE file : ni seconde table, ni seconde liste de droits.
 // ------------------------------------------------------------
 // ------------------------------------------------------------
 //  07.10.2026 · Q1 — LES SIX VUES QUE LE CONCEPT LUI DONNAIT ET QUE PERSONNE
 //  N AVAIT OUVERTES. Proprietaire : « il doit avoir l acces egalement a document
 //  & scheine ». La mesure du jour dit que le manque est plus large, et d ou
 //  il vient : le §12 du concept du 30.09 range ces vues aux rangs 3, 5, 6, 8
 //  et 9, et la liste cablee par QM1 s est arretee avant.
 //
 //  CE QUE CHACUNE REPARE, en une ligne, parce qu une vue ouverte sans motif
 //  est une vue qu on refermera au hasard :
 //  `dokumente`    les Scheine eux-memes. Sans elle il VOIT qu une piece
 //                 manque et ne peut pas regarder la piece.
 //  `schulungen`   les Unterweisungen et Fortbildungen. C est la source du
 //                 delai de dix-huit mois de la Gleissicherung : une
 //                 qualification de Sicherungsueberwacher meurt de son
 //                 silence, pas de la date imprimee sur son papier.
 //  `durchfuehrung` le CONSTATE. Le §9 du concept interdit de confondre
 //                 prevu, constate et confirme ; il n avait que deux des trois.
 //  `berichte`     son Qualitatsbericht a la Geschaeftsfuehrung est son
 //                 Aufgabe 8, et l ecran ou les rapports montent lui manquait.
 //  `verlauf`      l analyse de cause (Aufgabe 7) et la tracabilite de ses
 //                 propres acces.
 //  `psakleidung`  l EH&S qu un audit de la Deutsche Bahn regarde, et qui se
 //                 prouve par une remise signee.
 //
 //  TOUTES EN LECTURE, ET C EST LA GARDE. Ouvrir une vue n ouvre aucun droit
 //  d ecriture : la matrice reste celle du §11, `qm_freigabe`,
 //  `nichtkonformitaet` et `akte`, plus la Massnahme du lot Q4. Un ecran se
 //  demande a DISPO_ALLOW, un acte se demande a `darfSchreiben`, et les deux
 //  questions ne se repondent jamais l une par l autre.
 //
 //  CE QUI ETAIT FERME (medizinisch, diagnose, stamm, la paie) EST OUVERT EN
 //  LECTURE depuis le 27.10.2026 — Inhaber : « QM sieht ALLE Menüs, aber nur
 //  LESEND » (20261028030300_w4_qm_alles_lesend, la seule source : la matrice
 //  role_permissions ; cette liste n en est que la copie quand elle n est pas
 //  lue — r35 Q4, 28.10). Montants par personne et sante restent MASQUES
 //  (projections RLS-Lesen) ; aucun `schreiben.*` de plus. `lohnauto`/`loehne` : la regle de taux.
 // ------------------------------------------------------------
 qm:["qmcockpit","postfach",...STATS_BASE.filter((v)=>v!=="postfach"),"projekte",
     "entscheidungen",
     "ln","bestaetigungen","durchfuehrung",
     "dokumente","schulungen","psakleidung",
     "material","fzliste","fzzuord","fzprotokoll","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","fzversicherung","fzkosten","unterkunft","fahrgemeinschaft","fuel",
     "lohnauto","loehne",
     "berichte","verlauf",
     "msgs","todos","konto","showroom",
     // 08.10.2026 · clause 396 (lot Q6) : l Audit-Mappe, l outil que Proprietaire
     // lui donne pour « preparer un audit de la DB ». En fin de liste : son
     // atterrissage ne bouge pas.
     "auditmappe","antr","abwesenheiten","cockpit","gfcockpit","koord","todosall","ziele","ueberwachung","finanzen","rentab","statzuord","statkosten","defizit","fzpostfach","matverfolgung","wa","unbest","lohn","lohnmonat","speicher","diagnose","stamm","urlaubverw","kosten","medizinisch","notation"]};  // r35 Q4 : die 24 Ansichten von 030300 (lesend, Inhaber 27.10), in der Reihenfolge der Matrix ;  // §0 bis 23 h 20 (Proprietaire) : « acces au anfrage de tank et aux urlaub » — « fuel » y etait deja ; LECTURE seule (kraftstoff/tankbeleg_zuordnung/antraege/abwesenheit restent fermes)

// ------------------------------------------------------------
//  R06 · « Le validateur des droits accepte des profils qui n'existent que
//  dans le prototype d'Object » (02.09.2026, agents). `DISPO_ALLOW[r]` ne
//  demandait pas « r est-il un profil » mais « l'objet répond-il quelque
//  chose à r » : `toString`, `constructor`, `valueOf`, `hasOwnProperty` sont
//  tous vrais et aucun n'est un profil. Vingt lignes plus bas, `droleListe`
//  posait déjà la question correctement (`Object.keys`) : c'est cette
//  question-là, et une seule, qui vaut désormais pour toute la maison.
// ------------------------------------------------------------
const PROFIL_NAMEN = new Set(Object.keys(DISPO_ALLOW));
/** `drole` est-il un VRAI profil de la matrice ? (jamais un héritage d'Object) */
export const istProfil = (drole) => PROFIL_NAMEN.has(drole);
/** LES QUATORZE, dans l'ordre de la matrice. Un domaine ouvert à tous
 *  (`chat`, `meldungen`, `lesequittung`…) le dit par cette liste et non par une
 *  copie : une liste recopiée oublie le quinzième profil du jour où il naît. */
export const ALLE_PROFILE = Object.keys(DISPO_ALLOW);
/** Les vues d'un profil — [] pour tout ce qui n'en est pas un. */
export const FZ_TEAM_SICHT = "fuhrpark:team_sicht"; export const ansichtenVon = (drole) => (istProfil(drole) ? ansichtenLive(drole) : []); export const TL_LOHN_LESEN = "lohn:teamleiter_lesen"; export const TL_LOHN_SICHTEN = ["lohnauto", "lohnmonat", "lohn", "loehne"]; const tlLohnAn = () => { try { const k = SCHALTER_KARTE ? SCHALTER_KARTE() : null; return !!k && k[TL_LOHN_LESEN] === "an"; } catch { return false; } }; const tlLohnSicht = (d, l) => (d === "teamleiter" && tlLohnAn() ? [...l, ...TL_LOHN_SICHTEN.filter((v) => !l.includes(v))] : l); export const EL_ENTSCHEIDUNGEN = "zwilling:entscheidungen_einsatzleitung_1223"; const keyAn = (n) => { try { const k = SCHALTER_KARTE ? SCHALTER_KARTE() : null; return !!k && k[n] === "an"; } catch { return false; } }; const elEntscheidungen = (d, l) => (d === "einsatzleiter" && !l.includes("entscheidungen") && keyAn(EL_ENTSCHEIDUNGEN) && keyAn("zwilling:nach_planspiel_1223") ? [...l, "entscheidungen"] : l); /* Z3 (23.12.2026) : « Entscheidungen » en fin de menu de l'Einsatzleitung, seulement avec l'écran d'après le Planspiel ET sa propre clé, livrée AUS ; aucun droit d'écriture ne change. Fiche docs/schalter/zwilling-entscheidungen-einsatzleitung-1223.md */ const ansichtenLive = (d) => elEntscheidungen(d, loehneFiltern(d, tlLohnSicht(d, ansichtenGemerkt(d, ansichtenRoh).filter((v) => v !== "fzteam" || rollenSchalterAn(FZ_TEAM_SICHT))))); /* P47 (42) : décision du propriétaire 07:01Z « Teamleiter et paie : LECTURE SEULE » — sous read_from["lohn:teamleiter_lesen"]="an" (LA clé d A11, 433690 : un seul allumage pour le serveur et l écran), les 4 vues de la paie (t11-decisions) entrent au menu du Teamleiter ; A11 ne sème pas de ligne ansicht.* → la matrice ne les ferme pas tant que la clé est allumée (pour les fermer : AUS) ; AUCUN des 5 domaines d écriture ne bouge ; « loehne » reste soumis à lohn-04 (loehneFiltern) ; DISPO_ALLOW et le standard du catalogue inchangés. AUS = le menu d aujourd hui. Fiche docs/schalter/lohn-teamleiter-lesen.md */ export const LOEHNE_NUR_SAETZE_LESEN = "rollen:loehne_nur_saetze_lesen"; export const loehneOhneRecht = (d) => rollenSchalterAn(LOEHNE_NUR_SAETZE_LESEN) && !rechtOderStandard("lohn.saetze_lesen", d, ["master", "chefin", "lohn"]); const loehneFiltern = (d, l) => (l.includes("loehne") && loehneOhneRecht(d) ? l.filter((v) => v !== "loehne") : l); /* lohn-04 (audit ba-17, 12.11) : sous « ein » rollen:loehne_nur_saetze_lesen, pas de vue « loehne » sans le droit de LIRE les taux (QCM R1, le même que darfLohnsaetze, lohnsaetze.js) ; AUS = le menu d'aujourd'hui. Hors de la mémoire : l'interrupteur se relit à chaque appel. Fiche docs/schalter/rollen-loehne_nur_saetze_lesen.md */ /* fzteam : APRÈS la mémoire, l interrupteur se relit à chaque appel ; AUS = le menu d aujourd hui */ /* PERF 03.11 : une fois par (profil, version de role_permissions) — lib/ansichtenGedaechtnis.js */ const ansichtenRoh = (d) => { const hat = (v) => { if (v === "konto" && DISPO_ALLOW[d].includes(v)) return true; /* R34 · B1 : « Mein Konto » ne lit aucun droit et ne se retire pas par la matrice — un profil qui se connecte voit toujours une entrée */ const o = ansichtOffen(v, d); return o === null ? DISPO_ALLOW[d].includes(v) : o; }; return [...DISPO_ALLOW[d].filter(hat), ...[...new Set(Object.values(DISPO_ALLOW).flat())].filter((v) => !DISPO_ALLOW[d].includes(v) && hat(v))]; };   // W4 · 27.10.2026 : le menu suit `ansicht.<vue>` de role_permissions (réglable dans la matrice) ET les droits que la vue lit (ANSICHT_BRAUCHT : pas de menu sur un refus, Inhaber 27.10) ; sans table, la liste du code. Ordre du code d'abord, les vues accordées en plus ensuite.
/** LE SENS INVERSE : quels profils portent CETTE vue dans leur menu.
 *
 *  30.09.2026 · Wortlaut 263 ⑥ — « le LN signé … revient par PDF au
 *  Leistungsnachweis-Manager ». La maison n'a pas de profil qui s'appelle
 *  ainsi : le Leistungsnachweis-Manager, ce sont les comptes dont le MENU
 *  porte la vue « ln ». Recopier leur liste ailleurs la ferait diverger au
 *  premier profil ajouté ou retiré ; on la LIT donc à la matrice, et le jour
 *  où la Geschäftsführung ouvre la vue à un quinzième profil, la cloche part
 *  aussi chez lui, sans qu'une ligne change. Rend [] pour une vue inconnue —
 *  et l'appelant doit alors le dire, jamais l'avaler. */
export const profileMitAnsicht = (ansicht) =>
  ALLE_PROFILE.filter((r) => ansichtenVon(r).includes(ansicht));   // R3.3 (c) : die LIVE-Matrix (role_permissions, `ansichtenVon`), nicht die Code-Liste DISPO_ALLOW — sonst gingen die LN-Glocken an die alten Halter

// ============================================================
//  15.08 · DÉFAUT n°156 — LE PROFIL S'OUVRAIT SUR L'ÉCRAN D'UN AUTRE MÉTIER.
//
//  L'app décidait l'écran d'accueil ainsi : `useState(allow[0])`. Or `allow[0]`
//  n'est le premier élément d'une LISTE — pas une décision. Trois profils
//  seulement l'avaient choisi (le Projektmanager le dit même en toutes lettres :
//  « projekte en TÊTE : c'est sa vue d'atterrissage »). Pour les autres, la
//  première place revenait au hasard de la rédaction : le spread `...STATS_BASE`
//  mis devant, ou un satellite ajouté en tête le 08.08.
//
//  Mesuré à l'écran (15.08, campagne TEST 3, les 14 profils joués un à un) :
//    Kraftstoff      → Fahrzeugliste        (son métier : les demandes de carburant)
//    Fuhrpark        → Fahrgemeinschaft     (son métier : la flotte)
//    Verwaltung      → Unterkunft           (son métier : les dossiers du personnel)
//    Teamleiter      → Unterkunft           (son métier : la coordination)
//    Lohnbuchhaltung → Wochenplan           (son métier : la paie)
//    Materialwirtsch.→ Wochenplan           · LN-Management → Wochenplan
//    Statistiker     → Wochenplan           · Geschäftsführung → Datencenter
//  — cette dernière alors que son propre commentaire dit depuis P5 qu'elle
//  « atterrit sur le Zahlen-Cockpit ». L'intention était écrite ; personne
//  ne la lisait.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : le métier d'un profil
//  EST déclaré (sa fiche DROLE_DESC, son module dédié), et rien ne le lisait
//  pour choisir où ouvrir l'app. Une valeur incidente — l'ordre d'une liste —
//  tenait le rôle à sa place, sans que personne puisse la relire comme telle.
//
//  L'accueil devient donc une DÉCLARATION. Règle tenue par le banc n156 :
//  la vue d'accueil est autorisée au profil, et la fiche COMMENCE par elle —
//  ce qu'on lit avant de choisir son profil est ce qu'on voit en entrant.
//  Repli sur `allow[0]` si la déclaration manque ou n'est pas autorisée :
//  jamais d'écran noir, jamais d'écran interdit.
// ============================================================
export const DROLE_START={
  master:"datencenter",            // aucun métier unique : l'Administrator voit tout — inchangé
  chefin:"gfcockpit",              // P5, en toutes lettres : « atterrit sur le Zahlen-Cockpit »
  teamleiter:"koord",              // Koordinations-Cockpit
  einsatzleiter:"cockpit",         // déjà juste avant n°156
  unterkunft:"unterkunft",         // déjà juste
  fahrgemeinschaft:"fahrgemeinschaft", // déjà juste
  statistiker:"rentab",            // Rentabilität je Baustelle
  projektmanager:"projekte",       // déjà juste (et écrit)
  lohn:"lohnauto",                 // Lohn (automatisch) — la paie calculée
  kraftstoff:"fuel",               // Kraftstoff-Anfragen
  fuhrpark:"fzliste",              // Fahrzeugliste
  verwaltung:"dokumente",          // Dokumente & Scheine
  material:"material",             // Material je Woche
  lnb:"ln",                        // Leistungsnachweise
  // 01.10.2026 · Wortlaut 287, première décision : le Baustellen-Postfach, et
  // non le module des Projekte. Tranché par le §18 du concept CONTRE la
  // proposition de son §12, et tranché par la mesure : c'est la carte du
  // chantier qui porte les trois portes de son travail, et `projekte`
  // signerait ses gestes « Projektmanager ».
  //
  // 01.10.2026 · QM3 — J'AVAIS MIS `qmcockpit` ICI, ET C'ÉTAIT PASSER PAR
  // DESSUS UNE DÉCISION ÉCRITE. Mon raisonnement était que le §18 avait choisi
  // le Postfach faute d'écran propre, et que l'Übersicht demandée le même jour
  // par Proprietaire changeait la prémisse. Mais la clause 287 ne raisonne pas, elle
  // TRANCHE : « PREMIÈRE DÉCISION, L'ÉCRAN D'ATTERRISSAGE : c'est `postfach`,
  // le Baustellen-Postfach », et la clause 286 donne au concept force de loi.
  // Proprietaire a demandé un module qui le guide, il n'a pas demandé à changer la
  // porte par laquelle il entre. L'Übersicht est donc en TÊTE de son groupe de
  // menu, à un clic, et l'atterrissage revient où la clause le met. Le jour où
  // Proprietaire dira le contraire, cette ligne changera, et pas avant.
  qm:"qmcockpit"};   // QCM C9 · INHABER-ENTSCHEID 30.10.2026 : « écran QM comme écran métier » — la décision que la ligne ci-dessus attendait ; l atterrissage reste la Lage (startAnsicht), la Lage mène désormais à la QM-Übersicht
/** L'écran sur lequel ce profil ouvre l'app. Toujours un écran qu'il a le droit de voir. */
export function startAnsicht(drole){
  // R06 (02.09.2026, agents) : `DISPO_ALLOW["constructor"]` rendait une
  // FONCTION — `allow.includes` levait alors une exception au lieu de replier
  // sur le menu du master. On demande un vrai profil, pas une réponse d'objet.
  // Q06/Q41 · 02.09.2026 — décision de Proprietaire, les 245 : le compte SANS
  // profil connu (KEIN_PROFIL) n'ouvre pas le Datencenter du Master. Il
  // ouvre son propre compte, le seul écran qui ne montre les affaires de
  // personne — et l'app y dit KEIN_PROFIL_TEXT.
  if(drole===KEIN_PROFIL)return "konto";
  // Q06/Q41 · 03.09 (renvoi de la vague 2) : un drole que la matrice ignore ne
  // reçoit plus le menu du Master par la bande — il rejoint KEIN_PROFIL.
  const allow=istProfil(drole)?DISPO_ALLOW[drole]:null;
  if(!allow)return "konto";
  const s=DROLE_START[drole];
  // 07.10.2026 · SMART v2, lot B (clause 384, réponse 1) — LA LAGE EST L'ÉCRAN
  // D'ARRIVÉE DE CHAQUE PROFIL. La règle du n°156 (« on entre par la porte que
  // la fiche annonce en premier ») est levée par cette décision de Proprietaire,
  // pour cet écran et pour lui seul : la Lage porte le Kompass du profil et
  // mène à son écran de métier en un clic. L'écran de métier, lui, reste
  // déclaré dans DROLE_START et se lit par `metierAnsicht`.
  const menu=ansichtenVon(drole);   /* K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-M1) : l'accueil se choisit dans le menu VIVANT (role_permissions) — un écran retiré n'est plus jamais l'accueil ; sans table, le menu est la liste du code, et rien ne change */if(menu.includes("assistent")&&keyAn("josan:wily_plattform_1224")&&keyAn("josan:wily_startseite_1224"))return "assistent"; /* 24.12.2026 (ordre du Chef : « cette page de start sera l ecran d acceuil de l app ») : l'app s'ouvre sur « Start » de Wily pour chaque profil du bureau qui a la vue ; une des deux clés AUS : la règle d'avant, inchangée */if(drole==="chefin"&&menu.includes("gfcockpit")&&(()=>{try{const k=SCHALTER_KARTE?SCHALTER_KARTE():null;return !!k&&k["gf:profil_v2"]==="an";}catch{return false;}})())return "gfcockpit"; /* gf38 L6 (13.11 ; onglets, décision M4 14.11) : read_from["gf:profil_v2"]="an" — la GF atterrit sur son cockpit, onglet Aufgabenblick (la Lage sort de son menu) ; AUS : la règle de la Lage, inchangée */if(menu.includes(LAGE_ANSICHT))return LAGE_ANSICHT;
  return (s&&menu.includes(s))?s:(menu[0]||(allow.length?"konto":"cockpit"));}
/** L'écran de MÉTIER d'un profil (la table DROLE_START), celui par lequel il
 *  entrait avant la Lage et vers lequel sa Lage mène. */
export function metierAnsicht(drole){
  if(drole===KEIN_PROFIL)return "konto";
  const allow=istProfil(drole)?DISPO_ALLOW[drole]:null;
  if(!allow)return "konto";
  const s=DROLE_START[drole];
  return (s&&allow.includes(s))?s:(allow.find((v)=>v!==LAGE_ANSICHT)||"cockpit");}
// ------------------------------------------------------------
//  n°297 (20.08.2026) — LA SORTIE DIT L'ACTE QU'ELLE ACCOMPLIT.
//
//  La vue `MA` sert DEUX cas, et un seul drapeau les sépare :
//   · le Mitarbeiter chez lui — `screen==="ma"`, `onHome` = déconnexion
//     réelle (`onSignOut`, sinon `setSession(null)`) ;
//   · le Master / la GF qui regarde par ses yeux — `screen==="dispo"` +
//     `viewAsMa`, `onHome` = `setViewAsMa(null)`, c'est-à-dire un RETOUR
//     à la Disposition, sans toucher à la session de personne.
//
//  `viewAs` décidait déjà de l'acte. Ni le mot ni le pictogramme ne le
//  lisaient — famille (ii), une valeur que personne ne relit, au seul
//  endroit où elle change le SENS de la commande.
//
//  MESURÉ EN PRODUCTION le 20.08 (chunk `index-CC1A6IK4.js`), vue
//  Mitarbeiter de `T4-MA-STORNO` sous `chefin` : le SEUL bouton de sortie
//  de cet écran portait `title="Abmelden"` et l'icône porte-avec-flèche-
//  sortante ; au clic, la Disposition revenait avec la session INTACTE —
//  `sb-…-auth-token` toujours là (1921 caractères), `josan_drole` toujours
//  `chefin`, aucun écran de connexion, aucun toast. Le mot annonçait un
//  acte qui n'avait pas lieu.
//
//  Le mot « Disposition » est celui de l'application elle-même (onglet de
//  connexion, section du tiroir) : convention existante, pas une règle
//  métier neuve. L'ACTE NE CHANGE PAS — seul son nom devient vrai.
// ------------------------------------------------------------
/** Ce que doit dire l'unique bouton de sortie de la vue Mitarbeiter.
 *  `viewAs` vrai = on regarde par les yeux de quelqu'un → on REVIENT ;
 *  faux = c'est sa propre session → on se DÉCONNECTE. */
export function maAnsichtAustritt(viewAs){
  return viewAs
    ? {art:"zurueck",  titel:"Zurück zur Disposition", ikone:"zurueck"}
    : {art:"abmelden", titel:"Abmelden",               ikone:"logout"};}
// ------------------------------------------------------------
//  n°302 (20.08.2026) — LA VUE EMPRUNTÉE SIGNAIT UNE LECTURE QUE
//  PERSONNE N'AVAIT FAITE.
//
//  Un accusé de lecture n'est pas un réglage : c'est un FAIT sur une
//  personne — « il l'a vu ». Il ne peut naître que de SA présence.
//  Dans la vue empruntée (`viewAs`), celui qui regarde n'est pas celui
//  dont on écrit le nom : la quittance devient fausse, et elle n'a
//  aucun retour — l'application n'offre nulle part un « remettre en
//  non-lu ». Ce qui est effacé l'est pour de bon.
//
//  MESURÉ EN PRODUCTION le 20.08 (chunk `index-CCWaamHi.js`), profil
//  GESCHÄFTSFÜHRUNG → « Mitarbeiter-Ansicht › » → `T4-MA-STORNO` :
//  onglet `Chat 15`, cloche `30`. Le seul fait d'ouvrir le segment
//  « Disposition » écrivait `rm:true` sur les 15 messages (App
//  l. 9343-9346) — sans un geste du salarié, sans confirmation, et son
//  unique signal de courrier neuf (`dispoUnread`, l. 8440) tombait à 0.
//
//  CE QUE CETTE RÈGLE NE TRANCHE PAS : si la vue empruntée a le droit
//  d'AGIR (déposer un Antrag, confirmer un Schicht, changer l'adresse),
//  c'est une règle de DROITS — elle appartient à Proprietaire, question
//  ouverte au recensement du 20.08. Aucune réponse ne peut en revanche
//  rendre VRAIE la phrase « il l'a lu » quand il n'était pas là : les
//  actes métier restent donc intacts, seule la quittance de lecture
//  s'abstient.
// ------------------------------------------------------------
/** Ce qu'une vue OUVERTE a le droit d'écrire d'elle-même, sans geste de
 *  la personne. `viewAs` vrai = des yeux étrangers regardent → aucune
 *  quittance ; faux = c'est sa propre vue → la lecture est la sienne. */
export function maAnsichtLesequittung(viewAs){
  return viewAs
    ? {quittiert:false, grund:"fremde_augen"}
    : {quittiert:true,  grund:"eigene_ansicht"};}
// ------------------------------------------------------------
//  n°303 (21.08.2026) — LA VUE EMPRUNTÉE REGARDE. ELLE N'AGIT JAMAIS
//  AU NOM DU SALARIÉ.  (Wortlaut 162, réponse de Proprietaire à Q7 :
//  « corrige le 3 ».)
//
//  RECENSEMENT DU 20.08 (chunk `index-CCWaamHi.js`, profil
//  GESCHÄFTSFÜHRUNG → « Mitarbeiter-Ansicht › » → T4-MA-STORNO) :
//  ~60 contrôles ARMÉS écrivaient un fait au nom du salarié — la
//  Bestätigung tri-état et son refus, l'Anwesenheit, les Ist-Zeiten,
//  la position GPS du navigateur du VISITEUR envoyée comme la sienne,
//  les 8 entrées d'Anträge (dont Vorschuss et Kraftstoff — de
//  l'argent), le chat en son nom, le « gelesen & verstanden ✓ », le
//  scan matériel, la photo et sa suppression, l'adresse (base du
//  calcul carburant), le téléphone, la langue, les 21 jours de
//  disponibilité, le contact d'urgence.
//
//  LA RÈGLE, verbatim (Wortlaut 162) : « la vue empruntée est une vue
//  de LECTURE. Aucun contrôle n'y écrit un fait au nom du salarié. »
//  Les contrôles sont MASQUÉS OU INERTES, « avec un mot qui dit
//  pourquoi ».
//
//  CE QUI NE CHANGE PAS : ① la procuration NOMMÉE de la l.167 —
//  l'Einsatzplanner confirme depuis SON écran, sous SON nom ;
//  ② Master/GF/Verwaltung gardent leurs actes depuis LEURS écrans,
//  signés de LEUR nom ; ③ le n°302 (`maAnsichtLesequittung`) est le
//  premier étage de la même règle, et les trois gardes existantes
//  (push, mot de passe, sortie n°297) restent telles quelles.
//
//  TOUT L'AFFICHAGE RESTE : Stunden, Plan, Chat en lecture, bulletins,
//  navigation, téléchargements. Désarmer n'est pas aveugler.
// ------------------------------------------------------------
/** Ce qu'une vue empruntée a le droit d'ÉCRIRE au nom de la personne
 *  regardée. `viewAs` vrai = des yeux étrangers → aucune écriture ;
 *  faux = c'est sa propre vue → il agit pour lui-même. */
export function maAnsichtSchreibrecht(viewAs){
  return viewAs
    ? {darfSchreiben:false, grund:"fremde_ansicht"}
    : {darfSchreiben:true,  grund:"eigene_ansicht"};}
/** Le mot à l'écran — un seul, pour que le motif ne vieillisse pas en
 *  six endroits différents. */
export const MA_ANSICHT_SPERRWORT="Nur-Ansicht — im Namen des Mitarbeiters wird hier nichts gespeichert.";
// ------------------------------------------------------------
//  n°304 (21.08.2026) — « VOLLER ZUGRIFF (WIE MASTER) » DEVIENT VRAI.
//  (Wortlaut 161, réponse de Proprietaire à Q6 : « corrige le 2 ».)
//
//  LA MESURE D'AVANT, à l'écran, chunk `index-DIK-kUDf.js`, profil
//  GESCHÄFTSFÜHRUNG → `Material-QR` : onglet `📦 Artikel`,
//  `.mat-qr-settings` ABSENT du DOM (0 case à cocher, 0 fois le titre
//  « Individuelle QR-Codes je Kategorie ») ; onglet `🕓 Journal`,
//  86 mouvements et pourtant `.mat-admin-danger` 0, « Administrator-
//  Werkzeuge » 0, « Audit der administrativen Aktionen » 0, `↩ Storno`
//  0, `🗑` 0. Sous `master`, au même instant : 1 panneau, 6 cases
//  (Absperrung, ATWS, IT & Technik, Büromöbel, Signalmittel,
//  Sonstiges), 1 boîte Administrator-Werkzeuge, 28 `↩ Storno`, 86 `🗑`,
//  Audit (98). L'écran de choix de profil, lui, promet à la GF
//  « voller Zugriff (wie Master) » (`DROLE_DESC.chefin`).
//
//  LA RÈGLE, verbatim (Wortlaut 161) : « la phrase de l'écran devient
//  VRAIE. Sur l'écran Material-QR / MaterialVerfolgung, la
//  Geschäftsführung reçoit les mêmes pouvoirs que le Master :
//  Administrator-Werkzeuge, Storno d'une Ausgabe, suppression d'une
//  ligne de journal, Audit, interrupteurs Einzel-QR. »
//
//  LA CAUSE — famille (i), une porte de trop : deux montages de
//  `MaterialVerfolgung` répondaient `drole==="master"` à une question
//  que SIX autres sites du même fichier — ceux que le Wortlaut nomme —
//  résolvaient déjà par `master || chefin`. Huit sites, une seule
//  question : c'est la divergence elle-même qu'on ferme ici, en la
//  posant UNE fois. Recopier le littéral une neuvième fois aurait
//  rendu la même prochaine dérive possible.
//
//  LIMITE INCHANGÉE, et le banc l'exige : `diagnose` reste réservé à
//  l'Administrator (Wortlaut l.2433, rappelé par le 161). Il n'est
//  pas dans `DISPO_ALLOW.chefin`, et son montage garde son propre
//  `drole==="master"` — il ne pose pas la même question.
//
//  CE QUI N'EST PAS TRANCHÉ ICI, et n'a donc pas bougé : les autres
//  portes réservées au Master (`modules/demo/global.js`,
//  `einsatzsteuerung/saat.js#werksReset`, le Verlust du Kraftstoff,
//  `notifications#SIEHT_ALLE_DISPO`) répondent à d'AUTRES questions,
//  qu'aucun Wortlaut n'a tranchées. Le 161 parle d'un écran.
// ------------------------------------------------------------
/** Le profil Dispo a-t-il le niveau ADMINISTRATEUR — celui que
 *  `DROLE_DESC.chefin` promet en toutes lettres (« voller Zugriff (wie
 *  Master) ») ? Une seule autorité pour les huit sites que le Wortlaut
 *  161 nomme ; `diagnose` n'en fait pas partie. */
export function istAdmin(drole){
  return rechtOderStandard("sonder.vollzugriff",drole,["master","chefin"]);}   // W4 · 27.10.2026 : droit nommé, réglable
// ============================================================
//  07.10.2026 · Wortlaut 390 — « IL DOIT AVOIR LA POSSIBILITÉ D'INVITER LES
//  MITARBEITER... SEULEMENT LES MITARBEITER, PAS LES GÉRANTS DES PROFILS ».
//
//  CE QUI MANQUAIT. La colonne « Konto » de la table des Mitarbeiter, et avec
//  elle le bouton « Einladen », étaient suspendus à `istAdmin(drole)` : la
//  Verwaltung voyait la fiche entière — nom, e-mail, langue, Urlaubstage,
//  documents, fonctions — et n'avait aucun moyen d'ouvrir l'accès à l'homme
//  dont elle tient le dossier. Elle devait aller chercher la Geschäftsführung
//  pour un geste qui est le sien.
//
//  POURQUOI DEUX QUESTIONS, ET PAS UNE. « Inviter un Mitarbeiter » et
//  « donner un rôle de Disposition » ne sont pas le même acte : le premier
//  ouvre un compte LIÉ À UN NOM, qui ne voit que son propre plan ; le second
//  distribue le pouvoir dans la maison. Élargir `istAdmin` aurait donné les
//  deux d'un coup — et avec eux `setRole`, `delete`, la Diagnose. On pose
//  donc la question étroite, et elle vaut aux DEUX bouts : l'écran la lit
//  pour montrer le bouton, l'Edge Function `admin-accounts` la rejoue pour
//  n'accepter que `role === "mitarbeiter"` de ce profil-là.
//
//  ET LA SURCHARGE N'ENTRE PAS ICI — C'EST DÉLIBÉRÉ, PAS UN OUBLI.
//  Partout ailleurs, `darfSchreiben(bereich, drole, schreibrechte)` lit le
//  réglage que la Geschäftsführung pose dans Stammdaten → Schreibrechte. Ce
//  réglage-là vit dans `stammdaten.schreibrechte`, un champ du magasin de
//  l'application — l'Edge Function `admin-accounts`, elle, ne lit que
//  `profiles` et ne le voit pas. Un droit accordé par surcharge ferait donc
//  apparaître le bouton à l'écran et récolter un 403 au clic : exactement
//  « l'app promet ce que le serveur refuse », la faute que ce fichier traque
//  depuis le 09.08. Tant que la surcharge n'atteint pas la fonction, les deux
//  bouts lisent la liste STANDARD du domaine, et ils disent la même chose.
// ============================================================
/** Ce profil peut-il ouvrir un accès à un MITARBEITER (jamais un rôle de
 *  Disposition) ? Les administrateurs, et les détenteurs STANDARD du domaine
 *  `verwaltung` — la même liste que rejoue la porte serveur. */
export function darfMitarbeiterEinladen(drole) {
  return einladeRollen().includes(drole);
}
/** Les rôles qui portent ce droit, pour que le refus puisse les NOMMER au
 *  lieu de laisser deviner (S38). Sans surcharge : voir ci-dessus. */
export const einladeRollen = () =>
  liveRollen("sonder.mitarbeiter_einladen") || [...new Set(["master", "chefin", ...schreibRollen("verwaltung", null)])];   // W4 · 27.10.2026 : `sonder.mitarbeiter_einladen`
// ---------- Multi-profils par compte (un e-mail → plusieurs rôles) ----------
// Wortlaut 18.07 : « le multiple profil pour un email ». Un compte peut porter
// plusieurs droles (profiles.droles = tableau). On renvoie la liste dédupliquée
// et filtrée aux rôles connus ; repli sur [drole] puis KEIN_PROFIL. Le sélecteur
// de profil (sidebar) n'apparaît que si la liste compte plus d'un rôle.
// ------------------------------------------------------------
//  Q06 / Q41 · 02.09.2026 — décision de Proprietaire, les 245 :
//  UN COMPTE SANS RÔLE CONNU NE RETOMBE JAMAIS SUR MASTER.
//
//  CE QUI EST REMPLACÉ : `return out.length ? out : ["master"];` — le
//  « repli sûr [\"master\"] » épinglé par src/lib/__tests__/roles.test.js
//  (« compte sans rôle exploitable → repli sûr ») et par
//  src/__tests__/agenten-r23-sitzung-passwort-und-profil.test.js. Ce repli
//  n'était pas neutre : c'était le profil LE PLUS PUISSANT de la maison, le
//  seul qui porte `diagnose`. Un profil vidé, renommé, supprimé, ou une
//  espace de trop collée depuis un tableau (« unterkunft ») sortait de la
//  matrice — et le compte à qui l'on venait de TOUT retirer recevait TOUT.
//
//  LE NOUVEAU REPLI : `KEIN_PROFIL`, le rôle le MOINS puissant — un profil
//  vide, sans une seule vue. Il n'entre pas dans DISPO_ALLOW (ce n'est pas
//  un métier : `istProfil(KEIN_PROFIL)` reste faux, `ansichtenVon` rend [],
//  `istAdmin` rend faux) ; il porte seulement un nom que l'écran peut dire.
// ------------------------------------------------------------
/** Le repli d'un compte dont aucun rôle n'est reconnu : aucune vue, aucun
 *  droit — et un nom, pour que l'écran puisse le dire au lieu de se taire. */
export const KEIN_PROFIL = "kein_profil";
/** Le texte que l'écran montre à ce compte-là (allemand, sans clef i18n
 *  nouvelle : c'est un état, pas un métier). */
export const KEIN_PROFIL_TEXT = "Kein Profil hinterlegt — bitte bei Administrator oder Geschäftsführung melden.";
export function droleListe(account) {
  const known = Object.keys(DISPO_ALLOW);
  const raw = (account && Array.isArray(account.droles) && account.droles.length)
    ? account.droles
    : (account && account.drole ? [account.drole] : []);
  const seen = new Set(); const out = [];
  for (const d of raw) if (known.includes(d) && !seen.has(d)) { seen.add(d); out.push(d); }
  return out.length ? out : [KEIN_PROFIL];
}

// Écriture du Wochenplan / Einsatztabelle (PlanEdit) : qui peut MUTER la
// mosaïque entière. Décision 19.07 (Wortlaut) : « seul le Einsatzplaner, le
// Teamleiter, le Geschäftsführer et l'Administrator peuvent planifier dans la
// Einsatztabelle ; le reste ne peut que lire sans bearbeiten ». → einsatzleiter
// + teamleiter + chefin (GF) + master (Admin). Tous les autres profils qui
// voient "plan" (STATS_BASE) le voient en LECTURE SEULE ; leurs écritures
// spécifiques (mit Auto → kraftstoff ; Material → material ; LN/RE → lnb)
// passent par leur propre vue ou une colonne dédiée.
export const DISPO_PLAN_SCHREIBT=["master","chefin","einsatzleiter"];  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter PERD l ecriture ici — « tout ce qui n est pas de son travail il doit lire uniquement.. tout ce qui touche les autres profils c est lecture uniquement ». Il garde la VUE (DISPO_ALLOW, intact) : « il peut voir sans ecrire ». L EINSATZTABELLE EST LE SEUL BEREICH QUE L ORDRE NOMME EN PROPRE (« par exemple le Einsatztabelle il peut voir sans ecrire »). La liste bouge ICI et pas seulement dans `SCHREIB_BEREICHE.plan` : cette constante EST le standard du domaine, et elle est aussi le juge de l assistant (`darfPlanen`, lib/assistent/faktenraum.js l.384). La corriger a un seul endroit tient la lecon du §14.2 — « deux listes de droits finissent toujours par diverger » ; la corriger au domaine seul aurait laisse l assistant planifier ce que la porte refuse.
// Écriture du MATERIAL (mosaïque Material du Wochenplan + vue Material dédiée).
// Décision 19.07 (Wortlaut) : « seul le Material-Manager, avec l'Einsatzleiter,
// le Chef et le Teamleiter, peut changer le matériel ; le reste ne fait que
// lire ». → material + einsatzleiter + teamleiter + chefin (GF) + master (Admin).
// Sur-ensemble de DISPO_PLAN_SCHREIBT (ajoute « material ») : dans PlanEdit, le
// Material-Manager édite SA mosaïque matériel même si le reste du plan lui est
// en lecture seule (comme Kraftstoff pour la colonne « mit Auto »).
export const MATERIAL_SCHREIBT=["master","chefin","einsatzleiter","material"];  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter PERD l ecriture ici — « tout ce qui n est pas de son travail il doit lire uniquement.. tout ce qui touche les autres profils c est lecture uniquement ». Il garde la VUE (DISPO_ALLOW, intact) : « il peut voir sans ecrire ». Le Material est le metier de la Materialwirtschaft (et de l Einsatzleitung qui le planifie) — c est le second exemple que Proprietaire lit a l ecran, grise a cote de l Einsatztabelle. Reste un SUR-ENSEMBLE de DISPO_PLAN_SCHREIBT (l.922), comme le dit la ligne ci-dessus : les deux ont perdu le meme nom. CONFIRME PAR PROPRIETAIRE LE 24.10.2026, EN UNE LIGNE : « le Material aussi : lecture seule » — son ordre couvrait bien LES DEUX Bereiche. La question lui a ete posee parce que le lot T11 avait RENDU `material` au Teamleiter (12b30f83e, reverse), en citant la l.922 (« l Einsatztabelle est le seul Bereich que l ordre nomme en propre ») tout en EFFACANT cette ligne-ci, qui disait le contraire ; et aucune trace ecrite de l ordre du 24.10 n existe dans le depot (cherche : sa formulation, « lire uniquement », dans *.md, *.json, *.txt — zero). AUCUNE MESURE NE POUVAIT TRANCHER : la question etait factuelle. Le Wortlaut du 19.07 (l.924-927), qui nomme le Teamleiter titulaire du geste, est donc un ordre ANTERIEUR que celui du 24.10 revise — et non un ordre nomme qui le contredirait. CETTE LIGNE EST DESORMAIS LA TRACE ECRITE : la prochaine fois, elle se lit ici et la question ne se repose pas.
// ------------------------------------------------------------
//  03.09.2026 — LA BILANZ NE CONNAISSAIT QUE CINQ PROFILS, ET DONNAIT LES
//  NEUF BLOCS AUX NEUF AUTRES.
//  (banc src/__tests__/agenten-rollen-bilanz-abschnitte.test.js)
//
//  CE QUI ÉTAIT MESURÉ : `bilanz` appartient à STATS_BASE (socle commun,
//  Wortlaut §8/§21) — les 14 profils voient donc l'écran. Cette table n'en
//  nommait que CINQ. L'écran repliait tous les autres sur
//  `BILANZ_SECS.master` (App.jsx, `showSec`) : teamleiter, unterkunft,
//  fahrgemeinschaft, kraftstoff, fuhrpark, verwaltung, material, lnb,
//  projektmanager lisaient les NEUF blocs — dont « 04 · AUTO · KRAFTSTOFF »,
//  le seul qui porte des euros (km × l/100 × €/l), celui que la matrice
//  REFUSE explicitement à l'Einsatzleitung, le profil qui planifie. Personne
//  ne l'avait voulu : la table n'a pas été relue quand `bilanz` est entré
//  dans le socle commun, ni à l'arrivée des profils du 08.08, ni au n°108
//  (Projektmanager).
//
//  LA DÉCISION, la plus étroite possible — ce fichier ne tranche PAS la
//  matrice de Proprietaire (A11 : « les portes d'argent n'obéissent qu'aux
//  profils autorisés ») : un profil que personne n'a découpé reçoit le PLUS
//  PETIT découpage DÉJÀ écrit ici, celui de la Lohnbuchhaltung — cinq blocs,
//  pas un euro. Les blocs 04 (argent), 06, 07 et 08 (les listes de manque)
//  restent aux profils nommément servis. Aucun droit nouveau n'est inventé,
//  et aucun profil ne perd sa VUE métier : material garde `material` et
//  `matverfolgung`, lnb garde `ln`, kraftstoff garde `fuel` — seul l'écran
//  Bilanz se resserre. Élargir un profil bloc par bloc reste une phrase de
//  Proprietaire, pas une décision de ce fichier.
//
//  ET LE REPLI : même doctrine que Q06/Q41 du 02.09 — un nom que la matrice
//  ignore ne retombe JAMAIS sur le Master. Il ne lit RIEN, au lieu de tout
//  lire (`bilanzAbschnitte`).
// ------------------------------------------------------------
/** Le plus petit découpage déjà écrit par la matrice (celui de la
 *  Lohnbuchhaltung) : la semaine, les heures, les gens, les Einsätze, les
 *  doubles — pas un euro (04), pas les listes de manque (06/07/08). */
export const BILANZ_SOCKEL=["01","02","03","05","09"]; export const MITARBEITER_WRITE_SERVER=["master","chefin","verwaltung","teamleiter"]; export const FUNKTIONEN_WRITE_SERVER=["master","chefin","verwaltung"]; /* K3-FIX-BEISEITE 29.10 : die Feldgruppen von app:stammdaten, wie der Server sie hält (app_state_feldgruppe 20261028020400 + r35 180900/181000 ; Bank r32-feldprojektion-stammdaten-pglite) — das Écran bietet nur an, was die Projektion annimmt ; KEIN Recht wird hier gegeben */ /* U-ROLES 11.11 (P029/P030) : Schalter read_from["stammdaten.schreiben_ohne_plan"]="ein" (docs/schalter/stammdaten-schreiben-ohne-plan.md), Standard AUS = wie bisher ; EIN : der Bereich « plan » allein öffnet « stamm »/« mitarbeiter » nicht mehr (l.279 : LECTURE). roles.js holt die Karte nicht selbst (backendFlag → storage → verlauf → roles wäre ein Kreis) : der Leser wird gesetzt, ohne Leser AUS. */ let SCHALTER_KARTE=null; export function setRollenSchalter(fn){SCHALTER_KARTE=typeof fn==="function"?fn:null;} export function rollenSchalterAn(name){try{const k=SCHALTER_KARTE?SCHALTER_KARTE():null;return !!k&&k[name]==="ein";}catch{return false;}} export const STAMM_OHNE_PLAN="stammdaten.schreiben_ohne_plan"; export function stammGruppeDarf(gruppe,drole,overrides){const d=String(drole==null?"":drole).trim();if(!d)return false;const bereich=["plan","verwaltung","stammdaten_import"].slice(rollenSchalterAn(STAMM_OHNE_PLAN)?1:0).some((b)=>darfSchreiben(b,d,overrides));const maW=rechtOderStandard("mitarbeiter.write",d,MITARBEITER_WRITE_SERVER);if(gruppe==="stamm")return bereich;if(gruppe==="mitarbeiter")return bereich||maW;if(gruppe==="email")return maW&&darfSchreiben("verwaltung",d,overrides);if(gruppe==="funktionen")return rechtOderStandard("funktionen.write",d,FUNKTIONEN_WRITE_SERVER);if(gruppe==="kraftstoff")return rechtOderStandard("kraftstoff.bearbeiten",d,["master","chefin","kraftstoff"]);return false;} export const fichenServerLesbar=(drole,droles=null)=>{const alle=[drole,...(Array.isArray(droles)?droles:[])].filter(Boolean).map(String);return !alle.length||alle.some(r=>rechtOderStandard("mitarbeiter.write",r,MITARBEITER_WRITE_SERVER));};   /* W3f · 27.10 : l UNION des rôles du compte (drole + droles), comme authorize() côté serveur (A03, 20261026200600) — un compte drole=lohn, droles={lohn,verwaltung} PEUT lire et doit demander. */   /* W3 · 27.10 : MIROIR de `mitarbeiter.write` côté serveur (20260718990000 + 20261010130000 ②, via rolle_aus_drole : master→administrator, chefin→geschaeftsfuehrung). Sans profil connu (banc, hors session) : on demande, le serveur juge. */ export const LOHN_JE_PERSON=["master","chefin","lohn"]; export const siehtLohnJePerson=(drole)=>rechtOderStandard("sonder.verdienst_je_person",drole||"",LOHN_JE_PERSON);   /* W4 · 27.10.2026 : les deux juges lisent role_permissions (mitarbeiter.write, sonder.verdienst_je_person), le code reste le repli. */ /* W4 → hatRecht('sonder.verdienst_je_person') — LA garde « Verdienst € je Person » ; MA : sonder.verdienst_eigen = nein */   // W3 · 27.10.2026, décision du coordinateur (Datenschutz) : « Lohn ist Lohn-Rolle » — un montant de paie PAR PERSONNE ne se lit que par Admin, GF et Lohn. LISTE BLANCHE : un profil absent n'en voit aucun (même doctrine que BILANZ_SECS). Les heures par personne et les coûts AGRÉGÉS par chantier restent lisibles.
export const BILANZ_SECS={
 master:["01","02","03","04","05","06","07","08","09"],
 chefin:["01","02","03","04","05","06","07","08","09"],
 statistiker:["01","02","03","04","05","06","07","08","09"],
 einsatzleiter:["01","02","03","05","06","07","08","09"],
 lohn:["01","02","03","05","09"],
 // 03.09 : les neuf profils que la table oubliait — au socle, jusqu'à ce que
 // Proprietaire les élargisse bloc par bloc.
 // 03.09.2026 — PROPRIETAIRE TRANCHE (Q17, Q18, Q19). Chacun lit le bloc de son
 // PROPRE metier, et rien de plus. Le 04 est le seul bloc de l ecran qui
 // affiche des euros : il va au carburant et au parc, dont c est precisement
 // la matiere, et a personne d autre. Le Teamleiter monte au niveau de
 // l Einsatzleitung (huit blocs) parce qu il coordonne et surveille tout,
 // mais l argent du 04 ne le regarde pas. Les profils non tranches restent au
 // socle : un profil non tranche n est pas un profil autorise.
 teamleiter:["01","02","03","05","06","07","08","09"],
 unterkunft:[...BILANZ_SOCKEL],
 fahrgemeinschaft:[...BILANZ_SOCKEL],
 kraftstoff:[...BILANZ_SOCKEL,"04"].sort(),
 fuhrpark:[...BILANZ_SOCKEL,"04"].sort(),
 verwaltung:[...BILANZ_SOCKEL],
 material:[...BILANZ_SOCKEL,"06"].sort(),
 lnb:[...BILANZ_SOCKEL,"07","08"].sort(),
 projektmanager:[...BILANZ_SOCKEL],
 // 01.10.2026 · §20 du concept, et la table que sa section 14 avait oubliée :
 // un profil absent d'ici lit ZÉRO bloc, parce que « un profil non tranché
 // n'est pas un profil autorisé ». Le socle, plus le bloc du matériel actif,
 // plus les deux blocs qui SONT son Aufgabe 6, « sans Leistungsnachweis » et
 // « sans libération de facture ». Jamais le bloc 04, le seul de cet écran qui
 // affiche des euros : il va au carburant et au parc, et « il NE VOIT PAS la
 // paie » (Wortlaut 286, réponse 8). C'est donc le niveau du LN-Management
 // augmenté du bloc du matériel, et non celui du Teamleiter.
 qm:[...BILANZ_SOCKEL,"06","07","08"].sort()};
/** Les blocs de la Wochenbilanz qu'un profil a le droit de lire. Un nom que
 *  la matrice ne connaît pas (profil vidé, espace collée depuis un tableau,
 *  `toString` — R06) ne reçoit RIEN : le repli n'est plus le plus large des
 *  droits. */
export function bilanzAbschnitte(drole){
  return istProfil(drole)&&BILANZ_SECS[drole]?BILANZ_SECS.master.filter(nr=>{const l=liveRollen("lesen.bilanz."+nr);return l?l.includes(drole):BILANZ_SECS[drole].includes(nr);}):[];}   // W4 · 27.10.2026 : `lesen.bilanz.<nr>`
// ---------- Mitteilungs-Themen je Rolle (V10.1) ----------
export const TOPICS={allgemein:"Allgemein",problem:"Problem",lohn:"Lohn",kraftstoff:"Kraftstoff",material:"Material",ln:"LN"};
export const TOPIC_C={allgemein:"#31598A",problem:"#8B1E1E",lohn:"#8F7434",kraftstoff:"#B45A1B",material:"#5B3E7A",ln:"#2F6B33"};
// MESURÉ LE 03.09 (banc agenten-rollen-mitteilungs-themen) — DEUX PROFILS RÉELS
// TOMBAIENT DANS LE REPLI. Les quatorze profils de `DISPO_ALLOW` portent tous
// « msgs » ; douze seulement étaient NOMMÉS ici. `unterkunft` et
// `fahrgemeinschaft` — que la DÉCISION 08.08 a fait passer d'ÉCRANS partagés à
// MÉTIERS à part entière — n'ont jamais été ajoutés au catalogue. L'écran fait
// `ROLE_TOPICS[drole]||Object.keys(TOPICS)` (App.jsx l.1463 pour la cloche,
// MsgsView pour le fil) : `undefined` → LES SIX SUJETS, `lohn` compris. Mesure :
// la personne qui tient les logements lisait 6/6 sujets, dont le fil de PAIE de
// chaque salarié, et sa cloche les décomptait ; les onze autres profils hors
// direction en ont 0, 1 ou 2.
// Le repli lui-même ne bouge PAS : il ne vaut que pour un rôle INCONNU du
// catalogue (n°51 / audit.themen-leer ④). Ce qui manquait, c'était le nom des
// deux profils connus.
// Ils reçoivent les deux sujets de l'EINSATZLEITUNG, dont le commentaire du
// 08.08 (au-dessus de DROLE_ORDER) dit qu'ils sont « ses deux satellites
// d'exploitation » : ils parlent aux salariés (un lit cassé, un covoiturage
// manqué = allgemein/problem) et ne touchent ni la paie, ni le carburant, ni le
// matériel, ni les LN. Zéro sujet (comme le Statistiker) reste possible — c'est
// la seule part que le banc laisse à Proprietaire, et elle se change ici, en un mot.
export const ROLE_TOPICS={master:Object.keys(TOPICS),chefin:Object.keys(TOPICS),teamleiter:Object.keys(TOPICS),
 einsatzleiter:["allgemein","problem"],unterkunft:["allgemein","problem"],fahrgemeinschaft:["allgemein","problem"],
 lohn:["lohn"],kraftstoff:["kraftstoff"],fuhrpark:["allgemein","problem"],verwaltung:["allgemein","problem"],material:["material"],statistiker:[],lnb:["ln"],projektmanager:["allgemein","problem"],
 // 01.10.2026 · le §14 du concept demande « au moins `problem` et
 // `allgemein` », et il n'en nomme pas d'autre. Ce sont donc ceux-là, et pas
 // le jeu complet du Teamleiter : le fil `lohn` est le fil de PAIE de chaque
 // salarié, et « il NE VOIT PAS la paie ». Les fils `kraftstoff`, `material`
 // et `ln` ne lui sont pas ouverts non plus, parce que le concept ne les
 // nomme pas et qu'il LIT ces modules sans y parler à leur place : il
 // propose, il n'ordonne pas (Wortlaut 287).
 qm:["allgemein","problem"]};
// ------------------------------------------------------------
//  03.09.2026 · R06/A1 — LE DERNIER REPLI QUI DONNAIT TOUT A UN INCONNU.
//
//  Les deux autres tables du lieu ont recu leur porte gardee : `ansichtenVon`
//  (Q06/Q41, le menu) et `bilanzAbschnitte` (03.09, les neuf blocs). Toutes
//  deux posent la MEME question — `istProfil(drole)` — et rendent RIEN a un
//  nom que la matrice ignore. Le catalogue des sujets, lui, se lisait encore
//  a nu : `ROLE_TOPICS[drole] || Object.keys(TOPICS)` (App.jsx l.1624), donc
//   · un profil vide, renomme (« controlling »), ou porteur d une espace
//     collee depuis un tableau recevait LES SIX SUJETS — dont `lohn`, le fil
//     de PAIE de chaque salarie, que onze profils sur quatorze n ont pas ;
//   · `ROLE_TOPICS["toString"]` rendait une FONCTION d Object (le meme
//     heritage que le grave du 02.09) : `topics.map(...)` cassait l ecran.
//  Le repli des six sujets garde son sens la ou il est ne (n°51 : un role
//  connu mais sans ligne au catalogue) ; ce qui change, c est qu un nom qui
//  N EST PAS un profil n atteint plus ce repli. Meme doctrine, meme forme,
//  meme phrase : un nom que la matrice ignore ne recoit jamais le plus large
//  des droits.
// ------------------------------------------------------------
/** Les sujets de messagerie d un profil — [] pour tout ce qui n en est pas
 *  un (profil vide, renomme, espace collee, heritage d Object). */
export function themenVon(drole){
  return istProfil(drole)&&Array.isArray(ROLE_TOPICS[drole])?ROLE_TOPICS.master.filter(t=>{const l=liveRollen("lesen.thema."+t);return l?l.includes(drole):ROLE_TOPICS[drole].includes(t);}):[];}   // W4 · 27.10.2026 : `lesen.thema.<thème>`
export const msgTopic=(m)=>(m&&m.topic)||"allgemein";

// ------------------------------------------------------------
//  Fuhrpark : lecture large, ÉCRITURE restreinte (Wortlaut 24.07, point 23)
//  « le kraftstoff manager doit avoir completement acces au fuhrpark en mode
//    lesen uniquement nur ». Le serveur applique déjà la règle (permission
//    fuhrpark.write absente pour kraftstoff) ; côté écran, les commandes
//    d'écriture sont neutralisées pour ces profils.
// ------------------------------------------------------------
export const FUHRPARK_SCHREIBT = ["master", "chefin", "fuhrpark"];

// ============================================================
//  Droits d'écriture CONFIGURABLES (Wortlaut : « c'est la règle standard mais
//  la règle d'accès et d'écriture en détail du tableau de planification peut
//  être changée par l'administrateur, le geschäftsführer ou le chef d'équipe »).
//
//  Les listes ci-dessus restent la règle STANDARD. Une surcharge enregistrée
//  (Stammdaten → schreibrechte) la remplace domaine par domaine. Deux garde-fous
//  qui ne se négocient pas :
//   · l'Administrator n'est JAMAIS retirable — sinon un réglage malheureux
//     verrouille l'app sans personne pour la déverrouiller ;
//   · une surcharge vide ou illisible retombe sur la règle standard, jamais
//     sur « personne ne peut écrire ».
// ============================================================
// §14.2 (permissionService) — LE MODELE DE DROITS TENAIT EN TROIS DOMAINES,
// et tout le reste vivait en listes ecrites en dur AU MILIEU DES ECRANS :
// ["master","chefin","einsatzleiter"] dans le board Unbestaetigt,
// ["master","chefin","einsatzleiter","teamleiter"] dans la Durchfuehrung,
// ["master","chefin"] dans les Projekte, ["master","chefin","lohn"] dans le
// Monatsabschluss, un `rolle !== "kraftstoff"` dans un repository. Personne
// ne pouvait lire la matrice des droits a un seul endroit, et personne ne
// pouvait la regler — alors que le Wortlaut le demande pour le plan.
// Les domaines rejoignent donc la meme table : lisible, et reglable pareil.
export const SCHREIB_BEREICHE = {
  plan:     { label: "Einsatztabelle", standard: DISPO_PLAN_SCHREIBT },
  material: { label: "Material", standard: MATERIAL_SCHREIBT },
  fuhrpark: { label: "Fuhrpark", standard: FUHRPARK_SCHREIBT },
  // qui inscrit une reponse A LA PLACE du Mitarbeiter (board Unbestaetigt,
  // retours WhatsApp) — le Mitarbeiter, lui, repond toujours pour lui-meme
  bestaetigung: { label: "Bestätigungen (stellvertretend)", standard: ["master", "chefin", "einsatzleiter"] },
  // le constat d apres la Schicht : il commande la paie
  // 11.08 : « vue ET bearbeitet » — la Lohnbuchhaltung ne se contente pas de
  // regarder le trou, elle le comble. C'est elle qui bute dessus au moment de
  // payer, et c'est elle que le Prüfassistent envoie ici.
  durchfuehrung: { label: "Durchführung", standard: ["master", "chefin", "einsatzleiter", "teamleiter", "lohn"] },  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) — MESURE : LE TEAMLEITER RESTE, ET CE N EST PAS UNE EXCEPTION DE CONFORT. La premiere passe de ce lot l avait retire comme « metier d un autre » ; la CLAUSE 226 (citee l.1121-1122) nomme la famille des heures « standard einsatzleiter, TEAMLEITER, lohn, lnb, chefin, master » et se dit elle-meme « la liste de `durchfuehrung` plus lnb » — c est un ORDRE NOMME, pas un ricochet de vue. Le banc e4-kette-vom-befund-bis-zum-lohn l a attrape, et il avait raison. Rendu a l identique.
  // ------------------------------------------------------------
  //  29.09.2026 · UPDATE 17, CLAUSE 226 — LA SAISIE DES HEURES N'A PLUS
  //  QU UNE REGLE DE DROITS.
  //
  //  CE QUI ETAIT MESURE. La meme journee du meme homme s ecrit dans QUATRE
  //  magasins (`state:anwesen`, `state:ist`, `state:durchfuehrung`,
  //  `state:antraege`) par CINQ ecrans, et un seul de ces gestes passait par
  //  la matrice : le constat (`durchfuehrung`, la ligne au-dessus). La
  //  presence, les heures reelles et les absences etaient gardees par ce que
  //  chaque ecran voulait bien verifier — donc par rien du tout des qu on
  //  poussait la porte par un autre chemin. Or ces trois faits commandent la
  //  paie autant que le constat.
  //
  //  LA LISTE EST CELLE DE LA CLAUSE, MOT POUR MOT : « standard einsatzleiter,
  //  teamleiter, lohn, lnb, chefin, master ». Elle ajoute `lnb` a la liste de
  //  `durchfuehrung` — le LN-Management LIT la journee et la conteste
  //  (Klaerung), et il doit pouvoir inscrire ce qu il constate sur son propre
  //  Nachweis. Il n entre PAS pour autant dans le constat de Durchfuehrung :
  //  cette porte-la garde son domaine, et `zeitbefund/repository.js` l appelle
  //  au lieu de la recopier — un garde existant ne s affaiblit jamais.
  //
  //  LE SAKRA N EST PAS ICI, ET C EST VOULU. Il n a pas de profil de
  //  Disposition : sa session porte `drole: "mitarbeiter"`, un mot qui ne
  //  figure dans AUCUN domaine de la matrice, et devant lequel `torWache` se
  //  tait (torwache.js, `istProfil`). Ses trois bornes — sa propre equipe, le
  //  jour meme, sans qualifier — vivent en logique pure (`sakraFehler`), a la
  //  porte et non a l ecran.
  //
  //  `unentziehbar("zeitbefund")` protege du coup master + chefin (Q9).
  // ------------------------------------------------------------
  zeitbefund: { label: "Zeiterfassung", standard: ["master", "chefin", "einsatzleiter", "teamleiter", "lohn", "lnb"] },  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) — MESURE : LE TEAMLEITER RESTE, ET CE N EST PAS UNE EXCEPTION DE CONFORT. La CLAUSE 226 ci-dessus donne la liste MOT POUR MOT, le Teamleiter dedans. Et le WORTLAUT 222 lui confie un role STRUCTUREL DANS LA PAIE : le Lohnmanager qui s ecarte de la proposition « doit pouvoir s expliquer sous l oeil attentif du geschaftfuhrer , TEAMLEITER et l admin » — il est l un des trois regards (`gesehenVon`, banc E4 ③). L exception ② (le Lohn ni lu ni ecrit) s arrete donc EXACTEMENT ici, et c est dit dans RENDU.md : le barrage ne vaut que pour les vues et les ecritures Lohn generalistes.
  // §9.3 : « nur die Geschaeftsfuehrung entscheidet ueber einen Nachtrag »
  nachtrag: { label: "Nachträge einreichen", standard: ["master", "chefin", "projektmanager"] },  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter PERD l ecriture ici — « tout ce qui n est pas de son travail il doit lire uniquement.. tout ce qui touche les autres profils c est lecture uniquement ». Il garde la VUE (DISPO_ALLOW, intact) : « il peut voir sans ecrire ». Le Nachtrag est le cadre contractuel du Projektmanager (le Soll commande contre l Ist execute, DROLE_IC 📐) ; `nachtrag_entscheiden` restait deja hors de sa portee.
  nachtrag_entscheiden: { label: "Nachträge entscheiden", standard: ["master", "chefin"] },
  // fermer / rouvrir un mois — la photo qui arrete les chiffres
  abschluss: { label: "Monatsabschluss", standard: ["master", "chefin", "lohn"] },
  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LE LEISTUNGSNACHWEIS ENTRE DANS LA MATRICE.
  //
  //  CE QUI ETAIT MESURE. `ln/managementRepository.js` (l.112) porte
  //  `LN_ENTSCHEIDER_STANDARD = ["master","chefin","lnb"]` a cote de sa porte,
  //  et `lnEntscheider(schreibRechte)` lit DEJA la surcharge `schreibRechte.ln`
  //  — une surcharge qu'aucun ecran ne pouvait produire, parce que le tableau
  //  des Schreibrechte (App.jsx, Stammdaten) ne rend QUE les cles de cette
  //  table. Le droit d'invalider un LN accepte etait donc reglable par la
  //  fonction, et inatteignable par la Geschaeftsfuehrung.
  //
  //  LA LISTE EST UNE MESURE, PAS UN ARBITRAGE : elle est EXACTEMENT
  //  `LN_ENTSCHEIDER_STANDARD`. Personne ne gagne ni ne perd un droit ce jour ;
  //  ce qui change, c'est que le droit devient LISIBLE et REGLABLE, et que
  //  `unentziehbar("ln")` protege du coup master + chefin (Q9).
  // ------------------------------------------------------------
  ln: { label: "Leistungsnachweise", standard: ["master", "chefin", "lnb"] },
  // ------------------------------------------------------------
  //  24.09.2026 · BLOC BE · DECISION DE PROPRIETAIRE (« droit etroit ») — LE
  //  TEAMLEITER RECLAME UN LEISTUNGSNACHWEIS, ET RIEN D AUTRE DU LN.
  //
  //  CE QUI ETAIT MESURE (ancre teamleiter-ln-anfordern, BEWEIS-BE-teamleiter,
  //  tours du 23.09 au 24.09) : le LN-Management offre au Teamleiter (vue
  //  « ln », DISPO_ALLOW) « 📨 LN anfordern » et « 📨 Erneut erinnern » sur
  //  chaque Baustellenbox qui attend son LN (LnManagementView.jsx, deux
  //  panneaux). Les deux appellent UNE porte, `lnAnfrageRepository.anfordern`
  //  (ln/hooks.js `lnAnfordern`), gardee par `torWache("ln")` : la porte
  //  repondait « Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich
  //  „Leistungsnachweise“ nicht schreiben » — d abord en silence, puis en
  //  toast depuis 08eca24f. Le document lui donne pourtant ce geste (BE-PLAN
  //  S60, « réclamer un Nachweis — chasser, pas décider »).
  //
  //  UN DOMAINE ETROIT PLUTOT QU UN DROIT LARGE — la construction du 23.09
  //  (`entscheidung_vorschlag`) et du matin meme (`tankbeleg_zuordnung`).
  //  `ln` + teamleiter lui aurait ouvert TOUTE la famille LN : accepter,
  //  refuser, reprendre un Nachweis, zuordnen un Zeitraum, liberer une
  //  Zuordnung de Tankbeleg. La liste est donc EXACTEMENT celle de `ln`
  //  (master, chefin, lnb : le LN-Management garde son geste), plus le seul
  //  profil que la decision nomme — et ce sont aussi les quatre seuls profils
  //  a qui la vue « ln » s ouvre. Personne ne perd rien ; le Teamleiter gagne
  //  LA RECLAMATION, et elle seule.
  //
  //  UNE RECLAMATION, C EST DEUX PORTES — ET LES DEUX SONT ICI. Le sidecar
  //  `state:lnanfragen` n a que celles-la : `anfordern` (poser, relancer) et
  //  `erledigen` (refermer quand le Nachweis arrive). Ouvrir la premiere sans
  //  la seconde donnait au Teamleiter un geste qu il ne pouvait plus reprendre
  //  : ses deux seuls appelants (ln/hooks.js) suivent `lnHochladen`, porte du
  //  domaine `dateien` ou il est depuis le 03.09 — le LN etait ecrit, puis la
  //  cloture refusee, et la reclamation restait ouverte avec sa cloche chez
  //  l homme. Les deux prennent donc `ln_anforderung` (carte `je` de
  //  modules/ln/anfrageRepository.js). TOUT LE RESTE DU LN RESTE SOUS `ln` :
  //  accepter, refuser, marquer recu, reprendre une decision, zuordnen un
  //  Zeitraum, liberer une Zuordnung de Tankbeleg.
  //
  //  Le libelle est celui que l ecran dit deja (« LN anfordern », cinq langues
  //  dans i18n.auto.js). `unentziehbar` protege master + chefin + teamleiter (Q9).
  //
  //  ET UNE SURCHARGE DE `ln` NE SE REPORTE PAS ICI (meme reserve que
  //  `tankbeleg_zuordnung`) : le domaine part de sa liste standard. Relu le
  //  24.09 : ni le staging ni la production ne portent de surcharge `ln`.
  //  Cote serveur, rien a ouvrir : `state:lnanfragen` n est ni une cle de paie
  //  ni une cle du personnel, `app_state_schreibbar` la rend ecrivable a tout
  //  profil connecte dans les deux mondes (relu le 24.09).
  // ------------------------------------------------------------
  // 01.10.2026 · + « qm ». L invariant mesuré par le banc be-2409 : qui voit
  //  l ecran des Leistungsnachweise peut reclamer a la porte, et aucun autre,
  //  « l ecran ne promet plus ce que la porte refuse ». Le Qualitaetsmanagement
  //  voit cet ecran par le §12 du concept, pour la couverture et les
  //  divergences. Reclamer un nachweis manquant n est pas ordonner : c est
  //  demander une piece que la maison doit, et le Teamleiter y etait deja.
  ln_anforderung: { label: "LN anfordern", standard: ["master", "chefin", "lnb", "teamleiter"] },  // 27.10.2026 W4 : QM n'écrit que ses domaines QM (Inhaber, 030300 ③)
  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LA REPRISE D'UNE EINSATZ-FREIGABE ENTRE DANS LA
  //  MATRICE.
  //
  //  CE QUI ETAIT MESURE. `verwaltung/repository.js:158` porte
  //  `EINSATZ_FREIGABE_ROLLEN = ["einsatzleiter","master","chefin"]`, lue en
  //  dur par la porte (:933) ET par l'ecran
  //  (`abwesenheit/components/AbwesenheitenView.jsx:337`). Reprendre une
  //  Einsatz-Freigabe, c'est rendre — ou retirer — les jours de conge d'un
  //  homme : la Geschaeftsfuehrung ne pouvait pas dire qui en repond le jour
  //  ou l'Einsatzleitung est absente.
  //
  //  MEME MESURE, MEME RETENUE : la liste est le MEME ENSEMBLE que la
  //  constante, a l'ordre pres (master en tete, comme partout dans cette
  //  table). Personne ne gagne ni ne perd un droit ; `unentziehbar` protege
  //  master + chefin.
  // ------------------------------------------------------------
  einsatz_freigabe: { label: "Einsatz-Freigabe zurücknehmen", standard: ["master", "chefin", "einsatzleiter"] },
  // ------------------------------------------------------------
  //  03.09.2026 — PROPRIETAIRE TRANCHE (Q25). LA SAISIE DES HEURES DE BUREAU A
  //  SON PROPRE DOMAINE.
  //
  //  CE QUI ETAIT MESURE : `BueroTab.jsx#darfBuchen` portait la liste
  //  `["master","chefin","lohn"]` RECOPIEE au milieu de l ecran (l.40). Deux
  //  correctifs avaient deja retire cette meme faute au meme fichier — le
  //  n°392 pour les taux, R05/A1 pour la cloture, qui lisent tous deux la
  //  matrice. Restait la SAISIE : la Geschaeftsfuehrung ne pouvait ni ouvrir
  //  ni fermer ce droit, et personne ne pouvait lire, au tableau des droits,
  //  qui inscrit les heures de bureau.
  //
  //  LA DECISION, la plus etroite possible : le domaine existe, avec
  //  EXACTEMENT les profils que l ecran nommait en dur — pas un de plus.
  //  Personne ne gagne ni ne perd un droit ce matin ; ce qui change, c est
  //  que le droit devient LISIBLE et REGLABLE, comme les treize autres.
  //  `unentziehbar("buero")` protege du coup master + chefin (Q9).
  // ------------------------------------------------------------
  buero: { label: "Büro-Stunden", standard: ["master", "chefin", "lohn"] },
  // DÉCISION 08.08 : la Geschäftsführung n'était PAS dans ce domaine — seule
  // porte de la matrice qui l'excluait. Elle décide partout ailleurs (clôture
  // du mois, Nachträge, coûts) ; elle ne pouvait pas répondre à une demande de
  // carburant un jour où le Kraftstoff-Manager est absent. Elle y entre.
  kraftstoff: { label: "Kraftstoff", standard: ["master", "chefin", "kraftstoff"] },
  // ------------------------------------------------------------
  //  24.09.2026 · BLOC BE (tour 6c) · DECISION DE PROPRIETAIRE (« corrige et fait
  //  selon ton vorschlag ») — LE KRAFTSTOFF POSE LA ZUORDNUNG QUE SON
  //  LEITSTAND LUI OFFRE. OUVRIR LA PORTE, PAS RETIRER LES BOUTONS.
  //
  //  CE QUI ETAIT MESURE (ancre kraftstoff-zuordnung-manuell) : le volet
  //  « 🛠 Zuordnung » du Leitstand (LeitstandZuordnung.jsx) offre au profil
  //  kraftstoff « ✓ Zuordnen », « ✓ Vorschlag übernehmen », « 🛠 Doch einer
  //  Baustelle zuordnen » et « Alle automatischen Vorschläge übernehmen ». Les
  //  quatre appellent UNE porte, `lnManagementRepository.tankbelegZuordnen`
  //  (App.jsx, `tbZuordnen`), gardee par `torWache("ln")` : la porte
  //  repondait « Keine Berechtigung: Rolle „Kraftstoff“ darf im Bereich
  //  „Leistungsnachweise“ nicht schreiben ». Le Kraftstoff pouvait DEFAIRE
  //  une Zuordnung (`tankbelegAufheben`, domaine `dateien`) mais pas en POSER.
  //
  //  UN DOMAINE ETROIT PLUTOT QU UN DROIT LARGE — la construction du 23.09
  //  (`entscheidung_vorschlag`). Deux voies plus courtes ont ete ecartees :
  //   · `ln` + kraftstoff lui aurait donne TOUTE la famille LN (accepter,
  //     refuser, reprendre un Nachweis, liberer un Vorschlag) ;
  //   · `dateien`, le domaine de `tankbelegAufheben`, compte aussi le
  //     Teamleiter, l Einsatzleitung, le Fuhrpark, la Verwaltung et la
  //     Lohnbuchhaltung : la porte se serait ouverte a CINQ profils que la
  //     decision ne nomme pas.
  //  La liste est donc EXACTEMENT celle de `ln` (master, chefin, lnb : le
  //  LN-Management garde son geste), plus le seul profil que la decision
  //  nomme. Personne ne perd rien ; le Kraftstoff gagne CETTE porte et elle
  //  seule : `tankbelegZuordnungFreigeben`/`Verwerfen` et tout le reste du LN
  //  restent sous `ln`. Le libelle est celui que l ecran dit deja (« Tankbeleg
  //  zuordnen », cinq langues dans i18n.auto.js). `unentziehbar` protege
  //  master + chefin (Q9).
  //
  //  CE QUE « POSER » VEUT DIRE, SANS LE CACHER (relecture du meme jour) :
  //  la porte REMPLACE aussi ce que le Beleg portait, sans Grund. Le Kraftstoff
  //  peut donc rendre comptable une proposition de la machine (l effet d une
  //  Freigabe, sans la porte `tankbelegZuordnungFreigeben` ni sa cloche),
  //  deplacer une Zuordnung du LN-Management d un chantier a l autre, aplatir
  //  un rattachement multiple. Le journal dit ce qui a ete remplace
  //  (managementRepository.js, `tankbelegZuordnen` : `vorher`,
  //  `details.ersetzt`). Le refuser a un profil hors `ln` est une decision de
  //  droit, posee a Proprietaire.
  //
  //  ET UNE SURCHARGE DE `ln` NE SE REPORTE PAS ICI : le domaine part de sa
  //  liste standard. Si les Stammdaten d un monde portent une surcharge
  //  `schreibrechte.ln`, la meme liste plus kraftstoff doit etre posee sur
  //  `tankbeleg_zuordnung` au tableau des droits, sinon un profil retire de
  //  `ln` retrouve ce geste (ou un profil ajoute le perd). Staging lu le
  //  24.09 : aucune surcharge `ln`.
  // ------------------------------------------------------------
  tankbeleg_zuordnung: { label: "Tankbeleg zuordnen", standard: ["master", "chefin", "lnb", "kraftstoff"] },
  // DÉCISION 08.08 : les deux modules ont désormais un profil qui en répond.
  // Sans cette ligne, il verrait son propre écran sans pouvoir rien y écrire —
  // le défaut le plus courant de cette campagne : un menu ouvert, une main liée.
  // Les anciens détenteurs restent : l'Einsatzleitung planifie, la Verwaltung
  // tient les contrats, le Fuhrpark connaît les voitures.
  unterkunft: { label: "Unterkunft", standard: ["master", "chefin", "einsatzleiter", "verwaltung", "unterkunft"] },
  fahrgemeinschaft: { label: "Fahrgemeinschaften", standard: ["master", "chefin", "einsatzleiter", "fuhrpark", "fahrgemeinschaft"] },
  // ------------------------------------------------------------
  //  03.09.2026, R21 (défaut ④) — LES FICHIERS ET LE POSTFACH ENTRENT DANS
  //  LA MATRICE.
  //
  //  CE QUI ÉTAIT MESURÉ (banc A1 · « le Postfach n'a AUCUN domaine ») :
  //  quatorze domaines, aucun ne couvrait les fichiers ni le
  //  Baustellen-Postfach — alors que c'est la porte par laquelle une photo de
  //  chantier SE SUPPRIME. `darfSchreiben("dateien", …)` rendait donc `false`
  //  pour tout le monde, master compris : le droit n'était pas seulement mal
  //  réglé, il était INEXPRIMABLE. Le seul garde de l'écran était
  //  `typeof updateWeek === "function"` — un mode d'affichage, pas un droit.
  //
  //  LA LISTE EST UNE MESURE, PAS UN ARBITRAGE. Elle réunit EXACTEMENT les
  //  profils qui écrivent aujourd'hui de fait, relevés à la source :
  //   · BaustellenPostfach.jsx — DARF_LN / DARF_RECH (master, chefin,
  //     teamleiter, lnb), DARF_TANK (+ kraftstoff), DARF_FOTO (+ einsatzleiter) ;
  //   · datencenter/logic.js — les catégories qui posent un statut par
  //     `dateienRepository.statusSetzen` : lnb, kraftstoff, fuhrpark,
  //     verwaltung, lohn, einsatzleiter.
  //  Personne ne gagne ni ne perd un droit ce jour ; ce qui change, c'est que
  //  le droit devient LISIBLE et RÉGLABLE — comme les quatorze autres.
  //  `unentziehbar("dateien")` protège du coup master + chefin + teamleiter (Q9).
  //  Les cinq profils qui VOIENT le Postfach sans y écrire aujourd'hui
  //  (statistiker, material, projektmanager, unterkunft, fahrgemeinschaft)
  //  n'y entrent pas : la Geschäftsführung peut les ajouter d'un clic.
  // ------------------------------------------------------------
  dateien: { label: "Dateien & Postfach",
    standard: ["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"] },
  // ------------------------------------------------------------
  //  05.09.2026, scenarios terrain S72 (+ S62, S92) — LE DROIT DE PUBLIER AU
  //  SCHWARZEN BRETT N ETAIT PAS UN DROIT : C ETAIT UN EFFET DE BORD.
  //
  //  MESURE A L ECRAN (S72, rendu du mesureur) : sous Einsatzleitung, la vue
  //  KOMMUNIKATION > Mitteilungen rend bien la section SCHWARZES BRETT, et
  //  AUCUN champ « Titel », AUCUN bouton « Veröffentlichen ». Le premier acte
  //  du scenario echoue donc avant d exister.
  //
  //  LA CAUSE. `MsgsView` passait `darfVerwalten={allTopics}` (App.jsx), ou
  //  `allTopics` vaut `allowed.length === Object.keys(TOPICS).length` — le
  //  nombre de SUJETS DE MESSAGERIE que le profil peut lire. Publier un
  //  Aushang a toute la maison se decidait donc par « ce profil lit-il les six
  //  fils, dont celui de la PAIE ? ». Deux questions sans rapport, une seule
  //  reponse : c est la dette que le §14.2 refuse, ici sous sa pire forme —
  //  un droit deduit d un droit voisin, donc invisible et irreglable.
  //
  //  LA LISTE EST UNE MESURE, PAS UN ARBITRAGE. Les trois profils que
  //  `allTopics` portait restent (master, chefin, teamleiter) ; les cinq
  //  autres sont ceux que les scenarios terrain NOMMENT au Brett :
  //   · einsatzleiter — S62 (« Nina publie sur le Schwarzes Brett ») et S72
  //     (« Nina publie un second Anschlag, cible P-4105 ») ;
  //   · material — S72 (Silke publie, modifie puis supprime son Aushang) ;
  //   · unterkunft — S72 (« Hanna y ajoute le plan des lits ») ;
  //   · verwaltung — S62 (Meike ouvre la colonne « Wer hat nicht gelesen »
  //     et relance par « Erinnern » — des gestes de gestion) ;
  //   · projektmanager — S92 (Lena publie un Anschlag).
  //  Les six autres profils (statistiker, lohn, kraftstoff, fuhrpark,
  //  fahrgemeinschaft, lnb) n apparaissent au Brett dans aucun scenario : ils
  //  n y entrent pas, et la Geschaeftsfuehrung peut les ajouter d un clic.
  //  Ecran d ecriture : `msgs` — les quatorze profils l ont deja.
  // ------------------------------------------------------------
  anschlaege: { label: "Schwarzes Brett (Aushänge)",
    standard: ["master", "chefin", "teamleiter", "einsatzleiter", "material", "unterkunft", "verwaltung", "projektmanager"] },
  kosten: { label: "Kosten-Zuordnung", standard: ["master", "chefin", "statistiker"] }, erloes_zuordnung: { label: "Erlös-Zuordnung (Rechnung → Schicht)", standard: ["master", "chefin", "statistiker", "lnb"] }, lohnkosten_ablage: { label: "Lohnkosten-Ablage (Statistik)", standard: ["master", "chefin", "lohn"] },   // 27.10.2026 R3.3 Inhaber-Entscheid : l agregat state:lohnkosten par son droit nomme (migration 20261029140000) ; 30.10.2026 QCM A1 (K1-ERLOES) : erloes_zuordnung = state:erloeszuordnung, la Nr. du Rechnungsausgang posee sur la Schicht — NOUVEAU droit, standard Statistiker + LN-Manager (Inhaber), master/chefin comme partout, migration 20261031099910
  entscheidung: { label: "Entscheidungen umsetzen", standard: ["master", "chefin", "teamleiter"] },
  // ------------------------------------------------------------
  //  23.09.2026 · BLOC BE, OBJECTIF 100 % — PROPOSER N EST PAS TRANCHER. LE
  //  STATISTIKER RECOIT LA PROPOSITION, PAS LA DECISION.
  //
  //  CE QUI ETAIT MESURE. Le document d Abbildung du 05.09 donne au
  //  Statistiker deux gestes du Wirtschafts-Cockpit. Fiche « statistiker-
  //  entscheidung-vorschlagen » : « proposer ne demande PAS le domaine
  //  entscheidung, seul le faire avancer le demande ». Fiche « statistiker-
  //  entscheidung-korrigieren » : « une faute de frappe dans une proposition
  //  qu il vient de faire ». Et sa fiche de profil : « Faire avancer une
  //  Entscheidung (statut, Ablehnen, Wirkung erfassen) […] Il peut seulement
  //  PROPOSER. » Le Gate Sweep du 23.09 (1f0173cb) a pose
  //  torWache("entscheidung") sur TOUT entscheidungRepository : proposer et
  //  corriger demandaient donc le droit de trancher. Le bloc BE l a mesure a
  //  l ecran (korrigieren BLOCKED), et la proposition, verte le 17.09,
  //  tombait au tour suivant.
  //
  //  CE QU IL GAGNE, NOMME : vorschlagen et korrigieren (le second borne par
  //  la porte au seul statut « Vorgeschlagen »). CE QU IL NE GAGNE PAS :
  //  statusSetzen, wirkungErfassen et la commande entscheidungUmsetzen restent
  //  sous « entscheidung », ou il n est pas. Les trois qui tranchent proposent
  //  aussi, comme avant : personne ne perd rien. Le Projektmanager voit
  //  l ecran (vue « rentab ») mais sa fiche « pm-rentabilitaet » le dit en
  //  lecture seule : il n entre pas, la Geschaeftsfuehrung peut l ajouter
  //  d un clic. unentziehbar protege master + chefin + teamleiter (Q9).
  //  Decision de droit : elle appartient a Proprietaire, elle lui est dite.
  // ------------------------------------------------------------
  entscheidung_vorschlag: { label: "Entscheidungen vorschlagen & berichtigen",
    standard: ["master", "chefin", "teamleiter", "statistiker"] },
  // ------------------------------------------------------------
  //  04.09.2026, ronde ABC — DECISION C5, TRANCHEE SUR RECOMMANDATION DE LA
  //  SESSION : LES DEUX DERNIERES PORTES D'ARGENT DE LA PAIE ENTRENT DANS LA
  //  MATRICE.
  //
  //  CE QUI ETAIT MESURE. Deux gestes de la Lohnbuchhaltung n'avaient AUCUN
  //  domaine, donc aucun droit exprimable — `darfSchreiben("lohn_abzuege", …)`
  //  rendait `false` pour tout le monde, master compris :
  //   · `LohnabzuegeTab` — la RETENUE sur salaire (Kraftstoff-Abzuege,
  //     Vorschuesse) : de l'argent retire a un homme sur sa fiche de paie ;
  //   · les QUATRE boutons d'export de `LohnBereich/MonatTab` (CSV, DATEV,
  //     PDF, Excel) — la paie du mois qui SORT de la maison vers le cabinet.
  //  Le seul garde etait le MENU : la vue `lohnauto` (DISPO_ALLOW) plus
  //  `nurSuivi = drole === "einsatzleiter"` recopie au milieu de l'ecran
  //  (LohnBereich.jsx l.1262) — un mode d'affichage, pas un droit.
  //
  //  LA LISTE EST UNE MESURE, PAS UN ARBITRAGE — releve a la source ce jour :
  //  `LohnBereich` ne se monte que sur la vue `lohnauto`, que quatre profils
  //  portent (master, chefin, einsatzleiter, lohn) ; et l'Einsatzleitung n'y
  //  atteint NI l'onglet « Abzuege » NI l'onglet « Lohn-Monat » — les deux
  //  groupes de boutons sont sous `{!nurSuivi && …}` (l.1345-1356). Restent
  //  EXACTEMENT master, chefin, lohn. Personne ne gagne ni ne perd un droit ;
  //  ce qui change, c'est que le droit devient LISIBLE et REGLABLE, et que
  //  `unentziehbar` protege du coup master + chefin (Q9).
  //
  //  DEUX DOMAINES ET NON UN : lire une retenue et l'inscrire, c'est le
  //  dossier d'UN homme ; exporter le mois, c'est la paie de TOUS et elle
  //  quitte la maison. La Geschaeftsfuehrung doit pouvoir ouvrir l'un sans
  //  l'autre — un seul domaine le lui interdirait pour toujours.
  // ------------------------------------------------------------
  // 04.09 (13 h), superviseur ABC : la Freigabe du salaire (liste A n°2) se garde par la MATRICE, pas par une liste gravee.
  lohn: { label: "Lohn-Freigabe", standard: ["master", "chefin", "lohn"] },
  lohn_abzuege: { label: "Lohnabzüge", standard: ["master", "chefin", "lohn"] },
  lohn_export: { label: "Lohn-Export", standard: ["master", "chefin", "lohn"] },
  // ------------------------------------------------------------
  //  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — « il doit y avoir un suivi ou
  //  un systeme de classement des Berichte recus — QUI NE PEUVENT ETRE LUS
  //  QUE PAR CEUX QUI ONT LE DROIT DE LIRE LES BERICHTE ».
  //
  //  CE QUI ETAIT MESURE. `BERICHT_LESER` (koordination/logic.js) portait la
  //  liste `["chefin","master","teamleiter"]` RECOPIEE a cote de la porte —
  //  la meme faute que `LN_ENTSCHEIDER_STANDARD` et `EINSATZ_FREIGABE_ROLLEN`
  //  avant la ronde 7. Trois consequences : (a) la Geschaeftsfuehrung ne
  //  pouvait ni ouvrir ni fermer ce droit ; (b) `koordinationRepository`
  //  ne FILTRAIT rien — `uebersicht()` rendait les rapports de toutes les
  //  Abteilungen a qui appelait ; (c) la PIECE JOINTE d'un Bericht n'avait
  //  donc aucune garde non plus.
  //
  //  LA LISTE EST UNE MESURE, PAS UN ARBITRAGE : elle est EXACTEMENT
  //  `BERICHT_LESER`, a l'ordre pres (master en tete, comme partout dans
  //  cette table) — et c'est mot pour mot le « standard master, chefin,
  //  teamleiter » de l'ordre du 05.09. Personne ne gagne ni ne perd un droit
  //  ce matin ; ce qui change, c'est que le droit devient LISIBLE, REGLABLE,
  //  et surtout OPPOSABLE a la porte de lecture.
  //
  //  C'est un droit de LIRE dans une table de droits d'ECRITURE, et c'est
  //  voulu : `SCHREIB_BEREICHE` est la seule matrice que la Geschaeftsfuehrung
  //  regle a l'ecran (Stammdaten › Schreibrechte) ; un second tableau pour un
  //  seul domaine serait une deuxieme verite. Et lire un Bericht ECRIT :
  //  le statut, le « gelesen von … », l'accuse de reception chez l'auteur.
  //  `unentziehbar("berichte_lesen")` protege du coup master + chefin +
  //  teamleiter (Q9).
  // ------------------------------------------------------------
  // 07.10.2026 · Q1 — « qm » entre, et c est le seul domaine de LECTURE que ce
  // lot touche. Ouvrir la vue `berichte` sans lui aurait donne au
  // Qualitätsmanager un ecran qui s ouvre et ne montre rien : GfCockpit
  // demande `berichte_lesen` pour afficher les rapports. Or son Aufgabe 8 est
  // justement le Qualitatsbericht a la Geschaeftsfuehrung, et le §11 du
  // concept nomme « les Berichte » dans ce qu il lit. Un ecran livre sans son
  // droit est la faute jumelle de l ecran livre sans hote.
  berichte_lesen: { label: "Berichte lesen", standard: ["master", "chefin", "teamleiter", "qm"] },
  // ------------------------------------------------------------
  //  11.09.2026 · ORDRE DE PROPRIETAIRE — « CHAQUE Abteilung doit pouvoir
  //  télécharger une documentation de tout ce qui se fait dans son
  //  Abteilung … et pouvoir l'envoyer à la Chefin, au Teamleiter ou au
  //  Master ».
  //
  //  LA LISTE EST LARGE, ET C'EST L'ORDRE QUI LA VEUT AINSI : « chaque
  //  Abteilung » — donc les quatorze profils y sont, sans exception. Ce que
  //  ce domaine règle n'est PAS « qui documente quoi » : cela, c'est le
  //  catalogue `modules/dokumentation/logic.js#ABTEILUNGEN`, et il ne se
  //  négocie pas (un profil ne documente jamais une autre Abteilung — c'est
  //  la définition de son métier, pas un réglage). Ce domaine-ci règle « ce
  //  profil a-t-il ENCORE le droit de sortir une pièce de la maison » : la
  //  Geschäftsführung peut le retirer d'un clic à qui n'a plus à le faire,
  //  et elle peut le LIRE au tableau des droits — ce qu'aucune liste gravée
  //  au milieu d'un écran ne permettrait (§14.2).
  //
  //  DEUX PORTES, DONC, et les deux comptent : celle-ci dit QUI, le
  //  catalogue dit QUOI. `unentziehbar("dokumentation")` protège du coup
  //  master + chefin + teamleiter (Q9) : ce sont les trois destinataires que
  //  le Wortlaut nomme, et celui qui reçoit doit pouvoir produire.
  // ------------------------------------------------------------
  // 01.10.2026 · + « qm ». Le banc `dokumentation-logik` tient la règle « il
  // n'existe pas de profil sans Abteilung à documenter », et `abteilungenFuer`
  // demande d'abord ce domaine : sans ce nom, le Qualitätsmanagement n'aurait
  // documenté AUCUNE Abteilung, pas même la sienne. Son Aufgabe 8 est
  // justement le rapport de qualité à la Geschäftsführung, et la Dokumentation
  // est la chronique de la maison : écrire la sienne est son métier.
  dokumentation: { label: "Dokumentation (erstellen & senden)",
    standard: ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft",
      "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff",
      "fuhrpark", "verwaltung", "material", "lnb", "qm"] },
  // ============================================================
  //  17.09.2026 · LES DOUZE DOMAINES QUI MANQUAIENT — ordre de Proprietaire,
  //  « GATE SWEEP · REPOSITORY-TORE doit être corrigé et tout vert ».
  //
  //  CE QUI ÉTAIT MESURÉ. Le balayage du bloc BF pose à chaque porte
  //  d'écriture la question ② : « un refus de droit est-il écrit AVANT le
  //  magasin ? ». 267 portes ont répondu non — et pour la plupart d'entre
  //  elles, ce n'était pas un oubli du geste : leur MÉTIER n'avait pas de
  //  domaine. On ne peut pas demander à la porte des Anträge de consulter
  //  une matrice où « antraege » n'existe pas. Douze modules entiers
  //  écrivaient donc hors de tout droit lisible : Anträge, Abwesenheiten,
  //  Chat, Sakra-Kanal, Koordination, Ziele, Notation, Projekte, Verlauf,
  //  Verwaltung, Meldungen, Lesequittungen.
  //
  //  CHAQUE LISTE EST UNE MESURE, PAS UN ARBITRAGE — la règle de la maison
  //  depuis le 04.09 (`ln`, `einsatz_freigabe`, `buero`) : la liste est
  //  EXACTEMENT l'ensemble des profils qui peuvent DÉJÀ ouvrir l'écran du
  //  module (DISPO_ALLOW, la vue nommée en tête de chaque entrée). Personne
  //  ne gagne ni ne perd un droit ce jour : qui écrivait hier écrit encore.
  //  Ce qui change, c'est que le droit devient LISIBLE au tableau des
  //  Stammdaten, RÉGLABLE par la Geschäftsführung, et OPPOSABLE à la porte —
  //  y compris quand l'appel ne vient pas de l'écran (n°403 : « la porte
  //  écran n'est pas la porte réseau »).
  //
  //  UN DOMAINE OUVERT AUX QUATORZE N'EST PAS UN DOMAINE VIDE. `chat`,
  //  `meldungen`, `lesequittung`, `koordination` disent une vérité : tout le
  //  monde écrit son message, sa cloche, sa quittance, sa tâche. Le domaine
  //  existe pour que ce « tout le monde » soit ÉCRIT quelque part et puisse
  //  être resserré d'un clic le jour où il ne sera plus vrai — exactement ce
  //  que `dokumentation` fait depuis le 11.09.
  // ============================================================
  //  vue « antr » — la demande d'un homme, et la décision de la maison.
  antraege: { label: "Anträge (Urlaub, Tausch, Vorschuss)",
    standard: ["master", "chefin", "teamleiter", "einsatzleiter", "verwaltung", "lohn"] },  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) — MESURE : LE TEAMLEITER RESTE, ET CE N EST PAS UNE EXCEPTION DE CONFORT. La DECISION S30 (06.09) fait de lui un DECIDEUR nomme des Antraege, dans une liste a elle : `kannBearbeiten` (modules/antraege/logic.js l.317) rend `true` pour master, TEAMLEITER et chefin avant toute question de type — « seuls chefin/teamleiter/master decident ». Le retirer du domaine cassait cette decision a la porte (banc vt10f-g6-antraege). Approuver le conge de son equipe EST sa coordination. Rendu a l identique.
  //  vue « abwesenheiten » — qui inscrit une absence sur le plan.
  abwesenheit: { label: "Abwesenheiten",
    standard: ["master", "chefin", "einsatzleiter", "unterkunft",  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter PERD l ecriture ici — « tout ce qui n est pas de son travail il doit lire uniquement.. tout ce qui touche les autres profils c est lecture uniquement ». Il garde la VUE (DISPO_ALLOW, intact) : « il peut voir sans ecrire ». Inscrire une absence sur le plan touche le lit (Unterkunft), le trajet (Fahrgemeinschaft), le dossier (Verwaltung) et la paie (Lohn) : quatre metiers, pas le sien.
      "fahrgemeinschaft", "verwaltung", "lohn"] },
  //  vue « msgs » — les quatorze : personne n'écrit à la place d'un autre,
  //  mais tout le monde écrit.
  //  LE NOM N'EST PAS « chat », ET C'EST VOULU. `modules/chat/logic.js:301`
  //  attend une clé `chat` pour un TOUT AUTRE droit — écrire au fil d'un
  //  chantier depuis la Disposition —, et il a écrit noir sur blanc que le
  //  jour où cette clé naîtrait, elle ferait « autorité seule ». La poser ici
  //  avec les quatorze profils ouvrirait ce fil-là à toute la maison, sans que
  //  personne l'ait décidé. Le domaine des MESSAGES s'appelle donc
  //  `nachrichten` ; la clé `chat` reste libre pour le jour où Proprietaire
  //  tranchera le fil de chantier.
  nachrichten: { label: "Nachrichten & Abteilungs-Postfach", standard: ALLE_PROFILE }, chat_gruppen: { label: "Chat-Gruppen (anlegen, umbenennen, Mitglieder)", standard: ["master", "chefin", "teamleiter", "einsatzleiter"] },   // ghbb (A, 07.11) : 20261108203200 sème la même liste
  //  vue « wa » — le canal Sakra, tenu par la coordination.
  //  18.10.2026 — LE LN-MANAGEMENT ENTRE, par décision de Proprietaire (« AJOUTE
  //  lnb au domaine sakra (le canal Sakra est son métier écrit) ») : la porte
  //  kanalRepository.senden nomme le LN-Manager comme auteur depuis le
  //  cahier §5 + Bloc 8 (« Poster un message (LN-Manager, rôle Dispo ou
  //  Sakra) »), et la matrice l'excluait — mesuré par la course 5 du LAUF 4
  //  (geste B08-M09 : lnb refusé au canal).
  sakra: { label: "Sakra-Kanal", standard: ["master", "chefin", "teamleiter", "einsatzleiter", "lnb"] },
  //  vue « todos » — une tâche se pose et se reprend dans toute la maison ;
  //  les OBJECTIFS, eux, ont leur propre domaine juste en dessous.
  koordination: { label: "Aufgaben & Berichte", standard: ALLE_PROFILE },
  //  vue « ziele » — les objectifs du jour et de la semaine.
  ziele: { label: "Tages- & Wochenziele", standard: ["master", "chefin", "teamleiter"] },
  //  vue « notation » — noter un homme, et trancher une faute.
  notation: { label: "Bewertungen & Schuldfrage",
    standard: ["master", "chefin", "einsatzleiter"] },  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter PERD l ecriture ici — « tout ce qui n est pas de son travail il doit lire uniquement.. tout ce qui touche les autres profils c est lecture uniquement ». Il garde la VUE (DISPO_ALLOW, intact) : « il peut voir sans ecrire ». « Noter un homme, et trancher une faute » (la ligne au-dessus) : une Bewertung et une Schuldfrage TOUCHENT un autre profil et DECIDENT — les deux mots de l ordre. C est le domaine ou il etait le plus clairement juge hors de son travail.
  //  vue « projekte » — projets, catalogues et Nachträge.
  projekte: { label: "Projekte & Kataloge",
    standard: ["master", "chefin", "statistiker", "projektmanager"] }, checkliste_abzeichnen: { label: "Checkliste abzeichnen", standard: ["master", "chefin", "statistiker", "projektmanager", "qm", "einsatzleiter", "material"] } /* 27.10.2026 A14 : Note 29 « wer kontrolliert hat, zeichnet ab » — projekte + QM ; r34 (Inhaber 27.10) : + Einsatzleitung und Lagerist (20261029170000) */,  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter PERD l ecriture ici — « tout ce qui n est pas de son travail il doit lire uniquement.. tout ce qui touche les autres profils c est lecture uniquement ». Il garde la VUE (DISPO_ALLOW, intact) : « il peut voir sans ecrire ». Les Projekte et leurs catalogues sont le metier du Projektmanager, leurs chiffres celui du Statistiker. CE QU IL GARDE A COTE, et ce n est pas un oubli : `akte` (ouvrir le dossier d un chantier, ouvert aux quinze depuis le 29.09) et `kette` (les Handlungsketten, sa coordination).
  //  29.09.2026 — OUVRIR LE DOSSIER D'UN CHANTIER (AKTE), les quatorze.
  //  Décision de Proprietaire, sur la Checkliste de la phase C : « le bouton doit
  //  s'afficher pour tout le monde ». Il ne s'affichait que pour qui écrivait
  //  à la fois « dateien » et « projekte » (master, chefin, teamleiter). Ouvrir
  //  un dossier ne décide rien et ne défait rien : la maison tire le numéro à
  //  son compteur, un numéro n'est jamais réémis, et il se corrige tant que
  //  rien n'est sorti (décision 3 du concept). Le geste a donc son domaine à
  //  lui, ouvert à tous, et la Geschäftsführung peut en retirer un profil
  //  comme de tout autre. Écrire le registre ENTIER (`aktenRepository.setzen`)
  //  reste l'affaire de « projekte ».
  akte: { label: "Akte anlegen", standard: ALLE_PROFILE.filter((p) => p !== "qm") },   // 27.10.2026 R3.3 Inhaber-Entscheid : QM verliert schreiben.akte (Migration 20261029144000) — il garde checkliste_abzeichnen, qm_freigabe, nichtkonformitaet*.
  //  30.09.2026 — ENVOYER UN DOCUMENT DANS L'APP, les quatorze (Wortlaut 248,
  //  251). « oui pour tous les profils, continue » (Proprietaire) : l'envoi aux
  //  concernés par la cloche, PDF joint, est ouvert comme télécharger,
  //  imprimer et partager par WhatsApp, qui n'écrivent rien. La porte
  //  `dokumentAblage.versenden` ne juge QUE ce domaine : ranger, versionner,
  //  changer l'état à la main restent l'affaire de « dateien ». La
  //  Geschäftsführung peut en retirer un profil comme de tout autre.
  "dokument-senden": { label: "Dokumente in der App senden", standard: ALLE_PROFILE.filter((p) => p !== "qm") },  // 27.10.2026 W4 : sans qm (030300 ③)
  //  30.09.2026 · Wortlaut 270 ④ — LA QM-FREIGABE D'UN MODÈLE. Proprietaire, le
  //  30.09 au soir : « teamleiter , geschaftführen , administrateur ». Sans
  //  elle, un Kontrollbogen se prépare, s'imprime et se télécharge, mais ne
  //  part pas officiellement et ne se signe pas dans l'app (lib/kontrolle.js,
  //  `offiziellerExportPruefen`). La porte est `qmFreigabeRepository`
  //  (modules/projekte/qmFreigabe.js), et elle ne juge que ce domaine. La
  //  Geschäftsführung peut y ajouter un profil, comme à tout autre domaine.
  //  01.10.2026 · Wortlaut 286, réponse 7 : « passe egalment pat lui ». Le
  //  Qualitätsmanagement REJOINT les trois profils de la clause 270 ④ au lieu
  //  de les remplacer : retirer un droit déjà en ligne demanderait une raison,
  //  et Proprietaire n'en a donné aucune. C'est la seule écriture de ce profil qui
  //  existait avant lui ; les deux autres (le registre des écarts et la pièce
  //  de preuve) sont nées avec sa mission.
  qm_freigabe: { label: "QM-Freigabe der Vorlagen", standard: ["master", "chefin", "teamleiter", "qm"] },  nachfassen: { label: "Nachfassen (Erinnerung ohne Entscheidung)", standard: ["master", "chefin", "qm"] },  // §0 bis l.280 (Proprietaire, 21 h 05) : « il dois ... pointer cela pour que ca soit rapidemnt fait ». LE SEUL geste d ecriture du QM sur les deux files. Liste de l Audit-Mappe [master, chefin, qm] — le patron des outils que Proprietaire donne AU QM. J avais d abord ecrit celle de qm_freigabe (avec le teamleiter) : une ANALOGIE, pas l ordre. La borne (83) de agenten-axe-r06 l a attrapee — le troisieme profil passait a 33 — et elle avait raison : l ordre nomme le QM. DEUX DOMAINES SUR UNE LIGNE A DESSEIN : SCHREIB_BEREICHE finit l.1752 et CINQ citations LAUF-4 vivent apres (1763, 1777, 1798, 1847, 1890) ; une ligne inseree les aurait toutes decalees.
  //  01.10.2026 · décision 21-57 n°26 (DROIT) — RETIRER UN LEISTUNGSNACHWEIS DE
  //  LA CIRCULATION. « La Geschäftsführung et l'Administrator, par archivage et
  //  jamais par effacement, avec motif obligatoire. » L'état « archivé » vivait
  //  déjà dans le modèle et aucun écran ne le posait : la règle était juste et
  //  rien ne l'appelait. Le domaine est ÉTROIT exprès — il ne se confond pas
  //  avec « dateien », qui ouvre la correction et l'envoi à neuf profils.
  //
  //  FUSION DU 01.10 : les deux côtés gardent ce qu'ils ont posé. Le
  //  Qualitätsmanagement n'entre PAS dans l'archivage, et ce n'est pas un
  //  oubli : retirer une pièce de la circulation est une décision, et « il ne
  //  donne pas d'ordre il vorschlagen » (Wortlaut 287).
  dokument_archivieren: { label: "Leistungsnachweis archivieren", standard: ["master", "chefin"] },
  //  01.10.2026 · S5 — LE REGISTRE DES NICHTKONFORMITÄTEN (concept DB, R13,
  //  déclaration due le 13.10). « Toute non-conformité, d'où qu'elle vienne
  //  […] entre dans un seul registre » : la saisie, l'évaluation, les
  //  mesures, la vérification d'efficacité et la clôture passent toutes par
  //  `nichtkonformitaetenRepository` (lib/audit/nichtkonformitaeten.js), qui
  //  ne juge que ce domaine.
  //  LE STANDARD EST CELUI QUE PROPRIETAIRE A NOMMÉ POUR LE QM LE 30.09
  //  (« teamleiter , geschaftführen , administrateur », Wortlaut 270 ④),
  //  faute d'un ordre propre à R13 : c'est le choix le plus étroit qui
  //  permette de tenir le registre. DEUX QUESTIONS LUI SONT POSÉES et ne
  //  s'inventent pas ici : qui a le droit de SAISIR (le concept nomme aussi
  //  le signalement d'un collaborateur et la réclamation d'un client, ce qui
  //  plaide pour une saisie plus large que la clôture), et si le profil
  //  Qualitätsmanager, une fois créé, remplace ou rejoint ces trois-là. La
  //  Geschäftsführung peut de toute façon y ajouter un profil comme à tout
  //  autre domaine, sans toucher au code.
  // ------------------------------------------------------------
  //  01.10.2026 · LES TROIS DÉCISIONS DU REGISTRE (Q12, Q13, Q14), prises par
  //  la fenêtre 1 sur délégation de Proprietaire (« tranche tout selon tes
  //  Vorschlag… le travail ne doit plus s'arrêter »).
  //
  //  TROIS ACTES, ET ILS N'ENGAGENT PAS LA MÊME CHOSE. Le patron existe deux
  //  fois dans cette maison, `nachtrag` contre `nachtrag_entscheiden` et
  //  `entscheidung_vorschlag` contre `entscheidung` : un même objet se partage
  //  en domaines quand les gestes n'ont pas le même poids. Le registre des
  //  non-conformités est le troisième cas de cette famille.
  //
  //   · SIGNALER : tout profil, parce que la lettre de la DB nomme parmi les
  //     sept origines « le signalement d'un collaborateur » et « la réclamation
  //     d'un client ». Un registre dont la saisie serait réservée à trois
  //     profils de direction perdrait deux de ses sept sources PAR RÈGLE, et un
  //     registre incomplet par règle est pire qu'un registre négligé. Un
  //     signalement n'est pas une évaluation : il entre sans gravité et sans
  //     jugement, et quelqu'un d'autre l'évalue.
  //   · ÉVALUER ET MESURER : le Qualitätsmanagement, titulaire. C'est sa
  //     matière, nommée par les Aufgaben 4 à 7 du concept.
  //   · CLORE : les trois profils de décision, et pas lui. Clore est une
  //     DÉCISION, et « il ne donne pas d'ordre il vorschlagen » (Wortlaut 287).
  //     Il propose la clôture par l'état du dossier ; un autre la prononce.
  // ------------------------------------------------------------
  nichtkonformitaet_melden: { label: "Nichtkonformität melden", standard: ALLE_PROFILE },
  nichtkonformitaet: { label: "Nichtkonformitäten bewerten & Maßnahmen (QM-Register)",
    standard: ["master", "chefin", "teamleiter", "qm"] },
  // ------------------------------------------------------------
  //  07.10.2026 · Q4 — LE TRAITEMENT D UN ECART REVIENT A QUI COMMANDE LE
  //  CHANTIER. Proprietaire : « Les abweichungen doivent etre egalement envoyer au
  //  Einsatzlleiter...il les recoit et les bearbeiten sous le controle du
  //  Qualitätsmanager. »
  //
  //  CE DOMAINE NE PORTE QUE LE MILIEU DE LA CHAINE : la Sofortmassnahme, la
  //  Massnahme avec son responsable et son delai, et la declaration que la
  //  correction est faite. Il NE porte ni l evaluation (gravite, wesentlich,
  //  les cinq pourquoi), ni la verification d efficacite, ni la cloture. Un
  //  Einsatzleiter traite donc un ecart et ne le juge pas — « sous le
  //  controle du Qualitätsmanager », mot pour mot.
  //
  //  LES QUATRE QUI L AVAIENT DEJA LE GARDENT : qui peut evaluer peut
  //  evidemment traiter, et les separer ici obligerait la Geschaeftsfuehrung
  //  a se donner un second droit pour un acte plus petit.
  // ------------------------------------------------------------
  nichtkonformitaet_massnahme: { label: "Maßnahmen zu Nichtkonformitäten erfassen & melden",
    standard: ["master", "chefin", "teamleiter", "qm", "einsatzleiter"] },
  nichtkonformitaet_abschluss: { label: "Nichtkonformität abschließen",
    standard: ["master", "chefin", "teamleiter"] },
  // ------------------------------------------------------------
  //  08.10.2026 · CLAUSE 396 (lot Q6) — L'AUDIT-MAPPE.
  //  Proprietaire : « il doi avoir tout les outils necessaires pour preparer un
  //  audit de la DB ». « Il », c'est le Qualitätsmanager : la Mappe est SON
  //  outil, et les deux profils qui écrivent partout la tiennent avec lui.
  //  Le domaine garde la MAPPE seule (périmètre, constats à la main,
  //  Gleissicherung saisie pour la préparation : data/repositories/
  //  auditMappe.js) et aucun effet : le Nachweis-Paket garde sa porte, le
  //  registre des écarts la sienne. Personne d'autre ne gagne un droit.
  // ------------------------------------------------------------
  audit_mappe: { label: "Audit-Mappe vorbereiten", standard: ["master", "chefin", "qm"] }, dossier: { label: "Entscheidungs-Dossiers", standard: ["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung", "lohn", "lnb", "kraftstoff", "fuhrpark", "statistiker", "projektmanager", "unterkunft", "fahrgemeinschaft", "material"] } /* R3.5.1 · 28.10.2026 : state:dossiers — chaque profil tient ses dossiers (dossierRepository), SAUF qm (Inhaber 27.10, « QM schreibt nirgends ») ; le constat d ouverture est `still` */, leitlinien: { label: "Unternehmensleitlinien (Geschäftsführung)", standard: ["master", "chefin"] } /* gf38 L5 · 13.11.2026 (M3.gf38, option B accord M1 …pr6g) : state:gfleitlinien — la vision que la GF règle ; master + chefin, aucun droit retiré */,
  // ------------------------------------------------------------
  //  01.10.2026 · S3 — LES HANDLUNGSKETTEN (concept « entreprise vivante »
  //  v1, §10 ; concept concret v1, §6 ; Wortlaut 268 et 274).
  //
  //  CE QUE CE DOMAINE GARDE, ET CE QU'IL NE GARDE PAS. Il garde le DOSSIER
  //  de la chaîne — l'ouvrir, y inscrire un oui, exécuter une étape, la
  //  reprendre, l'interrompre (`kettenRepository`, lib/ketten/repository.js).
  //  Il ne garde AUCUN des effets : chaque étape passe par la porte de SON
  //  domaine, qui juge le droit comme elle l'a toujours fait (le plan sous
  //  « plan », la cloche sous « meldungen », le document sous « dateien »,
  //  l'envoi au client sous « dokument-senden »). Un domaine de chaîne qui
  //  couvrirait les effets serait un contournement de la matrice : il
  //  ouvrirait d'un coup six domaines à qui n'en a qu'un.
  //
  //  LE STANDARD EST UNE MESURE, PAS UN ARBITRAGE : ce sont exactement les
  //  profils qui peuvent déjà écrire le plan au titre de la Disposition
  //  (master, chefin, einsatzleiter) plus le Teamleiter, qui porte déjà la
  //  mise en œuvre des décisions (domaine `entscheidung`). Personne ne gagne
  //  un droit qu'il n'avait pas sur le geste lui-même ; ce qui s'ajoute, c'est
  //  le droit d'OUVRIR le dossier qui les relie. La question du §16 —
  //  « définir lesquelles peuvent être approuvées en une fois et les gestes
  //  nécessitant un autre accord » — reste ouverte chez Proprietaire, et
  //  `SAMMEL_JA_ERLAUBT` (lib/ketten/kette.js) vaut `false` tant qu'il n'a
  //  pas répondu.
  // ------------------------------------------------------------
  kette: { label: "Handlungsketten", standard: ["master", "chefin", "einsatzleiter", "teamleiter"] },
  // ------------------------------------------------------------
  //  01.10.2026 · S6 — L'ERFAHRUNGSGEDÄCHTNIS (concept concret v1, §4 ;
  //  concept « entreprise vivante » v1, §11 ; Wortlaut 268 et 274).
  //
  //  CE QUE CE DOMAINE GARDE : tenir une LEÇON, la clore avec son motif, la
  //  rouvrir avec son motif (`lehrenRepository`, lib/erfahrung/repository.js).
  //  Il ne garde AUCUN effet : une leçon propose un geste qui OUVRE (un
  //  contact, une offre, une Checkliste) et n'écrit rien d'autre qu'elle-même.
  //
  //  LE STANDARD EST CELUI DU CONCEPT, MOT POUR MOT : « Le Teamleiter écrit
  //  alors une leçon » (§4), plus la Geschäftsführung et l'Administrator qui
  //  écrivent partout. C'est le choix le plus étroit qui tienne le texte.
  //  QUI D'AUTRE écrit une leçon (le LN-Manager qui lit les retours, la
  //  gestion des Unterkünfte qui fait le Rückblick, la Materialwirtschaft)
  //  est une question posée à Proprietaire, pas tranchée ici ; la
  //  Geschäftsführung peut de toute façon y ajouter un profil comme à tout
  //  autre domaine, sans toucher au code.
  // ------------------------------------------------------------
  erfahrung: { label: "Erfahrungsgedächtnis (Lehren)", standard: ["master", "chefin", "teamleiter"] },
  //  vue « verlauf » — le journal ne se corrige que par une RICHTIGSTELLUNG,
  //  et seulement par ceux qui voient le journal entier.
  verlauf: { label: "Verlauf richtigstellen", standard: ["master", "chefin", "teamleiter"] },
  //  vues « dokumente / schulungen / urlaubverw / psakleidung / medizinisch /
  //  bestaetigungen » — le dossier du personnel, d'un seul tenant.
  verwaltung: { label: "Personalakte & Verwaltung", standard: ["master", "chefin", "verwaltung"] }, urlaubkonto: { label: "Urlaubskonten (Anspruch, Übertrag)", standard: ["master", "chefin", "verwaltung", "lohn"] } /* 30.10.2026 QCM B7 b (Inhaber : « la paie voit les jours des congés et peut lire et écrire ») : les deux portes du compte de congés (urlaubSpeichern, urlaubJahrUebernehmen, carte `je` de verwaltung/repository.js) ; standard = `verwaltung` + lohn, personne ne perd rien ; migration 20261031138100 */, stammdaten_import: { label: "Stammdaten-Import (Excel, SharePoint)", standard: ["master", "chefin", "teamleiter"] },   // r35 (28.10.2026, Inhaber) : le Teamleiter garde l import des Stammdaten ; seul qm (lecteur) le perd
  //  la cloche : chaque module en envoie une, donc les quatorze.
  meldungen: { label: "Benachrichtigungen", standard: ALLE_PROFILE },
  //  « gelesen und verstanden » : l'accusé de lecture est l'acte de son
  //  lecteur — et il se retire, avec son motif, par les mêmes quatorze.
  lesequittung: { label: "Lesebestätigungen", standard: ALLE_PROFILE },
}; Object.defineProperty(SCHREIB_BEREICHE, "nachtrag_nachweis", { value: { label: "Nachtrag-Nachweis & Mehrleistung (Einsatz)", standard: ["master", "chefin", "einsatzleiter", "lnb"] }, enumerable: false, writable: false, configurable: false }); Object.defineProperty(SCHREIB_BEREICHE, "lehren_eigen", { value: { label: "Eigene Lehren festhalten", standard: ["master", "chefin", "einsatzleiter"] }, enumerable: false, writable: false, configurable: false }); /* A1 24.12.2026 : le droit ÉTROIT des leçons (les siennes seulement), clé erfahrung:lehren_eigene_1224, migration 20261224011000 ; non énumérable, comme son voisin */   /* M3 · NACHTRAG TERRAIN (08.12.2026, AUDIT-CIRCUITS-1207 §C ; ajout autorisé « minimal » par M3, sur cette ligne : 1901 lignes) — le droit ÉTROIT du terrain : déclarer une Mehrleistung, joindre LN/Nachweise et confirmer la Mehrleistung sur un Nachtrag EXISTANT, sans le domaine `nachtrag` (ni montant, ni statut, ni einreichen, ni décision). NON ÉNUMÉRABLE : AUS (read_from["projekte:nachtrag_terrain_1208"]) = la base — l écran des Schreibrechte, les comptes et les balayages de domaines restent ceux d hier ; `darfSchreiben`/`torWache` le connaissent (Object.hasOwn), role_permissions `schreiben.nachtrag_nachweis` le règle (catalogue 20261208011700, éditeur des droits). Miroir serveur : app_state_bereich_standard + trg_18n_nachtrag_terrain. Fiche docs/schalter/projekte-nachtrag-terrain-1208.md */
/** Profils autorisés à MODIFIER les droits d'écriture (Wortlaut). */
export const DARF_RECHTE_AENDERN = ["master"]; export const BETRIEBSREGELN_ROLLEN = ["master", "chefin", "teamleiter"]; export const darfBetriebsregeln = (drole) => rechtOderStandard("sonder.betriebsregeln", drole, BETRIEBSREGELN_ROLLEN);   /* 27.10.2026 · INHABER (via coordination W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 ci-dessous pour le droit de CHANGER LES DROITS : master seul, fixe (rechte_setzen refuse de toucher `rechte.write`). Les règles d'exploitation (Funktionen, Kombinationen, Vorschau-Horizont) que la même liste gardait restent aux trois profils : `sonder.betriebsregeln`. */  /** 24.10.2026 · ORDRE DE PROPRIETAIRE — « rends ce tableau parametrable pour le teamleiter ». QUI CHANGE LES DROITS N EST PLUS QUI LES GARDE : les deux listes etaient UNE SEULE (`unentziehbar` filtrait `DARF_RECHTE_AENDERN`), et c est ce qui GRISAIT la case TEAMLEITER dans la matrice SCHREIBRECHTE — l Administrateur voyait un droit qu il ne pouvait pas retirer. Elles se separent donc : le Teamleiter GARDE `DARF_RECHTE_AENDERN` (le Wortlaut le lui donne mot pour mot — la regle du tableau de planification « peut etre changee par l administrateur, le geschaeftsfuehrer ou le chef d equipe »), et il SORT de la protection : sa case se decoche et se recoche Bereich par Bereich. CE QUI NE BOUGE PAS : l Administrator n est JAMAIS retirable (il est ici, et `schreibRollen` le remet de toute facon), la Geschaeftsfuehrung reste protegee — l ordre ne parle que du Teamleiter —, et « la derniere rolle ne se decoche pas » tient toujours par `schreibRechteFehler` (liste vide refusee). Q9 (03.09) n est pas defaite, elle est RESSERREE a ses deux profils que l ordre ne nomme pas. DEUX EXPORTS SUR UNE LIGNE A DESSEIN, comme l.1608 : `wc -l` de ce fichier est un invariant du lot (1901), et cinq citations LAUF-4 vivent apres. */ export const SCHREIBRECHT_UNENTZIEHBAR = ["master", "chefin"]; export const darfRechteAendern = (drole) => rechtOderStandard("rechte.write", drole, DARF_RECHTE_AENDERN); export const darfAufgabeGebenRecht = (drole) => rechtOderStandard("sonder.aufgabe_geben", String(drole == null ? "" : drole).trim(), ["chefin", "teamleiter", "master"]);   // W4 · 27.10.2026 : le droit de régler la matrice est lui-même une ligne de role_permissions · 07.11.2026 (A l6yy, Proprietaire 8ost 2) : sonder.aufgabe_geben, standard = AUFGABE_GEBER de dispoteam (le client Dispo, en pause, n'est pas encore branché ; le serveur juge, 20261108210000)

// ------------------------------------------------------------
//  05.09.2026 · S35, LE RÉSIDU — LE RÉGIME DOCUMENTAIRE AVAIT UNE PORTE,
//  ET LE BLOB QUI LE PORTE N'EN AVAIT AUCUNE.
//
//  MESURÉ, et laissé ouvert par le rendu du 04.09 (35.fix.json, `offen` ②) :
//  « `stammdatenSchreiben` (src/lib/lohnsaetze.js, fichier de la PAIE) n'a
//  aucune garde de rôle sur le blob ». `dokumentRegelSetzen` garde le geste de
//  l'écran ; mais `app:stammdaten` PORTE `dokumentRegel`, et quiconque déposait
//  le blob entier — par un autre écran, par un rejeu, par le réseau — écrivait
//  le régime sans passer devant elle. C'est n°403 mot pour mot : « la porte
//  écran n'est pas la porte réseau ».
//
//  LA LISTE VIT ICI PARCE QUE DEUX PORTES LA LISENT MAINTENANT : la porte du
//  régime (`modules/verwaltung/repository.js`, qui la ré-exporte sous son nom
//  d'hier) et la porte du blob (`lib/lohnsaetze.js`). Une lib ne peut pas
//  importer un module ; recopier la liste en aurait fait deux, et deux listes
//  de droits finissent toujours par diverger — la leçon du §14.2.
//  ELLE NE CHANGE PAS D'UN NOM : c'est EXACTEMENT `DOKUMENTREGEL_ROLLEN` du
//  04.09, déplacée. Personne ne gagne ni ne perd un droit ce jour.
//
//  POURQUOI PAS `DARF_RECHTE_AENDERN` (que la consigne nomme en raccourci) :
//  il vaut master · chefin · teamleiter, et la Verwaltung en est ABSENTE — or
//  c'est elle que S35 envoie basculer le régime à 20 h 50, et c'est son métier.
//  La garder ici rendrait à la Verwaltung le mur que la réparation du 04.09 a
//  précisément abattu (S35, rouge ③). L'Einsatzleitung, elle, reste dehors :
//  c'est le refus que le scénario attend d'elle.
// ------------------------------------------------------------
export const DOKUMENTREGEL_ROLLEN = ["master", "chefin", "teamleiter", "verwaltung"];

/** Qui décide du régime documentaire (`dokumentRegel`) — écran ET réseau. */
export const darfDokumentRegel = (drole) =>
  rechtOderStandard("sonder.dokumentregel", String(drole == null ? "" : drole).trim(), DOKUMENTREGEL_ROLLEN);   // W4 · 27.10.2026

/** S078-7 — LE DOMAINE DEMANDE, ET SEULEMENT S'IL EST A NOUS. Un objet
 *  litteral repond pour « constructor », « toString » ou « valueOf » : la
 *  question se pose donc sur les clefs PROPRES, une seule fois, pour les trois
 *  portes qui la posaient. */
const bereichDef = (bereich) =>
  (typeof bereich === "string" && Object.hasOwn(SCHREIB_BEREICHE, bereich))
    ? SCHREIB_BEREICHE[bereich] : null;

/** Liste effective pour un domaine : surcharge si valable, sinon standard. */
export function schreibRollen(bereich, overrides) {
  // S078-7 — `SCHREIB_BEREICHE["constructor"]` RENDAIT `Object`.
  // Un objet litteral porte la chaine des prototypes : « constructor »,
  // « toString », « valueOf » passaient la garde `!def`, puis
  // `[...def.standard]` levait un TypeError sur `undefined`. Les appelants
  // d'aujourd'hui passent des constantes internes — et c'est exactement
  // pourquoi cela se repare maintenant, avant qu'un nom de domaine ne vienne
  // d'une saisie ou d'un reglage.
  const def = bereichDef(bereich);
  if (!def) return []; const live = liveRollen("schreiben." + bereich); if (live) return live; if (rechteGeladen()) { const g = (Array.isArray(overrides && overrides[bereich]) ? overrides[bereich] : []).filter(istProfil); return g.length ? g : [...def.standard]; }   // W4 · 27.10.2026 : role_permissions juge (`schreiben.<bereich>`) — la surcharge des Stammdaten n'est plus que le repli d'un navigateur sans table. K4-LESEN-LOHN 29.10.2026 (Koordinator #43) : un droit que la table CONNAÎT, elle seule le juge — sans `master` accolé d'office ; un droit qu'elle ne connaît pas encore suit le standard (comme rechtOderStandard), lui aussi sans `master` d'office (banc k4-lesen-schreibt-nie-lohnkosten)
  const roh = overrides && overrides[bereich];
  // R06 (02.09.2026, agents) : la liste standard partait par RÉFÉRENCE —
  // l'appelant pouvait muter la matrice du module pour toute la session. Elle
  // sort désormais en copie ; `toEqual` la reconnaît toujours.
  if (!Array.isArray(roh) || !roh.length) return [...def.standard];
  const gueltig = roh.filter(istProfil);
  if (!gueltig.length) return [...def.standard]; // surcharge inexploitable
  // ============================================================
  //  BUGS-947 · S078-6 — REJETE, ET LA MESURE DU REFUS.
  //
  //  LE CONSTAT : `schreibRollen` ne rajoute que `master`, donc une surcharge
  //  ancienne ou ecrite a la main — qui n'est pas passee par
  //  `schreibRechteFehler` — peut retirer chefin ou teamleiter, alors que
  //  `unentziehbar` (Q9) promet qu'ils gardent leur droit.
  //
  //  CE QUI EST REFUSE : rajouter ici les profils de `unentziehbar`. Proprietaire
  //  a tranche la question dans le commit bb017ec2c (03.09.2026), celui qui
  //  POSE Q9 : il a ajoute Q9 a la section « validation a la saisie » de
  //  `src/lib/__tests__/schreibrechte.test.js` (l.74-77) et laisse, DANS LE
  //  MEME COMMIT, le banc « …et un autre se la voir retirer » (l.32-36) exiger
  //  `darfSchreiben("plan","teamleiter",{plan:["einsatzleiter"]}) === false`.
  //  Mesure du 16.10.2026, la correction posee : ce banc devient ROUGE.
  //  Et la section « garde-fous : on ne doit jamais pouvoir verrouiller
  //  l'application » du meme fichier nomme `master` SEUL comme non retirable
  //  de la liste effective.
  //
  //  LA MAISON A DONC DEUX ETAGES, VOULUS : la PORTE D'ENTREE refuse de
  //  retirer un profil indecochable (Q9, `schreibRechteFehler` plus bas), et
  //  la LISTE EFFECTIVE obeit a ce qui est ECRIT — « la decision de la
  //  direction s'applique », le titre du banc. Rajouter les profils ici
  //  reviendrait a passer par-dessus une decision rangee dans le magasin, et
  //  le Wortlaut dit l'inverse (« la regle d'acces et d'ecriture en detail du
  //  tableau de planification peut etre changee par l'administrateur, le
  //  geschaeftsfuehrer ou le chef d'equipe »).
  // ============================================================
  return gueltig.includes("master") ? gueltig : ["master", ...gueltig];
}

/** Ce profil peut-il écrire dans ce domaine ? */
export function darfSchreiben(bereich, drole, overrides) {
  if (paieGesperrt(bereich, kontoProfile(drole))) return false; return bereich === "lohn" ? kontoProfile(drole).some((d) => schreibRollen(bereich, overrides).includes(d)) : schreibRollen(bereich, overrides).includes(drole);   // HOTFIX 24.11 (lohnKontoProfile.js) : le domaine « lohn » juge tous les profils du compte, comme le serveur
}

// ------------------------------------------------------------
//  10.09.2026 · VT10F-G1-003/004 — LA SURCHARGE DES STAMMDATEN, LISIBLE PAR
//  LES PORTES. Les écrans reçoivent `schreibRechte` en prop ; un repository
//  n'a pas de prop, et relire les Stammdaten à chaque écriture coûterait un
//  aller réseau (`sGet` en mode équipe). App.jsx pose donc la surcharge ici
//  dès que les Stammdaten changent — même recette que `setVerlaufAkteur`.
//  Null = pas de surcharge : `darfSchreiben` retombe sur le standard.
// ------------------------------------------------------------
let SCHREIBRECHTE_AKTUELL = null;
export function setSchreibRechteAktuell(o) { SCHREIBRECHTE_AKTUELL = o && typeof o === "object" ? o : null; }
export function schreibRechteAktuell() { return SCHREIBRECHTE_AKTUELL; }

/** Une surcharge est-elle acceptable ? (message d'erreur, ou null si OK)
 *
 *  03.09.2026, agents (banc rollen-schreibrechte-ohne-schirm, défaut ⑤) —
 *  LE VALIDATEUR DISAIT « aucune erreur » À UNE SAISIE SANS EFFET.
 *  Mesuré : `schreibRechteFehler("bestaetigung", [])` rendait `null`, donc
 *  « enregistre » ; mais `schreibRollen` traite la liste vide comme surcharge
 *  inexploitable et retombe sur le STANDARD. Le Teamleiter qui retire tout le
 *  monde d'un domaine voyait sa saisie acceptée et l'ancien détenteur garder
 *  la main, sans un mot. Le garde-fou de l'appliqueur — « une surcharge vide
 *  retombe sur le standard, jamais sur personne » — est juste et ne bouge pas :
 *  c'est ici que le mensonge se répare. Les trois refus couvrent désormais
 *  EXACTEMENT les trois cas où `schreibRollen` ignore la saisie : pas un
 *  tableau, tableau vide, aucun profil connu dedans. */
/** 03.09.2026 — PROPRIETAIRE TRANCHE (Q9). L Administrator etait le seul
 *  indecochable : un Teamleiter pouvait retirer la Geschaeftsfuehrung — ou
 *  lui-meme — d un domaine ou il decide, et il ne restait qu un seul profil
 *  pour rouvrir la porte. Les trois profils qui ont le droit de CHANGER les
 *  droits gardent le leur, mais seulement la ou le STANDARD les porte deja :
 *  proteger n est pas elargir. */
export function unentziehbar(bereich) {
  const def = bereichDef(bereich);   // S078-7, meme garde
  if (!def) return [];
  return SCHREIBRECHT_UNENTZIEHBAR.filter((r) => (def.standard || []).includes(r));
}

export function schreibRechteFehler(bereich, rollen) {
  if (!bereichDef(bereich)) return "Unbekannter Bereich";   // S078-7, meme garde
  if (!Array.isArray(rollen)) return "Rollenliste fehlt";
  if (!rollen.length) return "Mindestens eine Rolle wählen — eine leere Liste ändert nichts (Standard bleibt).";
  const unbekannt = rollen.filter((r) => !istProfil(r));
  if (unbekannt.length) return "Unbekannte Rolle: " + unbekannt.join(", ");
  // Q9 (03.09) : voir unentziehbar() juste au-dessus.
  const weg = unentziehbar(bereich).filter((r) => !rollen.includes(r));
  if (weg.length) return "Diese Profile behalten ihr Schreibrecht: " + weg.map((r) => DROLE_LABEL[r] || r).join(", ");
  return null;
}

export const darfFuhrparkSchreiben = (drole, overrides) =>
  darfSchreiben("fuhrpark", drole, overrides);
