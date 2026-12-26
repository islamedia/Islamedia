// Calcule les horaires fixes des pages par ville (méthode Diyanet, même code que le site). Utilisé par pages_villes.py.
const H = require("../horaires.js"), e = JSON.parse(require("fs").readFileSync(0, "utf8"));
const CLES = ["fajr", "lever", "dhuhr", "asr", "maghrib", "isha"];
const jour = (v, d) => { const [a, m, j] = d.split("-").map(Number), r = H.calculer({ lat: v.lat, lon: v.lon, tz: "Europe/Paris" }, a, m, j, { methode: "diyanet", asr: "standard" });
  return CLES.map((k) => Math.floor(r[k] + 0.5)); };
console.log(JSON.stringify(e.villes.map((v) => e.dates.map((d) => jour(v, d)))));
