# Ground floor (+0.00) and the back garden: grey stone floor, white planks in the garage and lobby, spiral stair,
# kitchen under the double-height void, living room, WC 01, shoe closet (concept plan; shapes after renders p9-23).
import math
from lib import *
from furniture import blobs, chair, chairC, fan, moto, obox, plant, toilet, tree, wardrobe

def g_ext(pts, y0, y1, m, s=True, w=False): return add(flat_ext(pts, S.LY + y0, S.LY + y1), m, s=s, w=w)
def g_patch(pts, m, dy=.006): return add(flat_patch(pts, S.LY + dy), m, s=False)
def g_capsule(x0, x1, z0, z1, n=10):
    r, c = (z1 - z0) / 2, (z0 + z1) / 2
    return ([[x1 - r + r * math.cos(-PI / 2 + PI * i / n), c + r * math.sin(-PI / 2 + PI * i / n)] for i in range(n + 1)] +
            [[x0 + r + r * math.cos(PI / 2 + PI * i / n), c + r * math.sin(PI / 2 + PI * i / n)] for i in range(n + 1)])
def g_circ3(a, b, c):
    (ax, az), (bx_, bz), (cx_, cz) = a, b, c
    d = 2 * (ax * (bz - cz) + bx_ * (cz - az) + cx_ * (az - bz)); q = lambda x, z: x * x + z * z
    ux = (q(ax, az) * (bz - cz) + q(bx_, bz) * (cz - az) + q(cx_, cz) * (az - bz)) / d
    uz = (q(ax, az) * (cx_ - bx_) + q(bx_, bz) * (ax - cx_) + q(cx_, cz) * (bx_ - ax)) / d
    return ux, uz, math.hypot(ax - ux, az - uz)
def bxr(x0, x1, y0, y1, z0, z1, m, rot, s=True):
    """a box turned (three.js euler) about its own centre"""
    return add(g_box(x1 - x0, y1 - y0, z1 - z0).place(((x0 + x1) / 2, S.LY + (y0 + y1) / 2, (z0 + z1) / 2), rot), m, s=s)

def build():
    level('G', 0); LY, LH = S.LY, S.LH
    slab(0, rectP(0, 14, 0, 4.7), [], 'stone')
    # garage + lobby floor: white stick planks, meeting the grey stone of the living room in a curve round the spiral stair
    e = [[8.97 + 1.6 * math.sin(.42 + (2.56 - .42) * i / 14), 1.43 + 1.6 * math.cos(.42 + (2.56 - .42) * i / 14)] for i in range(15)]
    g_patch([[10.42, 3.55], [9.62, 2.88]] + e + [[9.9, .1], [14.0, .1], [14.0, 4.6], [11.63, 4.6], [11.63, 3.55]], 'plank')
    for i in range(len(e) - 1): seg(e[i][0], e[i][1], e[i + 1][0], e[i + 1][1], LY, .012, 'white', .03, s=False, ext=.01)
    patch(9.0, 11.6, 3.55, 4.6, 'greT', .009)
    # WC 01 (plan): a short wall from the party wall, a curved wall carrying a curved sliding door (parked open behind it),
    # then a straight wall facing the garage and the wall to the shoe closet
    w(9.01, 4.6, 9.01, 4.0)
    ux, uz, Rr = g_circ3([9.0, 4.02], [9.85, 3.9], [10.47, 3.55]); ang = lambda x, z: math.atan2(x - ux, z - uz)
    a0, a1, a2 = ang(9.0, 4.02), ang(9.85, 3.9), ang(10.47, 3.55)
    arcW(ux, uz, Rr, a0, a1, 'wall', LY, LH, .07); arcW(ux, uz, Rr, a1, a2, 'wall', LY + 2.12, LH - 2.12, .07)
    r = Rr - .065; arcW(ux, uz, r, math.asin((9.3 - ux) / r), math.asin((10.09 - ux) / r), 'door', LY + .01, 2.1, .035, s=False)
    arcW(ux, uz, Rr - .03, a1, a2, 'chrome', LY + 2.1, .02, .04, s=False)
    w(10.42, 3.55, 11.63, 3.55); w(11.63, 3.55, 11.63, 4.6)
    # lobby glazing: slim white frames with arched mullions
    def glassA(x, z0, z1):
        seg(x, z0, x, z1, LY, LH, 'glass', .02)
        n = max(1, round((z1 - z0) / .65)); pw = (z1 - z0) / n
        for i in range(n + 1): bx(x - .025, x + .025, 0, LH, z0 + i * pw - .02, z0 + i * pw + .02, 'frameW', s=False)
        for y in (.05, LH - .05, 1.0): bx(x - .025, x + .025, y - .02, y + .02, z0, z1, 'frameW', s=False)
        for i in range(n):
            add(g_torus(pw / 2 - .02, .014, 6, 24, PI).place((x, LY + 1.9, z0 + (i + .5) * pw), (0, PI / 2, 0)), 'frameW', s=False)
            bx(x - .015, x + .015, 1.0, 1.9, z0 + (i + .5) * pw - .012, z0 + (i + .5) * pw + .012, 'frameW', s=False)
    # garage | lobby (plan): a pier at the party wall, two sliding glass panels (one parked open behind the first),
    # a pier, a fixed pane into the shoe closet, then solid wall to the far party wall
    w(12.76, .1, 12.76, .48); glassA(12.75, .48, 1.6); glassA(12.81, .56, 1.56); glassA(12.75, 2.55, 3.47)
    w(12.76, 3.47, 12.76, 3.69); glassA(12.76, 3.69, 4.2); w(12.76, 4.2, 12.76, 4.6)
    # street front behind the folding gate: the same arched glazing, one panel slid open for the way in
    glassA(13.97, .2, 1.5); glassA(13.92, .26, 1.45); glassA(13.97, 2.5, 3.49)
    # spiral stair as the plans draw it: 1.4 m outer radius round an open core; thin pale oak treads between two low
    # twisting oak bands, the outer one ('l') carrying a glass balustrade with an oak handrail (renders p12, p13)
    stair([{'c': [8.97, 1.43], 'r': .875, 'a0': -5 * DEG, 'a1': 272 * DEG}], 1.05, 0, 2.8 / 17, 17, 'lr',
          {'thin': True, 'rm': 'oak', 'rmR': 'oak', 'bandTop': .12, 'glassOn': 'l', 'drop': .34, 'mat': 'oak'})
    # kitchen (plan): an L of sage shaker units along the party wall (farmhouse sink) and back along the window wall, where
    # the induction hob sits over an oven and the run ends in a rounded corner with a white upstand (renders)
    wardrobe(.8, 3.7, .12, .73, .84, 'sage', '+z', .62, .14)
    def Lk(e):
        p = [[.2 - e, .1], [.8 + e, .1], [.8 + e, 1.85]]
        for i in range(1, 8): a = PI / 2 * (1 - i / 8); p.append([.6 + (.2 + e) * math.sin(a), 1.85 + (.2 + e) * math.cos(a)])
        return p + [[.6, 2.05 + e], [.2 - e, 2.05 + e]]
    g_ext(Lk(0), .1, .84, 'sage'); g_ext(Lk(-.04), 0, .1, 'dark'); g_ext(Lk(.02), .84, .88, 'white')
    for z in (.95, 1.75): bx(.8, .805, .12, .82, z - .003, z + .003, 'grey', s=False)
    bx(.8, .805, .5, .506, .75, 1.85, 'grey', s=False)
    rb(.3, .75, .88, .895, 1.0, 1.75, 'screen', .01, s=False); bx(.8, .815, .2, .78, 1.05, 1.7, 'screen', s=False); bx(.815, .83, .72, .74, 1.12, 1.63, 'chrome', s=False)
    rb(.25, .78, .88, 1.22, 1.88, 1.92, 'white', .015)
    rb(.2, 3.72, .84, .88, .1, .75, 'white', .01)
    skin(.8, 3.7, .1, .12, .55, 'terrW', .88)
    rb(2.45, 3.1, .5, .89, .3, .77, 'white', .03); cyl(2.78, .22, .012, LY + .88, .32, 'chrome', s=False, n=8); bx(2.77, 2.79, 1.18, 1.2, .22, .4, 'chrome', s=False)
    rb(1.3, 3.65, 1.55, 2.35, .12, .47, 'sage', .015)
    for x in (1.89, 2.48, 3.06): bx(x - .003, x + .003, 1.58, 2.32, .47, .475, 'grey', s=False)
    bx(1.3, 3.65, 1.95, 1.956, .47, .475, 'grey', s=False)
    for y in (1.55, 1.95, 2.33): bx(.85, 1.3, y, y + .02, .12, .45, 'cream', s=False)
    for x, y in ((.95, 1.57), (1.07, 1.57), (1.19, 1.57), (.95, 1.97), (1.07, 1.97), (1.19, 1.97)): cyl(x, .25, .035, LY + y, .1, 'potT', s=False, n=10)
    # duct against the party wall behind the tall bank (plan), then the tall bank facing the living room (renders p16-17):
    # slim oak larder on the kitchen side, white French-door fridge with a black frame under an oak cabinet; the living-room
    # shelf wall stops at the bank's depth and ends round beside the fridge
    bx(3.7, 3.78, 0, 2.8, .1, .42, 'wall'); bx(3.7, 4.7, 0, 2.8, .34, .42, 'wall')
    wardrobe(3.73, 4.1, .42, 1.12, 2.6, 'oak', '+z', 1.0, .5)
    rb(4.12, 4.7, 0, 1.8, .44, 1.0, 'white', .02); bx(4.1, 4.72, .02, 1.8, .99, 1.0, 'black', s=False)
    for xa, xb in ((4.12, 4.405), (4.415, 4.7)):
        bx(xa, xb, .76, 1.78, 1.0, 1.012, 'white', s=False); bx(xa, xb, .04, .73, 1.0, 1.012, 'white', s=False)
    for x in (4.395, 4.425): bx(x - .006, x + .006, .85, 1.35, 1.012, 1.026, 'black', s=False)
    rb(4.1, 4.72, 1.82, 2.6, .42, 1.06, 'oak', .015); bx(4.1, 4.72, 0, .02, .42, 1.0, 'black', s=False)
    w(4.75, .1, 4.75, 1.1); cyl(4.75, 1.1, .06, LY, LH, 'wall', n=20)
    # island on the plan's band (z 2.87-3.68): a long oak top with rounded ends over a planted terrazzo drum at the window end,
    # sage drawers and a terrazzo drum at the living end; three chairs a side (plan); glass bubble pendants
    g_ext(g_capsule(.2, 3.56, 2.87, 3.68), .74, .79, 'oak')
    cyl(.6, 3.275, .33, LY, .98, 'terrW', n=32); cyl(.6, 3.275, .3, LY + .975, .01, 'soil', s=False, n=28); plant(.6, 3.275, LY + .58, .95)
    cyl(3.16, 3.275, .38, LY, .74, 'terrW', n=32)
    rb(2.45, 2.98, .1, .74, 2.92, 3.63, 'sage', .015)
    for z in (2.915, 3.635): bx(2.45, 2.98, .42, .426, z - .003, z + .003, 'grey', s=False); bx(2.712, 2.718, .1, .74, z - .003, z + .003, 'grey', s=False)
    for x in (1.01, 1.66, 2.31): chairC(x, 3.88, '-z'); chairC(x, 2.67, '+z')
    blobs(1.75, 3.27, LY + 5.22, 9, .4)
    # arched zellige niche in a false wall on the party wall, white sideboard with rounded ends, two floating shelves
    # (it sits at the living-room end of the double-height kitchen, next to the TV wall, as the renders show)
    vshape(holes(R(.2, 4.68, 0, 3.85), [A(2.75, 4.5, 0, 3.7)]), 'x', 4.45, .15, 'wall', s=True)
    vshape(A(2.75, 4.5, 0, 3.7), 'x', 4.58, .02, 'zel')
    rb(2.78, 4.47, .06, .84, 4.15, 4.58, 'white', .2); rb(2.76, 4.49, .84, .88, 4.13, 4.58, 'cream', .02)
    for x in (3.33, 3.92): bx(x - .003, x + .003, .1, .8, 4.145, 4.15, 'grey', s=False)
    bx(2.95, 4.3, .47, .475, 4.145, 4.15, 'grey', s=False)
    for y in (1.5, 1.95): rb(3.05, 4.2, y, y + .035, 4.33, 4.58, 'cream', .012, s=False)
    rb(2.98, 3.2, .88, 1.22, 4.3, 4.5, 'cream', .03, s=False)
    for x, y, h in ((3.3, 1.535, .2), (3.5, 1.535, .14), (3.9, 1.985, .22), (4.05, 1.985, .12)): cyl(x, 4.46, .045, LY + y, h, 'pot', s=False, n=12, rtop=.03)
    # double-height kitchen (x 0.1-4.7, the mezzanine stops at the living-room wall): curved vault where the walls meet the 2nd-floor slab
    # The party-wall cove stops at the mezzanine stair's landing (x 3.55), which flies over the kitchen there
    for zc, t0, x0 in ((.1 + 1.4, PI / 2, 4.7), (4.6 - 1.4, 0, 3.55)):
        add(g_cyl(1.4, 1.4, x0 - .1, 24, True, t0, PI / 2).place(((.1 + x0) / 2, 5.25 - 1.4, zc), (0, 0, PI / 2)), 'wallD', s=False)
    # living (renders, on the plan's sofa footprint): a false wall on the party wall with three carved shelf slots, a curved
    # two-piece boucle sofa, the brown armchair where the plan draws the chaise, a big round two-tier table, oval jute rug
    sh = R(5.0, 8.2, 0, LH)
    for x0, x1, y in ((5.6, 8.0, 2.2), (5.5, 8.05, 1.9), (5.5, 8.05, 1.6), (5.55, 8.0, 1.3), (5.65, 7.95, 1.0)):   # five long lens slots (renders p14, p16)
        sh.holes.append(Shape().move_to(x0, LY + y).line_to(x1, LY + y).quad_to((x0 + x1) / 2, LY + y + .3, x0, LY + y))
    vshape(sh, 'x', .1, .15, 'wall', s=True)
    cx, cz = 6.95, 5.55; a0, a1 = PI - .235, PI + .235
    for b0, b1 in ((a0, PI - .006), (PI + .006, a1)):
        sector(cx, cz, 4.4, 5.28, b0, b1, .06, .4, 'boucle'); sector(cx, cz, 5.0, 5.3, b0, b1, .4, .72, 'boucle')
        sector(cx, cz, 4.45, 5.0, b0 + .004, b1 - .004, .4, .5, 'boucle', s=False)
        arc = lambda r, y, k=16: [(cx + r * math.sin(b0 + (b1 - b0) * i / k), LY + y, cz + r * math.cos(b0 + (b1 - b0) * i / k)) for i in range(k + 1)]
        add(g_tube(arc(5.15, .72), 32, .15, 12), 'boucle', s=False)   # soft rounded back and seat front (renders)
        add(g_tube(arc(4.47, .43), 32, .08, 10), 'boucle', s=False)
    for a in (a0 + .07, a1 - .07, PI - .05):
        x, z = cx + 4.85 * math.sin(a), cz + 4.85 * math.cos(a); rb(x - .2, x + .2, .5, .78, z - .1, z + .08, 'linen', .08, s=False)
    cx, cz = 5.42, 1.5; f = math.atan2(-1.33, -.35)
    cyl(cx, cz, .4, LY + .03, .4, 'brownB', n=32); sector(cx, cz, .25, .42, f - 1.45, f + 1.45, .4, .75, 'brownB')
    add(g_tube([(cx + .335 * math.sin(f + 1.45 * (i / 8 - 1)), LY + .75, cz + .335 * math.cos(f + 1.45 * (i / 8 - 1))) for i in range(17)], 32, .085, 10), 'brownB', s=False)   # rounded barrel back
    add(g_cyl(1.0, 1.0, .012, 48).scale(1.6, 1, 1).move(6.95, .006, 1.5), 'jute', s=False)
    cyl(6.75, 1.85, .5, LY + .02, .17, 'oak', n=48); cyl(6.75, 1.85, .485, LY + .19, .015, 'dkWood', s=False, n=48); cyl(6.75, 1.85, .56, LY + .205, .1, 'oak', n=48)   # big two-tier oak table (p14)
    for x, z, h in ((6.6, 1.75, .12), (6.9, 1.95, .18)): cyl(x, z, .05, LY + .305, h, 'pot', s=False, n=12, rtop=.03)
    # TV wall (renders): a raised plaster panel on the party wall ending in a curved fin, floating white console, wavy lamps
    bx(4.85, 8.35, 0, LH, 4.5, 4.6, 'wall'); arcW(8.35, 4.25, .25, 0, PI / 2, 'wall', LY, LH, .06)
    rb(5.0, 8.3, .12, .4, 4.12, 4.5, 'white', .1); rb(4.98, 8.32, .4, .43, 4.1, 4.5, 'cream', .015, s=False)
    for x in (5.85, 6.65, 7.5): bx(x - .003, x + .003, .14, .38, 4.115, 4.12, 'grey', s=False)
    bx(6.0, 7.5, 1.05, 1.9, 4.46, 4.5, 'screen', s=False)
    ol = mat('olive', color='#b4aa5c', roughness=.5)
    for x, z, h in ((8.72, 4.3, 1.6), (8.85, 4.05, 1.35)):
        add(g_tube([(x + .06 * math.sin(i / 24 * PI * 5), LY + .03 + i / 24 * h, z) for i in range(25)], 48, .03, 8), ol, s=False)
        cyl(x, z, .14, LY, .03, ol, s=False, n=20)
        add(g_sphere(.09, 16, 12).move(x, LY + h + .1, z), 'lamp', s=False)
        LIGHTS.append({'group': 'G', 'p': (x, LY + h + .1, z), 'kind': 'point', 'power': 10, 'color': '#ffe8c8'})
    # WC 01: stick tiles on the party wall, round walnut vanity and basin (plan), black pill mirror, toilet facing the door
    skin(9.06, 11.58, 4.57, 4.6, 2.3, 'stick'); skin(11.55, 11.58, 3.6, 4.57, 2.3, 'stick')
    toilet(11.2, 4.1, '-x')
    cyl(9.62, 4.32, .25, LY + .1, .7, 'walnut', n=32); cyl(9.62, 4.32, .26, LY + .8, .03, 'white', s=False, n=32)
    cyl(9.62, 4.32, .19, LY + .83, .1, 'white', s=False, n=28); cyl(9.62, 4.53, .012, LY + .9, .2, 'chrome', s=False, n=8)
    vshape(P(9.44, 9.8, 1.15, 2.05), 'x', 4.545, .02, 'mirror'); vshape(holes(P(9.41, 9.83, 1.12, 2.08), [P(9.44, 9.8, 1.15, 2.05)]), 'x', 4.54, .03, 'black')
    # garage: two cream scooters nose to the party wall (plan), a wavy mirror on that wall, three round lamps in the WC wall
    moto(10.52, 1.4, PI / 2, 'cream'); moto(11.15, 1.4, PI / 2, 'cream')
    sh = Shape().move_to(12.62, LY + .15).line_to(12.62, LY + 2.3).line_to(11.62, LY + 2.3)
    for i in range(25): y = 2.3 - 2.15 * i / 24; sh.line_to(11.62 - .09 * math.sin(i / 24 * PI * 5), LY + y)
    vshape(sh, 'x', .1, .012, 'mirror')
    for y, lit in ((.85, 0), (1.35, 1), (1.85, 1)):
        add(g_torus(.1, .018, 8, 24).move(11.12, LY + y, 3.49), 'white', s=False)
        add(g_circle(.1, 24).rot_y(PI).move(11.12, LY + y, 3.495), 'wallD', s=False)
        if lit:
            add(g_sphere(.055, 14, 10).move(11.12, LY + y, 3.46), 'lamp', s=False)
            LIGHTS.append({'group': 'G', 'p': (11.12, LY + y, 3.42), 'kind': 'point', 'power': 4, 'color': '#ffe8c8'})
    # hourglass stool and a linen pouf by the shoe closet (renders p10, p12)
    add(g_lathe([(0, 0), (.19, 0), (.19, .03), (.15, .08), (.09, .2), (.09, .25), (.15, .37), (.19, .42), (.19, .45), (0, .45)], 24).move(12.35, LY, 3.2), 'dark')
    add(g_sphere(.17, 16, 12).scale(1, 1.2, 1).move(12.08, LY + .2, 3.3), 'linen', s=False)
    # shoe closet (plan): oak double door with three portholes a leaf, slanted shoe shelves at the back, oak coat pegs
    for x0, x1 in ((11.7, 12.19), (12.2, 12.69)):
        c = (x0 + x1) / 2; vshape(holes(R(x0, x1, .01, 2.1), [C(c, .75, .1), C(c, 1.3, .1), C(c, 1.85, .1)]), 'x', 3.53, .04, 'oak')
    seg(11.68, 3.57, 12.71, 3.57, LY + 2.12, LH - 2.12, 'wall', .1); bx(11.66, 12.73, 2.1, 2.15, 3.52, 3.62, 'oak', s=False)
    for x in (11.66, 12.68): bx(x, x + .05, 0, 2.15, 3.52, 3.62, 'oak', s=False)
    bx(11.72, 11.75, 0, 1.25, 4.22, 4.58, 'white'); bx(12.63, 12.66, 0, 1.25, 4.22, 4.58, 'white'); bx(11.72, 12.66, 1.22, 1.26, 4.2, 4.58, 'white')
    for i in range(6): bxr(11.75, 12.63, .17 + i * .18, .19 + i * .18, 4.24, 4.56, 'white', (-.32, 0, 0), s=False)
    plant(12.4, 4.4, LY + 1.26, .5); bx(11.68, 11.71, 1.45, 1.6, 3.75, 4.15, 'oak', s=False)
    for z in (3.83, 3.95, 4.07): seg(11.7, z, 11.86, z, LY + 1.55, .025, 'oak', .025, s=False)
    # lobby: pegboard nook with a shelf and a shoe rail on the party wall, tall white parcel box with perforated doors at the
    # street wall (opened from outside as well), slanted planter in the front corner, one scooter (plan)
    skin(12.82, 13.65, 4.55, 4.58, 2.2, 'pegW'); rb(12.82, 13.65, 2.0, 2.03, 4.3, 4.56, 'white', .01, s=False)
    for y in (.12, .26): add(g_cyl(.012, .012, .8, 8).rot_z(PI / 2).move(13.24, LY + y, 4.42), 'chrome', s=False)
    rb(13.0, 13.3, .85, 1.4, 4.5, 4.55, 'linen', .02, s=False); cyl(13.55, 4.55, .09, LY + 1.45, .02, 'white', s=False, n=20)
    rb(13.65, 13.98, 0, 2.25, 3.49, 4.2, 'white', .01); bx(13.64, 13.65, .1, 1.1, 3.52, 4.17, 'pegW', s=False); bx(13.64, 13.65, 1.15, 2.15, 3.52, 4.17, 'pegW', s=False)
    for y in (.95, 1.3): bx(13.62, 13.65, y, y + .1, 3.53, 3.56, 'white', s=False)
    g_ext([[12.81, .1], [12.81, .5], [13.9, .17], [13.9, .1]], 0, .42, 'wall'); g_patch([[12.85, .12], [12.85, .45], [13.8, .17], [13.8, .12]], 'soil', .425)
    for x, z in ((13.0, .26), (13.3, .2), (13.6, .16)):
        for i in range(4): cyl(x + (i - 1.5) * .04, z + (i % 2) * .03, .02, LY + .42, .25 + i * .07, 'leaf', s=False, n=6)
    moto(13.27, 1.4, PI / 2, 'cream')
    lamps([[6.2, 1.2], [6.2, 3.6], [8.3, 3.7], [11.0, 2.6], [12.2, 2.6], [13.4, 2.4], [10.3, 4.05], [12.2, 4.3], [13.4, 4.3]])
    LIGHTS.append({'group': 'G', 'p': (2.3, 2.6, 2.9), 'kind': 'point', 'power': 60, 'color': '#ffe8cc'})   # kitchen void
    # back garden (plan): the boundary wall runs slightly askew; timber deck, a planted bed along the near party wall, the
    # tree in a round terrazzo ring, a round low tea table with four floor seats (renders); glass roof on white ribs,
    # white arches over sage scalloped tiles on the boundary wall (renders), ceiling fan
    g_ext([[-1.98, 4.9], [-2.19, 4.9], [-2.07, -.2], [-1.9, -.2]], -.12, 5.4, 'plaster')
    g_ext([[-1.95, .12], [0, .12], [0, 4.49], [-1.98, 4.49]], -.12, 0, 'wood', s=False, w=True)
    box(-2.0, 0, -.12, 5.4, -.2, .12, 'plaster'); box(-2.0, 0, -.12, 5.4, 4.49, 4.9, 'plaster')
    for z0, z1 in ((.3, 1.45), (1.75, 2.95), (3.25, 4.35)):
        x = -1.9 - .08 * ((z0 + z1) / 2 - .1) / 4.5
        vshape(hArch(z0, z1, 0, 3.9), 'z', x + .02, .02, 'scallop'); vshape(holes(hArch(z0 - .08, z1 + .08, 0, 3.98), [hArch(z0, z1, 0, 3.9)]), 'z', x + .05, .05, 'white')
    box(-2.0, 0, 5.36, 5.38, .12, 4.49, 'glass', s=False)
    x = -1.85
    while x < 0: box(x - .03, x + .03, 5.3, 5.38, .12, 4.49, 'white', s=False); x += .55
    g_ext([[-1.92, .12], [-.02, .12], [-.02, .85], [-1.92, .85]], 0, .4, 'white'); g_ext([[-1.88, .16], [-.06, .16], [-.06, .81], [-1.88, .81]], .4, .41, 'soil', s=False)
    plant(-1.72, .48, LY + .1, 1.0, 2); plant(-1.35, .48, LY + .1, 1.25); plant(-.75, .48, LY + .1, 1.15); plant(-.3, .48, LY + .1, .9)
    cyl(-.96, 1.65, .22, 0, .3, 'terrW', n=28); cyl(-.96, 1.65, .19, .3, .01, 'soil', s=False, n=24); tree(-.96, 1.65, .3, 4.4)
    cyl(-.66, 3.28, .2, 0, .3, 'terrW', n=28); cyl(-.66, 3.28, .48, .3, .06, 'terrW', n=40)
    for x, z, back in ((-.96, 4.02, '-z'), (-.36, 4.02, ''), (-.96, 2.54, ''), (-.36, 2.54, '+z')):
        rb(x - .21, x + .21, .02, .1, z - .21, z + .21, 'linen', .04, s=False)
        if back: obox(x, z, back, -.24, -.19, -.2, .2, .05, .55, 'oak', .015, s=False)
    fan(-.75, 3.1, 4.7)
