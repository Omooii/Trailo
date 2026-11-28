/* Trailo — hunt lists.
   Hand-written item banks: 4 places, each item tagged with the age groups
   it suits. Lists are picked deterministically (seeded shuffle) so the same
   place + age group always gives the same 12-item list.
   Age keys: "5-8" (kids 5-8), "9-12" (kids 9-12), "teen" (teens & adults),
   "mixed" (mixed family, youngest sets the bar). */
(function (root) {
  var AGE_GROUPS = {
    "5-8":   { label: "Kids 5–8",   desc: "Simple, concrete things to spot" },
    "9-12":  { label: "Kids 9–12",  desc: "A little trickier, needs a good look" },
    "teen":  { label: "Teens & Adults", desc: "Observations and details" },
    "mixed": { label: "Mixed Family", desc: "Fun for every age together" }
  };

  var PLACES = {
    park: {
      name: "Park", icon: "🌳",
      desc: "Trees, paths, grass and birds",
      items: [
        { key: "park-yellow-flower", text: "A yellow flower", hint: "Look near the grass or flower beds.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-smooth-round-stone", text: "A smooth round stone", hint: "Check the paths and edges.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-leaf-bigger-than-your-hand", text: "A leaf bigger than your hand", hint: "Compare it with your palm.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-feather", text: "A feather", hint: "Birds leave them on the grass.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-tree-with-rough-bark", text: "A tree with rough bark", hint: "Run your hand over the trunk.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-bench-to-sit-on", text: "A bench to sit on", hint: "Somewhere to rest your legs.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-bug-with-six-legs", text: "A bug with six legs", hint: "Ants and beetles count. Look, don't touch.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-something-that-makes-a-shadow", text: "Something that makes a shadow", hint: "Trees, fences, even you.", ages: ["9-12","teen","mixed"] },
        { key: "park-puddle-or-wet-patch", text: "A puddle or wet patch", hint: "After rain, or near a tap.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-sign-with-words-on-it", text: "A sign with words on it", hint: "Park rules, names, directions.", ages: ["9-12","teen","mixed"] },
        { key: "park-path-that-splits-in-two", text: "A path that splits in two", hint: "Where do the two ways go?", ages: ["9-12","teen","mixed"] },
        { key: "park-something-red-in-nature", text: "Something red in nature", hint: "A berry, a flower, a leaf.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-pinecone-or-seed-pod", text: "A pinecone or seed pod", hint: "Under the big trees.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-bird-singing-or-calling", text: "A bird singing or calling", hint: "Listen first, then look up.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-leaf-with-a-hole-in-it", text: "A leaf with a hole in it", hint: "Something has been nibbling.", ages: ["9-12","teen","mixed"] },
        { key: "park-stick-shaped-like-a-letter", text: "A stick shaped like a letter", hint: "Y, V, L — any letter counts.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-white-fluffy-dandelion", text: "A white fluffy dandelion", hint: "Make a wish, then photograph it.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-something-that-smells-nice", text: "Something that smells nice", hint: "Flowers, fresh grass, rain.", ages: ["9-12","teen","mixed"] },
        { key: "park-animal-home", text: "An animal home", hint: "A nest, a burrow, a hole in a tree.", ages: ["9-12","teen","mixed"] },
        { key: "park-mushroom-or-fungus", text: "A mushroom or fungus", hint: "Look only, never touch or eat.", ages: ["teen","mixed"] },
        { key: "park-reflection-in-water", text: "A reflection in water", hint: "A puddle or pond can mirror the sky.", ages: ["9-12","teen","mixed"] },
        { key: "park-three-different-leaf-shapes", text: "Three different leaf shapes", hint: "Round, pointy, jagged — find three.", ages: ["9-12","teen","mixed"] },
        { key: "park-piece-of-bark-that-fell-off", text: "A piece of bark that fell off", hint: "On the ground near a trunk.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "park-something-that-moves-in-the-wind", text: "Something that moves in the wind", hint: "Leaves, grass, a flag.", ages: ["5-8","9-12","teen","mixed"] }
      ]
    },
    campsite: {
      name: "Campsite", icon: "⛺",
      desc: "Tents, fire rings and forest floor",
      items: [
        { key: "campsite-tent-peg-or-guy-rope", text: "A tent peg or guy rope", hint: "Holding a tent down.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-fire-ring-of-stones", text: "A fire ring of stones", hint: "A circle where fires are made.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-long-thin-stick", text: "A long thin stick", hint: "Perfect for marshmallows.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-pinecone", text: "A pinecone", hint: "Under the pine trees.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-flat-rock-to-sit-on", text: "A flat rock to sit on", hint: "Nature's chair.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-smoke-rising", text: "Smoke rising", hint: "From a fire or a barbecue.", ages: ["9-12","teen","mixed"] },
        { key: "campsite-something-that-crunches-underfoot", text: "Something that crunches underfoot", hint: "Dry leaves, twigs, gravel.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-flashlight-beam", text: "A flashlight beam", hint: "Light in the dark.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-the-sun-through-the-trees", text: "The sun through the trees", hint: "Look for rays between branches.", ages: ["9-12","teen","mixed"] },
        { key: "campsite-footprint-in-the-dirt", text: "A footprint in the dirt", hint: "Human or animal — either counts.", ages: ["9-12","teen","mixed"] },
        { key: "campsite-tree-you-can-hug", text: "A tree you can hug", hint: "Arms all the way around the trunk.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-feather", text: "A feather", hint: "On the ground, or caught in a branch.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-log-to-balance-on", text: "A log to balance on", hint: "Walk across it like a bridge.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-something-that-smells-like-smoke", text: "Something that smells like smoke", hint: "Campfire smell in the air.", ages: ["9-12","teen","mixed"] },
        { key: "campsite-spider-web", text: "A spider web", hint: "Between branches, sparkling with dew.", ages: ["9-12","teen","mixed"] },
        { key: "campsite-rock-with-moss-on-it", text: "A rock with moss on it", hint: "Soft, green and damp.", ages: ["9-12","teen","mixed"] },
        { key: "campsite-knot-in-a-rope", text: "A knot in a rope", hint: "Tied tight by a camper.", ages: ["teen","mixed"] },
        { key: "campsite-water-bottle", text: "A water bottle", hint: "Every camper carries one.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-leaf-that-floats", text: "A leaf that floats", hint: "Drop it in a puddle or stream.", ages: ["9-12","teen","mixed"] },
        { key: "campsite-sound-you-cant-see", text: "A sound you can't see", hint: "A bird, a rustle, a snap.", ages: ["9-12","teen","mixed"] },
        { key: "campsite-patch-of-shade", text: "A patch of shade", hint: "Cool ground under a big tree.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "campsite-twig-shaped-like-a-y", text: "A twig shaped like a Y", hint: "A natural fork in the wood.", ages: ["5-8","9-12","teen","mixed"] }
      ]
    },
    garden: {
      name: "Garden", icon: "🌻",
      desc: "Flowers, vegetables and busy insects",
      items: [
        { key: "garden-red-tomato-or-red-fruit", text: "A red tomato or red fruit", hint: "Ripe and ready to pick.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-bee-on-a-flower", text: "A bee on a flower", hint: "Busy collecting pollen. Watch quietly.", ages: ["9-12","teen","mixed"] },
        { key: "garden-watering-can-or-hose", text: "A watering can or hose", hint: "What keeps the garden alive.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-herb-you-can-smell", text: "A herb you can smell", hint: "Mint, basil or rosemary — rub a leaf.", ages: ["9-12","teen","mixed"] },
        { key: "garden-vegetable-growing-underground", text: "A vegetable growing underground", hint: "Carrot tops or onions poking out.", ages: ["9-12","teen","mixed"] },
        { key: "garden-butterfly", text: "A butterfly", hint: "Colourful wings, gentle flight.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-seed-packet", text: "A seed packet", hint: "In the shed or near the beds.", ages: ["9-12","teen","mixed"] },
        { key: "garden-worm-in-the-soil", text: "A worm in the soil", hint: "Lift a stone or dig gently.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-flower-with-five-petals", text: "A flower with five petals", hint: "Count them carefully.", ages: ["9-12","teen","mixed"] },
        { key: "garden-something-green-you-can-eat", text: "Something green you can eat", hint: "Lettuce, peas, herbs.", ages: ["9-12","teen","mixed"] },
        { key: "garden-garden-decoration", text: "A garden decoration", hint: "A gnome, a statue, a wind chime.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-ladybug", text: "A ladybug", hint: "Red with black spots, on a leaf.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-leaf-with-dew-on-it", text: "A leaf with dew on it", hint: "Best in the early morning.", ages: ["9-12","teen","mixed"] },
        { key: "garden-pot-with-a-plant-in-it", text: "A pot with a plant in it", hint: "On a step or a shelf.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-fence-post", text: "A fence post", hint: "Holding the garden boundary.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-ripe-fruit-on-a-tree-or-bush", text: "A ripe fruit on a tree or bush", hint: "Ready to eat, not green.", ages: ["9-12","teen","mixed"] },
        { key: "garden-sprinkler-or-water-drops", text: "A sprinkler or water drops", hint: "Water in the air or on leaves.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-stone-border-or-edging", text: "A stone border or edging", hint: "Stones lining a bed or path.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-compost-pile-or-heap", text: "A compost pile or heap", hint: "Where old plants turn to soil.", ages: ["teen","mixed"] },
        { key: "garden-sprout-with-two-leaves", text: "A sprout with two leaves", hint: "A baby plant just starting.", ages: ["9-12","teen","mixed"] },
        { key: "garden-flower-that-opens-in-the-sun", text: "A flower that opens in the sun", hint: "Closed at night, open by day.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "garden-gardening-glove", text: "A gardening glove", hint: "Muddy fingers stay clean.", ages: ["5-8","9-12","teen","mixed"] }
      ]
    },
    beach: {
      name: "Beach", icon: "🏖️",
      desc: "Sand, shells, waves and rock pools",
      items: [
        { key: "beach-shell-with-a-spiral", text: "A shell with a spiral", hint: "Twists round like a snail.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-smooth-pebble", text: "A smooth pebble", hint: "Worn soft by the sea.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-piece-of-seaweed", text: "A piece of seaweed", hint: "Green or brown, washed ashore.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-crab-or-a-crab-shell", text: "A crab or a crab shell", hint: "Near rocks or in a rock pool.", ages: ["9-12","teen","mixed"] },
        { key: "beach-footprint-in-the-sand", text: "A footprint in the sand", hint: "Yours counts — make one!", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-wave-that-reaches-your-toes", text: "A wave that reaches your toes", hint: "Stand at the water's edge.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-something-white", text: "Something white", hint: "A shell, foam, a feather.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-rock-pool", text: "A rock pool", hint: "A little sea left behind by the tide.", ages: ["9-12","teen","mixed"] },
        { key: "beach-feather-on-the-sand", text: "A feather on the sand", hint: "Left by a gull.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-piece-of-driftwood", text: "A piece of driftwood", hint: "A stick the sea brought in.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-shadow-on-the-sand", text: "A shadow on the sand", hint: "Yours, or a rock's, or a bird's.", ages: ["9-12","teen","mixed"] },
        { key: "beach-seagull-or-shore-bird", text: "A seagull or shore bird", hint: "Listen for the cry.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-shell-with-a-hole-in-it", text: "A shell with a hole in it", hint: "The sea wore it through.", ages: ["9-12","teen","mixed"] },
        { key: "beach-something-that-sparkles-in-the-sand", text: "Something that sparkles in the sand", hint: "Mica, quartz, wet grains.", ages: ["9-12","teen","mixed"] },
        { key: "beach-jellyfish", text: "A jellyfish", hint: "Look only — never touch.", ages: ["teen","mixed"] },
        { key: "beach-sandcastle-or-sand-shape", text: "A sandcastle or sand shape", hint: "Build one, or find one.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-tide-line-of-shells-and-seaweed", text: "A tide line of shells and seaweed", hint: "Where the last high tide stopped.", ages: ["9-12","teen","mixed"] },
        { key: "beach-birds-footprint", text: "A bird's footprint", hint: "Tiny three-toed tracks in wet sand.", ages: ["9-12","teen","mixed"] },
        { key: "beach-stone-with-stripes", text: "A stone with stripes", hint: "Layers of colour in one rock.", ages: ["9-12","teen","mixed"] },
        { key: "beach-sea-foam", text: "Sea foam", hint: "White bubbles at the water's edge.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-shell-smaller-than-your-thumb", text: "A shell smaller than your thumb", hint: "Tiny treasure hunting.", ages: ["5-8","9-12","teen","mixed"] },
        { key: "beach-something-the-sea-left-behind", text: "Something the sea left behind", hint: "Anything that came in with the tide.", ages: ["9-12","teen","mixed"] }
      ]
    }
  };

  var DURATIONS = [15, 20, 30]; // minutes
  var TEAM_COLORS = [
    { name: "Red",    hex: "#e5484d" },
    { name: "Blue",   hex: "#3e7bfa" },
    { name: "Green",  hex: "#2f9e44" },
    { name: "Orange", hex: "#f08c00" }
  ];

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Deterministic 12-item list for a place + age group.
  function getHuntList(placeKey, ageKey) {
    var place = PLACES[placeKey];
    if (!place) throw new Error("unknown place: " + placeKey);
    if (!AGE_GROUPS[ageKey]) throw new Error("unknown age group: " + ageKey);
    var pool = place.items.filter(function (it) { return it.ages.indexOf(ageKey) !== -1; });
    var rnd = mulberry32(hashStr(placeKey + ":" + ageKey));
    var arr = pool.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr.slice(0, 12).map(function (it, idx) {
      return { id: placeKey + "-" + ageKey + "-" + idx, key: it.key, text: it.text, hint: it.hint };
    });
  }

  var api = {
    AGE_GROUPS: AGE_GROUPS, PLACES: PLACES, DURATIONS: DURATIONS,
    TEAM_COLORS: TEAM_COLORS, getHuntList: getHuntList
  };
  root.TRAILO_DATA = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
