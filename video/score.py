"""Score for the Evergreen explainer: calm, warm, in D major, resolving on the title.

usage: python3 score.py frames/cues.json soundtrack.wav
Every time comes from cues.json (exported by film.cues), so each sound lands on its frame.
One sound per kind of event: glassy bells for lights and candles, soft ticks for writing, a pop for the
pin, a low click for the lock, a chime for the request and the email, a rising pair when it unlocks.
No impacts: it is a memorial.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sound import Score, bell, curve, hz, mallet, pop, riser, sweep, tick, tt, whoosh  # noqa: E402

cues = json.load(open(sys.argv[1]))
dur = cues['dur']
phone = os.environ.get('VENUE') == 'phone' or cues.get('H', 1080) > cues.get('W', 1920)
sc = Score(dur, seed=11, profile='phone' if phone else 'speakers')
S = cues['scenes']   # scene starts: opening, page, ledge, book, links, map, lock, request, garden, title

# Bed: one chord per scene. Brightness follows the story: closed at the start, open with the candles,
# dimmed while the place is locked, open again when it is shared, brightest in the garden.
bright = curve([(0, 500), (S[1], 1100), (S[2], 1900), (S[3], 1500), (S[4], 1700), (S[5], 1500), (S[6], 650), (cues['unlock'], 650),
                (cues['unlock'] + .5, 2100), (S[8], 2600), (S[9], 2200), (dur, 1400)])
beds = [
    (['D2', 'A2', 'E3', 'F#3', 'A3'], 0.0, S[1]),
    (['B1', 'F#2', 'B2', 'D3', 'F#3', 'A3'], S[1], S[2]),
    (['G2', 'D3', 'F#3', 'B3'], S[2], S[3]),
    (['E2', 'B2', 'D3', 'G3'], S[3], S[4]),
    (['F#2', 'C#3', 'E3', 'A3'], S[4], S[5]),
    (['D2', 'A2', 'D3', 'F#3', 'A3'], S[5], S[6]),
    (['B1', 'F#2', 'B2', 'D3'], S[6], S[7]),
    (['G2', 'D3', 'A3', 'B3'], S[7], cues['unlock']),
    (['A2', 'E3', 'A3', 'C#4'], cues['unlock'], S[8]),
    (['D2', 'A2', 'E3', 'F#3', 'A3'], S[8], S[9]),
    (['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'], S[9], dur + .2),
]
for i, (notes, a, b) in enumerate(beds):
    sc.chord(notes, max(0, a - .1), b + .35, bright, gain=.055 if i < len(beds) - 1 else .065, att=.5 if i else .05)

PENT = ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6']

# Lights coming on across the hillside: rising glassy bells
for i, t in enumerate(cues['lights1']):
    sc.add(bell(hz(PENT[i]), 2.4, .9, 2.0, 1.0), t, .075, -.6 + 1.2 * (i % 5) / 4, rev=.6)
# Rack focus and the page rising out of the garden
f0, f1 = cues['focus']
sc.add(riser(f1 - f0 + .3, 300, 12), f0 - .1, .07, rev=.4)
sc.add(bell(hz('A5'), 2.6, 1.1, 2.0, .9), cues['arch'], .09, .2, rev=.7)
sc.add(mallet(hz('F#4'), .9, .3), cues['emblem'], .08, .25, rev=.5)
sc.add(bell(hz('D6'), 2.4, 1.0, 2.0, 1.0), cues['name'], .08, .3, rev=.7)
# Moving down the page: soft air, falling
for a, b in cues['pans']:
    sc.add(whoosh(b - a + .25, 1400, 500, q=.5, peak=.45), a - .05, .11, rev=.3)
# Candles: each one lit is a bell, rising, with a tiny strike
for i, t in enumerate(cues['candles']):
    sc.add(bell(hz(['D5', 'F#5', 'A5', 'B5', 'D6', 'E6'][i]), 2.8, 1.1, 2.0, 1.2), t, .1, -.4 + .16 * i, rev=.65)
    sc.add(tick(4800, .01, .0016), t, .03, -.4 + .16 * i)
sc.add(mallet(hz('G3'), .9, .26), cues['flower'], .13, .1, rev=.4)
sc.add(tick(3200, .02, .004), cues['flower'], .05, .1)
# Words written in the book: quiet ticks, one per word, and a soft note when it is signed
for i, t in enumerate(cues['words']):
    sc.add(mallet(hz(['A5', 'B5', 'D6', 'A5', 'F#5', 'D6'][i]), .35, .07), t, .03, .3, rev=.3)
    sc.add(tick(5200, .008, .0014), t, .025, .3)
sc.add(mallet(hz('D5'), .6, .16), cues['sign'], .06, .3, rev=.4)
# Their pages online: a soft note as each link appears, a click when one is opened
for i, t in enumerate(cues['links']):
    sc.add(mallet(hz(['F#5', 'A5', 'C#6'][i]), .5, .12), t + .05, .05, .2 + .1 * i, rev=.4)
    sc.add(tick(4600, .009, .0015), t + .05, .025, .2 + .1 * i)
sc.add(tick(3400, .015, .003), cues['linkTap'], .1, .3)
sc.add(bell(hz('E6'), 1.6, .6, 2.0, .8), cues['linkTap'] + .05, .045, .3, rev=.6)
# The resting place: the pin lands, you appear, the distance draws out
sc.add(pop(), cues['pin'], .1, .15, rev=.3)
sc.add(mallet(hz('D4'), .9, .22), cues['pin'], .12, .15, rev=.4)
sc.add(tick(3800, .012, .002), cues['pinLabel'], .03, .3)
sc.add(mallet(hz('A5'), .5, .1), cues['you'], .05, -.4, rev=.3)
sc.add(tick(4400, .01, .0016), cues['you'], .025, -.4)
l0, l1 = cues['line']
g = sweep(hz('A4'), hz('D5'), l1 - l0 + .2) * tt(l1 - l0 + .2) / (l1 - l0 + .2)
sc.add(g * (1 - tt(l1 - l0 + .2) / (l1 - l0 + .2)) ** .5, l0, .025, 0, rev=.4)
for k in range(6):
    sc.add(tick(3600, .008, .0015), l0 + k * (l1 - l0) / 6, .015, -.2 + k * .08)
# Locked: a low, soft click; the bed dims
sc.add(tick(1500, .03, .006), cues['lock'], .14, .1, rev=.2)
sc.add(mallet(hz('B2'), .8, .2), cues['lock'], .12, .1, rev=.3)
# Someone asks; the family is told by email; they allow; it opens
sc.add(bell(hz('F#5'), 2.0, .8, 3.5, .8), cues['ask'], .06, -.3, rev=.5)
sc.add(tick(4000, .01, .002), cues['kemi'], .03, .5)
e0, e1 = cues['env']
sc.add(whoosh(e1 - e0 + .15, 600, 2400, q=.45, peak=.6), e0, .07, .3, rev=.25)
sc.add(bell(hz('A5'), 2.0, .8, 2.0, 1.0), cues['ping'], .1, .55, rev=.6)
sc.add(tick(3400, .015, .003), cues['tap'], .12, -.25)
sc.add(bell(hz('D5'), 2.6, 1.0, 2.0, 1.1), cues['unlock'], .11, 0, rev=.65)
sc.add(bell(hz('A5'), 2.6, 1.1, 2.0, 1.1), cues['unlock'] + .16, .1, .15, rev=.7)
sc.add(bell(hz('D6'), 2.2, .9, 2.0, 1.0), cues['pinGlow'], .06, .2, rev=.7)
# Back into the garden; it fills with light
s0, s1 = cues['sink']
sc.add(whoosh(s1 - s0 + .4, 1600, 380, q=.5, peak=.35), s0, .1, .2, rev=.4)
for i, t in enumerate(cues['lights2']):
    sc.add(bell(hz(PENT[(i * 3) % len(PENT)]), 1.8, .7, 2.0, .9), t, .035, -.7 + 1.4 * ((i * 7) % 11) / 10, rev=.7)
# Up into the sky; the title resolves the chord with a bell for each word
t0, t1 = cues['tilt']
sc.add(whoosh(t1 - t0 + .3, 400, 1500, q=.55, peak=.6), t0, .07, 0, rev=.4)
sc.add(bell(hz('D5'), 3.0, 1.4, 2.0, 1.0), cues['markIn'], .08, 0, rev=.8)
for k, nt in enumerate(['D5', 'F#5', 'A5', 'D6']):
    sc.add(bell(hz(nt), 3.0, 1.3, 2.0, 1.0), cues['title'] + k * .16, .085, -.3 + .2 * k, rev=.8)
sc.add(bell(hz('A5'), 2.4, 1.0, 2.0, 1.0), cues['tag'] + .1, .05, .2, rev=.8)
sc.add(bell(hz('D6'), 2.4, 1.0, 3.5, 1.0), cues['url'], .05, .35, rev=.8)

sc.write(sys.argv[2])
