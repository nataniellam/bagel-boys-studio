// What the studio loads when it opens. To add an outfit or a set of actions for good:
//   1. put its .glb in the assets folder
//   2. add a line to FILES below
// The studio reads the part names inside the file. bagelboy_cap, bagelboy_shoe_L/_R, bagelboy_sock_L/_R, bagelboy_chain and
// bagelboy_cigarette join the slots that exist; any other bagelboy_ name (bagelboy_jacket, bagelboy_glasses) makes a new slot.
// Every animation in the file joins the action list.
window.STUDIO = {
  FILES: [
    {id: 'one', name: 'Bagel Boy', file: 'assets/bagel-boy.glb'},
    {id: 'two', name: 'Bagel Boy 2', file: 'assets/bagel-boy-2.glb'},
    {id: 'skater', name: 'Skater', file: 'assets/skater.glb'},
    {id: 'baker', name: 'Baker', file: 'assets/baker.glb'},
    {id: 'dragon', name: 'Goat', file: 'assets/dragon.glb'},
    {id: 'patchwork', name: 'Patchwork', file: 'assets/patchwork.glb'},
    // {id: 'varsity', name: 'Varsity jacket', file: 'assets/varsity.glb'},
  ],
  // Item names. Without one, an item takes the name of its file.
  ITEMS: {'skin/one': 'Golden', 'skin/two': 'Dark', 'cap/one': 'Forwards', 'cap/two': 'Backwards', 'shoe/one': 'Low-top', 'shoe/two': 'Shell toe', 'chain/two': 'Bead chain', 'cigarette/one': 'Lit', 'cap/skater': 'Beanie', 'shorts/skater': 'Cut-offs', 'keys/skater': 'On the belt', 'bands/skater': 'Skater', 'skateboard/skater': 'Under arm', 'cap/baker': 'Bandana', 'shorts/baker': 'Rolled jeans', 'apron/baker': 'Half apron', 'tattoo/baker': 'Back and sleeves', 'jacket/dragon': 'Goat jacket', 'shorts/dragon': 'Cuffed trousers', 'cap/patchwork': 'Bucket hat', 'scarf/patchwork': 'Fringed scarf', 'shorts/patchwork': 'Patched crops', 'shoe/patchwork': 'Canvas'},
  HIDE: ['cigarette/two', 'sock/two'],                    // the same as the first one
  // Slots in order. paint = the items that offer colours, and which part of their picture a colour replaces: vivid, grey, gold, white, wool, denim, navy, blot, wash or silk. own = the original colour. turn = which side its picture shows, degrees. under = pulled in to fit below those slots. behind = always drawn behind that slot, up to this many metres. swaps = putting one on takes these off. hidden = not drawn above this height (m) under that slot.
  SLOTS: {
    skin: {label: 'Bagel'},
    tattoo: {label: 'Tattoos', none: true},                  // paint over his skin, not a mesh
    cap: {label: 'Headwear', none: true, paint: {one: 'grey', two: 'grey', skater: 'wool', baker: 'blot'}, own: {one: '#4a484a', two: '#4a484a', skater: '#74664c', baker: '#faf0d8'}, turn: {baker: -70}},
    chain: {label: 'Chain', none: true, swaps: ['scarf'], paint: {two: 'gold'}, own: '#f0ba26'},
    scarf: {label: 'Scarf', none: true, swaps: ['jacket', 'chain']},
    jacket: {label: 'Jacket', none: true, swaps: ['apron', 'scarf'], paint: {dragon: 'silk'}, own: '#2c2b2e'},
    shorts: {under: {skater: ['apron', 'jacket'], baker: ['apron', 'jacket'], dragon: ['jacket', 'apron'], patchwork: ['jacket', 'apron']}, behind: {jacket: .14}, hidden: {jacket: .45}, label: 'Shorts and trousers', none: true, paint: {skater: 'denim', baker: 'wash', dragon: 'silk'}, own: {skater: '#7e6844', baker: '#464446', dragon: '#2c2b2e'}},
    keys: {label: 'Keys', none: true, needs: 'shorts', fits: ['skater'], not: ['apron', 'jacket']},      // needs = only while something is worn in that slot, fits = only with these items there, not = never together with those slots. A piece with a `hang` note from Blender swings by itself
    apron: {label: 'Apron', none: true, swaps: ['jacket'], paint: {baker: 'navy'}, own: '#3e4660'},
    bands: {label: 'Wristbands', none: true},
    shoe: {label: 'Sneakers', paint: {one: 'vivid', two: 'grey'}, own: {one: '#de241a', two: '#444445'}},
    sock: {label: 'Socks', paint: {one: 'white'}, own: '#f6f4ef', single: true},
    skateboard: {label: 'Skateboard', none: true},
    cigarette: {label: 'Cigarette', none: true},
  },
  // The same piece used a second way
  VARIANTS: [{slot: 'skateboard', of: 'skater', id: 'skater-ground', name: 'On the ground', ground: true}],
  // How he carries the skateboard. held = metres and degrees from his body; ground = where it lands beside him; bend = degrees added to the left arm;
  // free = actions that need his left hand, so he crouches to put the board down first and picks it up after (clips made in Blender by scripts/skater_carry.py);
  // timing = seconds into those clips when the hand opens and closes; ground must match GROUND in that script
  CARRY: {held: {at: [0.4595, 0.0728, 0.0169], turn: [29.3, -41, -84.3]}, ground: {at: [.62, .076, .06], turn: [0, 8, 0]}, bend: {upperarm: [19.6, 22.1, 13.7], forearm: [11.1, -7.7, -6.1], hand: [14.8, 2.7, -23.7], thumb1: [17.4, 1.8, -56], thumb2: [-14, 1.8, 34.6], thumb3: [4.5, -3.2, -12.9], index1: [10, -2.5, -0.9], index2: [-7.6, 1.5, 0.7], index3: [30.1, -6.8, -1], middle1: [5, 0.1, -1], middle2: [34.5, -3.1, -7.5], middle3: [27.3, -1.8, -5.7], pinky1: [1, 0.1, -0.2], pinky2: [39.6, -3.1, -8.4], pinky3: [27.3, -2, -5.2]}, free: ['wave', 'point', 'thumbs_up', 'shrug', 'celebrate'], clips: {board_down: 'down', board_up: 'up'}, timing: {open: 21 / 24, opened: 24 / 24, on: 17 / 24, closed: 20 / 24, thumbOff: [27 / 24, 33 / 24], thumbOn: [8 / 24, 14 / 24]}, wide: {idle: 5, talk: 5, impatient: 5, idle_look: 5, smoke: 5, surprised: 5, walk: 17, wave: 5, point: 5, thumbs_up: 5, shrug: 5, celebrate: 5}},
  COLOURS: {Red: '#de241a', Orange: '#f07a1c', Gold: '#f0ba26', Green: '#2f7d4f', Blue: '#2f62c4', White: '#f2f0ea', Charcoal: '#444445'},
  LOOKS: [
    {name: 'Bagel Boy', set: {skin: 'one', cap: 'one', chain: null, shoe: 'one', sock: 'one', cigarette: 'one'}, paint: {}, back: '#d1ddd3'},
    {name: 'Bagel Boy 2', set: {skin: 'two', cap: 'two', chain: 'two', shoe: 'two', sock: 'one', cigarette: 'one'}, paint: {}, back: '#d1ddd3'},
    {name: 'Skater', set: {skin: 'one', cap: 'skater', chain: null, shorts: 'skater', keys: 'skater', bands: 'skater', shoe: 'one', sock: 'one', skateboard: 'skater', cigarette: 'one'}, paint: {}, back: '#d1ddd3'},
    {name: 'Baker', set: {skin: 'one', tattoo: null, cap: 'baker', chain: null, shorts: 'baker', apron: 'baker', shoe: 'one', sock: 'one', cigarette: 'one'}, paint: {}, back: '#d1ddd3'},
    {name: 'Goat', set: {skin: 'one', tattoo: null, cap: null, chain: null, jacket: 'dragon', shorts: 'dragon', apron: null, shoe: 'one', sock: 'one', cigarette: 'one'}, paint: {}, back: '#d1ddd3'},
    {name: 'Patchwork', set: {skin: 'two', tattoo: null, cap: 'patchwork', chain: null, scarf: 'patchwork', jacket: null, shorts: 'patchwork', apron: null, shoe: 'patchwork', sock: 'one', cigarette: 'one'}, paint: {}, back: '#d1ddd3'},
  ],
  ACTIONS: {idle: 'Idle', idle_look: 'Look round', walk: 'Walk', smoke: 'Smoke', talk: 'Talk', wave: 'Wave', point: 'Point', thumbs_up: 'Thumbs up', shrug: 'Shrug', surprised: 'Surprised', impatient: 'Impatient', celebrate: 'Celebrate'},
  LOOPS: ['idle', 'walk', 'talk', 'impatient'],
};
