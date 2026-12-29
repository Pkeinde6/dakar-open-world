# Supercar de la version Godot -> web : meme forme, moins de triangles, textures 512, Draco. blender -b --factory-startup -P tools/supercar-web.py -- in.glb out.glb triangles apercu.png
import bpy, sys, math
from mathutils import Vector
src, dst, cible, vue = sys.argv[sys.argv.index('--') + 1:]; cible = int(cible)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(); bpy.ops.import_scene.gltf(filepath=src)
ms = [o for o in bpy.data.objects if o.type == 'MESH']
for o in bpy.data.objects: o.select_set(o in ms)
bpy.context.view_layer.objects.active = ms[0]; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
def compte(o): o.data.calc_loop_triangles(); return len(o.data.loop_triangles)
aire = {}
for o in ms:
    for p in o.data.polygons:
        m = o.data.materials[p.material_index] if o.data.materials else None
        if m: aire[m.name] = aire.get(m.name, 0) + p.area
tot = sum(map(compte, ms)); print('AVANT', tot, {k: round(v, 1) for k, v in sorted(aire.items(), key=lambda e: -e[1])})
def noeud(m): return next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if m.use_nodes else None
def image(e, prof=0):
    if not e.is_linked or prof > 5: return None
    n = e.links[0].from_node
    if n.type == 'TEX_IMAGE': return n.image
    for i in n.inputs:
        r = image(i, prof + 1)
        if r: return r
for m in list(bpy.data.materials):
    b = noeud(m)
    if not b: continue
    for nom in ('Normal', 'Roughness', 'Metallic', 'Coat Weight', 'Coat Roughness', 'Coat Normal', 'Alpha'):
        e = b.inputs.get(nom)
        if e and e.is_linked and not (nom == 'Alpha' and aire.get(m.name, 0) < .6):
            v = {'Roughness': .45, 'Metallic': .3}.get(nom); m.node_tree.links.remove(e.links[0])
            if v is not None: e.default_value = v
    for e in b.inputs: # seules la couleur, la lumiere et la transparence gardent une image
        if e.is_linked and e.name not in ('Base Color', 'Emission Color', 'Alpha'): print('COUPE', m.name, e.name); m.node_tree.links.remove(e.links[0])
    im = image(b.inputs['Base Color'])
    if im: # image illisible a l export : une couleur unie la remplace
        if m.name == 'tex_carbon_fiber': m.node_tree.links.remove(b.inputs['Base Color'].links[0]); b.inputs['Base Color'].default_value = (.018, .019, .021, 1); b.inputs['Roughness'].default_value = .28; im = None
    if im:
        try: im.filepath_raw = bpy.app.tempdir + 'essai.png'; im.file_format = 'PNG'; im.save(); im.pack()
        except Exception as x:
            print('IMAGE ILLISIBLE', m.name, im.name, im.size[:], im.channels, x); m.node_tree.links.remove(b.inputs['Base Color'].links[0]); b.inputs['Base Color'].default_value = (.03, .03, .032, 1) if 'tire' in m.name else (.12, .12, .13, 1); im = None
    if im:
        if aire.get(m.name, 0) < .25 and not m.name.startswith('peinture'): # petite piece : couleur moyenne, pas d image
            px = im.pixels[:] if im.size[0] * im.size[1] <= 1 << 20 else (im.scale(256, 256) or im.pixels[:]); n = len(px) // 4; c = [sum(px[i::4]) / n for i in range(3)]; m.node_tree.links.remove(b.inputs['Base Color'].links[0]); b.inputs['Base Color'].default_value = (*c, 1)
        else:
            t = 1024 if m.name.startswith('peinture') else 512
            if max(im.size) > t: im.scale(t, t); im.pack()
    e = b.inputs['Emission Color']
    if e.is_linked:
        i2 = image(e)
        if i2 and max(i2.size) > 512: i2.scale(512, 512); i2.pack()
# couleurs portees par les sommets : une matiere par couleur (4 au plus), la plus etendue de la laque reste la peinture
def lie(m): b = noeud(m); return bool(b and image(b.inputs['Base Color']))
G = {}; F = []
for o in ms:
    ca = o.data.color_attributes; ca = ca[0] if len(ca) else None
    if not ca: continue
    for p in o.data.polygons:
        m = o.data.materials[p.material_index]
        if not m or lie(m) or m.name.startswith('tex_'): continue
        L = [ca.data[i if ca.domain == 'CORNER' else o.data.loops[i].vertex_index].color for i in p.loop_indices]; c = tuple(round(sum(x[i] for x in L) / len(L), 2) for i in range(3))
        d = G.setdefault(m.name, {}); d[c] = d.get(c, 0) + p.area; F.append((o, p, m.name, c))
choix = {}
for n, d in G.items():
    T = []
    for c, a in sorted(d.items(), key=lambda e: -e[1]):
        t = next((t for t in T if sum((x - y) ** 2 for x, y in zip(t[0], c)) < .012), None)
        if t: t[1] += a
        else: T.append([c, a])
    T.sort(key=lambda t: -t[1]); T = T[:4]; base = bpy.data.materials[n]; M = []
    for i, (c, a) in enumerate(T):
        q = base if i == 0 else base.copy(); q.name = n if i == 0 else f'{n}_t{i}'; b = noeud(q)
        for l in list(b.inputs['Base Color'].links): q.node_tree.links.remove(l)
        b.inputs['Base Color'].default_value = (*c, 1); M.append(q)
    choix[n] = (T, M); print('TEINTES', n, [(t[0], round(t[1], 1)) for t in T])
for o, p, n, c in F:
    T, M = choix[n]; i = min(range(len(T)), key=lambda k: sum((x - y) ** 2 for x, y in zip(T[k][0], c)))
    if i:
        q = M[i]; k = o.data.materials.find(q.name)
        if k < 0: o.data.materials.append(q); k = len(o.data.materials) - 1
        p.material_index = k
# le carbone de la premiere devient une laque noire unie : le dessin de course se voit mieux
for m in list(bpy.data.materials):
    if m.name in ('peinture_Carbon_R', 'peinture_Carbon_M'):
        b = noeud(m)
        for l in list(b.inputs['Base Color'].links): m.node_tree.links.remove(l)
        b.inputs['Base Color'].default_value = (.006, .0065, .008, 1)
    if m.name == 'laque':
        for k, c in {'r8': (.74, .085, .006), 'mustang': (.008, .05, .34), 'svj': (.17, .025, .72), 'corvette': (.52, .012, .007)}.items():
            if k in src: noeud(m).inputs['Base Color'].default_value = (*c, 1)
    if m.name == 'laque' or m.name.startswith('peinture'): m.name = 'Peinture_' + m.name
for o in ms:
    n = compte(o); k = cible / tot
    if n < 200: continue
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, k); d.use_collapse_triangulate = True; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='d')
print('APRES', sum(map(compte, ms)))
for o in ms:
    me = o.data
    while len(me.uv_layers) > 1: me.uv_layers.remove(me.uv_layers[-1])
    if not me.uv_layers: me.uv_layers.new(name='UVMap')
    U = me.uv_layers.new(name='course').data; me.uv_layers[0].active_render = True
    if not U: continue
    U = me.uv_layers['course'].data
    for p in me.polygons:
        n = p.normal; x, y, z = n.x, n.z, -n.y; D = []
        for i in p.loop_indices:
            v = me.vertices[me.loops[i].vertex_index].co; X, Y, Z = v.x, v.z, -v.y
            if abs(x) > .52 and abs(x) >= y * .9: D.append(((2.6 - Z if x > 0 else Z + 2.6) / 5.2, (0 if x > 0 else .3125) + min(max(1.625 - Y, 0) / 5.2, .311)))
            elif y > .35: D.append(((2.6 - Z) / 5.2, .625 + min(max((.975 - X) / 5.2, .0015), .3735)))
            else: D.append((.5, .9995))
        for i, (u, w) in zip(p.loop_indices, D): U[i].uv = (u, 1 - w)
for o in list(bpy.data.objects):
    if o.type != 'MESH': bpy.data.objects.remove(o)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', use_selection=True, export_yup=True, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_image_format='WEBP', export_image_quality=82, export_animations=False, export_vertex_color='NONE')
