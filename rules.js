/* BinBuddy rules engine — local keyword rules for waste sorting.
 * Works in the browser and in Node (UMD-style export at the bottom).
 * Bins: recycle / compost / landfill / special drop-off.
 * Rule fields: k = keyword phrases, bin = bin key,
 * w = why, p = prep step (may be absent).
 */
(function (root) {
  'use strict';

  var BINS = [
    { key: 'recycle', name: 'Recycle', color: '#2563eb', desc: 'Clean paper, cardboard, glass, metal and rigid plastic.' },
    { key: 'compost', name: 'Compost', color: '#15803d', desc: 'Food scraps and food-soiled paper.' },
    { key: 'landfill', name: 'Landfill', color: '#6b7280', desc: 'Everything that cannot be recycled or composted.' },
    { key: 'special', name: 'Special drop-off', color: '#b45309', desc: 'Batteries, electronics and chemicals — never put in a bin.' }
  ];

  var RULES = [
    /* ---- Paper & cardboard ---- */
    { k: ['newspaper', 'news paper'], bin: 'recycle', w: 'Clean paper is one of the easiest things to recycle.', p: 'Keep it dry.' },
    { k: ['magazine'], bin: 'recycle', w: 'Glossy paper is still paper — it recycles fine.' },
    { k: ['cardboard box', 'carton box', 'moving box', 'cardboard'], bin: 'recycle', w: 'Corrugated cardboard is highly recyclable.', p: 'Flatten the box and remove tape if you can.' },
    { k: ['paper bag'], bin: 'recycle', w: 'Plain paper bags recycle with other paper.' },
    { k: ['office paper', 'printer paper', 'copy paper', 'a4 paper', 'paper'], bin: 'recycle', w: 'Clean office paper recycles easily.' },
    { k: ['envelope'], bin: 'recycle', w: 'Paper envelopes recycle — the little plastic window is fine.', p: 'Remove any bubble padding first.' },
    { k: ['book', 'paperback', 'novel', 'textbook'], bin: 'recycle', w: 'Paper books recycle; hard covers are the only tricky part.', p: 'Tear off a hard cover first. Better yet, donate a book someone else can read.' },
    { k: ['toilet paper roll', 'paper towel roll', 'cardboard tube', 'paper roll'], bin: 'recycle', w: 'The cardboard core is plain recyclable cardboard.' },
    { k: ['paper egg carton', 'egg carton'], bin: 'recycle', w: 'Paper egg cartons recycle — or compost them if they are stained.' },
    { k: ['cereal box'], bin: 'recycle', w: 'Thin cardboard boxes recycle like any other card.', p: 'Flatten it and take out the plastic liner bag.' },
    { k: ['clean pizza box', 'pizza box'], bin: 'recycle', w: 'A clean cardboard pizza box is just cardboard.', p: 'Make sure it is clean and grease-free — tear off any greasy parts first.' },
    { k: ['paper cup'], bin: 'landfill', w: 'Almost all paper cups are lined with plastic or wax, so they cannot be recycled curbside.', p: 'Take the lid off first: a clean lid can recycle separately.' },
    { k: ['paper plate'], bin: 'recycle', w: 'A clean paper plate is recyclable paper.', p: 'Only if it is clean — a greasy one goes elsewhere.' },
    { k: ['shredded paper'], bin: 'recycle', w: 'Shredded paper recycles, but loose shreds jam sorting machines.', p: 'Put shreds in a paper bag and staple it shut.' },
    { k: ['sticky note', 'post-it', 'post it'], bin: 'recycle', w: 'Sticky notes are paper; the glue strip is negligible.' },
    { k: ['coffee sleeve', 'paper sleeve', 'cup sleeve'], bin: 'recycle', w: 'The cardboard sleeve is plain recyclable card.' },
    { k: ['paper sandwich wrapper', 'sandwich wrapper'], bin: 'recycle', w: 'Clean paper wrapping recycles with paper.' },
    { k: ['gift wrap', 'wrapping paper'], bin: 'recycle', w: 'Plain paper gift wrap recycles.', p: 'Remove tape and ribbons. Foil or glitter wrap cannot be recycled.' },
    { k: ['paper straw'], bin: 'compost', w: 'Paper straws are too small to sort for recycling — compost them instead.' },
    { k: ['paper towel'], bin: 'compost', w: 'Food-soiled paper towels break down in compost.' },

    /* ---- Plastic ---- */
    { k: ['plastic water bottle', 'water bottle'], bin: 'recycle', w: 'PET bottles are the most recycled plastic there is.', p: 'Empty it, give it a quick rinse, and keep the cap on.' },
    { k: ['soda bottle', 'soft drink bottle', 'plastic soda bottle', 'cola bottle'], bin: 'recycle', w: 'PET drink bottles recycle cleanly.', p: 'Empty it and rinse it out.' },
    { k: ['plastic food container', 'takeout container', 'takeaway container', 'food container'], bin: 'recycle', w: 'Rigid plastic containers recycle when they are clean.', p: 'Rinse off food residue first.' },
    { k: ['plastic bag', 'shopping bag', 'carrier bag'], bin: 'special', w: 'Thin plastic bags jam curbside sorting machines — take them to a store collection bin.', p: 'Return clean bags to a supermarket collection point.' },
    { k: ['bottle cap', 'plastic cap', 'cap'], bin: 'recycle', w: 'Small hard plastic caps recycle.', p: 'Leave the cap on the bottle.' },
    { k: ['plastic cup'], bin: 'recycle', w: 'A clean rigid plastic cup recycles.', p: 'Rinse it out first.' },
    { k: ['plastic straw', 'straw'], bin: 'landfill', w: 'Straws are too small for sorting machines — they end up as landfill.', p: 'Switch to a reusable straw if you can.' },
    { k: ['bubble wrap'], bin: 'special', w: 'Film plastic jams curbside sorting — take it to a store drop-off with plastic bags.', p: 'Take it to a store plastic-film collection point.' },
    { k: ['cling film', 'plastic wrap', 'saran wrap', 'clingfilm'], bin: 'landfill', w: 'Film wraps tangle sorting machines, so curbside recycling cannot take them.' },
    { k: ['plastic lid', 'coffee lid', 'cup lid'], bin: 'recycle', w: 'A clean hard plastic lid recycles.', p: 'Rinse it and put it with other rigid plastics.' },
    { k: ['yogurt cup', 'yoghurt cup', 'yoghurt pot', 'yogurt pot'], bin: 'recycle', w: 'Rigid plastic yogurt cups recycle.', p: 'Scrape out the yogurt and rinse.' },
    { k: ['milk bottle', 'plastic milk bottle'], bin: 'recycle', w: 'HDPE milk bottles are widely recycled.', p: 'Rinse it out.' },
    { k: ['detergent bottle', 'shampoo bottle', 'soap bottle', 'cleaning bottle'], bin: 'recycle', w: 'Rigid plastic bottles recycle once they are empty.', p: 'Empty and rinse it.' },
    { k: ['bread bag'], bin: 'special', w: 'Take clean bread bags to a store film collection point, not the curbside bin.' },
    { k: ['soup container'], bin: 'recycle', w: 'A rigid plastic soup container recycles.', p: 'Rinse it out.' },
    { k: ['salad box', 'berry punnet', 'fruit punnet', 'punnet'], bin: 'recycle', w: 'Clear rigid plastic boxes recycle.', p: 'Rinse off food residue.' },
    { k: ['plastic fork', 'plastic spoon', 'plastic knife', 'disposable cutlery', 'plastic cutlery'], bin: 'landfill', w: 'Small flimsy cutlery falls through sorting machines — landfill.', p: 'Carry a reusable set if you can.' },
    { k: ['frozen food bag'], bin: 'landfill', w: 'Frozen food bags are layered plastic and foil that cannot be separated.' },

    /* ---- Glass ---- */
    { k: ['glass bottle', 'wine bottle', 'beer bottle'], bin: 'recycle', w: 'Glass bottles recycle forever without losing quality.', p: 'Rinse it out; no need to remove the label.' },
    { k: ['glass jar', 'jam jar', 'sauce jar', 'pickle jar'], bin: 'recycle', w: 'Glass jars recycle just like glass bottles.', p: 'Rinse it out and remove the metal lid — the lid recycles too.' },
    { k: ['perfume bottle'], bin: 'recycle', w: 'A glass perfume bottle is glass.', p: 'Remove the spray pump first.' },
    { k: ['broken glass bottle', 'broken glass'], bin: 'landfill', w: 'Broken glass shards contaminate paper recycling and can injure sorting workers, so they go to landfill.', p: 'Wrap sharp pieces in newspaper so nobody gets cut.' },
    { k: ['broken mirror', 'mirror'], bin: 'landfill', w: 'Mirrors have a reflective coating, so they melt differently from container glass.', p: 'Wrap the pieces in newspaper and tape them up so handlers stay safe.' },
    { k: ['drinking glass', 'window glass', 'glass pane', 'wine glass'], bin: 'landfill', w: 'Drinking and window glass are made to melt at a different temperature than bottles.', p: 'Wrap broken pieces so nobody gets cut.' },

    /* ---- Metal ---- */
    { k: ['aluminum can', 'aluminium can', 'soda can', 'beer can', 'coke can', 'tin can', 'food can', 'soup can', 'can'], bin: 'recycle', w: 'Metal cans are among the most valuable things to recycle.', p: 'Rinse it out; no need to remove the label.' },
    { k: ['aluminum foil', 'aluminium foil', 'tin foil', 'foil'], bin: 'recycle', w: 'Clean aluminium foil recycles.', p: 'Only if it is clean — scrunch it into a ball first.' },
    { k: ['foil container', 'foil tray', 'foil tray'], bin: 'recycle', w: 'Clean foil trays recycle with other aluminium.', p: 'Wipe off food first.' },
    { k: ['dirty foil', 'greasy foil', 'dirty aluminum foil', 'greasy aluminum foil', 'dirty aluminium foil', 'greasy aluminium foil', 'dirty tin foil', 'greasy tin foil'], bin: 'landfill', w: 'Foil covered in food grease cannot be cleaned enough to recycle.' },
    { k: ['metal bottle cap', 'crown cap'], bin: 'recycle', w: 'Metal caps recycle with other metals.', p: 'Collect a few in a small tin so they do not fall through sorting.' },
    { k: ['scrap metal', 'old pot', 'old pan', 'metal utensil', 'frying pan'], bin: 'special', w: 'Cookware and scrap metal are not accepted in curbside recycling — take them to a scrap metal drop-off.', p: 'Remove any wooden or plastic handles if you can.' },
    { k: ['pet food can', 'cat food can', 'dog food can'], bin: 'recycle', w: 'Metal pet food cans recycle like any tin can.', p: 'Rinse it out.' },

    /* ---- Food & kitchen ---- */
    { k: ['banana peel', 'banana skin'], bin: 'compost', w: 'Fruit peels are food waste — they rot down fast.' },
    { k: ['apple core'], bin: 'compost', w: 'An apple core is food waste.' },
    { k: ['orange peel', 'citrus peel', 'lemon peel', 'lime peel'], bin: 'compost', w: 'Citrus peels are food waste.' },
    { k: ['vegetable peel', 'potato peel', 'carrot peel', 'vegetable scraps', 'veg scraps'], bin: 'compost', w: 'Vegetable peelings are food waste.' },
    { k: ['leftover rice', 'leftover food', 'leftovers', 'cooked food', 'leftover'], bin: 'compost', w: 'Leftover food belongs with food waste.' },
    { k: ['eggshell', 'egg shell'], bin: 'compost', w: 'Eggshells are food waste and add calcium to compost.' },
    { k: ['coffee grounds', 'used coffee grounds'], bin: 'compost', w: 'Coffee grounds are food waste and great for compost.' },
    { k: ['tea bag', 'tea leaves', 'used tea'], bin: 'compost', w: 'Tea is food waste.', p: 'Check the bag has no plastic mesh — most paper bags compost fine.' },
    { k: ['bones', 'chicken bone', 'fish bone', 'pork bone', 'bone'], bin: 'compost', w: 'Municipal compost takes bones; a home compost heap usually cannot.' },
    { k: ['shrimp shell', 'prawn shell', 'seafood shell', 'crab shell'], bin: 'compost', w: 'Shellfish shells are food waste.' },
    { k: ['bread', 'stale bread', 'expired bread', 'mouldy bread', 'moldy bread'], bin: 'compost', w: 'Stale bread is food waste.' },
    { k: ['fruit pit', 'fruit stone', 'avocado pit', 'mango pit', 'peach pit'], bin: 'compost', w: 'Fruit pits are food waste — they just take longer to break down.' },
    { k: ['nutshell', 'walnut shell', 'peanut shell'], bin: 'compost', w: 'Nutshells are food waste.' },
    { k: ['wilted flowers', 'flowers', 'dead flowers', 'leaves'], bin: 'compost', w: 'Garden trimmings are organic waste.' },
    { k: ['watermelon rind', 'melon rind'], bin: 'compost', w: 'Melon rinds are food waste.' },
    { k: ['corn cob'], bin: 'compost', w: 'Corn cobs are food waste — they just take a while to rot.' },
    { k: ['onion skin', 'garlic skin'], bin: 'compost', w: 'Onion and garlic skins are food waste.' },
    { k: ['coffee filter'], bin: 'compost', w: 'A used paper coffee filter is food waste, grounds and all.' },
    { k: ['fruit pulp', 'juice pulp'], bin: 'compost', w: 'Juicing pulp is food waste.' },
    { k: ['rotten fruit', 'rotten apple', 'rotten vegetables', 'spoiled food', 'mouldy food', 'moldy food'], bin: 'compost', w: 'Spoiled food is still food waste.' },
    { k: ['leftover fish', 'leftover meat', 'leftover chicken', 'leftover pizza', 'pizza slice'], bin: 'compost', w: 'Leftover cooked food is food waste.' },
    { k: ['half-eaten sandwich', 'sandwich'], bin: 'compost', w: 'A sandwich is food — the bread and filling are food waste.', p: 'If it is in a plastic box, scrape the food out first; the clean box recycles separately.' },
    { k: ['used cooking oil', 'cooking oil', 'waste oil'], bin: 'special', w: 'Never pour oil down the drain. Seal it in a bottle and take it to a collection point.', p: 'Seal it in a bottle and drop it at an oil collection point.' },
    { k: ['christmas tree'], bin: 'compost', w: 'A real tree is garden waste.', p: 'Remove all decorations and tinsel first.' },

    /* ---- Hazardous / special ---- */
    { k: ['battery', 'aa battery', 'aaa battery'], bin: 'special', w: 'Batteries are hazardous waste. Drop them at a store or recycling centre collection point.', p: 'Drop them at a battery collection point — most electronics stores have one.' },
    { k: ['button battery', 'coin battery', 'watch battery'], bin: 'special', w: 'Take button batteries to a battery drop-off — never bin them.' },
    { k: ['phone battery', 'rechargeable battery', 'lithium battery', 'power bank'], bin: 'special', w: 'Lithium batteries cause fires in waste trucks. Take them to an e-waste drop-off.', p: 'Tape the terminals and keep it away from metal objects.' },
    { k: ['expired medicine', 'old pills', 'medicine', 'pills', 'tablets', 'capsules'], bin: 'special', w: 'Take unused medicine back to a pharmacy — never flush it or bin it.', p: 'Keep it in its original packaging for the take-back.' },
    { k: ['mercury thermometer', 'thermometer'], bin: 'special', w: 'Mercury is highly toxic. Take it to a hazardous waste facility.', p: 'Do not break it. Put it in a sealed bag if it is already broken.' },
    { k: ['paint', 'old paint', 'paint can'], bin: 'special', w: 'Take leftover paint to a hazardous waste collection — never pour it down a drain.' },
    { k: ['pesticide', 'insecticide', 'weed killer', 'rat poison'], bin: 'special', w: 'Take pesticides to a hazardous waste facility — never pour them away.' },
    { k: ['nail polish', 'nail polish remover'], bin: 'special', w: 'Take it to a hazardous waste collection.' },
    { k: ['fluorescent tube', 'cfl bulb', 'energy saving bulb', 'fluorescent bulb'], bin: 'special', w: 'Take fluorescent tubes to a hazardous waste or lamp drop-off.', p: 'Handle gently — do not break it.' },
    { k: ['motor oil', 'engine oil', 'used motor oil'], bin: 'special', w: 'Take used oil to a garage or hazardous waste collection. Never pour it down a drain.' },
    { k: ['lighter'], bin: 'special', w: 'Take lighters to a hazardous waste collection.' },
    { k: ['aerosol can', 'spray can'], bin: 'recycle', w: 'An empty aerosol can is metal — it recycles like a tin can.', p: 'Make sure it is empty, then recycle it with metal cans.' },
    { k: ['old phone', 'broken phone', 'smartphone', 'mobile phone', 'cell phone'], bin: 'special', w: 'Phones are e-waste — take them to a store or e-waste drop-off, never bin them.', p: 'Wipe your data first.' },
    { k: ['charger', 'usb cable', 'cable', 'power adapter'], bin: 'special', w: 'Cables are e-waste — drop them at an electronics collection point.' },
    { k: ['toaster', 'kettle', 'small appliance', 'hair dryer', 'blender'], bin: 'special', w: 'Small appliances are e-waste — take them to an electronics drop-off.' },
    { k: ['led bulb', 'led light'], bin: 'special', w: 'LED bulbs are e-waste — drop them at an electronics collection point.' },
    { k: ['ink cartridge', 'toner cartridge', 'printer cartridge'], bin: 'special', w: 'Take cartridges back to an office-supply store for refilling or recycling.' },
    { k: ['ink', 'toner'], bin: 'special', w: 'Take it to a hazardous waste collection.' },
    { k: ['light bulb', 'incandescent bulb', 'old bulb'], bin: 'landfill', w: 'Old-style bulbs are glass and metal mixed, and they cannot be recycled.', p: 'Wrap it so it does not break.' },

    /* ---- Other / landfill ---- */
    { k: ['greasy pizza box'], bin: 'compost', w: 'Grease ruins recycling, but the cardboard still breaks down — compost it if your programme takes food-soiled paper.', p: 'Tear off any clean flaps first — those can still recycle.' },
    { k: ['disposable coffee cup', 'coffee cup', 'takeaway coffee cup', 'paper coffee cup'], bin: 'landfill', w: 'Disposable cups are paper lined with plastic — the two layers cannot be separated.', p: 'Take the plastic lid off: a clean lid can recycle separately.' },
    { k: ['tissue', 'napkin', 'used napkin', 'kleenex'], bin: 'compost', w: 'Food-soiled tissues break down in compost.' },
    { k: ['diaper', 'nappy'], bin: 'landfill', w: 'Diapers mix plastic, pulp and waste — nothing in them is recyclable.' },
    { k: ['cigarette butt', 'cigarette'], bin: 'landfill', w: 'Cigarette filters are plastic fibre soaked in chemicals.', p: 'Make sure it is fully out first.' },
    { k: ['styrofoam', 'foam box', 'polystyrene', 'foam cup', 'foam egg carton'], bin: 'landfill', w: 'Foam is rarely recycled curbside — some drop-off programmes take clean foam.' },
    { k: ['ceramic plate', 'broken mug', 'broken plate', 'ceramic', 'mug'], bin: 'landfill', w: 'Ceramics melt at a much higher temperature than glass, so they cannot recycle with it.', p: 'Wrap broken pieces so nobody gets cut.' },
    { k: ['rubber glove', 'latex glove', 'disposable glove'], bin: 'landfill', w: 'Disposable gloves are mixed materials and cannot be recycled.' },
    { k: ['cotton swab', 'q-tip', 'cotton bud', 'ear swab'], bin: 'landfill', w: 'Cotton swabs are tiny mixed items — they fall through sorting.' },
    { k: ['dental floss', 'floss'], bin: 'landfill', w: 'Floss is thin plastic string that tangles sorting machines.' },
    { k: ['hair'], bin: 'compost', w: 'Hair breaks down slowly in compost.' },
    { k: ['pet poop', 'dog poop', 'cat litter', 'dog waste'], bin: 'landfill', w: 'Pet waste can carry parasites, so it must not go with food waste.', p: 'Bag it and tie the bag shut.' },
    { k: ['chewing gum', 'gum'], bin: 'landfill', w: 'Chewing gum is a synthetic rubber that cannot be recycled.' },
    { k: ['dust', 'vacuum dust', 'vacuum bag'], bin: 'landfill', w: 'Household dust is a mix of everything and cannot be sorted.' },
    { k: ['umbrella'], bin: 'landfill', w: 'An umbrella mixes metal, fabric and plastic — it cannot be recycled whole.' },
    { k: ['chopsticks', 'disposable chopsticks', 'wooden chopsticks'], bin: 'compost', w: 'Untreated wooden chopsticks break down in compost.' },
    { k: ['toothbrush'], bin: 'landfill', w: 'A toothbrush mixes several plastics and nylon bristles.' },
    { k: ['razor', 'disposable razor'], bin: 'landfill', w: 'A disposable razor mixes plastic and metal blades.', p: 'Put it in a rigid container so the blade cannot cut anyone.' },
    { k: ['contact lens', 'contact lenses'], bin: 'landfill', w: 'Contact lenses are tiny soft plastic — too small to recycle.' },
    { k: ['face mask', 'surgical mask', 'disposable mask'], bin: 'landfill', w: 'Disposable masks are layered plastic and cannot be recycled.', p: 'Cut the ear loops first so wildlife cannot get tangled.' },
    { k: ['bandage', 'plaster', 'bandaid'], bin: 'landfill', w: 'Used bandages are contaminated and cannot be recycled.' },
    { k: ['cotton pad', 'makeup wipe', 'wet wipe', 'baby wipe'], bin: 'landfill', w: 'Wipes are plastic fibres, not paper — they do not break down.', p: 'Never flush wipes, even ones labelled flushable.' },
    { k: ['pen', 'ballpoint pen', 'marker'], bin: 'landfill', w: 'A pen mixes plastic, metal and ink — it cannot be recycled.' },
    { k: ['sticky tape', 'sellotape', 'scotch tape', 'tape'], bin: 'landfill', w: 'Sticky tape is plastic film with glue — it cannot be recycled.' },
    { k: ['photograph', 'photo print', 'printed photo'], bin: 'landfill', w: 'Photo paper has a chemical coating that cannot be recycled.' },
    { k: ['receipt', 'thermal receipt', 'till receipt'], bin: 'landfill', w: 'Thermal receipts are coated with chemicals and cannot be recycled.' },
    { k: ['candy wrapper', 'sweet wrapper', 'chocolate wrapper'], bin: 'landfill', w: 'Candy wrappers are layered foil and plastic that cannot be separated.' },
    { k: ['chip bag', 'crisp packet', 'snack bag'], bin: 'landfill', w: 'Chip bags are layered plastic and foil that cannot be separated.' },
    { k: ['juice box', 'milk carton', 'tetra pak', 'carton'], bin: 'recycle', w: 'Cartons recycle in most cities now — check your local programme.', p: 'Empty it and rinse it out.' },
    { k: ['wine cork', 'cork'], bin: 'compost', w: 'Natural cork breaks down in compost.' },
    { k: ['instant noodle cup', 'noodle cup', 'cup noodles'], bin: 'landfill', w: 'Foam noodle cups are foam plastic — they cannot be recycled.' },
    { k: ['candle', 'wax'], bin: 'landfill', w: 'Wax cannot be recycled.' },
    { k: ['crayon'], bin: 'landfill', w: 'Crayons are wax and cannot be recycled.' },
    { k: ['eraser', 'rubber'], bin: 'landfill', w: 'An eraser is synthetic rubber and cannot be recycled.' },
    { k: ['ruler', 'plastic ruler'], bin: 'landfill', w: 'Rigid plastic objects are not packaging, so curbside recycling cannot take them.' },
    { k: ['old clothes', 'worn clothes', 'old clothing'], bin: 'special', w: 'Donate wearable clothes; take worn-out ones to a textile recycling bin.', p: 'Wash them first if you can.' },
    { k: ['old shoes', 'worn shoes'], bin: 'special', w: 'Donate wearable shoes; worn-out pairs go to a textile or shoe recycling bin.' },
    { k: ['stuffed toy', 'plush toy', 'teddy bear', 'soft toy'], bin: 'special', w: 'Donate a clean toy; otherwise take it to a textile recycling bin.' },
    { k: ['toothpaste tube'], bin: 'landfill', w: 'Toothpaste tubes are layered plastic and foil that cannot be separated.' },
    { k: ['coffee pod', 'coffee capsule', 'nespresso pod'], bin: 'landfill', w: 'Most pods are landfill — some brands run their own take-back scheme.', p: 'Check the brand for a take-back programme.' },
    { k: ['blister pack', 'medicine blister pack', 'pill pack'], bin: 'landfill', w: 'Blister packs glue foil to plastic, so they cannot be separated.', p: 'Empty packs go here — the pills themselves are hazardous waste.' }
  ];

  /* ---------- matching ---------- */

  function singularize(word) {
    if (word.length <= 3) return word;
    if (/ies$/.test(word)) return word.slice(0, -3) + 'y';
    if (/(s|x|z|ch|sh)es$/.test(word)) return word.slice(0, -2);
    if (/s$/.test(word) && !/ss$/.test(word) && !/us$/.test(word)) return word.slice(0, -1);
    return word;
  }

  function normalize(s) {
    return (s || '')
      .toLowerCase()
      .replace(/[’']/g, '')
      .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map(singularize)
      .join(' ');
  }

  /* Same normalization as normalize(): hyphens and other punctuation
   * become spaces, so a keyword like "q-tip" matches a query "q-tip"
   * (which normalize() turns into "q tip"). */
  function normPhrase(p) {
    return normalize(p);
  }

  /* Phrase match that respects word boundaries: "cap" must not match
   * inside "capacitor", and "can" must not match inside "candle". */
  function findPhrase(hay, needle) {
    var idx = hay.indexOf(needle);
    while (idx !== -1) {
      var beforeOk = idx === 0 || hay[idx - 1] === ' ';
      var afterOk = idx + needle.length === hay.length || hay[idx + needle.length] === ' ';
      if (beforeOk && afterOk) return idx;
      idx = hay.indexOf(needle, idx + 1);
    }
    return -1;
  }

  /* Find all rules whose keywords appear in the query.
   * Score = length of the longest matched keyword phrase (longer = more specific).
   * Returns matches sorted by position in the query, then score desc. */
  function matchRules(query) {
    var q = normalize(query);
    if (!q) return [];
    var out = [];
    for (var r = 0; r < RULES.length; r++) {
      var rule = RULES[r];
      var bestScore = 0;
      var bestPos = -1;
      for (var i = 0; i < rule.k.length; i++) {
        var phrase = normPhrase(rule.k[i]);
        var pos = findPhrase(q, phrase);
        if (pos !== -1) {
          var score = phrase.length;
          if (q === phrase) score += 50; /* exact match wins outright */
          if (score > bestScore) { bestScore = score; bestPos = pos; }
        } else if (q.length >= 3 && findPhrase(phrase, q) !== -1) {
          /* single-word query: "bottle" matches the "water bottle" rule */
          if (q.length > bestScore) { bestScore = q.length; bestPos = 0; }
        }
      }
      if (bestScore > 0) out.push({ rule: rule, score: bestScore, pos: bestPos });
    }
    if (!out.length) {
      /* last-word fallback: "dirty plastic bottle" still means bottle */
      var words = q.split(' ');
      var last = words[words.length - 1];
      if (last && last.length >= 5) {
        for (var r2 = 0; r2 < RULES.length; r2++) {
          var rule2 = RULES[r2];
          for (var j = 0; j < rule2.k.length; j++) {
            if (normPhrase(rule2.k[j]).split(' ').indexOf(last) !== -1) {
              out.push({ rule: rule2, score: last.length, pos: q.lastIndexOf(last) });
              break;
            }
          }
        }
      }
    }
    out.sort(function (a, b) {
      if (a.pos !== b.pos) return a.pos - b.pos;
      return b.score - a.score;
    });
    return out;
  }

  /* Primary classification plus any extra items found in the same sentence
   * that belong in a different bin (e.g. "half-eaten sandwich in a plastic box"). */
  function classifyLocal(query) {
    var matches = matchRules(query);
    if (!matches.length) return null;
    var primary = matches[0];
    var also = [];
    var seen = {};
    seen[primary.rule.k[0]] = true;
    for (var i = 1; i < matches.length && also.length < 2; i++) {
      var m = matches[i];
      if (m.score < 4) continue;
      if (seen[m.rule.k[0]]) continue;
      if (m.rule.bin === primary.rule.bin) continue;
      seen[m.rule.k[0]] = true;
      also.push(m.rule);
    }
    return { primary: primary.rule, also: also, score: primary.score };
  }

  function binFor(rule) {
    for (var i = 0; i < BINS.length; i++) {
      if (BINS[i].key === rule.bin) return BINS[i];
    }
    return null;
  }

  function whyFor(rule) {
    return rule.w;
  }

  function prepFor(rule) {
    return rule.p || '';
  }

  var api = {
    BINS: BINS,
    RULES: RULES,
    ruleCount: RULES.length,
    normalize: normalize,
    matchRules: matchRules,
    classifyLocal: classifyLocal,
    binFor: binFor,
    whyFor: whyFor,
    prepFor: prepFor
  };

  root.BinBuddyRules = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
