# Mezzanine (+2.80): light oak hall, storage, altar, bedroom 01 with its round window, WC PN01, the U stair to the
# 2nd floor over the kitchen void (concept plan; shapes after renders p25-36).
import math
from lib import *
from furniture import bed2, curtain, plant, shower, toilet

def build():
    level('M', 1); LY, LH = S.LY, S.LH
    prism = lambda pts, y0, y1, m, s=True, w=False: add(flat_ext(pts, LY + y0, LY + y1), m, s=s, w=w)
    floor = lambda pts, m, dy=.007: add(flat_patch(pts, LY + dy), m, s=False)
    def D(u0, u1, y0, y1):
        r = (u1 - u0) / 2; c = u0 + r
        s = Shape().move_to(u0, LY + y1).line_to(u1, LY + y1).line_to(u1, LY + y0 + r)
        s.absarc(c, LY + y0 + r, r, 0, PI, True); s.line_to(u0, LY + y1); return s
    arc = lambda cx, cz, r, a0, a1, n=12: [[cx + r * math.sin(a0 + (a1 - a0) * i / n), cz + r * math.cos(a0 + (a1 - a0) * i / n)] for i in range(n + 1)]

    # ---- slab: the mezzanine stops at the storage wall (x 4.7); behind it the kitchen is double height (plan: dashed X).
    # A ledge carries the service shaft by the party wall. The spiral's hole also takes the corner between its lower half
    # and the hall guard (plan: the corner is crossed out, open to the floor below).
    spiral = [[8.97, 1.43]] + circP(8.97, 1.43, 1.45, 36, -5 * DEG, 168 * DEG) + [[9.25, .005], [7.6, .005], [7.6, 1.43], [8.97 + 1.45 * math.sin(272 * DEG), 1.43 + 1.45 * math.cos(272 * DEG)]]
    slab(2.8, [[3.71, 0], [14, 0], [14, 4.7], [4.7, 4.7], [4.7, .33], [3.71, .33]], [spiral], 'wood')
    # service shaft (plan: boxed riser with a cross), full height
    prism([[3.71, .1], [4.72, .1], [4.72, .33], [3.71, .33]], 0, LH, 'wall'); bx(3.71, 4.72, LH - .02, LH, .33, .335, 'skirt', s=False)

    # ---- stair S2 up to the 2nd floor: the platform is step 1, steps 2-8 run back along the party wall, step 9 is a
    # half-round landing inside the curved wall of WC 03 above, steps 10-16 come forward; solid white balustrades,
    # white and oak treads in turn, the platform white (render p27)
    stair([{'a': [6.2, 4.07], 'b': [4.5, 4.07], 'n': 7}, {'c': [4.5, 3.575], 'r': .495, 'a0': 0, 'a1': -PI, 'n': 1}, {'a': [4.5, 3.08], 'b': [6.2, 3.08], 'n': 7}],
          .9, 2.8 + 2.6 / 17, 2.6 / 17, 15, 'r', {'solid': True, 'foot': .3, 'arrive': 5.4, 'treads': ['oak', 'white'], 'oakInset': -.1})
    # one plaster wall between the flights up to the 2nd floor, where the S3 flight's balustrade carries on (render
    # p27); an inner balustrade would have to wrap the landing's 4.5 cm inner radius and twists into a loose sheet
    vshape(Shape().move_to(4.75, LY).line_to(6.62, LY).bezier_to(6.25, LY + .1, 6.2, LY + .6, 6.2, LY + 1.5).line_to(6.2, 5.4).line_to(4.75, 5.4), 'x', 3.53, .09, 'wall', s=True)   # its foot flares onto the platform (p27)
    bx(4.45, 4.75, .8, 5.4 - LY, 3.53, 3.62, 'wall')   # over the kitchen void it starts under the landing
    # low plaster wall closing the slab edge under the flights
    seg(4.75, 3.53, 4.75, 4.6, LY, .82, 'wall', .1); seg(4.75, 2.52, 4.75, 3.53, LY, 1.28, 'wall', .1)
    # platform at the foot of the stair (plan: the step's edge runs on from the flights' divider and sweeps into the wall)
    pts = [[6.2, 3.57], [6.81, 3.57]] + arc(6.81, 3.01, .56, 0, PI / 2, 10)[1:] + [[7.4, 3.01], [7.4, 4.6], [6.2, 4.6]]
    prism(pts, 0, 2.6 / 17 - .03, 'white'); prism(pts, 2.6 / 17 - .03, 2.6 / 17, 'white', s=False, w=True)
    # oak ceiling over the platform with the same outline (renders), glowing spheres on the platform and a step
    prism(pts, LH - .03, LH, 'oak', s=False)
    for x, z, y, r in ((6.62, 4.25, .153, .17), (5.1, 4.3, 6 * 2.6 / 17, .11)):
        add(g_sphere(r, 20, 14).move(x, LY + y + r * .9, z), 'lamp', s=False)
        LIGHTS.append({'group': 'M', 'p': (x, LY + y + r * .9, z), 'kind': 'point', 'power': 8, 'color': '#ffe8c8'})

    # ---- storage (Kho): walls, door hinged at the stair end, opening into the room (plan)
    w(4.75, .1, 4.75, 2.42)
    seg(4.7, 2.47, 6.3, 2.47, LY, LH, 'wall', .1)
    # front: plain wall behind the altar, then three white sliding panels with a slim grid (renders); header above
    w(6.25, .1, 6.25, .66); seg(6.25, .66, 6.25, 2.42, LY + 2.35, LH - 2.35, 'wall', .12)
    for z0, z1, x in ((.66, 1.27, 6.28), (1.24, 1.85, 6.23), (1.82, 2.43, 6.28)):
        rb(x - .02, x + .02, .01, 2.34, z0, z1, 'white', .006)
        for y in (.01, .78, 1.56, 2.31): bx(x + .021, x + .024, y, y + .025, z0 + .01, z1 - .01, 'skirt', s=False)
        for z in (z0 + .01, z1 - .035): bx(x + .021, x + .024, .01, 2.34, z, z + .025, 'skirt', s=False)
    bx(6.18, 6.32, 2.33, 2.36, .66, 2.42, 'skirt', s=False)
    for y in (0, .55, 1.1, 1.65):
        bx(4.85, 6.17, y, y + .03, .12, .5, 'oak', s=False)
        for x in (5.1, 5.55, 6.0): rb(x - .18, x + .18, y + .03, y + .3, .15, .45, 'cream', .02, s=False)
    bx(4.85, 6.17, 0, 2.2, .12, .13, 'oak'); skin(6.17, 6.2, .3, 1.3, 1.6, 'pegW', .4)

    # ---- hall: altar on the party wall at the end of the hall (plan 1.2 x 0.6): arched niche, D-shaped wall cabinet
    vshape(holes(R(6.31, 7.5, 0, LH), [A(6.5, 7.31, .25, 2.3)]), 'x', .1, .12, 'wall', s=True)
    vshape(A(6.5, 7.31, .25, 2.3), 'x', .1, .005, 'greige')
    vshape(D(6.56, 7.25, .32, 1.3), 'x', .1, .45, 'cream', s=True); rb(6.54, 7.27, 1.3, 1.33, .1, .57, 'oak', .01)
    for y in (.62, .95): bx(6.6, 7.21, y, y + .008, .55, .552, 'grey', s=False)
    rb(6.62, 7.19, 1.72, 1.75, .1, .3, 'oak', .012); cyl(6.9, .2, .05, LY + 1.75, .2, 'white', s=False, n=12, rtop=.03)
    add(g_sphere(.035, 12, 8).move(6.9, LY + 1.99, .2), 'white', s=False)
    # guard between the hall and the open stair well: glass with an oak handrail (plan: thin line x 7.51-7.6)
    rail(7.555, .1, 7.555, 1.42)
    # guard along the step-1 radius of the spiral
    rail(8.97 + .35 * math.sin(-5 * DEG), 1.43 + .35 * math.cos(-5 * DEG), 8.97 + 1.45 * math.sin(-5 * DEG), 1.43 + 1.45 * math.cos(-5 * DEG))

    # ---- spiral well: full-height curved wall on the bedroom / WC side (plan hatch), from the bedroom door jamb round
    arcW(8.97, 1.43, 1.5, -1.5 * DEG, PI, 'wall', LY - .15, LH + .15)
    # oak wainscot on its inner face at the landing (renders: oak panel beside the bedroom door)
    arcW(8.97, 1.43, 1.44, -1.5 * DEG, 100 * DEG, 'oak', LY, 1.0, .02, s=False)

    # ---- bedroom 01 entrance: the wall with a filleted inside corner (plan), door from the hall at x 8.04-8.9
    seg(7.455, 3.0, 7.455, 4.6, LY, LH, 'wall', .11); seg(7.4, 2.915, 8.03, 2.915, LY, LH, 'wall', .17)
    prism([[7.51, 3.47]] + arc(8.02, 3.47, .5, -PI / 2, -PI, 10) + [[8.03, 2.99], [7.51, 2.99]], 0, LH, 'wall')
    w(8.0, 2.92, 8.93, 2.92, [(.04, .89, 1)])
    # bedroom wardrobe zone on the party wall (plan: hanging space x 7.5-9.3, closed bay to x 10.2)
    # renders: fluted walnut chest with a tea set under an arched mirror niche, then a tall handleless greige wardrobe
    rb(7.52, 8.45, .02, .86, 4.12, 4.58, 'walnut', .015); skin(7.54, 8.43, 4.1, 4.12, .82, 'flute', .03)
    for y in (.31, .59): bx(7.54, 8.43, y, y + .01, 4.095, 4.1, 'black', s=False)
    bx(7.62, 8.1, .86, .88, 4.25, 4.5, 'black', s=False)
    for x in (7.75, 8.0): cyl(x, 4.38, .06, LY + .88, .1, 'black', s=False, n=12)
    vshape(A(7.6, 8.42, .9, 2.25), 'x', 4.55, .05, 'greige', s=True); vshape(holes(A(7.63, 8.39, .93, 2.22), [A(7.66, 8.36, .96, 2.19)]), 'x', 4.53, .02, 'black', s=True)
    vshape(A(7.66, 8.36, .96, 2.19), 'x', 4.535, .01, 'mirror', s=True)
    rb(8.45, 10.18, 0, 2.38, 3.98, 4.58, 'greige', .012)
    for x in (8.88, 9.32, 9.75): bx(x - .004, x + .004, .03, 2.35, 3.975, 3.98, 'black', s=False)
    add(g_cyl(.06, .06, 2.38, 16, False, 0, PI).scale(1, 1, 5).move(10.18, LY + 1.19, 4.28), 'wall')

    # ---- bedroom 01: bed head on the party wall, TV on the WC wall, round window in a deep reveal, curved front wall
    patch(7.52, 12.7, 2.99, 4.6, 'dwood')
    floor(arc(8.97, 1.43, 1.5, -1.5 * DEG, 85 * DEG, 12) + [[10.5, 1.56], [10.5, 2.99], [8.93, 2.99]], 'dwood')
    floor([[10.47, 1.6], [12.7, 1.6], [12.7, 2.99], [10.47, 2.99]], 'dwood')
    floor([[12.7, 1.0]] + arc(12.5, 2.37, 1.45, 168 * DEG, 88 * DEG, 14) + [[14.0, 4.6], [12.7, 4.6]], 'dwood', .006)
    skin(10.26, 13.5, 4.55, 4.6, 1.05, 'flute'); bx(10.26, 13.5, 1.05, 1.07, 4.53, 4.6, 'led', s=False)
    bed2(11.22, 12.8, 2.5, 4.55, '+z', 'boucle', 'fabric2', .85)
    rb(11.29, 12.74, 0, 2.2, 1.58, 1.7, 'wall', .02); bx(11.4, 12.63, .5, .62, 1.6, 1.701, 'wallD', s=False)
    bx(11.42, 12.62, 1.08, 1.78, 1.7, 1.73, 'screen', s=False); rb(12.74, 13.2, .5, .53, 1.6, 1.85, 'white', .01)
    cyl(13.0, 1.72, .06, LY + .53, .16, 'dark', s=False, n=12); plant(13.0, 1.72, LY + .6, .55)
    # curved front wall (plan: r 1.39-1.5 about (12.5, 2.37)), from the window wall down to the WC wall
    arcW(12.5, 2.37, 1.445, 88 * DEG, 168 * DEG, 'wall', LY, LH, .11)
    # round window in a deep reveal (plan: reveal x 13.5-14.0): plaster wall with the round hole, oak lining, window seat
    cz, cy, r = 3.35, 4.35 - LY, 1.0
    vshape(holes(R(2.37, 4.6, 0, LH + .15), [C(cz, cy, r)]), 'z', 14.0, .5, 'wall', s=True)
    vshape(holes(C(cz, cy, r + .001), [C(cz, cy, r - .04)]), 'z', 14.0, .5, 'oak', s=True)
    rb(13.52, 13.98, .62, .82, cz - .6, cz + .6, 'boucle', .05)
    for z in (cz - .38, cz + .3): rb(13.72, 13.92, .82, 1.08, z - .19, z + .19, 'linen', .06, s=False)
    curtain(13.42, 3.95, 4.55, .05, LH - .37)
    # ceiling bulkhead along the curved wall (plan: thin line x 13.5, then r 0.95 about (12.56, 2.37))
    prism([[13.5, 2.37]] + arc(12.56, 2.37, .95, 90 * DEG, 168 * DEG, 12)[1:] + arc(12.5, 2.37, 1.39, 168 * DEG, 88 * DEG, 12) + [[13.95, 2.37]], LH - .3, LH, 'wall', s=False)   # stops short of the round window's reveal (p31)

    # ---- WC PN01: entered from the bedroom, door hinged by the spiral wall, opening into the WC (plan)
    w(10.47, 1.53, 12.8, 1.53, [(.05, .78, -1, 'dkWood')])
    w(12.75, .1, 12.75, .66); win(12.75, .66, 12.75, .9, .3, 2.2); w(12.75, .9, 12.75, 1.58)
    floor([[12.7, .1], [12.7, 1.48], [10.47, 1.48]] + arc(8.97, 1.43, 1.5, 88 * DEG, 166 * DEG, 10), 'greT')
    skin(10.9, 12.7, .1, .115, 2.3, 'stick'); toilet(11.31, .42, '+z')
    # round walnut vanity in the corner pocket by the spiral wall, white top, pill mirror on the party wall
    cyl(10.45, .37, .24, LY + .42, .36, 'walnut', n=32); cyl(10.45, .37, .25, LY + .78, .03, 'white', s=False, n=32)
    add(g_sphere(.17, 20, 10, 0, 2 * PI, PI / 2, PI / 2).place((10.45, LY + .85, .37), (PI, 0, 0), (1, .5, 1)), 'white', s=False)
    cyl(10.45, .15, .012, LY + .81, .2, 'chrome', s=False, n=8)
    vshape(P(10.23, 10.67, 1.15, 2.0), 'x', .1, .02, 'mirror'); vshape(holes(P(10.2, 10.7, 1.12, 2.03), [P(10.23, 10.67, 1.15, 2.0)]), 'x', .1, .03, 'black')
    for y in (1.2, 1.5, 1.8): bx(11.15, 11.6, y, y + .02, .2, .36, 'cream', s=False)
    # shower: fixed glass panel, glass door hinged at the WC wall and standing open into the shower, drain, rain head
    patch(11.74, 12.7, .12, 1.48, 'grey', .012)
    seg(11.72, .1, 11.72, .85, LY, 2.0, 'glass', .02); bx(11.71, 11.73, 2.0, 2.03, .1, .85, 'black', s=False)
    seg(11.76, 1.45, 12.06, .95, LY + .02, 1.98, 'glass', .02); seg(11.76, 1.45, 12.06, .95, LY + 1.98, .03, 'black', .025, s=False)
    bx(12.04, 12.24, 0, .014, .43, .63, 'chrome', s=False); shower(12.15, .3); bx(12.08, 12.22, 1.0, 1.18, .1, .13, 'chrome', s=False)

    # ---- recess in the front facade below the 2nd-floor drum (outside the curved wall): wedge-shaped shaft by the
    # party wall (plan: diagonal wall with the riser symbol), plaster floor
    prism([[12.8, .1], [14.0, .1], [12.8, .31]], 0, LH, 'wall')
    floor([[12.8, .31], [14.0, .1], [14.0, 2.4]] + arc(12.5, 2.37, 1.5, 88 * DEG, 168 * DEG, 14) + [[12.8, .96]], 'conc', .008)

    lamps([[6.9, 1.6], [6.8, 4.0], [5.5, 1.2], [8.9, 3.45], [12.0, 3.0], [11.3, .9], [10.6, 2.3]])
