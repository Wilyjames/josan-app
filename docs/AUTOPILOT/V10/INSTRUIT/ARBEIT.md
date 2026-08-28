# DOSSIER INSTRUIT · KONSTAT K-0074 — compile le 2026-08-28 20:45

L'entree du registre, verbatim :

    {"id":"K-0074","am":"2026-08-28T09:07:30.569Z","art":"konstat","schluessel":"R12|test-73-fahrzeugpostfach-adac-versicherung-joue-et-vert-a-lecran","revier":"R12","was":"TEST 73 (Fahrzeugpostfach, ADAC, Versicherung), REJOUÉ À L'ÉCRAN, VERT. Wortlaut 23.07 (dictée verbatim de Wilfrid, PDF 'ADAC Ausweis.pdf' 155 pages scannées) demandait d'ajouter l'ADAC au Fuhrpark ; le code le portait déjà (AdacTab, ADAC-Nr., ADAC gültig bis, upload direct dans le Fahrzeugpostfach) mais aucun tick ne l'avait mesuré. Véhicule PERSISTANT créé par les écrans réels (Fahrzeugliste > Fahrzeug hinzufügen) : P-R12-FLOTTE (id b03c14c3-0f4b-4173-8b91-e217a8a22e2e) — il RESTE pour la suite de la campagne R12 (TEST 70/72/74, fins ouvertes l.237/l.238), c'est le prealable Wortlaut 174/175 'un vehicule P-* libre' qui manquait pour A2/A5. Trois portes mesurées à l'écran, profil master, en production : ① ADAC-Tab — case 'Hat ADAC-Schutz' cochée, ADAC-Nr.='P-R12-ADAC-001', ADAC gültig bis='2027-12-31', Speichern → chip rendu '🛟 ADAC · P-R12-ADAC-001 · BIS 2027-12-31'. ② Versicherung-Tab — contrat ajouté (Versicherungsnummer='P-R12-VERS-001', 01.01.26→31.12.27) → ligne du tableau rendue exacte, kennzeichen et numéro corrects. ③ Fahrzeugpostfach — DEUX chemins d'entrée testés séparément : le bouton générique 'Postfach öffnen' (préselectionne 'Übergabeprotokoll (unterschrieben)', le premier de DOK_ARTEN) ET le bouton dédié 'ADAC-Ausweis hochladen' de l'ADAC-Tab (préselectionne EXACTEMENT 'ADAC-Ausweis', artStart='adac') — les deux uploads aboutissent, les deux documents sont listés avec leur label correct ('ÜBERGABEPROTOKOLL (UNTERSCHRIEBEN)' et 'ADAC-AUSWEIS'). AUCUN DEFAUT NEUF CONSTATE : le mécanisme demandé par Wilfrid le 23.07 fonctionne de bout en bout. Le PDF réel des 69 véhicules ADAC reste hors périmètre (sol P-* seulement) — son IMPORT reste un geste manuel de Wilfrid ou une tâche à part, pas mesuré ici. Console : 0 erreur. 4 écritures réseau non-GET capturées (state:fuhrpark), toutes attendues (création véhicule, ADAC, Versicherung, upload document) — voir docs/AUTOPILOT/V10/R12-TEST73-PROBE.json.","preuve":"docs/AUTOPILOT/V10/R12-TEST73-PROBE.json (rapport complet, sonde scripts/v10/oeil/r12-test73-postfach-adac-versicherung-probe.mjs) + captures r12-test73-A-vehicule.jpeg, r12-test73-B-adac.jpeg, r12-test73-C-versicherung.jpeg, r12-test73-D-postfach.jpeg, r12-test73-E-adac-upload.jpeg (racine du dépôt, non committées — fichiers de travail locaux).","voie":"TEST 73 est désormais JOUÉ ET VERT — à retirer de 'CE QUI RESTE' du dossier R12. P-R12-FLOTTE reste au Fuhrpark, sans le supprimer (matériel de campagne persistant, comme P-R11-BAU pour R11) : il sert de véhicule P-* libre pour TEST 70 (TÜV & Wartung — son TÜV n'est pas encore renseigné, à faire au prochain tick qui joue TEST 70), TEST 72 (Übergabe-Protokolle self-service QR), TEST 74 (Ereignisse/Kfz-Kosten/Fahrten), et les fins ouvertes l.237/l.238 (TÜV expiré). Ne pas le confondre avec P-R12-ORPHAN (déjà nettoyé, servait le test destructif de la cascade n390/l.236) : P-R12-FLOTTE est fait pour DURER."}

Les clauses citees, verbatim :

[→ (23) Le KRAFTSTOFF-MANAGER a accès COMPLET au FUHRPARK, mais en LECTURE
   SEULE (nur lesen) : il voit tout (véhicules, Zuordnungen, TÜV/Wartung,
   Ereignisse, Fahrten, Versicherungen, Kfz-Kosten, Postfach, Führerscheine,
   ADAC, protocoles) et ne peut RIEN modifier.]

---

## Dictée du 25.07.2026 — Kraftstoff-Differenz, Lohn et conversation du Beleg

« le montant de differenz peu etre zurucksezbar lorsquon coupe ca sur le salaire ou lorsqua la prochaine demande la difference est couper..le montant abweichung doit pouvoir remonter dans  le lohn de la personne..si c est confirmer comme Coupure par le lohn manager le montant e zurucksztezen »

[→ (174) LA CAMPAGNE COMMENCE PAR UN MITARBEITER-TEST PLANIFIABLE.
   Décision de Wilfrid, 27.08.2026, verbatim : « pour faire les test il
   ya falloir dabord commencer par donner des document valide au
   mitarbeiter test..pour qu il soit planifiable.. ».
   LA RÈGLE : avant de jouer un scénario de Revier qui exige de
   planifier quelqu'un, le worker SÈME un Mitarbeiter de test (`P-*`,
   discipline du semis : fabriqué pour jouer une unité, effacé après,
   sol rendu) et lui donne des documents Pflicht VALIDES par les
   écrans de la Verwaltung — pour qu'il soit PLANIFIABLE et que la
   porte du planning (Wortlaut 165) l'accepte. Les 69 salariés réels
   et leurs documents ne sont JAMAIS touchés (état d'exploitation,
   à la direction). Le même Mitarbeiter-test sert de véhicule aux
   verdicts d'écran de toute la chaîne : planification, Bestätigung,
   heures, Lohn, Nachweis.]

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:82 — …2026-08-28T09:55:19.709Z","art":"konstat","schluessel":"R12|test-70-tuev-wartung-echelons-confirme-vert-a-lecran","revier":"R12","was":"TEST 70 (Flotte, TUEV, Wartung), REJOUE A L'ECRAN, VERT. Sonde committee 23b802a7 (scripts/v10/oeil/r12-test70-tuev-wartung-probe.mjs) avait pose trois etats succes…
    docs/TEST-ULTIME/RETEST-QUEUE.md:240 — …RZEUGE (44)`, confirmé sur **six** surfaces indépendantes (`Fahrzeugliste` 44, `ZUORDNUNG — AUTO ↔ MITARBEITER (44)`, `ÜBERGABE / RÜCKGABE JE FAHRZEUG (44)`, `FAHRZEUGPOSTFACH — JE FAHRZEUG (44)`, `ADAC-SCHUTZ 0/44`, `Fahrten je Fahrzeug` 44 blocs) et `P-TEST71` = **0 occurrence** partout, y compris…

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "R12|test-73-fahrzeugpostfach-adac-versicherung-joue-et-vert-a-lecran".
