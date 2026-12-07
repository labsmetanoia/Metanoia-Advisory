#!/usr/bin/env python3
"""Original music bed for the brand introduction film.

Everything here is synthesised from sine waves and noise, so there is nothing to license and
nothing to pay for. 100 beats a minute, D major, cut to the film's scene times (see film.html).

Usage: python3 music.py <out.wav>
"""
import sys
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
DUR = 82.0
BEAT = 0.6
BAR = 2.4
N = int(SR * (DUR + 4))
rng = np.random.default_rng(7)

dry = {k: np.zeros((N, 2)) for k in ("pad", "keys", "bass", "drums", "fx")}


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def put(bus, t0, sig, pan=0.0, gain=1.0):
    """Add a mono or stereo signal at t0 seconds; pan is -1 (left) to 1 (right)."""
    i = max(0, int(round(t0 * SR)))
    if i >= N:
        return
    if sig.ndim == 1:
        a = (pan + 1) * np.pi / 4
        sig = np.stack([sig * np.cos(a), sig * np.sin(a)], axis=1) * 1.4142
    n = min(len(sig), N - i)
    dry[bus][i:i + n] += sig[:n] * gain


def band(x, lo=None, hi=None, order=2):
    if lo and hi:
        sos = butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    elif lo:
        sos = butter(order, lo, btype="high", fs=SR, output="sos")
    else:
        sos = butter(order, hi, btype="low", fs=SR, output="sos")
    return sosfilt(sos, x, axis=0)


def ramp(n, a, r, total):
    """Raised-cosine attack and release."""
    e = np.ones(total)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, na))
    e[total - nr:] = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, nr))
    return e


def pad(notes, t0, dur, amp=1.0, attack=0.9, release=1.8, bright=1.7):
    """Warm sustained chord: a few detuned voices per note, soft upper harmonics."""
    total = int((dur + release) * SR)
    t = np.arange(total) / SR
    out = np.zeros((total, 2))
    for m in notes:
        f = hz(m)
        for ch, cents in ((0, -7), (0, 2), (1, -2), (1, 7)):
            ff = f * 2 ** (cents / 1200)
            v = np.zeros(total)
            for h in range(1, 7):
                if ff * h > 5000:
                    break
                v += np.sin(2 * np.pi * ff * h * t + rng.uniform(0, 6.28)) / h ** bright
            out[:, ch] += v
    out *= ramp(total, attack, release, total)[:, None]
    out *= (1 + 0.08 * np.sin(2 * np.pi * 0.17 * t + rng.uniform(0, 6.28)))[:, None]
    put("pad", t0, out, gain=0.062 * amp / max(1, len(notes)) ** 0.5)


def key(m, t0, amp=1.0, pan=0.0, tau=0.9):
    """Soft felt-piano note: decaying harmonics, higher ones fade sooner."""
    f = hz(m)
    total = int(min(4.0, tau * 5) * SR)
    t = np.arange(total) / SR
    v = np.zeros(total)
    for h, a in enumerate((1, .55, .28, .16, .08, .04), start=1):
        v += a * np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t / (tau / (1 + 0.45 * (h - 1))))
    v *= np.minimum(1, t / 0.006)
    v[-200:] *= np.linspace(1, 0, 200)
    put("keys", t0, v, pan, 0.16 * amp)


def bass(m, t0, dur, amp=1.0):
    f = hz(m)
    total = int((dur + 0.2) * SR)
    t = np.arange(total) / SR
    v = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) + 0.2 * np.sin(6 * np.pi * f * t)
    e = np.minimum(1, t / 0.02) * (0.7 + 0.3 * np.exp(-t / 0.25))
    e[-int(0.2 * SR):] *= np.linspace(1, 0, int(0.2 * SR))
    put("bass", t0, v * e, 0, 0.115 * amp)


def kick(t0, amp=1.0):
    t = np.arange(int(0.4 * SR)) / SR
    f = 46 + 95 * np.exp(-t / 0.028)
    v = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    put("drums", t0, v, 0, 0.42 * amp)


def snap(t0, amp=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    v = band(rng.standard_normal(n), 1300, 4200) * np.exp(-t / 0.045)
    put("drums", t0, v, 0.1, 0.16 * amp)


def shaker(t0, amp=1.0, pan=0.3):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    v = band(rng.standard_normal(n), 6500) * np.minimum(1, t / 0.004) * np.exp(-t / 0.03)
    put("drums", t0, v, pan, 0.07 * amp)


def wash(t0, dur, amp=1.0, lo=300, hi=7000, shape="fall"):
    """Noise swell: 'rise' builds into a cut, 'fall' is the tail after a hit, 'pass' is a wipe going by."""
    n = int(dur * SR)
    t = np.arange(n) / dur / SR
    x = rng.standard_normal((n, 2))
    lowv, highv = band(x, lo, lo * 3), band(x, hi / 3, hi)
    if shape == "rise":
        v = (lowv * (1 - t)[:, None] + highv * t[:, None]) * (t ** 2.2)[:, None]
        v[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))[:, None]
    elif shape == "fall":
        v = (highv * (1 - t)[:, None] + lowv * t[:, None]) * np.exp(-t * 5)[:, None]
        v[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))[:, None]
    else:
        e = np.sin(np.pi * t) ** 2
        v = band(x, lo, hi) * e[:, None]
        v[:, 0] *= np.cos(t * np.pi / 2)
        v[:, 1] *= np.sin(t * np.pi / 2)
    put("fx", t0, v, gain=0.1 * amp)


def hit(t0, chord, amp=1.0):
    """The arrival on a scene change: low thump, a soft wash, and the chord struck once."""
    t = np.arange(int(1.6 * SR)) / SR
    f = 40 + 50 * np.exp(-t / 0.06)
    put("drums", t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5), 0, 0.4 * amp)
    wash(t0, 2.6, 0.9 * amp, shape="fall")
    for i, m in enumerate(chord):
        key(m, t0 + 0.004 * i, 0.55 * amp, pan=(-0.5 + i / max(1, len(chord) - 1)) * 0.8, tau=1.8)


# Chords: (bass note, pad voicing, arpeggio for one bar of eight quavers)
CH = {
    "Bm": (35, [47, 54, 57, 62, 66], [71, 74, 78, 74, 81, 78, 74, 78]),
    "G":  (31, [43, 50, 59, 62, 66], [67, 71, 74, 71, 78, 74, 71, 74]),
    "D":  (38, [50, 57, 62, 66, 69], [69, 74, 78, 74, 81, 78, 74, 78]),
    "A":  (33, [45, 52, 57, 61, 64], [69, 73, 76, 73, 81, 76, 73, 76]),
    "Em": (28, [40, 52, 55, 59, 62], [67, 71, 74, 71, 76, 74, 71, 74]),
    "As": (33, [45, 52, 57, 62, 64], [69, 74, 76, 74, 81, 76, 74, 76]),
}

# (start, length in seconds, chord, layers)
PLAN = [
    (0.0, 3.6, "Bm", ""), (3.6, 2.4, "G", ""),
    (6.0, 2.4, "Bm", "a b"), (8.4, 2.4, "G", "a b"), (10.8, 2.4, "D", "a b"), (13.2, 2.4, "A", "a b"),
    (15.6, 2.4, "Em", "p b"), (18.0, 2.4, "G", "p b"), (20.4, 3.6, "As", "P b"),
    (24.0, 2.4, "D", "A b k s H"), (26.4, 2.4, "G", "A b k s"),
    (28.8, 2.4, "Bm", "a b k h"), (31.2, 2.4, "A", "a b k"),
    (33.6, 2.4, "G", "a b k s c"), (36.0, 2.4, "D", "a b k s c"), (38.4, 2.4, "Bm", "a b k s c"), (40.8, 2.4, "A", "a b k s c"),
    (43.2, 2.4, "G", "a b k s c"), (45.6, 2.4, "A", "a b k s c"),
    (48.0, 2.4, "Bm", "A b k s c H"), (50.4, 2.4, "G", "A b k s c"), (52.8, 2.4, "D", "A b k s c"), (55.2, 2.4, "A", "A b k s c"),
    (57.6, 2.4, "G", "A b k s"),
    (60.0, 2.4, "Em", ""), (62.4, 2.4, "G", "b"), (64.8, 2.4, "A", "p b"),
    (67.2, 2.4, "D", "a b k s c h"), (69.6, 2.4, "G", "a b k s c"),
    (72.0, 4.8, "D", "H q"), (76.8, 2.4, "G", "q"), (79.2, 2.8, "D", "f"),
]

for t0, dur, name, layers in PLAN:
    root, voicing, arp = CH[name]
    L = layers.split()
    swell = "P" in L
    pad(voicing, t0 - 0.15, dur, amp=1.25 if swell else 1.0, attack=2.6 if swell else (1.6 if t0 == 0 else 0.7),
        release=3.5 if "f" in L else 1.6)
    bars = dur / BAR
    for b in range(int(round(bars * 8))):                # quavers
        tq = t0 + b * BEAT / 2
        step = b % 8
        if "a" in L or "A" in L:
            key(arp[step], tq, 0.5 if step % 2 else 0.62, pan=-0.35 if step % 2 else 0.35, tau=0.55)
            if "A" in L and step in (0, 4):
                key(arp[step] + 12, tq, 0.3, pan=0.0, tau=0.8)
        if "p" in L or "P" in L:                       # one repeated note: holding the breath
            grow = (b / (bars * 8)) if "P" in L else 0.3
            key(69, tq, 0.25 + 0.4 * grow, pan=0.0, tau=0.3)
        if "s" in L:
            shaker(tq, 1.0 if step % 2 else 0.55, pan=0.35 if step % 2 else -0.35)
    for b in range(int(round(bars * 4))):                # crotchets
        tb = t0 + b * BEAT
        step = b % 4
        if "k" in L and step in (0, 2):
            kick(tb, 1.0 if step == 0 else 0.8)
        if "c" in L and step in (1, 3):
            snap(tb)
        if "q" in L:
            key(arp[(b * 2) % 8], tb, 0.55, pan=0.3 if b % 2 else -0.3, tau=1.3)
    if "b" in L:
        for k in range(int(round(bars * 2))):            # two bass notes a bar
            bass(root + (12 if root < 33 else 0), t0 + k * BAR / 2, BAR / 2 - 0.12, 1.0 if k % 2 == 0 else 0.8)
    if "H" in L:
        hit(t0, [v + 12 for v in voicing[1:]] + [voicing[1] + 24], 1.0)
        bass(root + (12 if root < 33 else 0), t0, 2.0, 1.2)
    if "h" in L:
        hit(t0, [v + 12 for v in voicing[1:]], 0.55)
    if "f" in L:
        for i, m in enumerate([50, 57, 62, 66, 69, 74]):
            key(m, t0 + i * 0.07, 0.7, pan=(-0.5 + i / 5) * 0.8, tau=2.2)

# The words of the opening line, one note each
for t, m in ((1.2, 78), (2.4, 74), (3.6, 71), (4.25, 62), (4.25, 69)):
    key(m, t, 0.75, tau=1.6)
# The typed line: sparse notes, then the highlight
for t, m in ((60.6, 71), (61.8, 74), (63.0, 79), (64.25, 78), (64.25, 66), (65.1, 81)):
    key(m, t, 0.7, tau=1.6)
# A small melody over the gold field and the name
for t, m in ((25.2, 78), (26.4, 83), (27.6, 81), (30.0, 78), (31.2, 76), (32.4, 73)):
    key(m, t, 0.6, tau=1.4)
# Close: the name, the line, the address
for t, m in ((72.6, 81), (73.5, 78), (74.4, 74), (75.6, 69)):
    key(m, t, 0.6, tau=2.0)

# Builds into the cuts, and the wipes passing
wash(21.6, 2.4, 1.3, shape="rise")
wash(46.8, 1.2, 0.8, shape="rise")
wash(66.0, 1.2, 0.8, shape="rise")
wash(70.8, 1.2, 1.0, shape="rise")
for t in (23.7, 28.8, 48.0, 67.2, 71.65):
    wash(t, 0.9, 0.8, lo=500, hi=6000, shape="pass")

# Room: one synthetic reverb shared by everything, more on the keys and pad than on the drums
n_ir = int(2.6 * SR)
t = np.arange(n_ir) / SR
ir = rng.standard_normal((n_ir, 2)) * np.exp(-t / 0.5)[:, None]
ir = band(ir, 180, 5200)
ir[:int(0.012 * SR)] = 0
ir /= np.sqrt((ir ** 2).sum(axis=0))
send = dry["pad"] * 0.5 + dry["keys"] * 0.75 + dry["drums"] * 0.12 + dry["fx"] * 0.5
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in (0, 1)], axis=1)
mix = dry["pad"] + dry["keys"] + dry["bass"] + dry["drums"] + dry["fx"] + wet * 0.55
mix = band(mix, 38)                                     # nothing below hearing

# Fade in and out, keep the peaks gentle, leave headroom
t = np.arange(N) / SR
env = np.minimum(1, t / 0.8) * np.clip((DUR - t) / 2.6, 0, 1) ** 1.5
mix *= env[:, None]
mix = mix[:int(DUR * SR)]
mix = np.tanh(mix / np.abs(mix).max() * 1.6) / np.tanh(1.6)
mix *= 0.84
pcm = (mix * 32767).astype("<i2")

import wave
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1], "peak", float(np.abs(mix).max()))
