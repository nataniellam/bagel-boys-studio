"""Puts the pages together from src/. Run: python3 build.py   (add --assets after a model, room or voice file changes, --dishes after a dish photo changes, --photos after a photo changes)

src/shared/  the characters: outfits, colours, poses, smoke, keys, talking. Every page gets the same copy.
src/video/   the video studio only.
src/posters/ the poster maker only.
The code goes inside each page, not in a separate file, because the pages must also work when opened by double click,
and browsers block separate code files then. Edit src/, never the script inside a built page."""
import base64, glob, hashlib, json, os, re, subprocess, sys, tempfile
os.chdir(os.path.dirname(os.path.abspath(__file__)))

STAMPED = ('assets/dishes-inline.js', 'studio.css', 'posters.css', 'outfits.js', 'lines.js')      # linked with a code of their contents, so a new page never uses an old saved copy
SHARED = ['shared/' + os.path.basename(f) for f in sorted(glob.glob('src/shared/*.js'))]
PAGES = {'index.html': ('src/video/page.html', [
    'shared/1-items.js',
    'shared/2-talking.js',
    'video/1-voice.js',
    'shared/3-character.js',
    'shared/4-boys.js',
    'video/2-timeline-data.js',
    'shared/5-smoke-and-keys.js',
    'shared/7-keeping.js',
    'video/3-panels.js',
    'video/4-camera.js',
    'video/5-stage.js',
    'shared/8-video.js',
    'video/6-save-video.js',
    'video/7-projects.js',
    'shared/6-load.js',
    'video/8-start.js',
]),
    'posters.html': ('src/posters/page.html', SHARED + ['posters/' + os.path.basename(f) for f in sorted(glob.glob('src/posters/*.js'))]),
    'checks/shared.html': ('checks/shared-page.html', SHARED + ['../checks/shared-page.js'])}      # proves the shared part works without the video studio


def b64(path, kind):
    return "data:%s;base64,%s" % (kind, base64.b64encode(open(path, 'rb').read()).decode())


def assets():
    """The models, rooms and voices as scripts, for a page opened by double click."""
    files = re.findall(r"^\s*\{id: '(\w+)',.*?file: '(assets/[^']+\.glb)'", open('outfits.js').read(), re.M)
    glb = {i: b64(f, 'model/gltf-binary') for i, f in files}
    first, rest = files[:2], files[2:]
    with open('assets/models-inline.js', 'w') as o:
        o.write("window.BOYS={%s};\n" % ','.join("%d:'%s'" % (n + 1, glb[i]) for n, (i, _) in enumerate(first)))
        o.writelines("window.BOYS.%s='%s';\n" % (i, glb[i]) for i, _ in rest)
    rooms = {os.path.basename(f)[6:-4]: b64(f, 'model/gltf-binary') for f in sorted(glob.glob('assets/scene-*.glb'))}
    open('assets/scenes-inline.js', 'w').write('window.SETS = {%s};\n' % ', '.join("%s: '%s'" % x for x in rooms.items()))
    voices = {os.path.basename(f)[:-4]: b64(f, 'audio/mpeg') for f in sorted(glob.glob('assets/voice/*.mp3'))}
    open('assets/voice-inline.js', 'w').write('window.VOICES = ' + json.dumps(voices) + ';\n')
    print('packed', len(files), 'models,', len(rooms), 'rooms,', len(voices), 'voices')


def dishes():
    """The dish photos for the poster maker, for the same reason. The file name is the dish's id in src/posters/1-menu.js."""
    photos = {'dish-' + os.path.basename(f)[:-5]: b64(f, 'image/webp') for f in sorted(glob.glob('assets/dishes/*.webp'))}
    open('assets/dishes-inline.js', 'w').write('window.DISHES = ' + json.dumps(photos) + ';\n'); print('packed', len(photos), 'dish photos')


def photos():
    """The crew, shop and food photos, for the same reason. Their names are in PHOTOS in src/posters/2-photos.js."""
    found = {'photo-' + os.path.basename(f)[:-5]: b64(f, 'image/webp') for f in sorted(glob.glob('assets/photos/*.webp'))}
    open('assets/photos-inline.js', 'w').write('window.PHOTOS = ' + json.dumps(found) + ';\n'); print('packed', len(found), 'photos')


def build(out, page, parts):
    code = ''.join(open('src/' + p).read() for p in parts)
    with tempfile.NamedTemporaryFile('w', suffix='.mjs', delete=False) as f:
        f.write(code)
    ok = subprocess.run(['node', '--check', f.name], capture_output=True, text=True); os.unlink(f.name)
    if ok.returncode:
        sys.exit(out + ' was not built, the code has a mistake:\n' + ok.stderr)
    html = open(page).read(); assert html.count('/* CODE */\n') == 1; html = html.replace('/* CODE */\n', code)
    for f in STAMPED:
        v = hashlib.md5(open(f, 'rb').read()).hexdigest()[:8]
        html = re.sub(r'((?:href|src)=")' + re.escape(f) + r'(?:\?v=\w+)?"', r'\g<1>' + f + '?v=' + v + '"', html)
    open(out, 'w').write(html); print('built', out)


if '--assets' in sys.argv:
    assets()
if '--dishes' in sys.argv:
    dishes()
if '--photos' in sys.argv:
    photos()
for out, (page, parts) in PAGES.items():
    build(out, page, parts)
