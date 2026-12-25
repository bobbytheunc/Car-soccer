# Usage: blender --background assets/car.blend --python scripts/export_glb.py -- public/models/car.glb
import sys
import bpy

out = sys.argv[sys.argv.index("--") + 1]
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True)
