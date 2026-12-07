# 2nd floor (+5.40): bedroom 03, WC 03, closets, master bedroom 02 with its WC 02 in the curved drum, the planted
# balcony, the stair to the 3rd floor (concept plan; shapes after renders p38-55).
import math
from lib import *
from furniture import bed2, chair, lampT, monitor, obox, plant, shower, standW, toilet, tree, wardrobe

def build():
    level('F2', 2); LY, LH = S.LY, S.LH
    vst = mat('vst', map={'name': 'vst', 'repeat': [1 / 1.2, 1 / 1.2]}, roughness=.3)
    gfl = mat('gfl', color='#b4b1ac', roughness=.45)
    disp = mat('disp', map={'name': 'disp', 'repeat': [1.25, 1.25]}, emissive='#3a2a10', emissiveIntensity=1, roughness=.4)
    wd = mat('wdF2', color='#dcd8d2', roughness=.55); wdG = mat('wdG', color='#55575a', roughness=.5)
    flute = mat('flute2', map={'name': 'flute2', 'repeat': [1 / 1.2, 1 / 1.2]}, roughness=.6)
    prism = lambda pts, y0, y1, m, s=True: add(flat_ext(pts, LY + y0, LY + y1), m, s=s)
    def coveZ(x, z0, z1, r, end):
        """concave ceiling cove along z at an x edge"""
        add(g_cyl(r, r, z1 - z0, 20, True, PI / 2 if end else PI, PI / 2).place((x - r if end else x + r, LY + LH - r, (z0 + z1) / 2), (PI / 2, 0, 0)), 'wallD', s=False)
    def knobPanel(x, z0, z1, f):
        """a flat panel with a round knob (hidden cupboard door) on a wall face along z"""
        d = 1 if f == '+x' else -1
        for a, b, c, e in ((z0, z1, .12, .14), (z0, z1, 2.18, 2.2), (z0, z0 + .02, .12, 2.2), (z1 - .02, z1, .12, 2.2)):
            bx(x if d > 0 else x - .015, x + .015 if d > 0 else x, c, e, a, b, 'white', s=False)
        add(g_cyl(.045, .045, .03, 20).rot_z(PI / 2).move(x + d * .02, LY + 1.05, z1 - .12), 'white', s=False)
    def archTop(x, z0, z1, ys, t, m='wall'):
        """arched infill over a doorway in a wall along z"""
        r = (z1 - z0) / 2
        s = Shape().move_to(z0, LY + ys).line_to(z0, LY + LH).line_to(z1, LY + LH).line_to(z1, LY + ys)
        s.absarc((z0 + z1) / 2, LY + ys, r, 0, PI, False); vshape(s, 'z', x + t / 2, t, m, s=True)

    # slab: the S2 hole keeps its rectangle (contract with the mezzanine stair); the WC 03 floor inside the curved wall is
    # laid back over the hole's corner (plan); the light well stays open. The front edge follows the drum (r 2.97).
    a0 = 86.7 * DEG
    drum = circP(11.03, 2.3, 2.97, 12, 128.8 * DEG, a0) + [[11.03 + 2.97 * math.sin(a0), 2.3 + 2.97 * math.cos(a0)]]
    slab(5.4, [[0, 0], [14, 0], [14, .15]] + drum + [[14, 4.7], [0, 4.7]], [rectP(3.3, 6.2, 2.45, 4.55), rectP(6.3, 10.3, .12, 1.35)], 'wood')
    slab(5.4, [[3.3, 4.55], [3.45, 4.55]] + circP(4.5, 3.58, 1.05, 12, -PI / 2, -PI) + [[4.5, 2.53], [4.5, 2.45], [3.3, 2.45]], [], gfl)
    patch(0, 2.4, .1, 4.6, 'gwood'); patch(2.4, 6.25, .1, 1.5, 'gwood'); patch(4.6, 6.25, 1.5, 2.55, 'gwood')
    patch(2.44, 3.45, 1.58, 4.57, gfl); patch(3.45, 4.55, 1.58, 2.55, gfl)
    patch(7.38, 12.72, 1.38, 4.57, 'herr'); patch(10.42, 12.72, .1, 1.28, 'dot', .009); patch(12.82, 13.97, .5, 2.48, 'dot', .009); patch(12.82, 14.0, 2.48, 4.57, 'tile')

    # ---------- walls (positions from the plan) ----------
    w(2.4, 1.48, 2.4, 4.6)
    w(2.4, 1.53, 4.6, 1.53, [(.49, 1.29, 0)]); w(4.6, 1.48, 4.6, 2.6); w(4.55, 2.55, 6.25, 2.55)
    rb(3.7, 4.5, .01, 2.08, 1.62, 1.66, 'white', .01, s=False); bx(2.89, 4.52, 2.1, 2.13, 1.61, 1.68, 'black', s=False)
    # WC 03 curved wall against the stair well (low where the upper flight passes), frosted panel between shower and stair
    arcW(4.5, 3.58, 1.05, -PI / 2, -.67 * PI, 'wall', LY, 2.1, .1); arcW(4.5, 3.58, 1.05, -.67 * PI, -PI, 'wall', LY, LH, .1)
    arcW(4.5, 3.58, 1.105, -PI / 2, -PI, vst, LY, 1.95, .012)
    seg(3.48, 3.58, 3.48, 4.57, LY, 1.85, 'frost', .03)
    for z in (3.6, 4.55): bx(3.45, 3.51, 0, 1.85, z - .02, z + .02, 'black', s=False)
    bx(3.45, 3.51, 1.82, 1.86, 3.58, 4.57, 'black', s=False)
    # closet door from the hall: hinged at the far end, opening into the closet
    w(6.25, .1, 6.25, 1.48); w(6.25, 2.55, 6.25, 1.48, [(.1, 1.0, -1)])
    # hall end: wall with a pill-shaped window onto the light well; rounded corner at the party wall
    vshape(holes(R(6.3, 7.3, 0, LH), [P(6.55, 7.05, .45, 2.35)]), 'x', 1.28, .1, 'wall', s=True)
    vshape(P(6.55, 7.05, .45, 2.35), 'x', 1.325, .01, 'glass')
    # a potted tree in the light well right behind the pill window, on a plaster ledge (render p38)
    bx(6.35, 7.25, -.06, 0, .3, 1.2, 'wall'); plant(6.8, .78, LY, 1.4)
    arcW(6.61, 3.85, .75, 0, PI / 2, 'wall', LY, LH, .1)
    # balustrade wall carried from the stair into the hall, rounded end
    seg(6.2, 3.62, 6.78, 3.62, LY, .95, 'wall', .08); cyl(6.78, 3.62, .04, LY, .95, 'wall', n=12)
    # light-well side: closet wall, sliding glass, bedroom wall
    w(7.35, 1.33, 8.0, 1.33); glassW(8.0, 1.33, 8.83, 1.33, .42); w(8.83, 1.33, 10.37, 1.33)
    # master closet | hall: door hinged at the party-wall end, opening into the closet
    w(7.35, 1.33, 7.35, 2.51); w(7.35, 3.47, 7.35, 2.51, [(0, .96, 1)])
    vshape(holes(A(2.47, 3.51, 0, 2.62), [A(2.53, 3.45, .02, 2.56)]), 'z', 7.3, .012, 'white', s=True); w(7.35, 3.47, 7.35, 4.6)
    # master closet | bedroom 02: partition with an arched opening and two hidden cupboard doors
    w(9.36, 1.33, 9.36, 2.45); w(9.36, 3.45, 9.36, 4.6); archTop(9.36, 2.45, 3.45, 2.0, .1)
    for x, f in ((9.31, '-x'), (9.41, '+x')): knobPanel(x, 1.5, 2.3, f); knobPanel(x, 3.62, 4.42, f)
    # bedroom 02 | WC 02: a white flush door with a black lever, drawn closed (render p48)
    vshape(holes(R(.1, 1.33, 0, LH), [A(.6, 1.2, 1.2, 2.3)]), 'z', 10.42, .1, 'wall', s=True); vshape(A(.6, 1.2, 1.2, 2.3), 'z', 10.375, .01, 'frost')
    w(12.77, 1.33, 10.37, 1.33, [(.09, .82, 0)]); bx(11.96, 12.67, .01, 2.08, 1.31, 1.35, 'white', s=False)
    bx(12.02, 12.04, 1.0, 1.03, 1.35, 1.4, 'black', s=False); bx(12.04, 12.17, 1.0, 1.02, 1.39, 1.41, 'black', s=False)
    # front: French doors onto the planted balcony, wall between bedroom and shower, the bathroom's front corner
    w(12.77, 1.27, 12.77, 2.49); w(12.77, 4.3, 12.77, 4.6); w(12.77, .1, 12.77, .55)
    seg(12.77, 2.49, 12.77, 4.3, LY, 2.4, 'glass', .02); seg(12.77, 2.49, 12.77, 4.3, LY + 2.4, LH - 2.4, 'wall', .1)
    for z in (2.52, 3.395, 4.27): bx(12.74, 12.8, 0, 2.4, z - .03, z + .03, 'frameW', s=False)
    for y in (0, .75, 1.55, 2.36): bx(12.74, 12.8, y, y + .04, 2.49, 4.3, 'frameW', s=False)
    prism([[12.82, .1], [12.82, .5], [13.31, .5], [14.0, .15], [14.0, .1]], 0, LH, 'wall')
    # shower: the curved front wall of the bathroom, tiled inside; sliding glass onto the balcony
    arcW(11.03, 2.3, 2.92, 86.7 * DEG, 128.8 * DEG, 'wall', LY, LH, .11); arcW(11.03, 2.3, 2.855, 87.5 * DEG, 128 * DEG, vst, LY, 2.3, .012)
    glassW(12.82, 2.48, 13.97, 2.48, .6)
    # balcony: curved fin by the party wall
    seg(12.82, 4.4, 13.1, 4.39, LY, LH, 'wall', .1); seg(13.1, 4.39, 13.4, 4.47, LY, LH, 'wall', .1); seg(13.4, 4.47, 13.72, 4.62, LY, LH, 'wall', .1)

    # ---------- stair to the 3rd floor (S3): 8 treads up the hall flight, then 9 winders round (4.45, 2.6) over WC 03
    stair([{'a': [6.2, 4.05], 'b': [4.45, 4.05], 'n': 8}, {'c': [4.45, 2.6], 'r': 1.45, 'a0': 0, 'a1': -PI / 2, 'n': 9}], .9, 5.4, 3.0 / 17, 17, 'l',
          {'solid': True, 'wall': 'r', 'foot': .3})   # plain plaster both sides (p38-39)

    # ---------- bedroom 03: graphite greys, low grey bed against the back wall, grey desk with a white return ----------
    skin(.1, 2.35, 4.55, 4.6, LH, 'g1'); skin(.1, 2.35, .1, .15, LH, 'g1')
    skin(2.32, 2.35, 1.48, 4.55, LH, 'g1')
    skin(.1, .12, .15, 4.55, .85, 'dark')
    skin(.1, .12, .15, 1.85, LH - .85, 'g1', .85); skin(.1, .12, 3.35, 4.55, LH - .85, 'g1', .85); skin(.1, .12, 1.85, 3.35, LH - 2.1, 'g1', 2.1)   # charcoal to the ceiling (p43)
    bed2(.1, 2.33, 2.93, 4.55, '-x', 'g2', 'g3', .85)
    rb(1.04, 1.54, .72, .8, .12, 1.68, 'g3', .015); bx(1.06, 1.52, .69, .72, .14, 1.66, 'white'); bx(1.06, 1.52, 0, .69, .14, .18, 'white')
    rb(1.08, 1.5, 0, .69, 1.2, 1.64, 'g2', .015); rb(.12, 1.04, .7, .74, 1.16, 1.68, 'white', .01); bx(.12, .15, 0, .7, 1.16, 1.68, 'white')
    chair(.62, .72, '+x', 'dark'); monitor(1.4, .9, '-x')
    # pegboard in a lit recess on the party wall, open grey shelves beside it
    skin(.55, 1.85, .15, .17, 1.15, 'peg', 1.0); bx(.55, 1.85, 2.15, 2.18, .15, .3, 'g1', s=False); bx(.6, 1.8, 2.13, 2.15, .16, .2, 'led', s=False)
    for x, y, c in ((.75, 1.75, 'white'), (1.05, 1.45, 'dark'), (1.35, 1.85, 'white'), (1.65, 1.5, 'red')): rb(x - .07, x + .07, y, y + .14, .17, .25, c, .03, s=False)
    bx(1.9, 2.3, 0, 2.3, .15, .17, 'g2', s=False)
    for y in (.4, .85, 1.3, 1.75, 2.2): bx(1.9, 2.3, y, y + .03, .15, .45, 'g2', s=False)
    bx(.95, 1.65, 1.15, 2.05, 4.51, 4.55, 'black'); bx(1.0, 1.6, 1.2, 2.0, 4.5, 4.51, disp, s=False)
    bx(.12, .2, 2.1, 2.42, 1.8, 3.4, 'dark', s=False)   # dark fabric roman blind over the back window, venetian slats behind it (p43)
    for k in range(24): bx(-.05, -.035, .9 + k * .05, .91 + k * .05, 1.87, 3.33, 'white', s=False)

    # ---------- WC 03: white grid tiles, curved shower wall, black vanity ----------
    skin(2.44, 2.47, 1.58, 4.57, 2.4, vst); skin(2.44, 3.45, 4.54, 4.57, 2.4, vst); skin(4.52, 4.55, 1.58, 2.5, 2.3, vst)
    skin(2.44, 2.89, 1.58, 1.61, 2.1, vst); skin(3.69, 4.55, 1.58, 1.61, 2.1, vst)
    # a curved ceiling over the shower where it meets the party wall and the bedroom wall (renders)
    add(g_cyl(.35, .35, 1.0, 16, True, 0, PI / 2).place((2.95, LY + LH - .35, 4.57 - .35), (0, 0, PI / 2)), 'wallD', s=False)
    coveZ(2.44, 3.75, 4.57, .35, False)
    rb(2.44, 2.84, .3, .8, 1.6, 3.03, 'dark', .02); rb(2.43, 2.86, .8, .83, 1.59, 3.04, 'dark', .01)
    rb(2.52, 2.9, .83, .95, 1.83, 2.35, 'dark', .05); bx(2.47, 2.86, .45, .6, 2.45, 2.95, 'black')
    for y in (1.3, 1.6): bx(2.47, 2.68, y, y + .025, 2.5, 3.0, 'black', s=False)
    cyl(2.48, 2.09, .012, LY + .83, .22, 'chrome', s=False, n=8)
    bx(2.44, 2.47, 1.05, 1.85, 1.75, 2.45, 'mirror', s=False); bx(2.44, 2.48, 1.85, 1.88, 1.73, 2.47, 'black', s=False)
    bx(2.44, 3.45, 0, .04, 3.03, 3.07, 'white', s=False); seg(3.45, 3.06, 2.93, 3.37, LY + .04, 1.9, 'glass', .015)
    patch(2.84, 3.0, 3.98, 4.14, 'black', .01); shower(2.92, 4.3)
    toilet(4.17, 2.05, '-x')

    # ---------- closet: flush wardrobes along the party wall round a service shaft, shelf unit by the door ----------
    wardrobe(3.05, 3.69, .1, .64, 2.75, wd, '+z', 1.0, 0)
    rb(2.45, 3.05, 0, 2.75, .1, .64, wdG, .015); bx(2.72, 3.0, .95, 2.2, .14, .645, 'oak', s=False)
    for y in (1.25, 1.55, 1.85): bx(2.72, 3.0, y, y + .02, .14, .6, 'black', s=False)
    bx(2.5, 2.7, .3, .32, .64, .75, 'black', s=False); wardrobe(4.42, 6.2, .1, .64, 2.75, wd, '+z', 1.0, 0)
    bx(3.69, 4.42, 0, LH, .1, .44, 'wall'); wardrobe(3.69, 4.42, .44, .64, 2.75, wd, '+z', 1.0, 0)
    wardrobe(4.65, 5.03, 1.6, 2.5, 2.75, wd, '+x', 1.0, 0)

    # ---------- master closet: wardrobes either side of the door, desk with shelves at the party wall,
    # dressing table with an oval mirror in front of the light-well window ----------
    wardrobe(7.4, 8.0, 3.5, 4.57, 2.75, 'cream', '+x', 1.0, 0); wardrobe(7.4, 8.0, 1.38, 2.45, 2.75, 'cream', '+x', 1.0, 0)
    skin(8.0, 9.31, 4.55, 4.57, LH - .3, flute); rb(8.1, 9.2, .72, .76, 4.12, 4.57, 'cream', .03); bx(8.15, 8.19, 0, .72, 4.2, 4.55, 'cream'); bx(9.11, 9.15, 0, .72, 4.2, 4.55, 'cream')
    for y in (1.35, 1.7, 2.05): bx(8.35, 8.95, y, y + .03, 4.37, 4.55, 'cream', s=False)
    chair(8.65, 3.92, '+z', 'boucle')
    sector(8.42, 1.38, 0, .42, -PI / 2, PI / 2, .72, .76, 'cream'); cyl(8.42, 1.6, .03, LY, .72, 'black', s=False, n=8)
    add(g_circle(.3, 32).scale(1, 1.35, 1).move(8.42, LY + 1.62, 1.56), 'mirror', s=False)
    add(g_torus(.3, .012, 6, 40).scale(1, 1.35, 1).move(8.42, LY + 1.62, 1.56), 'brass', s=False)
    chair(8.42, 2.05, '-z', 'boucle')
    skin(8.83, 8.87, 1.38, 1.95, LH - .1, flute); skin(7.98, 8.02, 1.38, 1.95, LH - .1, flute)

    # ---------- master bedroom 02: white wall mouldings, dark herringbone, vaulted edges, wing bed, wave nightstand ----------
    vaultEdges(9.41, 12.72, 1.38, 4.6, .45); coveZ(9.41, 1.38, 4.6, .45, False); coveZ(12.72, 1.38, 4.6, .45, True)
    for a, b in ((9.5, 9.95), (10.1, 11.8)): mould(a, b, .25, 1.0, 1.4); mould(a, b, 1.1, LH - .6, 1.4)
    # the bed's head is on the WC 02 wall (plan); the TV wall faces it from the party wall
    bed2(10.05, 11.86, 1.4, 3.44, '-z', 'boucle', 'linen', 1.25)
    obox(10.955 - .93, 1.43, '+z', 0, .35, -.08, .08, .3, 1.15, 'boucle', .05)   # one nightstand: the WC door is on the other side (p48)
    standW(9.65, 1.72); lampT(9.65, 1.72, .6)
    # TV wall: built-out white panel between two round pilasters, recessed niche with an oak shelf, TV
    bx(10.15, 12.35, 0, .38, 4.2, 4.57, 'white'); bx(10.15, 12.35, .38, .62, 4.5, 4.57, 'white'); bx(10.15, 12.35, .62, 2.25, 4.2, 4.57, 'white')
    bx(10.2, 12.3, .38, .41, 4.24, 4.5, 'oak', s=False); bx(10.8, 11.7, .41, .48, 4.3, 4.4, 'black', s=False)
    bx(10.55, 11.95, 1.05, 1.85, 4.17, 4.2, 'screen', s=False)
    for x in (10.0, 12.5): cyl(x, 4.38, .2, LY, 2.25, 'white', n=20)
    for x0, x1, z0, z1 in ((9.41, 12.72, 4.58, 4.6), (9.41, 12.72, 1.38, 1.4), (9.41, 9.43, 1.38, 4.6), (12.7, 12.72, 1.38, 4.6)): skin(x0, x1, z0, z1, .13, flute, LH - .58)
    for x, z in ((9.72, 4.18), (12.6, 1.43)):
        add(g_sphere(.09, 16, 8, 0, 2 * PI, 0, PI / 2).rot_x(PI / 2).move(x, LY + 1.6, z), 'lamp', s=False)
        LIGHTS.append({'group': 'F2', 'p': (x, LY + 1.6, z), 'kind': 'point', 'power': 5, 'color': '#ffe8c8'})
    chair(12.3, 3.92, '+z', 'boucle')
    # roman blinds over the French doors, arched niche with a wall light beside them
    for z0, z1 in ((2.55, 3.37), (3.42, 4.25)):
        bx(12.62, 12.72, 2.0, 2.4, z0, z1, 'linen', s=False)
        for y in (2.05, 2.15, 2.25): bx(12.61, 12.63, y, y + .02, z0, z1, 'white', s=False)
    vshape(holes(R(1.6, 2.35, 0, 2.3), [A(1.68, 2.27, .1, 2.2)]), 'z', 12.72, .02, 'white', s=True)
    cyl(12.69, 1.975, .07, LY + 1.55, .03, 'lamp', s=False, n=16)

    # ---------- planted balcony: curved low planter wall, tree and palm ----------
    pl = [[12.82, 2.5]] + circP(12.63, 2.52, 1.31, 14, 92 * DEG, 8.1 * DEG) + [[12.82, 3.82]]
    arcW(12.63, 2.52, 1.34, 8.1 * DEG, 92 * DEG, 'wall', LY, .55, .07); prism(pl, 0, .45, 'plaster'); prism(pl, .45, .47, 'soil', s=False)
    tree(13.2, 3.4, LY + .47, 2.4); plant(13.45, 2.95, LY + .47, .9)   # the tree in the slot the street sees (renders p3); plant(13.75, 2.75, LY + .47, .7)

    # ---------- WC 02: long white vanity with a mother-of-pearl front, LED mirror, octagon-dot floor; shower in the
    # curved front bay with the mixer on the side wall ----------
    skin(10.42, 12.72, .1, .14, 2.3, 'white')   # plain white behind the vanity (p53-54)
    rb(10.42, 12.72, .78, .86, .12, .47, 'white', .02); skin(10.45, 12.7, .45, .47, .2, 'mop', .58); bx(10.45, 12.7, .25, .28, .14, .45, 'white', s=False)
    rb(11.66, 12.14, .86, .96, .16, .5, 'white', .06); cyl(11.9, .17, .012, LY + .86, .22, 'chrome', s=False, n=8)
    bx(10.8, 12.34, 1.05, 2.3, .12, .14, 'mirror', s=False); bx(10.8, 12.34, 2.3, 2.33, .12, .2, 'led', s=False)
    toilet(10.8, .92, '+x')
    for a, b in ((10.45, 10.78), (12.36, 12.69)):
        bx(a, b, .86, 2.5, .12, .14, 'white', s=False)
        for y in (.86, 1.25, 1.65, 2.05, 2.46): bx(a, b, y, y + .04, .12, .45, 'white', s=False)
        bx(a, a + .03, .86, 2.5, .12, .45, 'white', s=False); bx(b - .03, b, .86, 2.5, .12, .45, 'white', s=False)
    seg(12.77, .57, 12.77, 1.25, LY, 2.0, 'glass', .015); bx(12.74, 12.8, .9, 1.4, 1.1, 1.13, 'chrome', s=False)
    skin(12.82, 12.85, .55, 2.45, 2.3, vst); bx(12.82, 12.86, 1.0, 1.15, 1.83, 1.97, 'chrome', s=False); shower(13.1, 1.9); patch(13.22, 13.4, 1.81, 2.0, 'black', .012)

    lamps([[1.2, 3.7], [.9, 1.0], [3.4, 2.0], [3.2, 1.0], [5.2, 1.0], [5.4, 2.0], [6.8, 2.9], [6.8, 1.9], [8.6, 2.9], [11.0, 2.6], [11.5, .75], [13.2, 1.4], [13.4, 3.9]])
