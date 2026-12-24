import { gewicht } from '/tmp/claude-0/s/431028195639/scratchpad/wt-hotma/scripts/lib/css-entfalten.mjs'
import { hasTeuer } from '/tmp/claude-0/s/431028195639/scratchpad/wt-hotma/scripts/lib/css-has-eben.mjs'
const P='.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr.lm-det'
for (const s of [':not(:has(>td:not(.tm-leer)))', ':where(:has(>td.tm-leer)):not(:has(>td[class="r fns"]))']) console.log(JSON.stringify(gewicht(P+s)), hasTeuer(P+s))
