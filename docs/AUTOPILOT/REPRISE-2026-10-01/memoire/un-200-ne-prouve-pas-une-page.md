---
name: un-200-ne-prouve-pas-une-page
description: "8e forme du faux vert : sur un hote SPA, /nimporte-quoi repond 200 avec index.html ; un code HTTP ne prouve jamais qu une page existe, seul son CONTENU le prouve"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 723c2f32-ea93-4355-9e7b-cec76d1ff26f
  modified: 2026-09-12T05:12:01.775Z
---

Le 12.09.2026, avant de deployer `/impressum` et `/datenschutz`, j ai verifie
qu elles n existaient pas encore :

```
curl -s -o /dev/null -w "%{http_code}" https://josan-cockpit.de/impressum   -> 200
curl -s -o /dev/null -w "%{http_code}" https://josan-cockpit.de/datenschutz -> 200
```

J ai failli conclure « elles sont deja en ligne ». Elles ne l etaient pas.
`wrangler.jsonc` porte `"not_found_handling": "single-page-application"` : **toute
route inconnue rend `index.html` avec un 200**. Le contrôle par code HTTP ne
distinguait donc pas une page servie d une page absente. Lu par son contenu, la
verite sortait aussitot :

```
curl -s https://josan-cockpit.de/impressum | grep -oE "<title>[^<]*</title>"
-> <title>JOSAN Cockpit — Einsatzplanung</title>     (donc l app, pas la page)
```

**Why:** un repli SPA transforme tout 404 en 200. La meme illusion existe sur
n importe quel hebergeur configure ainsi (Cloudflare Pages/Workers assets,
Netlify, Vercel), et elle est d autant plus traitre que le geste « curl -o
/dev/null -w %{http_code} » est le reflexe habituel.

**How to apply:**
- ne jamais conclure sur l existence d une page depuis son code HTTP ; demander
  une CHAINE qui n appartient qu a elle (`<title>`, un numero de registre, un nom
  propre) et compter les occurrences ;
- pour un fichier statique, verifier aussi `content_type` : `text/html` la ou on
  attend `font/woff2` ou `text/css` denonce le meme repli ;
- pour un bucket de stockage, la question se pose a l envers et la reponse est
  utile : `…/storage/v1/object/public/<bucket>/<chemin-inexistant>` rend
  « Bucket not found » quand le bucket est PRIVE, et « Object not found » quand il
  est public. Sonder avec un chemin volontairement inexistant ne lit aucune
  donnee personnelle et tranche la question.

Meme famille : [[faux-vert-picto-du-bouton]], [[clic-sur-l-emballage]],
[[clic-hors-ecran-vert]], [[banc-nest-pas-navigateur]],
[[port-ouvert-navigateur-mort]], [[correctif-non-deploye]].
