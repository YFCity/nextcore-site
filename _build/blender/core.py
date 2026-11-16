# NextCore "Core": the hero object of the 2026-11-15 redesign (round 2).
# A glazed-ceramic sphere cut into seven bands. Closed, a single terracotta
# meridian runs top to bottom and the cut edges glow as hairlines. Scrolling
# opens it: the bands lift apart and turn at different rates (the meridian
# breaks into offset dashes, like a combination lock), and the glowing core
# inside comes into view. Floats over paper; only the contact shadow is
# rendered (shadow catcher + transparent film), so the page paper shows through.
#
#   Blender -b -P core.py -- --out /tmp/nc-core --res 1600 --samples 96 --frames 60 [--only 0]
# Writes <out>/000.png ... RGBA. Cycles, AgX. Tested on Blender 5.2 (Mac Studio).
import bpy, bmesh, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(n, d): return argv[argv.index(n) + 1] if n in argv else d
OUT = arg("--out", "/tmp/nc-core"); RES = int(arg("--res", "1600")); SAMPLES = int(arg("--samples", "96"))
FRAMES = int(arg("--frames", "60")); ONLY = arg("--only", None)
os.makedirs(OUT, exist_ok=True)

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
sc.cycles.max_bounces = 10; sc.cycles.transmission_bounces = 10
sc.render.resolution_x = sc.render.resolution_y = RES
sc.render.film_transparent = True
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = 0.15
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"

def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)

# World: warm paper light, gives the glaze something to reflect
w = bpy.data.worlds.new("W"); sc.world = w
try: w.use_nodes = True
except Exception: pass
bg = w.node_tree.nodes.get("Background") or w.node_tree.nodes.new("ShaderNodeBackground")
bg.inputs[0].default_value = lin("#EFE8DE"); bg.inputs[1].default_value = 0.55

def mat(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    return m, m.node_tree.nodes["Principled BSDF"]

m_cer, b = mat("Keramik")
b.inputs["Base Color"].default_value = lin("#F3EEE7"); b.inputs["Roughness"].default_value = 0.22
b.inputs["Coat Weight"].default_value = 0.6; b.inputs["Coat Roughness"].default_value = 0.04
m_in, b = mat("Innen"); b.inputs["Base Color"].default_value = lin("#3B302A"); b.inputs["Roughness"].default_value = 0.42
m_glow, b_glow = mat("Glut")
b_glow.inputs["Base Color"].default_value = lin(arg("--glowbase", "#5E200E")); b_glow.inputs["Roughness"].default_value = 0.85; b_glow.inputs["Emission Color"].default_value = lin(arg("--glow", "#B63E18"))
b_glow.inputs["Emission Strength"].default_value = 4
m_alu, b = mat("Alu")
b.inputs["Base Color"].default_value = lin("#CFC6BB"); b.inputs["Metallic"].default_value = 1; b.inputs["Roughness"].default_value = 0.26
b.inputs["Anisotropic"].default_value = 0.5
m_ink, b = mat("Tinte"); b.inputs["Base Color"].default_value = lin("#2A2420"); b.inputs["Roughness"].default_value = 0.35
m_core, b_core = mat("Kern")
b_core.inputs["Base Color"].default_value = lin("#C9542E"); b_core.inputs["Emission Color"].default_value = lin("#D45A2E")
b_core.inputs["Emission Strength"].default_value = 3
m_glass, b = mat("Glas")
b.inputs["Base Color"].default_value = lin("#FBF4EC"); b.inputs["Transmission Weight"].default_value = 1
b.inputs["Roughness"].default_value = 0.02; b.inputs["IOR"].default_value = 1.45

R = 1.0; CZ = 1.78                       # sphere radius, centre height (floats above the paper)
CUTS = [-1.0, -0.76, -0.45, -0.15, 0.15, 0.45, 0.76, 1.0]
SHELL = 0.055

def band(z0, z1, i):
    me = bpy.data.meshes.new(f"band{i}"); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=256, v_segments=128, radius=R)
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    if z1 < R - 1e-6:
        r = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, z1), plane_no=(0, 0, 1), clear_outer=True)
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    if z0 > -R + 1e-6:
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, z0), plane_no=(0, 0, 1), clear_inner=True)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(f"band{i}", me); bpy.context.collection.objects.link(o)
    me.materials.append(m_alu if i == 3 else m_cer); me.materials.append(m_glow); me.materials.append(m_in)
    sol = o.modifiers.new("s", "SOLIDIFY"); sol.thickness = SHELL; sol.offset = -1; sol.use_rim = True
    sol.material_offset = 2; sol.material_offset_rim = 1
    bev = o.modifiers.new("b", "BEVEL"); bev.width = 0.006; bev.segments = 2; bev.limit_method = "ANGLE"
    # meridian: a raised terracotta hairline along the band's surface at angle 0
    cu = bpy.data.curves.new(f"mer{i}", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0075; cu.bevel_resolution = 3
    sp = cu.splines.new("POLY"); n = 40; sp.points.add(n - 1)
    za, zb = z0 + 0.025, z1 - 0.025
    for k in range(n):
        z = za + (zb - za) * k / (n - 1); rr = math.sqrt(max(0, R * R - z * z)) + 0.004
        sp.points[k].co = (0, -rr, z, 1)
    mo = bpy.data.objects.new(f"mer{i}", cu); bpy.context.collection.objects.link(mo); cu.materials.append(m_glow); mo.parent = o
    if i == 3:  # the aluminium equator band carries watch-like ticks (show its rotation)
        for k in range(72):
            a = k / 72 * math.tau
            if abs(a) < 0.05: continue
            bpy.ops.mesh.primitive_cube_add(size=1, location=(math.sin(a) * (R + 0.002), -math.cos(a) * (R + 0.002), 0))
            t = bpy.context.object; t.rotation_euler[2] = a
            long = k % 6 == 0
            t.scale = (0.006, 0.004, 0.13 if long else 0.06); t.data.materials.append(m_ink if not long else m_glow); t.parent = o
    return o

bands = [band(CUTS[i], CUTS[i + 1], i) for i in range(7)]

# the core inside: glowing sphere in a clear glass shell, with one aluminium orbit ring
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=0.34, location=(0, 0, CZ)); core = bpy.context.object
bpy.ops.object.shade_smooth(); core.data.materials.append(m_core)
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=0.52, location=(0, 0, CZ)); gl = bpy.context.object
bpy.ops.object.shade_smooth(); gl.data.materials.append(m_glass)
bpy.ops.mesh.primitive_torus_add(major_radius=0.68, minor_radius=0.012, major_segments=192, minor_segments=16, location=(0, 0, CZ), rotation=(math.radians(72), 0, math.radians(20)))
ring = bpy.context.object; bpy.ops.object.shade_smooth(); ring.data.materials.append(m_alu)
# outer halo: a thin aluminium gyro ring with one terracotta bead, always visible
bpy.ops.mesh.primitive_torus_add(major_radius=1.36, minor_radius=0.009, major_segments=256, minor_segments=16, location=(0, 0, 0))
halo = bpy.context.object; bpy.ops.object.shade_smooth(); halo.data.materials.append(m_alu)
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.032, location=(1.36, 0, 0)); bead = bpy.context.object
bpy.ops.object.shade_smooth(); bead.data.materials.append(m_glow); bead.parent = halo
halo_tilt = bpy.data.objects.new("halo_tilt", None); bpy.context.collection.objects.link(halo_tilt)
halo_tilt.location = (0, 0, CZ); halo_tilt.rotation_euler = (math.radians(74), math.radians(-12), math.radians(-28)); halo.parent = halo_tilt

# paper floor = shadow catcher only
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); floor = bpy.context.object; floor.is_shadow_catcher = True

def area(name, loc, size, energy, color, shape="SQUARE", size_y=None, target=(0, 0, CZ)):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.color = lin(color)[:3]; ld.size = size
    if size_y: ld.shape = "RECTANGLE"; ld.size_y = size_y
    lo = bpy.data.objects.new(name, ld); bpy.context.collection.objects.link(lo); lo.location = loc
    lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); lo.visible_camera = False
    return lo
area("key", (-4.2, -3.6, 6.0), 4.5, 1500, "#FFF4E8")
area("fill", (4.8, -4.2, 2.6), 5.0, 380, "#F4EEF0")
area("rim", (1.5, 5.0, 4.6), 3.0, 900, "#FFE6D2")
area("strip", (0.6, -2.2, 6.4), 7.0, 420, "#FFFFFF", size_y=0.7)

cd = bpy.data.cameras.new("K"); cd.lens = 72; cd.sensor_width = 36
cam = bpy.data.objects.new("K", cd); bpy.context.collection.objects.link(cam); sc.camera = cam
cam.location = (0.0, -9.6, 3.3)
cam.rotation_euler = (Vector((0, 0, 1.62)) - cam.location).to_track_quat("-Z", "Y").to_euler()
cd.dof.use_dof = True; cd.dof.focus_distance = (Vector((0, 0, CZ)) - cam.location).length - 0.6; cd.dof.aperture_fstop = 5.6

def ease(t): return 1 - (1 - t) ** 3 if t < 1 else 1
def smooth(t): return t * t * (3 - 2 * t)
SPIN = [-58, 36, -24, 0, 30, -44, 64]     # degrees each band turns by the end
SPREAD = 0.19                              # gap per band at full open

for f in range(FRAMES):
    if ONLY is not None and f != int(ONLY): continue
    t = f / (FRAMES - 1); e = smooth(t)
    base = -22 + 34 * e                    # the whole object turns a little, so the light travels over the glaze
    for i, o in enumerate(bands):
        o.location = (0, 0, CZ + (i - 3) * SPREAD * e)
        o.rotation_euler = (0, 0, math.radians(base + SPIN[i] * e))
    halo.rotation_euler = (0, 0, math.radians(-40 + 210 * e)); halo_tilt.rotation_euler[0] = math.radians(74 - 8 * e)
    ring.rotation_euler = (math.radians(72 - 18 * e), 0, math.radians(20 + 140 * e))
    b_glow.inputs["Emission Strength"].default_value = float(arg("--g0", "1.2")) + float(arg("--g1", "1.2")) * e
    b_core.inputs["Emission Strength"].default_value = 2 + 16 * e
    sc.render.filepath = os.path.join(OUT, f"{f:03d}.png")
    bpy.ops.render.render(write_still=True)
    print("FRAME", f, flush=True)
print("OK")
