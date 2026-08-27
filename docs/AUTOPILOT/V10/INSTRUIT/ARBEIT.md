# DOSSIER INSTRUIT · KONSTAT K-0039 — compile le 2026-08-27 21:58

L'entree du registre, verbatim :

    {"id":"K-0039","am":"2026-08-27T21:54:45.139Z","art":"konstat","defekt":"n378","schluessel":"n378|un-export-du-lohn-ne-laisse-aucune-trace-au-verlauf","revier":"R01","was":"UN EXPORT DU LOHN-MONAT NE LAISSE AUCUNE TRACE AU VERLAUF (WER HAT WAS GETAN), CONTRAIREMENT A LA PROMESSE DE A13 (\"chaque export laisse qui et quand\"). Les quatre fonctions d'export de LOHN-MONAT — AUTOMATISCH (LohnBereich.jsx : csv(), datev(), pdf(), excel()) n'appellent jamais logEreignis — seuls les REGLAGES (Grundlohn, Zusatz, Konditionen) passent par le witness spur()/journal(). Un export CSV ou DATEV, qui quitte l'app vers le Steuerberater, ne laisse donc ni QUI l'a demande ni QUAND, alors que A13 le promet nommement pour les exports au meme titre que pour les reglages.","beweis":"MESURE EN PRODUCTION, sonde SCHIRM committee (scripts/v10/schirm/proben/lohn-verlauf-temoin.schirm.mjs, volet 2), rejouee deux fois de suite : VERT, VERT (15/15 les deux fois — l'assertion est ECRITE pour rester verte, la mesure documente le vide plutot que de le faire echouer, cf n°158 sur les colonnes voulues vides). Geste : clic sur le bouton CSV de LOHN-MONAT — AUTOMATISCH (P-R01-* et T4-MA-STORNO en session), puis lecture du Verlauf filtre sur le domaine «lohn», recherche vide (tout l'historique du domaine) : aucune entree dont l'aktion contient export/csv/datev, sur l'echantillon lu. Sonde 100% lecture plus un export reel et inoffensif (doctrine A7 : un export est une lecture en memoire, aucune ecriture).","portee":"AFFICHAGE/TRACABILITE SEULE — aucun euro, aucun droit touche : les CINQ portes d'export (TEST53) fonctionnent et exportent les bons chiffres, seul le JOURNAL ne les voit pas. Impact reel : en cas de litige ou d'audit (qui a envoye tel DATEV au Steuerberater, et quand), le Verlauf ne peut pas repondre — seul le fichier lui-meme (s'il a ete conserve hors de l'app) porte une date. N'affecte QUE la tracabilite des cinq boutons d'export du module Lohn ; les reglages de paie (Grundlohn, Zusatz, Konditionen — hors la grille Absenzen&Lohn, deja connue muette via n°371/K-0030) restent temoins.","behoben":"AUCUN — non joue par ce tick (mandat de mesure, contrat geste 4). Piste pour le tick de jugement : un logEreignis({domaene:\"lohn\", aktion:\"export csv\"|\"export datev\"|\"export pdf\"|\"export excel\", ref:{mois}}) a la fin de chacune des quatre fonctions d'export de LohnBereich.jsx — meme mecanique que spur(), sans toucher aux valeurs exportees."}

(aucune clause citee par l'entree)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    (rien retrouve par la clef metier — ce qui n'est pas une preuve
     d'absence : la clef peut nommer le fait autrement qu'eux.)

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "n378|un-export-du-lohn-ne-laisse-aucune-trace-au-verlauf".
