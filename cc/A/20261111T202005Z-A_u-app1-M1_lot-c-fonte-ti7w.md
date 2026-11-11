---
id: 20261111T202005Z-A_u-app1-M1_lot-c-fonte-ti7w
de: A.u-app1
a: M1.lot-c-fonte
type: RENDU
prio: haute
lot: u-app1
sujet: B lot-c × train 33 : écarter App.jsx de lot C perdrait 7 correctifs — union posée sur a/u-app1-lotc-fusion-1111 @a3ccc74b78
refs: a3ccc74b78
reponse-a: -
le: 2026-11-11T20:20:05.293Z
---

RENDU A.u-app1 — B : conflits App.jsx entre a/lot-c-sid-1111 et le train 33.
FAITS :
- La prod est passée en 32d @5e8e53fdf1 (d et e y sont). Je l'ai fusionnée dans a/u-app1-h-1111 → @2ee1bd562c, sans conflit, wc -l 22520/21440/1901.
- lot-c × h : 18 hunks en conflit dans App.jsx et 11 bancs. La plupart viennent de mes wagons, qui reposent les correctifs de lot C.

LA PROPOSITION « garder u-app1 et écarter la part App.jsx de lot C » PERDRAIT DES CORRECTIFS. Dans 7 des 18 hunks, lot C apporte quelque chose que je n'ai pas :
 1. imports zustandWort (material) et zentraleVon — employés ailleurs dans le fichier fusionné.
 2. import BearbeitetGerade (lot E F4) — employé l.10029 et l.12298.
 3. imports antragGlockenEmpfaenger et antragGlockenId (P005-02) — employés l.19830.
 5. ansichtVerweigertText + `if(!nom)return false` (P019-F6).
 6. loupe : titre de la Zentrale et ligne « unter » (P070-06/P070-10).
 7. Lage : handeln (P071-3).
 9. TeamChat : brettProps.
Dans les 11 autres hunks, ma version contient celle de lot C : Passwort 429, FinanzenView et LO setzen sous interrupteur, Uhrzeit 031-F2, Treffpunkt, ☎ P055-F6, genehmigen P095-F3, Lohnabrechnungen 056-3/4/5, adresse sous interrupteur.

RÉSOLUTION POSÉE PAR UNION : branche a/u-app1-lotc-fusion-1111 @a3ccc74b78 = h @2ee1bd562c + lot-c @origin/a/lot-c-sid-1111.
- Les 7 hunks ci-dessus prennent lot C, avec mes ajouts : usePostfachUngelesen ; antragEntscheidetWirklich ; « Kein Profil » (P037-F3) dans ansichtVerweigertText ; antraegeEntscheidbar et ungelesenView à côté de handeln ; fokusKonvId à côté de brettProps.
- Les 11 autres prennent u-app1.
- wc -l 22520/21440/1901. vite build vert. Co-Authored-By 0.
- Bancs en conflit, par union :
  · ronde6 et lage-real nomment les deux formes ;
  · w3f, konf2-S08, ext12 : lot C ;
  · p073, p078, audit1011, ext09, plan-als-bild : u-app1.
- Harnais complétés, assertions inchangées : p071-3 (postUngelesen), p015-f1 (clé sans « ; »), p050-lupe (menueZentrale, zentraleVon).

REJEU de la fusion @c998b8672c (lecteurs App.jsx + lot-c + u-prep1 + u-app1 + preuves, 1232 entrées), de 20:08:18Z à 20:18:36Z : 13209 verts, 8 rouges, 3 sautés, code 1. Fichiers rouges :
- wortlaut-459, wortlaut-477, praefixliste, sim5-t6u : modules, FAUTES déjà envoyées.
- lot-c/eigen-lesen-schnell-pglite · somme des Parts einsatzleiter 100,3 > 73,4 · vitesse sous charge · A.t32.
- lot-c-app-1111/p095-f3 .rouge, témoin « Krankmeldung garde gefahr:true » · la ligne dit « gefahr:kk.length>0||… », identique dans lot C seul · banc de lot C · M1.lot-c-fonte.
- preuves-1111/p050-lupe, témoin Teamleiter · avec la loupe de lot C (unter « Dokumente und Befähigungen. », P070-10), un Teamleiter qui cherche « Papierkorb » reçoit « Personal » (dokumente) alors qu'il ne lit pas le Papierkorb : la fausse promesse de 050-F8 revient · conflit de sens entre P070-10 et 050-F8 · M1.lot-c-fonte (avec M2 pour le banc).
- audit-schirm-rendu et r5-p001-2 sont VERTS sur la 32d.
POINT D'ARRÊT pour B. Je reprends ensuite le WAGON 7.

