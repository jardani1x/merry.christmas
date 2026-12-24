#!/usr/bin/env python3
"""Builds every sound in ../audio from Python. No recordings are used.

  Speech : Kokoro TTS (open model, Apache-2.0) reads the words, then the WORLD
           vocoder (pyworld) turns them into a showman Santa: a rolling belly laugh,
           a long "Meeerry", and a tune drawn by hand for every line.
  Music  : three traditional public-domain carols, played by numpy bells.
  Effects: sleigh bells, till ding, whoosh, fireworks, crowd murmur.

Setup:
  pip install numpy scipy soundfile pyworld kokoro-onnx      (and ffmpeg)
  Download kokoro-v1.0.int8.onnx and voices-v1.0.bin from
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
  python tools/make_audio.py --model-dir <folder with those two files>
"""
import argparse, json, pathlib, subprocess, tempfile
import numpy as np, soundfile as sf, pyworld as pw
from scipy.signal import butter, sosfilt, fftconvolve

SR = 24000
OUT = pathlib.Path(__file__).resolve().parent.parent / "audio"
rng = np.random.default_rng(25)
VOICE, LAUGH, SIZE = "bm_lewis", "am_santa", 0.90      # who speaks, who laughs, and vocal-tract scale (below 1 = bigger man)


# ---------- helpers ----------
def filt(x, kind, hz, order=2):
    return sosfilt(butter(order, hz, kind, fs=SR, output="sos"), x)

def norm(x, peak=0.89):
    return x * peak / (np.abs(x).max() + 1e-9)

def mix(dst, src, at, gain=1.0):
    i = int(at * SR); n = min(len(src), len(dst) - i)
    if n > 0: dst[i:i + n] += src[:n] * gain

def fade(x, a=0.005, b=0.03):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb); return x

def echo(x, wet=0.13, secs=0.8):
    n = int(secs * SR); t = np.arange(n) / SR
    ir = filt(rng.normal(size=n), "lowpass", 3200) * np.exp(-t * 7)
    ir[:int(.018 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    dry = np.concatenate([x, np.zeros(n)])
    return dry + wet * fftconvolve(dry, ir)[:len(dry)]

def save(name, x, rate="80k", loop=False):
    x = norm(x)
    # Loops stay sample-exact by being decoded from a WAV-length-tagged MP3 (LAME gapless header).
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        sf.write(f.name, x, SR)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f.name, "-b:a", rate, str(OUT / f"{name}.mp3")], check=True)
    print(f"{name:14s}{len(x) / SR:6.2f}s")


# ---------- Santa ----------
def warp(env, factor):
    """Scale formants: factor < 1 sounds like a bigger body."""
    k = np.arange(env.shape[1])
    return np.stack([np.interp(k / factor, k, row) for row in env])

def stretch(a, n):
    src = np.linspace(0, len(a) - 1, n); i = np.floor(src).astype(int); j = np.minimum(i + 1, len(a) - 1)
    w = src - i
    return a[i] * (1 - w)[:, None] + a[j] * w[:, None]

def showman(x, bright=.9, chest=.8):
    """A voice thrown across a square: more 1.5-4.6 kHz edge, a warm chest, gentle drive."""
    x = norm(x); x = x + bright * filt(x, "bandpass", [1500, 4600]) + chest * filt(x, "bandpass", [110, 260])
    return np.tanh(1.6 * norm(x))

def frames(tts, text, voice, speed=1.0):
    """WORLD frames of a spoken line, and its voiced stretches (gaps under 25 ms closed)."""
    a, _ = tts.create(text, voice=voice, speed=speed, lang="en-us"); a = np.asarray(a, float)
    f0, t = pw.harvest(a, SR, f0_floor=60, f0_ceil=450); sp, ap = pw.cheaptrick(a, f0, t, SR), pw.d4c(a, f0, t, SR)
    d = np.diff(np.concatenate([[0], (f0 > 0).astype(int), [0]])); runs = []
    for s, e in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
        if runs and s - runs[-1][1] < 5: runs[-1][1] = e
        else: runs.append([s, e])
    return sp, ap, [r for r in runs if r[1] - r[0] > 9]

def speak(F, S, A, bright=.9):
    return showman(pw.synthesize(np.concatenate(F), np.ascontiguousarray(np.concatenate(S)) + 1e-12, np.clip(np.ascontiguousarray(np.concatenate(A)), 1e-6, 1 - 1e-6), SR), bright)

def call(tts, text, shape, size=SIZE):
    """Shout a line. shape: for each voiced stretch, (how much longer, the tune in Hz)."""
    sp, ap, runs = frames(tts, text, VOICE); assert len(runs) == len(shape), f"{text!r} has {len(runs)} voiced parts"
    sp, ap = warp(sp, size), warp(ap, size); F, S, A = [], [], []; at = 0
    for (s, e), (longer, tune) in zip(runs, shape):
        n = int((e - s) * longer); u = np.linspace(0, 1, n); c = np.interp(u, np.linspace(0, 1, len(tune)), tune)
        w = np.hanning(19); c = np.convolve(np.pad(c, 9, "edge"), w / w.sum(), "valid")
        c = c * (1 + .016 * np.sin(2 * np.pi * 5.8 * u * n * .005) * np.clip(u * 3 - .8, 0, 1))      # a little vibrato once the vowel settles
        F += [np.zeros(s - at), c]; S += [sp[at:s] * 1.6, stretch(sp[s:e], n)]; A += [ap[at:s], stretch(ap[s:e], n)]; at = e
    return speak(F + [np.zeros(len(sp) - at)], S + [sp[at:]], A + [ap[at:]])

def hohoho(tts, notes, size=.84):
    """notes: (seconds, top Hz, bottom Hz). Consonants stay as spoken; pitch and length are Santa's."""
    sp, ap, runs = frames(tts, "Ho! Ho! Ho! Merry Christmas!", LAUGH, .8); runs = [r for r in runs if r[1] - r[0] > 40][:3]; sp, ap = warp(sp, size), warp(ap, size); S, A, F = [], [], []
    for i, (secs, top, bottom) in enumerate(notes):
        j = 2 if i == len(notes) - 1 else min(i, 2); s, e = runs[j]
        before = max(s - 26, runs[j - 1][1] if j else 0)                        # up to 130 ms of gap and 'h'
        n = int(secs / .005); u = np.linspace(0, 1, n)
        h = sp[before:s] * np.linspace(1, 2, s - before)[:, None]             # a breathier 'h'
        o = stretch(sp[s:e], n) * (np.minimum(1, (1 - u) * 3) ** 1.5)[:, None]             # let each 'ho' fall away softly
        f = (bottom + (top - bottom) * (1 - u) ** .75 * np.minimum(1, .82 + u * 2.2)) * (1 + .018 * np.sin(2 * np.pi * 6.2 * u * secs))
        S += [h, o]; A += [np.ones_like(h), stretch(ap[s:e], n)]; F += [np.zeros(s - before), f]
    return speak(F, S, A, bright=.2)                                           # rounder than the words, or 'ho' turns into 'ko'

def save_voice(name, *parts):
    """Lines end to end with a short breath between, a touch of open air, and one loudness for all."""
    gap = np.zeros(int(.08 * SR)); x = np.concatenate([q for p in parts for q in (norm(p, .97), gap)]); x = norm(echo(x, .10, .7))
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        sf.write(f.name, x, SR); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f.name, "-af", "loudnorm=I=-15:TP=-1.2:LRA=9", "-ar", "44100", "-b:a", "112k", str(OUT / f"{name}.mp3")], check=True)
    print(f"{name:14s}{len(x) / SR:6.2f}s")


# ---------- bells and carols ----------
def hz(m): return 440 * 2 ** ((m - 69) / 12)

def bell(m, secs=1.6, bright=1.0):
    t = np.arange(int(secs * SR)) / SR; f = hz(m); x = 0
    for k, a, d in [(1, 1, 3), (2.0, .55, 4.5), (3.01, .25 * bright, 7), (4.2, .18 * bright, 10), (6.8, .08 * bright, 16)]:
        if f * k < SR / 2.2: x = x + a * np.sin(2 * np.pi * f * k * t) * np.exp(-d * t)
    return fade(x, .002, .05)

def bass(m, secs):
    t = np.arange(int(secs * SR)) / SR; f = hz(m)
    return fade((np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t)) * np.exp(-3.2 * t), .006, .05)

def jingle(secs=.16):
    t = np.arange(int(secs * SR)) / SR; x = np.zeros(len(t))
    for f in rng.uniform(4200, 9800, 14): x += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * rng.uniform(.3, 1)
    return fade(x * np.exp(-26 * t), .001, .02)

# (note, beats). 0 = rest. Traditional melodies, all long out of copyright.
JINGLE = [(76,1),(76,1),(76,2),(76,1),(76,1),(76,2),(76,1),(79,1),(72,1.5),(74,.5),(76,4),
          (77,1),(77,1),(77,1.5),(77,.5),(77,1),(76,1),(76,1),(76,.5),(76,.5),(76,1),(74,1),(74,1),(76,1),(74,2),(79,2),
          (76,1),(76,1),(76,2),(76,1),(76,1),(76,2),(76,1),(79,1),(72,1.5),(74,.5),(76,4),
          (77,1),(77,1),(77,1.5),(77,.5),(77,1),(76,1),(76,1),(76,.5),(76,.5),(79,1),(79,1),(77,1),(74,1),(72,4)]
JINGLE_CH = "C C C C F C D G C C C C F C G C".split()
DECK = [(79,1.5),(77,.5),(76,1),(74,1),(72,1),(74,1),(76,1),(72,1),(74,.5),(76,.5),(77,.5),(74,.5),(76,1.5),(74,.5),(72,1),(71,1),(72,2)]
DECK_B = [(74,1.5),(76,.5),(77,1),(74,1),(76,1.5),(77,.5),(79,1),(74,1),(76,.5),(78,.5),(79,1),(81,.5),(83,.5),(84,1),(83,1),(81,1),(79,2)]
DECK_C = [(79,1.5),(77,.5),(76,1),(74,1),(72,1),(74,1),(76,1),(72,1),(81,.5),(81,.5),(81,.5),(81,.5),(79,1.5),(77,.5),(76,1),(74,1),(72,2)]
DECK_ALL = DECK + DECK + DECK_B + DECK_C
DECK_CH = "C C G C C C G C G C G G C C F C".split()
WISH = [(67,1),(72,1),(72,.5),(74,.5),(72,.5),(71,.5),(69,1),(69,1),(69,1),(74,1),(74,.5),(76,.5),(74,.5),(72,.5),(71,1),(67,1),(67,1),
        (76,1),(76,.5),(77,.5),(76,.5),(74,.5),(72,1),(69,1),(67,.5),(67,.5),(69,1),(74,1),(71,1),(72,2)]
WISH_CH = "C F D G E F G C".split()
ROOT = dict(C=48, D=50, E=52, F=53, G=43, A=45)
TRIAD = dict(C=(60,64,67), D=(62,66,69), E=(64,68,71), F=(60,65,69), G=(59,62,67), A=(60,64,69))

NOTES = []                                                       # (seconds, midi note, beats), for the lights to follow

def play(track, at, tune, chords, bpm, meter, pickup=0, repeat=2):
    b = 60 / bpm
    for r in range(repeat):
        t = at
        for m, d in tune:
            if m:
                mix(track, bell(m), t, .5); NOTES.append((round(t, 3), m, round(d * b, 3)))
                if r: mix(track, bell(m + 12, 1, .5), t, .16); mix(track, bell(m - 12, 1.2, .3), t, .22)
            t += d * b
        for i, c in enumerate(chords):
            s = at + (pickup + i * meter) * b
            for k in range(meter):
                if k == 0: mix(track, bass(ROOT[c], b * 1.8), s, .55)
                else:
                    if meter == 4 and k == 2: mix(track, bass(ROOT[c] + 7, b * 1.6), s + 2 * b, .4)
                    for n in TRIAD[c]: mix(track, bell(n, .6, .3), s + k * b, .085)
                mix(track, jingle(), s + k * b, .035); mix(track, jingle(), s + (k + .5) * b, .02)
        at = t
    return at

def carols():
    x = np.zeros(SR * 150)
    t = play(x, .1, JINGLE, JINGLE_CH, 196, 4)
    t = play(x, t + .6, DECK_ALL, DECK_CH, 176, 4, repeat=1)
    t = play(x, t + .6, WISH, WISH_CH, 168, 3, pickup=1)
    n = int((t + .5) * SR); return echo(x[:n], .2, 1.2)[:n]

def sleigh_loop(secs=4.0):
    x = np.zeros(int((secs + .5) * SR))
    for i in range(int(secs * 8)):
        mix(x, jingle(.2), i / 8 + rng.uniform(0, .012), [1, .35, .6, .35][i % 4])
    n = int(secs * SR); y = x[:n]; y[:len(x) - n] += x[n:]; return y

def murmur(tts, secs=9.0):
    """Many overlapping quiet conversations: happy, unintelligible."""
    lines = ["Oh look at that one, it is so pretty!", "Come on, let's ride the carousel again.", "Can I have some hot chocolate please?",
             "Ha ha ha! That was so fun!", "Wow, look at all the lights.", "Where shall we go for supper after this?", "Take a photo of us here!"]
    n = int(secs * SR); x = np.zeros(n)
    for i, line in enumerate(lines * 3):
        v = ["af_bella", "am_michael", "af_nicole", "bf_emma", "am_puck", "af_sky", "bm_daniel"][(i * 3 + i // 7) % 7]
        a, _ = tts.create(line, voice=v, speed=1.05, lang="en-us"); i0 = rng.integers(0, n)
        idx = (i0 + np.arange(len(a))) % n; np.add.at(x, idx, np.asarray(a) * rng.uniform(.4, 1))
    y = np.concatenate([x, x]); y = filt(filt(y, "lowpass", 1700), "highpass", 180)
    return y[n:]

def lion_drum():
    """Two bars of lion-dance drum and cymbals, looping"""
    beat = 60 / 126; n = int(8 * beat * SR); x = np.zeros(n + SR)
    def drum(f, g):
        t = np.arange(int(.45 * SR)) / SR; return g * (np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 26)) / 26)) * np.exp(-9 * t) + .25 * filt(rng.normal(size=len(t)), "lowpass", 2400) * np.exp(-55 * t))
    def rim(): t = np.arange(int(.06 * SR)) / SR; return .5 * np.sin(2 * np.pi * 1900 * t) * np.exp(-90 * t)
    def cymbal(d): t = np.arange(int(d * SR)) / SR; return fade(filt(rng.normal(size=len(t)), "highpass", 4200) * np.exp(-t * 3.2 / d) + .2 * sum(np.sin(2 * np.pi * f * t) for f in (3170, 4630, 5510)) * np.exp(-t * 5 / d), .001, .03)
    for q in (0, 1, 1.5, 2, 3, 3.5, 4, 4.25, 4.5, 4.75, 5, 5.5, 6, 7): mix(x, drum(78 if q % 2 == 0 else 104, 1 if q % 1 == 0 else .7), q * beat)
    for q in (.5, 2.5, 6.5, 7.5): mix(x, rim(), q * beat)
    for q in range(8): mix(x, cymbal(.42 if q % 2 == 0 else .16), q * beat, .17)
    y = x[:n]; y[:SR] += x[n:]; return y

def effects():
    t = np.arange(int(.9 * SR)) / SR
    save("ding", bell(88, .9) * .8 + np.concatenate([np.zeros(int(.09 * SR)), bell(93, .81)]), "64k")
    n = rng.normal(size=int(2.2 * SR)); t = np.arange(len(n)) / SR
    boom = filt(n, "lowpass", 140, 3) * np.exp(-4 * t) * 9 + filt(n, "lowpass", 900) * np.exp(-9 * t) * 1.2
    crack = filt(n, "highpass", 2500) * (rng.random(len(n)) < .012 * np.exp(-1.2 * t)) * np.clip((t - .25) * 8, 0, 1) * 3
    save("firework", fade(boom + filt(crack, "lowpass", 9000), .002, .4), "64k")
    out = np.zeros(int(1.6 * SR))
    for i in range(20): mix(out, bell(int(84 + [0, 4, 7, 12, 16][i % 5] + (i // 5) * 3), .6, .5), i * .045, .4)
    save("sparkle", echo(out, .25, .6), "64k")


def main():
    p = argparse.ArgumentParser(); p.add_argument("--model-dir", default=".")
    p.add_argument("--voice-only", action="store_true"); a = p.parse_args()
    from kokoro_onnx import Kokoro
    d = pathlib.Path(a.model_dir); tts = Kokoro(str(d / "kokoro-v1.0.int8.onnx"), str(d / "voices-v1.0.bin"))
    OUT.mkdir(exist_ok=True)
    H = hohoho(tts, [(.27, 205, 140), (.27, 196, 132), (.27, 186, 124), (.7, 178, 92)])
    merry = lambda end=(215, 190, 120): call(tts, "Merry Christmas!", [(1.9, (150, 205, 235, 240, 190)), (1.5, (215, 265, 245)), (1.7, end)])       # Meeerry!
    save_voice("hohoho", H); save_voice("merry", H, merry())
    save_voice("singapore", merry((215, 200, 175)), call(tts, "Singapore!", [(1.35, (215, 270, 235)), (1.3, (235, 225)), (2.2, (260, 240, 130))]), H)
    save_voice("goodnight", merry((215, 200, 175)), call(tts, "To all, and to all, a good night!", [(1.2, (175, 220, 175, 205, 240)), (1.25, (240, 220, 165)), (1.6, (195, 185, 240, 225, 110))]), H)
    save_voice("newyear", H, call(tts, "Happy New Year!", [(1.3, (225, 275, 260)), (1.6, (210, 235, 285, 280, 220, 125))]))
    if a.voice_only: return
    c = carols(); save("carols", c, "96k"); (OUT / "carols.json").write_text(json.dumps(dict(length=round(len(c) / SR, 3), notes=NOTES), separators=(",", ":")))
    save("liondrum", lion_drum(), "80k"); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "1", "-b:a", "32k", str(OUT / "silence.mp3")], check=True)
    save("sleighbells", sleigh_loop(), "64k"); save("murmur", murmur(tts), "56k")
    effects()

if __name__ == "__main__":
    main()
