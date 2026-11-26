"""Build the game's map.json from an OpenStreetMap extract (ODbL)."""
import xml.etree.ElementTree as ET, json, math, sys
src, old, out = sys.argv[1:4]  # OSM extract, previous map.json (for points of interest), output
LAT0, LON0, HALF = 38.8815, -94.8205, 900.0
KX, KZ = 111320 * math.cos(math.radians(LAT0)), -111020.0
r = ET.parse(src).getroot()
def proj(lat, lon): return ((lon - LON0) * KX, (lat - LAT0) * KZ)
nodes, ntags = {}, {}
for n in r.iter('node'):
    nodes[n.get('id')] = proj(float(n.get('lat')), float(n.get('lon')))
    t = {x.get('k'): x.get('v') for x in n.iter('tag')}
    if t: ntags[n.get('id')] = t
ways = {}
for w in r.iter('way'):
    ways[w.get('id')] = ([x.get('ref') for x in w.iter('nd')], {x.get('k'): x.get('v') for x in w.iter('tag')})
R = lambda p: [round(p[0], 1), round(p[1], 1)]
inb = lambda p, m=0: abs(p[0]) <= HALF + m and abs(p[1]) <= HALF + m
def clip(a, b):
    t0, t1 = 0.0, 1.0
    dx, dz = b[0] - a[0], b[1] - a[1]
    for p, q in ((-dx, a[0] + HALF), (dx, HALF - a[0]), (-dz, a[1] + HALF), (dz, HALF - a[1])):
        if p == 0:
            if q < 0: return None
        else:
            t = q / p
            if p < 0:
                if t > t1: return None
                t0 = max(t0, t)
            else:
                if t < t0: return None
                t1 = min(t1, t)
    return (a[0] + dx * t0, a[1] + dz * t0), (a[0] + dx * t1, a[1] + dz * t1)
def clip_line(pts):
    runs, cur = [], []
    for a, b in zip(pts, pts[1:]):
        c = clip(a, b)
        if not c:
            if len(cur) > 1: runs.append(cur)
            cur = []; continue
        if not cur or cur[-1] != c[0]:
            if len(cur) > 1: runs.append(cur)
            cur = [c[0]]
        cur.append(c[1])
    if len(cur) > 1: runs.append(cur)
    return runs
def num(v):
    try: return float(str(v).split()[0].replace('m', ''))
    except Exception: return None
def area(p): return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2
def cen(p): return (sum(x for x, _ in p) / len(p), sum(z for _, z in p) / len(p))
DRIVE = {'residential', 'service', 'secondary', 'primary', 'tertiary', 'primary_link', 'secondary_link', 'tertiary_link', 'unclassified', 'trunk', 'trunk_link', 'living_street'}
WALK = {'footway', 'pedestrian', 'path', 'cycleway', 'steps'}
roads, paths, buildings, land, rails, water, barriers, props, crossings = [], [], [], [], [], [], [], [], []
roadnodes = set()
def add_building(pts, t):
    if len(pts) < 4: return
    if pts[0] == pts[-1]: pts = pts[:-1]
    if len(pts) < 3 or not inb(cen(pts)) or area(pts) < 6: return
    b = {'points': [R(p) for p in pts] + [R(pts[0])], 'name': t.get('name', ''), 'kind': t.get('building', 'yes')}
    h, lv = num(t.get('height')), num(t.get('building:levels'))
    if h: b['height'] = round(h, 1)
    if lv: b['levels'] = lv
    for k in ('amenity', 'shop', 'office', 'religion'):
        if k in t: b['use'] = t[k]; break
    if t.get('addr:housenumber'): b['no'] = t['addr:housenumber']
    buildings.append(b)
LAND = {('amenity', 'parking'): 'parking', ('leisure', 'park'): 'park', ('leisure', 'pitch'): 'pitch', ('landuse', 'grass'): 'grass', ('natural', 'water'): 'water',
        ('natural', 'scrub'): 'scrub', ('natural', 'wood'): 'wood', ('leisure', 'playground'): 'playground', ('landuse', 'flowerbed'): 'flowerbed', ('leisure', 'swimming_pool'): 'water',
        ('landuse', 'cemetery'): 'grass', ('leisure', 'garden'): 'park', ('highway', 'pedestrian'): 'plaza'}
for wid, (refs, t) in ways.items():
    pts = [nodes[x] for x in refs if x in nodes]
    if len(pts) < 2: continue
    if 'building' in t and t['building'] not in ('roof',): add_building(pts, t); continue
    hw = t.get('highway')
    closed = refs[0] == refs[-1] and len(refs) > 3
    lk = next((v for (k, val), v in LAND.items() if t.get(k) == val), None)
    if lk and closed and (hw != 'pedestrian' or t.get('area') == 'yes'):
        if inb(cen(pts), 60): land.append({'kind': lk, 'points': [R(p) for p in pts]})
        continue
    if hw in DRIVE and t.get('area') != 'yes' and t.get('service') not in ('parking_aisle', 'driveway') or (hw == 'service' and t.get('service') == 'parking_aisle' and False):
        for run in clip_line(pts):
            o = {'name': t.get('name') or ('Alley' if t.get('service') == 'alley' else 'Access road'), 'kind': hw, 'points': [R(p) for p in run], 'osmId': int(wid)}
            if num(t.get('lanes')): o['lanes'] = int(num(t['lanes']))
            if t.get('oneway') in ('yes', '1', 'true'): o['oneway'] = 1
            elif t.get('oneway') == '-1': o['oneway'] = -1
            if num(t.get('maxspeed')): o['mph'] = int(num(t['maxspeed']))
            roads.append(o)
        roadnodes.update(refs)
    elif hw == 'service':
        for run in clip_line(pts): paths.append({'kind': 'drive', 'points': [R(p) for p in run]})
    elif hw in WALK:
        for run in clip_line(pts): paths.append({'kind': 'steps' if hw == 'steps' else 'walk', 'points': [R(p) for p in run]})
    elif t.get('railway') == 'rail':
        for run in clip_line(pts): rails.append([R(p) for p in run])
    elif t.get('waterway') in ('stream', 'drain', 'river'):
        for run in clip_line(pts): water.append([R(p) for p in run])
    elif t.get('barrier') in ('wall', 'retaining_wall', 'fence', 'hedge'):
        for run in clip_line(pts): barriers.append({'kind': {'retaining_wall': 'wall'}.get(t['barrier'], t['barrier']), 'points': [R(p) for p in run]})
for rel in r.iter('relation'):
    t = {x.get('k'): x.get('v') for x in rel.iter('tag')}
    if t.get('type') == 'multipolygon' and 'building' in t:
        for m in rel.iter('member'):
            if m.get('role') == 'outer' and m.get('ref') in ways:
                add_building([nodes[x] for x in ways[m.get('ref')][0] if x in nodes], t)
PROP = {('natural', 'tree'): 'tree', ('highway', 'street_lamp'): 'lamp', ('highway', 'traffic_signals'): 'signal', ('highway', 'stop'): 'stop', ('emergency', 'fire_hydrant'): 'hydrant',
        ('amenity', 'bench'): 'bench', ('man_made', 'flagpole'): 'flag', ('barrier', 'bollard'): 'bollard', ('amenity', 'waste_basket'): 'bin', ('highway', 'bus_stop'): 'bus',
        ('man_made', 'street_cabinet'): 'cabinet', ('amenity', 'fountain'): 'fountain', ('railway', 'level_crossing'): 'railx'}
for nid, t in ntags.items():
    p = nodes[nid]
    if not inb(p): continue
    kind = next((v for (k, val), v in PROP.items() if t.get(k) == val), None)
    if kind: props.append({'t': kind, 'x': round(p[0], 1), 'z': round(p[1], 1)})
    if t.get('highway') == 'crossing' and nid in roadnodes and t.get('crossing') not in ('unmarked', 'no'):
        crossings.append(R(p))
oldd = json.load(open(old))
data = {'meta': {'source': 'OpenStreetMap contributors', 'license': 'ODbL 1.0', 'origin': {'lat': LAT0, 'lon': LON0}, 'extentMetres': 1800, 'version': 2},
        'roads': roads, 'paths': paths, 'buildings': buildings, 'pois': oldd['pois'], 'land': land, 'rails': rails, 'water': water,
        'barriers': barriers, 'props': props, 'crossings': crossings}
json.dump(data, open(out, 'w'), separators=(',', ':'))
import collections
print({k: len(v) for k, v in data.items() if isinstance(v, list)}, collections.Counter(p['t'] for p in props))
for p in oldd['pois']:
    best = min(buildings, key=lambda b: math.dist(cen(b['points']), (p['x'], p['z'])))
    print(p['name'], '->', best['name'] or best['kind'], round(math.dist(cen(best['points']), (p['x'], p['z']))), len(best['points']), best.get('height'), best.get('levels'))
