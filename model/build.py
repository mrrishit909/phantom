"""PHANTOM kit: a clapperboard slate and a camera dolly rig prop. Deterministic.
Run: Blender -b -P model/build.py   (writes model/source.blend, model/exports/*.glb, model/renders/poster.png)"""
import bpy, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "exports")
os.makedirs(OUT, exist_ok=True)
os.makedirs(os.path.join(HERE, "renders"), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def mat(name, color, metal=0.0, rough=0.5, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m

M = {
    "board": mat("SlateBoard", (0.03, 0.03, 0.03), 0, 0.6),
    "stripe": mat("SlateStripe", (0.9, 0.9, 0.88), 0, 0.5),
    "metal": mat("DollyMetal", (0.5, 0.5, 0.52), 0.8, 0.35),
    "amber": mat("KodakAmber", (0.86, 0.57, 0.24), 0, 0.3, (0.86, 0.57, 0.24), 1.6),
}

def obj(name, mesh_fn, material, loc=(0, 0, 0), parent=None):
    bpy.ops.object.select_all(action="DESELECT")
    mesh_fn()
    o = bpy.context.active_object
    o.name = name
    o.location = loc
    o.data.materials.append(M[material] if isinstance(material, str) else material)
    if parent:
        o.parent = parent
    return o

def empty(name, loc, parent=None):
    e = bpy.data.objects.new(name, None)
    scene.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True

# --- slate: a board plus a hinged clap stick
slate_root = empty("Slate", (0, 0, 0))
board = obj("SlateBoard", lambda: bpy.ops.mesh.primitive_cube_add(size=1), "board", (0, 0, 0), slate_root)
board.scale = (0.6, 0.02, 0.45)
stick = obj("SlateStick", lambda: bpy.ops.mesh.primitive_cube_add(size=1), "stripe", (0, 0.02, 0.24), slate_root)
stick.scale = (0.6, 0.02, 0.06)
stick.rotation_euler = (0, 0, math.radians(8))

# --- dolly rig: two rails plus a camera housing on top
dolly_root = empty("DollyRig", (0, 0, 0))
for sx in (-0.4, 0.4):
    obj("Rail", lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.03, depth=3, rotation=(0, math.pi / 2, 0)), "metal", (0, sx, 0.05), dolly_root)
housing = obj("CameraHousing", lambda: bpy.ops.mesh.primitive_cube_add(size=1), "metal", (0, 0, 0.3), dolly_root)
housing.scale = (0.5, 0.3, 0.3)
lens = obj("CameraLens", lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.1, depth=0.2, rotation=(math.pi / 2, 0, 0)), "amber", (0.3, 0, 0.3), dolly_root)
smooth(lens)

def hide(o):
    o.hide_render = True
    for c in o.children: hide(c)
bpy.ops.object.camera_add(location=(2.2, -2.4, 1.6)); cam_o = bpy.context.active_object
cam_o.name = "PosterCam"; scene.camera = cam_o; cam_o.data.lens = 40
cam_o.rotation_euler = (1.15, 0, 0.62)
for name, loc, e, col in (("Key", (-2, -3, 3), 1000, (0.86, 0.57, 0.24)), ("Rim", (3, 2, 2), 700, (0.72, 0.72, 0.68)), ("Fill", (0, -1, -1), 200, (0.63, 0.1, 0.09))):
    bpy.ops.object.light_add(type="POINT", location=loc); l = bpy.context.active_object
    l.name = name; l.data.energy = e; l.data.color = col
world = bpy.data.worlds.new("CinemaBlack"); scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.004, 0.004, 0.004, 1)
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.filepath = os.path.join(HERE, "renders", "poster.png")

def export(name, parents):
    bpy.ops.object.select_all(action="DESELECT")
    def pick(o):
        o.select_set(True)
        for c in o.children: pick(c)
    for p in parents: pick(p)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name), export_format="GLB", use_selection=True,
                              export_apply=True, export_yup=True, export_cameras=False, export_lights=False)

export("slate.glb", [slate_root])
export("dolly-rig.glb", [dolly_root])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "source.blend"))
try:
    bpy.ops.render.render(write_still=True)
except Exception as e:
    print("poster render failed:", e)
print("BUILD OK")
