# AUDIT MÉTIER 2e tour — M1.a2-outils (13.11)

Base : ee18deeb2c. Branche : m1/a2-outils-1113.
Périmètre : src/modules/assistent, audit, demo, diagnose (+ src/diagnose), smart ; src/lib/roles.js et src/styles.js lus seulement.
Aucun fichier de l'app modifié. Bancs : src/__tests__/audit2-1113/a2-outils/ (3 fichiers, 4 rouges, 1 témoin vert).

Jeu des bancs (piège v2 @497c453ffc) :
`env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run src/__tests__/audit2-1113/a2-outils`
→ 4 failed | 1 passed, « tentatives sortantes : 0 ».

Bilan : **3 MAJEUR, 6 moyennes, 6 mineures.**

---

## MAJEUR

### A2-outils-01 · MAJEUR · un dossier d'écart se ferme avec une mesure encore ouverte
- Geste : Abweichungen & Maßnahmen (NkRegister). L'EL déclare M01 faite, le QM fait « Wirksamkeit prüfen = Ja ». L'EL ajoute ensuite une Vorbeugung M02 (le bouton « Maßnahme hinzufügen » reste offert, NkRegister.jsx:477). Le Teamleiter clique « Dossier schließen ».
- Attendu : refus. Décision R3.3 (27.10) : l'efficacité ne se juge que lorsque toutes les mesures vivantes sont faites.
- Obtenu : le dossier se ferme, sans motif d'exception. Avant la clôture, l'état est déjà impossible : « Wirksamkeit bestätigt » avec une mesure « Offen ». Après la clôture, `nkOffeneSchritte` saute les dossiers clos : la Frist de M02 ne revient plus dans aucune file.
- Cause :
  - src/lib/audit/nichtkonformitaeten.js:229 : `if (!w || w.wirksam === true) return false;`, donc une vérification positive ne se périme jamais ;
  - :287-288 : l'étape « korrektur » se contente d'UNE mesure déclarée faite ;
  - :1017-1021 : `schliessen` ne regarde pas les mesures ouvertes.
- Preuve : banc `a2-outils-01-nk-schliessen-mit-offener-massnahme.test.js`.
  - Témoin vert : sans M02, la clôture passe ; le décor est donc complet.
  - Rouge 1 : la clôture n'est pas refusée. La garde du banc vérifie que le refus attendu ne vient pas d'un droit manquant.
  - Rouge 2 : `nkStatus` vaut « wirksamkeit_geprueft » alors qu'une mesure est ouverte.

### A2-outils-02 · MAJEUR · « Ursachen festhalten » efface sans le dire les « Warum » déjà écrits
- Geste : QM, registre NK. Il saisit 3 « Warum », et le dossier dit « Ursachenanalyse unvollständig ». Il rouvre « Ursachen festhalten » pour compléter, saisit les 2 manquants, envoie.
- Attendu : 5 causes. Le magasin le promet : « un dossier s'écrit en plusieurs fois », nichtkonformitaeten.js:659.
- Obtenu : le panneau s'ouvre vide (NkRegister.jsx:585 `useState(["","","","",""])`) et le dossier n'affiche nulle part `n.ursache`. L'envoi REMPLACE l'analyse (nichtkonformitaeten.js:666). Les 3 premières causes sont perdues, le Verlauf ne garde que « 3 Warum » (le nombre). L'analyse reste « unvollständig ».
- Preuve : banc `a2-outils-02-nk-ursache-unsichtbar-ueberschrieben.test.js`. Il est rouge parce que les causes ne sont ni à l'écran avant l'envoi, ni gardées après. Il passe au vert avec l'une ou l'autre correction (montrer ou préremplir, ou ne plus écraser).

### A2-outils-03 · MAJEUR (sous `smart.auftragsbuch_server` = ein ; AUS par défaut) · le livre des ordres d'un compte passe au compte suivant
- Geste : poste partagé. Le compte A se déconnecte, le compte B se connecte dans le même onglet en moins de 60 s. B ouvre Lage › « Deine Aufträge an Josan », puis clique « Später » ou touche un ordre.
- Attendu : B ne voit et n'écrit que sa liste.
- Obtenu : B lit la liste de A. Son geste part au serveur sous le compte de A, ou fusionne les deux listes.
- Cause :
  - src/modules/smart/speicher.js:45-56 : l'enveloppe `KONTO` est gardée au niveau du module, et `laden()` est espacé de 60 s ;
  - src/modules/smart/auftragRepository.js:168-171 : seul `laden()` relit le compte, et `getItem`/`setItem` (:180-191) écrivent sous l'identifiant mémorisé ;
  - src/AuthGate.jsx:815-885 : l'Abmelden ne recharge pas la page et n'appelle pas `_kontoSpeicherVergessen`.
- Preuve : banc `a2-outils-03-auftragsbuch-konto-wechsel.test.js`, avec supabase simulé (session A puis B) et un serveur en mémoire par compte. Il est rouge sur « B lit le livre des ordres de A ».

## Moyennes

- **A2-outils-04 · moyenne (sous `josan.handeln` = ein) · « Ja, ausführen » note le brouillon « Erledigt » même quand l'ordre a échoué.**
  - Où : AssistentFrage.jsx:517-519, `entwurfSchliessen(sp, x.entwurfId, true)` quel que soit `lauf.ok`.
  - Effet : `auftragAusfuehren` peut rendre ok:false (porte refusée, ArbZG, destinataire inconnu, `ohne_akteur`). Le livre des ordres (onglet Aufträge, Lage, Kompass) dit pourtant « Entwurf: … · Erledigt ». Pour `ohne_akteur`, aucune autre ligne ne dit l'échec.
- **A2-outils-05 · moyenne (sous `josan.handeln` = ein) · le chip MA « Urlaub beantragen » mène à un brouillon bloqué.**
  - Où : handeln.js:110-126 (sans date : VERWEIGERT, donc blockiert) et maHeute.js (chip sans date).
  - Effet : « so nicht möglich », sans bouton Ja. Pourtant le brouillon promet « Du trägst den Tag ein ». La date n'est pas utilisée par l'ouverture du formulaire.
  - Note : `assistent/__tests__/handeln-mit-ja.test.js:107` fige ce blocage. C'est une intention à trancher par M1/M2.
- **A2-outils-06 · moyenne · Radar de la Lage : « Öffnen » est montré à LN-Management, puis refusé.**
  - Où : smart/components/Lage.jsx:117 (`onGehZu({view:"projekte"})`) et radarRepository.js:28 (le standard `sonder.smart_radar` contient `lnb`).
  - Effet : `ansichtenVon("lnb")` n'a pas « projekte » (matrice relue ce jour), donc l'utilisateur obtient le toast de refus.
  - C'est l'incohérence roles.js ↔ écran demandée.
- **A2-outils-07 · moyenne · MA, Heute : « Nichts offen : … alle Nachweise da » alors que les pièces ne sont pas lues.**
  - Où : LageMitarbeiter.jsx:166-167. `tunLeer` ne teste pas `hMonat.nachweise.gelesen`, et la ligne « Nachweise erneuern » n'existe que si la Vorschau est lue (:148).
  - Effet : le même écran dit « Vorschau · nicht gemessen ».
- **A2-outils-08 · moyenne · un dossier Smart s'ouvre par lien chez un profil qui ne doit pas le voir.**
  - Où : App.jsx:4857-4862 (`ortDossierAufloesen` prend tous les ids) et :4886 (`dossierFinden(dossierSicht, …)`). `dossierAnzeige` (dossierBestand.js:495) ne filtre pas par profil, et `dossierSichtbar` (:647) ne sert que dans `dossierListe` (:683).
  - Effet : page entière, plus les gestes Entscheiden, Aufschieben et Weitergeben.
  - Conditions : il faut qu'un ayant droit partage le lien. Le filtre serveur (RLS de la liste) n'a pas été vérifié ici.
- **A2-outils-09 · moyenne · roles/diagnose : les corrections du 1er tour ba-08 et ba-07 ne sont pas dans ee18.** m1/ba-08-admin-1111 a 13 commits d'avance et m1/ba-07-gf-1111 en a 9. Ces fautes, déjà déclarées, sont encore visibles en prod :
  - Lese-Umschalter (DiagnoseView.jsx:1296) : « ✓ KV » est coché pour toute valeur autre que « tables » ;
  - Werksreset : le texte dit encore « Test-Eingaben » ;
  - Divergenz : on ne peut pas lever la marque ;
  - Assistent : la question d'exemple « Was fehlt für meine Schicht? » est encore posée aux profils de bureau.
  - Ce n'est pas une faute neuve : c'est un signal de fusion pour M1.

## Mineures

- **A2-outils-10** · MaAbweichungMelden.jsx:162 : le compteur `mam-z` affiche 0 quand le registre n'est pas lu, alors que le corps dit « nicht gemessen ». En palette, le titre « Gemeldet » garde ce 0.
- **A2-outils-11** · LageMitarbeiter.jsx:132 : `weitere = hWoche.unbestaetigt − 1`, même quand `naechste` est la Nachtschicht d'hier, qui n'est pas comptée dans `hWoche`. « Weitere Schicht(en) bestätigen » compte alors une de moins.
- **A2-outils-12** · morgenAbend.js:66-68 avec Lage.jsx:272 : sans lecture du matin, « Heute zuerst » met le texte de la 1re tâche à côté du nombre total des tâches. Cela se lit « 7 × <cette tâche> ».
- **A2-outils-13** · VerbundenPanel.jsx:62-63 : `useState(!leer)` n'est lu qu'au premier rendu. Un groupe non lu puis rempli reste replié. C'est le même défaut que S188-2, corrigé dans DossierSchirm par `key`.
- **A2-outils-14** · DossierSchirm.jsx:211 : « Gespeichert und im Verlauf eingetragen. » s'affiche même quand l'écriture au Verlauf a échoué. Elle est en best-effort et l'erreur est avalée (dossierRepository.js:78-81).
- **A2-outils-15** · Herkunft.jsx:32-36 : l'heure « Stand » est à l'heure de l'appareil, pas à celle de Berlin.

## Connues, encore présentes (pas redéclarées)
- **G13 (GESAMT-K4)** : la Demo globale n'est pas étanche, elle écrit dans les vraies tables et RPC (src/lib, src/data), alors que l'écran dit « nichts zählt » (DiagnoseView.jsx:1010). Seule garde neuve : la démo ne s'allume pas si un module lit les nouvelles tables (demo/global.js:998). Une démo DÉJÀ allumée n'est pas recontrôlée (global.js:108).
- **F19, AuftraegeListe.jsx:77** : « Ja, ausführen » est offert sur une ligne « Entwurf: … » sans geste. Le clic aboutit à « Nicht ausgeführt ».
- **30 #5** : le QM en lecture seule de System-Health a aussi les gestes de LECTURE grisés (fieldset disabled).
- **F3 (ba-07)** : la bulle Josan couvre « Fragen » (styles.js). **F5 (ba-07)** : manuels cités en français.

## Vérifié sans faute (une ligne par geste)
- Demo : « Demo einschalten » et « Demo AUSSCHALTEN » demandent tous deux confirmation ; un double clic ne refait pas la photo (drapeau durable + vol en cours).
- Demo : le Werksreset en démo locale ou globale n'appelle pas `werksreset_tabellen` (global.js:882).
- Demo/diagnose : aucune clé ni jeton affiché. Le stockage navigateur sert seulement à mesurer sa taille ; le seul téléchargement (file d'attente) est réservé au master ; `errorLog` ne touche pas au vrai localStorage en démo.
- Diagnose : l'écran complet est réservé à `drole==="master"` (App.jsx:5945), le QM a la version lecture seule ; le `"master"` en dur passé à `globalDemoAktivieren`/`werksReset` n'élargit donc rien.
- Diagnose : « Jetzt reparieren » n'apparaît que si une porte existe, demande un oui avec le nombre, et dit « nichts geschrieben » si rien n'est retiré.
- roles.js : matrice vues × droits calculée pour les 15 profils. Audit-Mappe, Nachfassen et QM-Übersicht concordent (master, chefin, qm). La clôture NK est réservée à master, chefin et teamleiter, et le bouton est grisé avec son motif chez les autres.
- styles.js : les états du Dossier (offen = accent, aufgeschoben = warn, erledigt = ok), les pastilles de la Lage (bestätigt = ok, unbestätigt = alerte), les liserés NK (fehlgeschlagen = rouge, erfasst = orange, geschlossen = gris) et les voyants Diagnose (Fehler > 0 = rouge) correspondent à leur sens.
- Assistent : le relais « Ja, fragen » se désactive après l'envoi et dit le motif d'un refus ; « Nein » solde le brouillon en VERWORFEN.
- Assistent : l'ArbZG est jugé avant le oui ; le Dauerauftrag s'anlegt, se pausiert et s'beendet ; « Rückgängig » du Lernen est limité au compte.
- Audit : Nachfassen Tank/Urlaub n'est offert qu'avec le droit, un double clic sous 60 s ne fait pas de seconde cloche, le QM n'est jamais destinataire.
- Audit : dans l'Audit-Mappe, « Umfang festlegen » est bloqué si Von > Bis, « Zurückziehen » exige un motif, et l'heure est celle de Berlin.
- Audit : dans le registre NK, chaque bouton est grisé avec son motif quand le droit manque ; « Erledigt melden » ne compte pas deux fois ; « Wieder öffnen » remet la Wirksamkeit à zéro.
- Smart : Bilanz (droit écran = droit magasin), Wörterbuch (master seul, refus sans motif), Katalog (matrice vivante) et JosanBand/Tiroir (pas de bouton sans porte) sont sans faute.
- Smart : les reports de Dossier sont bornés à 06:00 heure de Berlin, et une version périmée est refusée.

## Preuves écran (non jouées : aucun navigateur)
A2-outils-06 (toast de refus du Radar), -07 (texte de la carte MA) et -08 (lien de dossier) se constatent à l'écran. Ils sont décrits ici par le code seulement.
