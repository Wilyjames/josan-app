RENDU M2.s-maplan37 — wagon MaPlan au train 37

TÊTE : m2/s-maplan37-1113 @f2475dcbda (base a/train36-1112 @ee18deeb2c). Deux commits, auteur M2.s-maplan37 <m2@bus>, 0 signature. App.jsx 22520, styles.js 21440, roles.js 1901.
- ce1f161557 : MÉTHODE = revert déclaré du revert 7d70210ec1 (git revert, sans conflit). Le wagon revient tel quel (fd2ad526a8, tête d'origine cdf977fa78). La fixture e2-stammdaten n'est pas touchée.
- f2475dcbda : fichiers d'aval produits par leurs instruments SEULS (liens.mjs ; wortlaut-abdeckung.mjs) : LIENS-LAUF-4.json et WORTLAUT-ABDECKUNG.md. Ils faisaient rougir lauf4/liens ⑦ et v10.loi ③c, qui sont verts sur ee18deeb2c et sur la prod. Rien n'est écrit à la main. Ni drehbuch, ni BEWEIS, ni JOUBAR. (Si tu préfères que kette.sh le fasse au montage, ce commit peut tomber.)

SIM5-X18 : CE QUE LE BANC VÉRIFIE
- Le banc rouge est src/__tests__/sim5-x18-die-schicht-kennt-ihren-tag-im-wochenplan.test.js ①②③. (schale/sim5-x18 est vert, 13/13.) Le fait vérifié : les deux appels de l'écran /plan, istMeldung (journal → Lohn) et istAbweichung (cellule), passent le jour de la Schicht (datum). Et il n'y a pas de 3e appel muet. ④–⑧ testent le moteur : ils sont verts.
- ANCIEN endroit (prod a5949920d9) : App.jsx l.20611 istMeldung(…,datum:dd||e.date||null) et l.21091 istAbweichung(…,datum:dd||null).
- NOUVEL endroit : src/modules/ma/MaPlan.jsx l.182 et l.662. Les deux lignes sont identiques à l'octet près.
- PREUVE que le comportement est le même : le corps de MaPlan, prod contre MaPlan.jsx, est identique. Le diff tient en 3 lignes, des chemins de import() vers le même push.js (../modules/notifications → ../notifications). E1 (texte) et E2-maplan (même DOM) sont verts. Le code n'a donc pas de faute : seul l'ENDROIT a changé.
- POURQUOI CE BANC AVAIT ÉCHAPPÉ : il lit App.jsx par join(ICI,"..","legacy","App.jsx"), alors que les lecteurs du wagon étaient cherchés par « legacy/App.jsx ».

DEMANDE DE OUI (rien n'est commité) : adapter le banc comme les 70 autres de T36, en lisant APP = quelle() (_quelle.js : App.jsx PUIS les modules sortis). Aucune assertion retirée, aucun message changé. ③ compte maintenant sur App.jsx ET MaPlan.jsx, ce qui garde mieux.
--- diff proposé ---
diff --git a/src/__tests__/sim5-x18-die-schicht-kennt-ihren-tag-im-wochenplan.test.js b/src/__tests__/sim5-x18-die-schicht-kennt-ihren-tag-im-wochenplan.test.js
index 08634ddd24..df58a2ac70 100644
--- a/src/__tests__/sim5-x18-die-schicht-kennt-ihren-tag-im-wochenplan.test.js
+++ b/src/__tests__/sim5-x18-die-schicht-kennt-ihren-tag-im-wochenplan.test.js
@@ -37,13 +37,13 @@
 //  la ligne de mesure.
 // ============================================================
 import { describe, expect, it } from "vitest";
-import { readFileSync } from "node:fs";
-import { fileURLToPath } from "node:url";
-import { dirname, join } from "node:path";
 import { istAbweichung, istMeldung } from "../modules/durchfuehrung/differenz.js";
+import { quelle } from "./_quelle.js";
 
-const ICI = dirname(fileURLToPath(import.meta.url));
-const APP = readFileSync(join(ICI, "..", "legacy", "App.jsx"), "utf8");
+// T37 (M2.s-maplan37) : l'écran /plan (MaPlan) est sorti d'App.jsx vers src/modules/ma/MaPlan.jsx (T36),
+// corps octet pour octet (E1). Ses deux appels sont partis avec lui, inchangés. `quelle()` = App.jsx PUIS
+// chaque module sorti : ①② trouvent l'appel où il vit, ③ compte sur App.jsx ET les modules sortis.
+const APP = quelle();
 
 /** La nuit où l'horloge recule : 24 → 25.10.2026, 25 heures. */
 const NACHT_LANG = "2026-10-24";
--- fin ---
Banc adapté : vert sur la tête (8/8) et sur la prod (8/8). Mutants attrapés 4/4 : datum retiré de istMeldung (①), datum retiré de istAbweichung (②), 3e appel muet dans App.jsx en remplacement d'une ligne vide (①③), appel retiré de MaPlan.jsx (①③).

BANCS (piège fe84f2af50, env -u VITE_SUPABASE_*, node node_modules/vitest/vitest.mjs run, TZ=Europe/Berlin)
- Liste 4 bis : lecteurs-complets.mjs ee18deeb2c..ce1f161557, md5 828674cabf54635977bdc84e14634c2d, 2895/7579 (38 %). Les 2895 ont TOUS été joués, dans 3140 fichiers au total : mes lecteurs par nom, les 62 du balayage, l'ensemble FIXE étape 4 (x31b compris). Ensuite, les 8 lecteurs des 2 fichiers d'aval.
- Le dernier commit ne change que les 2 fichiers d'aval. Leurs 8 lecteurs ont été rejoués sur f2475dcbda.
- Transposition MaPlan : les 57 fichiers de banc des commits 3ef72de34e et cdf977fa78 sont verts. E1, E2-maplan (7) et e2-stammdaten-gleiches-dom (8) sont verts avec MaPlan seul, sans smart-ki : 60/60.
- Tentatives sortantes : 0 sur chaque rejeu ciblé. Mais il y en a 152 sur le grand passage et 17 sur le complément : toutes sont des sondes Google de Chromium (www.google.com, accounts.google.com, update/content-autofill.googleapis.com, android.clients.google.com), toutes REFUSÉES, 0 acceptée. Les 66 bancs navigateur rejoués seuls rendent 216 refus : les mêmes hôtes, plus 1 bank.supabase.co, l'hôte FACTICE des bancs (const FAKE), refusé lui aussi. Selon PROCEDURES, ces refus sont tolérés et comptés. Selon TRAIN37-COMMUN, il en faut 0. Je te le signale, à toi de trancher.

ROUGES sur f2475dcbda | vert sur a5949920d9 (prod) ?
- sim5-x18-die-schicht ①②③ | VERT → NEUF, c'est l'endroit seul : il attend ton OUI (ci-dessus).
- lauf4/kontrollen ① | VERT (vert aussi sur ee18) → NEUF. Les ancres des *.kontrolle.json de drehbuch/ ont glissé (ex. WirtschaftCockpit.jsx:734→735). Je n'y touche pas (drehbuch). kontrollen.mjs, en 2 passages comme dans kette.sh, le remet VERT dans une copie (6 fichiers 26.11–04.12). C'est le travail de kette.sh au montage, comme le rapport du wagon l'annonçait.
- audit-gesten-und-gardes ③ | ROUGE (préexistant)
- audit-knopf-ohne-grund | ROUGE (préexistant, déjà déclaré pour le 37)
- wortlaut-532 ⑪ | ROUGE (rouge déclaré du 35, smart_konto_schreiben)
- banc-ohne-prod/build-ohne-variablen | ROUGE (préexistant)
- parcours-086 lage-dokument-auffaelligkeit-browser F1 | ROUGE (préexistant)
- lauf4/banc-vergleich ② | ROUGE (préexistant : l'avertissement EnvHttpProxyAgent du piège sur stderr)
- lauf4/sceaux-morts ② | ROUGE (préexistant)
- n486 ④ | ROUGE (préexistant)
Aucun autre rouge.

À merger quand le 36 sera en prod : un merge simple de la tête de prod, comme tu l'as dit.
