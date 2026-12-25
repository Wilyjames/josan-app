// JUMEAU-2 25.12 : une seule règle pour « cette personne a déjà son lit » (Haus Unterkunft et le cas « kein Haus gebucht »). PUR.
import { klein, L } from './hilfe.js'
const txt = (x) => String(x ?? '').trim(), iso = (x) => (/^\d{4}-\d\d-\d\d/.exec(txt(x)) || [''])[0]
/** e : { ma, name, von, bis }. Une Belegung, pas stornée, de la même personne, qui couvre TOUS ses jours. */
export const bettDeckt = (haeuser, e) => L(haeuser).some((u) => L(u && u.belegungen).some((b) => b && !/storn/i.test(txt(b.status)) && !!iso(b.von) && iso(b.von) <= e.von
  && (!iso(b.bis) || (!!e.bis && iso(b.bis) >= e.bis)) && ((!!e.ma && e.ma === txt(b.maId)) || (!!e.name && klein(e.name) === klein(b.name)))))
