# Shell: party walls, the back wall with its arches, the front facade's glazing and balcony railing, the gate and bench.
# The facade's plaster body is not here: blender/facade.py bakes it (public/models/facade.glb); its plate only collides.
import math
from lib import *

def build():
    set_cur('shell', 0)
    # the baked facade tops out at the terrace parapet (12.5, permit section), so the party walls step down over the
    # terrace, and stop behind the facade above the gate (no flicker on its front)
    for x0, x1, y1 in ((-.02, 10.45, TOP), (10.45, 13.99, 12.5), (13.99, 14.25, 2.8)):
        box(x0, x1, -.2, y1, -.2, .1, ['shellP', 'shellP', 'shellP', 'shellP', 'wall', 'shellP'])
        box(x0, x1, -.2, y1, 4.6, 4.9, ['shellP', 'shellP', 'shellP', 'shellP', 'shellP', 'wall'])

    # back wall: three tall arches over a wide white-framed glazing (kitchen), windows per floor above
    o = Shape([(.1, -.2), (4.6, -.2), (4.6, TOP), (.1, TOP)])
    facadeWall(o, [
        {'p': hRect(.85, 2.05, .95, 3.2), 'glass': True}, {'p': hRect(2.1, 4.48, .05, 3.2), 'glass': True},
        {'p': hArch(.35, 1.55, 3.4, 5.2), 'glass': True}, {'p': hArch(1.75, 2.95, 3.4, 5.2), 'glass': True}, {'p': hArch(3.15, 4.35, 3.4, 5.2), 'glass': True},
        {'p': hRect(1.85, 3.35, 6.25, 7.5), 'glass': True},   # F2 bedroom 03: wide two-pane window on the dark band, under the roman blind (p43)
        {'p': hRect(.35, 1.2, 9.3, 10.6), 'glass': True}, {'p': hArch(2.5, 4.2, 9.1, 11.05), 'glass': True},
        {'p': hRect(.35, 1.2, 12.4, 13.9), 'glass': True}, {'p': hArch(2.6, 4.2, 12.4, 14.45), 'glass': True}
    ], 0, .2, 'plaster', 'frameW')
    # back glazing (plan): a window over the hob counter, then sliding garden doors either side of a fixed pane
    for z in (1.45, 2.87, 3.68): box(-.17, -.03, .95 if z < 2.2 else .05, 3.2, z - .025, z + .025, 'frameW', s=False)
    box(-.17, -.03, 2.075, 2.125, .85, 4.48, 'frameW', s=False)

    # front facade: round window with an oak ring, open recess and the open 2nd/3rd floors between the corner piers,
    # a deep concave parapet at the top. Only its collision is here (the plaster is facade.glb)
    cy, r = 14.44, 2.04; a = math.atan2(15.4 - cy, 1.8)
    o = Shape().move_to(0, 2.8).line_to(4.7, 2.8).line_to(4.7, TOP).line_to(4.15, TOP); o.absarc(2.35, cy, r, a, PI - a, True); o.line_to(0, TOP)
    facadeWall(o, [
        {'p': hCirc(3.35, 4.28, .95), 'glass': True, 'ring': (3.35, 4.28, .95)},
        {'p': hRect(.1, 2.3, 2.8, 5.25)},   # open recess under the 2nd floor, outside bedroom 01's curved wall
        {'p': hRect(.3, 4.4, 5.55, 8.25)}, {'p': hRect(.3, 4.4, 8.55, 10.9)}
    ], 14.25, .25, 'plaster', 'bronze', show=False)
    # the round window's glass reads dark from the street (renders p3-4): tinted, half see-through
    tint = mat('tintGlass', color='#232a2f', transparent=True, opacity=.6, roughness=.05, metalness=.5, double=True)
    add(g_circle(.95, 48).rot_y(-PI / 2).move(14.125, 4.28, 3.35), tint)
    add(g_torus(.95, .04, 8, 64).rot_y(PI / 2).move(14.2, 4.28, 3.35), 'bronze', s=False)
    # round window bars (permit elevation, renders p4): a transom low down, a mullion above it right of centre
    box(14.1, 14.15, 3.7, 3.75, 2.6, 4.1, 'bronze', s=False); box(14.1, 14.15, 3.75, 5.18, 3.62, 3.67, 'bronze', s=False)
    s = Shape().move_to(3.35, 3.38); s.absarc(3.35, 4.28, .9, -PI / 2, PI / 2, False); s.line_to(3.35, 3.38); vshape(s, 'z', 13.99, .03, 'dkWood')
    # 3rd-floor balcony on top of the drum (the 2nd floor's curved WC 02 wall, centre (11.03, 2.3)): a black bar railing
    # set back behind the drum's rounded lip (F3 plan: railing line r 2.85); an invisible guard keeps walkers in
    cx, cz, rr, a0, a1, n = 11.03, 2.3, 2.85, 86.7 * DEG, 128.8 * DEG, 22
    for i in range(n + 1):
        t = a0 + (a1 - a0) * i / n; cyl(cx + rr * math.sin(t), cz + rr * math.cos(t), .011, 8.4, 1.02, 'black', s=False, n=6)
    arcW(cx, cz, rr, a0, a1, 'black', 9.4, .035, .045, s=False)
    for i in range(8):
        A0, B0 = a0 + (a1 - a0) * i / 8, a0 + (a1 - a0) * (i + 1) / 8
        collide(seg_part(cx + rr * math.sin(A0), cz + rr * math.cos(A0), cx + rr * math.sin(B0), cz + rr * math.cos(B0), 8.4, 1.0, .05))

    # gate: fine-mesh leaves (folded back) and a door leaf with rounded-square holes, timber frame
    gateH = mat('gateH', color='#c6ad8f', roughness=.7, double=True, alphaMap={'name': 'gateH', 'repeat': [1 / 1.48, 1 / 1.48]})
    frameG = mat('frameG', color='#c6ad8f', roughness=.7)
    def leaf(zc, wd, rot, x, m): add(g_plane(wd, 2.55).rot_y(rot).move(x, 1.15, zc), m)
    # folding mesh gate (plan): five leaves folded back in a zigzag against the party wall; fixed panel with the parcel box
    for i in range(5): leaf(.32 + i * .25, .5, .52 if i % 2 else -.52, 14.365, 'mesh')
    leaf(3.72, 1.48, PI / 2, 14.12, gateH)
    box(14.07, 14.17, -.15, 2.62, 2.92, 2.98, frameG); box(14.07, 14.17, -.15, 2.62, .2, .26, frameG); box(14.07, 14.17, -.15, 2.62, 4.42, 4.48, frameG)
    box(14.0, 14.25, 2.45, 2.8, .1, 4.6, 'greige'); box(14.0, 14.7, 2.8, 2.88, .1, 4.6, 'greige')   # greige fascia and thin canopy over the gate (p4)
    for z in (1.2, 3.4):
        cyl(14.45, z, .05, 2.77, .02, 'lamp', s=False, n=16)
        LIGHTS.append({'group': 'shell', 'p': (14.45, 2.76, z), 'kind': 'down', 'power': 10, 'color': '#fff1dc'})
    # bench against the fixed panel (plan: z 2.9-4.1, 0.45 deep): tiled base, dark timber seat with a rounded end; cactus bed
    box(14.17, 14.58, -.15, .3, 3.12, 4.1, 'stick'); sector(14.375, 3.12, 0, .205, PI / 2, 1.5 * PI, -.15, .3, 'stick')
    bx(14.16, 14.62, .3, .38, 3.1, 4.1, 'dkWood'); sector(14.39, 3.1, 0, .23, PI / 2, 1.5 * PI, .3, .38, 'dkWood')
    box(14.17, 14.6, -.15, .2, 4.1, 4.6, 'stick'); box(14.19, 14.58, .2, .22, 4.12, 4.58, 'soil', s=False)
    for z, h in ((4.2, 1.2), (4.3, .8), (4.45, 1.0), (4.52, .55)): cyl(14.3 + (z * 7 % .25), z, .05, .2, h, 'cactus', s=False, n=10)
    for z in (4.25, 4.45): add(g_sphere(.13, 14, 10).move(14.47, .3, z), 'cactus', s=False)
