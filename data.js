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
        { text: "A yellow flower", hint: "Look near the grass or flower beds.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A smooth round stone", hint: "Check the paths and edges.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A leaf bigger than your hand", hint: "Compare it with your palm.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A feather", hint: "Birds leave them on the grass.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A tree with rough bark", hint: "Run your hand over the trunk.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A bench to sit on", hint: "Somewhere to rest your legs.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A bug with six legs", hint: "Ants and beetles count. Look, don't touch.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "Something that makes a shadow", hint: "Trees, fences, even you.", ages: ["9-12","teen","mixed"] },
        { text: "A puddle or wet patch", hint: "After rain, or near a tap.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A sign with words on it", hint: "Park rules, names, directions.", ages: ["9-12","teen","mixed"] },
        { text: "A path that splits in two", hint: "Where do the two ways go?", ages: ["9-12","teen","mixed"] },
        { text: "Something red in nature", hint: "A berry, a flower, a leaf.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A pinecone or seed pod", hint: "Under the big trees.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A bird singing or calling", hint: "Listen first, then look up.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A leaf with a hole in it", hint: "Something has been nibbling.", ages: ["9-12","teen","mixed"] },
        { text: "A stick shaped like a letter", hint: "Y, V, L — any letter counts.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A white fluffy dandelion", hint: "Make a wish, then photograph it.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "Something that smells nice", hint: "Flowers, fresh grass, rain.", ages: ["9-12","teen","mixed"] },
        { text: "An animal home", hint: "A nest, a burrow, a hole in a tree.", ages: ["9-12","teen","mixed"] },
        { text: "A mushroom or fungus", hint: "Look only, never touch or eat.", ages: ["teen","mixed"] },
        { text: "A reflection in water", hint: "A puddle or pond can mirror the sky.", ages: ["9-12","teen","mixed"] },
        { text: "Three different leaf shapes", hint: "Round, pointy, jagged — find three.", ages: ["9-12","teen","mixed"] },
        { text: "A piece of bark that fell off", hint: "On the ground near a trunk.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "Something that moves in the wind", hint: "Leaves, grass, a flag.", ages: ["5-8","9-12","teen","mixed"] }
      ]
    },
    campsite: {
      name: "Campsite", icon: "⛺",
      desc: "Tents, fire rings and forest floor",
      items: [
        { text: "A tent peg or guy rope", hint: "Holding a tent down.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A fire ring of stones", hint: "A circle where fires are made.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A long thin stick", hint: "Perfect for marshmallows.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A pinecone", hint: "Under the pine trees.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A flat rock to sit on", hint: "Nature's chair.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "Smoke rising", hint: "From a fire or a barbecue.", ages: ["9-12","teen","mixed"] },
        { text: "Something that crunches underfoot", hint: "Dry leaves, twigs, gravel.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A flashlight beam", hint: "Light in the dark.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "The sun through the trees", hint: "Look for rays between branches.", ages: ["9-12","teen","mixed"] },
        { text: "A footprint in the dirt", hint: "Human or animal — either counts.", ages: ["9-12","teen","mixed"] },
        { text: "A tree you can hug", hint: "Arms all the way around the trunk.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A feather", hint: "On the ground, or caught in a branch.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A log to balance on", hint: "Walk across it like a bridge.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "Something that smells like smoke", hint: "Campfire smell in the air.", ages: ["9-12","teen","mixed"] },
        { text: "A spider web", hint: "Between branches, sparkling with dew.", ages: ["9-12","teen","mixed"] },
        { text: "A rock with moss on it", hint: "Soft, green and damp.", ages: ["9-12","teen","mixed"] },
        { text: "A knot in a rope", hint: "Tied tight by a camper.", ages: ["teen","mixed"] },
        { text: "A water bottle", hint: "Every camper carries one.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A leaf that floats", hint: "Drop it in a puddle or stream.", ages: ["9-12","teen","mixed"] },
        { text: "A sound you can't see", hint: "A bird, a rustle, a snap.", ages: ["9-12","teen","mixed"] },
        { text: "A patch of shade", hint: "Cool ground under a big tree.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A twig shaped like a Y", hint: "A natural fork in the wood.", ages: ["5-8","9-12","teen","mixed"] }
      ]
    },
    garden: {
      name: "Garden", icon: "🌻",
      desc: "Flowers, vegetables and busy insects",
      items: [
        { text: "A red tomato or red fruit", hint: "Ripe and ready to pick.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A bee on a flower", hint: "Busy collecting pollen. Watch quietly.", ages: ["9-12","teen","mixed"] },
        { text: "A watering can or hose", hint: "What keeps the garden alive.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A herb you can smell", hint: "Mint, basil or rosemary — rub a leaf.", ages: ["9-12","teen","mixed"] },
        { text: "A vegetable growing underground", hint: "Carrot tops or onions poking out.", ages: ["9-12","teen","mixed"] },
        { text: "A butterfly", hint: "Colourful wings, gentle flight.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A seed packet", hint: "In the shed or near the beds.", ages: ["9-12","teen","mixed"] },
        { text: "A worm in the soil", hint: "Lift a stone or dig gently.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A flower with five petals", hint: "Count them carefully.", ages: ["9-12","teen","mixed"] },
        { text: "Something green you can eat", hint: "Lettuce, peas, herbs.", ages: ["9-12","teen","mixed"] },
        { text: "A garden decoration", hint: "A gnome, a statue, a wind chime.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A ladybug", hint: "Red with black spots, on a leaf.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A leaf with dew on it", hint: "Best in the early morning.", ages: ["9-12","teen","mixed"] },
        { text: "A pot with a plant in it", hint: "On a step or a shelf.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A fence post", hint: "Holding the garden boundary.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A ripe fruit on a tree or bush", hint: "Ready to eat, not green.", ages: ["9-12","teen","mixed"] },
        { text: "A sprinkler or water drops", hint: "Water in the air or on leaves.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A stone border or edging", hint: "Stones lining a bed or path.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A compost pile or heap", hint: "Where old plants turn to soil.", ages: ["teen","mixed"] },
        { text: "A sprout with two leaves", hint: "A baby plant just starting.", ages: ["9-12","teen","mixed"] },
        { text: "A flower that opens in the sun", hint: "Closed at night, open by day.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A gardening glove", hint: "Muddy fingers stay clean.", ages: ["5-8","9-12","teen","mixed"] }
      ]
    },
    beach: {
      name: "Beach", icon: "🏖️",
      desc: "Sand, shells, waves and rock pools",
      items: [
        { text: "A shell with a spiral", hint: "Twists round like a snail.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A smooth pebble", hint: "Worn soft by the sea.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A piece of seaweed", hint: "Green or brown, washed ashore.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A crab or a crab shell", hint: "Near rocks or in a rock pool.", ages: ["9-12","teen","mixed"] },
        { text: "A footprint in the sand", hint: "Yours counts — make one!", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A wave that reaches your toes", hint: "Stand at the water's edge.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "Something white", hint: "A shell, foam, a feather.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A rock pool", hint: "A little sea left behind by the tide.", ages: ["9-12","teen","mixed"] },
        { text: "A feather on the sand", hint: "Left by a gull.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A piece of driftwood", hint: "A stick the sea brought in.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A shadow on the sand", hint: "Yours, or a rock's, or a bird's.", ages: ["9-12","teen","mixed"] },
        { text: "A seagull or shore bird", hint: "Listen for the cry.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A shell with a hole in it", hint: "The sea wore it through.", ages: ["9-12","teen","mixed"] },
        { text: "Something that sparkles in the sand", hint: "Mica, quartz, wet grains.", ages: ["9-12","teen","mixed"] },
        { text: "A jellyfish", hint: "Look only — never touch.", ages: ["teen","mixed"] },
        { text: "A sandcastle or sand shape", hint: "Build one, or find one.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A tide line of shells and seaweed", hint: "Where the last high tide stopped.", ages: ["9-12","teen","mixed"] },
        { text: "A bird's footprint", hint: "Tiny three-toed tracks in wet sand.", ages: ["9-12","teen","mixed"] },
        { text: "A stone with stripes", hint: "Layers of colour in one rock.", ages: ["9-12","teen","mixed"] },
        { text: "Sea foam", hint: "White bubbles at the water's edge.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "A shell smaller than your thumb", hint: "Tiny treasure hunting.", ages: ["5-8","9-12","teen","mixed"] },
        { text: "Something the sea left behind", hint: "Anything that came in with the tide.", ages: ["9-12","teen","mixed"] }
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
      return { id: placeKey + "-" + ageKey + "-" + idx, text: it.text, hint: it.hint };
    });
  }

  var api = {
    AGE_GROUPS: AGE_GROUPS, PLACES: PLACES, DURATIONS: DURATIONS,
    TEAM_COLORS: TEAM_COLORS, getHuntList: getHuntList
  };
  root.TRAILO_DATA = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
