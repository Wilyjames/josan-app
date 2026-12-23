// K1 · bauer/szen-neu.mjs : la liste de « Ganze Ereignisse ». Le Bauer `rest` la pose dans m.halt.h.s (`gern`).
import { szenenPacken } from '../kommt/rechnen.js'
export const teil = { name: 'szenarien_bau', braucht: ['SZENARIEN', 'KENN'], liefert: ['SZENBAU'], tabellen: [], async rechne(K) { return { SZENBAU: szenenPacken(K.SZENARIEN, K.KENN) } } }
