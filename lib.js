/*
 * Doped silicon: what the donors and acceptors leave as carriers, what that does to the
 * conductivity, and how few atoms of dopant it takes.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Doping = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var NI = 1.0e10;          // intrinsic carrier density of silicon at 300 K, per cm^3
  var MU_N = 1350;          // electron mobility, cm^2 / (V s)
  var MU_P = 480;           // hole mobility, cm^2 / (V s)
  var SI_ATOMS = 5.0e22;    // silicon atoms per cm^3
  var Q = 1.602176634e-19;  // electron charge, C

  function fail(message) { throw new Error(message); }

  function nonNegative(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v < 0) fail(message);
    return v;
  }

  /* Donors and acceptors, whichever is in excess, are the majority carriers.
     The other carrier follows from the mass-action law n p = n_i^2. */
  function carriers(donors, acceptors) {
    var nd = nonNegative(donors, 'تركيز المانحين مش ممكن يكون سالب');
    var na = nonNegative(acceptors, 'تركيز المستقبلين مش ممكن يكون سالب');
    if (nd === 0 && na === 0) fail('لازم تدخل مانحين أو مستقبلين، وإلا السليكون نقي');
    var net = nd - na;
    var n, p, type;
    if (net > 0) {
      n = net; p = NI * NI / n; type = 'n';
    } else if (net < 0) {
      p = -net; n = NI * NI / p; type = 'p';
    } else {
      n = NI; p = NI; type = 'intrinsic';
    }
    return { electrons: n, holes: p, type: type, net: net, intrinsic: NI };
  }

  /* sigma = q (n mu_n + p mu_p), and the resistivity is its reciprocal. */
  function conductivity(donors, acceptors) {
    var c = carriers(donors, acceptors);
    var sigma = Q * (c.electrons * MU_N + c.holes * MU_P);
    return { sigma: sigma, resistivity: 1 / sigma, carriers: c, dominant: c.electrons * MU_N >= c.holes * MU_P ? 'الإلكترونات' : 'الفجوات' };
  }

  /* How dilute the doping is: dopant atoms against silicon atoms. */
  function fraction(dopantPerCm3) {
    var d = nonNegative(dopantPerCm3, 'تركيز الشوائب مش ممكن يكون سالب');
    if (d === 0) fail('مفيش شوائب، مفيش نسبة تحسبها');
    var f = d / SI_ATOMS;
    return { fraction: f, perMillion: f * 1e6, perBillion: f * 1e9 };
  }

  return { NI: NI, MU_N: MU_N, MU_P: MU_P, SI_ATOMS: SI_ATOMS, Q: Q,
    carriers: carriers, conductivity: conductivity, fraction: fraction };
});
