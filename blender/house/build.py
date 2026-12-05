# Build House MsChi in Blender, light-bake it and export the app's models.
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b -P blender/house/build.py -- [--groups G,M] [--samples 512 --size 2048] [--nobake]
#
# For each group: public/models/<group>.glb (meshes merged per material, UV0 the material texture in metres, UV1 the
# light map; invisible collision pieces named 'col|<w|s|ws>|<n>') and public/models/lm-<group>.jpg (the baked light,
# halved and sRGB-encoded; the app draws the house unlit with the map times 2 pi).
# The whole house is always built (in a fixed order: the plants share one seeded random sequence) and the baked facade
# (public/models/facade.glb) is brought in, so a floor is lit as it sits in the house; only --groups (default: all)
# are baked and exported.
import bpy, bmesh, json, math, os, sys, importlib
import numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import PARTS, COL, LIGHTS, MATS, LV, HERE

ROOT = os.path.dirname(os.path.dirname(HERE))
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt, i = {}, 0
while i < len(args):
    k = args[i].lstrip('-')
    if i + 1 < len(args) and not args[i + 1].startswith('--'): opt[k] = args[i + 1]; i += 2
    else: opt[k] = True; i += 1
BUILDERS = {'shell': 'shell', 'G': 'ground', 'M': 'mezzanine', 'F2': 'floor2', 'F3': 'floor3', 'F4': 'floor4', 'R': 'floor4', 'gnd': 'outside'}   # group -> module, in build order
GROUPS = opt['groups'].split(',') if 'groups' in opt else list(BUILDERS)
SIZE, SAMPLES = int(opt.get('size', 2048)), int(opt.get('samples', 512))
SCALE = .5
MODS = [BUILDERS[g] for g in GROUPS]
GROUPS = [g for g in BUILDERS if BUILDERS[g] in MODS]   # a module may build more than one group (floor4: F4 and the roof)

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
for m in dict.fromkeys(BUILDERS.values()): importlib.import_module(m).build()

# ---------------- materials ----------------
def lin(h):
    c = [int(h[k:k + 2], 16) / 255 for k in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]

_imgs = {}
def tex_image(name, tint):
    """the texture, multiplied by the material colour when that is not white (glTF has one factor; keep it simple)"""
    key = (name, tint)
    if key in _imgs: return _imgs[key]
    src = bpy.data.images.load(os.path.join(HERE, 'tex', name + '.png'))
    if tint.lower() != '#ffffff':
        w, h = src.size; px = np.array(src.pixels[:], np.float32).reshape(h, w, 4)
        t = [int(tint[k:k + 2], 16) / 255 for k in (1, 3, 5)]
        px[..., :3] *= t                                  # in display space, as the canvas colour times the texture
        img = bpy.data.images.new(f'{name}_{tint[1:]}', w, h, alpha=True); img.pixels.foreach_set(px.ravel())
        img.filepath_raw = os.path.join(ROOT, 'blender', 'out', f'{name}_{tint[1:]}.png'); img.file_format = 'PNG'
        os.makedirs(os.path.dirname(img.filepath_raw), exist_ok=True); img.save()
    else: img = src
    _imgs[key] = img; return img

def alpha_image(name, tint):
    """an RGBA texture: the material colour, alpha from the app's alpha map (white = solid)"""
    src = bpy.data.images.load(os.path.join(HERE, 'tex', name + '.png')); w, h = src.size
    px = np.array(src.pixels[:], np.float32).reshape(h, w, 4); a = px[..., 0].copy()
    px[..., :3] = [int(tint[k:k + 2], 16) / 255 for k in (1, 3, 5)]; px[..., 3] = a
    img = bpy.data.images.new(f'{name}_a', w, h, alpha=True); img.pixels.foreach_set(px.ravel())
    img.filepath_raw = os.path.join(ROOT, 'blender', 'out', f'{name}_a.png'); img.file_format = 'PNG'
    os.makedirs(os.path.dirname(img.filepath_raw), exist_ok=True); img.save(); return img

def make_mat(name):
    d = MATS[name]; m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*lin(d['color']), 1)
    bsdf.inputs['Roughness'].default_value = d.get('roughness', .85); bsdf.inputs['Metallic'].default_value = d.get('metalness', 0)
    if d.get('map'):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = tex_image(d['map']['name'], d['color'])
        nt.links.new(t.outputs['Color'], bsdf.inputs['Base Color'])
    if d.get('alphaMap'):                                # see-through mesh (gate): colour + cut-out in one RGBA, clipped at .5
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = alpha_image(d['alphaMap']['name'], d['color'])
        r = nt.nodes.new('ShaderNodeMath'); r.operation = 'ROUND'
        nt.links.new(t.outputs['Color'], bsdf.inputs['Base Color']); nt.links.new(t.outputs['Alpha'], r.inputs[0]); nt.links.new(r.outputs[0], bsdf.inputs['Alpha'])
    if d.get('transparent'):
        bsdf.inputs['Alpha'].default_value = d.get('opacity', 1)
        for a, v in (('surface_render_method', 'BLENDED'), ('blend_method', 'BLEND')):
            try: setattr(m, a, v)
            except Exception: pass
    if d['type'] == 'MeshBasicMaterial':                 # lamps and LED strips glow
        bsdf.inputs['Emission Color'].default_value = (*lin(d['color']), 1); bsdf.inputs['Emission Strength'].default_value = 3
    elif d.get('emissive') and d.get('emissiveIntensity') and d['emissive'] != '#000000':
        bsdf.inputs['Emission Color'].default_value = (*lin(d['emissive']), 1); bsdf.inputs['Emission Strength'].default_value = d['emissiveIntensity']
    m.use_backface_culling = not d.get('double')
    return m

def tile(name):
    d = MATS[name]; r = (d.get('map') or d.get('alphaMap') or {}).get('repeat') or [1, 1]
    return 1 / max(r[0], 1e-3)

# ---------------- meshes: code (x, y, z) -> Blender (x, -z, y) ----------------
def mesh_from(parts, name, uv_tile=1.0):
    vs, fs = [], []
    for p in parts:
        n = len(vs); vs += p.v; fs += [tuple(i + n for i in f) for f in p.f]
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x, -z, y) for x, y, z in vs], [], fs)
    uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.z), abs(poly.normal.y)   # in code axes: x, y (up), z
        for li in poly.loop_indices:
            x, y, z = vs[me.loops[li].vertex_index]
            if ny >= nx and ny >= nz: u, v = x, z
            elif nx >= nz: u, v = z, y
            else: u, v = x, y
            uv.data[li].uv = (u / uv_tile, v / uv_tile)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(40))
    return me

objs = {}     # group -> [render objects]
cols = {}     # group -> [collision objects]
for g in BUILDERS:
    coll = bpy.data.collections.new(g); scn.collection.children.link(coll)
    for mname, parts in PARTS.get(g, {}).items():
        ob = bpy.data.objects.new(f'{g}|{mname}', mesh_from(parts, f'{g}|{mname}', tile(mname)))
        ob.data.materials.append(bpy.data.materials.get(mname) or make_mat(mname)); coll.objects.link(ob); objs.setdefault(g, []).append(ob)
    for n, (fl, p) in enumerate(COL.get(g, [])):
        me = bpy.data.meshes.new(f'col{n}'); me.from_pydata([(x, -z, y) for x, y, z in p.v], [], p.f)
        ob = bpy.data.objects.new(f'col|{fl}|{n}', me); ob['col'] = fl; coll.objects.link(ob); ob.hide_render = True
        for v in ('camera', 'diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow'): setattr(ob, 'visible_' + v, False)   # never in the bake's way
        cols.setdefault(g, []).append(ob)
    if g in GROUPS: print(g, len(objs.get(g, [])), 'materials,', len(cols.get(g, [])), 'collision pieces,', sum(len(o.data.polygons) for o in objs.get(g, [])), 'faces')

# ---------------- the baked facade (blender/facade.py), as a plain plaster occluder ----------------
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'public', 'models', 'facade.glb'))
occ = bpy.data.materials.new('occl'); occ.use_nodes = True; occ.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.85, .84, .82, 1)
for o in set(bpy.data.objects) - before:
    if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(occ)

# ---------------- light: sun and sky as in the app, the lamps ----------------
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 2.6; sun.angle = math.radians(2); sun.color = (1, .95, .88)
so = bpy.data.objects.new('sun', sun); scn.collection.objects.link(so)
so.rotation_euler = Vector((30, -14.35, 27)).to_track_quat('Z', 'Y').to_euler()
wd = bpy.data.worlds.new('sky'); scn.world = wd; wd.use_nodes = True
wd.node_tree.nodes['Background'].inputs['Color'].default_value = (.72, .76, .84, 1)
wd.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0
def light(p, kind, power, color):
    x, y, z = p
    d = bpy.data.lights.new('lamp', 'AREA' if kind == 'down' else 'POINT'); d.energy = power
    if kind == 'down': d.shape = 'DISK'; d.size = .12
    else: d.shadow_soft_size = .05
    d.color = tuple(.4 * int(color[k:k + 2], 16) / 255 + .6 for k in (1, 3, 5))   # the renders' light is near neutral
    ob = bpy.data.objects.new(d.name, d); scn.collection.objects.link(ob); ob.location = (x, -z, y)
for l in LIGHTS: light(l['p'], l['kind'], l['power'], l['color'])

# ---------------- light maps ----------------
scn.render.engine = 'CYCLES'; scn.cycles.samples = SAMPLES
scn.cycles.sample_clamp_indirect = 3   # rare bright indirect paths left blotches the denoiser smeared over the walls
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences; prefs.compute_device_type = 'METAL'; prefs.get_devices()
    for dv in prefs.devices: dv.use = True
    scn.cycles.device = 'GPU'
except Exception as e: print('GPU off:', e)
scn.render.bake.margin = 8

def denoise(img):
    tmp = os.path.join(ROOT, 'blender', 'out'); os.makedirs(tmp, exist_ok=True)
    src = os.path.join(tmp, img.name + '.exr'); img.filepath_raw = src; img.file_format = 'OPEN_EXR'; img.save()
    if not scn.camera:
        scn.camera = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scn.collection.objects.link(scn.camera); scn.camera.location = (0, 0, -100)
    ng = bpy.data.node_groups.new('dn', 'CompositorNodeTree'); scn.compositing_node_group = ng
    ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    i = ng.nodes.new('CompositorNodeImage'); i.image = bpy.data.images.load(src)
    d = ng.nodes.new('CompositorNodeDenoise'); d.inputs['Quality'].default_value = 'High'; o = ng.nodes.new('NodeGroupOutput')
    ng.links.new(i.outputs['Image'], d.inputs['Image']); ng.links.new(d.outputs['Image'], o.inputs[0])
    r = scn.render; keep = scn.cycles.samples; scn.cycles.samples = 1
    r.resolution_x = r.resolution_y = SIZE; r.resolution_percentage = 100
    r.image_settings.file_format = 'OPEN_EXR'; r.filepath = os.path.join(tmp, img.name + '_dn.exr')
    bpy.ops.render.render(write_still=True); scn.cycles.samples = keep
    return np.array(bpy.data.images.load(r.filepath).pixels[:], dtype=np.float32).reshape(SIZE, SIZE, 4)

def lit(o): return not MATS[o.name.split('|')[1]].get('transparent')

for g in GROUPS:
    SIZE = {'gnd': 256, 'R': 1024}.get(g, int(opt.get('size', 2048)))   # small groups get small maps
    targets = [o for o in objs.get(g, []) if lit(o)]
    for o in scn.objects: o.select_set(False)
    for o in targets:
        o.select_set(True); o.data.uv_layers.new(name='lm'); o.data.uv_layers.active = o.data.uv_layers['lm']
    bpy.context.view_layer.objects.active = targets[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.002, scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=.002)
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in targets: o.data.uv_layers.active = o.data.uv_layers['UVMap']
    if not opt.get('nobake'):
        img = bpy.data.images.new('lm_' + g, SIZE, SIZE, float_buffer=True)
        for o in targets:
            m = o.data.materials[0]; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; t.name = 'bake'; m.node_tree.nodes.active = t
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True, uv_layer='lm')
        for o in targets: nt = o.data.materials[0].node_tree; nt.nodes.remove(nt.nodes['bake'])
        px = denoise(img)
        c = np.clip(px[..., :3] * SCALE, 0, 1)
        c = np.where(c <= .0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - .055)
        out = bpy.data.images.new('out_' + g, SIZE, SIZE)
        out.pixels.foreach_set(np.concatenate([c, np.ones((SIZE, SIZE, 1), np.float32)], axis=2).ravel())
        out.filepath_raw = os.path.join(ROOT, 'public', 'models', f'lm-{g}.jpg'); out.file_format = 'JPEG'
        scn.render.image_settings.file_format = 'JPEG'; scn.render.image_settings.quality = 90; out.save()

    # ---------------- export ----------------
    for o in scn.objects: o.select_set(False)
    for o in objs.get(g, []) + cols.get(g, []): o.select_set(True)
    fp = os.path.join(ROOT, 'public', 'models', f'{g}.glb')
    bpy.ops.export_scene.gltf(filepath=fp, use_selection=True, export_format='GLB', export_materials='EXPORT', export_extras=True,
                              export_texcoords=True, export_normals=True, export_apply=True, export_image_format='AUTO',
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_draco_position_quantization=14,
                              export_draco_normal_quantization=10, export_draco_texcoord_quantization=12)
    print('wrote', fp, os.path.getsize(fp) // 1024, 'KB')
