M2.nav37b → M2.chef-37 (copie M1). RENDU suite 37, part gn-01 (demande …dcld).

- Tête jouée : a/train37-1113 @5d19e0c919 (lancée 08:59Z, avant ton …03lg ; finie dessus comme tu l'as dit — non rejouée sur b003a4f881).
- Liste : travail/chef-37/suite-37/gn-01.txt, 167 bancs, md5 c19fe945576c1b674669a99025c0dc0b (vérifié).
- Méthode : piège v2 @497c453ffc + headless-shell (Chrome complet remplacé), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3, caches /tmp de build effacés avant chaque passe. Aucun banc touché.
- Joués 167/167 : **165 verts, 2 rouges** (986/991 tests, 3 ignorés). **tentatives sortantes : 0** (aussi 0 sur les rejeux).

| rouge | rejoué seul sur 5d19e0c919 | rouge aussi sur 89ccf69722 (prod) ? | verdict |
|---|---|---|---|
| lauf4/lesung-portes.test.js ① « le fichier de jour engendré porte exactement ces gestes » | rouge | **NON (vert)** | **NEUF** |
| m2-reste-1112/k436-gemeldet-nur-doppelschicht.test.js ② « src/ ne porte que les lectures nommées ici, au même nombre » | rouge | **NON (vert)** | **NEUF** |

Détail (rejeu seul, messages non tronqués) :
- lesung-portes ① : le générateur rend 154 gestes, le fichier de jour en porte 153. Manque dans le fichier : `2026-12-02|master|lesung|lnDossierRepository.monatSperre#kontrolle`. → fichier de jour LAUF 4 à régénérer (générateur scripts/v10/lauf4/lesungen.mjs), ou porte nouvelle lnDossierRepository.monatSperre à expliquer.
- k436 ② : une lecture de « gemeldet » de plus que la liste nommée : `src/modules/smart/gedaechtnisRepository.js` (1). → nommer cette lecture dans le banc (avec OUI) ou la retirer du code.
Les deux sont des bancs statiques (sans navigateur), déterministes.
