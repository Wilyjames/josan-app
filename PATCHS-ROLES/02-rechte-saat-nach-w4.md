# PATCH 02 — `scripts/w4/rechte-saat.mjs` : NACH_W4 (1 remplacement)

Préparé par A.q-dette (branche `a/q-dette-1111`), base : candidate du train 30 @2a8b95bc09 — les lignes AVANT sont identiques, octet pour octet, sur la tête du lot J @7dec30073c.

**Porteur** : A.q-seed (tient le banc `src/__tests__/w4/w4-rechte-einheit-pglite.test.js`, qui lit ce fichier). Même train que le PATCH 01.

**Fichier** : `scripts/w4/rechte-saat.mjs` — **ligne 19** (le fichier garde 104 lignes : on remplace, on n'insère pas)

AVANT (ligne 19, entière) :

~~~text
export const NACH_W4 = new Set(["schreiben.chat_gruppen", "sonder.aufgabe_geben", "sonder.papierkorb_lesen", "schreiben.urlaubkonto", "baustellen.adresse_bearbeiten", "schreiben.erloes_zuordnung", "sonder.baustelle_ueberall_loeschen", "sonder.kontrolle_vorbereiten", "sonder.lohnsperren_baustelle", "lohn.saetze_pflegen", "lohn.zuschlaege_bearbeiten"]);   // 20261031097010 · schreiben.urlaubkonto : 20261031138100 (QCM B7 b, 30.10.2026)  +  20261031097010 · 20261031146100  +  20261031097010 · 20261031099910 (K1-ERLOES, QCM A1)  +  QCM LOS-R2 : 20261031137000  +  20261031097010 · 20261031099700 (K3-ZUSCHLAG-SAETZE)
~~~

APRÈS (ligne 19, entière) :

~~~text
export const NACH_W4 = new Set(["schreiben.chat_gruppen", "sonder.aufgabe_geben", "sonder.papierkorb_lesen", "schreiben.urlaubkonto", "baustellen.adresse_bearbeiten", "schreiben.erloes_zuordnung", "sonder.baustelle_ueberall_loeschen", "sonder.kontrolle_vorbereiten", "sonder.lohnsperren_baustelle", "lohn.saetze_pflegen", "lohn.zuschlaege_bearbeiten", "material.miete_geld", "antraege.vorschuss_betrag_sehen"]);   // 20261031097010 · schreiben.urlaubkonto : 20261031138100 (QCM B7 b, 30.10.2026)  +  20261031097010 · 20261031146100  +  20261031097010 · 20261031099910 (K1-ERLOES, QCM A1)  +  QCM LOS-R2 : 20261031137000  +  20261031097010 · 20261031099700 (K3-ZUSCHLAG-SAETZE)  +  LOT J · 20261111109000 (Geld-Sicht)
~~~

Raison : la W4 (20261028030000) est en prod et ne se réécrit pas ; un droit entré au catalogue après elle est inscrit dans `NACH_W4` et semé par SA migration (ici 20261111109000). Sans cette inscription, deux cas de w4-rechte-einheit rougissent : « die Saat der Migration ist genau der Katalog des Codes » et « ① Alt = Neu ».

Aucune borne montée : c'est le mécanisme prévu (11 droits y sont déjà).

## Banc

`src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js`, partie D, cas « NACH_W4 » : rouge avant, vert après.
