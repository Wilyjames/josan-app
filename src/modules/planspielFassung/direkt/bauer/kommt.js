// K1 · bauer/kommt-neu.mjs : les champs neufs de « Was kommt auf uns zu? », par horizon. Le Bauer `rest` les pose dans m.kommt.k.h (`gern`).
import { kommtPacken } from '../kommt/rechnen.js'
export const teil = { name: 'kommt_bau', braucht: ['KOMMT', 'KENN'], liefert: ['D2_KOMMT_H'], tabellen: [], async rechne(K) { return { D2_KOMMT_H: kommtPacken(K.KOMMT, K.KENN) } } }
