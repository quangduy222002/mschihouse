# House MsChi in Blender: the modelling library the floor builders (blender/house/<part>.py) are written with.
#
# Everything is written in the app's code coordinates, y up: x from the back wall (0) to the facade (14.25), z 0..4.7
# toward the top of the plan, y the height. Helpers mirror the old three.js ones (box, rb, cyl, seg, w, slab, stair ...)
# so a floor reads like its plan. Parts are collected per group and material; build.py turns them into Blender meshes
# ((x, y, z) -> Blender (x, -z, y), which glTF turns back into (x, y, z)), lights and bakes them, and exports the GLBs.
import json, math, os, random
from mathutils import Matrix, Vector, geometry as mg

HERE = os.path.dirname(os.path.abspath(__file__))
DEG = math.pi / 180
PI = math.pi
LV = [0, 2.8, 5.4, 8.4, 11.4, 14.85]   # floor levels (permit section): ground, mezzanine, 2nd, 3rd, 4th, roof slab
SL, TOP = .15, 15.4
MATS = json.load(open(os.path.join(HERE, 'materials.json')))   # the app's palette (tools/export-materials.js)
rnd = random.Random(11).random

# ---------------- builder state ----------------
class _S: pass
S = _S(); S.group, S.LY, S.LH = 'shell', 0.0, 2.65
PARTS = {}     # group -> material name -> [Part]
COL = {}       # group -> [(flags, Part)]   walk ('w') / solid ('s') collision pieces
LIGHTS = []    # dicts: group, p (x, y, z), kind ('down' | 'point'), power W, color
def level(k, i): S.group, S.LY, S.LH = k, LV[i], (LV[i + 1] - LV[i] - SL if i + 1 < len(LV) else S.LH)
def set_cur(k, y=None):
    S.group = k
    if y is not None: S.LY = y
def set_lh(h): S.LH = h

def mat(name, **o):
    """an extra material (by name) on top of the app's palette, e.g. mat('book3', color='#8c6f5a')"""
    if name not in MATS: MATS[name] = dict({'type': 'MeshStandardMaterial', 'color': '#ffffff', 'roughness': .85, 'metalness': 0, 'map': None, 'alphaMap': None,
                                            'transparent': False, 'opacity': 1, 'double': False, 'emissive': None, 'emissiveIntensity': 0}, **o)
    return name

# ---------------- parts: triangles/quads in code coordinates ----------------
class Part:
    __slots__ = ('v', 'f', 'g', 'sm')
    def __init__(self, v=None, f=None, g=None, sm=None):
        self.v = v or []; self.f = f or []; self.g = g or [0] * len(self.f); self.sm = sm or [False] * len(self.f)
    def face(self, idx, grp=0, smooth=False): self.f.append(tuple(idx)); self.g.append(grp); self.sm.append(smooth)
    def apply(self, m):
        self.v = [tuple(m @ Vector(p)) for p in self.v]
        if m.to_3x3().determinant() < 0: self.f = [tuple(reversed(f)) for f in self.f]
        return self
    def move(self, x=0, y=0, z=0): self.v = [(a + x, b + y, c + z) for a, b, c in self.v]; return self
    def scale(self, x=1, y=1, z=1): return self.apply(Matrix.Diagonal((x, y, z, 1)))
    def rot_x(self, a): return self.apply(Matrix.Rotation(a, 4, 'X'))
    def rot_y(self, a): return self.apply(Matrix.Rotation(a, 4, 'Y'))
    def rot_z(self, a): return self.apply(Matrix.Rotation(a, 4, 'Z'))
    def smooth(self, on=True): self.sm = [on] * len(self.f); return self
    def place(self, pos=(0, 0, 0), rot=(0, 0, 0), scl=(1, 1, 1), order='XYZ'):
        """three.js object transform: T * R(euler, three order) * S"""
        r = Matrix.Identity(4)
        for ax in order: r = r @ Matrix.Rotation(rot['XYZ'.index(ax)], 4, ax)
        return self.apply(Matrix.Translation(pos) @ r @ Matrix.Diagonal((*scl, 1)))
    def merge(self, o):
        n = len(self.v); self.v += o.v; self.f += [tuple(i + n for i in f) for f in o.f]; self.g += o.g; self.sm += o.sm; return self
    def copy(self): return Part(list(self.v), list(self.f), list(self.g), list(self.sm))

def collide(p, fl='s'):
    """an invisible collision piece"""
    COL.setdefault(S.group, []).append((fl, p)); return p

def add(p, m, s=True, w=False, sh=True):
    """put a part on the current group in material m (a name, or a list indexed by the part's face groups)"""
    grp = PARTS.setdefault(S.group, {})
    if isinstance(m, (list, tuple)):
        for gi, mm in enumerate(m):
            q = Part(p.v, [f for f, g in zip(p.f, p.g) if g == gi], None, [sm for sm, g in zip(p.sm, p.g) if g == gi])
            if q.f: grp.setdefault(mm, []).append(q)
    else: grp.setdefault(m, []).append(p)
    if s or w: COL.setdefault(S.group, []).append((('w' if w else '') + ('s' if s else ''), p))
    return p

# ---------------- primitive geometry (three.js conventions) ----------------
def g_box(W, H, D):
    x, y, z = W / 2, H / 2, D / 2
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    p = Part(v)
    # three's group order: +x, -x, +y, -y, +z, -z
    for f, g in (((1, 2, 6, 5), 0), ((0, 4, 7, 3), 1), ((3, 7, 6, 2), 2), ((0, 1, 5, 4), 3), ((4, 5, 6, 7), 4), ((0, 3, 2, 1), 5)): p.face(f, g)
    return p

def g_rbox(W, H, D, r, seg=3):
    """rounded box: every edge and corner rounded with radius r (normals smooth on the rounds, flat on the faces)"""
    r = min(r, W / 2.05, H / 2.05, D / 2.05)
    if r <= 1e-4: return g_box(W, H, D)
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(W, H, D), verts=bm.verts)
    old = set(bm.faces)
    bmesh.ops.bevel(bm, geom=list(bm.edges) + list(bm.verts), offset=r, segments=seg, affect='EDGES', profile=.5, clamp_overlap=True)
    bm.verts.index_update()
    p = Part([tuple(v.co) for v in bm.verts])
    for f in bm.faces: p.face([v.index for v in f.verts], 0, f not in old)
    bm.free(); return p

def g_cyl(rt, rb, h, n=24, open_end=False, t0=0.0, tl=2 * PI, caps=True):
    p = Part(); ring = lambda r, y: [(r * math.sin(t0 + tl * i / n), y, r * math.cos(t0 + tl * i / n)) for i in range(n + 1)]
    top, bot = ring(rt, h / 2), ring(rb, -h / 2); p.v = top + bot; k = n + 1
    for i in range(n): p.face((i, k + i, k + i + 1, i + 1), 0, True)
    if caps and not open_end:
        if rt > 0: c = len(p.v); p.v.append((0, h / 2, 0)); [p.face((c, i, i + 1), 1) for i in range(n)]
        if rb > 0: c = len(p.v); p.v.append((0, -h / 2, 0)); [p.face((c, k + i + 1, k + i), 2) for i in range(n)]
    return p

def g_sphere(r, ws=20, hs=14, p0=0.0, pl=2 * PI, t0=0.0, tl=PI):
    p = Part()
    for j in range(hs + 1):
        th = t0 + tl * j / hs
        for i in range(ws + 1):
            ph = p0 + pl * i / ws
            p.v.append((-r * math.cos(ph) * math.sin(th), r * math.cos(th), r * math.sin(ph) * math.sin(th)))
    for j in range(hs):
        for i in range(ws):
            a, b, c, d = j * (ws + 1) + i, j * (ws + 1) + i + 1, (j + 1) * (ws + 1) + i + 1, (j + 1) * (ws + 1) + i
            if j == 0 and t0 <= 0: p.face((a, d, c), 0, True)
            elif j == hs - 1 and t0 + tl >= PI - 1e-6: p.face((a, d, b), 0, True)
            else: p.face((a, d, c, b), 0, True)
    return p

def g_torus(R, t, rs=10, ts=24, arc=2 * PI):
    p = Part()
    for j in range(rs + 1):
        for i in range(ts + 1):
            u, v = arc * i / ts, 2 * PI * j / rs
            p.v.append(((R + t * math.cos(v)) * math.cos(u), (R + t * math.cos(v)) * math.sin(u), t * math.sin(v)))
    for j in range(1, rs + 1):
        for i in range(1, ts + 1):
            a, b = (ts + 1) * j + i - 1, (ts + 1) * (j - 1) + i - 1
            c, d = (ts + 1) * (j - 1) + i, (ts + 1) * j + i
            p.face((a, b, c, d), 0, True)
    return p

def g_lathe(pts, n=24, p0=0.0, pl=2 * PI):
    p = Part()
    for i in range(n + 1):
        ph = p0 + pl * i / n
        for x, y in pts: p.v.append((x * math.sin(ph), y, x * math.cos(ph)))
    m = len(pts)
    for i in range(n):
        for j in range(m - 1):
            a, b, c, d = i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j
            p.face((a, d, c, b), 0, True)
    return p

def g_circle(r, n=24, t0=0.0, tl=2 * PI):
    p = Part([(0, 0, 0)] + [(r * math.cos(t0 + tl * i / n), r * math.sin(t0 + tl * i / n), 0) for i in range(n + 1)])
    for i in range(n): p.face((0, i + 1, i + 2))
    return p

def g_ring(r0, r1, n=24):
    p = Part([(r * math.cos(2 * PI * i / n), r * math.sin(2 * PI * i / n), 0) for r in (r0, r1) for i in range(n + 1)])
    for i in range(n): p.face((i, n + 1 + i, n + 2 + i, i + 1))
    return p

def g_plane(W, H):
    x, y = W / 2, H / 2; p = Part([(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0)]); p.face((0, 1, 2, 3)); return p

def catmull(pts, n):
    """centripetal Catmull-Rom through pts (Vectors), n+1 samples (three's CatmullRomCurve3 default)"""
    P = [Vector(q) for q in pts]
    if len(P) == 2: return [P[0].lerp(P[1], i / n) for i in range(n + 1)]
    L = [0.0]
    for i in range(1, len(P)): L.append(L[-1] + (P[i] - P[i - 1]).length)
    out = []
    for s in range(n + 1):
        t = s / n * (len(P) - 1); i = min(int(t), len(P) - 2); u = t - i
        p0 = P[i - 1] if i > 0 else P[0] * 2 - P[1]; p1, p2 = P[i], P[i + 1]
        p3 = P[i + 2] if i + 2 < len(P) else P[-1] * 2 - P[-2]
        def d(a, b): return max((b - a).length ** .5, 1e-4)
        d0, d1, d2 = d(p0, p1), d(p1, p2), d(p2, p3)
        t1 = (p1 - p0) / d0 - (p2 - p0) / (d0 + d1) + (p2 - p1) / d1
        t2 = (p2 - p1) / d1 - (p3 - p1) / (d1 + d2) + (p3 - p2) / d2
        t1 *= d1; t2 *= d1
        c0, c1, c2, c3 = p1, t1, -3 * p1 + 3 * p2 - 2 * t1 - t2, 2 * p1 - 2 * p2 + t1 + t2
        out.append(c0 + c1 * u + c2 * u * u + c3 * u * u * u)
    return out

def g_tube(pts, n, r, rs=8):
    """an open tube along a smooth curve through pts"""
    C = catmull(pts, n); p = Part(); up = Vector((0, 1, 0))
    for i, c in enumerate(C):
        t = (C[min(i + 1, n)] - C[max(i - 1, 0)]).normalized()
        a = up.cross(t)
        if a.length < 1e-3: a = Vector((1, 0, 0)).cross(t)
        a.normalize(); b = t.cross(a)
        for j in range(rs + 1):
            v = 2 * PI * j / rs; p.v.append(tuple(c + (a * math.cos(v) + b * math.sin(v)) * r))
    for i in range(n):
        for j in range(rs):
            a, b, c, d = i * (rs + 1) + j, (i + 1) * (rs + 1) + j, (i + 1) * (rs + 1) + j + 1, i * (rs + 1) + j + 1
            p.face((a, d, c, b), 0, True)
    return p

# ---------------- 2D shapes (three's Shape API) and extrusion ----------------
class Shape:
    def __init__(self, pts=None):
        self.c = []; self.holes = []; self.pen = None; self.data = None
        if pts:
            self.move_to(*pts[0])
            for q in pts[1:]: self.line_to(*q)
    def move_to(self, x, y): self.c.append([(x, y)]); self.pen = (x, y); return self
    def line_to(self, x, y):
        if not self.c: return self.move_to(x, y)
        self.c[-1].append((x, y)); self.pen = (x, y); return self
    def absarc(self, cx, cy, r, a0, a1, cw=False, div=12):
        if a1 < a0 and not cw: a1 += 2 * PI * math.ceil((a0 - a1) / (2 * PI))
        if a1 > a0 and cw: a1 -= 2 * PI * math.ceil((a1 - a0) / (2 * PI))
        n = div * 2
        for i in range(n + 1):
            a = a0 + (a1 - a0) * i / n; q = (cx + r * math.cos(a), cy + r * math.sin(a))
            if i == 0 and self.c and self.c[-1] and math.dist(self.c[-1][-1], q) < 1e-7: continue
            self.line_to(*q)
        return self
    def quad_to(self, ax, ay, x, y, div=12):
        x0, y0 = self.pen
        for i in range(1, div + 1):
            t = i / div; s = 1 - t; self.line_to(s * s * x0 + 2 * s * t * ax + t * t * x, s * s * y0 + 2 * s * t * ay + t * t * y)
        return self
    def bezier_to(self, ax, ay, bx_, by, x, y, div=12):
        x0, y0 = self.pen
        for i in range(1, div + 1):
            t = i / div; s = 1 - t
            self.line_to(s ** 3 * x0 + 3 * s * s * t * ax + 3 * s * t * t * bx_ + t ** 3 * x, s ** 3 * y0 + 3 * s * s * t * ay + 3 * s * t * t * by + t ** 3 * y)
        return self
    def close(self): return self
    def points(self):
        pts = [q for c in self.c for q in c]
        out = []
        for q in pts:
            if not out or math.dist(out[-1], q) > 1e-7: out.append(q)
        if len(out) > 2 and math.dist(out[0], out[-1]) < 1e-7: out.pop()
        return out

def _area(pts): return sum(pts[i - 1][0] * pts[i][1] - pts[i][0] * pts[i - 1][1] for i in range(len(pts))) / 2   # > 0 counter-clockwise

def _loops(sh):
    o = sh.points()
    if _area(o) < 0: o = o[::-1]
    hs = []
    for h in sh.holes:
        q = h.points() if isinstance(h, Shape) else list(h)
        if len(q) < 3: continue
        if _area(q) > 0: q = q[::-1]
        hs.append(q)
    return o, hs

def _cap(o, hs, z, up):
    """triangulate an outline with holes at height z (local shape plane); faces +z when up"""
    loops = [o] + hs; flat = [q for l in loops for q in l]
    tris = mg.tessellate_polygon([[Vector((x, y, 0)) for x, y in l] for l in loops])
    p = Part([(x, y, z) for x, y in flat])
    for t in tris:
        a, b, c = (flat[i] for i in t)
        cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if (cr > 0) != up: t = (t[0], t[2], t[1])
        p.face(t, 0)
    return p

def g_shape(sh):
    """flat shape in the XY plane facing +z (ShapeGeometry)"""
    o, hs = _loops(sh); return _cap(o, hs, 0, True)

def g_extrude(sh, depth):
    """shape extruded from z = 0 to depth (ExtrudeGeometry): group 0 the caps, group 1 the sides"""
    o, hs = _loops(sh); p = _cap(o, hs, depth, True).merge(_cap(o, hs, 0, False))
    for l in [o] + hs:
        n = len(l)
        for i in range(n):
            (x0, y0), (x1, y1) = l[i], l[(i + 1) % n]; k = len(p.v)
            p.v += [(x0, y0, 0), (x1, y1, 0), (x1, y1, depth), (x0, y0, depth)]; p.face((k, k + 1, k + 2, k + 3), 1)
    return p

# horizontal outlines: [x, z] points; drawn as (x, -z) in the shape plane and turned flat (rotateX(-pi/2) maps them back)
def poly(pts):
    s = Shape([(x, -z) for x, z in pts]); return s
def rectP(x0, x1, z0, z1): return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
def circP(cx, cz, r, n=36, a0=0.0, a1=2 * PI): return [[cx + r * math.sin(a0 + (a1 - a0) * i / n), cz + r * math.cos(a0 + (a1 - a0) * i / n)] for i in range(n)]
def flat_ext(pts_or_shape, y0, y1):
    """an outline in plan ([x, z] points or a poly() shape) extruded upward from y0 to y1"""
    sh = pts_or_shape if isinstance(pts_or_shape, Shape) else poly(pts_or_shape)
    return g_extrude(sh, y1 - y0).rot_x(-PI / 2).move(0, y0, 0)
def flat_patch(pts_or_shape, y):
    sh = pts_or_shape if isinstance(pts_or_shape, Shape) else poly(pts_or_shape)
    return g_shape(sh).rot_x(-PI / 2).move(0, y, 0)

# vertical shapes drawn in (u, y): u = z (or x, for vshape axis 'x')
def tag(s, d): s.data = d; return s
def hRect(z0, z1, y0, y1): return tag(Shape([(z0, y0), (z1, y0), (z1, y1), (z0, y1)]), {'t': 'r', 'z0': z0, 'z1': z1, 'y0': y0, 'y1': y1})
def hArch(z0, z1, y0, y1):
    r = (z1 - z0) / 2; c = z0 + r; ys = y1 - r
    s = Shape().move_to(z0, y0).line_to(z1, y0).line_to(z1, ys); s.absarc(c, ys, r, 0, PI, False); s.line_to(z0, y0)
    return tag(s, {'t': 'a', 'z0': z0, 'z1': z1, 'y0': y0, 'y1': y1})
def hCirc(cz, cy, r):
    s = Shape(); s.absarc(cz, cy, r, 0, 2 * PI, False); return tag(s, {'t': 'c', 'cz': cz, 'cy': cy, 'r': r})
def pillS(u0, u1, y0, y1):
    r = (u1 - u0) / 2; c = u0 + r; s = Shape().move_to(u0, y0 + r).line_to(u0, y1 - r)
    s.absarc(c, y1 - r, r, PI, 0, True); s.line_to(u1, y0 + r); s.absarc(c, y0 + r, r, 0, PI, True); return s
def R(u0, u1, y0, y1): return hRect(u0, u1, S.LY + y0, S.LY + y1)
def A(u0, u1, y0, y1): return hArch(u0, u1, S.LY + y0, S.LY + y1)
def C(cu, cy, r): return hCirc(cu, S.LY + cy, r)
def P(u0, u1, y0, y1): return pillS(u0, u1, S.LY + y0, S.LY + y1)
def holes(s, lst): s.holes += lst; return s

def vshape(sh, axis, at, t, m, s=False, w=False, sh_=True):
    """a flat cut-out standing upright: axis 'x' spans x and sits at z = at..at+t; axis 'z' spans z and sits at x = at-t..at"""
    p = g_extrude(sh, t)
    if axis == 'z': p.rot_y(-PI / 2); p.move(at, 0, 0)
    else: p.move(0, 0, at)
    return add(p, m, s=s, w=w)

# ---------------- the old helpers, same arguments ----------------
def box(x0, x1, y0, y1, z0, z1, m, s=True, w=False, sh=True):
    return add(g_box(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)).move((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, s, w)
def bx(x0, x1, y0, y1, z0, z1, m, s=True, w=False, sh=True): return box(x0, x1, S.LY + y0, S.LY + y1, z0, z1, m, s, w)
def rb(x0, x1, y0, y1, z0, z1, m, r=.04, s=True, w=False, sh=True):
    W, H, D = abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)
    return add(g_rbox(W, H, D, r).move((x0 + x1) / 2, S.LY + (y0 + y1) / 2, (z0 + z1) / 2), m, s, w)
def cyl(x, z, r, y0, h, m, s=True, w=False, sh=True, n=24, rtop=None):
    return add(g_cyl(r if rtop is None else rtop, r, h, n).move(x, y0 + h / 2, z), m, s, w)
def seg_part(x1, z1, x2, z2, y0, h, t=.1, ext=0.0):
    dx, dz = x2 - x1, z2 - z1; L = math.hypot(dx, dz)
    return g_box(L + ext, h, t).rot_y(-math.atan2(dz, dx)).move((x1 + x2) / 2, y0 + h / 2, (z1 + z2) / 2)
def seg(x1, z1, x2, z2, y0, h, m, t=.1, s=True, w=False, sh=True, ext=0.0):
    return add(seg_part(x1, z1, x2, z2, y0, h, t, ext), m, s, w)
def rseg(x1, z1, x2, z2, y0, h, m, t=.1, r=.02, s=True):
    dx, dz = x2 - x1, z2 - z1; L = math.hypot(dx, dz)
    return add(g_rbox(L, h, t, r).rot_y(-math.atan2(dz, dx)).move((x1 + x2) / 2, y0 + h / 2, (z1 + z2) / 2), m, s)

def lintel(x1, z1, x2, z2, m='wall'):
    if S.LH > 2.25: seg(x1, z1, x2, z2, S.LY + 2.15, S.LH - 2.15, m, .098)   # 1 mm in from the wall faces: no coplanar overlap

def w(x1, z1, x2, z2, gaps=(), m='wall'):
    """wall on the current floor; gaps: (from, to[, side[, door material]]) in metres along it, each with a frame,
    a lintel and an open door leaf (side 1 / -1: which face it swings to, 0: no leaf)"""
    LY, LH = S.LY, S.LH
    L = math.hypot(x2 - x1, z2 - z1); ux, uz = (x2 - x1) / L, (z2 - z1) / L
    a = 0.0; parts = []
    for gp in gaps:
        g0, g1 = gp[0], gp[1]; side = gp[2] if len(gp) > 2 else 1; dm = gp[3] if len(gp) > 3 else 'door'
        if g0 > a: parts.append((a, g0))
        ax, az, bx_, bz = x1 + ux * g0, z1 + uz * g0, x1 + ux * g1, z1 + uz * g1
        lintel(ax, az, bx_, bz, m)
        hd = min(2.15, LH)
        seg(ax, az, ax + ux * .05, az + uz * .05, LY, hd, 'skirt', .14, s=False); seg(bx_ - ux * .05, bz - uz * .05, bx_, bz, LY, hd, 'skirt', .14, s=False)
        if LH > 2.2: seg(ax, az, bx_, bz, LY + 2.1, .06, 'skirt', .138, s=False)
        if side:
            nx, nz = -uz * side, ux * side; dw = g1 - g0 - .1; hx, hz = ax + ux * .07, az + uz * .07
            rseg(hx + nx * .06, hz + nz * .06, hx + nx * (dw + .06), hz + nz * (dw + .06), LY + .01, 2.07, dm, .04, .008, s=False)
            for y in (.25, 1.05, 1.85): cyl(hx + nx * .045, hz + nz * .045, .009, LY + y, .1, 'black', s=False, n=8)
            fx, fz = hx + nx * (dw - .02), hz + nz * (dw - .02)
            for k in (-1, 1):
                rg = g_cyl(.025, .025, .012, 16).rot_x(PI / 2).rot_y(math.atan2(ux, uz)).move(fx + ux * .027 * k, LY + 1.02, fz + uz * .027 * k); add(rg, 'black', s=False)
                px, pz = fx + ux * .045 * k, fz + uz * .045 * k
                seg(px - nx * .13, pz - nz * .13, px + nx * .01, pz + nz * .01, LY + 1.01, .02, 'black', .018, s=False)
        a = g1
    if a < L: parts.append((a, L))
    for p0, p1 in parts:
        # each end runs on 4.9 cm: into the wall it meets (or a door frame) but 1 mm short of its far face. Faces that
        # lie on top of each other bake black (each blocks the other's light rays)
        seg(x1 + ux * p0, z1 + uz * p0, x1 + ux * p1, z1 + uz * p1, LY, LH, m, .1, ext=.098)
        if m == 'wall' and p1 - p0 > .12: seg(x1 + ux * p0, z1 + uz * p0, x1 + ux * p1, z1 + uz * p1, LY, .09, 'skirt', .124, s=False)

def arc_pts(cx, cz, r, a0, a1, n): return [(cx + r * math.sin(a0 + (a1 - a0) * i / n), cz + r * math.cos(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
def arcW(cx, cz, r, a0, a1, m='wall', y0=None, h=None, t=.1, s=True, sh=True):
    """a curved wall: one smooth swept band (not the old run of boxes)"""
    y0 = S.LY if y0 is None else y0; h = S.LH if h is None else h
    n = max(4, math.ceil(abs(a1 - a0) * r / .08))
    sgn = 1 if a1 > a0 else -1
    pi_, po = arc_pts(cx, cz, r - t / 2, a0, a1, n), arc_pts(cx, cz, r + t / 2, a0, a1, n)
    return add(band(pi_, po, y0, y0 + h), m, s=s)

def band(inner, outer, y0, y1):
    """a closed solid between two plan polylines (same count), y0..y1: smooth on its curved faces"""
    p = Part(); n = len(inner)
    for (x, z) in inner: p.v += [(x, y0, z), (x, y1, z)]
    for (x, z) in outer: p.v += [(x, y0, z), (x, y1, z)]
    I = lambda i, top: 2 * i + top; O = lambda i, top: 2 * (n + i) + top
    for i in range(n - 1):
        p.face((I(i, 0), I(i, 1), I(i + 1, 1), I(i + 1, 0)), 0, True)
        p.face((O(i, 0), O(i + 1, 0), O(i + 1, 1), O(i, 1)), 0, True)
        p.face((I(i, 1), O(i, 1), O(i + 1, 1), I(i + 1, 1)))
        p.face((I(i, 0), I(i + 1, 0), O(i + 1, 0), O(i, 0)))
    p.face((I(0, 0), O(0, 0), O(0, 1), I(0, 1))); p.face((I(n - 1, 0), I(n - 1, 1), O(n - 1, 1), O(n - 1, 0)))
    # the winding depends on the sweep direction: make every face point out of the band
    import bmesh
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in p.v]
    for f in p.f: bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.verts.index_update()
    q = Part([tuple(v.co) for v in bm.verts])
    for f, sm in zip(bm.faces, p.sm): q.face([v.index for v in f.verts], 0, sm)
    bm.free(); return q

def glassW(x1, z1, x2, z2, mull=1.2):
    LY, LH = S.LY, S.LH
    seg(x1, z1, x2, z2, LY, LH, 'glass', .02)
    seg(x1, z1, x2, z2, LY, .05, 'black', .06, s=False); seg(x1, z1, x2, z2, LY + LH - .05, .05, 'black', .06, s=False)
    L = math.hypot(x2 - x1, z2 - z1); n = max(1, round(L / mull))
    for i in range(n + 1):
        f = i / n; x, z = x1 + (x2 - x1) * f, z1 + (z2 - z1) * f; box(x - .025, x + .025, LY, LY + LH, z - .025, z + .025, 'black', s=False)

def rail(x1, z1, x2, z2):
    LY = S.LY
    seg(x1, z1, x2, z2, LY + .02, .96, 'glass', .02)
    rseg(x1, z1, x2, z2, LY + .98, .05, 'oak', .06, .02, s=False)
    seg(x1, z1, x2, z2, LY, .025, 'black', .04, s=False)
def railArc(cx, cz, r, a0, a1):
    arcW(cx, cz, r, a0, a1, 'glass', S.LY + .02, .96, .02); arcW(cx, cz, r, a0, a1, 'oak', S.LY + .98, .05, .06, s=False)

def slab(y, outline, hls, floor_m, under='ceil'):
    sh = poly(outline); sh.holes = [[(x, -z) for x, z in h] for h in hls]
    add(g_extrude(sh, SL).rot_x(-PI / 2).move(0, y - SL, 0), under, s=False, w=True)
    if floor_m: add(g_shape(sh).rot_x(-PI / 2).move(0, y + .003, 0), floor_m, s=False, w=True)
def patch(x0, x1, z0, z1, m, dy=.006): return add(flat_patch(rectP(x0, x1, z0, z1), S.LY + dy), m, s=False)
def skin(x0, x1, z0, z1, h, m, y0=0.0): return bx(x0, x1, y0, y0 + h, z0, z1, m, s=False)

def lamps(lst, real=(), power=14):
    """recessed downlights (each one a small light in the bake)"""
    y = S.LY + S.LH
    for q in lst:
        x, z = q[0], q[1]
        add(g_circle(.07, 20).rot_x(PI / 2).move(x, y - .007, z), 'lamp', s=False)
        add(g_ring(.07, .095, 20).rot_x(PI / 2).move(x, y - .006, z), 'white', s=False)
        LIGHTS.append({'group': S.group, 'p': (x, y - .012, z), 'kind': 'down', 'power': power, 'color': '#fff1dc'})

def cove(x0, x1, z0, z1, inset=.32):
    y = S.LH - .16; bx(x0 + inset, x1 - inset, y, y + .07, z0 + inset, z1 - inset, 'ceil', s=False)
    for a, b, c, d in [[x0 + inset - .02, x1 - inset + .02, z0 + inset - .02, z0 + inset], [x0 + inset - .02, x1 - inset + .02, z1 - inset, z1 - inset + .02],
                       [x0 + inset - .02, x0 + inset, z0 + inset, z1 - inset], [x1 - inset, x1 - inset + .02, z0 + inset, z1 - inset]]:
        bx(a, b, y + .07, y + .1, c, d, 'led', s=False)

def sector(cx, cz, r0, r1, a0, a1, y0, y1, m, s=True, sh=True):
    n = max(6, math.ceil(abs(a1 - a0) * r1 / .06))
    pts = arc_pts(cx, cz, r1, a0, a1, n)
    pts += arc_pts(cx, cz, r0, a0, a1, n)[::-1] if r0 > 0 else [(cx, cz)]
    p = flat_ext(pts, S.LY + y0, S.LY + y1)
    for i, f in enumerate(p.f):   # the curved sides shade smooth
        if p.g[i] == 1: p.sm[i] = True
    return add(p, m, s=s)

def ribbon(Apts, Bpts, m, s=True, two=False):
    """a strip between two polylines of [x, y, z] points (walls that follow a stair, soffits)"""
    p = Part()
    for i in range(len(Apts)):
        p.v += [tuple(Apts[i]), tuple(Bpts[i])]
        if i: j = i * 2; p.face((j - 2, j, j + 1, j - 1), 0, True)
    return add(p, m, s=s)

def stair(segs, wid, base, rise, n, rails='', so=None):
    """treads along a centre path of straight ({'a', 'b'}) and arc ({'c', 'r', 'a0', 'a1'}) segments"""
    so = so or {}
    lens = [s['r'] * abs(s['a1'] - s['a0']) if 'c' in s else math.dist(s['a'], s['b']) for s in segs]
    L = sum(lens); D0 = [0.0]
    for l in lens: D0.append(D0[-1] + l)
    cnt = [s['n'] for s in segs] if all('n' in s for s in segs) else None
    N0 = [0]
    if cnt:
        for c in cnt: N0.append(N0[-1] + c)
    def dAt(i):
        if not cnt: return i * L / n
        k = 0
        while k < len(segs) - 1 and i > N0[k + 1]: k += 1
        return D0[k] + lens[k] * (i - N0[k]) / cnt[k]
    def iAt(d):
        if not cnt: return d / L * n
        k = 0
        while k < len(segs) - 1 and d > D0[k + 1]: k += 1
        return N0[k] + cnt[k] * (d - D0[k]) / lens[k]
    def at(d):
        for i, s in enumerate(segs):
            if d <= lens[i] + 1e-6 or i == len(segs) - 1:
                f = d / lens[i]
                if i or 'c' in s or d > 0: f = min(1, max(0, f))
                if 'c' in s:
                    a = s['a0'] + (s['a1'] - s['a0']) * f; sg = 1 if s['a1'] > s['a0'] else -1
                    return (s['c'][0] + s['r'] * math.sin(a), s['c'][1] + s['r'] * math.cos(a)), (sg * math.cos(a), -sg * math.sin(a))
                dx, dz = s['b'][0] - s['a'][0], s['b'][1] - s['a'][1]
                return (s['a'][0] + dx * f, s['a'][1] + dz * f), (dx / lens[i], dz / lens[i])
            d -= lens[i]
    def edge(d, k=1.0):
        p, t = at(d); nx, nz = -t[1], t[0]
        return (p[0] + nx * wid / 2 * k, p[1] + nz * wid / 2 * k), (p[0] - nx * wid / 2 * k, p[1] - nz * wid / 2 * k)
    def samples(d0, d1, step=.06):
        N = max(1, math.ceil((d1 - d0) / step)); return [d0 + (d1 - d0) * i / N for i in range(N + 1)]
    kl, kr = (.97 if 'l' in rails else 1.0), (.97 if 'r' in rails else 1.0)   # treads end in the band or glass, not through it
    def outl(d0, d1, step=.12):
        ds = samples(d0, d1, step); return [edge(d, kl)[0] for d in ds] + [edge(d, kr)[1] for d in ds[::-1]]
    if not so.get('solid'):
        for i in range(n):
            top = base + (i + 1) * rise; dep = .055 if so.get('thin') else rise + .09
            p = flat_ext(outl(dAt(i), dAt(i + 1)), top - dep, top)
            add(p, so.get('mat') or ['oak', 'white'], s=False, w=True)
        for side in rails:
            k = 0 if side == 'l' else 1; N = math.ceil(L / .08) + 1
            rm = so.get('rmR') if side == 'r' and so.get('rmR') else so.get('rm')
            drop = so.get('drop', .3) if so.get('rm') and not (side == 'r' and so.get('rmR') == 'glass') else 0
            lo, hi, pts = [], [], []
            for i in range(N):
                d = min(L, i * L / (N - 1)); q = edge(d, .97)[k]; y = base + rise + (n - 1) * rise * d / L
                lo.append((q[0], y - drop, q[1])); hi.append((q[0], y + (so.get('bandTop', .9) if rm != 'glass' else .9), q[1])); pts.append((q[0], y + .93, q[1]))
            if rm and rm != 'glass':
                # a solid band (stringer) of real thickness, smooth both faces
                inner = [edge(min(L, i * L / (N - 1)), .97 - .02 / wid)[k] for i in range(N)]
                outer = [edge(min(L, i * L / (N - 1)), .97 + .02 / wid)[k] for i in range(N)]
                p = Part()
                for i in range(N):
                    for (x, z) in (inner[i], outer[i]):
                        p.v += [(x, lo[i][1], z), (x, hi[i][1], z)]
                for i in range(N - 1):
                    a = 4 * i; b = a + 4
                    p.face((a, a + 1, b + 1, b), 0, True); p.face((a + 2, b + 2, b + 3, a + 3), 0, True)
                    p.face((a + 1, a + 3, b + 3, b + 1)); p.face((a, b, b + 2, a + 2))
                p.face((0, 2, 3, 1)); a = 4 * (N - 1); p.face((a, a + 1, a + 3, a + 2))
                add(_fix(p), rm)
                if side in so.get('glassOn', ''):   # glass on top of a low band, up to the handrail
                    ribbon(hi, [(x, y + .9 - so.get('bandTop', .9), z) for x, y, z in hi], 'glass'); add(g_tube(pts, N * 2, .025, 8), 'oak', s=False)
            else: ribbon(lo, hi, 'glass')
            if not so.get('rm') or so.get('cap') or rm == 'glass': add(g_tube(pts, N * 2, .035 if so.get('cap') else .025, 8), 'oak', s=False)
        return
    # ---- solid style: oak-clad steps, a smooth plaster soffit, thick plaster balustrades that roll down at the foot
    for i in range(n):
        top = base + (i + 1) * rise; d0, d1 = dAt(i), dAt(i + 1)
        tm = so.get('treads', ['oak'])[i % len(so.get('treads', ['oak']))]   # tread finishes, cycled (render)
        ki = so.get('oakInset')   # oak blocks only on part of the width; the white steps run on under them (p27)
        if ki is not None and tm == 'oak':
            ol = lambda a, b: [edge(d, ki)[0] for d in samples(a, b, .12)] + [edge(d, kr)[1] for d in samples(a, b, .12)[::-1]]
            add(flat_ext(ol(d0 + .025, d1), top - rise - .03, top - .04), tm, s=False)
            add(flat_ext(ol(d0, d1), top - .04, top), tm, s=False, w=True)
            continue
        add(flat_ext(outl(d0 + .025, d1), top - rise - .03, top - .04), tm, s=False)
        add(flat_ext(outl(d0, d1), top - .04, top), tm, s=False, w=True)
        if ki is not None and i + 1 < n and so['treads'][(i + 1) % len(so['treads'])] == 'oak':
            d2 = dAt(i + 2); ow = lambda a, b: [edge(d, kl)[0] for d in samples(a, b, .12)] + [edge(d, -ki)[1] for d in samples(a, b, .12)[::-1]]
            add(flat_ext(ow(d1, d2), top - .04, top), tm, s=False, w=True); add(flat_ext(ow(d1 + .025, d2), top - rise - .03, top - .04), tm, s=False)
    if so.get('arrive', 0) > base + n * rise:
        a, b = edge(L); ribbon([(a[0], base + n * rise - .05, a[1]), (b[0], base + n * rise - .05, b[1])], [(a[0], so['arrive'], a[1]), (b[0], so['arrive'], b[1])], 'oakD', s=False)
    nose = lambda d: base + rise * (min(n, iAt(max(0, d))) + 1)
    soff = lambda d: max(base - .1, base + rise * (iAt(max(0, d)) - 1) - .04)
    al = samples(0, L)
    ribbon([(edge(d)[0][0], soff(d), edge(d)[0][1]) for d in al], [(edge(d)[1][0], soff(d), edge(d)[1][1]) for d in al], 'wallD', s=False)
    T = .1; kOut = 1 + 2 * T / wid; foot = so.get('foot', .25); straight0 = 'c' not in segs[0]
    for side in 'lr':
        k = 0 if side == 'l' else 1
        if side in rails:
            f0 = -foot if straight0 else 0; ds = samples(f0, L, .05); roll = .55
            def yTop(d):
                h = nose(d) + .9
                if d >= f0 + roll: return h
                u = (d - f0) / roll; H = nose(f0 + roll) + .9 - base; return base + H * math.sqrt(max(0, 1 - (1 - u) * (1 - u)))
            yBot = lambda d: base if d <= 0 else soff(d)
            pin, pout = [edge(d, 1)[k] for d in ds], [edge(d, kOut)[k] for d in ds]
            top, bot = [yTop(d) for d in ds], [yBot(d) for d in ds]
            ribbon([(p[0], bot[i], p[1]) for i, p in enumerate(pin)], [(p[0], top[i], p[1]) for i, p in enumerate(pin)], 'wallD')
            ribbon([(p[0], bot[i], p[1]) for i, p in enumerate(pout)], [(p[0], top[i], p[1]) for i, p in enumerate(pout)], 'wallD')
            ribbon([(p[0], bot[i], p[1]) for i, p in enumerate(pin)], [(p[0], bot[i], p[1]) for i, p in enumerate(pout)], 'wallD', s=False)
            add(g_tube([((pin[i][0] + pout[i][0]) / 2, top[i], (pin[i][1] + pout[i][1]) / 2) for i in range(len(ds))], len(ds) * 2, T / 2, 10), 'wall', s=False)
            e0, e1 = pin[-1], pout[-1]
            ribbon([(e0[0], bot[-1], e0[1]), (e1[0], bot[-1], e1[1])], [(e0[0], top[-1], e0[1]), (e1[0], top[-1], e1[1])], 'wallD', s=False)
        elif side in so.get('wall', ''):
            p = [edge(d)[k] for d in al]
            ribbon([(q[0], soff(al[i]), q[1]) for i, q in enumerate(p)], [(q[0], nose(al[i]) + .04, q[1]) for i, q in enumerate(p)], 'wallD', s=False)
        if side in so.get('slat', ''):
            p = [edge(d, 1 + .03 / wid)[k] for d in al]
            ribbon([(q[0], nose(al[i]) - rise + .01, q[1]) for i, q in enumerate(p)], [(q[0], nose(al[i]) + .95, q[1]) for i, q in enumerate(p)], 'fluteD', s=False)

def _fix(p):
    """recalculate a closed part's face winding so every face points outward"""
    import bmesh
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in p.v]
    for f in p.f:
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.verts.index_update()
    q = Part([tuple(v.co) for v in bm.verts])
    for f, sm in zip(bm.faces, p.sm): q.face([v.index for v in f.verts], 0, sm)
    bm.free(); return q

def facadeWall(outline, hl, xFace, t, m, frame_m='black', show=True):
    """a wall drawn in (z, y) with openings; glazed ones get glass and a frame (show=False: the plate only collides)"""
    outline.holes += [h['p'] for h in hl]
    plate = g_extrude(outline, t).rot_y(-PI / 2).move(xFace, 0, 0)
    if show: add(plate, m)
    else: collide(plate)
    xm = xFace - t / 2
    def flat(shape, depth, mtl): add(g_extrude(shape, depth).rot_y(-PI / 2).move(xm + depth / 2, 0, 0), mtl, s=False)
    for h in hl:
        gl = h.get('glass')
        if gl: add(g_shape(h['p'] if gl is True else gl).rot_y(-PI / 2).move(xm, 0, 0), 'glass')
        if h.get('ring'): zc, yc, rr = h['ring']; add(g_torus(rr, .055, 10, 64).rot_y(PI / 2).move(xm, yc, zc), 'oak', s=False)
        d = (h['p'] if gl is True else gl).data if gl else None
        if not d: continue
        fw = .05
        if d['t'] == 'r':
            fr = hRect(d['z0'], d['z1'], d['y0'], d['y1']); fr.holes.append(hRect(d['z0'] + fw, d['z1'] - fw, d['y0'] + fw, d['y1'] - fw)); flat(fr, .07, frame_m)
            if d['z1'] - d['z0'] > 1.2: box(xm - .03, xm + .03, d['y0'], d['y1'], (d['z0'] + d['z1']) / 2 - .02, (d['z0'] + d['z1']) / 2 + .02, frame_m, s=False)
        elif d['t'] == 'a':
            fr = hArch(d['z0'], d['z1'], d['y0'], d['y1']); fr.holes.append(hArch(d['z0'] + fw, d['z1'] - fw, d['y0'] + fw, d['y1'] - fw)); flat(fr, .07, frame_m)
            r = (d['z1'] - d['z0']) / 2; ys = d['y1'] - r; c = (d['z0'] + d['z1']) / 2
            box(xm - .03, xm + .03, ys - .02, ys + .02, d['z0'], d['z1'], frame_m, s=False)
            box(xm - .03, xm + .03, d['y0'], d['y1'], c - .02, c + .02, frame_m, s=False)
            if r > .6:
                for a in (-50, 50): add(g_box(.06, r, .04).place((xm, ys + math.cos(a * DEG) * r / 2, c + math.sin(a * DEG) * r / 2), (a * DEG, 0, 0)), frame_m, s=False)
        elif d['t'] == 'c': box(xm - .03, xm + .03, d['cy'] - .02, d['cy'] + .02, d['cz'] - d['r'], d['cz'] + d['r'], 'oak', s=False)

# ---------------- small shared builders (old parts.js) ----------------
def cap(pts, y, r=.04, m='wall'): return add(g_tube([(x, y, z) for x, z in pts], max(2, len(pts) * 3), r, 10), m, s=False)
def parapet(x1, z1, x2, z2, y0=None, h=1.0):
    y0 = S.LY if y0 is None else y0; seg(x1, z1, x2, z2, y0, h - .04, 'wall', .08); cap([[x1, z1], [x2, z2]], y0 + h - .04)
def arcGuard(cx, cz, r, a0, a1, y0, h):
    arcW(cx, cz, r, a0, a1, 'wall', y0, h - .05, .1); cap(circP(cx, cz, r, 24, a0, a1) + [[cx + r * math.sin(a1), cz + r * math.cos(a1)]], y0 + h - .05, .05)
def win(x1, z1, x2, z2, sill, head, frame='frameW'):
    LY, LH = S.LY, S.LH
    seg(x1, z1, x2, z2, LY, sill, 'wall', .1); seg(x1, z1, x2, z2, LY + head, LH - head, 'wall', .1)
    seg(x1, z1, x2, z2, LY + sill, head - sill, 'glass', .02)
    dx, dz = x2 - x1, z2 - z1; L = math.hypot(dx, dz); ux, uz = dx / L, dz / L
    for y in (sill, head - .05): seg(x1, z1, x2, z2, LY + y, .05, frame, .07, s=False)
    for t in (0, L - .05): seg(x1 + ux * t, z1 + uz * t, x1 + ux * (t + .05), z1 + uz * (t + .05), LY + sill, head - sill, frame, .07, s=False)
    seg(x1, z1, x2, z2, LY + sill - .03, .03, 'white', .16, s=False)
def mould(x0, x1, y0, y1, z, m='white'):
    for a, b, c, d in [[x0, x1, y0, y0 + .03], [x0, x1, y1 - .03, y1], [x0, x0 + .03, y0, y1], [x1 - .03, x1, y0, y1]]: bx(a, b, c, d, z - .02, z, m, s=False)
def vaultEdges(x0, x1, z0, z1, r):
    for zc, t0 in ((z0 + r, PI / 2), (z1 - r, 0)):
        add(g_cyl(r, r, x1 - x0, 20, True, t0, PI / 2).place(((x0 + x1) / 2, S.LY + S.LH - r, zc), (0, 0, PI / 2)), 'wallD', s=False)
def porthole(x, z, y, r, axis):
    p = g_circle(r, 28)
    if axis == 'z': p.rot_y(PI / 2)
    add(p.move(x, S.LY + y, z), 'frost', s=False)
