# Draws the game's icon, a tile with the year's four seasons on it under a
# night sky, and writes it as icons/icon.svg and as the PNGs that phones and
# the app manifest ask for. The seasons are drawn as New Year's Season tiles
# draw them (js/ui/newyear-faces.js): winter's snowflake, spring's blossom,
# summer's sun and fall's maple leaf, each in a round of its own sky, winter
# and spring above, summer and fall below. The shapes are described once,
# below; the PNGs are rendered here with plain Python, edges smoothed by
# their distance from each pixel, so no image editor or library is needed.
#
#   python3 tools/icons.py

import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'icons')

SKY = ('#2c3a6e', '#0b1028')  # a night blue
FACE = ('#fffaf0', '#ecdfc4')
INK = '#2b2433'

# The tile's face, and how far across each season's round on it is.
TILE = {'x': 136, 'y': 88, 'w': 240, 'h': 320, 'r': 30}
ROUND = 104


# The drawing, on a 512 square: (shape, geometry, paint), back to front.
# Paint is a fill (a colour, or two for a gradient from top to bottom), and
# perhaps a stroke and its width. Lines are drawn round at their ends.
def scene(corner):
    return [
        ('rrect', {'x': 0, 'y': 0, 'w': 512, 'h': 512, 'r': corner}, {'fill': SKY}),
        # The tile's side, showing below and to the left, then its face.
        ('rrect', {**TILE, 'x': TILE['x'] - 18, 'y': TILE['y'] + 18}, {'fill': '#a8916a'}),
        ('rrect', {**TILE, 'x': TILE['x'] - 9, 'y': TILE['y'] + 9}, {'fill': '#cdb991'}),
        ('rrect', TILE, {'fill': FACE}),
        *seasons(),
    ]


# ------------------------------------------------------------- the seasons
# Each is drawn in the tile art's own units, 60 by 80, its round 39 across
# with its middle at (30, 44), and placed on the icon's tile.

def seasons():
    mx, my = TILE['x'] + TILE['w'] / 2, TILE['y'] + TILE['h'] / 2
    spots = [(mx - 58, my - 60, winter), (mx + 58, my - 60, spring), (mx - 58, my + 60, summer), (mx + 58, my + 60, fall)]
    return [shape for cx, cy, sign in spots for shape in sign(Art(cx, cy, ROUND / 39))]


class Art:
    """A season's sign, drawn in the tile art's units, placed at (cx, cy) on the icon, k times as big."""

    def __init__(self, cx, cy, k):
        self.cx, self.cy, self.k = cx, cy, k

    def at(self, x, y):
        return (round(self.cx + (x - 30) * self.k, 2), round(self.cy + (y - 44) * self.k, 2))

    def round(self, fill):
        return self.dot(30, 44, 19.5, fill, INK, 1.3)

    def dot(self, x, y, r, fill, stroke=None, width=0):
        cx, cy = self.at(x, y)
        paint = {'fill': fill, **({'stroke': stroke, 'width': round(width * self.k, 2)} if stroke else {})}
        return ('ellipse', {'cx': cx, 'cy': cy, 'rx': round(r * self.k, 2), 'ry': round(r * self.k, 2)}, paint)

    def shape(self, pts, fill, stroke, width):
        return ('poly', [self.at(*p) for p in pts], {'fill': fill, 'stroke': stroke, 'width': round(width * self.k, 2)})

    def lines(self, paths, colour, width):
        return ('lines', {'paths': [[self.at(*p) for p in path] for path in paths], 'w': round(width * self.k, 2)}, {'fill': colour})


def turn(p, deg):
    # A point turned about the round's middle, clockwise, as SVG's rotate().
    a = math.radians(deg)
    x, y = p[0] - 30, p[1] - 44
    return (30 + x * math.cos(a) - y * math.sin(a), 44 + x * math.sin(a) + y * math.cos(a))


def toward(deg, length):
    # The point so far from the middle, deg clockwise from straight up.
    a = math.radians(deg - 90)
    return (30 + length * math.cos(a), 44 + length * math.sin(a))


def curve(*ctrl, steps=12):
    # A Bézier curve, quadratic or cubic, as points along it after its first.
    out = []
    for i in range(1, steps + 1):
        t = i / steps
        pts = list(ctrl)
        while len(pts) > 1:
            pts = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(pts, pts[1:])]
        out.append(pts[0])
    return out


def winter(art):
    # A snowflake's six arms, each with two barbs, on ice blue.
    arm = [[(30, 44), (30, 29)], [(26, 30.5), (30, 34.5), (34, 30.5)], [(27.2, 36.7), (30, 39.5), (32.8, 36.7)]]
    return [
        art.round('#cfe6fb'),
        art.lines([[turn(p, deg) for p in path] for deg in range(0, 360, 60) for path in arm], '#3d79b8', 2.2),
        art.dot(30, 44, 2.4, '#3d79b8'),
    ]


def spring(art):
    # A blossom's five pink petals round a golden middle, on a spring green.
    petal = [(30, 44), *curve((30, 44), (25, 39.5), (25, 32.5), (30, 30.5)), *curve((30, 30.5), (35, 32.5), (35, 39.5), (30, 44))[:-1]]
    tips = [toward(deg, 6.5) for deg in range(36, 360, 72)]
    return [
        art.round('#dff2d6'),
        *[art.shape([turn(p, deg) for p in petal], '#f7a8c4', '#d9668f', 0.9) for deg in range(0, 360, 72)],
        art.lines([[(30, 44), tip] for tip in tips], '#d9668f', 0.7),
        *[art.dot(*tip, 0.9, '#f2c14e') for tip in tips],
        art.dot(30, 44, 3, '#f2c14e', '#b07d12', 0.7),
    ]


def summer(art):
    # The sun, smiling, its twelve rays round it, on a summer sky.
    return [
        art.round('#bfe3ff'),
        *[art.shape([toward(deg - 7, 10.5), toward(deg, 16.5), toward(deg + 7, 10.5)], '#ffb42e', '#d97a0e', 0.6) for deg in range(0, 360, 30)],
        art.dot(30, 44, 10, '#ffd84a', '#d97a0e', 1),
        art.lines([[(25.5, 46.5), *curve((25.5, 46.5), (30, 50.5), (34.5, 46.5))]], '#a3520c', 1.1),
        art.dot(26.6, 42, 1.1, '#a3520c'),
        art.dot(33.4, 42, 1.1, '#a3520c'),
    ]


def fall(art):
    # A maple leaf on its stem, its veins showing, on a pale peach.
    leaf = [
        (30, 53), (22.5, 55), (24, 51.5), (16.5, 46.5), (20.5, 45.5), (18.5, 40), (23.5, 41.5), (25, 38), (28, 41.5), (27.5, 33),
        (30, 35), (32.5, 33), (32, 41.5), (35, 38), (36.5, 41.5), (41.5, 40), (39.5, 45.5), (43.5, 46.5), (36, 51.5), (37.5, 55),
    ]
    veins = [[(30, 52), (30, 37)], [(30, 47), (23, 44)], [(30, 47), (37, 44)], [(30, 50), (24.5, 52.5)], [(30, 50), (35.5, 52.5)]]
    return [
        art.round('#fbe3c6'),
        art.lines([[(30, 60), (30, 52)]], '#8a3d12', 1.6),
        art.shape(leaf, '#e0601e', '#8a3d12', 1),
        art.lines(veins, '#a8461a', 0.7),
    ]


# ------------------------------------------------------- distances to shapes
# Negative inside, positive outside, in units of the 512 square.

def sd_rrect(x, y, s):
    qx = abs(x - s['x'] - s['w'] / 2) - (s['w'] / 2 - s['r'])
    qy = abs(y - s['y'] - s['h'] / 2) - (s['h'] / 2 - s['r'])
    return math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - s['r']


def sd_ellipse(x, y, s):
    return (math.hypot((x - s['cx']) / s['rx'], (y - s['cy']) / s['ry']) - 1) * min(s['rx'], s['ry'])


def sd_poly(x, y, pts):
    # After Inigo Quilez: the nearest edge, and inside or out by winding.
    d = (x - pts[0][0]) ** 2 + (y - pts[0][1]) ** 2
    sign = 1
    j = len(pts) - 1
    for i in range(len(pts)):
        ex, ey = pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]
        wx, wy = x - pts[i][0], y - pts[i][1]
        t = max(0.0, min(1.0, (wx * ex + wy * ey) / (ex * ex + ey * ey)))
        bx, by = wx - ex * t, wy - ey * t
        d = min(d, bx * bx + by * by)
        a, b, c = y >= pts[i][1], y < pts[j][1], ex * wy > ey * wx
        if (a and b and c) or (not a and not b and not c):
            sign = -sign
        j = i
    return sign * math.sqrt(d)


def sd_lines(x, y, s):
    # The nearest of the lines' segments, less half the lines' width.
    d = math.inf
    for path in s['paths']:
        for (ax, ay), (bx, by) in zip(path, path[1:]):
            ex, ey = bx - ax, by - ay
            wx, wy = x - ax, y - ay
            t = max(0.0, min(1.0, (wx * ex + wy * ey) / ((ex * ex + ey * ey) or 1)))
            d = min(d, math.hypot(wx - ex * t, wy - ey * t))
    return d - s['w'] / 2


def distance(kind, geo):
    return {
        'rrect': lambda x, y: sd_rrect(x, y, geo),
        'ellipse': lambda x, y: sd_ellipse(x, y, geo),
        'poly': lambda x, y: sd_poly(x, y, geo),
        'lines': lambda x, y: sd_lines(x, y, geo),
    }[kind]


def bounds(kind, geo, pad):
    if kind == 'rrect':
        box = (geo['x'], geo['y'], geo['x'] + geo['w'], geo['y'] + geo['h'])
    elif kind == 'ellipse':
        box = (geo['cx'] - geo['rx'], geo['cy'] - geo['ry'], geo['cx'] + geo['rx'], geo['cy'] + geo['ry'])
    else:
        pts = [p for path in geo['paths'] for p in path] if kind == 'lines' else geo
        w = geo['w'] / 2 if kind == 'lines' else 0
        box = (min(p[0] for p in pts) - w, min(p[1] for p in pts) - w, max(p[0] for p in pts) + w, max(p[1] for p in pts) + w)
    return (box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


# ---------------------------------------------------------------- the PNGs

def render(size, corner):
    k = 512 / size  # units of the drawing in one pixel
    pix = [[0.0, 0.0, 0.0, 0.0] for _ in range(size * size)]  # premultiplied
    cover = lambda d: max(0.0, min(1.0, 0.5 - d / k))
    for kind, geo, paint in scene(corner):
        sd = distance(kind, geo)
        x0, y0, x1, y1 = bounds(kind, geo, paint.get('width', 0) + 2 * k)
        fill = paint['fill']
        top, low = (rgb(fill[0]), rgb(fill[1])) if isinstance(fill, tuple) else (rgb(fill), rgb(fill))
        span = max(1.0, y1 - y0)
        for py in range(max(0, int(y0 / k)), min(size, int(y1 / k) + 1)):
            y = (py + 0.5) * k
            t = min(1.0, max(0.0, (y - y0) / span))
            colour = tuple(top[c] + (low[c] - top[c]) * t for c in range(3))
            for qx in range(max(0, int(x0 / k)), min(size, int(x1 / k) + 1)):
                x = (qx + 0.5) * k
                d = sd(x, y)
                layers = [(colour, cover(d))]
                if 'stroke' in paint:
                    layers.append((rgb(paint['stroke']), cover(abs(d) - paint['width'] / 2)))
                p = pix[py * size + qx]
                for c, a in layers:
                    if a <= 0:
                        continue
                    for n in range(3):
                        p[n] = c[n] * a + p[n] * (1 - a)
                    p[3] = a + p[3] * (1 - a)
    out = bytearray()
    for r, g, b, a in pix:
        out += bytes([round(255 * r / a) if a else 0, round(255 * g / a) if a else 0, round(255 * b / a) if a else 0, round(255 * a)])
    return bytes(out)


def write_png(path, size, rgba):
    rows = b''.join(b'\x00' + rgba[y * size * 4:(y + 1) * size * 4] for y in range(size))

    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)

    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n')
        f.write(chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)))
        f.write(chunk(b'IDAT', zlib.compress(rows, 9)))
        f.write(chunk(b'IEND', b''))


# ----------------------------------------------------------------- the SVG

def svg(corner):
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
        '<defs>',
        f'<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{SKY[0]}"/><stop offset="1" stop-color="{SKY[1]}"/></linearGradient>',
        f'<linearGradient id="face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{FACE[0]}"/><stop offset="1" stop-color="{FACE[1]}"/></linearGradient>',
        '</defs>',
    ]
    for kind, geo, paint in scene(corner):
        fill = paint['fill']
        fill = 'url(#sky)' if fill == SKY else 'url(#face)' if fill == FACE else fill
        stroke = f' stroke="{paint["stroke"]}" stroke-width="{paint["width"]}" stroke-linejoin="round"' if 'stroke' in paint else ''
        if kind == 'rrect':
            parts.append(f'<rect x="{geo["x"]}" y="{geo["y"]}" width="{geo["w"]}" height="{geo["h"]}" rx="{geo["r"]}" fill="{fill}"/>')
        elif kind == 'ellipse':
            parts.append(f'<circle cx="{geo["cx"]}" cy="{geo["cy"]}" r="{geo["rx"]}" fill="{fill}"{stroke}/>')
        elif kind == 'lines':
            d = ' '.join('M' + ' L'.join(f'{x} {y}' for x, y in path) for path in geo['paths'])
            parts.append(f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="{geo["w"]}" stroke-linecap="round" stroke-linejoin="round"/>')
        else:
            points = ' '.join(f'{x},{y}' for x, y in geo)
            parts.append(f'<polygon points="{points}" fill="{fill}"{stroke}/>')
    parts.append('</svg>')
    return '\n'.join(parts) + '\n'


def main():
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, 'icon.svg'), 'w') as f:
        f.write(svg(112))
    # Rounded for browsers and the manifest; square where the phone rounds or masks it.
    for name, size, corner in [
        ('icon-192.png', 192, 112),
        ('icon-512.png', 512, 112),
        ('icon-maskable-512.png', 512, 0),
        ('icon-180.png', 180, 0),
    ]:
        write_png(os.path.join(OUT, name), size, render(size, corner))
        print('wrote', os.path.join('icons', name))


if __name__ == '__main__':
    main()
