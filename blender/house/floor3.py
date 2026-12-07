# 3rd floor (+8.40): laundry, study with its round end, bedroom 04, closet, WC 04, the loggia over the drum, the stair
# to the 4th floor (concept plan; shapes after renders p57-76).
import math
from lib import *
from furniture import bed2, chair, cloud, curtain, lampT, monitor, plant, shower, standA, toilet, wardrobe, wardrobeShaker

def build():
    level('F3', 3); LY, LH = S.LY, S.LH
    basin = mat('basin', color='#e4e1dc', roughness=.3)
    def fill(pts, y0, y1, m='wall', s=True): return add(flat_ext(pts, LY + y0, LY + y1), m, s=s)
    def slide(x0, x1, z, h=2.1):
        """a white-framed glass sliding leaf with a 3 x 5 grid"""
        seg(x0, z, x1, z, LY + .02, h - .02, 'glass', .012)
        fr = lambda a, b, y0, y1: bx(a, b, y0, y1, z - .022, z + .022, 'white', s=False)
        fr(x0, x0 + .045, .02, h); fr(x1 - .045, x1, .02, h); fr(x0, x1, .02, .11); fr(x0, x1, h - .045, h)
        for i in (1, 2): x = x0 + (x1 - x0) * i / 3; fr(x - .012, x + .012, .11, h - .045)
        for j in range(1, 5): y = .11 + (h - .155) * j / 5; fr(x0 + .045, x1 - .045, y - .012, y + .012)
    def cove(cx, cz, Rr, a0, a1, f=.45):
        """a cove fillet where a round wall meets the ceiling"""
        pts = [(Rr - f + f * math.cos(i / 8 * PI / 2), LH - f + f * math.sin(i / 8 * PI / 2)) for i in range(9)]
        add(g_lathe(pts, max(8, math.ceil(abs(a1 - a0) * Rr / .12)), a0, a1 - a0).move(cx, LY, cz), 'wallD', s=False)
    def archZ(x, z0, z1, a0, a1, top, t=.1, m='wall'): vshape(holes(R(z0, z1, 0, LH), [A(a0, a1, 0, top)]), 'z', x + t / 2, t, m, s=True)

    # S3 arrives from the 2nd floor: winders round (4.45, 2.6), r 1.0-1.9, landing at z 2.6
    s3Hole = ([[6.2, 4.55], [4.45, 4.55]] + circP(4.45, 2.6, 1.95, 12, 0, -PI / 2)[1:] + [[2.5, 2.6], [3.45, 2.6]] +
              circP(4.45, 2.6, 1.0, 10, -PI / 2, 0)[1:] + [[4.45, 3.6], [6.2, 3.6]])
    # the plan's dashed area at the front, open onto the planted light well: a notch in the slab's front edge
    f3Void = [[14, 2.62], [12.82, 2.62], [12.82, 4.33], [14, 4.33]]
    # the slab stops at the curved railing on top of the drum (centre (11.03, 2.3), r 2.97, 86.7-128.8 deg)
    a0 = 86.7 * DEG; f3Rail = circP(11.03, 2.3, 2.97, 12, 128.8 * DEG, a0) + [[11.03 + 2.97 * math.sin(a0), 2.3 + 2.97 * math.cos(a0)]]
    slab(8.4, [[0, 0], [14, 0], [14, .18]] + f3Rail + f3Void + [[14, 4.7], [0, 4.7]], [s3Hole, rectP(6.3, 10.3, .12, 1.35)], 'wood')
    patch(10.45, 12.75, .1, 1.4, 'tile')
    parapet(4.45, 3.6, 6.15, 3.6); arcW(4.45, 2.6, 1.0, -PI / 2, 0, 'wall', LY, 1.0, .08); arcW(4.45, 2.6, 1.97, -PI / 2, 0, 'wall', LY - .15, LH + .15, .1)
    # laundry | hall (plan): plaster under the stair's flight, then glass-grid sliding doors from the spine to the study wall
    w(0, 1.4, .28, 1.4); seg(.28, 1.4, 1.2, 1.4, LY, 1.72, 'wall', .1)
    seg(1.31, 1.4, 2.23, 1.4, LY + 2.12, .16, 'wall', .1); seg(2.23, 1.4, 3.7, 1.4, LY + 2.12, LH - 2.12, 'wall', .1)
    bx(1.31, 3.7, 2.1, 2.12, 1.36, 1.44, 'white', s=False)
    slide(1.33, 2.53, 1.37); slide(1.42, 2.62, 1.43); bx(2.56, 2.58, .9, 1.2, 1.445, 1.46, 'black', s=False)
    # study | hall + laundry
    w(3.8, .1, 3.8, 1.42); w(3.8, 2.4, 3.8, 2.55); w(3.8, 2.55, 6.25, 2.55)
    # bedroom 04 walls (plan): solid wall to the stair hall, a rounded corner between the party wall and the closet wall,
    # an arched opening into the closet, a glass sliding wall onto the light well
    w(6.25, 2.55, 6.25, 4.6); arcW(7.93, 3.42, 1.13, 0, PI / 2)
    w(9.06, 1.42, 9.06, 2.29); archZ(9.06, 2.29, 3.42, 2.29, 3.42, 2.5); w(9.06, 3.42, 9.06, 4.6)
    seg(6.3, 1.42, 9.0, 1.42, LY + 2.4, LH - 2.4, 'wall', .12); bx(6.3, 9.0, 2.37, 2.4, 1.36, 1.48, 'white', s=False)
    for x0, x1, z in ((6.33, 7.7, 1.39), (7.62, 8.99, 1.45)):
        seg(x0, z, x1, z, LY + .02, 2.36, 'glass', .012)
        for a, b, y0, y1 in ((x0, x0 + .05, 0, 2.38), (x1 - .05, x1, 0, 2.38), (x0, x1, 0, .06), (x0, x1, 2.33, 2.38)): bx(a, b, y0, y1, z - .025, z + .025, 'white', s=False)
    bx(8.88, 8.9, .9, 1.25, 1.475, 1.49, 'black', s=False)
    # closet | light well, then the WC 04 walls
    w(9.06, 1.42, 10.4, 1.42); w(10.4, .1, 10.4, .5); win(10.4, .5, 10.4, 1.25, .95, 2.1); w(10.4, 1.25, 10.4, 1.53)
    w(10.35, 1.53, 11.5, 1.53); w(11.5, 1.53, 11.5, 2.6); vshape(holes(R(11.45, 12.45, 0, LH), [A(11.6, 12.35, 0, 2.3)]), 'x', 2.55, .1, 'wall', s=True); w(12.45, 2.6, 13.82, 2.6)
    vshape(holes(A(1.78, 2.52, 0, 2.26), [P(1.98, 2.32, .55, 2.0)]), 'z', 11.67, .04, 'white', s=True); vshape(P(1.98, 2.32, .55, 2.0), 'z', 11.652, .01, 'frost')
    seg(11.6, 1.84, 11.74, 1.84, LY + 1.02, .02, 'black', .02, s=False); arcW(12.46, 2.6, 1.36, PI / 2, PI)
    w(12.5, .1, 12.5, 1.25, [(.41, 1.05, -1, 'frost')]); w(12.5, 1.25, 12.5, 1.32)
    # stair to the 4th floor: up the right-hand flight, a half turn at the back, down along the back wall, a second half
    # turn above the laundry and up again to the 4th-floor hall (16 oak steps + the floor = 17 risers)
    stair([{'a': [1.77, 2.59], 'b': [1.77, 3.53], 'n': 2}, {'c': [1.255, 3.53], 'r': .515, 'a0': PI / 2, 'a1': -PI / 2, 'n': 2},
           {'a': [.74, 3.53], 'b': [.74, 1.2], 'n': 8}, {'c': [1.255, 1.2], 'r': .515, 'a0': -PI / 2, 'a1': -1.5 * PI, 'n': 2},
           {'a': [1.77, 1.2], 'b': [1.77, 1.97], 'n': 2}], .92, 8.4, 3.0 / 17, 16, 'r', {'solid': True, 'slat': 'l', 'arrive': 11.4, 'foot': .3})
    # no wall between the flights (renders p58, p78-79): a solid plaster balustrade 0.9 m above the back flight, rising
    # with the arriving flight, and above the slab the 4th-floor guard beside the hole; open in between
    y2 = lambda z: .9 + .88 + (3.53 - z) * .176 / .29   # 0.9 m over the back flight's nosings
    vshape(Shape([(3.53, LY), (1.2, LY), (1.2, LY + 3.54), (1.97, LY + 3.72), (1.97, LY + y2(1.97)), (3.53, LY + y2(3.53))]), 'z', 1.31, .11, 'wall', s=True)
    vshape(Shape([(1.97, LY + 2.8), (3.11, LY + 2.8), (3.11, LY + 3.95), (1.97, LY + 3.95)]), 'z', 1.31, .11, 'wall', s=True)
    cyl(1.255, 1.2, .055, LY, 3.54, 'wall', n=16)
    for z0, z1, y0, y1 in ((3.53, 1.97, y2(3.53), y2(1.97)), (1.2, 1.97, 3.54, 3.72)):   # rounded caps
        add(g_tube([(1.255, LY + y0, z0), (1.255, LY + y1, z1)], 2, .055, 10), 'wall', s=False)
    cap([[1.255, 1.97], [1.255, 3.11]], LY + 3.95, .055)
    arcW(1.255, 3.53, 1.08, PI / 2, -PI / 2, 'wall', LY, LH, .1)   # curved wall round the back turn
    # laundry (plan + renders 59-62)
    wardrobe(.12, 1.76, .12, .7, .86, 'white', '+z', .7, 0); rb(.1, 3.0, .86, .9, .1, .72, 'white', .008)
    bx(.55, 1.05, .87, .905, .2, .6, basin, s=False)
    cyl(.8, .16, .014, LY + .9, .32, 'chrome', s=False, n=8); seg(.8, .16, .8, .36, LY + 1.2, .025, 'chrome', .025, s=False); cyl(.8, .36, .012, LY + 1.12, .09, 'chrome', s=False, n=8)
    for x in (2.08, 2.7):
        rb(x - .3, x + .3, 0, .85, .12, .7, 'white', .03); bx(x - .27, x - .12, .73, .8, .7, .705, 'screen', s=False)
        add(g_torus(.22, .035, 10, 28).move(x, LY + .42, .71), 'chrome', s=False)
        add(g_circle(.21, 24).move(x, LY + .42, .705), 'screen', s=False)
    wardrobe(3.0, 3.7, .1, .76, LH - .02, 'white', '-x', 1.0, 0)
    skin(.12, 2.25, .1, .12, 1.12, 'zel', .9); skin(2.25, 3.0, .1, .12, LH - .9, 'zel', .9)
    bx(1.88, 2.97, 1.76, 1.79, .44, .47, 'black', s=False); bx(1.88, 1.91, 1.76, 2.05, .44, .47, 'black', s=False); bx(2.97, 3.0, 1.76, 1.79, .1, .47, 'black', s=False)
    for x in (2.25, 2.5): rb(x - .2, x + .2, 1.05, 1.75, .44, .47, 'linen', .02, s=False)
    bx(.12, .14, 0, 1.68, 1.02, 1.35, 'oak'); bx(.58, .6, 0, 1.68, 1.02, 1.35, 'oak'); rb(.6, 1.18, 0, 1.68, 1.02, 1.35, 'oak', .01)
    for y in (0, .42, .84, 1.26, 1.66): bx(.14, .58, y, y + .02, 1.04, 1.35, 'oak', s=False)
    cyl(.32, 1.18, .05, LY + .86, .14, 'potT', s=False, n=12); rb(.22, .5, 1.28, 1.36, 1.1, 1.3, 'linen', .03, s=False)
    # study (plan + renders 63-65): a round-ended room, blush V-groove wainscot with a white cap round the curve, three
    # curved floating shelves, a cove where the curve meets the ceiling, white sit-stand desk, sage chair, screen
    cx, cz, r = 5.08, 1.37, 1.2
    arc = lambda a0, a1, n=12: [[cx + r * math.sin(a0 + (a1 - a0) * i / n), cz + r * math.cos(a0 + (a1 - a0) * i / n)] for i in range(n + 1)]
    fill([[3.8, cz]] + arc(1.5 * PI, PI) + [[cx, .1], [3.8, .1]], 0, LH)
    fill([[cx, .1]] + arc(PI, PI / 2) + [[6.3, cz], [6.3, .1]], 0, LH)
    sector(cx, cz, r - .02, r, PI / 2, 1.5 * PI, 0, 1.0, 'vg', s=False); sector(cx, cz, r - .045, r, PI / 2, 1.5 * PI, 1.0, 1.03, 'white', s=False)
    sector(cx, cz, r - .03, r, PI / 2, 1.5 * PI, 0, .08, 'skirt', s=False)
    for y in (1.4, 1.75, 2.1): sector(cx, cz, r - .22, r, PI + .5, 1.5 * PI - .02, y, y + .035, 'white', s=False)
    cyl(cx - r * .78, cz - r * .52, .05, LY + 1.785, .14, 'cream', s=False, n=12); cyl(cx - r * .86, cz - r * .38, .035, LY + 1.035, .1, 'cream', s=False, n=10)
    cove(cx, cz, r, PI / 2, 1.5 * PI, .4)
    skin(4.75, 6.2, 2.47, 2.5, 1.0, 'vg'); bx(4.75, 6.2, 1.0, 1.03, 2.455, 2.5, 'white', s=False)
    archZ(3.8, 1.42, 2.4, 1.5, 2.36, 2.3); vshape(A(3.86, 4.66, 0, 2.27), 'x', 2.29, .04, 'blush', s=True)
    seg(4.55, 2.26, 4.55, 2.37, LY + 1.02, .02, 'black', .02, s=False)
    archZ(6.25, 1.37, 2.55, 1.46, 2.3, 2.35)
    rb(4.47, 5.67, .72, .75, .85, 1.47, 'white', .01)
    for x in (4.58, 5.56): bx(x - .025, x + .025, 0, .72, 1.13, 1.19, 'white'); bx(x - .03, x + .03, 0, .03, .9, 1.42, 'white')
    chair(5.07, .55, '+z', 'sage'); monitor(5.07, 1.32, '-z'); bx(4.78, 5.36, .95, 1.29, 1.33, 1.345, 'chrome', s=False)
    # bedroom 04: arched headboard niche, rounded boucle bed, cloud pendant
    vshape(A(6.33, 7.93, 0, 2.5), 'x', 4.53, .02, 'pinkW'); skin(6.36, 7.9, 4.49, 4.53, 1.05, 'vg')
    vshape(holes(A(6.3, 8.0, 0, 2.57), [A(6.33, 7.93, 0, 2.5)]), 'x', 4.51, .04, 'pinkW')
    bed2(6.35, 7.91, 2.5, 4.5, '+z', 'boucle', 'greige', 1.0)
    cloud(7.13, 3.45, LY + 2.25)
    vshape(holes(A(2.7, 4.3, .02, 2.42), [A(2.74, 4.26, .04, 2.38)]), 'z', 6.32, .02, 'white'); skin(6.3, 6.31, 2.74, 4.26, 1.0, 'vg', .05)
    for y in (1.2, 1.5): bx(6.3, 6.45, y, y + .025, 2.78, 4.22, 'white', s=False)
    cyl(6.38, 3.1, .04, LY + 1.525, .12, 'cream', s=False, n=10)
    standA(8.13, 4.35, '-z'); lampT(8.13, 4.16, .58)
    # closet (plan + renders 70-72): blush shaker wardrobes, a wall fin, the sage settee by the arched glazed wall
    wardrobeShaker(10.15, 12.45, 3.93, 4.55, 2.45, 'pinkW', '-z')
    vshape(P(9.35, 9.95, .15, 2.2), 'x', 4.58, .015, 'mirror'); vshape(holes(P(9.31, 9.99, .11, 2.24), [P(9.35, 9.95, .15, 2.2)]), 'x', 4.575, .025, 'pinkW')
    # settee: a sage seat cushion floating on a recessed plinth, one cushion and a round bolster (p71-72)
    rb(9.85, 10.7, 0, .28, 1.7, 2.05, 'sage', .02); rb(9.75, 10.8, .28, .45, 1.6, 2.1, 'sage', .08)
    rb(10.41, 10.69, .45, .73, 1.72, 1.86, 'blush', .07, s=False)
    add(g_tube([(9.86, LY + .54, 1.85), (10.24, LY + .54, 1.85)], 2, .09, 12), 'pinkW', s=False)
    vshape(holes(R(10.85, 11.5, 0, LH), [A(10.95, 11.4, 0, 2.3)]), 'x', 2.5, .1, 'wall', s=True); bx(10.85, 11.5, 0, LH, 1.58, 1.6, 'blush', s=False)
    for x in (10.85, 11.42): bx(x, x + .08, 0, LH, 1.58, 2.5, 'wall')
    rb(10.95, 11.4, 0, .8, 1.62, 2.12, 'blush', .02)
    x = 10.99
    while x < 11.38: bx(x - .005, x + .005, .05, .78, 2.12, 2.125, 'pinkW', s=False); x += .04
    bx(10.95, 11.4, 1.85, 1.87, 1.85, 1.87, 'chrome', s=False); rb(11.07, 11.27, 1.15, 1.82, 1.8, 1.92, 'linen', .03, s=False)
    archZ(12.58, 2.6, 4.6, 2.72, 4.3, 2.6); vshape(A(2.72, 4.3, 0, 2.6), 'z', 12.585, .012, 'glass', s=True)
    vshape(holes(A(2.72, 4.3, 0, 2.6), [A(2.77, 4.25, .05, 2.55)]), 'z', 12.6, .05, 'white')
    # muntins (p70-71): three panes across below the spring line, four rows, two concentric fan arcs in the head
    for z in (3.0, 4.0): bx(12.555, 12.6, .05, 1.81, z - .016, z + .016, 'white', s=False)
    for y in (.5, .95, 1.39, 1.81): bx(12.555, 12.6, y - .016, y + .016, 2.75, 4.27, 'white', s=False)
    for r in (.25, .5):
        ring = [(3.51 + r * math.cos(PI * i / 16), LY + 1.81 + r * math.sin(PI * i / 16)) for i in range(17)]
        ring += [(3.51 + (r - .032) * math.cos(PI * i / 16), LY + 1.81 + (r - .032) * math.sin(PI * i / 16)) for i in range(16, -1, -1)]
        vshape(Shape(ring), 'z', 12.6, .045, 'white')
    curtain(12.48, 2.75, 3.15, .05, LH - .1); curtain(12.48, 3.9, 4.3, .05, LH - .1); cloud(10.27, 3.11, LY + 2.25)
    curtain(1.52, 8.05, 8.95, .05, 2.3, 'x')
    # WC 04 (plan + renders 73-75): pink vertical tiles, a long mint vanity on the party wall, the toilet in front of the
    # window, a D-shaped shower in a curved tiled wall with a glass front and an open glass door
    patch(10.45, 12.45, .1, 1.53, 'tile'); patch(11.55, 12.45, 1.53, 2.55, 'tile')
    skin(10.45, 12.45, .1, .13, 2.3, 'pinkV')
    for z0, z1, h in ((.13, .5, 2.3), (.5, 1.25, .95), (1.25, 1.48, 2.3)): skin(10.45, 10.48, z0, z1, h, 'pinkV')
    fill([[11.2, .12], [12.42, .12], [12.42, .27], [12.41, .342], [12.382, .41], [12.338, .468], [12.28, .512], [12.212, .54], [12.14, .55], [11.2, .55]], .08, .82, 'mint')
    fill([[11.18, .1], [12.44, .1], [12.44, .27], [12.43, .348], [12.4, .42], [12.352, .482], [12.29, .53], [12.218, .56], [12.14, .57], [11.18, .57]], .82, .86, 'cream')
    for x in (11.6, 12.0): bx(x - .003, x + .003, .12, .78, .55, .554, 'grey', s=False)
    bx(11.55, 12.1, .845, .868, .2, .46, basin, s=False); seg(11.82, .13, 11.82, .26, LY + 1.02, .022, 'chrome', .022, s=False)
    bx(11.47, 12.13, .95, LH - .22, .13, .15, 'mirror', s=False); bx(11.2, 12.42, LH - .22, LH, .58, .62, 'wall', s=False); bx(11.2, 12.42, LH - .012, LH - .005, .13, .58, 'led', s=False)
    for x0, x1 in ((11.22, 11.47), (12.13, 12.38)):
        vshape(holes(R(x0, x1, .86, LH - .22), [P(x0 + .03, x1 - .03, .95, 2.35)]), 'x', .45, .12, 'white')
        for a, b in ((x0, x0 + .02), (x1 - .02, x1)): bx(a, b, .86, LH - .22, .12, .45, 'white')
        bx(x0, x1, LH - .24, LH - .22, .12, .45, 'white'); bx(x0 + .02, x1 - .02, .86, LH - .24, .13, .14, 'white', s=False)
        for y in (1.25, 1.6, 1.95): bx(x0 + .03, x1 - .03, y, y + .02, .14, .5, 'white', s=False)
        cyl((x0 + x1) / 2, .4, .035, LY + 1.27, .12, 'white', s=False, n=10)
    skin(10.45, 11.45, 1.48, 1.5, 2.3, 'pinkV'); skin(11.55, 11.58, 1.55, 2.5, 2.3, 'pinkV')
    toilet(10.8, .93, '+x')
    sector(12.46, 2.6, 0, 1.31, PI / 2, PI, 0, .012, 'grid', s=False); sector(12.46, 2.6, 1.29, 1.31, PI / 2, PI, 0, 2.3, 'grid', s=False)
    seg(12.5, 1.32, 12.5, 2.0, LY, 2.0, 'glass', .012); seg(12.52, 2.0, 12.98, 2.32, LY, 2.0, 'glass', .012)
    for a, b in ((1.32, 1.34), (1.98, 2.0)): bx(12.49, 12.51, 0, 2.0, a, b, 'chrome', s=False)
    bx(12.85, 12.97, .012, .016, 1.94, 2.06, 'chrome', s=False); shower(13.0, 1.95); cyl(13.3, 1.72, .03, LY + 1.0, .12, 'chrome', s=False, n=10)
    # loggia between the closet / WC and the front: tiled floor, planters on both party walls
    add(flat_patch([[12.55, .1], [14, .1], [14, .18]] + f3Rail + [[14, 2.62], [12.55, 2.62]], LY + .004), 'tile', s=False); patch(12.55, 12.82, 2.62, 4.6, 'tile', .004)
    seg(12.82, 2.62, 14.0, 2.62, LY, 1.0, 'glass', .02)   # frameless glass guard along the light well
    fill([[12.55, 4.6], [13.85, 4.6], [13.85, 4.52], [13.6, 4.4], [13.2, 4.33], [12.55, 4.33]], 0, .9)
    fill([[12.65, 4.55], [13.8, 4.55], [13.55, 4.45], [13.2, 4.39], [12.65, 4.39]], .82, .86, 'soil', s=False)
    fill([[12.42, .1], [14.0, .1], [14.0, .18], [12.82, .46], [12.42, .46]], 0, .9)
    fill([[12.48, .15], [13.95, .15], [12.82, .4], [12.48, .4]], .82, .86, 'soil', s=False)
    for x, z in ((12.8, 4.47), (13.3, 4.45), (12.65, .28), (13.1, .24)): plant(x, z, LY + .86, .55)
    lamps([[1.5, .75], [3.0, 2.0], [5.08, 1.55], [7.6, 1.95], [8.5, 3.3], [10.9, 2.9], [11.0, .9], [12.0, 2.05], [13.2, 1.3]])
