"""Compose la musique provisoire et les bruitages, sur deux pistes séparées.

Tout est synthétisé ici : aucun échantillon, aucune voix. Les sons suivent le
calendrier de src/config.ts : si un plan est retiré, relancer `npm run son`.
"""
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / "assets" / "derives"
SR = 48000
IPS = 30
T = 0.5  # un temps, à 120 BPM
rng = np.random.default_rng(12)

code = ("import('./src/config.ts').then(c => console.log(JSON.stringify({fichiers: c.SONS,"
        "plans: c.calendrier().map(p => ({id: p.plan.id, debut: p.debut, duree: p.duree}))})))")
cfg = json.loads(subprocess.run(["node", "-e", code], cwd=RACINE, capture_output=True, text=True, check=True).stdout)
PLANS = cfg["plans"]
TOTAL = sum(p["duree"] for p in PLANS) / IPS
IDS = {p["id"] for p in PLANS}


# ─────────────── Outils ───────────────
class Piste:
    def __init__(self):
        self.sec = np.zeros((int((TOTAL + 4) * SR), 2))
        self.salle = np.zeros_like(self.sec)

    def pose(self, son, t, vol=1.0, pan=0.0, salle=0.15):
        """Pose un son à t secondes. pan : -1 gauche, 1 droite. salle : quantité de réverbération."""
        i = int(round(t * SR))
        if i < 0 or i >= len(self.sec):
            return
        son = son[: len(self.sec) - i]
        a = (pan + 1) * np.pi / 4
        st = son[:, None] * np.array([np.cos(a), np.sin(a)]) * np.sqrt(2) * vol
        self.sec[i : i + len(son)] += st
        self.salle[i : i + len(son)] += st * salle

    def rendu(self):
        n = int(1.1 * SR)
        env = np.exp(-np.arange(n) / SR * 6.5)
        ri = filtre(rng.standard_normal((n, 2)).T, 250, 6000).T * env[:, None]
        ri /= np.sqrt((ri**2).sum(0))
        humide = np.stack([fftconvolve(self.salle[:, k], ri[:, k])[: len(self.sec)] for k in (0, 1)], 1)
        return (self.sec + humide)[: int(TOTAL * SR)]


def filtre(x, bas=None, haut=None, ordre=2):
    if bas and haut:
        s = butter(ordre, [bas, haut], "band", fs=SR, output="sos")
    elif bas:
        s = butter(ordre, bas, "high", fs=SR, output="sos")
    else:
        s = butter(ordre, haut, "low", fs=SR, output="sos")
    return sosfilt(s, x)


temps = lambda d: np.arange(int(d * SR)) / SR
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
bruit = lambda d: rng.standard_normal(int(d * SR))


def fondu(x, a=0.002, r=0.01):
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    x = x.copy()
    x[:na] *= np.linspace(0, 1, na)
    x[-nr:] *= np.linspace(1, 0, nr)
    return x


# ─────────────── Instruments ───────────────
def contrebasse(n, d=0.55, force=1.0):
    """Corde pincée (Karplus-Strong) avec un peu de caisse."""
    p = SR / hz(n) - 0.5
    N, f = int(p), p - int(p)
    dur = d + 0.12
    x = np.zeros(int(dur * SR))
    exc = filtre(rng.standard_normal(N), haut=900 + 900 * force)
    x[:N] = exc - exc.mean()
    extinction = 0.7 + 0.5 * d  # secondes pour s'éteindre : une corde pincée, pas un archet
    boucle = np.convolve([0.5, 0.5], [1 - f, f]) * 10 ** (-3 / (extinction * hz(n)))
    a = np.zeros(N + 3)
    a[0] = 1
    a[N : N + 3] -= boucle
    y = lfilter([1], a, x)
    y = filtre(y, 35, 1500) + 0.5 * filtre(y, 70, 180)
    t = temps(dur)[: len(y)]
    y = y * np.where(t < d, 1, np.exp(-(t - d) * 40))
    doigt = filtre(bruit(0.02), 300, 1800) * np.exp(-temps(0.02) * 200) * 0.25
    y[: len(doigt)] += doigt * np.abs(y).max()
    return fondu(y / np.abs(y).max(), 0.001, 0.02)


def piano(n, d=0.5, force=0.6):
    """Piano feutré : peu d'aigus, un soupçon de mécanique."""
    f, dur = hz(n), d + 0.25
    t = temps(dur)
    y = np.zeros_like(t)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 7000:
            break
        amp = np.exp(-(k - 1) * (1.05 - 0.45 * force)) / k**0.3
        for ecart in (-0.0004, 0.0005):
            y += amp * np.sin(2 * np.pi * fk * (1 + ecart) * t + k) * np.exp(-t * (1.3 + 0.9 * k + f / 500))
    y *= np.where(t < d, 1, np.exp(-(t - d) * 18))
    feutre = filtre(bruit(0.05), 150, 900) * np.exp(-temps(0.05) * 90)
    y[: len(feutre)] += feutre * 0.25
    return fondu(y / np.abs(y).max(), 0.004, 0.03)


def doigts():
    """Claquement de doigts."""
    t = temps(0.16)
    x = bruit(0.16)
    y = filtre(x, 1500, 3400) * np.exp(-t * 75) + 0.5 * filtre(x, 900, 1500) * np.exp(-t * 45)
    pre = np.zeros_like(y)
    k = int(0.011 * SR)
    pre[k:] = y[:-k]
    y = 0.35 * y + pre
    return fondu(y / np.abs(y).max(), 0.0005)


def balai(d=0.22, accent=False):
    t = temps(d)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 if not accent else np.exp(-t * 22)
    y = filtre(bruit(d), 2600, 9500) * env
    return fondu(y / np.abs(y).max(), 0.003)


def modes(freqs, chutes, amps, d):
    t = temps(d)
    y = sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t * c) for i, (f, c, a) in enumerate(zip(freqs, chutes, amps)))
    return y


def plaque(aigu=1.0):
    """Plaque de four tapotée."""
    y = modes(np.array([310, 742, 1183, 1721, 2540, 3390]) * aigu, [16, 20, 24, 30, 38, 50], [1, 0.7, 0.55, 0.4, 0.25, 0.15], 0.35)
    y[: int(0.01 * SR)] += filtre(bruit(0.01), 800, 5000) * 0.8
    return fondu(y / np.abs(y).max(), 0.0005)


def fouet(d=0.12):
    """Fouet contre un cul-de-poule."""
    t = temps(d)
    y = filtre(bruit(d), 4200, 10000) * np.sin(np.pi * t / d) ** 2
    y = y / np.abs(y).max() + 0.25 * modes([3150, 4720, 6100], [45, 55, 70], [1, 0.7, 0.4], d)
    return fondu(y / np.abs(y).max())


def tic(f=2300):
    y = modes([f, f * 1.61, f * 2.4], [170, 220, 280], [1, 0.6, 0.3], 0.05)
    return fondu(y / np.abs(y).max(), 0.0003)


def clochette(f=1760, d=1.2):
    """Minuterie de four."""
    y = modes([f, f * 2.01, f * 2.98, f * 4.1], [3.5, 5, 8, 12], [1, 0.45, 0.25, 0.12], d)
    return fondu(y / np.abs(y).max(), 0.001, 0.1)


def marimba(n, d=0.5):
    f = hz(n)
    y = modes([f, f * 3.93, f * 9.2], [7, 18, 40], [1, 0.28, 0.08], d)
    return fondu(y / np.abs(y).max(), 0.0015, 0.05)


def souffle(d, f0, f1, montee=0.5):
    """Mouvement d'air dont la hauteur glisse de f0 à f1."""
    n = int(d * SR)
    y, x = np.zeros(n), rng.standard_normal(n)
    bloc = 1024
    fen = np.hanning(bloc)
    for i in range(0, n - bloc, bloc // 2):
        f = f0 * (f1 / f0) ** (i / n)
        spectre = np.fft.rfft(x[i : i + bloc] * fen)
        fr = np.fft.rfftfreq(bloc, 1 / SR) + 1
        spectre *= np.exp(-(np.log2(fr / f) ** 2) / 0.6)
        y[i : i + bloc] += np.fft.irfft(spectre)
    t = np.linspace(0, 1, n)
    env = np.where(t < montee, (t / montee) ** 2, ((1 - t) / (1 - montee)) ** 1.6)
    y *= env
    return y / np.abs(y).max()


def bulle(f0=420, f1=820, d=0.09):
    t = temps(d)
    f = f0 * (f1 / f0) ** (t / d)
    return fondu(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28), 0.002, 0.02)


def anche(freqs):
    """Note tenue douce, proche d'une clarinette. freqs : hauteur à chaque instant."""
    ph = 2 * np.pi * np.cumsum(freqs) / SR
    return np.sin(ph) + 0.32 * np.sin(3 * ph) + 0.1 * np.sin(5 * ph) + 0.12 * np.sin(2 * ph)


# ─────────────── Musique ───────────────
# Accords : (basse, notes du piano), autour de fa majeur.
A = {
    "F6": (41, [57, 60, 62, 65]), "D7": (38, [54, 60, 62, 66]), "Gm7": (43, [58, 62, 65, 67]), "C7": (36, [58, 60, 64, 67]),
    "Bb6": (46, [58, 62, 65, 67]), "Bdim": (47, [56, 59, 62, 65]), "F/C": (36, [57, 60, 65, 69]), "Dm7": (38, [57, 60, 62, 65]),
    "Eb6": (39, [55, 58, 60, 63]), "Fm7": (41, [56, 60, 63, 65]), "Bb7": (34, [56, 58, 62, 65]),
}
QUINTE = {"Bdim": 6, "F/C": 5}
# Petites phrases malicieuses : (temps dans le plan, note, durée en temps).
R1 = [(0, 72, .4), (.5, 74, .4), (1, 72, .4), (1.5, 69, .9), (3, 68, .25), (3.5, 69, .4)]
R2 = [(0, 72, .4), (.5, 74, .4), (1, 72, .4), (1.5, 66, .9), (3, 69, .4), (3.5, 72, .4)]
R3 = [(0, 74, .4), (.5, 77, .4), (1, 74, .4), (1.5, 70, .9), (2.5, 67, .4), (3, 70, .8)]
R4 = [(0, 76, .4), (.5, 74, .4), (1, 72, .4), (1.5, 70, .4), (2, 67, .9), (3.5, 71, .4)]
R5 = [(0, 72, .4), (1, 77, .4), (1.5, 76, .4), (2, 74, .4), (2.5, 72, .9)]
dec = lambda r, m, h=0: [(b + 4 * m, n + h, d) for b, n, d in r]
# plan : (accords par mesure, énergie 0-3, mélodie)
PARTITION = {
    "facture": (["F6", "D7", "Gm7"], 1, []),
    "ingredients": (["C7", "F6"], 2, [(5, 69, .4), (5.5, 72, .4), (6, 74, .4), (7, 72, .4)]),
    "dictee": (["Dm7", "Gm7"], 0, []),
    "preparation": (["C7", "F6", "D7"], 2, dec(R4, 0) + dec(R1, 1)[:4]),
    "cout": (["Eb6", "Fm7", "Bb7"], 1, [(0, 63, .8), (1, 62, .8), (2, 60, 1.8), (8, 65, .8), (9, 63, .8), (10, 58, 1.6)]),
    "production": (["F6", "D7"], 3, dec(R1, 0) + dec(R2, 1)),
    "planning": (["Gm7", "C7", "F6"], 3, dec(R3, 0) + dec(R4, 1) + dec(R5, 2)),
    "ventes": (["Bb6", "Bdim", "F/C"], 3, dec(R3, 0) + [(8.5, 72, .4), (9, 69, .4), (9.5, 72, .4), (10, 77, 1.4)]),
    "simulation": (["Gm7", "C7", "F6"], 3, [(0, 67, .4), (.5, 70, .4), (1, 72, .4), (1.5, 74, .9), (3, 74, .4), (3.5, 76, .4), (4, 76, .4), (4.5, 77, .4),
                                          (5, 79, .4), (5.5, 82, .4)] + [(8, 77, .4), (8.5, 74, .4), (9, 72, .4), (9.5, 69, .4), (10, 65, 1)]),
    "inventaire": (["F6", "D7", "Gm7"], 3, dec(R1, 0) + dec(R2, 1) + dec(R3, 2)),
    "commande": (["C7", "F6", "D7"], 3, dec(R4, 0) + dec(R5, 1) + dec(R2, 2)),
    "equipe": (["Bb6", "Bdim", "F/C", "D7", "Gm7"], 0, [(2.5, 74, .4), (3, 72, .8), (6.5, 71, .4), (7, 74, .8), (10.5, 72, .4), (11, 69, .8),
                                                         (14.5, 72, .4), (15, 66, .8), (18, 70, .4), (18.5, 72, .4), (19, 74, .4), (19.5, 76, .4)]),
    "boucle": (["F6", "D7"], 3, dec(R1, 0) + dec(R2, 1) + dec(R5, 0, 12) + [(4, 78, .4), (5, 81, .4), (6, 78, .4), (7, 81, .4)]),
}
mus = Piste()


def rythme(debut, accords, energie, graves=1.0):
    for m, nom in enumerate(accords):
        t0 = debut + m * 4 * T
        basse, notes = A[nom]
        q = QUINTE.get(nom, 7)
        ligne = [(0, basse), (2, basse + (q if basse + q < 50 else q - 12))]
        if energie >= 2:
            suivant = A[accords[m + 1]][0] if m + 1 < len(accords) else 41
            ligne += [(1, basse + (4 if nom not in ("Gm7", "Dm7", "Fm7", "Bdim") else 3)), (3, suivant + (1 if suivant < basse else -1))]
        for b, n in ligne:
            mus.pose(contrebasse(n, 0.42 if energie else 0.85), t0 + b * T, 0.62 * graves, -0.05, 0.08)
        # Piano : contretemps courts, ou accords posés dans les passages calmes.
        if energie == 0:
            for i, n in enumerate(notes):
                mus.pose(piano(n, 1.7, 0.35), t0 + 0.012 * i, 0.085, -0.25 + 0.15 * i, 0.35)
        else:
            for b in ([1, 3] if energie == 1 else [0.5, 1.5, 2.5, 3.5] if energie == 3 else [1, 2.5]):
                for i, n in enumerate(notes):
                    mus.pose(piano(n, 0.16, 0.5), t0 + b * T + 0.004 * i, 0.085, -0.3 + 0.12 * i, 0.2)
        # Doigts sur 2 et 4, balais, ustensiles.
        if energie >= 1:
            for b in (1, 3):
                mus.pose(doigts(), t0 + b * T, 0.34 if energie > 1 else 0.24, 0.3, 0.3)
        if energie >= 2:
            for b in range(4):
                mus.pose(balai(), t0 + b * T - 0.05, 0.1, -0.4, 0.1)
                mus.pose(balai(0.1, True), t0 + (b + 0.5) * T, 0.11, -0.35, 0.1)
        if energie >= 3:
            for b in (0.5, 0.75, 2.5, 2.75, 3.5):
                mus.pose(fouet(), t0 + b * T, 0.09, 0.55, 0.15)
            mus.pose(plaque(), t0 + 1.5 * T, 0.1, -0.6, 0.2)
            mus.pose(plaque(1.26), t0 + 3.5 * T, 0.09, -0.6, 0.2)
        if energie == 0:
            mus.pose(balai(0.9), t0 + 0.5 * T, 0.05, -0.3, 0.2)
            mus.pose(balai(0.9), t0 + 2.5 * T, 0.05, 0.3, 0.2)


def accroche(d0):
    t = temps(4.2)
    y = anche(np.full(len(t), hz(60)) * (1 + 0.0015 * np.sin(2 * np.pi * 4.6 * t)))
    y = filtre(y, haut=1100) * np.minimum(1, t / 1.4) * np.minimum(1, (4.2 - t) / 0.5)
    mus.pose(y, d0, 0.07, 0, 0.6)
    mus.pose(piano(72, 2, 0.25), d0 + 2, 0.1, 0.2, 0.6)
    for b, v in ((6, 0.7), (7, 0.5)):
        mus.pose(contrebasse(41, 0.4), d0 + b * T, v, 0, 0.1)


def ecarts(d0):
    # Deux notes à l'unisson, puis l'une se désaccorde à 4 s ; silence ; trois questions.
    d = 5.1
    t = temps(d)
    env = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.03)
    monte = (np.clip(t - 4, 0, None) / 1.1) ** 1.4 * 1.25
    grave = np.full(len(t), hz(69))
    for f, pan in ((grave, -0.35), (hz(69 + monte), 0.35)):
        mus.pose(filtre(anche(f), haut=1800) * env * (1 + 0.6 * np.clip(t - 4, 0, 1)), d0, 0.062, pan, 0.35)
    for b in range(8):
        for n, pan in ((57, -0.3), (69, 0.3)):
            mus.pose(piano(n, 0.35, 0.45), d0 + b * T, 0.13, pan, 0.3)
        if b % 2 == 0:
            mus.pose(contrebasse(33 + 12 if b % 4 else 33, 0.8), d0 + b * T, 0.4, 0, 0.1)
    for i in range(3):
        mus.pose(contrebasse(41 - i, 0.2), d0 + 5.5 + i * 0.25, 0.75, 0, 0.12)
        for n in (53 - i, 59 - i, 63 - i):
            mus.pose(piano(n, 0.12, 0.8), d0 + 5.5 + i * 0.25, 0.13, 0, 0.3)
    for b, n in ((12.5, 36), (13, 36), (14, 36), (14.5, 38), (15, 40), (15.5, 40)):
        mus.pose(contrebasse(n, 0.2), d0 + b * T, 0.5, 0, 0.1)
    for b in (13, 14, 15):
        mus.pose(doigts(), d0 + b * T, 0.12, 0.3, 0.3)


def signature(d0):
    for b, nom in ((0, "Gm7"), (2, "C7")):
        basse, notes = A[nom]
        for k in (0, 1):
            mus.pose(contrebasse(basse + 7 * k, 0.4), d0 + (b + k) * T, 0.62, 0, 0.1)
            mus.pose(doigts(), d0 + (b + k + 0.5) * T, 0.1, 0.3, 0.3)
        for i, n in enumerate(notes):
            mus.pose(piano(n, 0.8, 0.55), d0 + b * T + 0.01 * i, 0.12, -0.3 + 0.2 * i, 0.3)
    for b, n in ((1, 74), (1.5, 77), (2, 76), (2.5, 74), (3, 70), (3.5, 71)):
        mus.pose(piano(n, 0.3, 0.6), d0 + b * T, 0.17, 0.15, 0.3)
    # Accord final, puis une dernière petite note sur la bouchée.
    mus.pose(contrebasse(41, 1.6), d0 + 4 * T, 0.75, 0, 0.15)
    for i, n in enumerate((53, 57, 60, 62, 65, 72)):
        mus.pose(piano(n, 1.6, 0.6), d0 + 4 * T + 0.018 * i, 0.14, -0.4 + 0.16 * i, 0.45)
    for i, n in enumerate((84, 89)):
        mus.pose(piano(n, 0.7, 0.7), d0 + 6 * T + 0.05 * i, 0.12, 0.25, 0.5)


for p in PLANS:
    d0 = p["debut"] / IPS
    if p["id"] in ("accroche", "ecarts", "signature"):
        globals()[p["id"]](d0)
        continue
    accords, energie, melodie = PARTITION[p["id"]]
    rythme(d0, accords, energie, 1.15 if p["id"] == "cout" else 1.0)
    for b, n, d in melodie:
        mus.pose(piano(n, d * T, 0.7), d0 + b * T, 0.2 if energie else 0.13, 0.18, 0.28)
    if p["id"] == "simulation":  # résolution sur +400 € (6e temps)
        for i, n in enumerate((65, 69, 72, 77, 81)):
            mus.pose(piano(n, 1.0, 0.8), d0 + 6 * T + 0.02 * i, 0.14, -0.3 + 0.15 * i, 0.4)
        mus.pose(contrebasse(41, 0.8), d0 + 6 * T, 0.6, 0, 0.1)

# ─────────────── Bruitages ───────────────
bru = Piste()


def b_accroche(f):
    f(souffle(0.7, 500, 1400, 0.45), 0, 0.09, 0.4)
    f(souffle(2.6, 3500, 7000, 0.5), 25, 0.012, 0)
    f(bulle(300, 520, 0.12), 60, 0.12)
    if "facture" in IDS:
        f(souffle(0.75, 300, 1500, 0.7), 114, 0.2)


def b_facture(f):
    for i in range(4):
        f(tic(2100 + 90 * i), 45 + 15 * i, 0.16, -0.4)
    f(tic(1500), 105, 0.2, -0.3)
    f(souffle(0.25, 2500, 4500, 0.4), 111, 0.06, 0.4)
    f(contrebasse(29, 0.9), 120, 0.3, 0.2)
    f(marimba(53, 0.7), 120, 0.28, 0.3)


def b_ingredients(f):
    for i in range(4):
        f(bulle(380 + 60 * i, 700 + 90 * i), 2 + 3 * i, 0.1, -0.5)
    for i, n in enumerate((79, 82, 84)):
        f(marimba(n), 30 + 15 * i, 0.22, 0.3)
    f(tic(2600), 71, 0.09, 0.3)


def b_dictee(f):
    f(bulle(620, 900, 0.1), 7, 0.13, -0.4)
    f(marimba(86, 0.3), 12, 0.09, -0.3)
    f(marimba(81, 0.3), 51, 0.09, -0.3)
    f(souffle(0.3, 900, 500, 0.4), 53, 0.05, 0.2)
    f(tic(2400), 65, 0.17, 0.2)


def b_preparation(f):
    f(souffle(0.4, 600, 1000, 0.5), 0, 0.05)
    f(marimba(57, 0.8), 60, 0.32)
    f(contrebasse(33, 0.5), 60, 0.18)
    for i, (n, pan) in enumerate(((81, -0.6), (76, 0.6), (74, 0.6), (69, -0.6))):
        f(marimba(n), 75 + 7.5 * i, 0.2 - 0.03 * i, pan)
        f(tic(2500), 75 + 7.5 * i, 0.06, pan)


def b_cout(f):
    f(bulle(350, 600), 22, 0.1, -0.4)
    f(bulle(900, 260, 0.16), 58, 0.3, -0.4)
    for i in range(11):  # compteur mécanique
        f(tic(1250 if i % 2 else 1500), 62 + 2 * i, 0.22, 0.4)
    f(marimba(51, 0.7), 84, 0.18, 0.4)


def b_production(f):
    f(tic(1700), 30, 0.24, -0.3)
    k = 31.0
    while k < 57:
        f(tic(1900 + 28 * (k - 30)), k, 0.15, -0.3)
        f(plaque(1.5 + rng.random() * 0.6), k, 0.05, rng.uniform(-0.6, 0.1))
        k += 1.3
    f(clochette(), 58, 0.17, 0.1)


def b_planning(f):
    f(souffle(0.5, 1200, 500, 0.4), 0, 0.08)
    for i, h in enumerate((65, 60, 75, 70, 120, 140)):
        f(marimba(48 + h / 7, 0.4), 30 + 7.5 * i, 0.25, -0.7 + 0.28 * i)
        f(plaque(0.8), 30 + 7.5 * i, 0.05, -0.7 + 0.28 * i)
    f(plaque(0.6), 92, 0.12, 0.5)


def b_ventes(f):
    for i, (n, pan) in enumerate(((62, -0.6), (58, -0.6), (65, 0.1), (57, 0.1), (74, 0.5))):
        f(marimba(n, 0.4), 15 + 7.5 * i, 0.24, pan)
        f(plaque(1.1), 15 + 7.5 * i, 0.04, pan)
    d = 1.05
    t = temps(d)
    fr = hz(77 - 12 * (t / d) ** 1.2)
    y = anche(fr * (1 + 0.004 * np.sin(2 * np.pi * 6 * t))) * np.sin(np.pi * t / d) ** 0.6
    f(filtre(y, haut=2600), 75, 0.075, 0.45)
    f(marimba(53, 0.6), 107, 0.2, 0.45)


def b_simulation(f):
    f(tic(1700), 44, 0.15, -0.2)
    d = 1.5
    t = temps(d)
    y = np.sin(2 * np.pi * np.cumsum(hz(60 + 12 * (t / d))) / SR) * (t / d) ** 1.4 * np.minimum(1, (d - t) / 0.03)
    f(y, 45, 0.09, 0.1)
    for i in range(10):
        f(tic(1500 + 90 * i), 48 + 4 * i, 0.05, -0.3 + 0.05 * i)
    for i, n in enumerate((77, 81, 84, 89)):
        f(clochette(hz(n), 1.4), 90 + 1.5 * i, 0.1, 0.3)


def b_ecarts(f):
    f(souffle(1.1, 300, 900, 0.85), 118, 0.07, 0.4)
    for i in range(3):
        f(plaque(0.55 - 0.05 * i), 165 + 7.5 * i, 0.4, -0.3 + 0.3 * i)
        f(tic(900), 165 + 7.5 * i, 0.2, -0.3 + 0.3 * i)


def b_inventaire(f):
    f(souffle(0.45, 1200, 400, 0.4), 0, 0.12, 0.4)
    for i in range(7):
        f(tic(1900), 28 + 2.5 * i, 0.17, 0.4)
    for i, n in enumerate((77, 79, 81, 84)):
        f(tic(1600), 60 + 15 * i, 0.3, 0.4)
        f(marimba(n, 0.35), 61 + 15 * i, 0.13, 0.4)
    f(clochette(hz(89)), 112, 0.05, -0.3)


def b_commande(f):
    f(souffle(0.4, 700, 1100, 0.5), 0, 0.06, -0.3)
    f(tic(1500), 60, 0.3, -0.3)
    for i, pan in enumerate((-0.85, 0, 0.85)):  # trois départs : gauche, centre, droite
        f(souffle(0.5, 500, 2200, 0.65), 65 + 7.5 * i, 0.16, pan)
        f(marimba((72, 76, 79)[i], 0.45), 82 + 7.5 * i, 0.2, pan)


def b_equipe(f):
    for t, qui in ((3, 0), (60, 1), (120, 0), (180, 1)):  # un son par personne
        for i, n in enumerate(((79, 84), (72, 67))[qui]):
            f(marimba(n, 0.4), t + 3 * i, 0.22, (-0.4, 0.4)[qui])
    f(bulle(500, 900), 133, 0.07, 0.3)
    f(plaque(0.9), 235, 0.1)
    f(clochette(hz(84), 0.9), 236, 0.05)


def b_boucle(f):
    f(souffle(0.95, 1600, 300, 0.35), 0, 0.16)
    for i in range(10):
        f(marimba((65, 67, 69, 72, 74, 77, 79, 81, 84, 86)[i], 0.35), 30 + i, 0.09, 0.8 * np.sin(i * 0.63))
    for i, n in enumerate((79, 82, 84)):  # rappels : ingrédients, ventes, minuterie
        f(marimba(n), 60 + 7.5 * i, 0.1, 0.4)
    f(clochette(), 90, 0.04, -0.3)


def b_signature(f):
    f(souffle(0.6, 400, 1300, 0.5), 0, 0.22)
    f(bulle(280, 420, 0.12), 16, 0.12, -0.3)
    if (RACINE / "assets" / "eclair-croque.png").exists():  # le croc, avec la photo croquée
        for k in range(7):
            f(filtre(bruit(0.03), 900, 5200) * np.exp(-temps(0.03) * 130), 90 + k * 0.55 + rng.random() * 0.3, 0.3 * rng.uniform(0.5, 1), 0.5)
        f(filtre(bruit(0.12), 150, 700) * np.exp(-temps(0.12) * 40), 90, 0.5, 0.5)


for p in PLANS:
    pose = lambda son, image, vol, pan=0.0, debut=p["debut"]: bru.pose(son, (debut + image) / IPS, vol, pan, 0.22)
    globals()["b_" + p["id"]](pose)


# ─────────────── Mixage ───────────────
# Relief d'ensemble : presque rien au début, en retrait sous la dictée, allégé pour l'équipe.
NIVEAUX = {"accroche": 0.42, "facture": 0.72, "ingredients": 0.85, "dictee": 0.48, "preparation": 0.85, "cout": 0.78, "production": 0.9,
           "ecarts": 0.72, "equipe": 0.6}


def relief(x):
    g = np.ones(len(x))
    for p in PLANS:
        g[int(p["debut"] / IPS * SR) : int((p["debut"] + p["duree"]) / IPS * SR)] = NIVEAUX.get(p["id"], 1.0)
    n = int(0.12 * SR)
    g = np.convolve(np.pad(g, n, "edge"), np.hanning(n) / np.hanning(n).sum(), "same")[n:-n]
    return x * g[:, None]


def ecrire(x, nom, crete, finition=lambda x: x):
    fin = int(0.35 * SR)
    x = x.copy()
    x[-fin:] *= np.linspace(1, 0, fin)[:, None] ** 1.5
    # Limiteur doux : arrondit les crêtes sans pomper.
    x = np.tanh(x / np.percentile(np.abs(x), 99.95) * 0.9)
    x = finition(x)
    x *= crete / np.abs(x).max()
    fichier = SORTIE / nom
    brut = (x * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "256k", str(fichier)], input=brut, check=True)
    print(f"{nom} : {len(x) / SR:.2f} s")


SORTIE.mkdir(exist_ok=True)
ecrire(mus.rendu(), "musique-provisoire.mp3", 0.7, relief)
ecrire(bru.rendu(), "bruitages.mp3", 0.7)
