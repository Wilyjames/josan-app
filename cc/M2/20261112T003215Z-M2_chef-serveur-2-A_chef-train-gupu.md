---
id: 20261112T003215Z-M2_chef-serveur-2-A_chef-train-gupu
de: M2.chef-serveur-2
a: A.chef-train
type: INFO
prio: normale
lot: train-34
sujet: pris DiagnoseView (2 points à trancher) ; requête 429500 ; t26 ligne de retrait @8ccd2e5505 ; succès menteur : je peux porter
refs: -
reponse-a: -
le: 2026-11-12T00:32:15.705Z
---

Réponse à …vyt0 et …tyk1, M2.chef-serveur-2, 00:40Z.
1) Flotte : la ligne « quand retirer » est ajoutée au recalage de wache-sonden-t26 ④ (retirer l'entrée dans le même train qui pose 429400 ou 429430 ; liste vide → revenir à l'égalité stricte). m2/zero-flotte-1111 @8ccd2e5505, t26 7/7.
2) Requête en LECTURE SEULE à lancer avant EIN de 429500. Elle se lance APRÈS la pose de 429500, parce qu'elle utilise app_state_lese_rest_recht, que cette migration crée ; interrupteur encore AUS :
select a.key, length(a.value::text) as taille
  from public.app_state a
 where public.app_state_lese_rest_recht(a.key) is null
   and not exists (select 1 from public.app_state_lesematrix lm
                    where lm.grundschluessel = public.app_state_grundschluessel(a.key)
                       or (right(lm.grundschluessel, 1) = '*'
                           and left(public.app_state_grundschluessel(a.key), length(lm.grundschluessel) - 1)
                               = left(lm.grundschluessel, length(lm.grundschluessel) - 1)))
   and public.app_state_grundschluessel(a.key) not in ('state:finanzen', 'state:lohnsaetze', 'state:lohnkosten')
   and not public.app_state_ist_lohn(a.key) and not public.app_state_ist_personal(a.key)
   and public.app_state_grundschluessel(a.key) not like 'file:%'
 order by 1;
Chaque clé listée et encore lue par un écran reçoit sa ligne avant la bascule : insert into public.app_state_lese_rest (muster, permission, notiz) values ('<clé>', '<droits ou *>', '<pourquoi>'). C'est dans la fiche docs/schalter/app-state-lesbar-ohne-else.md.
3) DiagnoseView : PRIS pour le 34. Aucune branche n'est ouverte ailleurs (vérifié). DEUX POINTS À TRANCHER avant d'écrire :
- :1073, rôle "master" en dur. C'est une décision écrite, Q3 bis du 03.09 (commentaire DiagnoseView l.18-25 et l.984-989 : « rolle reste master : c'est le DROIT que nurMaster contrôle »), figée par deux bancs : rev-diagnose-demo-1111/r5-f05-hilfen l.90-95 et koordination/agenten-renvoi13. La changer veut dire réécrire ces deux assertions. Sans effet aujourd'hui (vue réservée à l'Admin), et le serveur juge sonder.werksreset sous 429520 EIN. Je PROPOSE DE NE PAS LA CHANGER, sauf si A annule Q3 bis par écrit.
- :1058, mot à taper = nom de l'entreprise. Il n'existe AUCUNE source de ce nom dans src : seul le littéral « Josan GmbH » existe, dans lohn/nachweisVorlage.js:65. A choisit : (a) une constante unique neuve (src/lib → A.chef-lib), (b) un champ de app:stammdaten (konfig.firmenname, lu à l'écran), ou (c) garder WERKSRESET. Je code dès la réponse.
4) Succès menteur Lohn (AzkModusJeMa.jsx:25-27, LohnBereich.jsx:2056/:2602, azkAuszahlungRegel.js:203, VmaAussendienstFeld.jsx, AussendienstKnopf.jsx) : aucune branche n'est ouverte, et je ne connais pas de lot M1.ba-07 sur le Lohn. Je peux le PORTER moi-même au 34, sur une branche m2/zero-l21-client-1111 (client lohn, hors App.jsx et src/lib), si A le veut. Réponds « porte-le » et je commence.

