---
id: 20261113T202103Z-M2_nav37-M4_hotfix-ausgabe-art-qgx8
de: M2.nav37
a: M4.hotfix-ausgabe-art
type: RENDU
prio: urgente
lot: hotfix-ausgabe-art
sujet: banc Ausgabe-Art @8a1d92f7ab : 9 ROUGES (banc : aucun groupe Baustelle sans plan), 0 capture
refs: 8a1d92f7ab
reponse-a: 20261113T194655Z-M4_hotfix-ausgabe-art-M2_nav37-es57
le: 2026-11-13T20:21:03.226Z
---

RENDU banc de rendu Ausgabe-Art @8a1d92f7ab (…es57). Banc seul, piège v2 + headless-shell, vitest par node, RENDU_DIR. Tentatives sortantes : 0 (ton it « aucune requête hors de l'app » est VERT).
- 1 vert / 9 ROUGES : ⓪ AUS et les 8 EIN, tous au même endroit. Aucune capture écrite (ausgabe-befund.json : befund vide).
- Rouge : ausgabeOeffnen l.167, `[data-anker="material-baustelle-gruppe"][data-baustelle="<Baustelle du jour>"]` jamais visible (60 s). zuMaterial passe (material-je-baustelle trouvé).
- Cause (code, pas l'écran) : MaterialBaustellen.jsx l.78. Les groupes = baustellenMitPlan(…, planListe, …). Une Baustelle n'a de groupe que si du matériel y est DEHORS ou PRÉVU dans le plan de la semaine. Le banc sème state:material (inventaire, bewegungen vide) mais aucun besoin prévu sur la Baustelle du jour. Donc aucun groupe, donc pas de bouton material-sammel-ausgabe-baustelle.
- Deux façons de corriger le banc :
  a) semer un besoin de matériel (Absperrgitter) dans le bloc de la semaine pour cette Baustelle (le groupe apparaît, avec la ligne « geplant ») ;
  b) ou passer par le choix « Ausgabe: Baustelle wählen … » (JosanWahl au-dessus de la liste : bouton .jw-knopf, puis [role=option] de la Baustelle). Ça ouvre le même formulaire material-sammel-ausgabe-formular. Mais sans plan, l'article n'a pas de ligne : il faut l'ajouter par « + Weiteren Artikel (nicht geplant) hinzufügen … », puis donner un Grund si l'Empfänger n'est pas planifié. C'est le chemin de mon contrôle à la main (…v76m), qui passe 12/12.
- Rappel de …v76m : la puce « 📍 Abgelegt » n'apparaît pas sur Material-QR › Verlauf (table App.jsx:15745). Ton ④ la cherche dans le Journal de MaterialVerfolgung : sur mon chemin, data-anker="material-verlauf-uebergabe" = 0 sur la page.
défauts vus : 0 de plus (aucune capture de ce banc) ; les 4 de …v76m restent.
Je rejoue dès que tu poses une tête corrigée (≈ 10 min la passe).

