import bpy, math, sys
from pathlib import Path
out=Path(sys.argv[-1])
def reset():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
def mat(name, rgb, metallic=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb,1)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*rgb,1)
    shader.inputs['Metallic'].default_value=metallic
    return m
def cube(name, loc, dims, material, bevel=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=bpy.context.object
    o.name=name
    o.dimensions=dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material)
    mod=o.modifiers.new("Rounded edges","BEVEL")
    mod.width=bevel
    mod.segments=2
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o
def export(name):
    bpy.ops.export_scene.gltf(filepath=str(out/f'{name}.glb'), export_format='GLB')
reset()
stone=mat('Granite',(.26,.20,.15))
cap=mat('Carved stone',(.34,.27,.19))
cube('Floor',(0,0,-.12),(7,16,.24),stone)
for side in (-1,1):
    for row in range(4):
        x,y=side*2.55,6-row*3.4
        cube(f'Base {side} {row}',(x,y,.19),(.86,.86,.38),cap)
        cube(f'Column {side} {row}',(x,y,1.86),(.58,.58,3.01),stone,.065)
        for j,z in enumerate((.42,.55,3.15,3.33,3.49)):
            cube(f'Moulding {side} {row} {j}',(x,y,z),(.70,.70,.12),cap,.025)
    cube(f'Long lintel {side}',(side*2.55,.75,3.75),(.77,12.8,.4),stone)
for row in range(4):
    cube(f'Cross beam {row}',(0,6-row*3.4,3.98),(6.3,.82,.36),cap)
export("mandapam-blockout")
reset()
red=mat('Kumkum paper',(.34,.035,.027))
paper=mat('Ivory insert',(.80,.65,.41))
gold=mat('Antique gold',(.67,.44,.13),.5)
cube('Invitation insert',(0,0,0),(.32,.22,.006),paper,.003)
left=cube('Left flap',(-.08,0,.006),(.16,.22,.005),red,.002)
right=cube('Right flap',(.08,0,.006),(.16,.22,.005),red,.002)
for o,x in [(left,-.16),(right,.16)]:
    bpy.context.scene.cursor.location=(x,0,.006)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.029,depth=.006,location=(0,0,.014))
seal=bpy.context.object
seal.name='Removable wax seal'
seal.data.materials.append(gold)
export("pathirikai-prop")
