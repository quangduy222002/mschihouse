# 4th floor (+11.40): hall with the treadmill, WC 05, the study with its S-shaped wall, bedroom 05, the terrace; then the
# roof (+14.85) with the skylights, water tank and solar panels (concept plan; shapes after the renders p78-85).
# The baked facade (blender/facade.py) is the terrace's front parapet, so there is no tiled one here.
import math
from lib import *
from furniture import bed2, books, chair, curtain, monitor, plant, shower, toilet, tree

def f4_path(pts, n=32):
    """n+1 points evenly spaced along a smooth curve through [x, z] points (three's getSpacedPoints)"""
    C = catmull([(x, 0, z) for x, z in pts], n * 16); L = [0.0]
    for i in range(1, len(C)): L.append(L[-1] + (C[i] - C[i - 1]).length)
    out, j = [], 0
    for k in range(n + 1):
        d = L[-1] * k / n
        while j < len(C) - 2 and L[j + 1] < d: j += 1
        u = (d - L[j]) / max(L[j + 1] - L[j], 1e-9); p = C[j].lerp(C[j + 1], min(1, u))
        out.append([p.x, p.z])
    return out

def f4_band(pts, t, y0, h, m, off=0.0, s=True):
    """a wall of thickness t along a path (off shifts it sideways, + = left of the walking direction)"""
    L, Rr = [], []
    for i, (x, z) in enumerate(pts):
        xa, za = pts[max(0, i - 1)]; xb, zb = pts[min(len(pts) - 1, i + 1)]; ln = math.hypot(xb - xa, zb - za)
        nx, nz = -(zb - za) / ln, (xb - xa) / ln
        L.append((x + nx * (off + t / 2), z + nz * (off + t / 2))); Rr.append((x + nx * (off - t / 2), z + nz * (off - t / 2)))
    return add(band(L, Rr, S.LY + y0, S.LY + y0 + h), m, s=s)

def f4_prism(pts, y0, h, m, s=True): return add(flat_ext(pts, S.LY + y0, S.LY + y0 + h), m, s=s)

# bedroom 05's curved wall (plan): two arcs round (8.35, 6.24), bedroom face r 5.396, light-well face r 5.506
def f4_arc(r, x0, x1, n=24): return [[x0 + (x1 - x0) * i / n, 6.24 - math.sqrt(r * r - (x0 + (x1 - x0) * i / n - 8.35) ** 2)] for i in range(n + 1)]

def build():
    # light well at this floor: the void under the curved wall (the bedroom floor follows the curve)
    f4_well = [[6.39, .12], [10.29, .12]] + f4_arc(5.506, 10.29, 6.39)
    # the study's S-shaped wall: from the post at the bedroom door down round the planter to the party wall (plan trace)
    f4_scurve = f4_path([[6.23, 1.37], [6.21, 1.15], [6.15, .95], [6.05, .78], [5.93, .64], [5.78, .53], [5.55, .445], [5.35, .385], [5.19, .32], [5.09, .22], [5.05, .1]], 36)
    tail = [[13.97, 2.36], [13.93, 1.8], [13.84, 1.35], [13.68, .92], [13.48, .55], [13.25, .25], [13.08, .13]]

    level('F4', 4); LY, LH = S.LY, S.LH
    # the slab's front edge follows the terrace's curved wall (the tail, below), which carries the facade's scoop
    f4_front = [[x + .1, z] for x, z in reversed(tail)]
    # the light well rises through the terrace inside the facade's half-round recess wall (plan: centre (13.84, 3.45),
    # r 1.04-1.15; blender/facade.py builds the wall): the slab and its tiles stop under the wall
    well_top = [[14, 2.37], [13.84, 2.37]] + [list(p) for p in arc_pts(13.84, 3.45, 1.08, -PI, 0, 32)][1:-1] + [[13.84, 4.53], [14, 4.53]]
    slab(11.4, [[0, 0], [13.18, 0]] + f4_front + [[14, 2.36]] + well_top + [[14, 4.7], [0, 4.7]],
         [[[.28, 3.06], [1.31, 3.06], [1.31, 1.97], [2.23, 1.97], [2.23, 1.2]] + circP(1.255, 1.2, .975, 18, PI / 2, 1.5 * PI)[1:] + [[.28, 1.2]], f4_well], 'wood')
    add(flat_patch([[10.45, .13], [14, .13], [14, 2.4]] + [list(p) for p in arc_pts(13.84, 3.45, 1.05, -PI, 0, 32)] + [[10.45, 4.5]], LY + .006), 'terraF', s=False); patch(2.45, 6.09, 3.16, 4.6, mat('stoneW', color='#e4ded5', roughness=.4))

    # ---------- hall + treadmill + stair hole ----------
    # guards round the stair hole: across the far flight, round the half turn, along the arriving flight
    parapet(.18, 3.11, 1.2, 3.11); arcGuard(1.255, 1.2, 1.035, PI / 2, 1.5 * PI, LY - .6, 1.6); parapet(2.29, 1.2, 2.29, 1.97, LY - .6, 1.6)
    # treadmill (plan: x .11-1.92, z 3.63-4.46), console at the back-wall end, belt running towards the hall
    rb(.12, 1.92, 0, .17, 3.66, 4.45, 'dark', .04); rb(.4, 1.86, .17, .19, 3.8, 4.31, 'black', .01, s=False)
    for z in (3.68, 4.38): bx(.2, .25, .17, 1.12, z, z + .05, 'black'); seg(.25, z + .025, .62, z + .025, LY + .95, .035, 'black', .035, s=False)
    rb(.12, .4, 1.04, 1.2, 3.7, 4.41, 'black', .03); bx(.3, .32, 1.06, 1.18, 3.85, 4.26, 'screen', s=False)
    # hall | study: plaster, a framed window onto the stair, the oak door (hinged at the far end, opening into the study)
    w(2.4, .1, 2.4, .45); win(2.4, .45, 2.4, 2.02, .9, 2.1); w(2.4, 3.1, 2.4, 2.02, [(.13, 1.03, 1, 'oak')]); w(2.4, 3.1, 2.4, 4.6)

    # ---------- WC PN 05 ----------
    # study | WC wall; the white flush door sits right of the shower (renders), hinged at its far end, opening into the WC
    w(6.29, 3.115, 2.45, 3.115, [(1.77, 2.57, 1, 'white')]); w(6.14, 3.165, 6.14, 4.6)
    skin(3.68, 6.09, 4.58, 4.6, 2.4, 'stoneW'); skin(6.07, 6.09, 3.17, 4.58, 2.4, 'stoneW'); skin(4.52, 6.07, 3.165, 3.185, 2.4, 'stoneW')   # large pale stone-look tiles (p87-88)
    # long floating vanity from the shower glass to the side wall, a trough basin in the top, open oak shelf, a plain
    # wide mirror and a tall white cabinet to the ceiling at the toilet end (p87-88)
    rb(3.7, 6.09, .78, .88, 4.18, 4.6, 'greige', .02); bx(3.7, 6.09, .3, .33, 4.22, 4.6, 'oak', s=False)
    bx(4.2, 4.9, .8805, .883, 4.24, 4.48, mat('trough', color='#cfc8be', roughness=.4), s=False); cyl(4.55, 4.53, .012, LY + .88, .26, 'black', s=False, n=8); bx(4.54, 4.56, 1.1, 1.12, 4.42, 4.55, 'black', s=False)
    bx(3.75, 5.05, 1.05, 2.1, 4.565, 4.58, 'mirror', s=False); rb(5.12, 6.06, .95, LH, 4.2, 4.58, 'white', .01)
    for x in (5.43, 5.75): bx(x - .002, x + .002, .97, LH - .02, 4.196, 4.2, 'grey', s=False)
    toilet(5.7, 3.69, '-x')
    # D-shaped shower: the back is a tiled half round (plan: centre 3.12, 3.88, r .69), the front a glass screen at x 3.68
    # with a door hinged at the WC wall, opening inwards; wall mixer at the apex, square drain, rain head
    f4_prism([[3.14, 3.15], [2.45, 3.15], [2.45, 4.6], [3.14, 4.6]] + circP(3.14, 3.875, .69, 24, 0, -PI) + [[3.14, 3.185]], 0, LH, 'greT')
    seg(3.68, 3.79, 3.68, 4.58, LY, 2.05, 'glass', .02); seg(3.68, 3.17, 3.31, 3.66, LY, 2.05, 'glass', .02)
    for y in (.3, 1.75): bx(3.665, 3.695, y, y + .06, 3.76, 3.81, 'chrome', s=False)   # frameless glass, clamps only (p88)
    bx(2.85, 3.05, 0, .008, 3.78, 3.98, 'chrome', s=False); bx(2.45, 2.5, 1.0, 1.16, 3.83, 3.93, 'chrome', s=False); shower(2.95, 3.88)

    # ---------- study (Working Room) ----------
    # the S-shaped wall (plan): full height, a slot window near the post looking into the light well, planter at its foot
    bx(6.18, 6.3, 0, LH, 1.37, 1.55, 'wall')
    top, rest = f4_scurve[:6], f4_scurve[5:]
    f4_band(rest, .1, 0, LH, 'wall'); f4_band(top, .1, 0, .45, 'wall'); f4_band(top, .1, 2.5, LH - 2.5, 'wall')
    f4_band(top, .02, .45, 2.05, 'glass'); f4_band(top, .06, .45, .04, 'frameW', -.03, s=False); f4_band(top, .06, 2.46, .04, 'frameW', -.03, s=False)
    # planter: a low rounded white box hugging the concave side, soil, an olive-like tree and a globe light
    pl = f4_scurve[1:20]
    f4_band(pl, .32, 0, .42, 'wall', -.21); f4_band(pl, .26, .42, .01, 'soil', -.21, s=False)
    tree(5.98, 1.02, LY + .43, 1.6); add(g_sphere(.07, 14, 10).move(6.0, LY + .5, 1.22), 'lamp', s=False)
    # shaft (plan: x 3.69-4.39 on the party wall), clad above the desk as a display box with round holes and figurines
    bx(3.69, 4.39, 0, LH, .1, .32, 'wall'); bx(3.69, 4.39, 0, 1.22, .32, .42, 'wall'); bx(3.69, 4.39, 2.38, LH, .32, .42, 'wall')
    hs = [(3.87 + i * .34, 1.38 + j * .22) for j in range(5) for i in range(2)]
    vshape(holes(R(3.69, 4.39, 1.22, 2.38), [C(x, y, .085) for x, y in hs]), 'x', .44, .03, 'cream')
    bx(3.69, 3.72, 1.22, 2.38, .32, .44, 'cream'); bx(4.36, 4.39, 1.22, 2.38, .32, .44, 'cream'); bx(3.72, 4.36, 1.22, 1.25, .32, .44, 'cream'); bx(3.72, 4.36, 2.35, 2.38, .32, .44, 'cream')
    bx(3.72, 4.36, 1.25, 2.35, .32, .325, 'lamp', s=False)
    for k, (x, y) in enumerate(hs): rb(x - .04, x + .04, y - .07, y + .03, .34, .4, ['red', 'sage', 'dark', 'rust', 'white'][k % 5], .02, s=False)
    # open shelves between the shaft and the curved wall, a few vases and books
    for y in (1.3, 1.7, 2.1): bx(4.42, 5.0, y, y + .03, .1, .38, 'greige', s=False)
    cyl(4.6, .24, .05, LY + 1.33, .22, 'white', s=False, n=14); cyl(4.78, .24, .04, LY + 1.73, .16, 'cream', s=False, n=14); books(4.48, 4.66, 2.13, .14, .34)
    # built-in desk (renders): along the party wall and returning under the hall window, rounded inner corner; it dies into
    # the S-wall's rounded end. Drawer pedestal under the return, low cabinet under the corner (plan)
    f4_prism([[2.45, .1], [4.98, .1], [5.0, .25], [5.1, .35], [5.18, .4], [5.02, .62]] + circP(3.4, .97, .35, 8, PI, 1.5 * PI) + [[3.05, .97], [3.05, 1.95], [2.45, 1.95]], .72, .05, 'greige')
    rb(2.48, 3.0, 0, .7, 1.45, 1.92, 'greige', .015)
    for y in (.25, .48): bx(2.99, 3.01, y, y + .015, 1.55, 1.82, 'black', s=False)
    rb(2.48, 3.6, 0, .66, .12, .5, 'greige', .015)
    chair(3.45, 1.25, '-x', 'rust'); monitor(2.6, 1.25, '+x'); bx(2.7, 2.95, .77, .78, .9, 1.6, 'chrome', s=False)
    # study face of the WC wall (renders): full-height mirror, tall white cabinet, lit open niche with a drawer, two-door cabinet
    bx(2.5, 3.62, .05, 2.4, 3.055, 3.065, 'mirror', s=False)
    rb(4.6, 4.95, 0, 2.4, 2.67, 3.065, 'white', .01); rb(5.27, 6.19, 0, 2.4, 2.67, 3.065, 'white', .01); bx(5.72, 5.73, .05, 2.35, 2.66, 2.67, 'grey', s=False)
    bx(4.95, 5.27, 0, .05, 2.67, 3.065, 'white'); bx(4.95, 5.27, 2.35, 2.4, 2.67, 3.065, 'white'); bx(4.95, 5.27, 0, 2.4, 3.05, 3.065, 'white', s=False)
    for y in (1.55, 1.95): bx(4.95, 5.27, y, y + .02, 2.72, 3.05, 'white', s=False)
    rb(4.95, 5.27, .95, 1.15, 2.69, 3.05, 'white', .01)
    for x in (4.96, 5.26): bx(x - .005, x + .005, .05, 2.35, 3.0, 3.04, 'lamp', s=False)
    # curved ceiling bulkhead along the desk walls, following the S-wall (renders)
    f4_prism([[2.45, 2.05], [2.85, 2.05], [2.85, 1.3]] + circP(3.3, 1.2, .45, 8, 1.5 * PI, PI)[1:] +
             [[3.3, .75], [4.9, .75], [5.3, .82], [5.6, .95], [5.8, 1.15], [5.88, 1.37], [6.18, 1.37]] + f4_scurve[1:] + [[2.45, .1]], LH - .26, .26, 'ceil', s=False)

    # ---------- study | bedroom 05 ----------
    # the plan leaves this wall open with a sliding door; the oak leaf with four frosted portholes (renders) runs on the
    # bedroom side and is drawn parked open, as the plan draws it
    w(6.24, 2.62, 6.24, 3.07); lintel(6.24, 1.55, 6.24, 2.62); bx(6.29, 6.35, 2.1, 2.14, 1.5, 3.8, 'black', s=False)
    vshape(holes(R(2.62, 3.76, .01, 2.1), [C(2.95, y, .17) for y in (.6, 1.05, 1.5, 1.95)]), 'z', 6.35, .04, 'oak')
    for y in (.6, 1.05, 1.5, 1.95):
        for x in (6.305, 6.345): porthole(x, 2.95, y, .17, 'z')

    # ---------- bedroom 05 ----------
    # curved wall towards the light well (plan), filleted into the post and into the thick wall at the terrace
    sector(8.35, 6.24, 5.396, 5.506, PI - .364, PI + .368, 0, LH, 'wall')
    f4_prism([[6.18, 1.55], [6.3, 1.55], [6.31, 1.42], [6.35, 1.3], [6.4, 1.2], [6.4, 1.07], [6.3, 1.18], [6.26, 1.37], [6.18, 1.37]], 0, LH, 'wall')
    f4_prism([[9.95, 1.087], [10.08, 1.18], [10.16, 1.3], [10.2, 1.45], [10.2, 1.55], [10.5, 1.55], [10.5, .1], [10.29, .1], [10.29, 1.09], [9.95, .972]], 0, LH, 'wall')
    # terrace side: solid behind the wardrobe, a two-leaf sliding glass door (one leaf parked open), bronze frames
    w(10.45, 3.77, 10.45, 4.6); lintel(10.45, 1.55, 10.45, 3.77)
    bx(10.4, 10.5, 0, .03, 1.55, 3.77, 'bronze'); bx(10.4, 10.5, 2.12, 2.15, 1.55, 3.77, 'bronze', s=False)
    for x, z0, z1 in ((10.48, 1.58, 2.7), (10.42, 1.6, 2.72)):
        bx(x - .01, x + .01, .03, 2.12, z0, z1, 'glass')
        for z in (z0, z1 - .04): bx(x - .02, x + .02, .03, 2.12, z, z + .04, 'bronze', s=False)
    bx(10.4, 10.5, .03, 2.12, 3.73, 3.77, 'bronze', s=False)
    curtain(10.36, 1.62, 2.12, .05, LH - .1)
    # bed (plan: x 7.35-9.15, head on the curved wall), round drum nightstands, one pendant
    bed2(7.37, 9.13, 1.06, 3.21, '-z', 'boucle', 'linen', 1.05)   # low cloud bed with a tall soft headboard (p84-85)
    for x in (9.45,):   # one drum nightstand, by the terrace glass, under the pendant (p84)
        cyl(x, 1.53, .2, LY, .5, 'white', n=28); bx(x - .2, x + .2, .25, .26, 1.32, 1.74, 'grey', s=False)
        if True: cyl(x + .05, 1.6, .006, LY + .95, LH - .95, 'black', s=False, n=4); cyl(x + .05, 1.6, .13, LY + .93, .02, 'white', s=False, n=20)   # one pendant (p84)
    # round ceiling coffer over the bed
    sh = poly([[6.3, 4.55], [10.4, 4.55], [10.4, 1.55], [10.2, 1.55]] + f4_arc(5.396, 10.15, 6.42) + [[6.3, 1.55]])
    sh.holes = [[(x, -z) for x, z in circP(8.35, 2.95, 1.25, 48)]]
    add(flat_ext(sh, LY + LH - .16, LY + LH - .13), 'ceil', s=False)
    sector(8.35, 2.95, 1.25, 1.27, 0, PI * 2, LH - .16, LH, 'ceil', s=False)
    # wardrobe along the party wall (plan: x 6.31-10.38, z 4.0-4.55): two oak banks to the ceiling with bullnose ends, and
    # between them a flat white plaster bay holding the arched white double door with a half-moon knob (p86)
    for xa, xb, xe, s0, s1 in ((6.33, 7.75, 7.65, 6.33, 7.65), (8.95, 10.38, 9.05, 9.05, 10.38)):
        rb(xa, xb, 0, LH, 4.1, 4.55, 'oak', .015); bx(s0, s1, 0, LH, 4.0, 4.1, 'oak')
        cyl(xe, 4.1, .1, LY, LH, 'oak', n=16)
        cyl((xa + xb) / 2 - .05, 3.98, .022, LY + .1, 2.2, 'oak', s=False, n=10)
    rb(7.75, 8.95, 0, LH, 4.05, 4.55, 'white', .01)
    vshape(A(7.9, 8.8, .02, 2.3), 'x', 4.05, .02, 'white'); vshape(holes(A(7.885, 8.815, .02, 2.315), [A(7.9, 8.8, .02, 2.3)]), 'x', 4.055, .03, 'grey', s=False); bx(8.348, 8.352, .02, 2.25, 4.025, 4.03, 'grey', s=False)
    vshape(Shape([(8.35 + .09 * math.cos(PI / 2 + PI * i / 12), LY + 1.0 + .09 * math.sin(PI / 2 + PI * i / 12)) for i in range(13)]), 'x', 4.03, .025, 'white', s=False)

    # ---------- terrace ----------
    # tiled parapets (plan: inner faces z .13 and 4.5); a curved planter tail at the front (plan)
    skin(10.5, 14.0, .1, .13, 1.1, 'terraW'); skin(10.5, 14.0, 4.5, 4.6, 1.1, 'terraW')
    collide(flat_ext(arc_pts(13.84, 3.45, 1.15, -PI, 0, 24) + arc_pts(13.84, 3.45, 1.04, -PI, 0, 24)[::-1], LY, LY + 1.1))   # the recess wall
    f4_tail = f4_path(tail, 24)
    f4_band(f4_tail, .1, 0, 1.1, 'terraW'); f4_band(f4_tail, .14, 1.1, .03, 'greige', 0, s=False)
    # the light well's recess wall, seen from the terrace: the same terracotta tile and cap as the parapets (p89-90)
    arcW(13.84, 3.45, 1.165, -PI, 0, 'terraW', LY, 1.1, .02, s=False); sector(13.84, 3.45, 1.03, 1.2, -PI, 0, 1.1, 1.13, 'greige', s=False)
    # a low S-curved bench in terracotta tile with a wide greige cap, from the bedroom door across the terrace; behind it a
    # gravel garden against the parapets with small trees, ferns, rocks and white globes (p89-90)
    bench = f4_path([[10.75, 1.2], [11.55, .98], [12.35, 1.2], [12.85, 1.75], [12.95, 2.45]], 32)
    f4_band(bench, .32, 0, .42, 'terraW'); f4_band(bench, .42, .42, .05, mat('capW', color='#c2b6a9', roughness=.9), 0)   # warm grey cap (p89)
    gr = mat('gravel', color='#dcd8d1', roughness=1)
    add(flat_patch([list(p) for p in bench] + [[13.3, 2.3], [13.97, 2.36]] + [list(p) for p in tail[1:]] + [[10.75, .13]], LY + .03), gr, s=False)
    for x, z, h in ((11.25, .55, 1.5), (12.45, .6, 1.8)): tree(x, z, LY + .03, h)
    for x, z in ((10.95, .5), (11.8, .45), (12.9, 1.0), (13.35, 1.7), (12.1, .85)): plant(x, z, LY - .02, .7)
    for x, z, r in ((11.55, .7, .12), (12.75, .75, .1), (13.2, 1.3, .13), (11.0, .85, .09)):
        add(g_sphere(r, 16, 10).move(x, LY + .03 + r, z), 'white', s=False)
    for x, z, r in ((11.9, .9, .1), (12.95, 1.45, .08), (13.55, 1.05, .09)):
        add(g_sphere(r, 10, 6).scale(1.4, .6, 1).move(x, LY + .03 + r * .3, z), 'grey', s=False)
    # oval canopy springing from the bedroom wall (p3, p89-90): a taupe fascia ring, white radial louvres round an open
    # oval with a white rim, cylinder downlights under the ring
    cx, cz, ax, az, Y = 12.25, 2.3, 1.75, 2.15, LY + 2.65
    oval = lambda k, n=64: [(cx + ax * k * math.sin(2 * PI * i / n), -(cz + az * k * math.cos(2 * PI * i / n))) for i in range(n)]
    def ring(k0, k1, y0, y1, m):
        sh = Shape(oval(k1)); sh.holes = [oval(k0)]; add(flat_ext(sh, y0, y1), m, s=False)
    tp = mat('canopy', color='#a08b78', roughness=.6)
    ring(.8, 1.0, Y, Y + .3, tp); ring(.42, .46, Y + .1, Y + .3, 'white')
    for i in range(44):
        t = 2 * PI * (i + .5) / 44; sn, cs = math.sin(t), math.cos(t)
        seg(cx + ax * .45 * sn, cz + az * .45 * cs, cx + ax * .81 * sn, cz + az * .81 * cs, Y + .16, .1, 'white', .025, s=False)
    for i in range(14):
        t = 2 * PI * (i + .5) / 14; x, z = cx + ax * .9 * math.sin(t), cz + az * .9 * math.cos(t)
        if x > 10.6: cyl(x, z, .035, Y - .12, .12, 'white', s=False, n=10)
    cyl(10.95, .6, .38, LY, .6, 'potT', n=28, rtop=.42); tree(10.95, .6, LY + .6, 3.0, True)
    lamps([[1.6, 2.5], [1.0, 3.9], [4.0, 1.4], [4.9, 3.75], [3.0, 3.88], [7.1, 2.9], [9.65, 2.9]])

    # ================= ROOF (+14.85) =================
    level('R', 5); set_lh(.55)
    slab(14.85, rectP(0, 10.45, 0, 4.7), [rectP(.15, 2.35, 1.62, 4.55), f4_well, circP(4.55, 3.85, .32, 24)], 'conc')
    box(10.35, 10.55, 14.85, TOP, .1, 4.6, 'plaster')
    # glass-block skylight over the back stair; glass over the light well and the round skylight; water tank + solar panels
    box(.15, 2.35, 14.82, 14.84, 1.62, 4.55, mat('sky', color='#ffffff', emissive='#fffdf8', emissiveIntensity=2), s=False)   # glows white (p78-79)
    x = .15
    while x <= 2.36: box(x - .02, x + .02, 14.7, 14.84, 1.62, 4.55, 'white', s=False); x += .44
    z = 1.62
    while z <= 4.56: box(.15, 2.35, 14.7, 14.84, z - .02, z + .02, 'white', s=False); z += .42
    f4_prism(f4_well, .01, .02, 'glass', s=False)
    cyl(4.55, 3.85, .32, 14.86, .02, 'glass', s=False, n=24)
    add(g_cyl(.5, .5, 1.5, 24).rot_x(PI / 2).move(3.6, 15.5, 2.6), 'chrome')
    solar = mat('solar', color='#1d2a3a', metalness=.6, roughness=.2)
    for x in (6.6, 8.4): add(g_box(1.6, .04, 1.0).rot_x(-.25).move(x, 15.3, 3.4), solar)
