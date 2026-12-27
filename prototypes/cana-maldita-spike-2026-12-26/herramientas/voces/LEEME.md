<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Cómo se hacen las voces

Python con `kokoro-onnx piper-tts sherpa-onnx soundfile` y `ffmpeg`. Los modelos van en `dl/` (direcciones en `assets/provenance.yaml`; el oído es `sherpa-onnx-whisper-base`).

1. `node lineas2.js <carpeta del juego>` saca de los textos todo lo que dicen los cuatro a `lineas.json`.
2. `python hacer.py voces sword` (y `archer`, `heavy`, `mage`) graba cada frase, la escucha con un reconocedor y se queda con el intento que mejor se entiende. El reparto está en `REPARTO`.
3. `python indice.py <carpeta del juego>` copia los MP3 y escribe `js/voces-indice.js`.

**Poner una voz de verdad:** se graba la frase, se guarda como MP3 con el mismo número en `voces/<clase>/` y se corrigen sus segundos en `js/voces-indice.js`.
