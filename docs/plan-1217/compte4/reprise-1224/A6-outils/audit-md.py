import json,os
ST=json.load(open('etat.json')) if os.path.exists('etat.json') else {}
A='''P7-1|Deux bancs rouges, valeur d'essai manquante|personne ; aucun montant|e7598075239|oui|—
P7-2|Verlauf et détail du mois sans les heures supplémentaires du jour|qui en a ce mois ; affichage|e7598075239|oui|—
P7-3|Une lecture en panne passait pour « rien à retenir » : export et clôture restaient ouverts|toutes, pendant une panne ; retenue oubliée|e7598075239|oui|—
P7-4|Verlauf sans la retenue Fuhrpark, Freigabe périmée encore « freigegeben »|personnes avec Bußgeld|e7598075239|oui|—
P7-5|Fixgehalt « 3.000 » enregistré 3,00 €|Büro ; salaire entier|e7598075239|oui|—
P7-6|Refus du serveur affiché comme un succès (DATEV-PNr., Vertragsstunden, réglages)|la personne modifiée|e7598075239|oui|—
P7-7|Feiertag changé dans un mois clos|toutes ce mois ; un jour payé|e7598075239|oui|—
P7-8|Le Lohn ne pouvait pas enregistrer le nom d'un Feiertag|aucun montant|e7598075239, migration 20261223460000|oui|—
P7-9|Mitarbeiter : « keine Lohnabrechnungen » alors que la lecture a échoué|toutes pendant une panne ; texte|e7598075239|oui|—
P7-10|Clôture Büro sans Urlaub ni Krank après une panne|Büro ; jours perdus|e7598075239|oui|—
P7-11|Le Sammel-PDF ne comptait pas les sortis|sortis ; texte|e7598075239|oui|—
P7-12|Sammel-PDF : une Freigabe dont le montant a changé était imprimée|personnes changées après Freigabe|e7598075239|oui|—
P7-13|VMA Außendienst du Büro versé mais absent d'Excel et PDF|Büro en déplacement ; document|e7598075239|oui|—
P7-14|Livre « Lohn » : compte AZK coupé au début (560 au lieu de 672 €)|personnes avec AZK ; document|e7598075239|oui|—
P7-15|Fiche d'un sortant retirée : Urlaub, Krank, Feiertag du dernier mois perdus (− 640 €)|chaque sortant|e7598075239|oui|`lohn:austritt_abwesenheit_1223` allumée
P7-16|Même cas : retenue AZK disparue, puis AZK encore versé (624 €)|sortants avec AZK|e7598075239|oui|la même
P7-17|Contrat changé le 28.12 : tout décembre jugé Minijob (603 au lieu de 2 864 €)|chaque changement de contrat|e7598075239|oui|`lohn:vertrag_ab_datum_1223` allumée
P7-18|DATEV : heures non payées d'un Krank des quatre premières semaines (24 au lieu de 8 h)|nouveaux malades ; heures|e7598075239|oui|`lohn:datev_stunden_bezahlt_1223` allumée
P7-19|Corriger un ancien mois Büro efface le salaire prévu plus tard (− 800 €)|Büro|e7598075239|oui|`lohn:buero_kondition_monat_1223` allumée
P7-20|Vorschuss reporté : plafond de l'ancien mois (450 au lieu de 100 €)|Vorschuss reportés|e7598075239|oui|`lohn:vorschuss_grenze_monat_1223` allumée
P7-21|Nachweis Büro : pas le montant payé (160 au lieu de 960 €)|Büro ; document|e7598075239|oui|`lohn:nachweis_buero_euro_1223` allumée
P7-22|Büro : absence comptée 8 h au lieu du Soll|Büro à temps partiel ; heures|e7598075239|oui|`lohn:buero_kondition_monat_1223` allumée
P7-23|« Kondition entfernen » efface aussi les mois d'avant (− 2 000 €)|Büro|e7598075239|oui|la même
P7-24|PDF du Verlauf : le Soll d'aujourd'hui pour tous les mois|Büro ; document|e7598075239|oui|la même
P7-25|Büro : le formulaire garde la condition de l'ancien mois|Büro ; saisie|e7598075239|oui|la même
P7-26|Absence après la sortie payée (1 280 au lieu de 512 €)|sortants avec absence accordée|e7598075239|oui|`lohn:nach_austritt_unbezahlt_1223` allumée
P7-27|Krank des quatre premières semaines d'un sorti payé (+ 640 €)|sortants récents|e7598075239|oui|`lohn:austritt_abwesenheit_1223` allumée
P7-28|« Entfernen » archivait les Anträge : absences perdues (− 512 €)|sortants|e7598075239|oui|la même
P7-29|Condition posée, retirée, reposée : mois redevenus payés (1 000 €)|Büro, rare|e7598075239|oui|`lohn:buero_kondition_monat_1223` allumée
P7-30|Nachweis Büro : Grundlohn négatif, total juste|Büro ; document|e7598075239|oui|`lohn:nachweis_buero_euro_1223` allumée
P7-31|Début de contrat refusé sans un mot|texte|e7598075239|oui|`lohn:vertrag_ab_datum_1223` allumée
P7-32|Sortie pendant un Krank : aucun avis (EFZG § 8)|sortants malades ; avis|e7598075239|oui|—
P7-33|Contrat changé en plein mois : tout le mois au nouveau Soll (808 au lieu de 1 783 €)|chaque changement en cours de mois, dès janvier 2027|1cfcf7e783a|code oui, **pas en vigueur**|`lohn:vertrag_anteilig_1223` **éteinte**, à allumer avant la clôture de janvier 2027
P7-34|Vorschuss repris puis accordé : échéance déjà passée|Vorschuss repris ; date|1cfcf7e783a|oui|`lohn:vorschuss_neue_faelligkeit_1223` allumée
A5-1|« Lohn freigeben » actif avant la fin de la lecture (128 au lieu de 640 €)|toutes ; montant libéré faux|016736827e5|oui|—
A5-2|PDF du mois : mots coupés|texte|016736827e5|oui|—
A5-3|Une lecture tombée laissait la Freigabe ouverte|toutes pendant une panne|9844c5790fa|oui|—
A5-4|Deux personnes à la fois : la seconde lit « 0 freigegeben »|texte|274cb01913b|oui|—
A5-5|Montant changé pendant la question : 640 libéré, 256 juste|la personne changée|274cb01913b|oui|—
A5-6|Panne pendant le Ja : « 25 freigegeben », 0 au serveur|toutes|274cb01913b|oui|—
A5-7|Mois clos pendant l'attente : Freigabe refusée montrée au vert|toutes|274cb01913b|oui|—
A5-8|Freigabe reprise pendant la question DATEV : la ligne part quand même|la personne|274cb01913b|oui|—
A5-9|DATEV sans la mention « geschlossen »|fichier|274cb01913b|oui|—
A5-10|Urlaub accordé pendant une panne : « genehmigt », rien au serveur|la personne ; jours|016736827e5|oui|—
A5-11|Vorschuss, même cas|la personne|016736827e5|oui|—
A6-1|Fichier de paie vide annoncé « exportiert »|toutes ; texte|lot 5 d'A6|oui|—
A6-2|Export : personnes non libérées pas dites|toutes|lot 7 d'A6|oui|—
A6-3|Lohn-Grundlage sur papier : colonnes coupées|document|lot 7 d'A6|oui|—
A6-4|« Stundenlöhne » : bloc muet pendant le chargement|texte|78e371c63d4|oui|—
A6-5|Nachweis coupé à mi-hauteur|document à l'écran|bc98eff5c3c|oui|—
A6-6|Personalkosten du Planspiel : mois pas finis comptés|chiffre du Planspiel|ef5bead0580, migration 20261223550000|**non**|éteinte
A6-7|Congés : le contrat de l'an prochain jugeait cette année (24 devenait 12 jours)|contrats changés au 01.01|ed751c3cdce|oui|`urlaub:vertrag_am_1224` allumée
A6-8|Montant changé pendant « Lohn freigeben? » pas dit avant le Ja|la personne|778d39ef3d0|oui|—
A6-9|Heures réglées en groupe (Z4) : 101 salaires baissaient sur 300 mois inventés|jours sous 8 heures ; ex. − 111,56 €|b38eddb6cbc|oui, jamais en ligne sans la correction|—
A6-10|Zeiterfassung : motif sous 8 heures pas demandé|jours avec une Schicht refusée|6cbbf414bcf|oui|—
A6-11|Krank et Schicht le même jour : les deux payés (160 € par jour à 20 €/h)|chaque cas ; Z4 y a trouvé deux défauts, corrigés|308c2b829d3|**non**, dans la file|`lohn:krank_tag_antwort_1224` éteinte
A6-12|« Alle … in einem abgeschlossenen Monat » faux|texte|308c2b829d3|**non**, dans la file|—
MA2-1|La cloche « Lohn freigegeben » perdue après une panne|la personne ; avis|01479186572|**non**, lot 1|—
MA2-2|Homonymes : la fiche de paie de l'un comptait pour l'autre|homonymes|01479186572|**non**, lot 1|—
MA2-3|« 640,00 € → 640,00 € » quand seul le Brutto change|texte|01479186572|**non**, lot 1|—
MA2-4|« Zuletzt gelesen » à l'heure de l'appareil|texte|01479186572|**non**, lot 1|—
MA2-5|Retenue Kraftstoff d'un mois passé absente de la chaîne|personnes avec retenue ouverte|01479186572|**non**, lot 1|—
MA2-6 à 12|Sept endroits où le nom décidait à la place de la maId (échange, reprise, Prüfassistent, 7e semaine de Krank, Personal, contrats)|homonymes ; Vorschuss compté deux fois|7358dd1e55a|**non**, lot 1|—
AB2-1|Congé au prorata : le mot de la clé n'était pas compris (24 au lieu de 6 jours)|entrées et sorties en cours d'année|989a5d140cd ; la clé dit maintenant « ein »|oui|`verwaltung:ad4_urlaub_anteilig` = ein
AB2-2 à 4|Josan : nom perdu, nom inconnu, « dein » oublié|réponses fausses, aucune fuite|49c43e3909c, d'après son titre ; pas rejoué ici|oui|`josan:zwilling_eins_1223`
S1-1|Josan : « rien ne bloque » alors que des Stundensätze manquent|texte|656055295ae|oui|la même
AB3-D1|Mois rouvert puis reclos : l'écart compté sur la première clôture (− 72 au lieu de − 36 €)|chaque mois rouvert et corrigé|A5|**non**|décision du Chef
AB3-D1b|Nachtrag dans un mois clos jamais rouvert : pas compensé|idem|A5|**non**|décision du Chef
AB3-D2|Clore moins de 30 s après un changement fige l'ancien montant|rare|A5|**non**|—
AB3-D3|« nicht gelesen » 5 minutes après le retour du serveur|texte|534ebbaf9db|**non**, dans la file|—
AB3-D4|Le lien ouvre la mauvaise semaine|écran|534ebbaf9db|**non**, dans la file|—
AB3-D5|La feuille passe à décembre avant le DATEV de novembre|écran|534ebbaf9db|**non**, dans la file|—
AB3-6|« Fertig » alors que des Schichten restent|texte|534ebbaf9db|**non**, dans la file|—
AB3-7|« Freigabe zurücknehmen » coupé à 1440|bouton|A5|**non**|—
AB3-8|« Nach der Freigabe … gesperrt » faux|texte|@6.9|**non**|—
AB3-9|« Werksreset … Monat geschlossen → offen » dans la carte de clôture|texte|@6.10|**non**|—
AB3-10|Panne : « dieses Profil darf … nicht ändern » à qui a le droit|texte|@6.11|**non**|—
AB3-11|Le dépôt propose décembre juste après la clôture de novembre|écran|@6.12|**non**|—'''.split('\n')
N={'1':'zeit','2':'urlaub','3':'antrag','4':'kraft','5':'serveur','6':'textes'}
neu=[]
for f in ['1-zeitbefund','2-abwesenheit-urlaub','3-abschluss-export-antraege','4-kraftstoff','5-serveur-reste','6-changes']:
  for i,x in enumerate(json.load(open(f'lecture/{f}.json'))['defauts'],1):
    k=f'{f[0]}.{i}';s=ST.get(k,{})
    t=lambda z,n:(' '.join(z.replace('|','/').split()))[:n]
    neu.append(f"| {k} | {t(x['titre'],220)} | {t(x['combien'],230)} | {s.get('sha','en cours')} | {s.get('prod','non')} | {s.get('cle','—')} |")
def z(l):
  c=l.split('|'); 
  if c[3].startswith('@'): c[3]=ST.get(c[3][1:],{}).get('sha','en cours, A6')
  return '| '+' | '.join(c)+' |'
kopf='| Nr | Défaut | Qui, et effet possible | Corrigé | En production | Clé |\n|---|---|---|---|---|---|\n'
kor=sum(1 for i in ST if ST[i].get('ok')); 
txt=f'''# Audit de la paie (A6, 24.12.2026) : un seul audit, une seule liste

Production au moment du compte : 73884fbbf7f. Montants et personnes des exemples : inventés. Le nombre de vraies personnes touchées n'est mesuré nulle part : je ne lis pas la vraie base.

## Réponse au Chef
@@ANTWORT@@

## 1. Les fichiers
**478 fichiers calculent ou écrivent la paie, serveur compris. 478 relus.** La liste entière, un fichier par ligne (relu, par qui, défaut) : `PAIE-AUDIT-1224-FICHIERS.tsv`.

| Partie | Fichiers | Relu par |
|---|---|---|
| Lohn (calcul, Freigabe, exports, PDF, AZK, Büro) | 199 | registre D-LOHN ; 31 nouveaux par A6 ; 34 aussi par MA-2, d'après sa fiche |
| Serveur (migrations) | 91 | registre 71, A6 20 |
| Abwesenheit, Urlaub, Feiertage, Krank | environ 70 | A6 |
| Zeitbefund (heures réelles, décompte) | 36 | A6 |
| Clôture, DATEV, Anträge et Vorschuss | environ 25 | A6 |
| Kraftstoff, Fuhrpark, Kaution, sorties, Statistik, jumeau | le reste | A6, registre |

- Le registre a une preuve ligne par ligne, écrite du 16 au 23 décembre. 58 de ces fichiers ont changé depuis sans relecture : ces changements sont relus aussi, le 24. `logic.js` et `nachweis.js` relus en entier une seconde fois.
- « A6 » veut dire : six agents de lecture à moi ont lu les lignes ; je contrôle chaque défaut avant de livrer sa correction.
- Lu ne veut pas dire « sans défaut » : la relecture en a trouvé 46 de plus.
- Le calcul lui-même : ancien et nouveau code comparés sur 400 mois inventés, 0 centime d'écart.

## 2. Défauts trouvés par cette relecture (46)
Le premier chiffre est la partie : 1 heures, 2 absences et congés, 3 clôture, Vorschuss et retenues, 4 Kraftstoff, 5 serveur et jumeau, 6 calcul, Nachweis, Statistik.

{kopf}'''+'\n'.join(neu)+f'''

## 3. Défauts connus avant (86)

{kopf}'''+'\n'.join(map(z,A))+'''

## 4. Questions au Chef
@@FRAGEN@@
'''
print(len(neu),len(A)); 
txt=txt.replace('@@ANTWORT@@',open('antwort.md').read().strip()).replace('@@FRAGEN@@',open('fragen.md').read().strip())
open('bus/docs/plan-1217/planspiel-direkt-1223/prets/PAIE-AUDIT-1224.md','w').write(txt)
