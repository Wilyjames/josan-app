# Relevé AVANT — domaine COQUE (révision 40211a70b)

Référence avant la refonte de l'interface (canvas v32). Sert à vérifier qu'aucune ancre `data-anker` de la coque n'est retirée ni renommée, et que les recettes d'écran rejouent ensuite. Relevé fait uniquement par `git show 40211a70b:…` ; le JSON compagnon `COQUE-AVANT.json` porte le détail (ligne, élément, garde, attributs, instances).

## Comptes

- Sites d'ancre relevés (montés) : **103** (80 statiques, 23 dynamiques à gabarit) — dont 32 ajoutés après critique (bouton Josan, 2e site josan-band-ende, contenu de la bande Josan, SitzungsWache)
- Sites d'ancre DORMANTS (composants non montés de src/modules/schale/components) : **14** (2 statiques, 12 dynamiques) — total avec dormants : 117
- Instances concrètes connues (gabarits développés sur NAVG, ZENTRALEN, *_BEREICHE, onglets MA…) : **425** (dormants exclus)
- Recettes d'écran (`scripts/v10/lauf4/ecran/rezepte/*.json`) qui visent une ancre de la coque : **4**, toutes `alleVorhanden: True`
- Pas `geh` (arrivée par adresse, contrôlée contre le menu à blanc) : 10 pas dans les recettes — dépendance implicite à `menue-eintrag-<vue>`/`data-view`
- Lectures du Drehbuch visant la coque : **1240** sur 13622 lectures au total, 30 ancres distinctes
- Ancres citées mais absentes à 40211a70b : **10**

Périmètre : src/legacy/App.jsx (Dispo : tiroir .side, header.mainbar, NavFaden, GlobalSearch, Tastenblatt, ZentraleBand, tiroirs Dossier/Josan, mobbar ; MA : header.mahead, nav.tabbar) ; src/modules/gemeinsam/{ModulKopf,ZentraleBand,ModulBereiche,ModulNavigation,JosanWahl}.jsx (ModulNavigation : 0 data-anker) ; src/modules/navigation/{NavFaden,Tastenblatt}.jsx ; src/components/GlobalSearch.jsx ; src/modules/notifications/components/{NotificationBell,NotificationCenter}.jsx ; src/modules/dispoteam/components/{DispoTeamKopf,DispoTeamPanel}.jsx ; src/modules/tutorial-integriert/TutorialAnstoss.jsx ; src/modules/smart/components/{JosanKnopf,JosanBand}.jsx (bouton J et bande josan-band-ende, Dispo et MA) ; src/modules/einsatzsteuerung/components/DispoFalten.jsx (instance DispoFalte k="josan-kopf" seulement) ; src/components/SitzungsWache.jsx (pied de la barre latérale via WarteschlangeFuss, en-tête MA) ; src/modules/schale/components/{Mobbar,SeitenGruppe,SchirmKopf}.jsx (DORMANTS : non montés à 40211a70b).

Hors périmètre (laissé aux domaines voisins) : ProfilWahl (pw-eigene-akte*, écran de départ), DispoTeamLeiste (Kommunikation), SeitenFuehrung (tutorial.seite-*), PushEinladung/PushOptIn, contenu du tiroir Josan (JosanTiroir/AssistentFrage) et du Dossier (DossierListe…), DateiVorschau, lage.tor & co. (écrans).

Ajouts hors périmètre (décision, après critique) :

- `plan.zeitumstellung` (modules/schale/components/ZeitumstellungHinweis.jsx:41) — indication d'écran (Wochenplan), pas de la coque, même si le fichier vit dans modules/schale
- `dispo.falten` (modules/einsatzsteuerung/components/DispoFalten.jsx:58) — rangée de dépliants de l'écran Dispo/plan ; josan-band-ende n'utilise que DispoFalte, pas DispoFalten
- `autres instances de dispo.falte* (data-falte ≠ josan-kopf)` — panneaux de l'écran plan (domaine DISPO)
- `bouton « Lage öffnen » de josan-anderswo (JosanBand.jsx:177)` — aucun data-anker : visé par texte seulement

## Ancres par écran

### barre latérale (menu ☰, Dispo)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `menue-tutorial` | legacy/App.jsx:5267 | button.tut-tor « Tutorial » | toujours (tiroir .side ; ouvert par menuOpen sur téléphone) |  |
| `menue-favoriten` | legacy/App.jsx:5282 | div.side-grp.nav-fav « FAVORITEN » | merk.favoriten.length>0 | data-gruppe=FAVORITEN |
| `menue-favorit-{i}` | legacy/App.jsx:5286 | button « ★ <titre du favori> » | merk.favoriten.length>0 (une par favori) | `{"menue-favorit-"+i}` |
| `menue-favorit-hoch-{i}` | legacy/App.jsx:5289 | button.nav-fav-hoch « ▲ » aria « Nach oben » | i>0 | `{"menue-favorit-hoch-"+i}` |
| `menue-gruppe-{grp}` | legacy/App.jsx:5298 | div.side-grp (groupe du menu) | groupe présent dans NAVS du profil (filtré par droits) | `{"menue-gruppe-"+grp}` ; data-gruppe={grp}, data-einzeln=ja\|undefined — 20 instances (ex. menue-gruppe-SMART, menue-gruppe-GESCHÄFTSFÜHRUNG, menue-gruppe-KOORDINATION, menue-gruppe-STEUERUNG…) |
| `menue-gruppe-kopf-{grp}` | legacy/App.jsx:5310 | button.side-grp-h (en-tête du groupe, aria-expanded) | groupe présent dans NAVS | `{"menue-gruppe-kopf-"+grp}` — 20 instances (ex. menue-gruppe-kopf-SMART, menue-gruppe-kopf-GESCHÄFTSFÜHRUNG, menue-gruppe-kopf-KOORDINATION, menue-gruppe-kopf-STEUERUNG…) |
| `menue-gruppe-pin-{grp}` | legacy/App.jsx:5317 | button.side-grp-pin « ▸/▾ » (replier sur cet appareil) | groupe présent dans NAVS | `{"menue-gruppe-pin-"+grp}` — 20 instances (ex. menue-gruppe-pin-SMART, menue-gruppe-pin-GESCHÄFTSFÜHRUNG, menue-gruppe-pin-KOORDINATION, menue-gruppe-pin-STEUERUNG…) |
| `menue-eintrag-{id}` | legacy/App.jsx:5358 | button (entrée de menu : icône + libellé tt(name)) | vue présente dans NAVS du profil ; une entrée non-kopf d'un Ressort reste au DOM, repliée | `{"menue-eintrag-"+id}` ; data-view={id}, data-zentrale={zentrale.id}\|undefined, data-zentrale-kopf=ja\|undefined — 68 instances (ex. menue-eintrag-lage, menue-eintrag-assistent, menue-eintrag-entscheidungen, menue-eintrag-gfcockpit…) |
| `menue-ordnung` | legacy/App.jsx:5369 | div.side-ordnung | toujours |  |
| `menue-ordnung-schalter` | legacy/App.jsx:5370 | button « ☐/☑ Nach Nutzung ordnen » (aria-pressed) | toujours |  |

### en-tête (mainbar, Dispo)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `menue-oeffnen` | legacy/App.jsx:5510 | button.burger « ☰ » aria « Menü » | toujours (rendu ; sa visibilité selon la largeur dépend de la feuille de style) |  |
| `schale-schirm-titel` | legacy/App.jsx:5524 | div.mainbar-t (titre de l'écran tt(label)) | toujours |  |
| `schale-suche-oeffnen` | legacy/App.jsx:5582 | button.mbt (icône loupe) title « Suche in der ganzen App » | toujours |  |
| `schale-glocke` | modules/notifications/components/NotificationBell.jsx:235 | div.nbell-wrap (cloche) | Dispo : toujours ; MA : me (fiche trouvée) |  |
| `schale-glocke-knopf` | modules/notifications/components/NotificationBell.jsx:246 | button.nbell aria « Benachrichtigungen (n) » | idem schale-glocke |  |
| `schale-glocke-ruf` | modules/notifications/components/NotificationBell.jsx:257 | div.nbell-ruf role=status « Neue Benachrichtigung » | ruf && !open (arrivée d'un avis) |  |
| `schale-glocke-panel` | modules/notifications/components/NotificationBell.jsx:287 | div.nbell-panel (NotificationCenter) | open |  |
| `dispoteam.kopf` | modules/dispoteam/components/DispoTeamKopf.jsx:43 | button.mbt.dt-kopf (icône équipe) aria « Dispo-Team · n online » | email du compte Dispo connu (sinon null) |  |
| `tutorial.anstoss` | modules/tutorial-integriert/TutorialAnstoss.jsx:96 | button.tut-anstoss aria « Diese Seite erklären »/« Erklärung fortsetzen » | drapeau tutoriel actif && kapitel de la vue (sinon null) ; Dispo et MA | data-sicht={sicht} |
| `tutorial.anstoss-fortsetzen` | modules/tutorial-integriert/TutorialAnstoss.jsx:104 | span « Weiter » | reprise en attente pour ce profil et cette vue |  |

### en-tête (mainbar, Dispo) › panneau cloche

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `glocke.entscheidung-aendern` | modules/notifications/components/NotificationCenter.jsx:80 | button « ↩ Entscheidung ändern » | avis lu ou confirmé (gelesen_am/bestaetigt_am), correction fermée | data-id={n.id} |
| `glocke.korrektur-grund` | modules/notifications/components/NotificationCenter.jsx:88 | input placeholder « Grund (Pflicht) » | correction ouverte | data-id={n.id} |
| `glocke.ablehnung-grund-korrigieren` | modules/notifications/components/NotificationCenter.jsx:123 | button « ✎ Grund der Ablehnung korrigieren » | correction ouverte && n.ablehnung_grund ; disabled si motif vide | data-id={n.id} |
| `glocke.aktion-{kind}` | modules/notifications/components/NotificationCenter.jsx:256 | button.nc-akt (action de l'avis : tt(a.label)) | aktionenFuer(n) non vide | `{"glocke.aktion-" + a.kind}` ; data-id={n.id}, data-wert={a.stunden} — 5 instances (ex. glocke.aktion-ablehnen, glocke.aktion-antworten, glocke.aktion-bestaetigen, glocke.aktion-nav…) |
| `glocke.aktion-snooze-24` | modules/notifications/components/NotificationCenter.jsx:268 | button « ⏰ 24 h » title « Auf morgen verschieben » | l'avis porte une action snooze | data-id={n.id}, data-wert=24 |
| `glocke.infos-mehr` | modules/notifications/components/NotificationCenter.jsx:496 | button « Weitere Infos zeigen (n) » | infos.length > infosZahl |  |

### en-tête (mainbar, Dispo) › fenêtre Dispo-Team

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `dispoteam.fenster` | modules/dispoteam/components/DispoTeamPanel.jsx:219 | div.modal.dt-panel role=dialog « Dispo-Team » | offen !== null (ouvert par dispoteam.kopf ou l'événement dispoteam:oeffnen) |  |
| `dispoteam.kollege.{email}` | modules/dispoteam/components/DispoTeamPanel.jsx:29 | button.dt-zeile (collègue) | fenêtre ouverte | `{"dispoteam.kollege." + (k.email \|\| k.kennung)}` |
| `dispoteam.nachricht.{id}` | modules/dispoteam/components/DispoTeamPanel.jsx:69 | div.dt-msg (message) | fil d'un collègue ouvert | `{"dispoteam.nachricht." + m.id}` |
| `dispoteam.senden` | modules/dispoteam/components/DispoTeamPanel.jsx:194 | button.dt-senden aria « Senden » | fil d'un collègue ouvert ; disabled pendant l'envoi |  |

### fil d'Ariane (NavFaden, sous l'en-tête)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `nav.faden` | modules/navigation/NavFaden.jsx:22 | nav.nav-faden aria « Brotkrumen » | teile.length >= 2 |  |
| `nav.faden-{art}` | modules/navigation/NavFaden.jsx:23 | button.nav-faden-ahn (ancêtre) / button.nav-faden-teil (ligne 35) | ancêtres : teile.slice(0,-2) ; parties non courantes (!t.hier) | `{"nav.faden-" + t.art}` — 4 instances (ex. nav.faden-gruppe, nav.faden-schirm, nav.faden-woche, nav.faden-sache) |
| `nav.faden-{art} (2e site)` | modules/navigation/NavFaden.jsx:35 | button.nav-faden-teil | !t.hier | `{"nav.faden-" + t.art}` — 4 instances (ex. nav.faden-gruppe, nav.faden-schirm, nav.faden-woche, nav.faden-sache) |
| `nav.faden-zurueck` | modules/navigation/NavFaden.jsx:24 | button.nav-faden-zurueck « ‹ <parent> » | fadenEltern(teile) existe |  |
| `nav.favorit` | modules/navigation/NavFaden.jsx:41 | button.nav-faden-stern « ☆/★ » aria « Zu den Favoriten » | onFavorit fourni (Dispo : toujours) |  |
| `nav.link-kopieren` | modules/navigation/NavFaden.jsx:48 | button.nav-faden-link « 🔗 Link kopieren » | onLink fourni (Dispo : toujours) |  |

### recherche globale (GlobalSearch, modale)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `schale-suche` | components/GlobalSearch.jsx:95 | div.modal.suche-modal « Suche in der ganzen App » | sucheOpen (ouverte par schale-suche-oeffnen) |  |
| `schale-suche-schliessen` | components/GlobalSearch.jsx:99 | button.m-x « × » | sucheOpen |  |
| `schale-suche-feld` | components/GlobalSearch.jsx:101 | input.suche-feld role=combobox aria « Suche in der ganzen App » | sucheOpen |  |
| `schale-suche-leer` | components/GlobalSearch.jsx:106 | div.hint « Nichts gefunden. » | query ≥ 2 car. && aucun résultat |  |
| `schale-suche-josan` | components/GlobalSearch.jsx:110 | button « Josan fragen : <q> » | query ≥ 2 && aucun résultat && onFragen |  |
| `schale-suche-hinweis` | components/GlobalSearch.jsx:115 | div.hint « Mindestens 2 Zeichen eingeben … » | query < 2 |  |
| `schale-suche-{art}` | components/GlobalSearch.jsx:121 | div.suche-merk (Favoriten / Zuletzt geöffnet) | query < 2 && onOrt && liste non vide | `{"schale-suche-" + art}` — 2 instances (ex. schale-suche-favoriten, schale-suche-zuletzt) |
| `schale-suche-{art}-{i}` | components/GlobalSearch.jsx:124 | button.suche-zeile (lieu mémorisé) | idem | `{"schale-suche-" + art + "-" + i}` |
| `schale-suche-treffer` | components/GlobalSearch.jsx:136 | div role=listbox.suche-treffer | sucheOpen |  |
| `schale-suche-treffer-{i}` | components/GlobalSearch.jsx:140 | button role=option (résultat) ; disabled si !r.view | results non vide | `{"schale-suche-treffer-" + i}` |

### feuille des raccourcis (Tastenblatt, modale)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `nav.tasten` | modules/navigation/Tastenblatt.jsx:26 | div.modal role=dialog « Tastenkürzel » | tastenBlatt (touche ?) |  |
| `nav.tasten-schliessen` | modules/navigation/Tastenblatt.jsx:28 | button.m-x « × » aria « Schließen » | tastenBlatt |  |

### bandeau de Ressort (ZentraleBand)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `zentrale.{z.id}` | modules/gemeinsam/ZentraleBand.jsx:29 | section.zentrale aria tt(z.titel) « Ressort · n Module » | zentraleBand(view,nav) non null : vue d'un Ressort à plusieurs modules (ni einzeln ni band:false) ; ou KontoView (konto) ; rendu dans la coque App.jsx:5683 et KontoView App.jsx:17975 | `{`zentrale.${z.id}`}` ; data-kompakt=ja si view ∈ EIGENER_KOPF (lage, msgs, ln, fuel, unterkunft, material, matverfolgung) — 12 instances (ex. zentrale.fuhrpark, zentrale.planung, zentrale.protokoll, zentrale.lohn…) |
| `zentrale.{z.id}.{g.view}` | modules/gemeinsam/ZentraleBand.jsx:41 | button.zentrale-glied (carte du module, aria-current si actif) | glieder visibles pour le profil (NAV filtré) ; konto : sections selon droits | `{`zentrale.${z.id}.${g.view}`}` — 66 instances (ex. zentrale.fuhrpark.fzliste, zentrale.fuhrpark.fzzuord, zentrale.fuhrpark.fzprotokoll, zentrale.fuhrpark.fzpostfach…) |

### tête et onglets de module (ModulKopf / ModulBereiche)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `{anker}.kopf` | modules/gemeinsam/ModulKopf.jsx:12 | header.mod-kopf (sur-titre, h2 titre, phrase, anneau) | module rendu (prop anker) | `{`${anker}.kopf`}` — 7 instances (ex. material.kopf, material-qr.kopf, kraftstoff.kopf, fg.kopf…) |
| `{a.anker} (gestes du ModulKopf)` | modules/gemeinsam/ModulKopf.jsx:27 | button (btn-prim/btn-dark/btn-ghost) a.text | aktionen.filter(Boolean) : chaque geste a sa condition chez l'appelant (ex. pruef>0) | `{a.anker}` — 15 instances (ex. material.kopf-rueckgaben, material.kopf-engpass, material.kopf-qr, material-qr.kopf-pruefung…) |
| `{anker}.bereiche` | modules/gemeinsam/ModulBereiche.jsx:18 | nav.mod-bereiche aria « Bereiche » | module rendu | `{`${anker}.bereiche`}` — 7 instances (ex. material.bereiche, material-qr.bereiche, kraftstoff.bereiche, fg.bereiche…) |
| `{anker}.bereich-{b.id}` | modules/gemeinsam/ModulBereiche.jsx:25 | button.mod-bereich (carte : icône, titre, phrase, pastille) aria-pressed | une par Bereich | `{`${anker}.bereich-${b.id}`}` — 24 instances (ex. material.bereich-planung, material.bereich-lager, material.bereich-analyse, material.bereich-verfolgung…) |

### composant commun (JosanWahl)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `{data-anker}.blatt` | modules/gemeinsam/JosanWahl.jsx:212 | div.jw-blatt role=listbox (feuille de la liste déroulante maison) | offen && l'appelant passe un data-anker | `{anker ? anker + ".blatt" : undefined}` |

### tiroirs globaux de la coque (Dossier, Josan, barre du bas)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `dossier.tor` | legacy/App.jsx:5652 | aside.jd-tiroir aria « Dossier » | smartDossier |  |
| `dossier.link-kopieren` | legacy/App.jsx:5656 | button « 🔗 Link kopieren » | smartDossier |  |
| `dossier.zur-liste` | legacy/App.jsx:5657 | button « Alle Dossiers » | smartDossier |  |
| `dossier.schliessen` | legacy/App.jsx:5659 | button (fermer le dossier) | smartDossier |  |
| `dossiers.tor` | legacy/App.jsx:5670 | aside.jd-tiroir aria « Dossiers » | !smartDossier && dossierStapel |  |
| `dossiers.schliessen` | legacy/App.jsx:5673 | button « Zurück » | !smartDossier && dossierStapel |  |
| `josan-band-ende` | legacy/App.jsx:6140 | div.jd-band-ende (bande Josan repliée en bas de page) | toujours (Dispo) |  |
| `josan-tiroir.tor` | legacy/App.jsx:6154 | div.jt-tor (bouton J + tiroir Josan) | allow.includes("assistent") |  |
| `mobbar-platz` | legacy/App.jsx:6201 | div.mobbar-platz aria-hidden (place réservée) | MOBBAR.length>0 |  |
| `mobbar` | legacy/App.jsx:6202 | nav.mobbar aria « Schnellzugriff » | MOBBAR.length>0 (visible au téléphone) |  |
| `mobbar-{id}` | legacy/App.jsx:6205 | button (raccourci : icône + libellé), aria-current si actif | id ∈ mobbarAnsichten(NAVS,nutzung) | `{"mobbar-"+id}` ; data-view={id} — 68 instances (ex. mobbar-lage, mobbar-assistent, mobbar-entscheidungen, mobbar-gfcockpit…) |
| `mobbar-mehr` | legacy/App.jsx:6211 | button « ☰ Mehr » title « Das ganze Menü öffnen » | MOBBAR.length>0 |  |

### coque Mitarbeiter (mahead + tabbar)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `ma-gruss` | legacy/App.jsx:19794 | div.ma-gruss « Guten Morgen/Hallo/… » | toujours (salut selon l'heure) |  |
| `ma-tutorial` | legacy/App.jsx:19798 | button.iconbtn « 🎓 » aria « Tutorial » | toujours |  |
| `ma-tabbar` | legacy/App.jsx:19914 | nav.tabbar | toujours |  |
| `ma-tab-{id}` | legacy/App.jsx:19916 | button (onglet : icône + libellé ; badge chat/material) | toujours (7 onglets fixes) | `{"ma-tab-"+id}` — 7 instances (ex. ma-tab-heute, ma-tab-plan, ma-tab-stunden, ma-tab-chat…) |

### tiroirs globaux de la coque — ajouts (bouton Josan)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `josan-knopf` | modules/smart/components/JosanKnopf.jsx:54 | button.jd-knopf « J » aria « Josan öffnen » (pastille, fixe sur chaque écran) | onOeffnen fourni (sinon null) ; Dispo : dans josan-tiroir.tor (App.jsx:6155, allow.includes("assistent")) ; MA : App.jsx:20076 (!maDokId, rolltWeg) | sites : src/legacy/App.jsx:6155 (Dispo) ; src/legacy/App.jsx:20076 (MA) |
| `josan-knopf-zahl` | modules/smart/components/JosanKnopf.jsx:58 | i.jd-zahl (pastille, « 99+ » au-delà) | z.gelesen && z.zahl>0 — jamais côté MA (zahl={null}) |  |

### tiroirs globaux de la coque › bande Josan (contenu de josan-band-ende)

Contenu des deux `josan-band-ende` (Dispo App.jsx:6140 : `DispoFalte k="josan-kopf"` puis `JosanBand kompakt` ; MA App.jsx:20058 : `maBand(true)`, JosanBand kompakt sans onSpaeter/onDossier/onLage). Un même nom posé sur plusieurs lignes est relevé une fois par site (« 2e site », « 3e site »).

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `dispo.falte` | modules/einsatzsteuerung/components/DispoFalten.jsx:29 | details.dispo-falte (dépliant « Josan denkt mit ») | Dispo seulement ; DispoFalte k="josan-kopf" telefon=bandGefaltet(telefonHoch,view)&&zahl — au bureau (telefon faux) aucun nœud, les enfants seuls | data-falte=josan-kopf |
| `dispo.falte.kopf` | modules/einsatzsteuerung/components/DispoFalten.jsx:30 | summary.dispo-falte-kopf « Josan denkt mit » | idem dispo.falte | data-falte (parent)=josan-kopf |
| `dispo.falte.zahl` | modules/einsatzsteuerung/components/DispoFalten.jsx:32 | span.dispo-falte-zahl (nombre de phrases + weitere) | idem && zahl != null && zahl !== "" |  |
| `dispo.falte.koerper` | modules/einsatzsteuerung/components/DispoFalten.jsx:35 | div.dispo-falte-koerper (contient JosanBand) | idem dispo.falte |  |
| `josan-band` | modules/smart/components/JosanBand.jsx:137 | section.jd-band.jd-band-zeile (bande compacte, une ligne) | kompakt && !auf && (!b.gelesen \|\| b.saetze.length) ; Dispo : App.jsx:6140 (DispoFalte josan-kopf › JosanBand kompakt, si !bandUnten) ; MA : App.jsx:20058 (maBand(true), si !maDokId) |  |
| `josan-band-zeile` | modules/smart/components/JosanBand.jsx:138 | button.jd-zeile-knopf (ouvre la bande, aria-expanded=false) | idem josan-band (l.137) |  |
| `josan-nicht-gelesen` | modules/smart/components/JosanBand.jsx:139 | span.jd-zeile-text « Josan hat die Warteschlange noch nicht gelesen. » | idem l.137 && !b.gelesen (data-anker undefined si une phrase est lue) |  |
| `josan-band-art` | modules/smart/components/JosanBand.jsx:140 | span.jd-zeile-art (étiquette de la 1re phrase) | idem l.137 && s0.namen non vide |  |
| `josan-band-weitere` | modules/smart/components/JosanBand.jsx:141 | span.sm-chip « +n » | idem l.137 && mehr>0 |  |
| `josan-band-auf` | modules/smart/components/JosanBand.jsx:126 | div.jd-band-auf (bande compacte dépliée) | kompakt && auf (après clic josan-band-zeile) ; rend la bande pleine à l'intérieur |  |
| `josan-band-einklappen` | modules/smart/components/JosanBand.jsx:128 | button.jd-einklappen « Einklappen ‹ » | kompakt && auf |  |
| `josan-band (2e site)` | modules/smart/components/JosanBand.jsx:150 | section.jd-band.jd-band-stumm (non lue, bande pleine) | !b.gelesen hors compact (ex. dans josan-band-auf) |  |
| `josan-band-kopf` | modules/smart/components/JosanBand.jsx:151 | div.jd-kopf « Josan denkt mit » | !b.gelesen (bande pleine) |  |
| `josan-nicht-gelesen (2e site)` | modules/smart/components/JosanBand.jsx:152 | p.jd-leer « Josan hat die Warteschlange noch nicht gelesen. » | !b.gelesen (bande pleine) |  |
| `josan-band (3e site)` | modules/smart/components/JosanBand.jsx:160 | section.jd-band (bande pleine lue) | b.gelesen && grund ∉ {KOMPASS_HIER, NICHTS} (dans josan-band-auf, ou kompakt lu sans phrase) |  |
| `josan-band-kopf (2e site)` | modules/smart/components/JosanBand.jsx:161 | div.jd-kopf « Josan denkt mit » | idem l.160 |  |
| `josan-band-weitere (2e site)` | modules/smart/components/JosanBand.jsx:163 | span.sm-chip « +n » title « Weitere Punkte auf diesem Bildschirm » | idem l.160 && b.weitere>0 |  |
| `josan-satz` | modules/smart/components/JosanBand.jsx:59 | li.jd-satz (une phrase de Josan) | bande pleine && b.saetze non vide (une par phrase) | data-regel={s.regel}, data-dimension={s.dimension}, data-entscheidung={s.id} |
| `josan-dimension` | modules/smart/components/JosanBand.jsx:62 | span.jd-dim (icône + mot de la dimension) | par phrase |  |
| `josan-satz-anzahl` | modules/smart/components/JosanBand.jsx:67 | span.sm-chip (nombre) | par phrase && s.anzahl != null |  |
| `josan-warum` | modules/smart/components/JosanBand.jsx:71 | button.jd-g « Warum? » (aria-expanded) | par phrase |  |
| `josan-erledigen` | modules/smart/components/JosanBand.jsx:74 | button.jd-g.jd-g-tun « Erledigen » | onGehZu && s.aktion.view (Dispo et MA) |  |
| `josan-spaeter` | modules/smart/components/JosanBand.jsx:78 | button.jd-g « Später » | onSpaeter — Dispo seulement (maBand n'en passe pas) |  |
| `josan-warum-text` | modules/smart/components/JosanBand.jsx:83 | div.jd-warum (cause, dimension, responsable, délai, clôture) | phrase dépliée (offen) |  |
| `josan-dossier` | modules/smart/components/JosanBand.jsx:95 | button.jd-g.jd-g-tun « Dossier öffnen » | phrase dépliée && onDossier — Dispo seulement |  |
| `josan-anderswo` | modules/smart/components/JosanBand.jsx:174 | p.jd-leer.jd-anderswo « Hier ist nichts zu entscheiden; in deiner Lage wartet etwas. » (+ bouton « Lage öffnen » sans ancre) | bande pleine lue && grund===ANDERSWO && onLage — Dispo seulement |  |
| `josan-anderswo-zahl` | modules/smart/components/JosanBand.jsx:176 | span.sm-chip (nombre ailleurs) | idem josan-anderswo |  |

### coque Mitarbeiter — ajout

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `josan-band-ende (2e site, MA)` | legacy/App.jsx:20058 | div.jd-band-ende (bande Josan compacte en bas de l'onglet) | !maDokId |  |

### bandeau de session (SitzungsWache)

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `sitzung.warnung` | components/SitzungsWache.jsx:120 | div.sw-band role=status « Du wirst gleich abgemeldet … » + secondes restantes | aktiv && lage.lesbar && lage.warnt ; Dispo : WarteschlangeFuss (App.jsx:3929) au pied de la barre latérale (App.jsx:5494, tiroir toujours rendu) ; MA : App.jsx:19788 | sites : src/legacy/App.jsx:3929 (WarteschlangeFuss, rendu App.jsx:5494) ; src/legacy/App.jsx:19788 (MA) |
| `sitzung.bleiben` | components/SitzungsWache.jsx:127 | button.sw-bleiben « Angemeldet bleiben » | idem sitzung.warnung |  |

### Ancres DORMANTES — src/modules/schale/components (non montées)

Ces composants existent dans src à 40211a70b mais ne sont montés nulle part : seul `src/__tests__/p3.coque.test.js` les importe. Leurs ancres ne sont jamais au DOM ; elles sont listées (`dormant: true` dans le JSON) pour que la refonte sache qu'elles existent et ne les compte pas comme ancres vivantes. `schale-schirm-titel` (App.jsx:5524) est un site monté distinct, homonyme possible de `{a}-titel`.

| Ancre | Fichier:ligne | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|
| `schale-mobbar` | modules/schale/components/Mobbar.jsx:42 | nav.mobbar aria « Menü » | bar.eintraege non vide |  |
| `schale-mobbar-{id}` | modules/schale/components/Mobbar.jsx:45 | button (raccourci) data-view={e.id}, aria-current si actif | une par entrée de mobbarBauen() | `schale-mobbar-${e.id}` ; data-view={e.id} |
| `schale-mobbar-mehr` | modules/schale/components/Mobbar.jsx:55 | button.mobbar-mehr « ☰ Mehr » aria-haspopup=menu | bar.eintraege non vide |  |
| `schale-gruppe-{anker}` | modules/schale/components/SeitenGruppe.jsx:72 | div.side-grp (groupe du menu) | anker = gruppenAnker(grp) (src/modules/schale/anker.js:28, « ohne-namen » si vide) | `schale-gruppe-${anker}` ; data-zaehler=unbekannt\|<n>\|0 |
| `schale-gruppe-{anker}-kopf` | modules/schale/components/SeitenGruppe.jsx:80 | button.side-grp-h (aria-expanded, aria-controls) | anker = gruppenAnker(grp) (src/modules/schale/anker.js:28, « ohne-namen » si vide) | `schale-gruppe-${anker}-kopf` |
| `schale-gruppe-{anker}-zaehler` | modules/schale/components/SeitenGruppe.jsx:86 | i.grp-alert (pastille du groupe) | pg.zeigen ; anker = gruppenAnker(grp) (src/modules/schale/anker.js:28, « ohne-namen » si vide) | `schale-gruppe-${anker}-zaehler` |
| `schale-gruppe-{anker}-items` | modules/schale/components/SeitenGruppe.jsx:95 | div.side-grp-items (liste des entrées) | anker = gruppenAnker(grp) (src/modules/schale/anker.js:28, « ohne-namen » si vide) | `schale-gruppe-${anker}-items` |
| `schale-eintrag-{id}` | modules/schale/components/SeitenGruppe.jsx:101 | button (entrée de menu) data-view={id}, aria-current si actif | une par entrée du groupe | `schale-eintrag-${id}` ; data-view={id} |
| `schale-schirm / schale-schirm-{anker}` | modules/schale/components/SchirmKopf.jsx:44 | header.schirm-kopf | a = « schale-schirm » ou `schale-schirm-${anker}` si la prop anker est donnée | `${a}` |
| `{a}-titel` | modules/schale/components/SchirmKopf.jsx:46 | h2.schirm-lese (titre) | a = « schale-schirm » ou `schale-schirm-${anker}` si la prop anker est donnée ; homonyme du site monté schale-schirm-titel (App.jsx:5524) quand anker est absent | `${a}-titel` |
| `{a}-zaehler` | modules/schale/components/SchirmKopf.jsx:49 | i.schirm-n (pastille) | p && p.zeigen | `${a}-zaehler` |
| `{a}-zaehler-unbekannt` | modules/schale/components/SchirmKopf.jsx:54 | i.schirm-n.schirm-n-unbekannt « nicht gemessen » | p && p.unbekannt | `${a}-zaehler-unbekannt` |
| `{a}-sub` | modules/schale/components/SchirmKopf.jsx:57 | p.schirm-sub (sous-titre) | sub | `${a}-sub` |
| `{a}-aktionen` | modules/schale/components/SchirmKopf.jsx:59 | div.schirm-akt (boutons de l'écran) | aktionen | `${a}-aktionen` |

## Recettes qui touchent la coque

| Recette | Famille | Ancres coque utilisées | Toutes présentes |
|---|---|---|---|
| tor-notificationsRepository-ablehnungGrundKorrigieren.json | tor-notificationsRepository-ablehnungGrundKorrigieren | `glocke.ablehnung-grund-korrigieren`, `glocke.entscheidung-aendern`, `glocke.korrektur-grund`, `schale-glocke-knopf`, `schale-glocke-panel` | oui |
| tor-notificationsRepository-erinnern.json | tor-notificationsRepository-erinnern | `schale-glocke-knopf`, `schale-glocke-panel` | oui |
| tor-notificationsRepository-letzteLesemarkierungZuruecknehmen.json | tor-notificationsRepository-letzteLesemarkierungZuruecknehmen | `schale-glocke-knopf`, `schale-glocke-panel` | oui |
| tor-notificationsRepository-markAlleGelesen.json | tor-notificationsRepository-markAlleGelesen | `schale-glocke-knopf`, `schale-glocke-panel` | oui |

## Lectures du Drehbuch (lesen[].anker) sur la coque

| Ancre | Lectures | Fichiers | Présente |
|---|---|---|---|
| `glocke` | 850 | 15 | **non** |
| `schale-glocke` | 203 | 9 | oui |
| `schale-glocke-panel` | 96 | 23 | oui |
| `dossier.tor` | 36 | 4 | oui |
| `ma-tabbar` | 10 | 2 | oui |
| `dispoteam.senden` | 6 | 3 | oui |
| `menue-favoriten` | 4 | 2 | oui |
| `ma-tab-profil` | 2 | 2 | oui |
| `menue-r1` | 2 | 2 | **non** |
| `menue-r2` | 2 | 2 | **non** |
| `mobbar-r1` | 2 | 2 | **non** |
| `mobbar-r2` | 2 | 2 | **non** |
| `nav-r1` | 2 | 2 | **non** |
| `nav.faden` | 2 | 2 | oui |
| `nav.link-kopieren` | 2 | 2 | oui |
| `nav-r2` | 2 | 2 | **non** |
| `nav.tasten` | 2 | 2 | oui |
| `schale-suche-treffer` | 2 | 1 | oui |
| `ma-tutorial` | 2 | 2 | oui |
| `menue-ordnung-schalter` | 1 | 1 | oui |
| `nav.favorit` | 1 | 1 | oui |
| `nav-fav-zeile` | 1 | 1 | **non** |
| `menue-tutorial` | 1 | 1 | oui |
| `schale-suche-josan` | 1 | 1 | oui |
| `nav.faden-schirm` | 1 | 1 | oui |
| `nav.faden-zurueck` | 1 | 1 | oui |
| `menue-oeffnen` | 1 | 1 | oui |
| `mobbar-n` | 1 | 1 | **non** |
| `ma-tab-chat` | 1 | 1 | oui |
| `schale-mobbar` | 1 | 1 | **non** |

## Manques (cités, absents à 40211a70b)

| Ancre citée | Lectures | Recettes | Remarque |
|---|---|---|---|
| `glocke` | 850 | 0 | nom VIRTUEL de la cloche (schirm « glocke ») écrit par scripts/v10/lauf4/kontrollen.mjs ; aucun data-anker="glocke" dans src à 40211a70b ; le lecteur le résout par SCHALE_NAMEN (schirmnamen.mjs:40) vers schale-glocke-knopf / schale-glocke-panel |
| `menue-r1` | 2 | 0 | nom de rang de la sonde u-menue/u-mobbar.schirm.mjs (rezept.familie) ; aucun data-anker de ce nom dans src |
| `menue-r2` | 2 | 0 | nom de rang de la sonde u-menue/u-mobbar.schirm.mjs (rezept.familie) ; aucun data-anker de ce nom dans src |
| `mobbar-n` | 1 | 0 | nom de rang de la sonde u-menue/u-mobbar.schirm.mjs (rezept.familie) ; aucun data-anker de ce nom dans src |
| `mobbar-r1` | 2 | 0 | nom de rang de la sonde u-menue/u-mobbar.schirm.mjs (rezept.familie) ; aucun data-anker de ce nom dans src |
| `mobbar-r2` | 2 | 0 | nom de rang de la sonde u-menue/u-mobbar.schirm.mjs (rezept.familie) ; aucun data-anker de ce nom dans src |
| `nav-fav-zeile` | 1 | 0 | c'est une className (div.nav-fav-zeile, App.jsx:5285), pas un data-anker ; l'ancre la plus proche est menue-favorit-{i} |
| `nav-r1` | 2 | 0 | nom de rang de la sonde u-menue/u-mobbar.schirm.mjs (rezept.familie) ; aucun data-anker de ce nom dans src |
| `nav-r2` | 2 | 0 | nom de rang de la sonde u-menue/u-mobbar.schirm.mjs (rezept.familie) ; aucun data-anker de ce nom dans src |
| `schale-mobbar` | 1 | 0 | présent dans src (Mobbar.jsx:42) mais DORMANT : Mobbar.jsx n'est monté nulle part (seul p3.coque.test.js l'importe), donc jamais au DOM ; la barre rendue s'ancre « mobbar » (App.jsx:6202) |

Aucun manque côté recettes : les 4 recettes de la coque (cloche) trouvent toutes leurs ancres. Les manques viennent tous du Drehbuch : `glocke` (850 lectures) est un nom virtuel que le lecteur traduit vers la cloche ; les autres sont des noms de rang des sondes (`menue-r1`, `mobbar-n`…), une className (`nav-fav-zeile`) ou le nom de la barre dormante (`schale-mobbar`, Mobbar.jsx:42, composant non monté) au lieu de la barre rendue `mobbar`.

## Pour la vérification APRÈS

1. Les ancres DORMANTES (`dormant: true`) ne comptent pas comme vivantes : si la refonte monte Mobbar/SeitenGruppe/SchirmKopf, elles deviennent vivantes et remplacent `mobbar*`/`menue-gruppe*` — à décider explicitement.
2. Chaque `anker` statique de la table doit exister, au même nom, dans la refonte. Chaque gabarit dynamique doit garder le même préfixe et la même variable (ex. `menue-eintrag-`+id, `zentrale.${z.id}.${g.view}`).
3. Les attributs relevés (`data-view`, `data-gruppe`, `data-zentrale`, `data-id`, `data-wert`, `data-sicht`, `data-kompakt`) sont lus par des recettes ou des bancs : ils restent.
4. Les 4 recettes de la cloche rejouent (`node scripts/v10/lauf4/ecran/pruefen.mjs --rezepte scripts/v10/lauf4/ecran/rezepte`).
5. Les lignes citées (App.jsx:5267, NotificationBell.jsx:235…) servent de repère seulement : des bancs citent App.jsx par numéro de ligne, la refonte doit le savoir.
