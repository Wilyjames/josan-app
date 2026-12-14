# ma:mein_zwilling_sichtbar_1214 — « Mein digitaler Zwilling » du Mitarbeiter, jamais caché (DOK, 14.12.2026)

**Clé** : `read_from["ma:mein_zwilling_sichtbar_1214"] = "an"` — AUS par défaut. Clé client, sans migration.

**Pourquoi.** Ordre de la propriétaire (14.12) : « un Mein Zwilling pour le Mitarbeiter où il voit tout ; pourquoi cacher la carte ? ».
HOTFIX 5 (ma:zwilling_einfach_1213, an en prod) avait réduit la carte de Heute à une ligne quand tout est prêt, et rangé la vue
complète dans le menu de l'avatar sous « Mein Stand ». Rien n'est reprogrammé : on rend visible ce qui existe.

## AN
- La carte de Heute (emplacement de « Dein Stand », sous la Schicht) s'appelle **« Mein digitaler Zwilling »** et montre
  **toujours tous ses maillons** (Schicht, Fahrt, Unterkunft si elle existe, Material, Dokumente) ; quand tout est prêt,
  « Alles bereit für … » vient EN PLUS, jamais à la place ; puis la prochaine action et son bouton ; puis **« Alles ansehen »**.
- « Alles ansehen » ouvre la vue complète (feuille du menu de l'avatar, zwilling:ma_erweitert_1208) : Schichten, Zeiten,
  Leistungsnachweise, Anträge, Kraftstoff, Fuhrpark…, qui est dran, depuis quand. Sans ma_erweitert : pas de bouton.
- Le menu de l'avatar : « Mein digitaler Zwilling · Alles, was dich betrifft » (au lieu de « Mein Stand »), même feuille.
- Aucun montant ; aucun mot de bureau sauf le nom voulu par la propriétaire ; vue empruntée (viewAs) : rien.
- La bande « Zwilling » de raccord_7 reste NON montée pour le MA : essayée le 14.12, elle contredisait la carte
  (« Bei dir ist alles erledigt » au-dessus de « Fahrt dringend »), collait aux bords et poussait la Schicht vers le bas.

## AUS
L'app d'aujourd'hui au caractère près.

## Exige
ma:zwilling_einfach_1213 = an (la carte de Heute) ; zwilling:ma_erweitert_1208 = an (la vue complète). Les deux sont « an » en prod (carte 07:40Z).

## Bancs
`src/__tests__/dok-ma-zwilling-sichtbar-1214/sichtbar.test.jsx` (AUS au caractère près ; AN : tout prêt = tous les maillons ;
bouton seulement avec la vue complète ; événement ; vue empruntée ; aucun montant ni mot de bureau). Captures 390 clair/sombre :
code de cette branche, 1580 clés de la carte prod + cette clé, banc PGlite (données inventées).
