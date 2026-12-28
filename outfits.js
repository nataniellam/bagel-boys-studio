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
    // {id: 'jacket', name: 'Varsity jacket', file: 'assets/jacket.glb'},
  ],
  // Item names. Without one, an item takes the name of its file.
  ITEMS: {'skin/one': 'Golden', 'skin/two': 'Dark', 'cap/one': 'Forwards', 'cap/two': 'Backwards', 'shoe/one': 'Low-top', 'shoe/two': 'Shell toe', 'chain/two': 'Bead chain', 'cigarette/one': 'Lit'},
  HIDE: ['cigarette/two', 'sock/two'],                    // the same as the first one
  // Slots in order. paint = the items that offer colours, and which part of their picture a colour replaces: vivid, grey, gold or white. own = the original colour.
  SLOTS: {
    skin: {label: 'Bagel'},
    cap: {label: 'Cap', none: true, paint: {one: 'grey', two: 'grey'}, own: '#4a484a'},
    chain: {label: 'Chain', none: true, paint: {two: 'gold'}, own: '#f0ba26'},
    shoe: {label: 'Sneakers', paint: {one: 'vivid', two: 'grey'}, own: {one: '#de241a', two: '#444445'}},
    sock: {label: 'Socks', paint: {one: 'white'}, own: '#f6f4ef', single: true},
    cigarette: {label: 'Cigarette', none: true},
  },
  COLOURS: {Red: '#de241a', Orange: '#f07a1c', Gold: '#f0ba26', Green: '#2f7d4f', Blue: '#2f62c4', White: '#f2f0ea', Charcoal: '#444445'},
  LOOKS: [
    {name: 'Bagel Boy', set: {skin: 'one', cap: 'one', chain: null, shoe: 'one', sock: 'one', cigarette: 'one'}, paint: {}, back: '#f7be1f'},
    {name: 'Bagel Boy 2', set: {skin: 'two', cap: 'two', chain: 'two', shoe: 'two', sock: 'one', cigarette: 'one'}, paint: {}, back: '#f0392b'},
  ],
  ACTIONS: {idle: 'Idle', idle_look: 'Look round', walk: 'Walk', smoke: 'Smoke', talk: 'Talk', wave: 'Wave', point: 'Point', thumbs_up: 'Thumbs up', shrug: 'Shrug', surprised: 'Surprised', impatient: 'Impatient', celebrate: 'Celebrate'},
  LOOPS: ['idle', 'walk', 'talk', 'impatient'],
};
