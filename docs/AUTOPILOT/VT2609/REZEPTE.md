# VT2609 : les recettes d'écran de la campagne (contrat, 11.09.2026)

Ce document est le contrat entre le pupitre et les agents qui écrivent et jouent les recettes. Il dit ce qu'est une recette, comment elle reçoit ses gestes, comment elle rend son verdict, et ce qui est interdit.

## 1. Le cadre

1. La campagne se joue sur le staging (`https://josan-app-staging.josan-cockpit.workers.dev`), en temps compressé : l'horloge de la page est décalée au jour du geste par le lanceur (`JOSAN_V10_UHR`), le serveur reste au temps réel. Décision de le propriétaire du 10.09 au soir.
2. Le monde de départ est le J0 du cahier (`WELT-D0-DUMP.json`, semé le 10.09 à 20:57) : les quinze Mitarbeiter M01 à M15, les sept Baustellen VT2609-B01 à B07, les véhicules, les logements, l'inventaire, les Rechnungen de l'acte 1. Tout le mouvement des 14 jours se joue à l'écran, jamais par la base.
3. Chaque geste est posé sous le compte de celui qui le pose dans la maison : les profils Chrome `C:\Users\wilfr\JosanV10\profil-vt2609-<kurz>` sont connectés (14 rôles : master, chefin, lohn, einsatzleiter, verwaltung, kraftstoff, fuhrpark, unterkunft, fahrgemeinschaft, projektmanager, teamleiter, material, statistiker, lnb ; 15 Mitarbeiter : m01 à m15). Aucun mot de passe n'est jamais tapé, lu ni écrit par une recette.

   **Exception du 24.09.2026 : « Profil › Passwort ändern » (ancre `mitarbeiter-passwort`).** La règle ci-dessus rendait ce geste injouable. Le 24.09.2026, le propriétaire a accordé dans la conversation la proposition faite pour lui, en ces mots : « corrige et fait selon ton vorschlag ». Le geste se joue alors en entier, et seulement sous ces garde-fous :

   1. Sur le staging seulement, et seulement sous `JOSAN_BE_PASSWORT_AUSNAHME=1` (`node scripts/v10/kampagne/be-lauf.mjs --profil mitarbeiter --anker mitarbeiter-passwort`, la variable posée dans l'environnement du lancement). Sans la variable, la recette rend BLOCKED comme avant, et ne tape rien.
   2. La garde d'hôte passe avant tout clic : l'adresse de la PAGE doit être `https://josan-app-staging.josan-cockpit.workers.dev` (l'hôte de `be/_master-gemeinsam.mjs`, en https), jamais josan-cockpit.de. Toute valeur non vide de `NODE_DEBUG` ou de `DEBUG` est refusée elle aussi, pour la recette comme pour `--zurueck`, avant qu'un secret soit lu ou tiré : puppeteer-core 25 journalise le protocole par `util.debuglog`, donc sous `NODE_DEBUG` (`puppeteer*`, `*`), et imprimerait sur stderr chaque frappe du secret ; `NODE_DEBUG=child_process` imprimerait l'entrée standard remise au coffre. Un filtre par motif se contournerait par un joker : c'est pourquoi toute valeur ferme la porte.
   3. Seul le compte du joueur change son mot de passe, et seulement s'il est l'un des quinze Mitarbeiter de la campagne (`p-vt2609-mNN@josan-test.invalid`, lu dans la carte `JOSAN-VT2609.json` du profil) ET si la session de la page est bien la sienne. Jamais un compte de rôle, jamais un compte réel.
   4. Le nouveau secret est tiré dans le processus. Il n'est jamais imprimé, journalisé, écrit dans un registre, un rapport ou une capture, ni passé en argument de ligne de commande. Il entre dans la page au clavier, jamais par `page.evaluate` ; aucun `page.evaluate` ne rend la valeur d'un champ (des longueurs et des booléens seulement) ; il entre au coffre par l'entrée standard de PowerShell.
   5. Il est écrit au coffre DPAPI AVANT d'être posé à l'écran, par le même mécanisme que le coffre de la campagne (`Export-Clixml` d'un PSCredential, lisible par ce seul compte Windows) : entrée temporaire `passwort-probe-<kurz>`, fichier `%USERPROFILE%\JosanV10\passwort-probe-<kurz>.credential.xml`. Il est relu à l'identique avant que l'écran ne soit touché. Ainsi le compte reste récupérable si la remise échoue.
   6. L'ordre ne se discute pas : prouver d'abord l'ancien secret par une connexion dans un contexte de navigateur neuf (sans cette preuve, rien ne se tente : l'ancien est le vrai, et l'instrument de preuve tient), écrire au coffre, changer par « Passwort ändern », prouver le nouveau par une connexion dans un contexte de navigateur NEUF, remettre l'ancien par le même écran et dans la même session, prouver l'ancien par une nouvelle connexion neuve, effacer l'entrée temporaire. L'entrée ne s'efface jamais sans cette dernière preuve, quelle que soit l'issue, et cette preuve ne se prend que la fenêtre au repos : tant que le bouton « Passwort speichern » reste occupé, une requête de changement est encore en vol et pourrait poser son secret après la preuve. La recette attend ce repos (deux minutes au plus) avant la remise et avant la preuve ; s'il ne vient pas, l'entrée reste et la recette rend FAIL en nommant `--zurueck`.
   7. Jamais « Abmelden » dans un contexte neuf : `signOut()` sans portée est global et fermerait aussi la session du profil de la campagne. Le contexte se ferme, c'est tout. La session de la fenêtre, elle, survit au changement (Supabase ferme les autres sessions du compte, jamais celle qui change).
   8. Si Supabase refuse (`reauthentication_needed`, réglage « Secure password change » pour une session de plus de 24 h ; lu désactivé au staging le 24.09.2026), la recette rend BLOCKED avec ce motif sans rien changer : l'ancien secret est seulement prouvé par une connexion neuve, puis l'entrée temporaire s'efface.
   9. Si le retour à l'ancien secret n'est pas prouvé, la recette rend FAIL, garde l'entrée temporaire et nomme ce qu'il faut faire : `node scripts/v10/oeil/vt2609-passwort-ausnahme.mjs --zurueck <kurz>` (staging seulement ; il essaie l'ancien secret, sinon se connecte avec le secret temporaire, remet l'ancien par le même écran, le prouve, puis efface l'entrée). Tant que l'entrée existe, la recette refuse de rejouer. Le même script sans argument liste les entrées en attente et ne touche rien.
   10. Tout ce qui touche un secret vit dans `scripts/v10/oeil/vt2609-passwort-ausnahme.mjs`, à côté de `vt2609-anmeldung.mjs` ; le corps de la recette (`be/mitarbeiter-4.mjs`) n'en voit aucun. Le banc `src/__tests__/v10.be-passwort-ausnahme.test.js` le tient hors ligne (faux coffre, faux écran, faux DOM) : aucun secret dans aucune sortie, garde d'hôte, journaux de débogage refusés, BLOCKED sans la variable, requête en vol qui garde l'entrée, et l'ordre ci-dessus.
4. Le Drehbuch (`DREHBUCH-14-TAGE.json`) nomme 714 gestes par jour et par profil. Le joueur (`scripts/v10/kampagne/spielen.mjs`) classe chaque geste dans une famille (table `FAMILIEN`) et le confie à une recette avec ses paramètres. Un geste sans famille est « frei » : l'agent de la voie le joue à la main.

## 2. Ce qu'est une recette

Une recette est une sonde du lanceur, `scripts/v10/schirm/proben/rz-<nom>.schirm.mjs`, de la forme :

```js
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, klick, feld, menue, wartenAufText, texte, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";

export const probe = {
  nom: "rz-el-schicht",
  braucht: "sitzung",
  origine: "VT2609 · famille schicht (Drehbuch, profil einsatzleiter)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    for (const g of gestenLesen()) {
      try {
        // 1. aller à l'écran ; 2. poser le geste ; 3. RELIRE à l'écran ce qui vient d'être posé.
        gesteErgebnis(o, g, "PASS", { lu: "…ce que l'écran a rendu…" });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String(e && e.message || e).slice(0, 200));
      }
    }
  },
};
```

1. `gestenLesen()` rend la liste des gestes du lauf : `{ id, tag, profil, text, ref, familie, params }`. `params` vient de la table `FAMILIEN` du joueur (par exemple `{ maId: "m01", baustelle: "B05", code: "100 SI", von: "06:00", bis: "18:00", sonntag: false, buero: false }`).
2. `gesteErgebnis(o, g, statut, lu, grund)` rend le verdict d'UN geste : `PASS`, `FAIL` ou `BLOCKED`, avec ce que l'écran a rendu (`lu`) et le motif. Le joueur relit ces verdicts dans le rapport du lanceur et écrit le registre `BEWEIS-<date>.jsonl`.
3. Le verdict obéit à la doctrine « un banc n'est pas un navigateur » : PASS seulement quand l'écran RELIT le fait posé (la ligne dans la liste, le statut, le montant, le Verlauf). Un bouton cliqué sans erreur n'est pas un PASS. FAIL quand l'écran contredit (la ligne manque, le montant diffère, un message d'erreur). BLOCKED quand l'écran n'offre pas le geste (porte absente, droit refusé, écran inconnu) : le motif dit exactement ce qui manque.
4. L'horloge : le lanceur pose la page au jour du geste à 06:00 (`JOSAN_V10_UHR`). Une recette qui doit être « plus tard dans la journée » appelle `await uhrSetzen(page, berlin(g.tag, "18:00"))` ; la cible survit au rechargement de la page. Une recette ne remonte jamais le temps.
5. Une recette joue TOUS ses gestes dans une seule session de page (le lanceur coûte quinze secondes par ouverture). Elle revient à l'écran de départ entre deux gestes si besoin.
6. Les noms : `maName("m01")` rend le nom d'affichage du Mitarbeiter (« M01 Jonas Weber »), `baustelleName("B05")` le nom de la Baustelle (« VT2609-B05 Darmstadt »). Les montants à l'écran s'écrivent « 300,00 € » (espace insécable possible : `hatBetrag(texte, 300)` les lit).

## 3. Jouer et prouver

1. Voir les gestes d'un jour et leurs paramètres, sans rien jouer : `node scripts/v10/kampagne/spielen.mjs --tag 2026-09-24 --profil einsatzleiter --familie schicht --trocken`.
2. Jouer une famille pour un jour : la même commande sans `--trocken`. Le joueur lance le lanceur sous le bon profil, avec l'horloge, et écrit le registre. `--nur 0,1` limite aux gestes d'index 0 et 1 du profil.
3. Jouer la recette directement, pour la mettre au point :

```
JOSAN_V10_KAMPAGNE=1 JOSAN_V10_UHR=2026-09-24T06:00:00+02:00 JOSAN_V10_GESTEN='[{"id":"essai|einsatzleiter|0","tag":"2026-09-24","profil":"einsatzleiter","text":"Schicht M01 …","params":{"maId":"m01","baustelle":"B05","code":"100 SI","von":"06:00","bis":"18:00"}}]' JOSAN_V10_SCHIRM_RAPPORT=VT2609-RZ-essai.json node scripts/v10/schirm/schirm.mjs --url https://josan-app-staging.josan-cockpit.workers.dev --profil C:\Users\wilfr\JosanV10\profil-vt2609-einsatzleiter --filtre rz-el-schicht
```

Le rapport est `docs/AUTOPILOT/V10/VT2609-RZ-essai.json` (assertions, mesures, erreurs de console). Une capture se prend par `page.screenshot({ path: "v10-rz-<nom>-<quoi>.jpeg" })` et se lit dans `docs/AUTOPILOT/V10/`.
4. Pour comprendre un écran : lire le composant (le menu latéral est dans `src/legacy/App.jsx`, les modules dans `src/modules/<module>/components/`), puis lire la page (`texte(page)`, `page.evaluate`), jamais deviner. Les sondes existantes montrent des chemins : `_a9-navi.mjs` (naviZu par groupe et entrée de menu), `m8-k0345-schicht-lebenszyklus.schirm.mjs` (le Kasten du Wochenplan), les `vt2609-*.schirm.mjs` (lecture des écrans Lohn, Kraftstoff, Material, Statistik, Rechnungen).
5. La mise au point d'une recette se fait sur les gestes du jour 1 du Drehbuch (le J0 est semé). Ces essais sont une répétition : le staging sera re-semé au J0 avant la campagne, et le jour 1 rejoué proprement.

## 4. Les interdits

1. Jamais la production (`josan-cockpit.de`) : seule l'adresse du staging est jouée.
2. Jamais d'écriture dans la base autrement que par l'écran : pas de semis, pas de SQL, pas de clé service.
3. Jamais un mot de passe, un jeton ou une clé dans un fichier, un rapport, un registre ou une sortie. Une seule entorse, nommée : l'entrée temporaire `passwort-probe-<kurz>` de l'exception du §1.3, écrite au coffre DPAPI de Windows (chiffré pour ce seul compte, à côté du coffre de la campagne posé par `rollen-konten.mjs`) par `scripts/v10/oeil/vt2609-passwort-ausnahme.mjs`, le temps d'un geste. Aucune recette n'écrit au coffre elle-même.
4. Jamais de modification du code de l'application dans une recette. Un défaut de l'application se consigne dans `docs/AUTOPILOT/VT2609/BEFUNDE.jsonl` (une ligne JSON : `{ "wann", "geste", "modul", "datei", "zeile", "befund", "vorschlag", "klasse": "A|B|C|D" }`) et le geste est FAIL avec ce motif ; le pupitre décide du correctif.
5. Jamais deux lanceurs sur le même profil Chrome en même temps : l'écluse du lanceur les met en file, une recette n'ouvre pas Chrome elle-même.
6. Les fichiers de la campagne restent dans `scripts/v10/schirm/proben/rz-*.schirm.mjs`, `scripts/v10/kampagne/`, `docs/AUTOPILOT/VT2609/`. Rien d'autre n'est touché sans le dire.
7. Rédaction : pas de tiret cadratin « — » ni de listes « - » dans les documents rendus à le propriétaire ; les commentaires de code parlent français, les libellés d'écran restent en allemand tels que l'app les rend.

## 5. Les familles et leurs recettes

| Famille | Profil joueur | Recette | Paramètres |
|---|---|---|---|
| schicht | einsatzleiter | rz-el-schicht | maId, baustelle, code, von, bis, sonntag, samstag, buero, nacht |
| ma-tag (pas 1) | mNN | rz-ma-schicht | maId, baustelle, von, bis : Bestätigung, Check-in à `von`, Feierabend à `bis` |
| ma-tag (pas 2) | einsatzleiter | rz-el-durchfuehrung | maId, baustelle, von, bis : le constat de la Schicht, à l'heure de fin |
| ks-anfrage | mNN | rz-ma-kraftstoff-anfrage | nr, maId, baustelle, betrag, fall : le stepper du Mitarbeiter |
| ks-freigabe | kraftstoff | rz-ks-freigabe | nr, betrag : libérer l'Anfrage au montant du monde |
| ma-tankbeleg | mNN | rz-ma-tankbeleg | maId, nr, betrag : déposer le Beleg (montant, pièce) |
| ks-beleg | kraftstoff | rz-ks-beleg-pruefen | nr, betrag, differenz |
| ks-lohnabzug | kraftstoff puis lohn | rz-ks-lohnabzug, rz-lohn-lohnabzug-bestaetigen | maId, betrag |
| ks-rueckzahlung | kraftstoff | rz-ks-rueckzahlung | maId, betrag : demander, puis erledigt |
| ks-ablehnen | kraftstoff | rz-ks-ablehnen | nr, grund |
| ma-antrag | mNN | rz-ma-antrag | maId, art (krank, urlaub, up), datum |
| gf-antrag | chefin | rz-gf-antrag | maId, art : la décision genehmigt |
| vw-schulung | verwaltung | rz-vw-schulung | maId, stunden : l'UP enregistrée |
| ma-vorschuss | mNN | rz-ma-vorschuss | maId, betrag |
| gf-vorschuss | chefin | rz-gf-vorschuss | maId, betrag |
| lohn-buero | lohn | rz-lohn-buero | maId, von, bis : saisir puis contrôler le Bürotag |
| lohn-vorschuss | lohn | rz-lohn-vorschuss | maId, betrag, monat : la retenue se lit au Lohn |
| mat-ausgabe | material | rz-mat-ausgabe | menge, artikel, baustelle, maId : l'Ausgabe par QR |
| ma-rueckgabe | mNN puis material | rz-ma-rueckgabe, rz-mat-rueckgabe-annehmen | maId, menge, artikel, baustelle, defekt |
| mat-verlust | material | rz-mat-verlust | menge, artikel, baustelle, maId |
| fp-kfzkosten | fuhrpark | rz-fp-kfzkosten | kategorie, kennzeichen, bezeichnung, betrag |
| fp-ereignis | fuhrpark | rz-fp-ereignis | art, kennzeichen, fahrzeug, text, betrag |
| lnb-rechnung | lnb | rz-lnb-rechnung | nummer, betrag, baustelle, nachtrag |
| chat-team | mNN puis mNN puis einsatzleiter | rz-ma-chat-team, rz-ma-chat-kollege, rz-el-chat-lesen | maId, baustelle, von, bis, kollegeId : l'homme écrit au groupe et en privé (pièce jointe, édition/suppression < 30 min, refus au-delà), le collègue relit sous SA session et répond, le Bureau relit le fil de groupe (jamais le privé) |
| fg-startpunkt | fahrgemeinschaft | rz-fg-startpunkt | aucun : relit que l'analyse part du LOGEMENT (« 🏠 Start: » = un des quatre logements du monde) et qu'une Fahrgemeinschaft confirmée ne porte plus aucune adresse privée, seulement son Treffpunkt |
| fg-team | fahrgemeinschaft puis chaque mNN de l'équipage | rz-fg-team, rz-ma-fahrgemeinschaft | baustelle, uhrzeit, fahrer, kennzeichen, mitfahrer, treffpunkt, melder : le profil analyse, confirme l'équipage avec son Treffpunkt et le relit après rechargement ; chaque homme ouvre SON app, dit qu'il vient (✓) ou, pour celui que le Drehbuch nomme, se décommande avec motif (✗, la FG passe en Problem, la Schicht ne bouge pas) |
| statistik (à classer) | statistiker | rz-stat-* | à définir depuis les textes du Drehbuch |
| frei | l'agent de la voie | aucune | le texte du geste, joué à la main, inscrit au registre |

Le sol du monde (`src/__tests__/vt2609/welt/datensatz.json`) porte tout ce qu'une recette peut avoir à relire : les noms, les Baustellen, les véhicules et leurs immatriculations, les articles, les Anfragen avec leur numéro, leur montant et leur Beleg, les Kfz-Kosten, les Rechnungen.

## 6. Les collisions d'écriture, et pourquoi elles ne sont pas un défaut

Le 10.09 au soir, la mise au point des recettes a fait apparaître dix refus d'affilée sur la pose des Schichten : « Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version. »

1. Ce message n'est PAS une erreur technique et n'arrive qu'après dix reprises automatiques (`src/lib/storage.js`, KOLLISION_MELDUNG, §14.3 du concept d'optimisation). Dans la vie normale la mutation est rejouée sur l'état frais et personne ne voit rien. Le lire signifie que la reprise a vraiment renoncé, donc qu'un autre écrivain tenait la même clef sans relâche.
2. La cause était la répétition elle-même : huit agents mettaient au point leurs recettes en même temps, et deux d'entre eux écrivaient la MÊME semaine du plan (`plan:<lundi>`), l'un posant les Schichten, l'autre les confirmant. L'application s'est comportée exactement comme elle le promet : aucune écriture silencieuse par-dessus une autre.
3. La campagne, elle, séquence les voies (`scripts/v10/kampagne/tag.mjs`) : d'abord les Schichten du jour, puis les Mitarbeiter, puis les autres profils en parallèle, qui écrivent chacun dans son propre domaine. La même collision ne s'y produit pas.
4. Une recette de campagne doit néanmoins survivre à une collision : sur ce message, elle recharge l'écran, relit l'état réel, et rejoue le geste une fois. Si le second essai échoue aussi, le verdict est BLOCKED avec ce motif, jamais FAIL : ce n'est pas l'application qui a tort.

## 7. Les décisions du pupitre (11.09.2026)

Les agents ont posé des questions que seule la conduite de la campagne peut trancher. Voici les réponses, et leur raison.

1. **Le statut du jour d'une Schicht.** Le monde de référence porte « Erfolgreich » sur chaque jour de Schicht, et aucun geste du Drehbuch ne le pose. L'argent ne change pas (un statut vide et « Erfolgreich » donnent le même effet : compté, payé, majoré, carburant), mais l'Ampel de clôture du Kasten le réclame. Décision : il se pose dans le Kasten, au moment où la Schicht y est posée : c'est le seul endroit de l'application qui l'offre (le sélecteur du jour), et c'est là qu'un Einsatzleiter le poserait. La recette de la famille schicht le pose, sans jamais écraser un statut déjà rempli. Aucune ligne n'est ajoutée au Drehbuch.
2. **Les heures réelles (Ist).** Le monde de référence a un `state:ist` vide, la paie de l'oracle est calculée sur les heures du plan. La recette du constat pose des Ist égales aux heures du plan : les montants ne bougent donc pas, et l'Ampel de clôture est satisfaite. Les jalons d'oracle comparent des montants, jamais la présence d'un `state:ist`.
3. **La nuit qui franchit minuit** (M09 le 29.09, 22:00 à 06:00). Le constat de cette Schicht tombe le lendemain matin. Décision : elle se joue dans un lauf séparé, après les Schichten de jour du même jour, pour que chaque constat garde sa propre heure de fin. Le joueur reçoit ce geste avec `--nur`.
4. **La clôture du mois pendant la campagne.** Si le Lohn ferme septembre avant que toutes les Schichten de septembre soient posées et constatées, ces gestes deviennent des corrections avec motif obligatoire. Décision : le Monatsabschluss de septembre ne se joue qu'au jour du Drehbuch qui le porte, et jamais avant que l'acte 2 soit clos. Une recette qui rencontre la demande de motif rend BLOCKED en le nommant.
5. **Les formes du Statistiker sans texte régulier** (Fremdleistung directe, répartition à quatre décimales, Umlage pauschale). Leurs recettes existent et sont prouvées, mais le Drehbuch ne les nomme pas d'une phrase régulière. Décision : elles restent « frei » et se jouent à la main avec la recette en réserve. Le Drehbuch n'est pas réécrit en cours de campagne.
6. **L'échelle des classes de défauts** (`BEFUNDE.jsonl`). A : bloque une famille entière ou fait perdre une saisie sans le dire. B : le fait passe mais l'écran le rend faux (un montant, un état, un nom). C : le fait et l'écran sont justes, la forme gêne (libellé, casse, tri, lenteur). D : remarque sans conséquence mesurée. La classe se pose au moment de la mesure et se relit au bilan.
7. **Un rouge d'écriture lente n'est pas un défaut.** Une écriture peut mettre plusieurs secondes à se relire. Une recette relit en boucle jusqu'à huit secondes avant de conclure, et un FAIL de ce genre se rejoue une fois à la main avant d'être instruit.
8. **Les heures d'une Sicherheitsunterweisung.** Le cahier nomme chaque UP par ses heures (« 8 h », quinze fois). L'application, elle, modélise une Schulung comme une PÉRIODE, et le Nachweis compte les jours d'UP à partir de cette période, jamais d'un nombre d'heures saisi. Décision : ce n'est pas un défaut, et rien ne se change dans l'application pendant la campagne. La recette enregistre la période et n'écrit plus les heures dans le champ libre, qui n'est pas fait pour porter un nombre. L'oracle compte des jours d'UP, et il ferme.
9. **La Sicherheitsunterweisung se pose côté Verwaltung.** L'écran du Mitarbeiter n'offre aucune porte pour la déposer, vérifié au code et à l'écran. La recette du Mitarbeiter rend donc BLOCKED pour ce type, en le nommant, sans tenter un geste qui n'existe pas.

11. **Un écart de Beleg n'est jamais une Rückzahlung.** Décision n°7 de le propriétaire (05.09), relue dans kraftstoff/logic.js : l'écart vit au Kraftstoff-Konto de l'homme et se règle par la paie (le Kraftstoff propose, le Lohn confirme). Une Rückzahlung écrite n'existe que pour une Schicht storniert ou Ausfall, ou un homme retiré du plan. Le cahier disait « 180 remboursés » pour trois écarts de Beleg (nr 6, 14, 18) : le sol fait foi (7.10), le monde porte désormais six Lohnabzüge, 290 €, et la sonde relit la section BELEGDIFFERENZEN.

12. **Le clic vise la feuille, jamais l'emballage.** Le helper `klick()` ne garde que les candidats qui n'en contiennent aucun autre, et écarte les boutons désactivés. Sept rattachements de Rechnung étaient morts sur un `div` parent au même texte que son bouton, sans toast ni écriture ; on cherchait le défaut dans le magasin. Dès qu'un geste « ne fait rien » en silence, on mesure OÙ tombe le clic (`window.__diagKlick`) avant d'accuser une porte.

13. **« Déjà traitée » se prouve en comptant.** Un homme peut avoir deux Anfragen sur le même chantier au même montant. Une recette ne dit « déjà traitée » que si l'écran porte au moins autant de cartes que le monde en attend pour cet homme, ce chantier et ce jour ; sinon elle rend BLOCKED, l'Anfrage du geste n'est pas là.

14. **L'écran attend la journalisation avant de rendre la main.** Une décision Kraftstoff écrit sa clé, puis state:eventlog, puis l'archive (1,2 Mo sur le staging) ; la carte ne se referme qu'après. Les recettes attendent le fait jusqu'à 45 s et mesurent la durée (`dauer_s`) ; à défaut elles rechargent et relisent, et notent le rafraîchissement manqué comme mesure, jamais comme vert fabriqué.

15. **L'engagement à une Fahrgemeinschaft est un acte unique.** « Je viens » posé et relu est un PASS qui reste vrai ; un rejeu ultérieur qui rend BLOCKED parce que l'équipage est passé « Problem » entre temps (le refus d'un autre) ne l'efface pas. Le joueur garde le PASS pour la recette rz-ma-fahrgemeinschaft (`verdikte()`), et le refus lui même passe désormais par une porte qui prévient l'équipage (`mitfahrtAbsagen`, banc de trois cas).

16. **Une écriture en vol n'est jamais abandonnée avec l'onglet.** Mesuré les 28.09 et 30.09 : les constats de l'Einsatzleiter se relisaient « ✓ DURCHGEFÜHRT » à l'écran (état local, doctrine B) pendant que leur écriture attendait encore dans la file ; l'onglet se refermait, et l'écriture ne partait qu'au prochain chargement du même profil (les huit constats du 29.09 portent l'heure de la phase A du 30.09), ou jamais. Le lanceur attend désormais `window.__josanInFlight = 0` avant de refermer l'onglet d'une recette (120 s au plus) et mesure l'attente (`schreibungen_vor_schliessen`). Une recette qui recharge attend de même avant (§7.14).

17. **Le fait est la ligne, le compteur n'est qu'une mesure.** Un en-tête qui compte (« KFZ-KOSTEN (n) ») avance aussi quand la ligne du geste précédent arrive en retard : en faire un verdict rend sept FAIL sur sept lignes posées (30.09). Une recette prouve son geste par la ligne qui porte tout ce que le monde nomme (catégorie, véhicule, bezeichnung, montant, date), compte ce qu'elle a déjà posé pour la même position dans ce lancement, et ne repose jamais ce qui est là. Le compteur se mesure, il ne tranche pas.

18. **Une dépendance du même jour se joue après, jamais à côté.** Le Statistiker affecte les Kfz-Kosten que le Fuhrpark pose le même jour ; joué dans le même paquet de voies, il lisait un écran vide (huit BLOCKED le 30.09). Il ferme la phase C. La passe des rouges suit le même ordre.

19. **La seule carte ouverte de l'homme est l'Anfrage du geste.** Quand aucune carte ne porte la date du monde (M07, Krankmeldung le 29.09, aucune Schicht ce jour-là, l'Anfrage posée sur sa Schicht du 24.09) et qu'une seule carte de cet homme sur ce chantier est encore ouverte, la Freigabe la prend et mesure l'écart de jour (`anderer_tag`). Deux cartes ouvertes sans la date restent BLOCKED (§7.13 inchangé).

20. **Un document qui expire dans la fenêtre est renouvelé le jour même par la Verwaltung, en geste libre.** Le monde fait expirer la Psychologische Untersuchung de M06 le 30.09 et la Bahnarzt-Untersuchung de M12 le 04.10, et l'app refuse alors l'homme au Kasten (Pflicht, toutes fonctions) : c'est juste. Mais le même monde planifie et paie ces hommes après l'expiration (BEFUNDE du 11.09, classe D). Décision du pupitre, sous réserve de le propriétaire : la Verwaltung enregistre le document renouvelé le jour de l'expiration (le J-7 « Dokument anfordern » du 29.09 a porté ses fruits), le plan et l'oracle restent tels quels, et les Schichten refusées entre temps (BLOCKED nommé, rz-el-schicht) se rejouent dans la passe des rouges après ce geste. Une seule clause d'un geste libre s'en trouve affaiblie (le 01.10, « Freigabe bloquée par Pflichtdokument (M06) » ne bloque plus que par les Klärungen).

21. **Les neuf décisions du 11.09 (16 h 35), tranchées sur ordre de le propriétaire (« décide tout selon tes recommandations et fais toi-même la migration Supabase »).** (1) M06 et M12 : la Verwaltung renouvelle le document le jour de l'expiration (geste libre, §7.20), plan et oracle inchangés. (2) Le Prüfungsschein générique perd son Pflicht au semis et le semis dérive un exemplaire par fonction inscrite (commit 817079ea) : confirmé. (3) La migration SQL 20260911100000 est appliquée par le pupitre par la porte SQL de la maison (jeton du coffre, jamais imprimé) : staging tout de suite, production à l'heure du déploiement de production, avec vérification fonction par fonction. (4) Postfächer : le ZIP reste, un PDF unique ne s'écrit que sur demande. (5) Documentation annuelle : résumé par action et par personne ; le détail complet reste au Tag et au Monat. (6) Le Mitarbeiter n'est pas une quinzième Abteilung pour l'instant ; à reprendre après la campagne. (7) Les 73 boutons désactivés sans motif : une passe module par module après le déploiement, avec un banc qui exige le motif. (8) L'Anfrage nr 22 de M07 le jour de son AU reste telle quelle dans le monde : la Freigabe prend la seule carte ouverte (§7.19). (9) Les quatre restes de l'examen général (« Barème », dates hors lib/dates.js, trois rund2, le centime du partage par tête) : une passe dédiée après la campagne.

22. **Onze Prüfungsscheine, pas treize.** Ordre de le propriétaire du 11.09 (17 h 50) : « fusionne SA / SA W, également ARB et ARB W dans les Prüfungsscheine ». Un seul Schein couvre Sakra (150 SA) et Sakra Weiche (175 SA W), un seul couvre Arbeiter (200 ARB) et Arbeiter Weiche (225 ARB W) ; le catalogue des fonctions garde ses treize codes, le refus nomme la fonction demandée. Le semis passe en v4 : sur un registre déjà semé en v3 (le staging), les deux types absorbés partent à la corbeille avec leur motif, leurs exemplaires vivants sont rattachés au type absorbant (ou vont à la corbeille des documents quand l'homme en porte déjà un). La preuve d'écran attend onze lignes.

23. **Le Monatsabschluss de septembre se joue en six lancements, et le registre reçoit une seule ligne (décisions du 11.09, 20 h 45, sous le mandat « décide tout selon tes recommandations »).** Le geste libre 2026-10-04|lohn|0 nomme dix faits ; aucun lancement de recette ne peut les porter tous sous un seul profil. (1) « Fermer » ferme DEUX mois : le Lohn-Monat (MonatsAbschluss.jsx, mot SCHLIESSEN) et le Büro-Monat (BueroTab.jsx, même mot), parce que la maison tient deux paies (Wortlaut n°143) et que ni l'une ni l'autre serrure n'entraîne l'autre ; la recette mesure entre les deux ce que la clôture du Lohn seule fait à la carte Büro (rien : c'est la règle, pas un défaut). (2) Les sept corrections tentées sont lues dans l'application, porte par porte : Ist = la Präsenz-Kontrolle d'une Schicht de septembre (la boîte « Korrektur in einem abgeschlossenen Monat », puis korrekturPruefen refuse le Lohn, qui n'est pas dans les profils qui changent une Schicht arrêtée) ; Büro = le refus par absence (la carte « Büro-Tag erfassen » et les boutons de ligne ont disparu) ; Lohnabzug = « Abzug bestätigen » sur la retenue proposée de M13, refusée par kraftstoff#monatsTor ; Statistik Kosten = une position de PAIE (Freie Kategorie « Lohn/Gehalt ») datée du 30.09, refusée par statistik#monatsWache ; Rechnung Zeitraum = « Übernehmen » du Leistungszeitraum d'une Rechnung qui commence en septembre, refusé par rechnungZeitraumSetzen (monatsWache sur le `von`) ; Unterkunft = la recette rz-uk-monatssperre (Zahlung löschen sur l'échéance 2026-09) ; Fuhrpark = jugé par absence d'objet : la seule porte du Fuhrpark que la clôture de paie verrouille est le Protokoll-Widerruf, et le monde ne porte aucun protocole de septembre ; les Kfz-Kosten et Ereignisse ne sont pas des coûts de paie et passent par règle (lib/lohn.js#lohnMonatSperrtKosten, S59 du 05.09). Le pupitre peut renverser ce dernier jugement. (3) « 0 changement, 0 faux Verlauf, 0 notification » se prouve au sol, en lecture seule : un instantané après la clôture, un autre après les corrections tentées (journal, cloches, Büro, retenues, positions), et la différence doit être vide de tout verbe qui prétendrait un changement. (4) La correction après réouverture est une demi-heure de Büro-Stunden pour M01 le 29.09 (08:00-12:00 → 08:00-12:30), motif obligatoire, ligne revalidée : elle change la paie Büro de septembre (c'est le but : recalcul, Nachweis, DATEV) sans toucher un seul montant que l'oracle attend des Baustellen. (5) Les deux mois sont refermés à la fin, pour que le geste du 06.10 (Unterkunft, « Monatsabschluss lock ») trouve septembre clos. (6) La ligne du registre porte le statut du contrat §8.4 : PASS seulement si toutes les parties ont été posées et relues, sinon le statut de la partie manquante et son motif ; les six rapports et les instantanés restent lisibles (docs/AUTOPILOT/V10/VT2609-RZ-abschluss-*.json).

## 8. Les gestes libres, et comment on les inscrit

Quatre-vingt-six gestes du Drehbuch n'ont pas de recette : le cahier les décrit en prose, souvent parce qu'ils enchaînent plusieurs écrans ou qu'ils n'arrivent qu'une fois. Ils se jouent à la main, sous le profil du Drehbuch, avec l'horloge du jour, et ils s'inscrivent au même registre que les autres.

1. La liste d'un jour : `node scripts/v10/kampagne/spielen.mjs --tag <jour> --liste` rend la famille de chaque geste ; ceux marqués « frei » sont ceux-là. L'inventaire complet, avec l'écran probable de chacun, est dans `FREIE-GESTEN.md`.
2. On les joue sous le profil Chrome du compte du Drehbuch, avec l'horloge du jour, par le lanceur direct : `node scripts/v10/kampagne/rz-direkt.mjs` pour une recette jetable, ou à la main dans une sonde d'essai.
3. L'inscription se fait en ajoutant une ligne au registre `docs/AUTOPILOT/VT2609/BEWEIS-<jour>.jsonl` :

```
{"id":"<jour>|<profil>|<index>","tag":"<jour>","profil_geste":"<profil>","spieler":"<profil Chrome>","rezept":"manuell","familie":"frei","text":"<le texte du Drehbuch>","statut":"PASS","grund":"","lu":{"…ce que l'écran a rendu…"},"zeit":"<ISO>"}
```

L'identifiant est celui que le joueur donne au geste (`--liste` l'imprime). Le statut obéit à la même doctrine : PASS seulement si l'écran relit le fait, FAIL s'il contredit, BLOCKED s'il n'offre pas le geste.
4. Un geste libre qui décrit plusieurs faits se joue en entier ou pas du tout : on n'inscrit PASS que si tout ce que la phrase nomme a été posé et relu. Si une partie seulement est jouable, le statut est BLOCKED et le motif dit ce qui manque.

### 8.5 Une recette de recours s'aiguille sur le SOUS-FAIT du geste, jamais sur une date (08.10.2026, LAUF 3)

Les treize recours par profil (`rz-frei-<profil>`, plus `rz-fp-frei` pour le Fuhrpark) ont été écrits pour la fenêtre de septembre, et ils la portaient dans leur corps sous trois formes : l'aiguillage par date écrite (`if (g.tag === "2026-09-24")`), l'aiguillage par identifiant de geste écrit (`parId["2026-09-25|kraftstoff|3"]`, une clef qui porte le jour ET le rang du geste dans son cahier), et les dates de l'ancienne fenêtre écrites dans le corps qui agit. Soixante-sept gestes du Drehbuch v3 y rendaient « jour X non couvert » : un refus qui ne dit rien de l'application.

La règle, pour toute recette de recours à écrire ou à reprendre :

1. **Le sous-fait se nomme par ce que le geste DIT.** La table `SOUS_FAITS` de `scripts/v10/schirm/proben/_vt2609-l3-recours.mjs` donne, par recette, une liste de motifs sur le texte du geste et le nom du sous-fait qu'ils désignent — la même mécanique que `FAMILIEN` dans `spielen.mjs`. Aucun motif ne porte de date : la phrase d'un geste est la même d'un lauf à l'autre, ses dates seules changent. La recette lit `g.params.was`, et rien d'autre.
2. **Deux motifs qui répondent ne se tranchent pas dans l'ombre.** `sousFaitVon` rend `choix_ambigu` et nomme les deux. Aucun motif ne répond : `sous_fait_inconnu`, qui nomme la phrase et les sous-faits que la recette connaît.
3. **Un sous-fait nommé sans corps le DIT.** Une phrase née avec une nouvelle version du cahier rend `sansCorps` (`_vt2609-l3-recours-verdikt.mjs`) : le pupitre voit quel fait attend sa main, au lieu de lire un jour non couvert.
4. **Les objets viennent du SOL ou du GESTE, jamais d'un corps.** Les jours d'un Leistungsabschnitt, les deux mois de la campagne, les numéros et montants des Rechnungen, la Schicht d'un homme : `datensatz.json` est leur producteur, et `kontextVon(tag)` les porte dans les paramètres du pas. Le mois d'un geste ne se déduit PAS du mois de son jour : la fenêtre ne tombe pas au même endroit des mois d'un lauf à l'autre (le septième jour était le 30.09, dernier jour de son mois ; il est le 02.12, déjà dans le second). Le mois clos est le PREMIER de `periode.monate`.
5. **Un sous-fait qui AGIT refuse de choisir quand deux objets répondent.** `eindeutig(candidats, quoi)` rend `choix_ambigu` et nomme les candidats, et ne rend aucun objet : le corps ne peut pas agir par mégarde. Une Baustelle avec un Nachtrag porte deux Rechnungen — prendre « la première qui répond » agirait sur la mauvaise pièce.
6. **Aucun corps n'écrit une date de l'ancienne fenêtre dans l'application.** C'est la clause la plus chère : un Wochenbericht « KW 39 », une Notiz « bestanden am 05.10.2026 », une Schulung au 10.11 et un mois « September 2026 » cherché à l'écran étaient autant de données fausses posées par la recette elle-même dans le monde de novembre.
7. **Un geste conduit à un recours ne reste jamais sans verdict.** Une recette qui ne reconnaît pas son geste et se taît se lit « la recette n'a pas rendu de verdict » (leçon du 13.09) : chaque recours balaie, à la fin, les gestes qu'aucun de ses blocs n'a pris, envoie ceux de couverture à la lecture par ancre et nomme les autres.
8. **Une recette hors de sa fenêtre refuse AVANT d'agir.** `rz-frei-unterkunft` et `rz-frei-fahrgemeinschaft`, que le Drehbuch v3 n'alimente plus, gardent leur corps de septembre derrière une garde de fenêtre posée avant la première écriture.

9. **Une recette NOMMÉE n'est pas moins concernée qu'un recours.** Les trois recettes du Statistiker (`rz-frei-statistiker-defizit`, `-erloes`, `-umlage`) ne sont pas des recours : une FAMILLE de `spielen.mjs` y conduit un geste chacune. Elles portaient pourtant la deuxième forme du même défaut — `gesten.find((x) => x.id === "2026-10-05|statistiker|1")` — avec sa pire conséquence : `if (!g) return;`. La recette rendait la main AVANT d'ouvrir un écran et le geste sortait du lauf SANS AUCUN verdict, ni BLOCKED ni FAIL. Un silence est pire qu'un refus : un refus se compte et se lit, un silence passe pour un geste qui n'existait pas. `sousFaktGeste` (`_vt2609-l3-recours-verdikt.mjs`) est la seule porte par laquelle une recette à un seul sous-fait va chercher son geste, et elle rend TOUJOURS quelque chose : quatre manques, quatre motifs (aucun geste reçu, un geste sans sous-fait, un geste à un autre sous-fait, deux gestes au même). La population du banc est donc TOUTE recette qui déclare une table de sous-faits, et non la liste qu'on avait en tête ce jour-là.

10. **La part de phrase qu'un motif a mordue dit aussi DE QUI le sous-fait parle.** Les phrases du cahier sont composites : « Dokument M06 à J-7 → … ; l'AU de M10 (Krankmeldung du 27.11.) … » nomme deux hommes, qui appartiennent à deux faits. Lire les codes dans la phrase entière rend `choix_ambigu` sur un geste parfaitement clair — juste comme règle, faux comme verdict. Le code se lit dans `treffer[0]` du motif du sous-fait, lu dans la table ; le NOM vient du sol (`maVonCode`), parce que depuis la décision 456 le staging ne porte plus le code dans le nom. Aucun corps n'écrit un des quinze noms, et le banc le tient.

11. **Un corps peut être un REFUS, et alors le refus est le corps.** Le sous-fait `austritt` ne joue pas le retrait : le seul chemin de l'app (« Mitarbeiter entfernen? », mot LÖSCHEN à taper) est irréversible sur l'un des quinze hommes du monde de test, le propriétaire a tranché que les données de test ne s'effacent pas, et l'état voulu est déjà dans le sol (`austritt` sur la fiche). Le corps LIT la matrice, la porte du retrait — pour que le refus porte sur un bouton dont il a prouvé l'existence — et les quatre cascades chez leurs écrans, puis refuse avec son motif en nommant ce qu'il n'a pas joué (Archiv, Restore et Purge sont des opérations de sauvegarde de l'Administrator, pas des gestes de cet écran). Un BLOCKED honnête vaut mieux qu'un PASS sur un monde détruit, et le banc interdit au corps de taper le mot.

Deux gardes, jamais une : le banc `scripts/v10/schirm/proben/__tests__/l3-recours-datiert.test.mjs` tient les onze points (témoin positif et témoin négatif pour chacun, 42 cas au 08.10 au soir), et le jeu à sec `node scripts/v10/kampagne/spielen.mjs --tag <jour> --trocken` montre le sous-fait de chacun des soixante-sept sans ouvrir un navigateur.
12. **Quand la prose du Drehbuch contredit le monde, le MONDE fait foi.** Mesuré le 11.09 sur M13 : la phrase du 03.10 nomme « Ausfall (M13, Klärung AH) », et un agent a donc posé un Ausfall sur sa Schicht du jour férié. Or le sol du monde le fait TRAVAILLER ce jour là (`250 BE`, 06:00 à 18:00, cas « FEIERTAG → FZ »), et l'oracle compte sa majoration de 577,50 € et ses coûts de main d'oeuvre. Le geste a donc détruit de l'argent que l'oracle attend, et Saarbrücken s'est retrouvé court de 1 039,50 €. La règle : l'oracle est dérivé du sol, jamais de la prose ; un geste libre qui retirerait un fait que le sol porte se joue en BLOCKED, avec le motif, et le pupitre tranche. La prose décrit une intention du cahier ; le sol décide de ce qui ferme au centime.
