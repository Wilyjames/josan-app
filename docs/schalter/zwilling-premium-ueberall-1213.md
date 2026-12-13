# zwilling:premium_ueberall_1213

**Clé** : `read_from["zwilling:premium_ueberall_1213"] = "an"` (AUS par défaut). Z1, lot D1 (13.12.2026) : demande de la
propriétaire « tous les écrans du Zwilling 1000 fois plus premium » (registre D12). Clé client seule, aucune migration,
aucun appel serveur neuf, aucune donnée neuve lue : les écrans gardent leurs lectures et leurs gestes, seul le rendu change.

## Le langage commun

`src/modules/zwillingRegler/premium/` : `stil.js` (feuille `zp-`, jetons de l'app seulement, échelle de police) et
`Teile.jsx` (en-tête de section, chiffre fort, chaîne, statut par forme et couleur, action principale, repli des éléments
sans activité, état vide, état d'échec). Un « non mesuré » ne s'affiche jamais comme 0 (`ZpZahl`/`ZpHeld` : `wert == null`
→ « nicht gemessen »). Les mêmes pièces servent à HOTFIX 3 (Regler) et HOTFIX 4 (Digitaler Zwilling).

## AN

| Écran | Fichier branché (une ligne) | Rendu premium |
|---|---|---|
| Mitarbeiter · bande et tiroir « Mein Zwilling » | `raccord7/MaZwilling.jsx` | `premium/MaZwillingPremium.jsx` |
| Mitarbeiter · carte « Mein digitaler Zwilling » sans fonction | `maHeute/components/MeinZwillingPlatz.jsx` | `premium/MeinZwillingMaPremium.jsx` |
| Lage · Regelkreis (mein Profil) | `etape4/ProfilRegelkreis.jsx` | `premium/RegelkreisPremium.jsx` |
| Lage · Gewicht de l'accueil | `raccord7/ZwillingAccueil.jsx` | `premium/GewichtPremium.jsx` |
| Lage · Vorausblick | `etape6/components/Vorausblick.jsx` | `premium/VorausblickPremium.jsx` |
| Lage · Radar (carte courte) | `r36/RadarKurzKarte.jsx` | `premium/R36Premium.jsx` (RadarPremium) |
| Ablauf-Kontrolle | `etape6/components/AblaufKontrolle.jsx` | `premium/KontrollePremium.jsx` |
| Verteilung (carte, chiffres, onglet Vertretung) | `components/VerteilungRegler.jsx` | `premium/VerteilungPremium.jsx` |
| WirkungsRang | `r36/WirkungsRang.jsx` | `premium/WirkungPremium.jsx` |
| LehrenNebenan | `r36/LehrenNebenan.jsx` | `premium/R36Premium.jsx` (LehrenPremium) |
| Lücke et Vorschlag | `r36/VorschlagWirkung.jsx` | `premium/R36Premium.jsx` (LueckePremium, VorschlagPremium) |
| Bilanz · gerettete Stunden | `r36/BilanzStunden.jsx` | `premium/R36Premium.jsx` (GerettetPremium) |
| Bilanz · Woche | `smart/components/BilanzSchirm.jsx` | `premium/BilanzPremium.jsx` |
| Bande du module | `etape5/ZwillingModulBand.jsx` | `premium/BandPremium.jsx` |
| Stimme (Josan) et Stimme gesamt | `etape5/ZwillingStimme.jsx`, `raccord7/StimmeGesamt.jsx` | `premium/StimmePremium.jsx` |
| ImpaktVorschau | `etape5/ImpaktVorschau.jsx` | `premium/ImpaktPremium.jsx` |
| Kompass | `src/components/Kompass.jsx` | `premium/KompassPremium.jsx` |
| Leitstand (GF/Admin, avec `zwilling:leitstand_voll_1213`) | `leitstand/Leitstand.jsx` | `premium/LeitstandPremium.jsx` |
| Mein Regelkreis complet (avec `zwilling:leitstand_voll_1213`) | `leitstand/ProfilZieleVoll.jsx` | `premium/ProfilZieleVollPremium.jsx` |
| Büro · « Mein Zwilling » (hors Fokus, HOTFIX 2) | `tagesbericht/components/MeinZwilling.jsx` | `premium/MeinZwillingD1.jsx` |

Hors D1 (autres lots) : Kette der Stunde / Engpass (`StundenKette.jsx`, HOTFIX 1), « Was bei dir liegt » (`MeinZwillingFokus`, HOTFIX 2), Regler et Simulation (HOTFIX 3).
`src/App.jsx` et `Lage.jsx` : aucune ligne touchée.

Rapport : `docs/z1-rapports/d1-premium-zwilling-1213.md`.

## AUS

Chaque écran rend exactement le rendu d'hier (banc `d1-premium-1213.test.jsx`, partie ②) ; la feuille `zp-` n'est pas posée.

## Bancs

`src/modules/zwillingRegler/__tests__/d1-premium-1213*.test.jsx` ; `design.klassen-existieren` (lit `premium/stil.js`) ;
`design.schrift-einheitlich`. Scène : `src/modules/zwillingRegler/__tests__/browser/d1.html` (`?v=…`, `?p=0` clé éteinte, `?dark=1`).

## Allumer / retour

```sql
update public.app_config set value = value || '{"zwilling:premium_ueberall_1213":"an"}'::jsonb where key = 'read_from';
-- Retour
update public.app_config set value = value - 'zwilling:premium_ueberall_1213' where key = 'read_from';
```
Relu dans les 5 minutes. Aucune migration.
