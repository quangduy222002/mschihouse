# Front facade of House MsChi, built and light-baked in Blender, exported to public/models/facade.glb.
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b -P blender/facade.py [-- --samples 256 --size 2048]
#
# Coordinates follow the JS model (CLAUDE.md): code x (back wall 0 -> facade 14.25), y up, code z 0..4.7.
# In Blender: X = x, Y = -z, Z = y, so the glTF exporter (Y-up) gives back (x, y, z) and the GLB drops into a
# JS group like any other builder. Elevation shapes are drawn as (u, v) = (code z, height).
#
# Sources: concept plans (front 1.2 m of every floor) for the plan shapes, the construction-permit section for heights
# (front wall tops out 1.1 m over the 4th-floor terrace: 12.5), renders p3-5 only for the shapes between.
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = {args[i].lstrip('-'): args[i + 1] for i in range(0, len(args) - 1, 2)}
SAMPLES, SIZE = int(opt.get('samples', 256)), int(opt.get('size', 2048))

XF, T = 14.25, .25                  # facade front face, plate thickness
LV = [0, 2.8, 5.4, 8.4, 11.4, 14.85]
SL = .15
TOPF = 12.5                         # top of the piers and fins (permit section)
PI = math.pi

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
export, context = [], []


def P(x, y, z):                     # code coordinates -> Blender
    return Vector((x, -z, y))


def mesh_obj(name, bm, keep=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); scn.collection.objects.link(ob)
    (export if keep else context).append(ob); return ob


def ell(cu, cv, a, b, t0, t1, n):   # ellipse points (u, v)
    return [(cu + a * math.cos(t0 + (t1 - t0) * i / n), cv + b * math.sin(t0 + (t1 - t0) * i / n)) for i in range(n + 1)]


def rnd(c, r, a0, a1, n=8):         # rounded corner: arc round c from angle a0 to a1
    return [(c[0] + r * math.cos(a0 + (a1 - a0) * i / n), c[1] + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def plate(name, outline, holes=(), x_front=XF, t=T):
    """An elevation outline with holes, extruded from x_front back by t."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = t / 2; cu.resolution_u = 1
    for pts in [outline, *holes]:
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for p, (u, v) in zip(sp.points, pts): p.co = (u, v, 0, 1)
        sp.use_cyclic_u = True
    ob = bpy.data.objects.new(name, cu); scn.collection.objects.link(ob)
    ob.matrix_world = Matrix(((0, 0, -1, x_front - t / 2), (-1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    for o in scn.objects: o.select_set(False)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.convert(target='MESH'); ob.select_set(False)
    export.append(ob); return ob


def grid(name, rows, keep=True, closed=False):
    """A quad surface through rows of points (each row the same length)."""
    bm = bmesh.new(); vs = [[bm.verts.new(p) for p in row] for row in rows]
    n = len(rows[0])
    for A, B in zip(vs, vs[1:]):
        for i in range(n - 1 if not closed else n): j = (i + 1) % n; bm.faces.new((A[i], A[j], B[j], B[i]))
    return mesh_obj(name, bm, keep)


def shell(name, rows_out, rows_in):
    """A thick surface: outer and inner grids plus their rims."""
    bm = bmesh.new()
    O = [[bm.verts.new(p) for p in r] for r in rows_out]; I = [[bm.verts.new(p) for p in r] for r in rows_in]
    n, m = len(O[0]), len(O)
    for k in range(m - 1):
        for i in range(n - 1):
            bm.faces.new((O[k][i], O[k][i + 1], O[k + 1][i + 1], O[k + 1][i])); bm.faces.new((I[k][i], I[k + 1][i], I[k + 1][i + 1], I[k][i + 1]))
    for i in range(n - 1): bm.faces.new((O[0][i + 1], O[0][i], I[0][i], I[0][i + 1])); bm.faces.new((O[-1][i], O[-1][i + 1], I[-1][i + 1], I[-1][i]))
    for k in range(m - 1): bm.faces.new((O[k][0], O[k + 1][0], I[k + 1][0], I[k][0])); bm.faces.new((O[k + 1][-1], O[k][-1], I[k][-1], I[k + 1][-1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj(name, bm)


def box(name, x0, x1, y0, y1, z0, z1, keep=False):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = P(x0 + (v.co.x + .5) * (x1 - x0), y0 + (v.co.z + .5) * (y1 - y0), z0 + (v.co.y + .5) * (z1 - z0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj(name, bm, keep)


def arcpt(c, r, a):                 # plan arc point, x = cx + r sin a, z = cz + r cos a (as arcW in geometry.js)
    return c[0] + r * math.sin(a), c[1] + r * math.cos(a)


def drum(name, c, r, a0, a1, y0, y1, n=40, keep=True):
    return grid(name, [[P(*arcpt(c, r, a0 + (a1 - a0) * i / n)[:1], y, arcpt(c, r, a0 + (a1 - a0) * i / n)[1]) for i in range(n + 1)] for y in (y0, y1)], keep)


# ================= plates =================
# left pier: full height, the top a short flat then a slope down to where the terrace's curved wall meets it
pier_l = plate('pier_l', [(0, 2.8), (.5, 2.8), (.5, 11.74), (.24, TOPF), (0, TOPF)])

# right part: the mezzanine wall with the round window, then over the planter ledge (6.0) the light well, open to the
# street up to the top; only a thin fin stays on the right (renders p3, p5; the 2nd-floor drum runs on to u 3.3)
right_out = [(2.3, 2.8), (4.7, 2.8), (4.7, TOPF), (4.49, TOPF), (4.49, 6.0), (2.3, 6.0)]
circle = [(3.35 + .95 * math.cos(2 * PI * i / 72), 4.28 + .95 * math.sin(2 * PI * i / 72)) for i in range(72)]
right = plate('right', right_out, [circle[::-1]])

# the light well's half-round recess (F4 plan: a semicircular wall round (13.84, 3.45), r 1.04-1.15, open to the street;
# F3 plan: drawn overhead): concave to the street from the 3rd-floor recess, 9.6, to a level top, 12.5. Its top only
# looks scooped in the renders, seen from below. Straight returns at both ends meet the fin and the terrace's tail wall
RC, RI, RO = (13.84, 3.45), 1.04, 1.15
def recess_path(r, du):            # plan path (x, u) from the left return round the back to the right return
    arc = [arcpt(RC, r, -PI + PI * i / 40) for i in range(41)]
    return [(14.13, RC[1] - RI - du)] + arc + [(XF - T + .05, RC[1] + RI + du)]
rec_in, rec_out = recess_path(RI, 0), recess_path(RO, RO - RI + .02)   # back face clear of the terrace parapet (z 4.6)
shell('recess', [[P(x, y, u) for x, u in rec_in] for y in (9.6, TOPF)], [[P(x, y, u) for x, u in rec_out] for y in (9.6, TOPF)])

# ================= the 2nd-floor drum and the mezzanine cove under it =================
# 2nd-floor drum: the renders show it full to the facade plane at u 2.1 (the cove is its underside) and running on past
# the round-window wall to u 3.3, where it turns back into the planted slot. It is a skin in front of the WC 02 wall
# (plan: centre (11.03, 2.3), r 2.99), which it clears everywhere
C2, R2 = (11.4, 2.1), 2.85
CW, RW = (11.03, 2.3), 2.99                                        # the WC 02 wall's outer face, under the lip
A0, A1 = math.acos((3.3 - C2[1]) / R2), math.acos((.3 - C2[1]) / R2)   # drum ends: u 3.3 (slot) and .3 (behind the pier)
def drum2_x(z): return C2[0] + math.sqrt(max(R2 * R2 - (z - C2[1]) ** 2, 0))
cove_arc = ell(2.3, 4.17, 1.8, 1.23, PI, PI / 2, 24)               # (.5, 4.17) -> (2.3, 5.4)
def arc_v(u): return 4.17 + 1.23 * math.sqrt(max(1 - ((u - 2.3) / 1.8) ** 2, 0)) if u < 2.3 else LV[2]
rows = []
for k in range(13):                                                # concave: from the drum's bottom edge 40 cm back, rising to the slab
    th = PI / 2 * k / 12
    rows.append([P(drum2_x(u) - .4 * math.sin(th), v + (LV[2] - v) * (1 - math.cos(th)), u) for (u, v) in cove_arc])
grid('cove', rows)

# ================= drums: skins over the JS walls so the bake covers what the street sees =================
# balcony lip on top of the drum: a small rounded nose, nearly flush with the drum (the renders show one smooth wall),
# its top running back to the WC 02 wall so the gap between skin and wall is closed
def back(a):                       # depth from the drum skin, along its radius, to 5 cm inside the WC 02 wall's face
    px, pz = arcpt(C2, R2, a); dx, dz = C2[0] - px, C2[1] - pz; l = math.hypot(dx, dz); dx, dz = dx / l, dz / l
    fx, fz = px - CW[0], pz - CW[1]; b = fx * dx + fz * dz; c = fx * fx + fz * fz - (RW - .05) ** 2
    return min(max(-b - math.sqrt(max(b * b - c, 0)), .16), .9)
ang = [A0 + (A1 - A0) * i / 47 for i in range(48)]
# the skin runs down to the arch: its bottom edge is the cove's front edge (renders p3)
grid('drum_f2', [[P(*arcpt(C2, R2, a)[:1], y(arcpt(C2, R2, a)[1]), arcpt(C2, R2, a)[1]) for a in ang] for y in (arc_v, lambda u: LV[3] - .02)])
lip = [[P(arcpt(C2, R2 + dr(a), a)[0], y, arcpt(C2, R2 + dr(a), a)[1]) for a in ang]
       for (dr, y) in ((lambda a: 0, LV[3] - .03), (lambda a: .015, LV[3] + .02), (lambda a: .01, LV[3] + .07),
                       (lambda a: -.02, LV[3] + .1), (lambda a: -back(a), LV[3] + .1))]
grid('lip', lip)
# its underside: the skin is closed at the 2nd floor by a base running back to the WC 02 wall, which the cove meets
grid('drum_base', [[P(arcpt(C2, R2 - d(a), a)[0], LV[2] + .02, arcpt(C2, R2 - d(a), a)[1]) for a in ang]
                    for d in (lambda a: 0, lambda a: max(back(a), .45))])
# the 2nd-floor drum's left end runs behind the left pier: a plaster return closes the gap between them (render p3),
# clear of the pier's side face (faces nearly on top of each other left the union with holes)
box('fill_f2', 13.45, 14.05, 4.17, LV[3] - .02, .22, .4, keep=True)
drum('drum_mez', (12.5, 2.37), 1.515, math.radians(88), math.radians(168), LV[1], LV[2])
drum('drum_f3', (12.46, 2.6), 1.425, PI / 2, PI, LV[3], LV[4] - SL)
# slot window in the mezzanine drum (renders p3-4)
for i in range(3):
    a = math.radians(140 + i * 1.6)
    x, z = arcpt((12.5, 2.37), 1.53, a); box('slot%d' % i, x - .018, x + .018, 3.05, 4.15, z - .018, z + .018, keep=True)   # apart: no overlapping faces

# ================= 4th-floor terrace: the curved wall (plan 'tail') carrying a scoop over the 3rd-floor balcony ======
tail_pts = [(13.97, 2.36), (13.93, 1.8), (13.84, 1.35), (13.68, .92), (13.48, .55), (13.25, .25), (13.08, .13)]
def along(pts, n):                 # resample a polyline by length
    L = [0]; [L.append(L[-1] + math.dist(a, b)) for a, b in zip(pts, pts[1:])]
    out = []
    for i in range(n + 1):
        s = L[-1] * i / n; k = max(j for j in range(len(L) - 1) if L[j] <= s + 1e-9); f = (s - L[k]) / (L[k + 1] - L[k])
        out.append((pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f))
    return out
tail = along(tail_pts, 40)
def tq(u, lo, hi):                 # quarter-ellipse profile from the left pier (u .58) to the U wall (u 2.46)
    if u <= .58: return lo
    return lo + (hi - lo) * math.sin(math.acos(min((2.46 - u) / 1.88, 1)))
vt = lambda u: tq(u, 11.74, TOPF)                                    # top edge: rises to the fin
vb = lambda u: tq(u, 10.2, 10.85)                                    # bottom edge: the scoop's front lip
def nrm(i):                        # outward (street-side) normal of the tail in plan
    a, b = tail[max(i - 1, 0)], tail[min(i + 1, len(tail) - 1)]; dx, dz = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dz)
    n = (dz / l, -dx / l); return n if n[0] > 0 else (-n[0], -n[1])
out_rows = [[P(x + nrm(i)[0] * .16, y(z), z + nrm(i)[1] * .16) for i, (x, z) in enumerate(tail)] for y in (vb, vt)]
in_rows = [[P(x - nrm(i)[0] * .06, y(z), z - nrm(i)[1] * .06) for i, (x, z) in enumerate(tail)] for y in (lambda z: vb(z) + .35, vt)]   # bottom slopes up, hidden by the scoop: no groove at the lip
shell('tail', out_rows, in_rows)
# the scoop: from the wall's bottom lip 1.6 m back and up to the 3rd-floor ceiling, concave seen from the balcony
rows = []
for k in range(13):
    th = PI / 2 * k / 12
    rows.append([P(x + nrm(i)[0] * .155 - 1.6 * math.sin(th),   # 5 mm behind the outer face: one clean edge, its rim face hidden
                    vb(z) + (LV[4] - SL - vb(z)) * (1 - math.cos(th)), z) for i, (x, z) in enumerate(tail)])
sc = grid('scoop', rows)
if sum(f.normal.z for f in sc.data.polygons) > 0: sc.data.flip_normals()   # face down, so the thickness below grows up into the wall

# ================= bronze caps on the top edges =================
def cap(name, edge, x0, x1, h=.035):
    """Strips riding an elevation edge (u, v), spanning x0..x1, raised by h along the edge's outward normal."""
    bm = bmesh.new()
    for (u0, v0), (u1, v1) in zip(edge, edge[1:]):
        du, dv = u1 - u0, v1 - v0; l = math.hypot(du, dv); nu, nv = -dv / l, du / l
        q = [(u0, v0), (u1, v1), (u1 + nu * h, v1 + nv * h), (u0 + nu * h, v0 + nv * h)]
        vs = [bm.verts.new(P(x, v, u)) for x in (x0, x1) for (u, v) in q]
        for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)): bm.faces.new([vs[j] for j in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj(name, bm)
caps = [cap('cap_pier', [(.5, 11.74), (.24, TOPF), (.004, TOPF)], XF - T - .01, XF + .01),
        cap('cap_fin', [(4.696, TOPF), (4.49, TOPF)], XF - T - .01, XF + .01)]
# along the recess wall's top
bm = bmesh.new()
for a, b, c, d in zip(rec_in, rec_in[1:], rec_out, rec_out[1:]):
    q = [P(a[0], TOPF, a[1]), P(b[0], TOPF, b[1]), P(c[0], TOPF, c[1]), P(d[0], TOPF, d[1])]
    vs = [bm.verts.new(p) for p in q] + [bm.verts.new(p + Vector((0, 0, .035))) for p in q]
    for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (0, 4, 5, 1), (2, 3, 7, 6)): bm.faces.new([vs[k] for k in f])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); caps.append(mesh_obj('cap_rec', bm))
# along the curved wall's top: follow the plan curve
bm = bmesh.new()
for i in range(len(tail) - 1):
    q = []
    for j in (i, i + 1):
        x, z = tail[j]; n = nrm(j); y = vt(z)
        q += [P(x + n[0] * .17, y, z + n[1] * .17), P(x - n[0] * .07, y, z - n[1] * .07)]
    vs = [bm.verts.new(p) for p in q] + [bm.verts.new(p + Vector((0, 0, .035))) for p in q]
    for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (0, 4, 5, 1), (2, 3, 7, 6)): bm.faces.new([vs[k] for k in f])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); caps.append(mesh_obj('cap_tail', bm))

# ================= bake-only context =================
for b in [('party_a', -.02, XF - T - .01, -.2, 15.4, -.2, .1), ('party_b', -.02, XF - T - .01, -.2, 15.4, 4.6, 4.9),
          ('ground', -3, 30, -.3, 0, -10, 15), ('gate', 14.0, 14.25, 0, 2.8, .1, 4.6),
          ('f4rooms', 0, 10.45, 11.4, 15.4, .1, 4.6),
          *[('slab%d' % i, 0, 12.7, LV[i] - SL, LV[i], .1, 4.6) for i in (2, 3, 4)]]:   # stop short of the drums and lip
    box(*b)

# ================= materials, light =================
def mat(name, rgb, rough=.9):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    return m
plaster, bronze, glass, grey = mat('plaster', (.80, .69, .60)), mat('bronze', (.28, .19, .12), .5), mat('glass', (.03, .03, .035), .2), mat('context', (.6, .6, .62))
for o in export: o.data.materials.append(bronze if o.name.startswith('cap') else glass if o.name.startswith('slot') else plaster)
for o in context: o.data.materials.append(grey if o.name == 'ground' else plaster)

sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 2.6; sun.angle = math.radians(2); sun.color = (1, .95, .88)
so = bpy.data.objects.new('sun', sun); scn.collection.objects.link(so)
so.rotation_euler = Vector((30, -14.35, 27)).to_track_quat('Z', 'Y').to_euler()   # as in src/core/env.js
w = bpy.data.worlds.new('sky'); scn.world = w
w.node_tree.nodes['Background'].inputs['Color'].default_value = (.72, .76, .84, 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = .85

# ================= one mesh, lightmap UVs, bake =================
# open surfaces get a thickness so every piece is closed and its normals can face out (the bake shoots from the normal)
for o in export:
    if o.name.startswith(('cove', 'scoop', 'drum', 'lip')):
        sm = o.modifiers.new('solid', 'SOLIDIFY'); sm.thickness = .08 if o.name == 'cove' else .04; sm.offset = -1 if o.name == 'scoop' else 0
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='solid')
# one plaster mass, as in the renders: boolean-union every plaster piece into the left pier, so there are no inner
# faces, overlaps or seams where pieces meet; the bevel below then rounds the creases where they meet
mass = [o for o in export if not o.name.startswith(('cap', 'slot')) and o is not pier_l]
for o in mass:
    for q in scn.objects: q.select_set(False)
    bpy.context.view_layer.objects.active = pier_l; pier_l.select_set(True)
    bo = pier_l.modifiers.new('u', 'BOOLEAN'); bo.operation = 'UNION'; bo.object = o; bo.solver = 'EXACT'
    bpy.ops.object.modifier_apply(modifier='u')
    export.remove(o); bpy.data.objects.remove(o)
pier_l.name = 'mass'
# UVs per piece (the mass bevelled first), then one mesh, packed together
for o in export:
    for q in scn.objects: q.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
    if o.name == 'mass':
        bev = o.modifiers.new('bevel', 'BEVEL'); bev.width = .03; bev.segments = 3; bev.use_clamp_overlap = True; bev.limit_method = 'ANGLE'; bev.angle_limit = math.radians(50)
        bpy.ops.object.modifier_apply(modifier='bevel')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=.0005); bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.uv.smart_project(angle_limit=math.radians(80), island_margin=.02, scale_to_bounds=False, correct_aspect=True)
    bpy.ops.object.mode_set(mode='OBJECT')
for q in scn.objects: q.select_set(False)
for o in export: o.select_set(True)
bpy.context.view_layer.objects.active = pier_l
bpy.ops.object.join(); fac = bpy.context.active_object; fac.name = 'facade'
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))   # curved walls bake smooth, not in facets
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=.003)
bpy.ops.object.mode_set(mode='OBJECT')

img = bpy.data.images.new('facade_bake', SIZE, SIZE)
for m in fac.data.materials:
    t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t
scn.render.engine = 'CYCLES'; scn.cycles.samples = SAMPLES
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences; prefs.compute_device_type = 'METAL'; prefs.get_devices()
    for d in prefs.devices: d.use = True
    scn.cycles.device = 'GPU'
except Exception as e: print('GPU off:', e)
scn.render.bake.margin = 16
for o in scn.objects: o.select_set(False)
fac.select_set(True); bpy.context.view_layer.objects.active = fac
bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE'}, use_clear=True)

# ================= export: one material showing the baked image =================
out_m = bpy.data.materials.new('facade'); out_m.use_nodes = True
t = out_m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img
out_m.node_tree.links.new(t.outputs['Color'], out_m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
fac.data.materials.clear(); fac.data.materials.append(out_m)
os.makedirs(os.path.join(ROOT, 'public', 'models'), exist_ok=True)
out = os.path.join(ROOT, 'public', 'models', 'facade.glb')
bpy.ops.export_scene.gltf(filepath=out, use_selection=True, export_format='GLB', export_image_format='JPEG',
                          export_jpeg_quality=88, export_apply=True, export_normals=True, export_materials='EXPORT')
os.makedirs(os.path.join(ROOT, 'blender', 'out'), exist_ok=True)
img.filepath_raw = os.path.join(ROOT, 'blender', 'out', 'facade_bake.png'); img.file_format = 'PNG'; img.save()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'blender', 'out', 'facade.blend'))
print('wrote', out, os.path.getsize(out) // 1024, 'KB')
