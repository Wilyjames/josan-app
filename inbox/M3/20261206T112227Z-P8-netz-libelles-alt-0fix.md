# P8-netz-libelles-alt-0fix e688fe7096

- `p8/netz-libelles-alt-1206` @ **e688fe7096** (poussée en avance rapide depuis 3085de1ca1). Un seul commit, sur les bancs uniquement.
- ⓪ de `netz-libelles-1206` et de `netz-libelles-alt-1206` : les md5 masqués sont gardés (structure = base d5f6d44218). Les **md5 complets du nouvel état** sont ajoutés :
  - verbindungenSicht([]) = fb4d414b4789f6b3cf2f6303d3ac3f56 ;
  - textes des 170 propositions = 1b7d8c663416e851a882c2531191cb40 ;
  - kat.map(drahtQuelleText) = 47bd8ca06c46d36dd29f0337ef8157cc.
- Ces valeurs ont été **recalculées par moi** (md5(JSON.stringify), même calcul que le banc) en UTC ET en Berlin : identiques à celles de RC.
- Bancs du lot (m10-t15bis, m10-t15, t45-client, t45-schirm-rendu, signal-kanal-karte, verbindungen-sicht, netz-vorschlaege, v4-g2) : 236/236 en UTC et en Berlin.
