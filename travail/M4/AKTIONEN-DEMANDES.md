# Demandes de lignes pour src/modules/verlauf/aktionen.js (écrivain unique : M4 VERLAUF)
| train | item | porteur | clé | libellé | posé @commit |
|---|---|---|---|---|---|
| 41 | P3 P82 | M3.ln-b | auditmappe_rahmen | "Rahmen der Audit-Mappe festgelegt" (après auditmappe_wiederhergestellt ; source m2/audit-parcours-2-1111 @6f766ad568) | — |
| 40 | P3 P33 | M3.ma-b | nachweis_entfernt | Qualifikationsnachweis gelöscht | — (source 84d6e82f12, AKTION_LABEL, 2 lignes : commentaire + clé) |
| 41 | P3 P55 | M3.ma-a | antrag_zurueckgezogen | "Antrag vom Mitarbeiter zurückgezogen" (commentaire « K3-MA-AU-2 · 02-M1 : der MA zieht seinen offenen Antrag zurück » ; source fix/k3-ma-antraege @f46eb0af62) | — |
| 40 | P3 P21 | M3.plan-a | kasten_neu_zugeordnet | "Kästen nach Duplikat neu zugeordnet" (AKTION_LABEL, après kasten_dupliziert ; commentaire « FAUTE-A2-plan-14 (AUS planung:duplikat_neu_zuordnen) » ; source m2/a2-plan-14-1113 @117606bb42) | — |
| 41 | P1 P36 | M3.paiea39 | urlaubkuerzung_entschieden | "Kürzung des Urlaubsanspruchs entschieden" (après vertragsart_geaendert, sur la ligne du gel qui porte déjà vertragsverlauf_nachgetragen ; source m3/b5-entscheidung-39-1113 @704907f1ed, commit fbbcb2d95d) | — |
| 41 | P1 P36 | M3.paiea39 | urlaubkuerzung_zurueckgenommen | "Entscheidung zur Urlaubskürzung zurückgenommen" (même ligne, même source ; écrites par lohn/urlaubKuerzungRepository.js) | — |
| 41 | GF-21 (K23.7) | M2.s-maplan37 | befund_wiederkehrend | "Befund kehrt wieder (dritte Meldung)" (commentaire « QCM K23.7 — der dritte gleiche Befund in 28 Tagen » ; source feat/qcm-g1 @48a53638f6, aktionen.js l.685-686 ; absent de la prod @86cba9abef ; à poser quand GF-21 entre, derrière AUS koordination:befund_wiederkehr) | — |
| 41 | MT-06 | M1.ba-22 | material_stammdaten_gesaet | "Material-Stammdaten in den Bestand übernommen" (commentaire « LOT D3 — le semis du catalogue a sa porte, et il se dit » ; source l4c-d3 @013b50b65a ; absent de la prod @86cba9abef et du candidat gel 39 @e80fdb44ef ; écrit par material/stammdaten.js#stammdatenSaen) | — |
