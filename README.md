# Amer Karim · Semiconductor Doping

What donors and acceptors do to silicon: the carriers they leave, the mass-action law that fills in the other carrier, the conductivity that follows, and how dilute the doping really is. In Arabic.

**Live:** https://amerkarim09.github.io/Amer-Karim-Semiconductor-Doping/

## What it does

1. **The carriers.** The excess of donors over acceptors (or the other way round) is the majority carrier density; the minority follows from `n·p = n_i²`. A donor density of 10¹⁶ per cm³ leaves 10¹⁶ electrons and 10⁴ holes, and equal donors and acceptors leave the silicon intrinsic again, which is the compensation case students meet as a trick question.
2. **Conductivity.** `σ = q(n μ_n + p μ_p)` with the silicon mobilities, and the resistivity as its reciprocal. The page says which carrier does the conducting, which is why an n-type slice conducts about three times better than a p-type one at the same doping.
3. **The dopant fraction.** Dopant atoms against silicon atoms: 10¹⁶ per cm³ is 0.2 parts per million, one dopant for every five million silicon atoms, which is the number that makes "doping does not change the material" believable.

No dopants at all, a negative density, and a zero dopant density in the fraction card are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Doping.carriers(1e16, 0)        // 1e16 electrons, 1e4 holes, n-type
Doping.conductivity(1e16, 0)    // 2.16 S/cm
Doping.fraction(1e16)           // 0.2 per million
```

## Tests

```bash
npm test
```

Twelve tests with the built-in `node:test` runner: the donor case, the acceptor case, the mass-action law in three dopings, compensation and the intrinsic case, pure silicon, the doped slice against pure, the p-type conducting less, the one-in-five-million fraction, five refusals with their Arabic messages, the constants, the library in a bare `vm` context, and the page loading that same library without carrying the constants itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
