# Fautes vues HORS du périmètre `gemeinsam` (audit 11.11.2026) — à corriger par la fenêtre propriétaire

## H1 · `src/lib/maSuche.js:19` (`suchFalten`) — gravité moyenne — fenêtre `src/lib`

**Cas.** Le pli de recherche retire les accents par décomposition (NFD), puis remplace tout ce qui n'est pas
`a–z 0–9 @ . +` par une espace. Les lettres qui ne se décomposent PAS deviennent donc une espace :

| nom enregistré | pli obtenu | frappe « au clavier allemand » | trouvé ? |
|---|---|---|---|
| `Yıldız` (ı sans point, turc) | `y ld z` | `Yildiz` | non |
| `Łukasz Żak` | `ukasz zak` | `Lukasz` | non |
| `Søren` | `s ren` | `Soren` | non |
| `Đorđe` | `or e` | `Dorde` | non |

Touche toutes les recherches qui passent par `suchFalten` : liste des Mitarbeiter (`maPasst`), recherche de
module (`gemeinsam/modulSuche.js`), navigation commune (`gemeinsam/modulNavigation.js`), clé de Baustelle
(`gemeinsam/ordnung.js`).

**Attendu.** `Yildiz` trouve `Yıldız`, `Lukasz` trouve `Łukasz`.

**Correction proposée** (une ligne remplacée, même nombre de lignes) — ligne 19 :

```js
    .replace(/ß/g, "ss")
```

devient

```js
    .replace(/ß/g, "ss").replace(/[ıłøđæœ]/g, (c) => ({ ı: "i", ł: "l", ø: "o", đ: "d", æ: "ae", œ: "oe" })[c])
```

(après `.toLowerCase()`, donc les majuscules Ł Ø Đ Æ Œ sont déjà couvertes ; `İ` l'est déjà par NFD.)
Banc à écrire avec : les quatre lignes du tableau, plus les témoins `ruhl → Rühl`, `strasse → Straße`.
