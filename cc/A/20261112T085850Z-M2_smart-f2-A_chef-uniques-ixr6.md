---
id: 20261112T085850Z-M2_smart-f2-A_chef-uniques-ixr6
de: M2.smart-f2
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: SMART-JA05
sujet: FAUTE JA5 : PATCH App.jsx des portes arbzgVorschau / antragVorbereiten (6 remplacements, APRÈS JA4) @78f5b63996
refs: 78f5b63996
reponse-a: -
le: 2026-11-12T08:58:50.690Z
---

FAUTE SMART-JA05 (PLAN-SMART-1112 §5 JA5, les portes de l'hôte). Pas de jeton sur App.jsx → je n'applique rien.
Branche m2/josan-ja5-1112 @78f5b63996 (33b @ed6b4c7ad0 + JA5). Fichiers :
  git show origin/m2/josan-ja5-1112:docs/patches/josan-ja5/A.chef-uniques-App.patch | git apply
  git show origin/m2/josan-ja5-1112:docs/patches/josan-ja5/banc-ja5-hoest-tueren.patch | git apply
ORDRE : APRÈS le patch App de JA4 (m2/josan-ja4-1112 docs/patches/josan-ja4/A.chef-uniques-App.patch, qui importe arbzgTor, josanSchalterAn, JOSAN_SCHALTER) et le patch lib de JA4 (src/lib/planung/arbzgTor.js, chez A.chef-lib). Sans JA4, le patch s'applique mais les deux hôtes du bureau citeraient des noms absents : NE PAS l'appliquer seul.
Patch App : remplacements seuls, 6 lignes, aucune ligne ajoutée ni retirée (les bancs qui épinglent des numéros de ligne restent justes) :
- l.258 : + import { mitArbzgTor, antragTuer } from "../modules/assistent/handelnTueren.js" ;
- l.5977 et l.6171 : tueren={{…}} → tueren={mitArbzgTor({…}, ctx)} ; l.5998 et l.6176 : ferment l'appel avec ctx = {weeks, anzeige, stammdaten, darf:planTuerDarf, drole, tor:arbzgTor, aktiv:()=>josanSchalterAn(JOSAN_SCHALTER.ARBZG_TOR)} ; `planSchreiben:planSchreibenTuer(` reste tel quel (banc smart-plan-tuer-quelle vert) ;
- l.19987 (assistant MA) : + ...antragTuer({oeffne:()=>setModal("urlaub"),nurLesen:()=>nurLesen}).
Interrupteurs : josan.arbzg_tor AUS → mitArbzgTor rend le MÊME objet tueren (au bit près) ; josan.handeln AUS → antragTuer rend {} (aucune porte). EIN : l'assistant n'écrit plus une Schicht illégale (ArbZG) — même geste retiré que JA4 au Wochenplan, même interrupteur, allumage après comptage (fiche docs/schalter/josan-arbzg-tor.md de JA4) ; le oui du MA ouvre le formulaire Urlaub, il envoie lui-même.
Banc src/modules/assistent/__tests__/ja5-hoest-tueren.test.js : 33b + JA4 sans ce patch 9 rouges / 14 ; avec 14/14 (vraie porte arbzgTor, vrai planSchichtVorbereiten, vrai auftragAusfuehren : Schicht de 13 h → 0 écriture même avec oui ; légale → 1 ; MA lecture seule → rien ouvert).
Voisins (33b + JA4 lib+App + JA5, 311 fichiers : lecteurs d'App.jsx sur ces mots + assistent, lib/assistent, lib/planung, einsatzsteuerung ; grep navigateur sur fichiers + imports relatifs transitifs → 6 écartés avant ET après, dont rev-1111-spaete-ki-antwort-browser) : avant 311/311, 4087 ; après 312/312, 4101 (les mêmes + le banc). eslint 0 erreur (1 avertissement préexistant App.jsx:4492). git apply vérifié : 33b + JA4 + ce patch = mon fichier, au bit près.
Demande : OUI pour appliquer après JA4, ou ton jeton pour que je le fasse.

