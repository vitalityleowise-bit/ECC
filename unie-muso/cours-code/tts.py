"""Synthèse vocale française (Piper).
Usage: python3 -I tts.py <voix> <steps.json> <dossier_sortie>
Écrit un wav par étape et durations.json (secondes)."""
import json
import os
import sys
import wave

from piper import PiperVoice, SynthesisConfig

# Dossier des voix : variable TTS_DIR (par défaut ./tts à côté de ce script).
BASE = os.environ.get('TTS_DIR') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tts')
voice_name, steps_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
d = os.path.join(BASE, voice_name, f'vits-piper-fr_FR-{voice_name}-medium')
voice = PiperVoice.load(os.path.join(d, f'fr_FR-{voice_name}-medium.onnx'), os.path.join(d, f'fr_FR-{voice_name}-medium.onnx.json'))
cfg = SynthesisConfig(length_scale=1.08)
steps = json.load(open(steps_path))
os.makedirs(out, exist_ok=True)
durs = []
for i, text in enumerate(steps):
    p = os.path.join(out, f'{i:04d}.wav')
    with wave.open(p, 'wb') as w:
        voice.synthesize_wav(text, w, syn_config=cfg)
    with wave.open(p, 'rb') as r:
        rate, frames, params = r.getframerate(), r.readframes(r.getnframes()), r.getparams()
    pad = b'\x00\x00' * int(rate * 0.5)
    with wave.open(p, 'wb') as w:
        w.setparams(params)
        w.writeframes(frames + pad)
    durs.append((len(frames) + len(pad)) / 2 / rate)
json.dump(durs, open(os.path.join(out, 'durations.json'), 'w'))
print('ok', len(durs), round(sum(durs) / 60, 2), 'min')
