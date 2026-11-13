# PATCH A2-outils-01 — src/lib/audit/nichtkonformitaeten.js (jeton M1 accordé 13.11 04:58Z, appliqué sur m1/a2-outils-fix-1113)

Faute : un dossier NK dont la vérification d'efficacité est POSITIVE accepte une mesure neuve, puis se ferme sans motif alors que cette mesure est ouverte ; statut « Wirksamkeit bestätigt » + mesure « Offen » (état impossible). Règle R3.3 (Inhaber 27.10) : l'efficacité se juge quand toutes les mesures vivantes sont faites.

Correction : `nkWirksamkeitVeraltet` déclare PÉRIMÉ un contrôle positif dès qu'une mesure vivante est ouverte ; et, comme pour un contrôle négatif, quand une mesure est déclarée faite après lui. Effets, sans autre ligne touchée :
- `nkStatus` ne dit plus « wirksamkeit_geprueft » (il dit « korrektur_gemeldet ») ;
- `schliessen` refuse avec le code existant `wirksamkeit_offen` ;
- `nkFehlendeSchritte` remet « wirksamkeit » dans la liste ; la file `wirksamkeitOffen` reprend le dossier quand toutes les mesures sont faites (même règle qu'avant pour un contrôle négatif).
Aucune vue ni geste retiré : un dossier déjà CLOS ne change pas (`nkStatus` lit `abschluss` d'abord). Pas de migration.

Banc : src/__tests__/audit2-1113/a2-outils/a2-outils-01-*.test.js — rouge sur ee18 (2), vert avec ce patch (3/3).

```diff
diff --git a/src/lib/audit/nichtkonformitaeten.js b/src/lib/audit/nichtkonformitaeten.js
index 47b160c4af..29bb61e4df 100644
--- a/src/lib/audit/nichtkonformitaeten.js
+++ b/src/lib/audit/nichtkonformitaeten.js
@@ -227,11 +227,14 @@ const jaNein = (v) => (v === true ? true : v === false ? false : null);
 export function nkWirksamkeitVeraltet(n) {
   if (!n || typeof n !== "object") return false;
   const w = n.wirksamkeit;
-  if (!w || w.wirksam === true) return false;
+  if (!w) return false;
+  const lebend = liste(n.massnahmen).filter((m) => m && !m.zurueckgezogenAm);
+  // AUDIT2-1113 A2-outils-01 (R3.3) : un contrôle POSITIF ne décrit plus l'état présent
+  //  dès qu'une mesure vivante est encore ouverte (ajoutée après lui).
+  if (w.wirksam === true && lebend.some((m) => !m.gemeldetAm)) return true;
   const am = txt(w.am);
   if (!am) return false;
-  return liste(n.massnahmen).some((m) => m && m.gemeldetAm && !m.zurueckgezogenAm
-    && txt(m.gemeldetAm) > am);
+  return lebend.some((m) => m.gemeldetAm && txt(m.gemeldetAm) > am);
 }
 
 /** 27.10.2026 R3.3 — INHABER-ENTSCHEID (Etappe 2, point 3) : LA VERIFICATION
```
