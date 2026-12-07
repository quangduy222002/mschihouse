# Furniture for House MsChi (Blender port of the old src/core/furniture.js): only pieces the concept plan draws,
# shaped after the renders. Same arguments as before; heights are relative to the current floor (S.LY).
import math
from lib import (S, PI, DEG, rnd, add, mat, box, bx, rb, cyl, g_box, g_rbox, g_cyl, g_sphere, g_torus, g_lathe, g_plane, set_cur)

DIR = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}

def obox(x, z, f, a0, a1, b0, b1, y0, y1, m, r=0, s=True):
    """a box in local axes round (x, z): a along the facing direction f, b across"""
    dx, dz = DIR[f]
    if dx: X0, X1, Z0, Z1 = x + dx * a0, x + dx * a1, z + b0, z + b1
    else: Z0, Z1, X0, X1 = z + dz * a0, z + dz * a1, x + b0, x + b1
    args = (min(X0, X1), max(X0, X1), y0, y1, min(Z0, Z1), max(Z0, Z1), m)
    return rb(*args, r=r, s=s) if r else bx(*args, s=s)

def bed(x0, x1, z0, z1, head, acc='fabric2'):
    X = head[1] == 'x'; sg = -1 if head[0] == '-' else 1
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; L = x1 - x0 if X else z1 - z0; Wd = z1 - z0 if X else x1 - x0
    hx = (x0 if sg < 0 else x1) if X else cx; hz = cz if X else (z0 if sg < 0 else z1); f = ('+' if sg < 0 else '-') + head[1]
    obox(hx, hz, f, 0, L, -Wd / 2, Wd / 2, .06, .32, 'oak', .03)
    obox(hx, hz, f, .03, L - .02, -Wd / 2 + .03, Wd / 2 - .03, .32, .56, 'linen', .08)
    obox(hx, hz, f, L * .45, L + .02, -Wd / 2 - .02, Wd / 2 + .02, .5, .6, acc, .05, s=False)
    obox(hx, hz, f, L * .82, L + .03, -Wd / 2 - .03, Wd / 2 + .03, .58, .62, 'linen', .02, s=False)
    obox(hx, hz, f, -.1, 0, -Wd / 2 - .06, Wd / 2 + .06, 0, 1.15, acc, .05)
    for k in (-.25, .25): obox(hx, hz, f, .08, .42, Wd * k - .3, Wd * k + .3, .56, .74, 'white', .07, s=False)
    obox(hx, hz, f, .1, .38, -.22, .22, .58, .78, acc, .06, s=False)
    for k in (-1, 1):
        nx = hx + (.25 if sg < 0 else -.25) if X else hx + k * (Wd / 2 + .3)
        nz = hz + k * (Wd / 2 + .3) if X else hz + (.25 if sg < 0 else -.25)
        rb(nx - .22, nx + .22, 0, .5, nz - .2, nz + .2, 'oak', .03); lampT(nx, nz, .5)

def lampT(x, z, y):
    cyl(x, z, .06, S.LY + y, .03, 'brass', s=False, n=16); cyl(x, z, .012, S.LY + y, .28, 'brass', s=False, n=8)
    cyl(x, z, .12, S.LY + y + .2, .16, 'shade', s=False, n=20, rtop=.09)

def toilet(x, z, f):
    dx, dz = DIR[f]
    add(g_cyl(.2, .15, .4, 24).scale(1.25 if dx else 1, 1, 1 if dx else 1.25).move(x + dx * .03, S.LY + .2, z + dz * .03), 'white')
    obox(x, z, f, -.06, .3, -.19, .19, .4, .45, 'white', .02, s=False)
    obox(x, z, f, -.38, -.18, -.22, .22, .1, .82, 'white', .03)
    cyl(x - dx * .28, z - dz * .28, .018, S.LY + .82, .015, 'chrome', s=False, n=10)

def vanity(x0, x1, z0, z1, m='walnut', wall=None):
    rb(x0, x1, .3, .8, z0, z1, m, .02); rb(x0 - .01, x1 + .01, .8, .83, z0 - .01, z1 + .01, 'white', .01)
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    add(g_sphere(.19, 24, 12, 0, 2 * PI, PI / 2, PI / 2).place((cx, S.LY + .95, cz), (PI, 0, 0), (1, .6, 1)), 'white', s=False)
    if wall:
        dx, dz = DIR[wall]; wx = (x1 if dx > 0 else x0) if dx else cx; wz = (z1 if dz > 0 else z0) if dz else cz
        cyl(wx - dx * .05, wz - dz * .05, .012, S.LY + .83, .22, 'chrome', s=False, n=8)
        pos = (wx - dx * .015, S.LY + 1.55, wz - dz * .015)
        if dx: add(g_cyl(.32, .32, .02, 40).place(pos, (0, 0, PI / 2), (1.35, 1, 1)), 'mirror', s=False)
        else: add(g_cyl(.32, .32, .02, 40).place(pos, (PI / 2, 0, 0), (1, 1, 1.35)), 'mirror', s=False)
        add(g_torus(.33, .018, 8, 48).place(pos, (0, PI / 2 if dx else 0, 0), (1, 1.35, 1)), 'oak', s=False)

def shower(x, z):
    cyl(x, z, .13, S.LY + 2.08, .015, 'chrome', s=False, n=24); cyl(x, z, .012, S.LY + 2.09, S.LH - 2.09, 'chrome', s=False, n=8)

def chair(x, z, f, m='oak'):
    for a, b in ((-.17, -.17), (.17, -.17), (-.17, .17), (.17, .17)): cyl(x + a, z + b, .018, S.LY, .45, 'oak', s=False, n=8)
    rb(x - .22, x + .22, .43, .49, z - .22, z + .22, m, .025)
    obox(x, z, f, -.24, -.19, -.21, .21, .49, .88, m, .02)

def chairC(x, z, f, m='boucle'):
    """kitchen chair (renders p14, p17): round cream boucle seat, a low curved back wrapping the rear, oak legs"""
    dx, dz = DIR[f]; b = math.atan2(-dx, -dz)            # the back's side
    for a in (b + .8, b - .8, b + 2.4, b - 2.4): cyl(x + .17 * math.sin(a), z + .17 * math.cos(a), .016, S.LY, .44, 'oak', s=False, n=8)
    cyl(x, z, .23, S.LY + .42, .07, m, n=24)
    from lib import sector, g_tube
    sector(x, z, .17, .23, b - 1.25, b + 1.25, .49, .76, m)
    add(g_tube([(x + .2 * math.sin(b + 1.25 * (i / 6 - 1)), S.LY + .76, z + .2 * math.cos(b + 1.25 * (i / 6 - 1))) for i in range(13)], 20, .035, 8), m, s=False)

def desk(x0, x1, z0, z1, m='oak'):
    rb(x0, x1, .72, .76, z0, z1, m, .01)
    for x, z in ((x0 + .05, z0 + .05), (x1 - .05, z0 + .05), (x0 + .05, z1 - .05), (x1 - .05, z1 - .05)): bx(x - .02, x + .02, 0, .72, z - .02, z + .02, 'black')

def monitor(x, z, f):
    obox(x, z, f, 0, .03, -.3, .3, .95, 1.3, 'screen', 0, s=False); obox(x, z, f, .03, .06, -.03, .03, .76, .95, 'chrome', 0, s=False)
    obox(x, z, f, -.12, .14, -.09, .09, .76, .77, 'chrome', 0, s=False)

def wardrobe(x0, x1, z0, z1, h, m, face, hy=1.0, hl=.35):
    rb(x0, x1, 0, h, z0, z1, m, .015)
    dx, dz = DIR[face]; along = z1 - z0 if dx else x1 - x0; n = max(1, round(along / .5))
    for i in range(1, n):
        p = (z0 if dx else x0) + along * i / n
        if dx: bx(x1 if dx > 0 else x0 - .004, x1 + .004 if dx > 0 else x0, .05, h - .05, p - .003, p + .003, 'grey', s=False)
        else: bx(p - .003, p + .003, .05, h - .05, z1 if dz > 0 else z0 - .004, z1 + .004 if dz > 0 else z0, 'grey', s=False)
        if i % 2 and hl:
            if dx: bx(x1 if dx > 0 else x0 - .03, x1 + .03 if dx > 0 else x0, hy, hy + hl, p - .06, p - .045, 'brass', s=False)
            else: bx(p - .06, p - .045, hy, hy + hl, z1 if dz > 0 else z0 - .03, z1 + .03 if dz > 0 else z0, 'brass', s=False)

def wardrobeShaker(x0, x1, z0, z1, h, m, face):
    wardrobe(x0, x1, z0, z1, h, m, face, 1.0, 0)
    dx, dz = DIR[face]; along = z1 - z0 if dx else x1 - x0; n = max(1, round(along / .5)); fx = x1 if dx > 0 else x0; fz = z1 if dz > 0 else z0
    for i in range(1, n, 2):   # a pair of small round chrome knobs at each meeting pair of doors, just above the rail (p70)
        for o in (-.06, .06):
            p = (z0 if dx else x0) + along * i / n + o
            k = g_sphere(.022, 10, 6)
            add(k.move(fx + .025 * dx, S.LY + 1.1, p) if dx else k.move(p, S.LY + 1.1, fz + .025 * dz), 'chrome', s=False)
    for i in range(n):
        for y0, y1 in ((.12, 1.05), (1.15, h - .12)):
            a = (z0 if dx else x0) + along * i / n + .07; b = (z0 if dx else x0) + along * (i + 1) / n - .07
            for p0, p1, q0, q1 in ((a, b, y0, y0 + .03), (a, b, y1 - .03, y1), (a, a + .03, y0, y1), (b - .03, b, y0, y1)):
                if dx: bx(fx + (0 if dx > 0 else -.015), fx + (.015 if dx > 0 else 0), q0, q1, p0, p1, m, s=False)
                else: bx(p0, p1, q0, q1, fz + (0 if dz > 0 else -.015), fz + (.015 if dz > 0 else 0), m, s=False)

def sofa(x0, x1, z0, z1, back, m='fabric'):
    dx, dz = DIR[back]
    rb(x0, x1, .08, .4, z0, z1, m, .06)
    if dx:
        b0 = x0 if dx < 0 else x1 - .22; rb(b0, b0 + .22, .4, .82, z0, z1, m, .08)
        n = max(2, round((z1 - z0) / .8))
        for i in range(n):
            a, b = z0 + (z1 - z0) * i / n + .03, z0 + (z1 - z0) * (i + 1) / n - .03
            rb(x0 + .22 if dx < 0 else x0 + .02, x1 - .02 if dx < 0 else x1 - .22, .38, .52, a, b, m, .07, s=False)
    else:
        b0 = z0 if dz < 0 else z1 - .22; rb(x0, x1, .4, .82, b0, b0 + .22, m, .08)
        n = max(2, round((x1 - x0) / .8))
        for i in range(n):
            a, b = x0 + (x1 - x0) * i / n + .03, x0 + (x1 - x0) * (i + 1) / n - .03
            rb(a, b, .38, .52, z0 + .22 if dz < 0 else z0 + .02, z1 - .02 if dz < 0 else z1 - .22, m, .07, s=False)

def curtain(x, z0, z1, y0, h, axis='z'):
    L = abs(z1 - z0); n = math.ceil(L * 22)
    from lib import Part
    p = Part()
    for i in range(n + 1):
        u = -L / 2 + L * i / n; d = math.sin(u * 26) * .035
        p.v += [(u, -h / 2, d), (u, h / 2, d)]
        if i: j = 2 * i; p.face((j - 2, j, j + 1, j - 1))
    if axis == 'z': p.place((x, S.LY + y0 + h / 2, (z0 + z1) / 2), (0, PI / 2, 0))
    else: p.move((z0 + z1) / 2, S.LY + y0 + h / 2, x)
    add(p, 'sheer', s=False)

def art(x, z, y, wd, ht, f):
    obox(x, z, f, 0, .035, -wd / 2, wd / 2, y, y + ht, 'oak', 0, s=False)
    obox(x, z, f, .035, .04, -wd / 2 + .04, wd / 2 - .04, y + .04, y + ht - .04, 'art', 0, s=False)

BOOKS = ['#8c6f5a', '#b9a58c', '#6d7a68', '#d8cbb8', '#9a5b4b', '#55606a']
def books(x0, x1, y, z0, z1):
    x = x0
    while x < x1 - .03:
        t, h = .025 + rnd() * .03, .18 + rnd() * .1; c = BOOKS[int(rnd() * 6)]
        bx(x, x + t, y, y + h, z0, z0 + (z1 - z0) * (.75 + rnd() * .25), mat('book' + c[1:], color=c), s=False)
        x += t + .004
        if rnd() < .12: x += .12

def _leaf():
    return g_sphere(1, 8, 5).scale(.07, .02, .2).move(0, 0, .2)
def plant(x, z, y, s=1, kind=0):
    cyl(x, z, .17 * s, y, .4 * s, 'potT' if kind else 'pot', n=20, rtop=.21 * s); cyl(x, z, .19 * s, y + .38 * s, .02, 'soil', s=False, n=20)
    if kind == 2:
        for i in range(4): cyl(x + (i - 1.5) * .06 * s, z + (i % 2 - .5) * .08 * s, .045 * s, y + .4 * s, (.3 + rnd() * .5) * s, 'cactus', s=False, n=10)
        return
    for i in range(14):
        a = i / 14 * 6.28 + rnd(); up = .3 + rnd() * .9; k = s * (1.2 + rnd() * .8)
        add(_leaf().place((x, y + (.42 + rnd() * .5) * s, z), (-up, a, 0), (k, k, k), order='YXZ'), 'leaf2' if i % 3 == 0 else 'leaf', s=False)

def tree(x, z, y, h, flowers=False):
    cyl(x, z, .08, y, h * .62, 'bark', n=8, rtop=.05)
    for i in range(12):
        a = rnd() * 6.28; r = rnd() * .6 * h / 3; rr = (.3 + rnd() * .28) * h / 3
        m = 'flower' if flowers and i % 3 == 0 else ('leaf' if i % 2 else 'leaf2')
        add(g_sphere(rr, 10, 7).scale(1, .8, 1).move(x + math.cos(a) * r, y + h * (.55 + rnd() * .42), z + math.sin(a) * r), m, s=False)

def moto(x, z, rot=0, col='white'):
    """classic step-through scooter (renders p12): bulbous rear cowl, flat floorboard, leaning leg shield, round front
    fender, headlamp on the handlebar, split dark seat, small wheels with white rims; local front is +x"""
    ps = []
    def P(p, m): ps.append((p, m))
    def sph(px, py, pz, r, sx, sy, sz, m): P(g_sphere(r, 20, 14).place((px, py, pz), (0, 0, 0), (sx, sy, sz)), m)
    def rod(px, py, r, l, m, ax='z', rz=0.0):
        p = g_cyl(r, r, l, 14)
        if ax == 'z': p.rot_x(PI / 2)
        elif ax == 'x': p.rot_z(PI / 2)
        else: p.rot_z(rz)
        P(p.move(px, py, 0), m); return p
    def rbl(x0, x1, y0, y1, z0, z1, m, r): return g_rbox(x1 - x0, y1 - y0, z1 - z0, r).move((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    sph(-.4, .5, 0, .3, 1.3, .78, .92, col)                                    # rear cowl over the engine
    P(rbl(-.1, .38, .2, .27, -.17, .17, col, .03), col)                         # floorboard
    P(rbl(-.06, .12, .27, .5, -.09, .09, col, .05), col)                        # centre tunnel
    P(rbl(.33, .43, .22, .98, -.21, .21, col, .05).move(-.38, -.6, 0).rot_z(.16).move(.38, .6, 0), col)   # leg shield, leaning back
    sph(.6, .38, 0, .2, 1.15, .7, .55, col)                                     # front fender
    rod(.52, .72, .025, .5, 'chrome', 'y', -.16)                                # steering column
    P(rbl(.4, .56, .93, 1.04, -.12, .12, col, .05), col)                        # headset
    rod(.48, 1.0, .016, .7, 'chrome')
    for k in (-1, 1): P(g_cyl(.022, .022, .12, 14).rot_x(PI / 2).move(.48, 1.0, k * .33), 'black')
    rod(.57, .99, .065, .05, 'chrome', 'x'); sph(.6, .99, 0, .055, .35, 1, 1, 'lamp')
    P(rbl(-.62, -.3, .74, .82, -.13, .13, 'dark', .04), 'dark'); P(rbl(-.3, -.04, .74, .84, -.13, .13, 'dark', .04), 'dark')   # split seat
    sph(-.84, .62, 0, .04, 1, .6, 1.6, 'chrome')                               # tail lamp
    for dx in (-.6, .6):
        P(g_torus(.17, .055, 10, 24).move(dx, .225, 0), 'black'); P(g_cyl(.12, .12, .07, 20).rot_x(PI / 2).move(dx, .225, 0), 'white')
    for p, m in ps: add(p.rot_y(rot).move(x, S.LY, z), m, s=False)
    ax = .6 if abs(math.cos(rot)) > .7 else .2; az = .8 - ax
    from lib import COL
    COL.setdefault(S.group, []).append(('s', g_box(2 * ax, .9, 2 * az).move(x, S.LY + .45, z)))

def bed2(x0, x1, z0, z1, head, fab='boucle', throw='fabric2', hh=.95):
    X = head[1] == 'x'; sg = -1 if head[0] == '-' else 1
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; L = x1 - x0 if X else z1 - z0; Wd = z1 - z0 if X else x1 - x0
    hx = (x0 if sg < 0 else x1) if X else cx; hz = cz if X else (z0 if sg < 0 else z1); f = ('+' if sg < 0 else '-') + head[1]
    obox(hx, hz, f, .02, L, -Wd / 2, Wd / 2, .04, .36, fab, .14)
    obox(hx, hz, f, .1, L - .08, -Wd / 2 + .06, Wd / 2 - .06, .36, .54, 'linen', .08)
    obox(hx, hz, f, L * .5, L - .04, -Wd / 2 + .02, Wd / 2 - .02, .5, .57, throw, .04, s=False)
    obox(hx, hz, f, 0, .2, -Wd / 2, Wd / 2, .3, hh, fab, .09)
    for k in (-.25, .25): obox(hx, hz, f, .22, .5, Wd * k - .32, Wd * k + .32, .54, .72, 'linen', .08, s=False)

def standW(x, z):
    for y, r in ((0, .24), (.2, .26), (.4, .24)): rb(x - r, x + r, y, y + .2, z - .2, z + .2, 'cream', .09)
def standA(x, z, f):
    obox(x, z, f, 0, .38, -.22, .22, .5, .58, 'pinkW', .02)
    for k in (-.19, .19): obox(x, z, f, 0, .38, k - .03, k + .03, 0, .5, 'pinkW')
    obox(x, z, f, 0, .38, -.2, .2, .32, .5, 'pinkW', .02)

def blobs(x, z, top, n, spread=.35):
    """glass bubble pendants on fine black cords"""
    for i in range(n):
        a = i * 2.4; r = spread * math.sqrt((i + .5) / n); px, pz = x + math.cos(a) * r, z + math.sin(a) * r; y = top - .6 - (i / n) * 1.9
        cyl(px, pz, .004, y, top - y, 'black', s=False, n=4)
        add(g_sphere(.13 + rnd() * .05, 18, 12).scale(1, .8 + rnd() * .5, .9).move(px, y - .1, pz), 'bubble', s=False)
        from lib import LIGHTS
        LIGHTS.append({'group': S.group, 'p': (px, y - .1, pz), 'kind': 'point', 'power': 6, 'color': '#fff0d8'})

def fan(x, z, y):
    cyl(x, z, .015, y, .5, 'white', s=False, n=8); cyl(x, z, .1, y - .1, .12, 'white', s=False, n=16)
    for i in range(3):
        a = i * 2.094; add(g_box(.75, .015, .12).place((x + math.cos(a) * .45, y - .05, z + math.sin(a) * .45), (.12, -a, 0)), 'oak', s=False)

def cloud(x, z, y):
    cyl(x, z, .006, y, S.LY + S.LH - y, 'white', s=False, n=4)
    for i in range(9):
        a = i * .7; r = (.2 + (i % 3) * .06) if i else 0
        add(g_sphere(.16 - (i % 3) * .02, 16, 10).move(x + math.cos(a) * r, y - .08 + (i % 2) * .06, z + math.sin(a) * r), 'white', s=False)
