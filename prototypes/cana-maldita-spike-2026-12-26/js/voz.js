// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-27
// The four of them speak: a recording for each line they say. js/voces-indice.js lists the files; a line without one stays on paper.
// The voices are synthetic and imitate nobody. To put a person's voice in: the same number in voces/<class>/, and its seconds in the index.
'use strict';

const VOZ = (() => {
  let suena = null, sub = null, falta = 14; // the recording playing, what is written meanwhile, and the seconds until he next speaks on his own
  const quien = q => (q === 'yo' ? me.cls : q), ficha = (q, t) => (VOCES_INDICE[quien(q)] || {})[t] || null;
  const fuerza = () => (muted ? 0 : Math.min(1, tune.volume * 1.6 * tune.voice_volume));
  const aparta = si => { if (audio && !muted) audio.out.gain.setTargetAtTime(tune.volume * (si ? 0.55 : 1), audio.ac.currentTime, 0.06); }; // everything else steps back
  /** Seconds the line lasts said out loud; 0 when there is no recording. */
  const dura = (q, t) => (ficha(q, t) ? ficha(q, t)[1] : 0);
  /** Says it. False when it cannot be heard, so that whoever calls can do something else. A new line cuts the one before. */
  function di(q, t) {
    calla(); const f = ficha(q, t); if (!f || !audio || muted) return false;
    const a = new Audio(`voces/${quien(q)}/${f[0]}.mp3`), fin = () => { if (suena === a) { suena = null; aparta(false); } };
    a.volume = fuerza(); a.onended = a.onerror = fin; suena = a; aparta(true); const p = a.play(); if (p) p.catch(fin); return true;
  }
  function calla() { sub = null; if (suena) { const a = suena; suena = null; a.pause(); aparta(false); } }
  function nivel() { if (suena) suena.volume = fuerza(); } // the volume moved, or M
  /** Once a step in a fight: every so often he says something of his own, when nobody else is talking. */
  function paso(dt, callado) {
    if (sub && (sub.t -= dt) <= 0) sub = null;
    falta -= dt; if (falta > 0) return; if (!callado || suena || !foes.length) { falta = 2; return; }
    const L = VOCES.frases[me.cls], t = L[Math.floor(vr() * L.length)]; falta = tune.voice_every * (0.75 + vr() * 0.5); di(me.cls, t); sub = { t: Math.max(2, dura(me.cls, t) + 0.4), texto: t };
  }
  return { di, dura, calla, nivel, paso, subtitulo: () => sub && sub.texto, sonando: () => !!suena };
})();
