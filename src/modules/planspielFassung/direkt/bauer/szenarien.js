// K1 · bauer/szen-neu.mjs : la liste de « Ganze Ereignisse ». Le Bauer `rest` la pose dans m.halt.h.s (`gern`).
import { szenenPacken } from '../kommt/rechnen.js'
export const teil = { name: 'szenarien_bau', braucht: ['SZENARIEN'], liefert: ['D2_HALT_S'], tabellen: [], async rechne(K) { return { D2_HALT_S: szenenPacken(K.SZENARIEN) } } }
