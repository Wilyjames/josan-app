# ui:fuenf_maengel_1201 — les défauts connus après MOBIL-B (ordre de la propriétaire du 30.11, inbox/M3 dec4 §C)

Clé client seule (pas dans ETAT-CIBLE, règle t12). Lue par `src/lib/fuenfMaengel.js` (`fuenfMaengelAn()`). AUS = comportement de train60.

| Point | Sous la clé (`"an"`) | AUS |
|---|---|---|
| ② Projektierung, PDF Material/Personal (`bedarfPdfOeffnen`) | passe par la sortie de fichier MOBIL-B (`pdfZeigen` → `lib/dateiAusgabe.js`) : bureau = onglet synchrone ; téléphone = partage, sinon lecteur intégré | `window.open` d'hier |
| ③ WirtschaftCockpit, puce Status (`<Hinweis mausDurch>`) | clic SOURIS : remonte et déplie la ligne ; doigt/stylet : la bulle comme MOBIL-B | MOBIL-B (le clic s'arrête sur la puce) |
| ④ KwWahl | option vide « KW wählen » qui efface la KW ; changer d'année sans KW ne pose plus la KW 1 | MOBIL-B |

Sans clé (pas de changement de comportement à risque) :
- ① Verlauf : libellés allemands ajoutés à AKTION_LABEL (antrag_folge_erledigt, psa_bestand_ausgabe, psa_bestand_ausgabe_storniert, tankbeleg_abgelehnt, tankbeleg_teilannahme, préfixe tankbeleg_stellvertretend_) — banc k1676 ② ⑥ au vert ;
- ⑤ gate-sweep (outil de banc) : suivi d'appel limité à un niveau (règle einStufe) ; seul changement de classement : verwaltungRepository.psaArtikelAusgabeBuchen devient écriture.

**Allumer.** `update public.app_config set value = value || '{"ui:fuenf_maengel_1201":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'ui:fuenf_maengel_1201' where key = 'read_from';`

**Bancs.** `src/__tests__/m9-fuenf-maengel/*` ; k1676 ; entete-alle-1058-c (md5 de ProjektierungBereich mis à jour, décision de la propriétaire).
