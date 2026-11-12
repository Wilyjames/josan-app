// ============================================================
//  LES ANCRES DES SEPT ÉCRANS DE LA PHASE C — Wortlaut 232.
//
//  Ce fichier EST la preuve de cette règle pour la phase C : chaque zone et
//  chaque geste y portent leur ancre, chaque écran sa recette, et le registre
//  des pages (src/diagnose/schirme-nach-abbildung.json) les LIT ici plutôt
//  que d'en garder une seconde copie qui divergerait au premier renommage.
//
//  CE QUE LE PROPRIÉTAIRE ORDONNE (29.09.2026) : « tout doit etre programmer de
//  telle en sorte qu on est le gate sweep et le seitenabdeckung a 100% ».
//  Le registre (F7) ne prend un écran que s'il porte des ANCRES STABLES et
//  une RECETTE. Jusqu'ici, les sept écrans de la phase C n'en portaient
//  aucune : ni `data-anker`, ni `id` de zone. Une recette ne pouvait donc
//  viser que des classes de style — et une classe de style change dès qu'un
//  lot de rendu passe (P2 vient d'en réécrire quatre cents lignes). Une
//  recette assise sur une classe se casse en silence au premier raffinement.
//
//  D'OÙ CE FICHIER. Il est LA source du registre : chaque zone et chaque
//  geste y porte son nom, ce qu'il est, et s'il est unique à l'écran. Les
//  écrans écrivent ces mêmes noms en `data-anker="…"`, en toutes lettres,
//  pour qu'un `grep` les retrouve depuis le JSX comme depuis ici.
//
//  ET LE DÉCLENCHEUR EXISTE, lui aussi — c'est tout le sujet du « déclencheur
//  manquant » : une règle juste que rien n'appelle ne vaut rien.
//  `src/modules/phasec/__tests__/p2.phasec-anker.test.js` REND les sept
//  écrans et croise les deux sens :
//    · toute ancre déclarée ici est vraiment peinte — sinon c'est une entrée
//      morte, et le registre promettrait une prise qui n'existe pas ;
//    · toute ancre peinte est déclarée ici — sinon une ancre neuve
//      entrerait dans le code sans jamais entrer dans le registre, et la
//      couverture serait une flatterie.
//  Aucune des deux moitiés ne suffit seule.
//
//  CE QUE CE FICHIER N'EST PAS. Ce n'est pas un second modèle de l'écran :
//  il ne dit ni l'ordre, ni la place, ni le style. Il ne dit pas non plus
//  qu'un écran est beau ni qu'un geste marche — une ancre est une PRISE,
//  pas une preuve. La preuve d'écran reste due : c'est P4.
//
//  LA FORME D'UN NOM : `<ecran>.<zone ou geste>`, en minuscules, séparé par
//  un point. Le préfixe EST l'écran ; il ne change jamais, même si le
//  fichier déménage.
// ============================================================

/** Une zone : une région de l'écran qu'une recette doit pouvoir viser pour
 *  y LIRE quelque chose. `einmalig` vaut faux pour une zone qui se répète
 *  (une ligne de liste), vrai pour tout le reste. */
const zone = (anker, was, einmalig = true) => ({ anker, art: "zone", was, einmalig, durch: null });

/** Un geste : ce sur quoi une recette CLIQUE, tape ou choisit. */
const geste = (anker, was, einmalig = true) => ({ anker, art: "geste", was, einmalig, durch: null });

/**
 *  CE QUE `durch` DIT, ET POURQUOI IL EXISTE.
 *
 *  Certaines ancres ne se peignent qu'APRÈS un geste : un refus s'écrit
 *  quand une porte a refusé, la fiche d'un Kunde s'ouvre quand on a cliqué
 *  sa ligne. Un banc de rendu statique (`renderToStaticMarkup`) ne clique
 *  sur rien : il ne les atteindra jamais, quelle que soit la fixture.
 *
 *  Les taire aurait été le garde-fou qui cache le manque. Les déclarer sans
 *  rien dire aurait laissé le banc rouge pour toujours. Elles portent donc
 *  `durch` : LE NOM DU GESTE qui les dévoile. Le banc les prouve alors
 *  autrement — elles existent en clair dans le fichier de leur écran — ET
 *  il exige que le geste nommé, lui, soit vraiment peint. Sans cette
 *  seconde moitié, une ancre pourrait dépendre d'un geste qui n'existe plus,
 *  et personne ne le saurait.
 *
 *  Ce n'est pas une dispense : c'est une preuve de moindre force, nommée
 *  comme telle. Que le geste MÈNE vraiment là se joue à l'écran — P4.
 */
const nachGeste = (e, durch) => ({ ...e, durch });

/**
 *  LES SEPT ÉCRANS. `wurzel` est la classe de la racine — celle que le banc
 *  de rendu exige déjà ; `anker` est l'ancre de cette même racine.
 *
 *  `rezept` est la recette que l'intégrateur enregistre au registre des
 *  191 pages : les gestes dans l'ordre, et CE QUI DOIT SE LIRE après. Une
 *  recette ne dit jamais « ça marche » : elle dit ce qu'un œil doit voir.
 */
export const PHASEC_SCHIRME_ANKER = [
  {
    schirm: "Akte",
    datei: "src/modules/projekte/components/AkteAnsicht.jsx",
    wurzel: "akt",
    anker: "akte.schirm",
    eintraege: [
      zone("akte.schirm", "le dossier entier"),
      zone("akte.kopf", "le titre, le numéro d'AKTE et le sous-titre du chantier"),
      zone("akte.identitaet", "numéro, Auftraggeber, Zeitraum, Kalenderwochen, A-Nr., Projekt-Nr."),
      zone("akte.schichten", "le tableau des Schichten de la grappe"),
      zone("akte.dokumente", "la liste des documents et de leurs versions"),
      zone("akte.kontrollen", "les Baustellenkontrollen déjà préparées"),
      zone("akte.ln", "l'état des Leistungsnachweise de l'AKTE"),
      zone("akte.material", "le tableau des lignes de matériel"),
      zone("akte.entscheidungen", "ce que personne n'a encore tranché"),
      zone("akte.aktionen", "le pied de gestes de l'écran"),
      zone("akte.leer", "l'état vide : aucune Baustelle choisie"),
      nachGeste(zone("akte.fehler", "le refus d'une porte, dit en toutes lettres"), "akte.checkliste-oeffnen"),
      geste("akte.schliessen", "fermer le panneau"),
      geste("akte.dokument-oeffnen", "ouvrir un document de la liste", false), geste("akte.dokumente-ordnen", "ranger les documents : nach KW, nach Typ ou la liste d'avant (K1-AUSGABE-RUECKGABE, 31.10.2026)", false),
      geste("akte.checkliste-oeffnen", "ouvrir la Baustellen-Checkliste de cette AKTE"),
      geste("akte.kontrolle-vorbereiten", "préparer une Baustellenkontrolle"),
      // 01.10.2026 · S5 — L'AUDIT-PROBE ET LE NACHWEIS-PAKET (concept concret
      // FR §7 ; concept DB R13 et R16, déclaration due le 13.10). L'examen vit
      // dans l'AKTE parce qu'elle seule porte déjà la période du chantier, ses
      // Kästen et ses documents. Les six lignes du tableau ne portent PAS une
      // ancre chacune : une boucle qui engendre six ancres les ferait entrer
      // au registre sans que personne les ait nommées ; la clé du point se lit
      // en `data-punkt`. ET LE PRÉFIXE RESTE `akte.` : la règle de ce fichier
      // dit que le préfixe EST l'écran, et l'Audit-Probe n'est pas un écran,
      // c'est une section de l'AKTE. Un préfixe « audit. » aurait fait un
      // huitième écran qui n'existe pas (le banc l'a dit du premier coup).
      zone("akte.audit-schirm", "la section Audit-Probe de l'AKTE"),
      zone("akte.audit-aktionen", "les deux gestes de l'examen"),
      zone("akte.audit-noch-nicht", "l'état de départ : rien n'a encore été lu"),
      nachGeste(zone("akte.audit-zeilen", "les six points examinés, avec leur pastille et leur résultat"), "akte.audit-probe-starten"),
      nachGeste(zone("akte.audit-bilanz", "couverts, ouverts, non évalués"), "akte.audit-probe-starten"),
      nachGeste(zone("akte.audit-maengel", "le bordereau des manques, ouvert et non évalué distingués"), "akte.audit-probe-starten"),
      nachGeste(zone("akte.audit-paket-stand", "le paquet préparé : pièces, lacunes, et « nicht vollständig »"), "akte.audit-paket-vorbereiten"),
      nachGeste(zone("akte.audit-paket-aussage", "la phrase qui dit qu'un export réussi n'est pas un dossier complet"), "akte.audit-paket-vorbereiten"),
      geste("akte.audit-probe-starten", "lancer l'Audit-Probe sur la période de l'AKTE"),
      geste("akte.audit-paket-vorbereiten", "préparer le Nachweis-Paket et le télécharger"),
      // 02.10.2026 · Wortlaut 368 (SMART v1 §6) — LA FIN DE CHANTIER, une section
      // de l AKTE comme l Audit-Probe, donc sous le même préfixe. L écran de la
      // chaîne qu elle ouvre a ses propres ancres (`kette.*`, modules/ketten).
      zone("akte.abschluss-schirm", "la section « Abschluss der Baustelle » de l AKTE"),
      geste("akte.abschluss-oeffnen", "ouvrir la chaîne de fin de chantier, ses cinq tâches et leurs oui"),
      // ============================================================
      //  07.10.2026 · clause 385 et SMART v2 §2.4 — TROIS SECTIONS NEUVES DE
      //  L AKTE, et ce que ce registre déclare d elles.
      //
      //  Chacune MONTE un composant qui vit ailleurs : les deux chaînes
      //  (`AufgabenKetteBlock`, modules/ketten) et le volet « Verbunden »
      //  (`VerbundenPanel`, modules/smart). Ce registre déclare la SECTION de
      //  l AKTE, pas les ancres du composant monté.
      //
      //  POURQUOI PAS LES AUTRES, ET C EST LA RÈGLE DE CE FICHIER. Le préfixe
      //  EST l écran ; `verbunden-schirm` et `kette.audit_probe.block` n ont
      //  pas de préfixe d écran, et ils n en auront pas : leurs composants se
      //  montent dans PLUSIEURS écrans, et un préfixe d hôte ferait autant de
      //  noms que d hôtes pour une seule prise. Ils sont déclarés au registre
      //  de LEUR composant (`modules/smart/anker.js`,
      //  `modules/ketten/anker.js`), et le banc de ce fichier va les y
      //  chercher : une ancre peinte et déclarée dans AUCUN des trois reste
      //  rouge.
      // ============================================================
      zone("akte.audit-kette", "la chaîne de l Audit-Probe, montée dans l AKTE qui porte son objet"),
      zone("akte.verbunden-schirm", "la section « Verbunden » : tout ce qui est relié à ce chantier"),
      geste("akte.verbunden-mehr", "lit AU CLIC les Unterkünfte et les Lektionen du volet Verbunden (AUD-D18-003, 04.11.2026)"),
      zone("akte.neuer-auftrag-schirm", "la section « Neue Baustelle aus dem Auftrag » et sa chaîne"),
    ],
    rezept: [
      "Ouvrir un Kasten du Wochenplan, puis « Akte » : la zone akte.kopf porte « Akte » et un numéro, ou « zu ergänzen » — jamais un vide.",
      "Lire akte.identitaet : six paires ; une valeur absente s'écrit « zu ergänzen », jamais 0 ni un tiret.",
      "Lire akte.schichten : chaque ligne porte sa date, sa semaine, son horaire et son statut ; une colonne vide dit « zu ergänzen ».",
      "Cliquer le premier akte.dokument-oeffnen : la Dokument-Ansicht s'ouvre sur CE document (dokument.kopf porte le même gabarit).",
      "Revenir, cliquer akte.checkliste-oeffnen : checkliste.schirm apparaît ; puis akte.kontrolle-vorbereiten : kontrolle.schirm apparaît.",
      "Lire akte.entscheidungen : soit la phrase « Nichts offen », soit une liste — jamais une liste vide sans phrase.",
      "À 375 px : une seule colonne, akte.aktionen en bas, ses deux gestes pleine largeur, aucun défilement horizontal.",
      "Lire akte.audit-schirm sans rien cliquer : akte.audit-noch-nicht dit que rien n'a été lu — aucune ligne verte avant un geste.",
      "Cliquer akte.audit-probe-starten : akte.audit-zeilen porte SIX lignes, chacune avec sa pastille (gedeckt, offen, nicht bewertet) ; les points dont la source n'est pas lue par cet écran (Zeitbefund, Qualifikationen, Einweisung, Verlauf) disent « nicht bewertet » ET nomment la source manquante.",
      "Lire akte.audit-maengel : un point OUVERT et un point NON ÉVALUÉ ne portent pas le même mot.",
      "Cliquer akte.audit-paket-vorbereiten : akte.audit-paket-stand apparaît avec le nombre de pièces et de lacunes, la pastille « nicht vollständig », et akte.audit-paket-aussage dit qu'un export réussi n'est pas un dossier complet. Le fichier descend.",
    ],
  },
  {
    schirm: "Dokument-Ansicht",
    datei: "src/modules/dateien/components/DokumentAnsicht.jsx",
    wurzel: "dka",
    anker: "dokument.schirm",
    eintraege: [
      zone("dokument.schirm", "le document entier"),
      zone("dokument.kopf", "le gabarit, sa pastille d'état, sa version et sa date"),
      zone("dokument.aktionen", "la rangée des gestes du document"),
      nachGeste(zone("dokument.refus", "le refus d'une porte, dit en toutes lettres"), "dokument.versenden"),
      // Wortlaut 248 : à qui le document part — les personnes du plan.
      zone("dokument.empfaenger", "les personnes que le document concerne, lues au plan, et le motif quand il ne peut pas partir"),
      zone("dokument.offen", "ce qu'il manque, AVANT l'aperçu"),
      zone("dokument.vorschau", "l'aperçu, mot pour mot celui de la feuille"),
      zone("dokument.rueckgabe", "le retour signé et son rapprochement"),
      zone("dokument.versionen", "la chaîne des versions"),
      zone("dokument.verlauf", "la trace des états de ce document"),
      // Wortlaut 260 — on signe dans l'app, et toujours aussi sur le papier.
      zone("dokument.unterschriften", "les zones de signature : qui signe chacune, dans l'app ou sur le papier"),
      zone("dokument.unterschrift-zone", "une zone : son état, sa signature, ou le motif qui empêche de la signer ici", false),
      geste("dokument.schliessen", "fermer le panneau"),
      geste("dokument.pdf", "télécharger le PDF (ou le produire, chez un hôte qui ne sait que le ranger)"),
      geste("dokument.drucken", "imprimer"),
      geste("dokument.whatsapp", "partager par la fenêtre de partage, sinon par un lien wa.me"),
      geste("dokument.app-senden", "envoyer dans l'app, PDF joint, aux personnes cochées"),
      geste("dokument.empfaenger-waehlen", "cocher ou décocher une personne pour l'envoi dans l'app", false),
      geste("dokument.versenden", "marquer comme envoyé hors de l'app"),
      geste("dokument.unterschrieben", "reconnaître le retour comme signé"),
      geste("dokument.abgelehnt", "enregistrer un refus"),
      geste("dokument.neue-version", "ouvrir une version neuve d'un document figé"),
      geste("dokument.rueckgabe-waehlen", "déposer le fichier signé"),
      geste("dokument.version-oeffnen", "ouvrir une version de la chaîne", false),
      // ============================================================
      //  01.10.2026 · concept LN digital, palier 2 « Tenir le dossier de
      //  confiance » (§3.1, §3.2, §3.3, §3.4, §5).
      //
      //  Les deux GESTES sont des gestes : libérer la version, et signaler que
      //  les indications ne collent pas. Les cinq autres sont des ZONES — elles
      //  se LISENT, et c'est tout le point du palier : « le Cockpit indique ce
      //  qui est établi, ce qui manque et la prochaine action utile ».
      //
      //  Aucune n'est `nachGeste` : elles paraissent à l'ouverture du document,
      //  sans qu'on ait rien à cliquer. Leur inventer un `durch` serait un
      //  mensonge (la règle de ce registre), et les déclarer dévoilées par un
      //  geste rendrait la recette fausse.
      // ============================================================
      geste("dokument.freigeben", "libérer la version pour signature — quatre vérifications, et le motif de celle qui refuse"),
      geste("dokument.korrektur-anfordern", "signaler que les indications ne collent pas, sans toucher une cellule"),
      zone("dokument.dimensionen", "les cinq dimensions du dossier, leur situation, et la phrase qui l'explique"),
      zone("dokument.synthese", "la synthèse à l'ouverture : manques, fonctions, écarts du terrain, signatures exigées"),
      zone("dokument.umlauf", "les quatre faits de circulation, séparés ; celui qui n'a pas été observé le dit"),
      zone("dokument.korrekturanfragen", "les demandes de correction reçues, avec leur auteur, leur heure et leur motif"),
      zone("dokument.sammelverantwortlicher", "le choix de la personne qui répond de la collecte des signatures, séparé des lecteurs"),
      geste("dokument.sammelverantwortlicher-waehlen", "choisir la personne qui répond de la collecte des signatures", false),
    ],
    rezept: [
      "Depuis akte.dokument-oeffnen : dokument.kopf porte le titre du gabarit et une pastille d'état — l'état se lit dans la pastille, jamais dans la couleur d'un bouton.",
      "Lire dokument.offen : chaque manque porte son libellé ; un manque obligatoire porte la pastille « Pflicht » et son motif.",
      "Lire dokument.vorschau : une valeur absente s'écrit « zu ergänzen » ; les cases à cocher sont VIDES et aucune signature n'est dessinée.",
      "Cliquer dokument.pdf : le PDF descend ; aucune signature ni numéro de bureau n'y est rempli.",
      "Lire dokument.empfaenger : les personnes des Schichten du document, sous leur nom « abgerechnet als » ; une personne sans fiche porte « ohne Zugang zur App » et n'a pas de case.",
      "Lire dokument.synthese : quatre lignes AVANT l'aperçu — Pflichtangaben manquantes, lignes sans fonction du vordruck, écarts signalés par le terrain, signatures exigées par la vorlage ; une ligne non mesurée porte « nicht gemessen », jamais zéro.",
      "Lire dokument.dimensionen : les cinq dimensions avec leur situation et leur phrase, la synthèse en une ligne (« Kunde unterschrieben — interne Kontrolle fehlt »), et la prochaine action utile ; une situation non mesurée porte la pastille neutre, jamais la verte.",
      // Wortlaut 473, lot H2 : premisse corrigee. Decision de le propriétaire du 02.10.2026 (« des que le LN-Manager freigeben, ca doit etre considere comme complet », vertrauen.js freigabePflichtPruefen) : une Pflichtangabe ouverte ne refuse plus la liberation.
      "Avec une Pflichtangabe ouverte : dokument.freigeben reste actif (décision de le propriétaire du 02.10 : la libération du LN-Manager vaut complétude) ; le cliquer pose « Bereit zur Unterschrift » dans la pastille de dokument.kopf, avec le nom de qui a libéré et l'heure, et la Pflichtangabe reste nommée « Noch zu ergänzen ».",
      // 01.10.2026 — CETTE RECETTE NE VISAIT AUCUNE ANCRE D'ÉCRAN. Elle ne
      // nommait que `dokument.bearbeiten`, qui est une ancre de PORTE et non
      // de cet écran : le registre la déclarait sans cible, et la déclarer
      // comme ancre d'écran aurait fait rougir « une ancre d'écran ne sert
      // jamais aussi d'ancre de porte ». Elle nomme donc ce qu'on OBSERVE,
      // `dokument.kopf`, où la pastille vit, et le bouton reste cité en prose.
      "Changer ensuite une cellule par le bouton de correction : dans dokument.kopf la pastille « Bereit zur Unterschrift » disparaît, et le Verlauf porte « Freigabe zur Unterschrift zurückgenommen ».",
      "Lire dokument.umlauf : les quatre faits sont séparés ; celui qui n'a pas été observé porte « nicht beobachtet », et le partage dit « angefragt », jamais « zugestellt ».",
      "Dans dokument.sammelverantwortlicher : la Sakra de chaque Schicht et les profils habilités sont proposés, sans présélection ; sans candidat admissible, la phrase « Zuständige Person fehlt » renvoie au papier.",
      "Cliquer dokument.korrektur-anfordern : le motif est obligatoire, la demande paraît dans dokument.korrekturanfragen avec son auteur et son heure, et AUCUNE cellule de dokument.vorschau n'a changé.",
      "Avec une case obligatoire ouverte : dokument.whatsapp et dokument.app-senden sont refusés ET leur title dit pourquoi ; dokument.pdf reste offert.",
      "Décocher un dokument.empfaenger-waehlen : le compte de dokument.app-senden baisse d'une personne ; cliquer dokument.app-senden : la cloche de chaque personne cochée porte le PDF, et l'état passe à « gesendet ».",
      "Sur un document figé : dokument.versenden n'existe pas et dokument.neue-version existe — un geste impossible n'est pas grisé, il n'est pas là.",
      "Cliquer le dernier dokument.version-oeffnen : le panneau bascule sur cette version ; dokument.versionen marque la courante.",
      "À 375 px : dokument.aktionen passe en colonne, chaque geste fait au moins 44 px, aucun défilement horizontal.",
    ],
  },
  {
    schirm: "Baustellen-Checkliste",
    datei: "src/modules/projekte/components/Checkliste.jsx",
    wurzel: "ckl",
    anker: "checkliste.schirm",
    eintraege: [
      zone("checkliste.schirm", "la Checkliste entière"),
      zone("checkliste.kopf", "le titre, le chantier et la version du gabarit suivi"),
      nachGeste(zone("checkliste.fehler", "le refus d'un geste, dit en toutes lettres"), "checkliste.entwurf-speichern"),
      zone("checkliste.abgleich", "le rapprochement AKTE / Baustelle et son état"),
      // R35 · 27.10.2026 (Inhaber) : la Projekt-Nr de la Baustelle (Akte, puis plan), un projet en plus.
      zone("checkliste.projekt", "la Projekt-Nr de la Baustelle — un projet, s'il existe, passe devant"),
      // R35 : une Checkliste par Baustelle ET par Zeitraum, réglable par qui écrit.
      zone("checkliste.zeitraum", "le Zeitraum de cette Checkliste et les autres Checklisten de la Baustelle"),
      geste("checkliste.zeitraum-kette", "rouvrir la Checkliste d'un autre Zeitraum", false),
      zone("checkliste.zeitraum-setzen", "les champs von / bis du Zeitraum"),
      geste("checkliste.zeitraum-von", "le premier jour du Zeitraum"),
      geste("checkliste.zeitraum-bis", "le dernier jour du Zeitraum"),
      geste("checkliste.zeitraum-uebernehmen", "prendre ce Zeitraum pour la Checkliste"),
      geste("checkliste.zeitraum-standard", "revenir aux jours travaillés"),
      zone("checkliste.zeitraum-ueberlappung", "l'avertissement : ce Zeitraum recouvre une autre Checkliste"),
      zone("checkliste.ok-ohne-akte", "R35 C2 : sans Akte, les cases OK sont désactivées et cette phrase dit pourquoi"),
      // Wortlaut 246 : la section qui s'applique, et pourquoi — l'Auftrag de
      // JOSAN (A), d'une Fremdfirma (B), ou l'endroit où trancher.
      zone("checkliste.auftrag", "la section qui s'applique : A pour JOSAN, B pour une Fremdfirma, ou à trancher au Schicht-Detail"),
      zone("checkliste.listenkopf", "l'en-tête de la fiche"),
      zone("checkliste.teil-a", "partie A, ce que Josan GmbH doit faire"),
      zone("checkliste.teil-b", "partie B, ce qui revient aux entreprises tierces"),
      zone("checkliste.personal", "la Personal-Anlage et ses fonctions"),
      zone("checkliste.offen", "ce qu'il reste à compléter"),
      zone("checkliste.versionen", "les versions de cette AKTE"),
      zone("checkliste.aktionen", "le pied de gestes de l'écran"),
      zone("checkliste.leer", "l'état vide : aucune Baustelle choisie"),
      geste("checkliste.schliessen", "fermer le panneau"),
      geste("checkliste.akte-anlegen", "créer l'AKTE et son brouillon"),
      geste("checkliste.alle-anzeigen", "dérouler tous les manques"),
      geste("checkliste.version-oeffnen", "ouvrir une version de la chaîne", false),
      geste("checkliste.entwurf-speichern", "poser le brouillon au Baustellen-Postfach"),
    ],
    rezept: [
      "Depuis akte.checkliste-oeffnen : checkliste.abgleich porte une pastille d'état et, s'il existe, le numéro d'AKTE.",
      "Sans AKTE : checkliste.akte-anlegen existe ; le cliquer fait apparaître un numéro dans checkliste.abgleich.",
      "Lire checkliste.auftrag : Auftrag de JOSAN, la partie checkliste.teil-a se remplit et checkliste.teil-b dit « entfällt » ; Fremdfirma, l'inverse ; inconnu, les deux restent ouvertes et la pastille est ambre.",
      "Rapprochement ambigu : checkliste.aktionen n'existe PAS — on ne pose pas un brouillon dans un dossier qu'on n'a pas su choisir.",
      "Lire checkliste.personal : une fonction dont le sigle n'a pas été reconnu porte la pastille « Kürzel roh » — jamais fondue en silence.",
      "Lire checkliste.offen : les manques obligatoires d'abord ; cliquer checkliste.alle-anzeigen déroule le reste et le bouton disparaît.",
      "Cliquer checkliste.entwurf-speichern : une version paraît dans checkliste.versionen ; une version signée n'est jamais réécrite.",
      "R35 : poser checkliste.zeitraum-von et checkliste.zeitraum-bis, cliquer checkliste.zeitraum-uebernehmen : la fiche ne montre que ce Zeitraum ; checkliste.entwurf-speichern ouvre SA chaîne, et une chaîne dont le Zeitraum recouvre lui allume checkliste.zeitraum-ueberlappung.",
      "À 375 px : une colonne ; checkliste.aktionen colle au bas de l'écran, au-dessus de la zone sûre.",
    ],
  },
  {
    schirm: "Kontrolle vorbereiten",
    datei: "src/modules/projekte/components/KontrolleVorbereiten.jsx",
    wurzel: "kvb",
    anker: "kontrolle.schirm",
    eintraege: [
      zone("kontrolle.schirm", "l'écran de préparation entier"),
      zone("kontrolle.kopf", "le titre, l'état de la version et ses méta"),
      nachGeste(zone("kontrolle.refus", "le refus d'une porte, dit en toutes lettres"), "kontrolle.vorbereiten"),
      zone("kontrolle.konflikt", "les quatre versions du gabarit et leur désaccord"),
      zone("kontrolle.umfang", "l'étendue : un jour, la semaine, toute l'AKTE"),
      zone("kontrolle.tage", "les jours proposés au choix"),
      zone("kontrolle.manko", "ce qui manque avant de préparer"),
      zone("kontrolle.schon-da", "les contrôles déjà préparés"),
      zone("kontrolle.aktionen", "le pied de gestes de l'écran"),
      zone("kontrolle.dokument", "le document préparé, monté dans cet écran"),
      // R34 · 27.10.2026 (Inhaber : « on doit pouvoir choisir ») — la saisie
      // « In der App ausfüllen » (KontrolleErfassung.jsx, montée ici).
      zone("kontrolle.erfassung", "papier ou app : Bewertungen, Sicherungskräfte, Bemerkungen, Mängel"),
      geste("kontrolle.erfassung-modus", "choisir « Auf Papier » ou « In der App ausfüllen »", false),
      geste("kontrolle.schliessen", "fermer le panneau"),
      geste("kontrolle.umfang-waehlen", "choisir l'étendue", false),
      geste("kontrolle.tag-waehlen", "choisir ou retirer un jour", false),
      geste("kontrolle.vorbereiten", "préparer le document"),
      geste("kontrolle.herunterladen", "descendre le document préparé"),
      // 30.09.2026 · Wortlaut 270 ④ — la QM-Freigabe, pour les profils du
      // domaine « qm_freigabe » (Teamleiter, Geschäftsführung, Administrator).
      zone("kontrolle.freigabe", "les gestes de la QM-Freigabe, pour les profils qui la donnent"),
      geste("kontrolle.freigeben", "libérer la version du modèle"),
      geste("kontrolle.freigabe-zurueckziehen", "retirer la libération, avec son motif"),
    ],
    rezept: [
      "Depuis akte.kontrolle-vorbereiten : kontrolle.konflikt nomme les quatre versions du gabarit et dit laquelle fait foi.",
      "Cliquer chaque kontrolle.umfang-waehlen : la liste de kontrolle.tage change ; aucune étendue ne sélectionne de jour toute seule.",
      "Sans jour choisi : kontrolle.vorbereiten est refusé ET son title dit POURQUOI — un refus muet est un défaut.",
      "Choisir un jour par kontrolle.tag-waehlen, puis kontrolle.vorbereiten : un document paraît dans kontrolle.schon-da et dans kontrolle.dokument.",
      "Lire kontrolle.manko : un manque obligatoire porte la pastille « Pflicht » ; tant qu'il reste, le document ne sort pas.",
      "Sans droit d'écriture : kontrolle.aktionen n'a aucun geste et la phrase qui le remplace dit le droit manquant.",
      "À 375 px : une colonne, chaque jour de kontrolle.tage fait au moins 44 px, aucun défilement horizontal.",
      "Profil Teamleiter, Geschäftsführung ou Administrator, modèle non libéré : kontrolle.freigabe porte kontrolle.freigeben ; après confirmation, kontrolle.konflikt dit le jour et la main, et kontrolle.manko n'a plus « QM-Freigabe der Vorlage ».",
      "Modèle libéré : kontrolle.freigabe-zurueckziehen demande un motif ; sans lui, rien n'est retiré. Tout autre profil lit qui peut libérer, et aucun geste.",
    ],
  },
  {
    schirm: "LNW-Vorbereitung (onglet)",
    datei: "src/modules/ln/components/LnwTab.jsx",
    wurzel: "lnw-tab",
    anker: "lnw.schirm",
    eintraege: [
      zone("lnw.schirm", "l'onglet entier"),
      zone("lnw.wahl", "le choix de la Baustelle"),
      zone("lnw.leer", "l'état vide, avec le motif du manque"),
      // 07.10.2026 · Wortlaut 408 : le guide en quatre pas qui mène à l'Akte.
      zone("lnw.leitfaden", "le guide en quatre pas vers l'Akte et le Nachweis"),
      geste("lnw.baustelle-waehlen", "choisir la Baustelle"),
    ],
    rezept: [
      "Ouvrir le module LN, onglet LNW-Vorbereitung : lnw.leer dit ce qui manque ET pourquoi — deux phrases, jamais une.",
      "Ouvrir lnw.baustelle-waehlen : la liste ne porte que les chantiers de la semaine affichée.",
      "Choisir un chantier sans AKTE : lnw.leer dit que la préparation passe par la Checkliste — jamais un vide muet.",
      "Choisir un chantier avec AKTE : la préparation paraît sous lnw.wahl et couvre TOUTE l'AKTE, pas la seule semaine.",
      "À 375 px : lnw.baustelle-waehlen prend toute la colonne et fait au moins 44 px de haut.",
    ],
  },
  {
    schirm: "Kunden (onglet des Stammdaten)",
    datei: "src/modules/verwaltung/components/KundenStammdaten.jsx",
    wurzel: "kst",
    anker: "kunden.schirm",
    eintraege: [
      zone("kunden.schirm", "l'onglet entier"),
      zone("kunden.kopf", "le titre et ce que l'onglet règle"),
      nachGeste(zone("kunden.refus", "le refus d'une porte, dit en toutes lettres"), "kunden.neu-anlegen"),
      zone("kunden.ungeregelt", "la bannière des clients sans gabarit de LNW"),
      zone("kunden.liste", "la liste des clients"),
      zone("kunden.neu", "la ligne qui crée un client"),
      nachGeste(zone("kunden.fiche", "la fiche du client choisi"), "kunden.waehlen"),
      nachGeste(zone("kunden.codes", "la table des codes de fonction du client"), "kunden.waehlen"),
      geste("kunden.ungeregelt-oeffnen", "ouvrir un client sans gabarit depuis la bannière", false),
      geste("kunden.waehlen", "choisir un client dans la liste", false),
      geste("kunden.neu-name", "taper le nom du client neuf"),
      geste("kunden.neu-anlegen", "créer le client"),
      nachGeste(geste("kunden.typ", "choisir le gabarit de LNW"), "kunden.waehlen"),
      nachGeste(geste("kunden.version", "saisir la version du gabarit"), "kunden.waehlen"),
      nachGeste(geste("kunden.gueltig-ab", "saisir la date de validité"), "kunden.waehlen"),
      nachGeste(geste("kunden.periode", "choisir la périodicité"), "kunden.waehlen"),
      nachGeste(geste("kunden.ausfall", "choisir la règle d'annulation"), "kunden.waehlen"),
      nachGeste(geste("kunden.bemerkung", "saisir la remarque"), "kunden.waehlen"),
      nachGeste(geste("kunden.code-feld", "saisir un code de fonction", false), "kunden.waehlen"),
    ],
    rezept: [
      "Ouvrir les Stammdaten, onglet Kunden : kunden.ungeregelt nomme chaque client sans gabarit ; cliquer kunden.ungeregelt-oeffnen ouvre CE client.",
      "Cliquer un kunden.waehlen : kunden.fiche montre ce client ; la ligne choisie porte son accent sur son liseré et son fond, pas sur la couleur du texte.",
      "Sans droit d'écriture : chaque champ de kunden.fiche est refusé ET porte le motif en title — le lecteur sait pourquoi il n'écrit pas.",
      "Un champ vide affiche « zu ergänzen », jamais un tiret muet.",
      "Lire kunden.codes : un code que le gabarit interdit dit « verboten » ; un code absent dit d'où il devrait venir.",
      "Taper dans kunden.neu-name puis kunden.neu-anlegen : le client paraît dans kunden.liste et la bannière kunden.ungeregelt le compte.",
      "À 375 px : kunden.fiche passe en une colonne, kunden.neu en colonne pleine largeur, aucun défilement horizontal.",
    ],
  },
  {
    schirm: "L'hôte des panneaux de la phase C",
    datei: "src/modules/phasec/PhaseCSchirme.jsx",
    wurzel: "phc-voile",
    anker: "phasec.voile",
    eintraege: [
      zone("phasec.voile", "le voile qui porte le panneau"),
      zone("phasec.panel", "le panneau lui-même"),
      zone("phasec.leer", "l'état vide de l'hôte : ce qui manque, pourquoi, et le geste"),
      // Wortlaut 246 : une Checkliste par A-Nummer — quand la grappe en porte
      // plusieurs, l'hôte fait choisir, et ne choisit pas à la place.
      zone("phasec.anr-wahl", "le choix de l'A-Nummer quand la grappe du chantier en porte plusieurs"),
      geste("phasec.anr-waehlen", "choisir l'A-Nummer de la Checkliste", false),
      geste("phasec.leer-schliessen", "sortir de l'état vide"),
      geste("phasec.schliessen", "fermer depuis l'état vide, ou depuis le choix de l'A-Nummer"),
    ],
    rezept: [
      "Ouvrir un panneau de la phase C : phasec.voile porte role=dialog et aria-modal ; cliquer à côté du panneau le ferme.",
      "Ouvrir un document qui n'existe plus : phasec.leer dit ce qui manque ET pourquoi, et porte un geste de sortie.",
      "Cliquer phasec.leer-schliessen : le voile se ferme ; l'écran de dessous n'a pas bougé.",
      "Ouvrir la Checkliste d'un chantier à plusieurs A-Nummern depuis le Postfach : phasec.anr-wahl paraît sans Checkliste ; cliquer un phasec.anr-waehlen fait paraître checkliste.schirm pour CETTE A-Nummer seule.",
      "Ouvrir la Checkliste depuis une Schicht : l'A-Nummer du jour est choisie d'office, et phasec.anr-wahl la montre en surbrillance.",
      "À 375 px : phasec.voile respecte les zones sûres et ne fait défiler que lui-même.",
    ],
  },
];

/** Toutes les ancres déclarées, à plat — ce que le banc croise dans les
 *  deux sens. Un `Map` plutôt qu'un `Set` : le banc doit savoir, pour une
 *  ancre peinte deux fois, si elle avait le droit de l'être. */
export const PHASEC_ANKER = new Map(
  PHASEC_SCHIRME_ANKER.flatMap((s) => s.eintraege.map((e) => [e.anker, { ...e, schirm: s.schirm }])),
);

/** Le nom d'écran d'une ancre, par son préfixe. Rend `null` pour une ancre
 *  inconnue — jamais un écran deviné. */
export function schirmVonAnker(anker) {
  const e = PHASEC_ANKER.get(String(anker));
  return e ? e.schirm : null;
}
