/* BinBuddy rules engine — local keyword rules for waste sorting.
 * Works in the browser and in Node (UMD-style export at the bottom).
 * Bins — Beijing mode: recyclable / kitchen / hazardous / other
 *        International mode: recycle / compost / landfill / special
 * Rule fields: k = keyword phrases, b = Beijing bin, i = International bin,
 * w = why (both modes), wI = why override for International,
 * p = prep step (both modes), pI = prep override for International.
 */
(function (root) {
  'use strict';

  var BINS = {
    beijing: [
      { key: 'recyclable', name: 'Recyclable', zh: '可回收物', color: '#2563eb', desc: 'Clean paper, plastic, glass, metal and textiles.' },
      { key: 'kitchen', name: 'Kitchen Waste', zh: '厨余垃圾', color: '#16a34a', desc: 'Food scraps and leftovers.' },
      { key: 'hazardous', name: 'Hazardous', zh: '有害垃圾', color: '#dc2626', desc: 'Batteries, chemicals, medicine and anything toxic.' },
      { key: 'other', name: 'Other', zh: '其他垃圾', color: '#6b7280', desc: 'Everything that fits none of the above.' }
    ],
    intl: [
      { key: 'recycle', name: 'Recycle', zh: '', color: '#2563eb', desc: 'Clean paper, cardboard, glass, metal and rigid plastic.' },
      { key: 'compost', name: 'Compost', zh: '', color: '#16a34a', desc: 'Food scraps and food-soiled paper.' },
      { key: 'landfill', name: 'Landfill', zh: '', color: '#6b7280', desc: 'Everything that cannot be recycled or composted.' },
      { key: 'special', name: 'Special drop-off', zh: '', color: '#d97706', desc: 'Batteries, electronics and chemicals — never put in a bin.' }
    ]
  };

  var RULES = [
    /* ---- Paper & cardboard ---- */
    { k: ['newspaper', 'news paper'], b: 'recyclable', i: 'recycle', w: 'Clean paper is one of the easiest things to recycle.', p: 'Keep it dry.' },
    { k: ['magazine'], b: 'recyclable', i: 'recycle', w: 'Glossy paper is still paper — it recycles fine.' },
    { k: ['cardboard box', 'carton box', 'moving box', 'cardboard'], b: 'recyclable', i: 'recycle', w: 'Corrugated cardboard is highly recyclable.', p: 'Flatten the box and remove tape if you can.' },
    { k: ['paper bag'], b: 'recyclable', i: 'recycle', w: 'Plain paper bags recycle with other paper.' },
    { k: ['office paper', 'printer paper', 'copy paper', 'a4 paper', 'paper'], b: 'recyclable', i: 'recycle', w: 'Clean office paper recycles easily.' },
    { k: ['envelope'], b: 'recyclable', i: 'recycle', w: 'Paper envelopes recycle — the little plastic window is fine.', p: 'Remove any bubble padding first.' },
    { k: ['book', 'paperback', 'novel', 'textbook'], b: 'recyclable', i: 'recycle', w: 'Paper books recycle; hard covers are the only tricky part.', p: 'Tear off a hard cover first. Better yet, donate a book someone else can read.' },
    { k: ['toilet paper roll', 'paper towel roll', 'cardboard tube', 'paper roll'], b: 'recyclable', i: 'recycle', w: 'The cardboard core is plain recyclable cardboard.' },
    { k: ['paper egg carton', 'egg carton'], b: 'recyclable', i: 'recycle', w: 'Moulded paper fibre recycles with cardboard.', wI: 'Paper egg cartons recycle — or compost them if they are stained.' },
    { k: ['cereal box'], b: 'recyclable', i: 'recycle', w: 'Thin cardboard boxes recycle like any other card.', p: 'Flatten it and take out the plastic liner bag.' },
    { k: ['clean pizza box', 'pizza box'], b: 'recyclable', i: 'recycle', w: 'A clean cardboard pizza box is just cardboard.', p: 'Make sure it is clean and grease-free — tear off any greasy parts first.' },
    { k: ['paper cup'], b: 'recyclable', i: 'recycle', w: 'A plain uncoated paper cup is paper.', wI: 'An uncoated paper cup recycles; a waxed or plastic-lined cup does not.', p: 'No lid, no sleeve, and it must be dry.' },
    { k: ['paper plate'], b: 'recyclable', i: 'recycle', w: 'A clean paper plate is recyclable paper.', p: 'Only if it is clean — a greasy one goes elsewhere.' },
    { k: ['shredded paper'], b: 'recyclable', i: 'recycle', w: 'Shredded paper recycles, but loose shreds jam sorting machines.', p: 'Put shreds in a paper bag and staple it shut.' },
    { k: ['sticky note', 'post-it', 'post it'], b: 'recyclable', i: 'recycle', w: 'Sticky notes are paper; the glue strip is negligible.' },
    { k: ['coffee sleeve', 'paper sleeve', 'cup sleeve'], b: 'recyclable', i: 'recycle', w: 'The cardboard sleeve is plain recyclable card.' },
    { k: ['paper sandwich wrapper', 'sandwich wrapper'], b: 'recyclable', i: 'recycle', w: 'Clean paper wrapping recycles with paper.' },
    { k: ['gift wrap', 'wrapping paper'], b: 'recyclable', i: 'recycle', w: 'Plain paper gift wrap recycles.', p: 'Remove tape and ribbons. Foil or glitter wrap cannot be recycled.' },
    { k: ['paper straw'], b: 'recyclable', i: 'compost', w: 'A paper straw is paper.', wI: 'Paper straws are too small to sort for recycling — compost them instead.' },
    { k: ['paper towel'], b: 'other', i: 'compost', w: 'Used paper towels are soiled, so they cannot be recycled.', wI: 'Food-soiled paper towels break down in compost.' },

    /* ---- Plastic ---- */
    { k: ['plastic water bottle', 'water bottle'], b: 'recyclable', i: 'recycle', w: 'PET bottles are the most recycled plastic there is.', p: 'Empty it, give it a quick rinse, and keep the cap on.' },
    { k: ['soda bottle', 'soft drink bottle', 'plastic soda bottle', 'cola bottle'], b: 'recyclable', i: 'recycle', w: 'PET drink bottles recycle cleanly.', p: 'Empty it and rinse it out.' },
    { k: ['plastic food container', 'takeout container', 'takeaway container', 'food container'], b: 'recyclable', i: 'recycle', w: 'Rigid plastic containers recycle when they are clean.', p: 'Rinse off food residue first.' },
    { k: ['plastic bag', 'shopping bag', 'carrier bag'], b: 'recyclable', i: 'special', w: 'Clean plastic bags are recyclable plastic.', wI: 'Thin plastic bags jam curbside sorting machines — take them to a store collection bin.', pI: 'Return clean bags to a supermarket collection point.' },
    { k: ['bottle cap', 'plastic cap', 'cap'], b: 'recyclable', i: 'recycle', w: 'Small hard plastic caps recycle.', p: 'Leave the cap screwed on the bottle so it does not get lost in sorting.', pI: 'Leave the cap on the bottle.' },
    { k: ['plastic cup'], b: 'recyclable', i: 'recycle', w: 'A clean rigid plastic cup recycles.', p: 'Rinse it out first.' },
    { k: ['plastic straw', 'straw'], b: 'recyclable', i: 'landfill', w: 'A plastic straw is plastic, but it is tiny.', wI: 'Straws are too small for sorting machines — they end up as landfill.', pI: 'Switch to a reusable straw if you can.' },
    { k: ['bubble wrap'], b: 'recyclable', i: 'special', w: 'Bubble wrap is recyclable plastic film.', wI: 'Film plastic jams curbside sorting — take it to a store drop-off with plastic bags.', pI: 'Take it to a store plastic-film collection point.' },
    { k: ['cling film', 'plastic wrap', 'saran wrap', 'clingfilm'], b: 'recyclable', i: 'landfill', w: 'Cling film is plastic, but it is too thin to sort.', wI: 'Film wraps tangle sorting machines, so curbside recycling cannot take them.' },
    { k: ['plastic lid', 'coffee lid', 'cup lid'], b: 'recyclable', i: 'recycle', w: 'A clean hard plastic lid recycles.', p: 'Rinse it and put it with other rigid plastics.' },
    { k: ['yogurt cup', 'yoghurt cup', 'yoghurt pot', 'yogurt pot'], b: 'recyclable', i: 'recycle', w: 'Rigid plastic yogurt cups recycle.', p: 'Scrape out the yogurt and rinse.' },
    { k: ['milk bottle', 'plastic milk bottle'], b: 'recyclable', i: 'recycle', w: 'HDPE milk bottles are widely recycled.', p: 'Rinse it out.' },
    { k: ['detergent bottle', 'shampoo bottle', 'soap bottle', 'cleaning bottle'], b: 'recyclable', i: 'recycle', w: 'Rigid plastic bottles recycle once they are empty.', p: 'Empty and rinse it.' },
    { k: ['bread bag'], b: 'recyclable', i: 'special', w: 'A clean bread bag is recyclable film.', wI: 'Take clean bread bags to a store film collection point, not the curbside bin.' },
    { k: ['soup container'], b: 'recyclable', i: 'recycle', w: 'A rigid plastic soup container recycles.', p: 'Rinse it out.' },
    { k: ['salad box', 'berry punnet', 'fruit punnet', 'punnet'], b: 'recyclable', i: 'recycle', w: 'Clear rigid plastic boxes recycle.', p: 'Rinse off food residue.' },
    { k: ['plastic fork', 'plastic spoon', 'plastic knife', 'disposable cutlery', 'plastic cutlery'], b: 'recyclable', i: 'landfill', w: 'Disposable cutlery is plastic.', wI: 'Small flimsy cutlery falls through sorting machines — landfill.', pI: 'Carry a reusable set if you can.' },
    { k: ['frozen food bag'], b: 'other', i: 'landfill', w: 'Frozen food bags are layered plastic and foil that cannot be separated.' },

    /* ---- Glass ---- */
    { k: ['glass bottle', 'wine bottle', 'beer bottle'], b: 'recyclable', i: 'recycle', w: 'Glass bottles recycle forever without losing quality.', p: 'Rinse it out; no need to remove the label.' },
    { k: ['glass jar', 'jam jar', 'sauce jar', 'pickle jar'], b: 'recyclable', i: 'recycle', w: 'Glass jars recycle just like glass bottles.', p: 'Rinse it out and remove the metal lid — the lid recycles too.' },
    { k: ['perfume bottle'], b: 'recyclable', i: 'recycle', w: 'A glass perfume bottle is glass.', p: 'Remove the spray pump first.' },
    { k: ['broken glass bottle', 'broken glass'], b: 'recyclable', i: 'recycle', w: 'Broken container glass still recycles.', p: 'Wrap sharp pieces in newspaper so nobody gets cut.' },
    { k: ['broken mirror', 'mirror'], b: 'other', i: 'landfill', w: 'Mirrors have a reflective coating, so they melt differently from container glass.', p: 'Wrap the pieces in newspaper and tape them up so handlers stay safe.' },
    { k: ['drinking glass', 'window glass', 'glass pane', 'wine glass'], b: 'other', i: 'landfill', w: 'Drinking and window glass are made to melt at a different temperature than bottles.', p: 'Wrap broken pieces so nobody gets cut.' },

    /* ---- Metal ---- */
    { k: ['aluminum can', 'aluminium can', 'soda can', 'beer can', 'coke can', 'tin can', 'food can', 'soup can', 'can'], b: 'recyclable', i: 'recycle', w: 'Metal cans are among the most valuable things to recycle.', p: 'Rinse it out; no need to remove the label.' },
    { k: ['aluminum foil', 'aluminium foil', 'tin foil', 'foil'], b: 'recyclable', i: 'recycle', w: 'Clean aluminium foil recycles.', p: 'Only if it is clean — scrunch it into a ball first.' },
    { k: ['foil container', 'foil tray', 'foil tray'], b: 'recyclable', i: 'recycle', w: 'Clean foil trays recycle with other aluminium.', p: 'Wipe off food first.' },
    { k: ['dirty foil', 'greasy foil'], b: 'other', i: 'landfill', w: 'Foil covered in food grease cannot be cleaned enough to recycle.' },
    { k: ['metal bottle cap', 'crown cap'], b: 'recyclable', i: 'recycle', w: 'Metal caps recycle with other metals.', p: 'Collect a few in a small tin so they do not fall through sorting.' },
    { k: ['scrap metal', 'old pot', 'old pan', 'metal utensil', 'frying pan'], b: 'recyclable', i: 'recycle', w: 'Scrap metal is recyclable.', p: 'Remove any wooden or plastic handles if you can.' },
    { k: ['pet food can', 'cat food can', 'dog food can'], b: 'recyclable', i: 'recycle', w: 'Metal pet food cans recycle like any tin can.', p: 'Rinse it out.' },

    /* ---- Food & kitchen ---- */
    { k: ['banana peel', 'banana skin'], b: 'kitchen', i: 'compost', w: 'Fruit peels are food waste — they rot down fast.' },
    { k: ['apple core'], b: 'kitchen', i: 'compost', w: 'An apple core is food waste.' },
    { k: ['orange peel', 'citrus peel', 'lemon peel', 'lime peel'], b: 'kitchen', i: 'compost', w: 'Citrus peels are food waste.' },
    { k: ['vegetable peel', 'potato peel', 'carrot peel', 'vegetable scraps', 'veg scraps'], b: 'kitchen', i: 'compost', w: 'Vegetable peelings are food waste.' },
    { k: ['leftover rice', 'leftover food', 'leftovers', 'cooked food', 'leftover'], b: 'kitchen', i: 'compost', w: 'Leftover food belongs with food waste.' },
    { k: ['eggshell', 'egg shell'], b: 'kitchen', i: 'compost', w: 'Eggshells are food waste and add calcium to compost.' },
    { k: ['coffee grounds', 'used coffee grounds'], b: 'kitchen', i: 'compost', w: 'Coffee grounds are food waste and great for compost.' },
    { k: ['tea bag', 'tea leaves', 'used tea'], b: 'kitchen', i: 'compost', w: 'Tea is food waste.', p: 'Remove the staple or string tag if it has one.', pI: 'Check the bag has no plastic mesh — most paper bags compost fine.' },
    { k: ['bones', 'chicken bone', 'fish bone', 'pork bone', 'bone'], b: 'kitchen', i: 'compost', w: 'Small bones are food waste.', wI: 'Municipal compost takes bones; a home compost heap usually cannot.' },
    { k: ['shrimp shell', 'prawn shell', 'seafood shell', 'crab shell'], b: 'kitchen', i: 'compost', w: 'Shellfish shells are food waste.' },
    { k: ['bread', 'stale bread', 'expired bread', 'mouldy bread', 'moldy bread'], b: 'kitchen', i: 'compost', w: 'Stale bread is food waste.' },
    { k: ['fruit pit', 'fruit stone', 'avocado pit', 'mango pit', 'peach pit'], b: 'kitchen', i: 'compost', w: 'Fruit pits are food waste — they just take longer to break down.' },
    { k: ['nutshell', 'walnut shell', 'peanut shell'], b: 'kitchen', i: 'compost', w: 'Nutshells are food waste.' },
    { k: ['wilted flowers', 'flowers', 'dead flowers', 'leaves'], b: 'kitchen', i: 'compost', w: 'Garden trimmings are organic waste.' },
    { k: ['watermelon rind', 'melon rind'], b: 'kitchen', i: 'compost', w: 'Melon rinds are food waste.' },
    { k: ['corn cob'], b: 'kitchen', i: 'compost', w: 'Corn cobs are food waste — they just take a while to rot.' },
    { k: ['onion skin', 'garlic skin'], b: 'kitchen', i: 'compost', w: 'Onion and garlic skins are food waste.' },
    { k: ['coffee filter'], b: 'kitchen', i: 'compost', w: 'A used paper coffee filter is food waste, grounds and all.' },
    { k: ['fruit pulp', 'juice pulp'], b: 'kitchen', i: 'compost', w: 'Juicing pulp is food waste.' },
    { k: ['rotten fruit', 'rotten apple', 'rotten vegetables', 'spoiled food', 'mouldy food', 'moldy food'], b: 'kitchen', i: 'compost', w: 'Spoiled food is still food waste.' },
    { k: ['leftover fish', 'leftover meat', 'leftover chicken', 'leftover pizza', 'pizza slice'], b: 'kitchen', i: 'compost', w: 'Leftover cooked food is food waste.' },
    { k: ['half-eaten sandwich', 'sandwich'], b: 'kitchen', i: 'compost', w: 'A sandwich is food — the bread and filling are food waste.', p: 'If it is in a plastic box, scrape the food out first; the clean box recycles separately.' },
    { k: ['used cooking oil', 'cooking oil', 'waste oil'], b: 'kitchen', i: 'special', w: 'Used cooking oil is kitchen waste — never pour it down the drain.', wI: 'Never pour oil down the drain. Seal it in a bottle and take it to a collection point.', p: 'Let it cool, pour it into a sealed bottle.', pI: 'Seal it in a bottle and drop it at an oil collection point.' },
    { k: ['christmas tree'], b: 'kitchen', i: 'compost', w: 'A real tree is garden waste.', p: 'Remove all decorations and tinsel first.' },

    /* ---- Hazardous / special ---- */
    { k: ['battery', 'aa battery', 'aaa battery'], b: 'hazardous', i: 'special', w: 'Batteries leak toxic metals — they must never go in a household bin.', wI: 'Batteries are hazardous waste. Drop them at a store or recycling centre collection point.', p: 'Tape the ends of lithium batteries before dropping them off.', pI: 'Drop them at a battery collection point — most electronics stores have one.' },
    { k: ['button battery', 'coin battery', 'watch battery'], b: 'hazardous', i: 'special', w: 'Button cells contain toxic metals and are a swallowing hazard.', wI: 'Take button batteries to a battery drop-off — never bin them.' },
    { k: ['phone battery', 'rechargeable battery', 'lithium battery', 'power bank'], b: 'hazardous', i: 'special', w: 'Lithium batteries can catch fire if punctured — they need special handling.', wI: 'Lithium batteries cause fires in waste trucks. Take them to an e-waste drop-off.', p: 'Tape the terminals and keep it away from metal objects.' },
    { k: ['expired medicine', 'old pills', 'medicine', 'pills', 'tablets', 'capsules'], b: 'hazardous', i: 'special', w: 'Old medicine is chemical waste — it must not reach soil or water.', wI: 'Take unused medicine back to a pharmacy — never flush it or bin it.', p: 'Keep it in its original packaging for the take-back.' },
    { k: ['mercury thermometer', 'thermometer'], b: 'hazardous', i: 'special', w: 'A mercury thermometer contains toxic mercury.', wI: 'Mercury is highly toxic. Take it to a hazardous waste facility.', p: 'Do not break it. Put it in a sealed bag if it is already broken.' },
    { k: ['paint', 'old paint', 'paint can'], b: 'hazardous', i: 'special', w: 'Paint contains solvents and heavy metals.', wI: 'Take leftover paint to a hazardous waste collection — never pour it down a drain.' },
    { k: ['pesticide', 'insecticide', 'weed killer', 'rat poison'], b: 'hazardous', i: 'special', w: 'Pesticides are toxic chemicals.', wI: 'Take pesticides to a hazardous waste facility — never pour them away.' },
    { k: ['nail polish', 'nail polish remover'], b: 'hazardous', i: 'special', w: 'Nail polish contains solvents.', wI: 'Take it to a hazardous waste collection.' },
    { k: ['fluorescent tube', 'cfl bulb', 'energy saving bulb', 'fluorescent bulb'], b: 'hazardous', i: 'special', w: 'Fluorescent tubes contain a little mercury.', wI: 'Take fluorescent tubes to a hazardous waste or lamp drop-off.', p: 'Handle gently — do not break it.' },
    { k: ['motor oil', 'engine oil', 'used motor oil'], b: 'hazardous', i: 'special', w: 'Used engine oil is toxic and poisons water.', wI: 'Take used oil to a garage or hazardous waste collection. Never pour it down a drain.' },
    { k: ['lighter'], b: 'hazardous', i: 'special', w: 'Lighters still contain flammable fuel.', wI: 'Take lighters to a hazardous waste collection.' },
    { k: ['aerosol can', 'spray can'], b: 'hazardous', i: 'recycle', w: 'Aerosol cans are pressurised and count as hazardous here.', wI: 'An empty aerosol can is metal — it recycles like a tin can.', p: 'Make sure it is completely empty first.', pI: 'Make sure it is empty, then recycle it with metal cans.' },
    { k: ['old phone', 'broken phone', 'smartphone', 'mobile phone', 'cell phone'], b: 'recyclable', i: 'special', w: 'A phone is full of valuable metals and a battery.', wI: 'Phones are e-waste — take them to a store or e-waste drop-off, never bin them.', p: 'Wipe your data first.' },
    { k: ['charger', 'usb cable', 'cable', 'power adapter'], b: 'recyclable', i: 'special', w: 'Cables and chargers contain copper and other metals.', wI: 'Cables are e-waste — drop them at an electronics collection point.' },
    { k: ['toaster', 'kettle', 'small appliance', 'hair dryer', 'blender'], b: 'recyclable', i: 'special', w: 'Small appliances are mostly metal and recyclable.', wI: 'Small appliances are e-waste — take them to an electronics drop-off.' },
    { k: ['led bulb', 'led light'], b: 'recyclable', i: 'special', w: 'LED bulbs contain recyclable electronics, but no mercury.', wI: 'LED bulbs are e-waste — drop them at an electronics collection point.' },
    { k: ['ink cartridge', 'toner cartridge', 'printer cartridge'], b: 'recyclable', i: 'special', w: 'Cartridges can be refilled or recycled.', wI: 'Take cartridges back to an office-supply store for refilling or recycling.' },
    { k: ['ink', 'toner'], b: 'hazardous', i: 'special', w: 'Loose ink and toner are chemical waste.', wI: 'Take it to a hazardous waste collection.' },
    { k: ['light bulb', 'incandescent bulb', 'old bulb'], b: 'other', i: 'landfill', w: 'Old-style bulbs are glass and metal mixed, and they cannot be recycled.', p: 'Wrap it so it does not break.' },

    /* ---- Other / landfill ---- */
    { k: ['greasy pizza box'], b: 'other', i: 'compost', w: 'Grease soaks into the cardboard, so it cannot be recycled.', wI: 'Grease ruins recycling, but the cardboard still breaks down — compost it if your programme takes food-soiled paper.', p: 'Tear off any clean flaps first — those can still recycle.' },
    { k: ['disposable coffee cup', 'coffee cup', 'takeaway coffee cup', 'paper coffee cup'], b: 'other', i: 'landfill', w: 'Disposable cups are paper lined with plastic — the two layers cannot be separated.', p: 'Take the plastic lid off: a clean lid can recycle separately.' },
    { k: ['tissue', 'napkin', 'used napkin', 'kleenex'], b: 'other', i: 'compost', w: 'Used tissues are soiled paper and cannot be recycled.', wI: 'Food-soiled tissues break down in compost.' },
    { k: ['diaper', 'nappy'], b: 'other', i: 'landfill', w: 'Diapers mix plastic, pulp and waste — nothing in them is recyclable.' },
    { k: ['cigarette butt', 'cigarette'], b: 'other', i: 'landfill', w: 'Cigarette filters are plastic fibre soaked in chemicals.', p: 'Make sure it is fully out first.' },
    { k: ['styrofoam', 'foam box', 'polystyrene', 'foam cup', 'foam egg carton'], b: 'other', i: 'landfill', w: 'Foam is 95% air and almost impossible to recycle economically.', wI: 'Foam is rarely recycled curbside — some drop-off programmes take clean foam.' },
    { k: ['ceramic plate', 'broken mug', 'broken plate', 'ceramic', 'mug'], b: 'other', i: 'landfill', w: 'Ceramics melt at a much higher temperature than glass, so they cannot recycle with it.', p: 'Wrap broken pieces so nobody gets cut.' },
    { k: ['rubber glove', 'latex glove', 'disposable glove'], b: 'other', i: 'landfill', w: 'Disposable gloves are mixed materials and cannot be recycled.' },
    { k: ['cotton swab', 'q-tip', 'cotton bud', 'ear swab'], b: 'other', i: 'landfill', w: 'Cotton swabs are tiny mixed items — they fall through sorting.' },
    { k: ['dental floss', 'floss'], b: 'other', i: 'landfill', w: 'Floss is thin plastic string that tangles sorting machines.' },
    { k: ['hair'], b: 'other', i: 'compost', w: 'Hair is not recyclable.', wI: 'Hair breaks down slowly in compost.' },
    { k: ['pet poop', 'dog poop', 'cat litter', 'dog waste'], b: 'other', i: 'landfill', w: 'Pet waste can carry parasites, so it must not go with food waste.', p: 'Bag it and tie the bag shut.' },
    { k: ['chewing gum', 'gum'], b: 'other', i: 'landfill', w: 'Chewing gum is a synthetic rubber that cannot be recycled.' },
    { k: ['dust', 'vacuum dust', 'vacuum bag'], b: 'other', i: 'landfill', w: 'Household dust is a mix of everything and cannot be sorted.' },
    { k: ['umbrella'], b: 'other', i: 'landfill', w: 'An umbrella mixes metal, fabric and plastic — it cannot be recycled whole.' },
    { k: ['chopsticks', 'disposable chopsticks', 'wooden chopsticks'], b: 'other', i: 'compost', w: 'Disposable chopsticks are treated wood and too small to recycle.', wI: 'Untreated wooden chopsticks break down in compost.' },
    { k: ['toothbrush'], b: 'other', i: 'landfill', w: 'A toothbrush mixes several plastics and nylon bristles.' },
    { k: ['razor', 'disposable razor'], b: 'other', i: 'landfill', w: 'A disposable razor mixes plastic and metal blades.', p: 'Put it in a rigid container so the blade cannot cut anyone.' },
    { k: ['contact lens', 'contact lenses'], b: 'other', i: 'landfill', w: 'Contact lenses are tiny soft plastic — too small to recycle.' },
    { k: ['face mask', 'surgical mask', 'disposable mask'], b: 'other', i: 'landfill', w: 'Disposable masks are layered plastic and cannot be recycled.', p: 'Cut the ear loops first so wildlife cannot get tangled.' },
    { k: ['bandage', 'plaster', 'bandaid'], b: 'other', i: 'landfill', w: 'Used bandages are contaminated and cannot be recycled.' },
    { k: ['cotton pad', 'makeup wipe', 'wet wipe', 'baby wipe'], b: 'other', i: 'landfill', w: 'Wipes are plastic fibres, not paper — they do not break down.', p: 'Never flush wipes, even ones labelled flushable.' },
    { k: ['pen', 'ballpoint pen', 'marker'], b: 'other', i: 'landfill', w: 'A pen mixes plastic, metal and ink — it cannot be recycled.' },
    { k: ['sticky tape', 'sellotape', 'scotch tape', 'tape'], b: 'other', i: 'landfill', w: 'Sticky tape is plastic film with glue — it cannot be recycled.' },
    { k: ['photograph', 'photo print', 'printed photo'], b: 'other', i: 'landfill', w: 'Photo paper has a chemical coating that cannot be recycled.' },
    { k: ['receipt', 'thermal receipt', 'till receipt'], b: 'other', i: 'landfill', w: 'Thermal receipts are coated with chemicals and cannot be recycled.' },
    { k: ['candy wrapper', 'sweet wrapper', 'chocolate wrapper'], b: 'other', i: 'landfill', w: 'Candy wrappers are layered foil and plastic that cannot be separated.' },
    { k: ['chip bag', 'crisp packet', 'snack bag'], b: 'other', i: 'landfill', w: 'Chip bags are layered plastic and foil that cannot be separated.' },
    { k: ['juice box', 'milk carton', 'tetra pak', 'carton'], b: 'recyclable', i: 'recycle', w: 'Drink cartons are paper, plastic and a little foil — specialised plants can recycle them.', wI: 'Cartons recycle in most cities now — check your local programme.', p: 'Empty it and rinse it out.' },
    { k: ['wine cork', 'cork'], b: 'other', i: 'compost', w: 'A cork stopper is natural, but too small to recycle.', wI: 'Natural cork breaks down in compost.' },
    { k: ['instant noodle cup', 'noodle cup', 'cup noodles'], b: 'other', i: 'landfill', w: 'Foam noodle cups are foam plastic — they cannot be recycled.' },
    { k: ['candle', 'wax'], b: 'other', i: 'landfill', w: 'Wax cannot be recycled.' },
    { k: ['crayon'], b: 'other', i: 'landfill', w: 'Crayons are wax and cannot be recycled.' },
    { k: ['eraser', 'rubber'], b: 'other', i: 'landfill', w: 'An eraser is synthetic rubber and cannot be recycled.' },
    { k: ['ruler', 'plastic ruler'], b: 'recyclable', i: 'landfill', w: 'A hard plastic ruler is recyclable plastic.', wI: 'Rigid plastic objects are not packaging, so curbside recycling cannot take them.' },
    { k: ['old clothes', 'worn clothes', 'old clothing'], b: 'recyclable', i: 'special', w: 'Textiles are recyclable — worn clothes become insulation or rags.', wI: 'Donate wearable clothes; take worn-out ones to a textile recycling bin.', p: 'Wash them first if you can.' },
    { k: ['old shoes', 'worn shoes'], b: 'recyclable', i: 'special', w: 'Old shoes are recyclable textiles and rubber.', wI: 'Donate wearable shoes; worn-out pairs go to a textile or shoe recycling bin.' },
    { k: ['stuffed toy', 'plush toy', 'teddy bear', 'soft toy'], b: 'recyclable', i: 'special', w: 'A stuffed toy is mostly textile.', wI: 'Donate a clean toy; otherwise take it to a textile recycling bin.' },
    { k: ['toothpaste tube'], b: 'other', i: 'landfill', w: 'Toothpaste tubes are layered plastic and foil that cannot be separated.' },
    { k: ['coffee pod', 'coffee capsule', 'nespresso pod'], b: 'other', i: 'landfill', w: 'Coffee pods mix plastic or aluminium with coffee grounds.', wI: 'Most pods are landfill — some brands run their own take-back scheme.', p: 'Check the brand for a take-back programme.' },
    { k: ['blister pack', 'medicine blister pack', 'pill pack'], b: 'other', i: 'landfill', w: 'Blister packs glue foil to plastic, so they cannot be separated.', p: 'Empty packs go here — the pills themselves are hazardous waste.' }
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

  function normPhrase(p) {
    return p.toLowerCase().split(' ').map(singularize).join(' ');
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
      if (m.rule.b === primary.rule.b && m.rule.i === primary.rule.i) continue;
      seen[m.rule.k[0]] = true;
      also.push(m.rule);
    }
    return { primary: primary.rule, also: also, score: primary.score };
  }

  function binFor(mode, rule) {
    var key = mode === 'beijing' ? rule.b : rule.i;
    var list = BINS[mode];
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === key) return list[i];
    }
    return null;
  }

  function whyFor(mode, rule) {
    if (mode === 'intl' && rule.wI) return rule.wI;
    return rule.w;
  }

  function prepFor(mode, rule) {
    if (mode === 'intl' && rule.pI) return rule.pI;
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
