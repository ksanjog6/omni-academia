import { NCERTGrade, NCERTSubject } from '../types';

export const NCERT_CLASSES = [
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
];

export const NCERT_SUBJECTS = [
  'Mathematics',
  'Science/EVS',
  'English',
  'Hindi',
  'Social Science',
];

// Compact structured syllabus database containing full CBSE/NCERT courses
const syllabusMetadata: {
  [grade: string]: {
    [subject: string]: {
      chapterTitle: string;
      topics: string[];
    }[];
  };
} = {
  'Class 1': {
    'Mathematics': [
      { chapterTitle: 'Shapes and Space', topics: ['Inside and Outside', 'Bigger and Smaller', 'Top and Bottom', 'Nearer and Farther', 'On and Under'] },
      { chapterTitle: 'Numbers from One to Nine', topics: ['Matching Groups', 'Counting 1 to 5', 'Counting 6 to 9', 'More and Less', 'Concept of Zero'] },
      { chapterTitle: 'Addition', topics: ['One More', 'Altogether Counts', 'Addition with Pictures', 'Simple Addition Stories'] },
      { chapterTitle: 'Subtraction', topics: ['Take Away', 'Remaining Objects', 'Subtraction with Pictures', 'Simple Subtraction Stories'] },
      { chapterTitle: 'Numbers from Ten to Twenty', topics: ['Bundling tens', 'Tens and Ones places', 'Counting up to 20'] },
      { chapterTitle: 'Time', topics: ['Morning and Night', 'Daily routine sequence', 'Days of the Week'] },
      { chapterTitle: 'Measurement', topics: ['Longer and Shorter', 'Taller and Shorter', 'Heavier and Lighter', 'Thicker and Thinner'] },
      { chapterTitle: 'Numbers from Twenty-one to Fifty', topics: ['Counting sequences', 'Tens and Ones decomposition'] },
      { chapterTitle: 'Data Handling', topics: ['Sorting shapes', 'Counting frequencies', 'Simple visual lists'] },
      { chapterTitle: 'Patterns', topics: ['Alternating shape sequences', 'Repeating pattern completions'] },
      { chapterTitle: 'Money', topics: ['Coins of India', 'Rupee notes identification', 'Making exact change'] }
    ],
    'Science/EVS': [
      { chapterTitle: 'About Me & My Body', topics: ['Body parts identification', 'Five Sense Organs', 'Daily cleanliness hygiene'] },
      { chapterTitle: 'My Family & Home', topics: ['Nuclear and joint families', 'Helping parents', 'Types of houses'] },
      { chapterTitle: 'Food We Eat', topics: ['Healthy fruits & vegetables', 'Sources of food', 'Three main meals'] },
      { chapterTitle: 'Clothes We Wear', topics: ['Seasonal clothing', 'School uniform', 'Care of clothes'] },
      { chapterTitle: 'Our Safety Habits', topics: ['Safety at home', 'Safety on the road', 'School playground rules'] },
      { chapterTitle: 'Our Environment', topics: ['Clean air and water', 'Keeping parks green', 'Simple recycling habits'] }
    ],
    'English': [
      { chapterTitle: 'A Happy Child', topics: ['Poem recitation', 'Feelings and happiness', 'Colors matching'] },
      { chapterTitle: 'Three Little Pigs', topics: ['Story comprehension', 'Building materials', 'Opposite words'] },
      { chapterTitle: 'After a Bath', topics: ['Poem on personal care', 'Drying body parts', 'Rhyming words'] },
      { chapterTitle: 'Lalu and Peelu', topics: ['Story of sharing', 'Colors (Red vs Yellow)', 'Spicy and Sweet tastes'] },
      { chapterTitle: 'One Little Kitten', topics: ['Numbers word matching', 'Adjectives of emotions', 'Animals and habitats'] }
    ],
    'Hindi': [
      { chapterTitle: 'झूला', topics: ['सस्वर वाचन', 'झूले के खेल', 'पहाड़ों का दृश्य'] },
      { chapterTitle: 'आम की कहानी', topics: ['चित्र कथा वर्णन', 'पेड़ और पक्षी', 'सच्चा मित्र'] },
      { chapterTitle: 'आम की टोकरी', topics: ['टोकरी और गिनती', 'स्वादिष्ट फल', 'कविता पठन'] },
      { chapterTitle: 'पत्ते ही पत्ते', topics: ['पत्तियां और पेड़', 'आकार और स्पर्श', 'हरा रंग'] },
      { chapterTitle: 'पकौड़ी', topics: ['व्यंजन और स्वाद', 'पकौड़ी बनाना', 'सच्चा स्वाद'] }
    ],
    'Social Science': [
      { chapterTitle: 'My Family & Home', topics: ['Roles of family members', 'Home chores coordination', 'Respecting elders'] },
      { chapterTitle: 'My School', topics: ['Classroom guidelines', 'School staff helpers', 'Playground manners'] },
      { chapterTitle: 'Our Neighborhood', topics: ['Essential markets', 'Hospitals and Clinics', 'Post Office services'] },
      { chapterTitle: 'Festivals We Celebrate', topics: ['National days celebration', 'Religious festivals harmony', 'Harvest celebrations'] },
      { chapterTitle: 'People Who Help Us', topics: ['Doctors and Nurses', 'Firefighters', 'Police Officers', 'Teachers'] }
    ]
  },
  'Class 2': {
    'Mathematics': [
      { chapterTitle: 'What is Long, What is Round?', topics: ['Rolling vs Sliding', 'Naming shapes', 'Tallest tower challenge'] },
      { chapterTitle: 'Counting in Groups', topics: ['Pairing up', 'Estimating groups of tens', 'Skip counting by 2s and 5s'] },
      { chapterTitle: 'How Much Can You Carry?', topics: ['Heavier or lighter balance', 'Double weights comparison', 'Estimating capacities'] },
      { chapterTitle: 'Numbers 51 to 100', topics: ['Tens and Ones places', 'Writing in words', 'Before, Between, After numbers'] },
      { chapterTitle: 'Patterns of Numbers', topics: ['Increasing progressions', 'Decreasing progressions', 'Pattern codes'] },
      { chapterTitle: 'Footprints', topics: ['Tracing animal shapes', 'Identifying outlines', '2D projection of 3D objects'] },
      { chapterTitle: 'Tens and Ones Additions', topics: ['Addition without carrying', 'Word problems in marketplace'] },
      { chapterTitle: 'My Funday', topics: ['Days of the week sequence', 'Calendar events reading'] }
    ],
    'Science/EVS': [
      { chapterTitle: 'Plants Around Us', topics: ['Trees, Shrubs, and Herbs', 'Parts of a plant', 'Uses of leaves and stems'] },
      { chapterTitle: 'Animals: Food & Shelter', topics: ['Domestic vs Wild animals', 'Herbivores and Carnivores', 'Animal homes'] },
      { chapterTitle: 'My Senses and Hygiene', topics: ['Sensory organs usage', 'Brushing and Bathing habits', 'Trimmed nails importance'] },
      { chapterTitle: 'Our Neighborhood Services', topics: ['Post office services', 'Bank savings basic concept', 'Police station safety'] },
      { chapterTitle: 'Air and Weather', topics: ['Composition of wind', 'Summer, Winter, and Monsoon', 'Clothing based on season'] }
    ],
    'English': [
      { chapterTitle: 'First Day at School', topics: ['Poem recitation', 'First day feelings', 'School bag list'] },
      { chapterTitle: 'Haldias Adventure', topics: ['Reading practice', 'Meeting the giraffe', 'Prepositions (on, under, in)'] },
      { chapterTitle: 'I am Lucky!', topics: ['Poem on thankfulness', 'Action verbs', 'Spelling checks'] },
      { chapterTitle: 'I Want', topics: ['Comprehension of monkey story', 'Self-acceptance values', 'Plural words'] },
      { chapterTitle: 'Smile', topics: ['Poem on smiles', 'Rhyming adjectives', 'Synonyms search'] }
    ],
    'Hindi': [
      { chapterTitle: 'ऊँट चला', topics: ['कविता वाचन', 'ऊँट की पीठ और रेगिस्तान', 'शब्दार्थ'] },
      { chapterTitle: 'भालू ने खेली फुटबॉल', topics: ['खेल कथा पठन', 'सर्दियों का मौसम', 'व्यायाम और खेल'] },
      { chapterTitle: 'म्याऊँ, म्याऊँ!', topics: ['चूहा और बिल्ली कविता', 'डर और बहादुरी', 'तुकांत शब्द'] },
      { chapterTitle: 'अधिक बलवान कौन?', topics: ['सूरज और हवा की कहानी', 'विनम्रता का महत्व', 'विपरीत शब्द'] },
      { chapterTitle: 'बहुत हुआ', topics: ['बारिश और पानी', 'घर के खेल', 'कविता पठन'] }
    ],
    'Social Science': [
      { chapterTitle: 'Our Neighborhood', topics: ['Local public resources', 'Cleaning community parks', 'Respecting public properties'] },
      { chapterTitle: 'Our Country India', topics: ['National Flag (Tiranga)', 'National Anthem & Symbols', 'Diverse states basic intro'] },
      { chapterTitle: 'Directions and Maps', topics: ['East, West, North, South', 'Compass basic utility', 'Local school map sketch'] },
      { chapterTitle: 'Means of Transport', topics: ['Land transport modes', 'Water transport safety', 'Air transport speed'] },
      { chapterTitle: 'Good Citizenship', topics: ['Queue system discipline', 'Helping visually impaired', 'Garbage bin usage'] }
    ]
  },
  'Class 3': {
    'Mathematics': [
      { chapterTitle: 'Where to Look From', topics: ['Top, Side, and Front views', 'Mirror halves symmetry', 'Dot grid designs'] },
      { chapterTitle: 'Fun with Numbers', topics: ['Three-digit numbers', 'Expanded form and short form', 'Century runs in cricket'] },
      { chapterTitle: 'Give and Take', topics: ['Mental additions of tens', 'Subtraction on number grids', 'Word problems'] },
      { chapterTitle: 'Long and Short', topics: ['Centimeter and Meter measures', 'Measuring heights', 'Estimating distance maps'] },
      { chapterTitle: 'Shapes and Designs', topics: ['Edges and corners', 'Tangrams (5 and 7 piece)', 'Tessellation tiling patterns'] },
      { chapterTitle: 'Time Goes On', topics: ['Seconds vs Minutes vs Hours', 'Reading analog clocks', 'Birth certificate chronology'] },
      { chapterTitle: 'Who is Heavier?', topics: ['Kilograms and Grams', 'Balance scale conversions', 'Estimating grocery bags'] },
      { chapterTitle: 'How Many Times?', topics: ['Multiplication as repeated addition', 'Skipping steps', 'Multiplication Tables 2 to 10'] }
    ],
    'Science/EVS': [
      { chapterTitle: 'Poonams Day Out', topics: ['Observing animal behaviors', 'Crawling, Flying, Walking beasts', 'Classification by movement'] },
      { chapterTitle: 'The Plant Fairy', topics: ['Leaf patterns and textures', 'Chlorophyll and photosynthesis intro', 'Trunk girth estimation'] },
      { chapterTitle: 'Water O Water!', topics: ['Importance of fresh water', 'Natural sources of water', 'Water conservation steps'] },
      { chapterTitle: 'Our First School', topics: ['Family as the base of education', 'Family values and habits', 'Responsibility sharing'] },
      { chapterTitle: 'Chhotus House', topics: ['Dividing house into functional zones', 'Insects and micro-guests in home', 'Festive decorations'] },
      { chapterTitle: 'Foods We Eat', topics: ['Regional diets of India', 'Nutritional variety benefits', 'Uncooked vs Cooked foods'] }
    ],
    'English': [
      { chapterTitle: 'Good Morning', topics: ['Poem recitation', 'Nature wake up cues', 'Nouns and verbs identification'] },
      { chapterTitle: 'The Magic Garden', topics: ['Reading story', 'Flora and fauna vocabulary', 'Pronouns practice'] },
      { chapterTitle: 'Bird Talk', topics: ['Robin and Jay poem', 'Insect diets comparison', 'Plural spelling endings'] },
      { chapterTitle: 'Nina and the Baby Sparrows', topics: ['Story of kindness', 'Expressing concern', 'Past tense regular verbs'] },
      { chapterTitle: 'Little by Little', topics: ['Acorn growing into Oak', 'Pre-fixes (un, dis)', 'Plant growth timeline'] }
    ],
    'Hindi': [
      { chapterTitle: 'कक्कू', topics: ['कविता गायन', 'चिढ़ने वाले बच्चे', 'सच्चा मित्र गुण'] },
      { chapterTitle: 'शेखीबाज़ मक्खी', topics: ['शेर और मक्खी कहानी', 'घमंड का अंत', 'मुहावरे'] },
      { chapterTitle: 'चाँद वाली अम्मा', topics: ['अम्मा और आसमान कहानी', 'घर की सफाई', 'कल्पना शक्ति'] },
      { chapterTitle: 'मन करता है', topics: ['बच्चे की इच्छाएं कविता', 'तितली और कोयल कल्पना', 'लेखन कार्य'] },
      { chapterTitle: 'बहादुर बित्तो', topics: ['पंजाबी लोककथा', 'सूझबूझ और बहादुरी', 'विशेषण शब्द'] }
    ],
    'Social Science': [
      { chapterTitle: 'Maps & Directions', topics: ['Four primary compass points', 'Legend and symbols matching', 'Drawing school layout'] },
      { chapterTitle: 'Early Humans', topics: ['Discovery of Fire', 'Invention of Wheel', 'Cave paintings and shelters'] },
      { chapterTitle: 'Our Occupations', topics: ['Farming and Agriculture', 'Mining and Metallurgy', 'Services sector basic overview'] },
      { chapterTitle: 'Local Governance', topics: ['Gram Panchayat basic functions', 'Municipal Committees roles', 'Clean drinking water provisioning'] },
      { chapterTitle: 'Safety and Civic Rules', topics: ['Zebra crossing rules', 'Disposal of electronic waste', 'Fire safety basic escape route'] }
    ]
  },
  'Class 4': {
    'Mathematics': [
      { chapterTitle: 'Building with Bricks', topics: ['Arch designs and patterns', 'Brick making kiln steps', 'Estimating thousands'] },
      { chapterTitle: 'Long and Short', topics: ['Metric conversion (m, cm, km)', 'Indian high jump records', 'Marathon track loops'] },
      { chapterTitle: 'A Trip to Bhopal', topics: ['Word problems with double digits', 'Boat ride ticket costs', 'Fuel tank refilling sums'] },
      { chapterTitle: 'Tick-Tick-Tick', topics: ['12 hour vs 24 hour clocks', 'Calculating elapsed time duration', 'Expiry dates verification'] },
      { chapterTitle: 'The Way the World Looks', topics: ['Perspective drawings', 'Aerial view vs Side view', 'Route map parsing'] },
      { chapterTitle: 'The Junk Seller', topics: ['Simple interest and profit', 'Calculated waste selling rates', 'Multiplying by 10s and 100s'] },
      { chapterTitle: 'Jug and Mugs', topics: ['Litres and Millilitres capacity', 'Water requirements per family', 'Liquid medicine doses'] },
      { chapterTitle: 'Carts and Wheels', topics: ['Radius, Diameter and Center', 'Constructing a circle using compass', 'Symmetry in circles'] }
    ],
    'Science/EVS': [
      { chapterTitle: 'Going to School', topics: ['Himalayan bridges (Bamboo/Trolley)', 'Vallams in Kerala', 'Desert Camel Carts'] },
      { chapterTitle: 'The Ear to Ear', topics: ['Animals with visible vs hidden ears', 'Feather patterns', 'Skin scales and fur uses'] },
      { chapterTitle: 'A Day with Nandu', topics: ['Elephant herd leadership', 'Social animals hierarchies', 'Water cooling benefits'] },
      { chapterTitle: 'Amritas Tree Story', topics: ['Khejadi trees resistance', 'Chipko movement roots', 'Preserving local woods'] },
      { chapterTitle: 'Anita and the Honeybees', topics: ['Apiculture basic setup', 'Queen, Worker, and Drone bees', 'Nectar pollen season'] },
      { chapterTitle: 'Omanas Journey', topics: ['Railway ticket reservations', 'Platform amenities', 'Indian geological views'] }
    ],
    'English': [
      { chapterTitle: 'Wake Up!', topics: ['Morning poem recitation', 'Nature bird chirps', 'Conjunctions (and, but, because)'] },
      { chapterTitle: 'Nehas Alarm Clock', topics: ['Story reading', 'Internal body clock concept', 'Suffixes (ful, ly)'] },
      { chapterTitle: 'Noses', topics: ['Poem on self-image', 'Rhyming pairs', 'Pronunciation patterns'] },
      { chapterTitle: 'The Little Fir Tree', topics: ['Story of counting blessings', 'Grammar: Opposites with un/im', 'Past tense conversion'] },
      { chapterTitle: 'Run!', topics: ['Poem on energetic running', 'Prepositional phrases', 'Creative descriptive paragraphs'] }
    ],
    'Hindi': [
      { chapterTitle: 'मन के भोले-भाले बादल', topics: ['मेघों की कल्पना और कविता', 'वर्षा का आनंद', 'पर्यायवाची शब्द'] },
      { chapterTitle: 'जगत सिंह की सूझबूझ', topics: ['कहानी पठन', 'कठिनाई में धैर्य रखना', 'सर्वनाम के रूप'] },
      { chapterTitle: 'किरमिच की गेंद', topics: ['गेंद और दोस्तों का खेल', 'सच्चाई और ईमानदारी', 'संज्ञा के भेद'] },
      { chapterTitle: 'पापा जब बच्चे थे', topics: ['कथा पठन', 'भविष्य के सपने', 'विभिन्न व्यवसाय'] },
      { chapterTitle: 'दोस्त की पोशाक', topics: ['नसीरुद्दीन और मुल्ला प्याज़ कहानी', 'पोशाक और बड़ाई', 'मुहावरे'] }
    ],
    'Social Science': [
      { chapterTitle: 'Our Beautiful India', topics: ['Physical divisions map parsing', 'States boundaries and capitals', 'Union Territories lists'] },
      { chapterTitle: 'The Northern Mountains', topics: ['Himalayan Ranges (Himadri, Himachal)', 'Glaciers and source of rivers', 'Mountain lifestyles'] },
      { chapterTitle: 'The Great Indian Desert', topics: ['Thar Desert dry climate', 'Oases and camel utility', 'Rajasthan sand dunes culture'] },
      { chapterTitle: 'Our Rich Mineral Resources', topics: ['Coal, Iron, and petroleum mines', 'Conservation of non-renewable metals', 'Industrial hubs'] },
      { chapterTitle: 'Our Forest Resources', topics: ['Deciduous and evergreen forests', 'Wildlife sanctuaries mapping', 'Deforestation hazards'] }
    ]
  },
  'Class 5': {
    'Mathematics': [
      { chapterTitle: 'The Fish Tale', topics: ['Log Cabin Calculations', 'Place Value up to Crore', 'Speed, Distance and Time Word Problems', 'Whale shark size ratios'] },
      { chapterTitle: 'Shapes and Angles', topics: ['Right Angles & Acute/Obtuse', 'Angles in Names and Clocks', 'Degree clock construction', 'Structural rigidity of triangles'] },
      { chapterTitle: 'How Many Squares?', topics: ['Grid area measurement', 'Perimeter calculation on square papers', 'Tessellation matching'] },
      { chapterTitle: 'Parts and Wholes', topics: ['Fractional parts matching', 'Equivalent fractions calculations', 'Rupee paise division stories'] },
      { chapterTitle: 'Does it Look the Same?', topics: ['Half-turn, quarter-turn rotational symmetry', 'Reflective symmetric alphabets'] },
      { chapterTitle: 'Be My Multiple, I will be Your Factor', topics: ['Common multiples (LCM)', 'Common factors (HCF)', 'Venn diagram sorting', 'Tamarind seeds factor games'] },
      { chapterTitle: 'Can You See the Pattern?', topics: ['Clockwise turning sequences', 'Magic triangles arithmetic', 'Palindrome numbers'] },
      { chapterTitle: 'Mapping Your Way', topics: ['Rajpath scale calculations', 'Enlarging and reducing maps', 'Routing pathways coordinates'] }
    ],
    'Science/EVS': [
      { chapterTitle: 'Super Senses', topics: ['Amazing Sight of Eagles', 'Scent Trails of Ants & Dogs', 'Sleeping and Waking Cycles of Animals', 'Poaching laws in National parks'] },
      { chapterTitle: 'A Snake Charmers Story', topics: ['Kalbelia Dance and Bean Music', 'Poisonous Snakes in India', 'Socio-economic challenges of nomadic performers'] },
      { chapterTitle: 'From Tasting to Digesting', topics: ['Flavor zones on tongue', 'Stomach acid digestive actions (Dr. Beaumont research)', 'Dehydration rehydration ORS recipe'] },
      { chapterTitle: 'Seeds and Seeds', topics: ['Seed dispersal vectors (wind, water, animal)', 'Velcro discovery from burrs', 'Germination conditions experiment'] },
      { chapterTitle: 'A Drop for Every Drop', topics: ['Ghadsisar lake system history', 'Stepwells (Baolis) conservation', 'Rainwater harvesting designs'] },
      { chapterTitle: 'Experiments with Water', topics: ['Flotation density concepts', 'Dead Sea salinity levels', 'Evaporation and condensation experiments'] }
    ],
    'English': [
      { chapterTitle: 'Ice-cream Man', topics: ['Rhyme Scheme and Sensory Details', 'Summer delights vocabulary', 'Common prefixes'] },
      { chapterTitle: 'Wonderful Waste!', topics: ['Story reading (Avial origin in Kerala)', 'Repurposing waste materials', 'Noun-adjective pairs'] },
      { chapterTitle: 'Teamwork', topics: ['Poem on cooperation', 'Relay race mechanics', 'Contractions (we\'ll, they\'ve)'] },
      { chapterTitle: 'Flying Together', topics: ['Story of wise wild geese', 'Following advice importance', 'Active vs Passive vocabulary'] },
      { chapterTitle: 'My Shadow', topics: ['Poem of rubber-ball shadow', 'Science of light blocking', 'Pronouns subjective vs objective'] }
    ],
    'Hindi': [
      { chapterTitle: 'राख की रस्सी', topics: ['तिब्बती लोककथा और चालाकी', 'चालाकी बनाम समझदारी', 'संज्ञा और क्रिया विशेषण'] },
      { chapterTitle: 'फसलों के त्योहार', topics: ['खिचड़ी, पोंगल, लोहड़ी विवरण', 'भारतीय कृषि संस्कृति', 'व्याकरण: क्रिया भेद'] },
      { chapterTitle: 'खिलौनेवाला', topics: ['कविता वाचन और भावार्थ', 'रामायण प्रसंग संदर्भ', 'प्रत्यय लगाकर शब्द निर्माण'] },
      { chapterTitle: 'नन्हा फ़नकार', topics: ['सिल्क नक्काशी और अकबर कहानी', 'संगतराश कला शब्दावली', 'मुहावरे'] },
      { chapterTitle: 'जहाँ चाह वहाँ राह', topics: ['इला सचानी की साहसी कहानी', 'दृढ़ संकल्प और कला', 'विशेषण शब्द'] }
    ],
    'Social Science': [
      { chapterTitle: 'The Globe and Maps', topics: ['Latitudes and Longitudes', 'Equator and Prime Meridian', 'Hemispheres division maps'] },
      { chapterTitle: 'Weather & Climate', topics: ['Temperature, Humidity, Altitude impacts', 'Torrid, Temperate, Frigid zones', 'Greenhouse gases basic intro'] },
      { chapterTitle: 'Natural Resources', topics: ['Renewable vs Exhaustible energies', 'Solar and Wind power efficiency', 'Soil and minerals conservation'] },
      { chapterTitle: 'The Equatorial Forests', topics: ['Congo basin rainforest ecosystem', 'Pygmies tribe nomadic habits', 'Biodiversity loss concerns'] },
      { chapterTitle: 'Grasslands & Prairies', topics: ['US wheat basket landscape', 'Mechanized agriculture systems', 'Temperate grasslands weather'] }
    ]
  },
  'Class 6': {
    'Mathematics': [
      { chapterTitle: 'Knowing Our Numbers', topics: ['Comparing Numbers', 'Indian and International Place Value Systems', 'Estimation & Roman Numerals', 'Sizing brackets operations'] },
      { chapterTitle: 'Whole Numbers', topics: ['Predecessor and Successor', 'Properties of Whole Numbers', 'Identity properties of 0 and 1', 'Number line additions'] },
      { chapterTitle: 'Playing with Numbers', topics: ['Factors and Multiples', 'Prime and Composite Numbers', 'Divisibility Tests (2 to 11)', 'Prime Factorization & HCF/LCM'] },
      { chapterTitle: 'Basic Geometrical Ideas', topics: ['Points, Lines, Intersecting Rays', 'Polygons: Triangles, Quadrilaterals', 'Circles: Chord, Segment, Sector'] },
      { chapterTitle: 'Understanding Elementary Shapes', topics: ['Measuring line segments (divider)', 'Right, Straight, and Complete angles', 'Classification of Triangles and Quadrilaterals'] },
      { chapterTitle: 'Integers', topics: ['Negative numbers introduction', 'Integers on Number Line', 'Adding & Subtracting Integers'] },
      { chapterTitle: 'Fractions', topics: ['Proper, Improper, Mixed Fractions', 'Fractions on Number Line', 'Adding & Subtracting like/unlike fractions'] },
      { chapterTitle: 'Decimals', topics: ['Tenths and Hundredths places', 'Converting fractions to decimals', 'Comparing decimal currency values'] }
    ],
    'Science/EVS': [
      { chapterTitle: 'Components of Food', topics: ['Nutrients: Carbohydrates, Proteins, Fats', 'Deficiency Diseases', 'Balanced Diet', 'Food test experiments (Iodine/Biuret)'] },
      { chapterTitle: 'Sorting Materials into Groups', topics: ['Solubility and Lustre', 'Transparency, Translucency, Opacity', 'Density float-sink characteristics'] },
      { chapterTitle: 'Separation of Substances', topics: ['Winnowing and Threshing', 'Sieving, Sedimentation, Decantation', 'Filtration and Saturation solubility limits'] },
      { chapterTitle: 'Getting to Know Plants', topics: ['Taproot vs Fibrous roots', 'Leaf venation matching (Reticulate vs Parallel)', 'Structure of flower (Pistil, Stamen)'] },
      { chapterTitle: 'Body Movements', topics: ['Ball and Socket joint', 'Hinge, Pivotal, and Fixed joints', 'Gait of snail, earthworm, fish, bird'] },
      { chapterTitle: 'The Living Organisms & Surroundings', topics: ['Biotic and Abiotic adaptations', 'Desert cactus leaves reduction', 'Mountain snow leopard thick fur'] }
    ],
    'English': [
      { chapterTitle: 'Who Did Patricks Homework?', topics: ['Reading & Discussion on Homework Ethics', 'Nouns and Pronouns Exercises', 'Fable structure analysis'] },
      { chapterTitle: 'How the Dog Found a Master', topics: ['Story reading', 'Collective nouns exercises', 'Adjectives degrees of comparison'] },
      { chapterTitle: 'Taros Reward', topics: ['Japanese folktale on filial piety', 'Verb tenses conjugation', 'Creative dialogue writing'] },
      { chapterTitle: 'An Indian-American Woman in Space', topics: ['Biography of Kalpana Chawla', 'Technical terms usage', 'Report writing skills'] },
      { chapterTitle: 'A Different Kind of School', topics: ['Empathy education experiment', 'Active listening training', 'Formal letter writing'] }
    ],
    'Hindi': [
      { chapterTitle: 'वह चिड़िया जो', topics: ['स्वतंत्रता और प्रकृति प्रेम', 'काव्य व्याख्या', 'क्रियाविशेषण शब्दों का महत्व'] },
      { chapterTitle: 'बचपन', topics: ['संस्मरण लेखिका कृष्णा सोबती', 'बदलते सामाजिक परिवेश', 'भाववाचक संज्ञा बनाना'] },
      { chapterTitle: 'नादान दोस्त', topics: ['प्रेमचंद की बाल कहानी', 'चिड़िया के अंडों की जिज्ञासा', 'मुहावरे और विराम चिन्ह'] },
      { chapterTitle: 'चाँद से थोड़ी-सी गप्पें', topics: ['कविता वाचन', 'चाँद का घटना-बढ़ना वैज्ञानिक दृष्टि', 'विशेषण शब्द'] },
      { chapterTitle: 'अक्षरों का महत्व', topics: ['लिपि और अक्षरों का इतिहास', 'मानव सभ्यता का विकास', 'निबंध लेखन'] }
    ],
    'Social Science': [
      { chapterTitle: 'What, Where, How and When?', topics: ['Life Along River Narmada', 'Manuscripts and Inscriptions', 'Archaeology carbon dating intro'] },
      { chapterTitle: 'From Hunting-Gathering to Growing Food', topics: ['Palaeolithic tools and caves', 'Domestication of goats and sheep', 'Neolithic site Mehrgarh discoveries'] },
      { chapterTitle: 'In the Earliest Cities', topics: ['Harappan citadel and drainage systems', 'Great Bath at Mohenjo-daro', 'Harappan trade crafts'] },
      { chapterTitle: 'What Books and Burials Tell Us', topics: ['Rigveda hymns and Chariots', 'Megalithic stone circle tombs', 'Sanskrit origin families'] },
      { chapterTitle: 'Kingdoms, Kings and Republic', topics: ['Janapadas and Mahajanapadas', 'Vajji Sangha democratic features', 'Taxation on farmers in Magadha'] }
    ]
  },
  'Class 7': {
    'Mathematics': [
      { chapterTitle: 'Integers', topics: ['Properties of Addition & Subtraction', 'Multiplication & Division of Integers', 'Associative and Distributive Laws', 'Integer real-life temperature stories'] },
      { chapterTitle: 'Fractions and Decimals', topics: ['Multiplication of Fractions', 'Division of Fractions', 'Multiplying and Dividing Decimal Numbers'] },
      { chapterTitle: 'Data Handling', topics: ['Mean, Median, and Mode', 'Constructing double bar graphs', 'Probability concepts of outcome'] },
      { chapterTitle: 'Simple Equations', topics: ['Formulating mathematical statements', 'Solving equations by transposition', 'Real world age problems'] },
      { chapterTitle: 'Lines and Angles', topics: ['Complementary and Supplementary angles', 'Adjacent and Vertically opposite angles', 'Transversal lines angle properties'] },
      { chapterTitle: 'The Triangle and its Properties', topics: ['Median and Altitude of Triangles', 'Exterior Angle theorem', 'Angle Sum Property', 'Pythagoras theorem'] }
    ],
    'Science/EVS': [
      { chapterTitle: 'Nutrition in Plants', topics: ['Photosynthesis Mechanism', 'Insectivorous & Parasitic Plants', 'Symbiotic fungi relationships', 'Replenishing nutrients in soil'] },
      { chapterTitle: 'Nutrition in Animals', topics: ['Digestion in humans buccal cavity', 'Stomach and small intestines absorption', 'Ruminants cud chewing system', 'Amoeba pseudopodia feeding'] },
      { chapterTitle: 'Heat', topics: ['Clinical vs Laboratory thermometers', 'Conduction of heat in metals', 'Convection currents sea breeze', 'Radiation absorptivity dark clothes'] },
      { chapterTitle: 'Acids, Bases and Salts', topics: ['Litmus paper, Turmeric indicators', 'China rose neutralizer indicators', 'Neutralization reaction in stomach acid'] },
      { chapterTitle: 'Physical and Chemical Changes', topics: ['Rusting of iron preventative measures', 'Crystallization of copper sulphate', 'Magnesium ribbon combustion'] }
    ],
    'English': [
      { chapterTitle: 'Three Questions', topics: ['Moral Meaning & Characters', 'King and Hermit dialogues', 'Abstract noun transformations'] },
      { chapterTitle: 'A Gift of Chappals', topics: ['Story reading', 'Music teacher slippers charity', 'Phrasal verbs with set/get'] },
      { chapterTitle: 'Gopal & Hilsa Fish', topics: ['Comic book style reading', 'Clever strategy to bypass court', 'Direct and Indirect speech'] },
      { chapterTitle: 'Ashes That Made Trees Bloom', topics: ['Japanese fairytale of honesty', 'Past perfect tense syntax', 'Descriptive essay writing'] },
      { chapterTitle: 'Chivvy', topics: ['Poem on adult scolding habits', 'Imperative sentences structure', 'Humorous response essays'] }
    ],
    'Hindi': [
      { chapterTitle: 'हम पंछी उन्मुक्त गगन के', topics: ['कविता व्याख्या और स्वतंत्रता महत्व', 'बंधन रहित जीवन का आनंद', 'शब्दार्थ'] },
      { chapterTitle: 'दादी माँ', topics: ['संस्मरण शिवप्रसाद सिंह', 'ग्रामीण स्नेह और उत्सव', 'कारक भेद और प्रयोग'] },
      { chapterTitle: 'हिमालय की बेटियाँ', topics: ['नदियों का मानवीकरण निबंध', 'नदी संरक्षण की आवश्यकता', 'गंगा, यमुना, सतलुज पौराणिक संदर्भ'] },
      { chapterTitle: 'कठपुतली', topics: ['स्वतंत्रता की इच्छा कविता', 'उत्तरदायित्व का अहसास', 'संयुक्त क्रियाएं'] },
      { chapterTitle: 'मीठू प्रसाद की कला', topics: ['कथा पठन', 'कला और कलाकार का सम्मान', 'लोकोक्तियाँ'] }
    ],
    'Social Science': [
      { chapterTitle: 'Tracing Changes Through 1000 Years', topics: ['New Terminology & Cartography Changes', 'Medieval chronicler Minhaj-i-Siraj', 'Socio-religious changes in sects'] },
      { chapterTitle: 'New Kings and Kingdoms', topics: ['Prashastis and land grants', 'Chola Empire administration assembly', 'Tripartite struggle over Kanauj'] },
      { chapterTitle: 'The Delhi Sultans', topics: ['Tarikh written sources', 'Raziya Sultana gender challenges', 'Garrison towns to empire expansion'] },
      { chapterTitle: 'The Mughal Empire', topics: ['Babur, Akbar, and Shah Jahan lineage', 'Mansabdari and Jagirdari system', 'Akbar Nama and Sulh-i-kul policy'] },
      { chapterTitle: 'Rulers and Buildings', topics: ['Qutb Minar architecture bands', 'Trabeate vs Arcuate engineering', 'Shah Jahan gardens charbagh layout'] }
    ]
  },
  'Class 8': {
    'Mathematics': [
      { chapterTitle: 'Rational Numbers', topics: ['Closure, Commutative & Associative Properties', 'Additive Inverse and Reciprocal', 'Representation on Number Line', 'Finding rational numbers between two values'] },
      { chapterTitle: 'Linear Equations in One Variable', topics: ['Solving Equations with Variables on Both Sides', 'Practical Applications Word Problems', 'Formulating linear systems equations'] },
      { chapterTitle: 'Understanding Quadrilaterals', topics: ['Sum of measures of exterior angles', 'Classification of Polygons', 'Properties of Parallelogram, Rhombus, Trapezium'] },
      { chapterTitle: 'Practical Geometry', topics: ['Constructing Quadrilateral with 4 sides', 'Constructing Parallelogram with diagonals', 'Validating geometric parameters'] },
      { chapterTitle: 'Data Handling', topics: ['Organizing grouped data frequency', 'Constructing Pie Charts', 'Probability random outcomes simulation'] },
      { chapterTitle: 'Squares and Square Roots', topics: ['Properties of Square Numbers', 'Pythagorean Triplets finding', 'Square root by Prime Factorization', 'Square root by Long Division'] }
    ],
    'Science/EVS': [
      { chapterTitle: 'Crop Production & Management', topics: ['Agricultural Implements & Soil Preparation', 'Sowing, Manure and Fertilizers', 'Irrigation Methods (Drip & Sprinkler)', 'Weeding and Silo storage safeguards'] },
      { chapterTitle: 'Microorganisms: Friend & Foe', topics: ['Types of Microbes', 'Pathogens and Vaccine Action', 'Nitrogen Cycle nitrogen fixation', 'Food preservation pasteurization'] },
      { chapterTitle: 'Synthetic Fibres and Plastics', topics: ['Polymers: Rayon, Nylon, Polyester', 'Thermoplastics vs Thermosetting plastics', 'Environmental 4R principle safeguards'] },
      { chapterTitle: 'Materials: Metals & Non-Metals', topics: ['Malleability, Ductility, Conductivity', 'Reaction of metals with acid/bases', 'Displacement reaction metal reactivity series'] },
      { chapterTitle: 'Coal and Petroleum', topics: ['Fossil Fuels formation lifecycle', 'Refining of Petroleum fractional parts', 'PCRA tips for saving petrol'] }
    ],
    'English': [
      { chapterTitle: 'Best Christmas Present in World', topics: ['WWI War Letters and Analysis', 'Historical war trauma context', 'Conjunctions and sentence joiners'] },
      { chapterTitle: 'The Tsunami', topics: ['Survivors stories Andaman Nicobar', 'Animal warning sixth sense', 'Active and Passive Voice syntax'] },
      { chapterTitle: 'Glimpses of the Past', topics: ['Pictorial timeline 1757 to 1857', 'East India Company exploitation', 'Reported speech conversion'] },
      { chapterTitle: 'Bepin Memory Lapse', topics: ['Humorous suspense story', 'Adverbs modifier checks', 'Paragraph framing and summarizing'] },
      { chapterTitle: 'The Ant and the Cricket', topics: ['Fable poem on saving habits', 'Moral analysis of hard times', 'Rhyme schemes writing'] }
    ],
    'Hindi': [
      { chapterTitle: 'ध्वनि', topics: ['सूर्यकांत त्रिपाठी निराला - भावार्थ', 'युवा पीढ़ी को जागृति संदेश', 'शब्दार्थ और रूपक अलंकार'] },
      { chapterTitle: 'लाख की चूड़ियाँ', topics: ['बदलू मनिहार और यंत्रीकरण दर्द', 'लघु उद्योगों का पतन', 'जातिवाचक और व्यक्तिवाचक संज्ञा'] },
      { chapterTitle: 'बस की यात्रा', topics: ['हरिशंकर परसाई का व्यंग्य', 'परिवहन व्यवस्था पर चोट', 'विशेषण और मुहावरे'] },
      { chapterTitle: 'दीवानों की हस्ती', topics: ['भगवतीचरण वर्मा की कविता', 'मस्तमौला जीवन दर्शन', 'कविता पठन'] },
      { chapterTitle: 'चिठ्ठियों की अनूठी दुनिया', topics: ['पत्रों का इतिहास और महत्त्व', 'एसएमएस बनाम हस्तलिखित पत्र', 'सभ्यता विकास में डाकघर'] }
    ],
    'Social Science': [
      { chapterTitle: 'The Indian Constitution', topics: ['Why does a Country need a Constitution?', 'Key Features: Federalism & Secularism', 'Fundamental Rights and Duties overview'] },
      { chapterTitle: 'Understanding Secularism', topics: ['Separation of Religion from State', 'Indian Secularism vs American Secularism', 'Preventing majoritarian tyranny'] },
      { chapterTitle: 'Why do we need a Parliament?', topics: ['Role of citizens in selection', 'Lok Sabha vs Rajya Sabha structures', 'Formulating laws and keeping checks'] },
      { chapterTitle: 'Criminal Justice System', topics: ['Role of Police (FIR registering)', 'Role of Public Prosecutor', 'Concept of a Fair Trial guarantees'] },
      { chapterTitle: 'Resources', topics: ['Natural, Human-Made, Human Resources', 'Sustainable development 3R methods', 'Conserving common heritage global resources'] }
    ]
  }
};

// Beautiful programmatic builder to map metadata into type-safe, complete NCERT data records
const buildPreSeededData = (): { [grade: string]: NCERTGrade } => {
  const data: { [grade: string]: NCERTGrade } = {};

  Object.entries(syllabusMetadata).forEach(([gradeName, subjectsObj]) => {
    const subjectsMap: { [subjectName: string]: NCERTSubject } = {};

    Object.entries(subjectsObj).forEach(([subjectName, chaptersList]) => {
      const subjectId = `${subjectName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${gradeName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      
      const chapters = chaptersList.map((ch, chIdx) => {
        const chapterId = `ch-${subjectId}-${chIdx + 1}`;
        const topics = ch.topics.map((tName, tIdx) => {
          const topicId = `${chapterId}-t${tIdx + 1}`;
          return {
            id: topicId,
            name: tName,
            isCompleted: false
          };
        });

        return {
          id: chapterId,
          number: chIdx + 1,
          title: ch.chapterTitle,
          topics
        };
      });

      subjectsMap[subjectName] = {
        id: subjectId,
        name: subjectName,
        chapters
      };
    });

    data[gradeName] = {
      id: gradeName,
      subjects: subjectsMap
    };
  });

  return data;
};

export const preSeededNCERTData = buildPreSeededData();
