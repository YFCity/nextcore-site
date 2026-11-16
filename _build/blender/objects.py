# NextCore round 3: one small object per service and per system, same studio as
# the Core (glazed ceramic, satin aluminium, deep terracotta hairlines, paper
# shadow only). Each object sweeps from -55 to +55 degrees: 24 frames, so
# the page can scrub the turn with scroll.
#
#   Blender -b -P objects.py -- --out /tmp/nc-obj --res 360 --samples 48 [--only s1,y3] [--frames 24] [--still 0]
# Writes <out>/<name>/000.png ... RGBA.
import bpy, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(n, d): return argv[argv.index(n) + 1] if n in argv else d
OUT = arg("--out", "/tmp/nc-obj"); RES = int(arg("--res", "400")); SAMPLES = int(arg("--samples", "48"))
FRAMES = int(arg("--frames", "24")); ONLY = arg("--only", None); STILL = arg("--still", None)

def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)

def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    try:
        prefs.compute_device_type = "METAL"; prefs.get_devices()
        for d in prefs.devices: d.use = True
        sc.cycles.device = "GPU"
    except Exception: pass
    sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.render.resolution_x = sc.render.resolution_y = RES
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = 0.15
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    w = bpy.data.worlds.new("W"); sc.world = w
    try: w.use_nodes = True
    except Exception: pass
    bg = w.node_tree.nodes.get("Background") or w.node_tree.nodes.new("ShaderNodeBackground")
    bg.inputs[0].default_value = lin("#EFE8DE"); bg.inputs[1].default_value = 0.55
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); bpy.context.object.is_shadow_catcher = True
    def area(name, loc, size, energy, color, size_y=None, target=(0, 0, 0.8)):
        ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.color = lin(color)[:3]; ld.size = size
        if size_y: ld.shape = "RECTANGLE"; ld.size_y = size_y
        lo = bpy.data.objects.new(name, ld); bpy.context.collection.objects.link(lo); lo.location = loc
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); lo.visible_camera = False
    area("key", (-4.2, -3.6, 6.0), 4.5, 1300, "#FFF4E8")
    area("fill", (4.8, -4.2, 2.6), 5.0, 330, "#F4EEF0")
    area("rim", (1.5, 5.0, 4.6), 3.0, 800, "#FFE6D2")
    area("strip", (0.6, -2.2, 6.4), 7.0, 380, "#FFFFFF", size_y=0.7)
    cd = bpy.data.cameras.new("K"); cd.lens = 98
    cam = bpy.data.objects.new("K", cd); bpy.context.collection.objects.link(cam); sc.camera = cam
    cam.location = (0, -7.6, 3.3); cam.rotation_euler = (Vector((0, 0, 0.86)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    return sc

def mats():
    def mat(name):
        m = bpy.data.materials.new(name)
        try: m.use_nodes = True
        except Exception: pass
        return m, m.node_tree.nodes["Principled BSDF"]
    M = {}
    M["cer"], b = mat("Keramik"); b.inputs["Base Color"].default_value = lin("#F3EEE7"); b.inputs["Roughness"].default_value = 0.22
    b.inputs["Coat Weight"].default_value = 0.6; b.inputs["Coat Roughness"].default_value = 0.04
    M["alu"], b = mat("Alu"); b.inputs["Base Color"].default_value = lin("#CFC6BB"); b.inputs["Metallic"].default_value = 1; b.inputs["Roughness"].default_value = 0.26
    b.inputs["Anisotropic"].default_value = 0.5
    M["glow"], b = mat("Glut"); b.inputs["Base Color"].default_value = lin("#5E200E"); b.inputs["Roughness"].default_value = 0.85
    b.inputs["Emission Color"].default_value = lin("#B63E18"); b.inputs["Emission Strength"].default_value = 2.0
    M["ink"], b = mat("Tinte"); b.inputs["Base Color"].default_value = lin("#2A2420"); b.inputs["Roughness"].default_value = 0.35
    M["cu"], b = mat("Kupfer"); b.inputs["Base Color"].default_value = lin("#B5653F"); b.inputs["Metallic"].default_value = 1; b.inputs["Roughness"].default_value = 0.3
    return M

def smooth(o, bevel=0.0, seg=3):
    if bevel:
        m = o.modifiers.new("b", "BEVEL"); m.width = bevel; m.segments = seg; m.limit_method = "ANGLE"
    for p in o.data.polygons: p.use_smooth = True
    return o

def add(kind, M, mat, **kw):
    getattr(bpy.ops.mesh, "primitive_" + kind + "_add")(**kw); o = bpy.context.object; o.data.materials.append(M[mat]); return o

def ring_curve(M, mat, r, z, depth=0.008, arc=1.0, start=0.0, n=128):
    cu = bpy.data.curves.new("c", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = depth; cu.bevel_resolution = 3
    sp = cu.splines.new("POLY"); sp.points.add(n - 1)
    for i in range(n):
        a = start + arc * math.tau * i / (n - 1); sp.points[i].co = (math.cos(a) * r, math.sin(a) * r, z, 1)
    o = bpy.data.objects.new("c", cu); bpy.context.collection.objects.link(o); cu.materials.append(M[mat]); return o

def line_curve(M, mat, pts, depth=0.008):
    cu = bpy.data.curves.new("l", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = depth; cu.bevel_resolution = 3
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
    o = bpy.data.objects.new("l", cu); bpy.context.collection.objects.link(o); cu.materials.append(M[mat]); return o

# ---- the objects. Each returns the list of parts; all get parented to a pivot that turns.
def s1(M):  # AI agent build: a ceramic block split by a glowing seam, an aluminium key plate on its face
    a = smooth(add("cube", M, "cer", size=1, location=(0, 0, 0.62)), 0.06); a.scale = (1.0, 1.0, 0.56)
    b = smooth(add("cube", M, "cer", size=1, location=(0, 0, 1.22)), 0.06); b.scale = (1.0, 1.0, 0.56)
    seam = smooth(add("cube", M, "glow", size=1, location=(0, 0, 0.92))); seam.scale = (0.94, 0.94, 0.03)
    plate = smooth(add("cube", M, "alu", size=1, location=(0, -0.505, 1.22)), 0.02); plate.scale = (0.46, 0.03, 0.3)
    slot = smooth(add("cube", M, "glow", size=1, location=(0, -0.525, 1.22))); slot.scale = (0.28, 0.01, 0.025)
    return [a, b, seam, plate, slot]

def s2(M):  # Workflow automation: three interlocked rings around a ceramic bead
    parts = [smooth(add("uv_sphere", M, "cer", radius=0.26, location=(0, 0, 0.95), segments=64, ring_count=32))]
    for i, (rx, ry, mat) in enumerate([(90, 0, "alu"), (90, 60, "cer"), (90, 120, "alu")]):
        t = smooth(add("torus", M, mat, major_radius=0.72, minor_radius=0.05 if mat == "cer" else 0.035, major_segments=160, minor_segments=24, location=(0, 0, 0.95), rotation=(math.radians(rx), 0, math.radians(ry))))
        parts.append(t)
    bead = smooth(add("uv_sphere", M, "glow", radius=0.06, location=(0.72, 0, 0.95), segments=32, ring_count=16)); parts.append(bead)
    return parts

def s3(M):  # Operation & maintenance: a ceramic dial with a knurled aluminium ring and a terracotta index
    base = smooth(add("cylinder", M, "cer", radius=0.8, depth=0.36, vertices=128, location=(0, 0, 0.3)), 0.05)
    knob = smooth(add("cylinder", M, "cer", radius=0.46, depth=0.42, vertices=128, location=(0, 0, 0.66)), 0.05)
    ring = smooth(add("cylinder", M, "alu", radius=0.5, depth=0.16, vertices=128, location=(0, 0, 0.6)), 0.01)
    parts = [base, knob, ring]
    for k in range(48):
        a = k / 48 * math.tau
        t = add("cube", M, "glow" if k % 12 == 0 else "ink", size=1, location=(math.cos(a) * 0.7, math.sin(a) * 0.7, 0.485)); t.rotation_euler[2] = a
        t.scale = (0.11 if k % 12 == 0 else 0.07, 0.008, 0.006); parts.append(t)
    idx = add("cube", M, "glow", size=1, location=(0, -0.3, 0.875)); idx.scale = (0.025, 0.24, 0.006); parts.append(idx)
    return parts

def y1(M):  # Enquiry & qualification: a ceramic funnel with a glowing ring where enquiries are sorted
    bpy.ops.mesh.primitive_cone_add(vertices=128, radius1=0.18, radius2=0.78, depth=1.0, location=(0, 0, 0.95)); f = bpy.context.object
    f.data.materials.append(M["cer"]); sol = f.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.05; smooth(f, 0.01)
    stem = smooth(add("cylinder", M, "alu", radius=0.18, depth=0.36, vertices=96, location=(0, 0, 0.27)), 0.01)
    r = ring_curve(M, "glow", 0.47, 0.98, depth=0.016)
    return [f, stem, r]

def y2(M):  # Customer support: a ceramic capsule with an aluminium band and a glowing signal dot
    c = smooth(add("uv_sphere", M, "cer", radius=0.42, location=(0, 0, 0.95), segments=96, ring_count=48)); c.scale = (1, 1, 1.75)
    band = smooth(add("cylinder", M, "alu", radius=0.432, depth=0.14, vertices=128, location=(0, 0, 0.95)), 0.01)
    dot = smooth(add("uv_sphere", M, "glow", radius=0.05, location=(0, -0.43, 1.28), segments=32, ring_count=16))
    arcs = [ring_curve(M, "glow", 0.44 + 0.0, 1.5 + 0.07 * i, depth=0.006, arc=0.18, start=-math.pi / 2 - 0.55) for i in range(0)]
    return [c, band, dot] + arcs

def y3(M):  # Content production line: three offset ceramic slabs, one source becoming several formats
    parts = []
    for i in range(3):
        s = smooth(add("cube", M, "cer", size=1, location=(0.12 * (i - 1), 0.0, 0.3 + i * 0.32)), 0.04); s.scale = (1.3 - i * 0.18, 0.9 - i * 0.12, 0.2)
        s.rotation_euler[2] = math.radians(-14 * i); parts.append(s)
        e = add("cube", M, "glow", size=1, location=(0.12 * (i - 1), 0, 0.3 + i * 0.32 - 0.1)); e.scale = ((1.3 - i * 0.18) * 0.98, (0.9 - i * 0.12) * 0.98, 0.012)
        e.rotation_euler[2] = math.radians(-14 * i); parts.append(e)
    return parts

def y4(M):  # Document generation: a standing ceramic tablet with engraved lines and an aluminium clip
    t = smooth(add("cube", M, "cer", size=1, location=(0, 0, 0.95)), 0.04); t.scale = (0.9, 0.12, 1.25)
    parts = [t]
    for i, w in enumerate([0.6, 0.66, 0.5, 0.64, 0.4]):
        l = add("cube", M, "glow" if i == 0 else "ink", size=1, location=(-0.06 + (0.66 - w) * -0.5 + 0.05, -0.062, 1.3 - i * 0.16)); l.scale = (w, 0.006, 0.022 if i else 0.04)
        parts.append(l)
    clip = smooth(add("cube", M, "alu", size=1, location=(0, 0, 1.6)), 0.02); clip.scale = (0.36, 0.2, 0.08)
    return parts + [clip]

def y5(M):  # Research & reporting: three ceramic columns on an aluminium base, the tallest capped in terracotta
    base = smooth(add("cube", M, "alu", size=1, location=(0, 0, 0.08)), 0.02); base.scale = (1.4, 0.7, 0.12)
    parts = [base]
    for i, h in enumerate([0.6, 1.0, 1.45]):
        x = -0.42 + i * 0.42
        c = smooth(add("cylinder", M, "cer", radius=0.15, depth=h, vertices=96, location=(x, 0, 0.14 + h / 2)), 0.03); parts.append(c)
        if i == 2: parts.append(smooth(add("cylinder", M, "glow", radius=0.152, depth=0.03, vertices=96, location=(x, 0, 0.14 + h - 0.05))))
    parts.append(line_curve(M, "glow", [(-0.42, -0.2, 0.86), (0, -0.2, 1.26), (0.42, -0.2, 1.71)], depth=0.008))
    return parts

def y6(M):  # Internal workflow orchestration: a ceramic ring carrying three aluminium nodes, linked by a glowing path
    t = smooth(add("torus", M, "cer", major_radius=0.68, minor_radius=0.12, major_segments=160, minor_segments=32, location=(0, 0, 0.95), rotation=(math.radians(62), 0, 0)))
    parts = [t]
    rot = t.rotation_euler.to_matrix()
    pts = []
    for k in range(3):
        a = k / 3 * math.tau + 0.4
        p = rot @ Vector((math.cos(a) * 0.68, math.sin(a) * 0.68, 0)) + Vector((0, 0, 0.95))
        n = smooth(add("uv_sphere", M, "alu", radius=0.13, location=tuple(p), segments=48, ring_count=24))
        parts.append(n); pts.append(tuple(p))
    parts.append(line_curve(M, "glow", pts + [pts[0]], depth=0.012))
    parts.append(smooth(add("uv_sphere", M, "glow", radius=0.07, location=(0, 0, 0.95), segments=32, ring_count=16)))
    return parts

OBJS = {"s1": s1, "s2": s2, "s3": s3, "y1": y1, "y2": y2, "y3": y3, "y4": y4, "y5": y5, "y6": y6}
names = ONLY.split(",") if ONLY else list(OBJS)
for name in names:
    sc = scene(); M = mats()
    pivot = bpy.data.objects.new("pivot", None); bpy.context.collection.objects.link(pivot)
    for p in OBJS[name](M):
        if p.parent is None: p.parent = pivot
    os.makedirs(os.path.join(OUT, name), exist_ok=True)
    from bpy_extras.object_utils import world_to_camera_view
    fp = world_to_camera_view(sc, sc.camera, Vector((0, 0, 0)))
    print("FLOOR", name, round(fp.x, 4), round(1 - fp.y, 4), flush=True)
    rng = [int(STILL)] if STILL is not None else range(FRAMES)
    for f in rng:
        pivot.rotation_euler = (0, 0, math.radians(-55 + 110 * f / (FRAMES - 1)))   # a sweep, not a full turn: the face never goes edge-on
        sc.render.filepath = os.path.join(OUT, name, f"{f:03d}.png")
        bpy.ops.render.render(write_still=True)
    print("DONE", name, flush=True)
print("OK")
