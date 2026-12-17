const { useState, useEffect, useRef } = React;

// Signal to the index.html CORS watchdog that the script loaded successfully
window.appLoaded = true;

const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi (हिंदी)' },
    { code: 'kn', name: 'Kannada (ಕನ್ನಡ)' },
    { code: 'ta', name: 'Tamil (தமிழ்)' },
    { code: 'te', name: 'Telugu (తెలుగు)' },
    { code: 'mr', name: 'Marathi (मराठी)' },
    { code: 'bn', name: 'Bengali (বাংলা)' },
    { code: 'gu', name: 'Gujarati (ગુજરાતી)' },
    { code: 'ml', name: 'Malayalam (മലയാളം)' },
    { code: 'pa', name: 'Punjabi (ਪੰਜਾਬੀ)' },
    { code: 'fr', name: 'French (Français)' },
    { code: 'es', name: 'Spanish (Español)' },
    { code: 'de', name: 'German (Deutsch)' },
    { code: 'it', name: 'Italian (Italiano)' },
    { code: 'pt', name: 'Portuguese (Português)' },
    { code: 'ar', name: 'Arabic (العربية)' },
    { code: 'ja', name: 'Japanese (日本語)' },
    { code: 'ko', name: 'Korean (한국어)' },
    { code: 'zh', name: 'Chinese (中文)' }
];

const TESS_LANG = {
    en: 'eng', hi: 'hin', kn: 'kan', ta: 'tam', te: 'tel', mr: 'mar', bn: 'ben', gu: 'guj', ml: 'mal', pa: 'pan',
    fr: 'fra', es: 'spa', de: 'deu', it: 'ita', pt: 'por', ar: 'ara', ja: 'jpn', ko: 'kor', zh: 'chi_sim'
};

const TABS = {
    FOOD: 'food',
    MEDS: 'meds',
    SKIN: 'skin',
    MENU: 'menu',
    PROFILE: 'profile',
    HISTORY: 'history'
};

const DEFAULT_PROFILE = {
    name: 'Jagrat',
    age: '24',
    gender: 'Male',
    allergies: ['Nuts'],
    customAllergies: '',
    conditions: ['Diabetes'],
    medications: 'Metformin',
    skinType: 'Oily',
    goal: 'Control sugar, avoid palm oil',
    language: 'en'
};

const ALLERGY_PRESETS = ['Nuts', 'Dairy', 'Gluten', 'Soy', 'Shellfish', 'Eggs'];
const CONDITION_PRESETS = ['Diabetes', 'Hypertension', 'PCOD', 'Thyroid', 'Heart Disease', 'Kidney Disease'];

// --- Offline Ingredients Database ---
// Test script to build and verify the expanded OFFLINE_INGREDIENTS dataset

const OFFLINE_INGREDIENTS = {
    // === SUGARS & REFINED SWEETENERS ===
    'sugar': { status: 'Harmful', reason: 'High glycemic index. Spikes blood glucose rapidly and increases risk of type 2 diabetes, obesity, and cardiovascular inflammation.', substitute: 'Stevia, monk fruit, or raw honey in moderation.' },
    'high fructose corn syrup': { status: 'Extremely Harmful', reason: 'Highly processed fructose sweetener linked directly to fatty liver disease, systemic obesity, insulin resistance, and metabolic syndrome.', substitute: 'Natural maple syrup, dates, or apple puree.' },
    'hfcs': { status: 'Extremely Harmful', reason: 'Abbreviation for High Fructose Corn Syrup. Promotes visceral fat deposition, elevated triglycerides, and hepatic inflammation.', substitute: 'Organic coconut sugar or stevia.' },
    'corn syrup': { status: 'Harmful', reason: 'Refined glucose-dense sweetener. Accelerates insulin resistance and increases visceral adiposity.', substitute: 'Pure maple syrup or date paste.' },
    'liquid glucose': { status: 'Harmful', reason: 'Concentrated hydrolyzed starch syrup with a very high glycemic index. Triggers rapid glucose spikes.', substitute: 'Natural fruit purees or unrefined stevia.' },
    'invert sugar': { status: 'Harmful', reason: 'Mixture of glucose and fructose created by splitting sucrose. Contributes to dental caries, fatty liver, and metabolic stress.', substitute: 'Raw honey or blackstrap molasses.' },
    'invert syrup': { status: 'Harmful', reason: 'Chemically cleaved sugar syrup designed to retain moisture and sweetness in ultra-processed snacks. Promotes insulin surges.', substitute: 'Mashed banana or applesauce.' },
    'dextrose': { status: 'Harmful', reason: 'Pure D-glucose. Chemically identical to blood sugar, causing instant glycemic spikes and pancreatic stress.', substitute: 'Whole fresh fruits.' },
    'maltodextrin': { status: 'Harmful', reason: 'Extremely high glycemic index (105-185, higher than table sugar). Spikes blood sugar faster than sugar, alters gut microbiota, and suppresses beneficial Bifidobacteria.', substitute: 'Tapioca starch or almond meal.' },
    'fructose': { status: 'Harmful', reason: 'Excess isolated fructose is metabolized exclusively by the liver into triglycerides, promoting non-alcoholic fatty liver disease (NAFLD).', substitute: 'Whole fruits with intact dietary fiber.' },
    'sucrose': { status: 'Harmful', reason: 'Refined table sugar. Promotes dental cavities, metabolic dysregulation, and chronic systemic inflammation.', substitute: 'Monk fruit extract.' },
    'maltose': { status: 'Harmful', reason: 'Disaccharide composed of two glucose units. Rapidly absorbed, inducing high insulin demand.', substitute: 'Cinnamon or vanilla bean.' },

    // === ARTIFICIAL SWEETENERS & SUGAR ALCOHOLS ===
    'aspartame': { status: 'Harmful', reason: 'Artificial sweetener. Breaks down into phenylalanine, aspartic acid, and toxic methanol. Associated with neurotoxicity markers, headaches, and gut microbiome disruption.', substitute: 'Organic green stevia leaf.' },
    'ins 951': { status: 'Harmful', reason: 'INS Code for Aspartame. Synthetic intense sweetener associated with metabolic dysregulation and gut dysbiosis.', substitute: 'Stevia or monk fruit.' },
    'e951': { status: 'Harmful', reason: 'European code for Aspartame. Artificial sweetener linked to altered glucose tolerance and headaches.', substitute: 'Natural sweeteners.' },
    'sucralose': { status: 'Moderate', reason: 'Chlorinated artificial sweetener. Can reduce beneficial gut bacteria counts by up to 50% and generate toxic chloropropanols when baked.', substitute: 'Monk fruit extract.' },
    'ins 955': { status: 'Moderate', reason: 'INS Code for Sucralose. High-intensity non-caloric organochlorine sweetener linked to altered microbiome profile.', substitute: 'Stevia extract.' },
    'e955': { status: 'Moderate', reason: 'European code for Sucralose. Chlorinated sugar derivative.', substitute: 'Monk fruit.' },
    'acesulfame potassium': { status: 'Harmful', reason: 'Synthetic sweetener containing methylene chloride (a potential carcinogen used in manufacture). Associated with metabolic alterations.', substitute: 'Erythritol or stevia.' },
    'acesulfame-potassium': { status: 'Harmful', reason: 'Synthetic sweetener (Ace-K) associated with metabolic alterations.', substitute: 'Erythritol or stevia.' },
    'acesulfame k': { status: 'Harmful', reason: 'Abbreviation for Acesulfame Potassium. Artificial intense sweetener linked to thyroid disruptions in animal studies.', substitute: 'Stevia leaf.' },
    'phosphoric': { status: 'Moderate', reason: 'Phosphoric acid acidulant used in dark sodas; high intake is linked to lower bone mineral density and dental erosion.', substitute: 'Sparkling mineral water with lemon.' },
    'eau gazeifiee': { status: 'Safe', reason: 'Carbonated water (French). Zero calories and safe hydration.' },
    'eau': { status: 'Safe', reason: 'Water (French). Essential for hydration.' },
    'colorant au caramel': { status: 'Harmful', reason: 'Caramel colour (French). Class III/IV caramel colors can contain 4-MEI contaminant.', substitute: 'Natural roasted malt or cocoa.' },
    'acide phosphorique': { status: 'Moderate', reason: 'Phosphoric acid (French). Soda acidulant linked to dental erosion and altered calcium balance in excess.', substitute: 'Sparkling water with citrus.' },
    'acide citrique': { status: 'Safe', reason: 'Citric acid (French). Common organic fruit acid used for tartness and preservation.' },
    'citrique': { status: 'Safe', reason: 'Citric acid (French). Benign organic fruit acid used for tartness and stabilization.' },
    'benzoate de sodium': { status: 'Moderate', reason: 'Sodium benzoate (French). Chemical preservative that can form trace benzene if combined with vitamin C under heat/light.', substitute: 'Cold pasteurization or natural organic acids.' },
    'cafeine': { status: 'Safe', reason: 'Caffeine (French/Spanish). Central nervous system stimulant; safe in moderate daily amounts.' },
    'sucre': { status: 'Harmful', reason: 'Sugar (French). Added refined sugar driving glycemic spikes and caloric overload.', substitute: 'Stevia or whole fruit.' },
    'sel': { status: 'Safe', reason: 'Salt (French). Essential sodium chloride electrolyte; moderate intake advised.' },
    'sal': { status: 'Safe', reason: 'Salt (Spanish/Portuguese). Essential electrolyte; moderate daily intake advised.' },
    'phenylalanine': { status: 'Moderate', reason: 'Amino acid released by aspartame breakdown; must be strictly avoided by people with phenylketonuria (PKU).', substitute: 'Stevia or monk fruit.' },
    'essence': { status: 'Harmful', reason: 'Flavouring essence (French); undisclosed flavouring mixture.', substitute: 'Whole botanical infusions.' },
    'agua': { status: 'Safe', reason: 'Water (Spanish/Portuguese). Essential for hydration.' },
    'azucar': { status: 'Harmful', reason: 'Sugar (Spanish). Added refined sugar driving blood glucose spikes.', substitute: 'Stevia or monk fruit.' },
    'wasser': { status: 'Safe', reason: 'Water (German). Essential for hydration.' },
    'zucker': { status: 'Harmful', reason: 'Sugar (German). Added refined sugar.', substitute: 'Stevia or erythritol.' },
    'salz': { status: 'Safe', reason: 'Salt (German). Moderate daily intake advised.' },
    'पानी': { status: 'Safe', reason: 'Water (Hindi). Essential for hydration.' },
    'जल': { status: 'Safe', reason: 'Water (Hindi). Essential for hydration.' },
    'चीनी': { status: 'Harmful', reason: 'Sugar (Hindi). Added refined sugar driving blood glucose spikes.', substitute: 'Stevia or dates in moderation.' },
    'नमक': { status: 'Safe', reason: 'Salt (Hindi). Essential electrolyte; moderate intake advised.' },
    'ins 950': { status: 'Harmful', reason: 'INS Code for Acesulfame Potassium (Ace-K). Artificial chemical sweetener.', substitute: 'Monk fruit.' },
    'e950': { status: 'Harmful', reason: 'European code for Acesulfame K.', substitute: 'Stevia.' },
    'saccharin': { status: 'Moderate', reason: 'Old synthetic coal-tar sweetener. Can trigger hypersensitivity reactions in sulfa-allergic individuals and alter gut microbial flora.', substitute: 'Pure maple syrup.' },
    'ins 954': { status: 'Moderate', reason: 'INS Code for Saccharin.', substitute: 'Stevia.' },
    'e954': { status: 'Moderate', reason: 'European code for Saccharin.', substitute: 'Stevia.' },
    'sorbitol': { status: 'Moderate', reason: 'Polyol / Sugar alcohol. Causes osmotic diarrhea, bloating, gas, and abdominal cramps if consumed in excessive quantities.', substitute: 'Small quantities of raw honey.' },
    'ins 420': { status: 'Moderate', reason: 'INS Code for Sorbitol. Sugar alcohol that causes gastrointestinal laxative effects.', substitute: 'Natural fruit.' },
    'xylitol': { status: 'Safe', reason: 'Natural birch/corn polyol. Dental-protective and low-glycemic, though toxic to dogs and can cause mild gas in humans in high doses.' },
    'ins 967': { status: 'Safe', reason: 'INS Code for Xylitol. Sugar substitute beneficial for dental enamel.' },
    'maltitol': { status: 'Moderate', reason: 'Sugar alcohol with significant glycemic index (35-52). High risk of bloating and digestive distress.', substitute: 'Erythritol.' },
    'ins 965': { status: 'Moderate', reason: 'INS Code for Maltitol. Polyol sweetener known for gastrointestinal side effects.', substitute: 'Monk fruit.' },
    'isomalt': { status: 'Moderate', reason: 'Sugar alcohol blend derived from beet sugar. Moderate laxative effect in large portions.', substitute: 'Stevia.' },
    'polydextrose': { status: 'Moderate', reason: 'Synthetic polymer of glucose and sorbitol used as bulking agent. Can trigger flatulence and digestive upset.', substitute: 'Acacia fiber or psyllium husk.' },

    // === UNHEALTHY OILS, TRANS FATS & HYDROGENATED LIPIDS ===
    'palm oil': { status: 'Harmful', reason: 'Very high in saturated palmitic acid (approx. 50%), which increases LDL cholesterol levels and poses significant cardiovascular risks.', substitute: 'Cold-pressed olive oil, avocado oil, or sunflower oil.' },
    'palm olein': { status: 'Harmful', reason: 'Liquid fraction of palm oil high in saturated fatty acids. Promotes arterial endothelial inflammation and atherosclerosis.', substitute: 'Extra virgin olive oil or walnut oil.' },
    'palm kernel oil': { status: 'Harmful', reason: 'Highly saturated oil that raises blood cholesterol levels and contributes to plaque build-up in arteries.', substitute: 'Organic coconut oil or extra virgin olive oil.' },
    'hydrogenated vegetable oil': { status: 'Extremely Harmful', reason: 'Source of synthetic trans fats which lower HDL (good) cholesterol, elevate LDL (bad) cholesterol, and cause high arterial inflammation.', substitute: 'Unrefined cold-pressed oils.' },
    'hydrogenated oil': { status: 'Extremely Harmful', reason: 'Hardened trans-fat rich oil associated with coronary heart disease, strokes, and insulin resistance.', substitute: 'Cold-pressed avocado oil or grass-fed butter.' },
    'partially hydrogenated': { status: 'Extremely Harmful', reason: 'Contains industrial trans fats. Strongly associated with heart attacks, strokes, insulin resistance, and systemic cellular inflammation.', substitute: 'Grass-fed butter, ghee, or cold-pressed seed oils.' },
    'trans fat': { status: 'Extremely Harmful', reason: 'Artificially structured lipid that significantly elevates the risk of coronary heart disease and increases inflammatory cytokines in the bloodstream.', substitute: 'Healthy monounsaturated fats like olive oil.' },
    'vanaspati': { status: 'Extremely Harmful', reason: 'Hydrogenated vegetable fat commonly loaded with trans fatty acids. Major contributor to premature coronary artery disease in South Asia.', substitute: 'Pure cow ghee or cold-pressed mustard oil.' },
    'shortening': { status: 'Extremely Harmful', reason: 'Solid industrial fat formulated with hydrogenated lipids. Accelerates endothelial dysfunction and arterial plaque formation.', substitute: 'Grass-fed butter or coconut oil.' },
    'interesterified fat': { status: 'Harmful', reason: 'Chemically rearranged industrial fat developed to replace trans fats. May adversely affect carbohydrate metabolism and immune signaling.', substitute: 'Natural unrefined cold-pressed oils.' },
    'edible vegetable oil': { status: 'Concerning', reason: 'Generic commercial term usually concealing heavily refined, solvent-extracted, high-omega-6 palm or seed oils. Pro-inflammatory when oxidized.', substitute: 'Single-source cold-pressed olive or avocado oil.' },
    'vegetable fat': { status: 'Harmful', reason: 'Industrial fat fraction, typically palm-derived, rich in saturated fats and refined without micronutrients.', substitute: 'Cold-pressed unrefined nut or fruit oils.' },
    'cottonseed oil': { status: 'Harmful', reason: 'Extremely high in inflammatory omega-6 linoleic acid; frequently derived from heavily pesticide-sprayed crops and may contain gossypol residues.', substitute: 'Olive oil or coconut oil.' },
    'soybean oil': { status: 'Concerning', reason: 'Highly refined seed oil excessive in omega-6 fatty acids. Imbalances the omega-6 to omega-3 ratio, driving systemic inflammation.', substitute: 'Extra virgin olive oil or ghee.' },
    'canola oil': { status: 'Moderate', reason: 'Processed rapeseed oil extracted with chemical solvents (hexane) and high heat. Susceptible to lipid peroxidation.', substitute: 'Cold-pressed extra virgin olive oil.' },
    'rapeseed oil': { status: 'Moderate', reason: 'Refined cooking oil subjected to chemical bleaching and deodorization.', substitute: 'Avocado oil.' },
    'margarine': { status: 'Harmful', reason: 'Ultra-processed butter imitation synthesized from refined vegetable oils, emulsifiers, and artificial flavorings.', substitute: 'Organic cultured butter or ghee.' },

    // === REFINED FLOURS & STARCHES ===
    'maida': { status: 'Harmful', reason: 'Refined wheat flour stripped of fiber, bran, and essential nutrients. Causes high glycemic spikes and stresses insulin production.', substitute: 'Whole wheat flour, almond flour, or oat flour.' },
    'refined wheat flour': { status: 'Harmful', reason: 'Stripped grain flour. Quickly converts to glucose, promoting fat storage and increasing the glycemic index of the product.', substitute: 'Quinoa flour, coconut flour, or finger millet (ragi) flour.' },
    'all purpose flour': { status: 'Harmful', reason: 'Highly processed flour that lacks dietary fiber, causing rapid digestive breakdown and sudden spikes in blood sugar.', substitute: 'Spelt flour or chickpea flour.' },
    'bleached flour': { status: 'Harmful', reason: 'Flour chemically bleached with chlorine dioxide or benzoyl peroxide, producing alloxan residues that harm pancreatic beta cells.', substitute: 'Unbleached whole grain flour.' },
    'enriched flour': { status: 'Moderate', reason: 'Refined white flour where synthetic vitamins are added back after milling stripped the natural nutrients.', substitute: '100% whole grain stone-ground flour.' },
    'modified starch': { status: 'Moderate', reason: 'Chemically or enzymatically altered starch used as a stabilizer. Rapidly digested into simple sugars and can cause digestive sensitivity.', substitute: 'Arrowroot powder or organic cornstarch.' },
    'modified food starch': { status: 'Moderate', reason: 'Heavily processed starch additive with high glycemic load.', substitute: 'Organic potato starch or ground chia.' },
    'corn starch': { status: 'Moderate', reason: 'Pure refined carbohydrate stripped of protein and fiber. Can provoke fast blood sugar spikes.', substitute: 'Almond flour or psyllium husk.' },

    // === PRESERVATIVES, CHEMICAL ANTIOXIDANTS & SALTS ===
    'tbhq': { status: 'Extremely Harmful', reason: 'Tertiary Butylhydroquinone. Synthetic petroleum-derived antioxidant preservative. Linked to immune system impairment, vision disturbances, and cellular DNA damage.', substitute: 'Natural mixed tocopherols (Vitamin E) or rosemary extract.' },
    'ins 319': { status: 'Extremely Harmful', reason: 'INS Code for TBHQ (Tertiary Butylhydroquinone). High-hazard petroleum antioxidant preservative.', substitute: 'Vitamin E or rosemary extract.' },
    'e319': { status: 'Extremely Harmful', reason: 'European code for TBHQ.', substitute: 'Natural antioxidants.' },
    'bha': { status: 'Harmful', reason: 'Butylated Hydroxyanisole. Synthetic antioxidant preservative. Classified by NTP as a reasonably anticipated human carcinogen and endocrine disruptor.', substitute: 'Vitamin E (tocopherols) or rosemary extract.' },
    'ins 320': { status: 'Harmful', reason: 'INS Code for BHA (Butylated Hydroxyanisole). Known hormone-disrupting preservative.', substitute: 'Rosemary extract.' },
    'e320': { status: 'Harmful', reason: 'European code for BHA.', substitute: 'Vitamin E.' },
    'bht': { status: 'Harmful', reason: 'Butylated Hydroxytoluene. Chemical preservative. Can disrupt hormonal balance, mimic estrogen, and place heavy metabolic load on liver enzymes.', substitute: 'Natural mixed tocopherols.' },
    'ins 321': { status: 'Harmful', reason: 'INS Code for BHT (Butylated Hydroxytoluene). Synthetic preservative with endocrine-disrupting concerns.', substitute: 'Ascorbic acid.' },
    'e321': { status: 'Harmful', reason: 'European code for BHT.', substitute: 'Natural tocopherols.' },
    'propyl gallate': { status: 'Harmful', reason: 'Synthetic antioxidant preservative. Suspected endocrine disruptor that can trigger allergic skin and respiratory reactions.', substitute: 'Natural citrus bioflavonoids.' },
    'ins 310': { status: 'Harmful', reason: 'INS Code for Propyl Gallate.', substitute: 'Vitamin E.' },
    'sodium benzoate': { status: 'Moderate', reason: 'Chemical preservative. Can react with vitamin C (ascorbic acid) under heat/light to form benzene, a known cellular carcinogen.', substitute: 'Natural preservation methods like fermentation or pasteurization.' },
    'ins 211': { status: 'Moderate', reason: 'INS Code for Sodium Benzoate. Common chemical antimicrobial preservative.', substitute: 'Citric acid or cold pasteurization.' },
    'e211': { status: 'Moderate', reason: 'European code for Sodium Benzoate.', substitute: 'Natural preservation.' },
    'potassium benzoate': { status: 'Moderate', reason: 'Chemical preservative in soft drinks. Can react with ascorbic acid to form carcinogenic benzene.', substitute: 'Refrigerated cold-pressed juice.' },
    'ins 212': { status: 'Moderate', reason: 'INS Code for Potassium Benzoate.', substitute: 'Natural organic acids.' },
    'potassium sorbate': { status: 'Moderate', reason: 'Widely used synthetic food preservative. Generally safe in tiny amounts, but excessive intake can cause mild skin irritation or allergic reactions in sensitive people.', substitute: 'Fresh, preservative-free alternatives.' },
    'ins 202': { status: 'Moderate', reason: 'INS Code for Potassium Sorbate. Synthetic mold and yeast inhibitor.', substitute: 'Natural vinegar or lactic acid.' },
    'e202': { status: 'Moderate', reason: 'European code for Potassium Sorbate.', substitute: 'Fresh food preservation.' },
    'sodium metabisulphite': { status: 'Harmful', reason: 'Chemical bleaching agent and dough conditioner. Severe trigger for asthmatic bronchospasm, hives, and sulfur sensitivity.', substitute: 'Natural sourdough fermentation or ascorbic acid.' },
    'sodium metabisulfite': { status: 'Harmful', reason: 'Sulfite preservative and flour treatment. Known to trigger acute respiratory distress and severe allergic reactions in asthmatics.', substitute: 'Vitamin C or enzymatic dough conditioners.' },
    'ins 223': { status: 'Harmful', reason: 'INS Code for Sodium Metabisulphite. Sulfite allergen and chemical dough conditioner.', substitute: 'Ascorbic acid.' },
    'e223': { status: 'Harmful', reason: 'European code for Sodium Metabisulfite. Sulfite preservative.', substitute: 'Natural fermentation.' },
    'potassium metabisulphite': { status: 'Harmful', reason: 'Sulfite preservative. Destroys thiamine (Vitamin B1) and induces severe asthmatic reactions.', substitute: 'Sterile filtration.' },
    'ins 224': { status: 'Harmful', reason: 'INS Code for Potassium Metabisulphite.', substitute: 'Ascorbic acid.' },
    'sulfur dioxide': { status: 'Harmful', reason: 'Gas preservative used on dried fruits and wine. Strong respiratory irritant and allergen for sensitive airways.', substitute: 'Sun-dried unsulfured organic fruits.' },
    'ins 220': { status: 'Harmful', reason: 'INS Code for Sulfur Dioxide.', substitute: 'Unsulfured processing.' },
    'sodium nitrite': { status: 'Harmful', reason: 'Curing agent that forms carcinogenic nitrosamines in the stomach. Harms oxygen transport in red blood cells if consumed in excess.', substitute: 'Uncured meats preserved with sea salt.' },
    'ins 250': { status: 'Harmful', reason: 'INS Code for Sodium Nitrite. Preservative used in cured meats; linked to colorectal cancer risk.', substitute: 'Celery powder or fresh organic meats.' },
    'e250': { status: 'Harmful', reason: 'European code for Sodium Nitrite.', substitute: 'Nitrite-free meats.' },
    'sodium nitrate': { status: 'Harmful', reason: 'Preservative used in processed meats. Converts into carcinogenic nitrosamines during digestion, increasing colorectal cancer risk.', substitute: 'Celery powder or fresh organic meats.' },
    'ins 251': { status: 'Harmful', reason: 'INS Code for Sodium Nitrate.', substitute: 'Fresh unpreserved meats.' },
    'calcium propionate': { status: 'Moderate', reason: 'Bread mold inhibitor. Associated with irritability, restlessness, sleep disturbance, and inattention in sensitive children.', substitute: 'Naturally fermented sourdough bread.' },
    'ins 282': { status: 'Moderate', reason: 'INS Code for Calcium Propionate. Anti-fungal bread preservative.', substitute: 'Sourdough starter.' },
    'e282': { status: 'Moderate', reason: 'European code for Calcium Propionate.', substitute: 'Fresh bread baking.' },
    'sodium propionate': { status: 'Moderate', reason: 'Propionate salt preservative used in baked goods. May induce metabolic dysregulation.', substitute: 'Clean refrigeration or sourdough.' },
    'ins 281': { status: 'Moderate', reason: 'INS Code for Sodium Propionate.', substitute: 'Fresh bakery goods.' },
    'potassium bromate': { status: 'Extremely Harmful', reason: 'Flour improver classified as a Category 2B carcinogen. Banned in EU, Canada, India, and China due to renal and thyroid tumor risks.', substitute: 'Ascorbic acid or clean sourdough.' },

    // === ARTIFICIAL COLORS & CHEMICAL DYES ===
    'tartrazine': { status: 'Harmful', reason: 'Yellow 5 synthetic azo dye. Strongly associated with hyperactivity in children, hives, asthma, and severe allergic reactions.', substitute: 'Natural colorings like turmeric or beta-carotene.' },
    'ins 102': { status: 'Harmful', reason: 'INS Code for Tartrazine (Yellow 5). Petroleum-derived azo dye linked to behavioral issues in kids.', substitute: 'Curcumin / Turmeric extract.' },
    'e102': { status: 'Harmful', reason: 'European code for Tartrazine.', substitute: 'Beta-carotene.' },
    'sunset yellow': { status: 'Harmful', reason: 'Yellow 6 food dye. Linked to hypersensitivity reactions, skin rashes, and behavioral changes/hyperactivity in children.', substitute: 'Annatto or carrot extract.' },
    'ins 110': { status: 'Harmful', reason: 'INS Code for Sunset Yellow FCF (Yellow 6). Synthetic food dye requiring warning labels in EU.', substitute: 'Paprika oleoresin.' },
    'e110': { status: 'Harmful', reason: 'European code for Sunset Yellow.', substitute: 'Carrot juice.' },
    'allura red': { status: 'Harmful', reason: 'Red 40 synthetic coal-tar dye. Associated with childhood hyperactivity, migraines, and gut mucosal inflammation in animal trials.', substitute: 'Beetroot juice powder or elderberry extract.' },
    'ins 129': { status: 'Harmful', reason: 'INS Code for Allura Red (Red 40). Azo dye linked to intestinal bowel inflammation markers.', substitute: 'Beetroot red.' },
    'e129': { status: 'Harmful', reason: 'European code for Allura Red.', substitute: 'Anthocyanins.' },
    'brilliant blue': { status: 'Harmful', reason: 'Blue 1 synthetic triarylmethane dye. Linked to allergic hypersensitivity, ADHD symptoms, and cellular mitochondrial inhibition.', substitute: 'Spirulina extract or butterfly pea flower.' },
    'ins 133': { status: 'Harmful', reason: 'INS Code for Brilliant Blue FCF (Blue 1). Synthetic petroleum dye.', substitute: 'Spirulina.' },
    'e133': { status: 'Harmful', reason: 'European code for Brilliant Blue.', substitute: 'Spirulina.' },
    'carmoisine': { status: 'Harmful', reason: 'Red azo dye (Azorubine). Banned in the US and Canada. Linked to severe allergic dermatitis and hyperactivity in children.', substitute: 'Black carrot extract or beet juice.' },
    'ins 122': { status: 'Harmful', reason: 'INS Code for Carmoisine / Azorubine. Synthetic red food color.', substitute: 'Beet extract.' },
    'ponceau 4r': { status: 'Harmful', reason: 'Synthetic strawberry red coal-tar dye. Banned in the US. Linked to histamine release and asthmatic attacks.', substitute: 'Raspberry powder or red radish extract.' },
    'ins 124': { status: 'Harmful', reason: 'INS Code for Ponceau 4R (Cochineal Red A). Synthetic red dye.', substitute: 'Beet juice.' },
    'erythrosine': { status: 'Harmful', reason: 'Red 3 coal-tar dye. Demonstrated to cause thyroid tumors in animal studies; banned in cosmetics and topical drugs by FDA.', substitute: 'Natural vegetable juices.' },
    'ins 127': { status: 'Harmful', reason: 'INS Code for Erythrosine (Red 3). Thyroid-disrupting food dye.', substitute: 'Beetroot extract.' },
    'caramel color': { status: 'Harmful', reason: 'Manufactured with ammonia/sulfites (Class III & IV). Contains 4-methylimidazole (4-MEI), a chemical listed by IARC as a possible human carcinogen.', substitute: 'Natural roasted malt or uncolored foods.' },
    'caramel colour': { status: 'Harmful', reason: 'Class IV caramel dye produced using chemical reagents; carries carcinogenic 4-MEI contaminant risk.', substitute: 'Natural carob or cocoa.' },
    'ins 150d': { status: 'Harmful', reason: 'INS Code for Ammonia Sulfite Caramel (Class IV). Frequently contaminated with 4-MEI, a potential carcinogen.', substitute: 'Natural cocoa or molasses.' },
    'e150d': { status: 'Harmful', reason: 'European code for Caramel IV.', substitute: 'Natural coloring.' },
    'ins 150c': { status: 'Harmful', reason: 'INS Code for Ammonia Caramel (Class III). Contains 2-acetyl-4-tetrahydroxybutylimidazole which can depress immune lymphocytes.', substitute: 'Organic cocoa.' },
    'titanium dioxide': { status: 'Harmful', reason: 'White pigment nanoparticle. Formally banned in food across the European Union (E171) due to genotoxicity and DNA strand accumulation concerns.', substitute: 'Calcium carbonate or natural rice starch.' },
    'ins 171': { status: 'Harmful', reason: 'INS Code for Titanium Dioxide. Genotoxic nanoparticle pigment banned by the EFSA in food products.', substitute: 'Natural chalk or cornstarch.' },
    'e171': { status: 'Harmful', reason: 'European code for Titanium Dioxide. Banned in EU foods.', substitute: 'Uncolored options.' },

    // === FLAVOR ENHANCERS & INDUSTRIAL ADDITIVES ===
    'monosodium glutamate': { status: 'Moderate', reason: 'Flavor enhancer that may cause headaches, sweating, numbness, and flushing in sensitive individuals (MSG symptom complex).', substitute: 'Nutritional yeast, sea salt, or natural spices.' },
    'msg': { status: 'Moderate', reason: 'Abbreviation for Monosodium Glutamate. Can trigger neurological excitotoxicity in highly sensitive individuals or cause mild allergic reactions.', substitute: 'Garlic powder, onion powder, or tamari.' },
    'ins 621': { status: 'Moderate', reason: 'INS Code for Monosodium Glutamate (MSG). Excitotoxic flavor additive.', substitute: 'Mushroom powder or nutritional yeast.' },
    'e621': { status: 'Moderate', reason: 'European code for MSG.', substitute: 'Sea salt and herbs.' },
    'disodium inosinate': { status: 'Moderate', reason: 'Purine-based flavor enhancer. Synergizes with MSG; degrades into uric acid and should be avoided by individuals with gout or kidney stones.', substitute: 'Dried shiitake mushrooms.' },
    'ins 631': { status: 'Moderate', reason: 'INS Code for Disodium Inosinate. Purine flavor enhancer.', substitute: 'Natural herbs.' },
    'e631': { status: 'Moderate', reason: 'European code for Disodium Inosinate.', substitute: 'Natural seasonings.' },
    'disodium guanylate': { status: 'Moderate', reason: 'Nucleotide flavor additive. Converts to purines/uric acid in the body; triggers gout flare-ups and hyperactivity.', substitute: 'Kelp flakes or nutritional yeast.' },
    'ins 627': { status: 'Moderate', reason: 'INS Code for Disodium Guanylate.', substitute: 'Natural spices.' },
    'e627': { status: 'Moderate', reason: 'European code for Disodium Guanylate.', substitute: 'Rock salt.' },
    'ins 635': { status: 'Moderate', reason: 'INS Code for Disodium 5-Ribonucleotides (blend of 627 and 631). Can cause itchy skin rashes and gout flare-ups.', substitute: 'Natural vegetable seasonings.' },
    'e635': { status: 'Moderate', reason: 'European code for Disodium 5-ribonucleotides.', substitute: 'Natural herbs.' },
    'hydrolyzed vegetable protein': { status: 'Moderate', reason: 'Plant protein chemically broken down with hydrochloric acid, naturally containing high levels of free glutamates (hidden MSG).', substitute: 'Organic bone broth or mushroom bouillon.' },
    'hvp': { status: 'Moderate', reason: 'Abbreviation for Hydrolyzed Vegetable Protein. Source of hidden free glutamic acid.', substitute: 'Natural spice blend.' },
    'hydrolyzed soy protein': { status: 'Moderate', reason: 'Hydrolyzed soy isolate loaded with unbound glutamates and processed soy allergens.', substitute: 'Real miso or tamari.' },
    'yeast extract': { status: 'Moderate', reason: 'Concentrated yeast cell extract packed with unbound free glutamate. Used to mimic MSG flavoring.', substitute: 'Fresh aromatic herbs.' },
    'autolyzed yeast': { status: 'Moderate', reason: 'Self-digested yeast cell extract creating artificial savory umami taste.', substitute: 'Garlic and onion.' },
    'artificial flavour': { status: 'Harmful', reason: 'Synthetic proprietary blend of synthetic esters, aldehydes, and solvent carriers designed to chemically hijack taste buds.', substitute: 'Pure organic vanilla extract or real fruit purees.' },
    'artificial flavor': { status: 'Harmful', reason: 'Chemical concoction synthesized in a lab from petroleum and chemical fractions to imitate food aromas.', substitute: 'Real spices, citrus zest, or cocoa.' },
    'artificial flavouring': { status: 'Harmful', reason: 'Synthetic aroma compound containing chemical stabilizers and carrier solvents.', substitute: 'Natural extracts.' },
    'artificial flavoring': { status: 'Harmful', reason: 'Synthetic chemical flavor blend.', substitute: 'Real whole foods.' },
    'nature identical flavour': { status: 'Moderate', reason: 'Synthesized chemically in a lab to possess the same chemical formula as natural food molecules.', substitute: '100% natural organic extracts.' },
    'vanillin': { status: 'Moderate', reason: 'Synthetic vanilla mimic often produced chemically from wood pulp (lignin) or petrochemical guaiacol.', substitute: 'Real Madagascar bourbon vanilla bean.' },

    // === EMULSIFIERS, THICKENERS & TEXTURIZERS ===
    'carrageenan': { status: 'Moderate', reason: 'Thickener derived from red seaweed. Linked to intestinal inflammation, ulcerative colitis-like symptoms, and glucose intolerance.', substitute: 'Agar agar, pectin, or guar gum.' },
    'ins 407': { status: 'Moderate', reason: 'INS Code for Carrageenan. Thickener associated with intestinal barrier disruption and colitis.', substitute: 'Pectin or locust bean gum.' },
    'e407': { status: 'Moderate', reason: 'European code for Carrageenan.', substitute: 'Pectin.' },
    'polysorbate 80': { status: 'Harmful', reason: 'Synthetic emulsifier shown in clinical research to erode the protective intestinal mucus layer, promoting gut permeability and colitis.', substitute: 'Sunflower lecithin or egg yolk.' },
    'ins 433': { status: 'Harmful', reason: 'INS Code for Polysorbate 80. Gut-barrier eroding synthetic emulsifier.', substitute: 'Sunflower lecithin.' },
    'e433': { status: 'Harmful', reason: 'European code for Polysorbate 80.', substitute: 'Natural lecithin.' },
    'polysorbate 60': { status: 'Harmful', reason: 'Industrial food emulsifier that degrades gut microbiome integrity.', substitute: 'Organic egg lecithin.' },
    'ins 435': { status: 'Harmful', reason: 'INS Code for Polysorbate 60.', substitute: 'Clean culinary fats.' },
    'carboxymethyl cellulose': { status: 'Moderate', reason: 'Synthetic cellulose gum (CMC). Promotes systemic low-grade gut inflammation and alters intestinal microbiota.', substitute: 'Natural guar gum or ground flaxseed.' },
    'cmc': { status: 'Moderate', reason: 'Abbreviation for Carboxymethyl Cellulose. Synthetic thickener linked to intestinal inflammation.', substitute: 'Psyllium husk.' },
    'ins 466': { status: 'Moderate', reason: 'INS Code for Sodium Carboxymethyl Cellulose.', substitute: 'Pectin.' },
    'e466': { status: 'Moderate', reason: 'European code for CMC.', substitute: 'Guar gum.' },
    'datem': { status: 'Moderate', reason: 'Diacetyl Tartaric Acid Esters of Mono- and Diglycerides. Industrial dough emulsifier used to increase bread volume artificially.', substitute: 'Traditional artisan sourdough fermentation.' },
    'ins 472e': { status: 'Moderate', reason: 'INS Code for DATEM dough emulsifier.', substitute: 'Butter or olive oil.' },
    'e472e': { status: 'Moderate', reason: 'European code for DATEM.', substitute: 'Organic olive oil.' },
    'mono- and diglycerides': { status: 'Moderate', reason: 'Processed fat emulsifier that frequently harbors hidden trans-fat impurities not legally mandated on nutrition tables.', substitute: 'Pure egg yolk or cold-pressed oils.' },
    'ins 471': { status: 'Moderate', reason: 'INS Code for Mono- and Diglycerides of fatty acids. Common bakery emulsifier.', substitute: 'Sunflower lecithin.' },
    'e471': { status: 'Moderate', reason: 'European code for E471 emulsifier.', substitute: 'Organic butter.' },
    'ins 476': { status: 'Moderate', reason: 'INS Code for PGPR (Polyglycerol Polyricinoleate). Cheap industrial castor-oil emulsifier substituted for real cocoa butter in chocolate.', substitute: 'Pure cocoa butter.' },
    'e476': { status: 'Moderate', reason: 'European code for PGPR in commercial confectionery.', substitute: 'Real cocoa butter.' },
    'soy lecithin': { status: 'Safe', reason: 'Natural phospholipid emulsifier extracted from soybeans. Generally safe, rich in choline, though may trigger sensitivity in severe soy allergies.' },
    'ins 322': { status: 'Safe', reason: 'INS Code for Lecithin (Soy/Sunflower). Natural phospholipid that supports cellular membrane function.' },
    'e322': { status: 'Safe', reason: 'European code for Lecithin.', substitute: 'Natural egg yolk.' },
    'guar gum': { status: 'Safe', reason: 'Soluble prebiotic dietary fiber extracted from guar beans. Helps normalize blood sugar and feed beneficial gut flora in moderate amounts.' },
    'ins 412': { status: 'Safe', reason: 'INS Code for Guar Gum. Natural prebiotic legume-derived thickener.' },
    'e412': { status: 'Safe', reason: 'European code for Guar Gum.' },
    'xanthan gum': { status: 'Safe', reason: 'Natural polysaccharide produced by bacterial fermentation. Safe gluten-free binder; may cause mild gas only in very large quantities.' },
    'ins 415': { status: 'Safe', reason: 'INS Code for Xanthan Gum.' },
    'e415': { status: 'Safe', reason: 'European code for Xanthan Gum.' },
    'pectin': { status: 'Safe', reason: 'Natural soluble fruit fiber that supports bowel regularity, binds cholesterol, and acts as a beneficial prebiotic.' },
    'ins 440': { status: 'Safe', reason: 'INS Code for Pectin. Healthy natural plant fiber.' },
    'raising agent': { status: 'Safe', reason: 'Culinary leavening compound (such as baking soda or baking powder) used to aerate dough.' },
    'ins 500': { status: 'Safe', reason: 'INS Code for Sodium Carbonates / Baking Soda. Safe culinary leavening and alkalizing agent.' },
    'ins 500(ii)': { status: 'Safe', reason: 'INS Code for Sodium Bicarbonate (Baking Soda). Clean, non-toxic leavening agent.' },
    'e500': { status: 'Safe', reason: 'European code for Baking Soda.' },
    'ins 503': { status: 'Safe', reason: 'INS Code for Ammonium Carbonates (Baker\'s Ammonia). Traditional leavening agent that completely evaporates during baking.' },
    'ins 503(ii)': { status: 'Safe', reason: 'INS Code for Ammonium Bicarbonate. Clean traditional leavening salt.' },
    'e503': { status: 'Safe', reason: 'European code for Ammonium Carbonates.' },
    'citric acid': { status: 'Safe', reason: 'Natural organic fruit acid used for tartness and microbial stabilization. Safe, though heavily manufactured forms derived from Aspergillus niger can occasionally trigger sensitivities.' },
    'ins 330': { status: 'Safe', reason: 'INS Code for Citric Acid. Common benign acidity regulator.' },
    'e330': { status: 'Safe', reason: 'European code for Citric Acid.' },
    'salt': { status: 'Safe', reason: 'Essential electrolyte (sodium chloride) required for nerve signaling, fluid balance, and muscle contraction. Moderate daily intake according to your health profile.' },
    'iodised salt': { status: 'Safe', reason: 'Table salt fortified with essential potassium iodate to support thyroid hormone production and prevent goiters.' },
    'iodized salt': { status: 'Safe', reason: 'Dietary sodium chloride fortified with micronutrient iodine.' },
    'sea salt': { status: 'Safe', reason: 'Minimally processed natural mineral salt containing trace minerals like magnesium and potassium.' },
    'rock salt': { status: 'Safe', reason: 'Himalayan or sendha namak rock crystal containing trace minerals.' },

    // === BENEFICIAL WHOLE FOODS & INGREDIENTS ===
    'whole wheat': { status: 'Safe', reason: 'Excellent source of dietary fiber, complex carbohydrates, B-vitamins, and minerals. Promotes digestive health and stable insulin levels.' },
    'oats': { status: 'Safe', reason: 'Rich in beta-glucan soluble fiber, which actively lowers LDL cholesterol, regulates blood glucose levels, and supports gut microflora.' },
    'rolled oats': { status: 'Safe', reason: 'Clean whole-grain fiber source that supports cardiovascular wellness and steady energy.' },
    'quinoa': { status: 'Safe', reason: 'A complete plant protein containing all nine essential amino acids. Rich in iron, magnesium, fiber, and powerful antioxidants.' },
    'chia seeds': { status: 'Safe', reason: 'Superfood packed with alpha-linolenic acid (omega-3), soluble fiber, calcium, and antioxidants. Highly anti-inflammatory.' },
    'flax seeds': { status: 'Safe', reason: 'Rich in lignans, omega-3 ALA, and mucilage fiber. Promotes hormonal balance and heart health.' },
    'almonds': { status: 'Safe', reason: 'High in monounsaturated fats, vitamin E, and magnesium. Supports heart health, lowers cholesterol, and acts as a pre-biotic.' },
    'walnuts': { status: 'Safe', reason: 'Rich in plant-based omega-3 fatty acids and polyphenols. Promotes cognitive health, reduces cardiovascular inflammation.' },
    'cashews': { status: 'Safe', reason: 'Nutrient-dense nut rich in heart-healthy monounsaturated fats, copper, and magnesium.' },
    'peanuts': { status: 'Safe', reason: 'Rich in protein, biotin, niacin, and resveratrol. High allergen risk for sensitive profiles.' },
    'spinach': { status: 'Safe', reason: 'Nutrient-dense leafy green rich in iron, calcium, folate, and vitamins A, C, and K. Supports bone health and vision.' },
    'water': { status: 'Safe', reason: 'The essential vehicle for life. Keeps the body hydrated, assists digestion, cushions joints, and flushes metabolic waste.' },
    'treated water': { status: 'Safe', reason: 'Purified drinking water meeting potable water safety standards. Store away from heat and direct sunlight if bottled in PET plastic.' },
    'purified water': { status: 'Safe', reason: 'Filtered and disinfected drinking water with contaminants and pathogens removed.' },
    'packaged drinking water': { status: 'Safe', reason: 'Purified potable water packaged for consumption; store in a cool, dry place away from sunlight.' },
    'mineral water': { status: 'Safe', reason: 'Natural or mineral-balanced drinking water supplying trace electrolytes like calcium and magnesium.' },
    'natural mineral water': { status: 'Safe', reason: 'Naturally sourced mineral water containing balanced electrolytes without chemical additives.' },
    'spring water': { status: 'Safe', reason: 'Naturally filtered underground spring water safe for daily hydration.' },
    'demineralized water': { status: 'Safe', reason: 'Purified water with dissolved mineral ions removed; safe to drink with negligible mineral content.' },
    'distilled water': { status: 'Safe', reason: 'Steam-purified water free of microbes and dissolved solids; safe for consumption.' },
    'reverse osmosis membrane technology': { status: 'Safe', reason: 'High-pressure membrane filtration (RO) that removes dissolved salts, heavy metals, microbes, and chemical contaminants. Safe for drinking, though it lowers natural mineral content unless remineralized.' },
    'reverse osmosis membrane': { status: 'Safe', reason: 'Fine membrane filtration (RO) that removes dissolved solids, heavy metals, and microbes. Safe and effective water purification step.' },
    'reverse osmosis': { status: 'Safe', reason: 'Membrane purification (RO) removing dissolved contaminants, heavy metals, and pathogens; safe for drinking water.' },
    'ozonisation': { status: 'Safe', reason: 'Ozone disinfection kills bacteria and viruses rapidly without leaving chlorine taste or odor. Safe under BIS/FSSAI limits.' },
    'ozonised': { status: 'Safe', reason: 'Water disinfected with ozone to eliminate microbes without leaving chlorine aftertaste.' },
    'ozonized': { status: 'Safe', reason: 'Water disinfected with ozone to eliminate microbes without leaving chlorine aftertaste.' },
    'ozonation': { status: 'Safe', reason: 'Ozone gas disinfection that neutralizes microbes without chemical chlorine residues.' },
    'added minerals': { status: 'Safe', reason: 'Food-grade electrolyte minerals (such as magnesium sulfate or potassium bicarbonate) added to purified water for taste and mineral balance.' },
    'minerals': { status: 'Safe', reason: 'Essential trace electrolyte minerals added for balanced taste and hydration.' },
    'magnesium sulphate': { status: 'Safe', reason: 'Food-grade mineral salt (Epsom/magnesium sulfate) added in trace amounts to packaged water for electrolyte balance and crisp taste.' },
    'magnesium sulfate': { status: 'Safe', reason: 'Food-grade mineral salt added in trace amounts to packaged water for electrolyte balance and crisp taste.' },
    'potassium bicarbonate': { status: 'Safe', reason: 'Food-grade alkaline mineral salt added in small amounts to balance pH and taste in packaged drinking water.' },
    'sodium bicarbonate': { status: 'Safe', reason: 'Food-grade mineral salt / baking soda (INS 500ii) used in trace amounts to balance pH and alkalinity.' },
    'calcium chloride': { status: 'Safe', reason: 'Food-grade mineral salt used in small quantities to remineralize purified water.' },
    'magnesium chloride': { status: 'Safe', reason: 'Food-grade mineral salt used in trace amounts for electrolyte remineralization.' },
    'ro water': { status: 'Safe', reason: 'Water purified via Reverse Osmosis membrane filtration.' },
    'ro treated': { status: 'Safe', reason: 'Water purified via Reverse Osmosis membrane filtration.' },
    'uv sterilization': { status: 'Safe', reason: 'Chemical-free ultraviolet (UV) light disinfection that inactivates bacteria, viruses, and protozoa without altering water chemistry.' },
    'uv sterilisation': { status: 'Safe', reason: 'Chemical-free ultraviolet (UV) light disinfection that inactivates waterborne pathogens.' },
    'uv treated': { status: 'Safe', reason: 'Disinfected using ultraviolet light to neutralize pathogens without chemical additives.' },
    'carbonated water': { status: 'Safe', reason: 'Pure water infused with carbon dioxide gas. Zero calories and safe hydration.' },
    'green tea': { status: 'Safe', reason: 'Abundant in epigallocatechin gallate (EGCG) catechins, which are potent antioxidants that boost metabolism and protect cells.' },
    'cacao': { status: 'Safe', reason: 'Raw chocolate rich in flavanols, magnesium, and mood-boosting theobromine. Strongly cardio-protective.' },
    'cocoa': { status: 'Safe', reason: 'Antioxidant-dense plant powder supporting cardiovascular nitric oxide synthesis.' },
    'cocoa butter': { status: 'Safe', reason: 'Healthy unrefined plant lipid rich in stearic acid, which exhibits a neutral effect on blood cholesterol.' },
    'cocoa solids': { status: 'Safe', reason: 'Natural flavanol-rich solids from cocoa beans supporting vascular elasticity.' },
    'milk solids': { status: 'Safe', reason: 'Concentrated dairy proteins, calcium, and lactose from milk. High allergen trigger for dairy-sensitive profiles.' },
    'whey protein': { status: 'Safe', reason: 'Complete, rapidly absorbed dairy protein rich in branched-chain amino acids (BCAAs) that stimulates muscle protein synthesis.' },
    'whey': { status: 'Safe', reason: 'Liquid byproduct of milk curdling rich in immunoglobulins and minerals. Contains lactose.' },
    'cheddar cheese': { status: 'Safe', reason: 'Cultured dairy protein and fat rich in calcium, vitamin K2, and bioavailable protein.' },
    'onion powder': { status: 'Safe', reason: 'Dehydrated ground allium rich in quercetin antioxidants and prebiotic fructooligosaccharides.' },
    'garlic powder': { status: 'Safe', reason: 'Ground allium rich in allicin, supporting healthy blood pressure and antimicrobial defenses.' },
    'ginger': { status: 'Safe', reason: 'Potent anti-inflammatory rhizome containing gingerols that aid digestion and calm nausea.' },
    'turmeric': { status: 'Safe', reason: 'Superfood spice packed with curcumin, an extraordinary natural anti-inflammatory polyphenol.' },
    'cinnamon': { status: 'Safe', reason: 'Aromatic bark rich in cinnamaldehyde that enhances insulin receptor sensitivity.' },
    'vanilla': { status: 'Safe', reason: 'Natural botanical orchid pod rich in antioxidant vanillic compounds.' },
    'vanilla extract': { status: 'Safe', reason: 'Natural aqueous extract of cured vanilla beans.' },
    'potatoes': { status: 'Safe', reason: 'Nutrient-rich tuber delivering potassium, vitamin C, and resistant starch when cooled.' },
    'caffeine': { status: 'Safe', reason: 'Natural central nervous system stimulant. Boosts alertness and metabolic rate in moderation (up to 400mg/day).' },
    'phosphoric acid': { status: 'Moderate', reason: 'Acidulant in dark sodas. Excess consumption is linked to lower bone mineral density and kidney stone formation due to altered calcium/phosphorus ratio.', substitute: 'Sparkling mineral water with fresh lemon.' },

    // === SKINCARE & COSMETIC CHEMICALS (CONCERNING/AVOID) ===
    'methylparaben': { status: 'Avoid', reason: 'Synthetic preservative. Mimics estrogen in the body, binds to estrogen receptors, and is linked to endocrine disruption and breast tissue abnormalities.', substitute: 'Phenoxyethanol or organic preservatives like sodium phytate.' },
    'propylparaben': { status: 'Avoid', reason: 'Endocrine-disrupting preservative. Absorbs through the skin easily and disrupts reproductive hormones even at low levels.', substitute: 'Ethylhexylglycerin.' },
    'butylparaben': { status: 'Avoid', reason: 'High-hazard paraben derivative. Strongly mimics estrogen, impairs reproductive systems, and accumulates in aquatic life.', substitute: 'Sodium levulinate.' },
    'ethylparaben': { status: 'Avoid', reason: 'Paraben preservative with demonstrated estrogenic activity and cellular accumulation.', substitute: 'Preservative-free sterile packaging.' },
    'parabens': { status: 'Avoid', reason: 'Class of chemical preservatives. Known endocrine disruptors that disrupt hormone balance and may accelerate skin aging under UV exposure.', substitute: 'Natural antimicrobial plant extracts.' },
    'dmdm hydantoin': { status: 'Avoid', reason: 'Formaldehyde-releasing preservative. Slowly decomposes into carcinogenic formaldehyde on the skin, causing severe contact allergies and dermatitis.', substitute: 'Sodium benzoate or potassium sorbate in cosmetics.' },
    'diazolidinyl urea': { status: 'Avoid', reason: 'High-risk formaldehyde donor preservative. Known trigger of chronic allergic contact dermatitis.', substitute: 'Glyceryl caprylate.' },
    'imidazolidinyl urea': { status: 'Avoid', reason: 'Formaldehyde-releasing chemical preservative. Frequent cause of eczema and skin rashes.', substitute: 'Organic preservative systems.' },
    'quaternium-15': { status: 'Avoid', reason: 'Severe formaldehyde releaser. One of the primary cosmetic contact allergens identified by dermatological patch tests.', substitute: 'Natural ferments.' },
    'formaldehyde': { status: 'Avoid', reason: 'Known human carcinogen. Released by certain preservatives. High allergen, triggers skin burning, blistering, and cellular toxicity.', substitute: 'Preservative-free single-dose packaging.' },
    'sodium lauryl sulfate': { status: 'Concerning', reason: 'Harsh surfactant. Strips the skin barrier of natural lipids, causes severe epidermal water loss, and triggers irritation and eczema.', substitute: 'Decyl glucoside, coco-glucoside, or sodium cocoyl isethionate.' },
    'sls': { status: 'Concerning', reason: 'Abbreviation for Sodium Lauryl Sulfate. A primary skin irritant that compromises the skin barrier and triggers dermatitis.', substitute: 'Lauryl glucoside.' },
    'sodium laureth sulfate': { status: 'Concerning', reason: 'Foaming agent. Gentler than SLS but can be contaminated with 1,4-dioxane, a highly toxic carcinogen, during manufacturing.', substitute: 'Coco betaine.' },
    'sles': { status: 'Concerning', reason: 'Abbreviation for Sodium Laureth Sulfate. Carries risk of carcinogenic 1,4-dioxane contamination and causes mild skin irritation.', substitute: 'Sodium lauroyl methyl isethionate.' },
    'oxybenzone': { status: 'Avoid', reason: 'Chemical sunscreen filter (Benzophenone-3). Proven severe endocrine disruptor that absorbs into the bloodstream, detected in breast milk and urine. Bleaches coral reefs.', substitute: 'Non-nano Zinc Oxide or Titanium Dioxide mineral blockers.' },
    'octinoxate': { status: 'Avoid', reason: 'UV filter (Octyl methoxycinnamate). Mimics estrogen, disrupts thyroid hormone synthesis, and generates free radicals when exposed to sunlight.', substitute: 'Zinc oxide sunscreen.' },
    'homosalate': { status: 'Concerning', reason: 'Chemical sunscreen filter shown to disrupt estrogen, androgen, and progesterone balance. Bioaccumulates in the body.', substitute: 'Mineral sunscreen.' },
    'avobenzone': { status: 'Moderate', reason: 'Unstable UVA chemical filter that breaks down quickly under sunlight, generating reactive oxygen species and requiring synthetic stabilizers.', substitute: 'Mineral zinc oxide.' },
    'octocrylene': { status: 'Moderate', reason: 'Synthetic UV absorber that degrades into benzophenone (a mutagenic carcinogen) over time in sunscreen bottles.', substitute: 'Non-nano zinc oxide.' },
    'triethanolamine': { status: 'Concerning', reason: 'Emulsifier and pH adjuster (TEA). Can react with other ingredients to form carcinogenic nitrosamines; triggers severe skin contact allergies.', substitute: 'Arginine or sodium hydroxide.' },
    'tea': { status: 'Concerning', reason: 'Triethanolamine. Strong skin irritant and precursor to carcinogenic nitrosamines.', substitute: 'Citric acid.' },
    'diethanolamine': { status: 'Avoid', reason: 'Emulsifying amine (DEA). Carcinogenic risk factor associated with liver tumors and kidney toxicity.', substitute: 'Coco glucoside.' },
    'dea': { status: 'Avoid', reason: 'Diethanolamine.', substitute: 'Natural surfactant.' },
    'monoethanolamine': { status: 'Concerning', reason: 'Amine surfactant (MEA) known to induce occupational asthma and skin sensitization.', substitute: 'Gentle amino acid surfactants.' },
    'alcohol denat': { status: 'Concerning', reason: 'Denatured alcohol. Severely strips natural epidermal lipids, dehydrates the skin barrier, and causes premature keratinocyte death.', substitute: 'Fatty alcohols (cetyl, stearyl) or alcohol-free formulas.' },
    'denatured alcohol': { status: 'Concerning', reason: 'Astringent alcohol that dissolves the protective lipid barrier of the epidermis.', substitute: 'Centella or green tea hydrosol.' },
    'isopropyl alcohol': { status: 'Concerning', reason: 'Rubbing alcohol. Extremely drying and sensitizing on facial skin; triggers rebound oil production.', substitute: 'Thermal spring water.' },
    'dimethicone': { status: 'Moderate', reason: 'Silicone polymer. Creates a breathable barrier on skin, which keeps moisture in but can trap oil, sweat, and dead skin in acne-prone types.', substitute: 'Plant-derived squalane or coco-caprylate.' },
    'cyclomethicone': { status: 'Moderate', reason: 'Volatile silicone. Evaporates quickly but has environmental bioaccumulation concerns and can dehydrate sensitive skin over time.', substitute: 'Hemisqualane.' },
    'cyclopentasiloxane': { status: 'Concerning', reason: 'D5 silicone. Bioaccumulative in aquatic wildlife and flagged as an endocrine disruptor under EU chemical regulations.', substitute: 'Plant squalane.' },
    'mineral oil': { status: 'Moderate', reason: 'Petroleum byproduct. Forms an occlusive layer. Prevents moisture loss but can trigger blackheads and clog pores in oily skin.', substitute: 'Jojoba oil, rosehip oil, or argan oil.' },
    'petrolatum': { status: 'Moderate', reason: 'Petroleum jelly. Extremely occlusive. Great for healing severe dry patches but traps sebum and dirt if skin is not cleansed thoroughly.', substitute: 'Shea butter or beeswax.' },
    'fragrance': { status: 'Concerning', reason: 'Umbrella term for thousands of undisclosed chemicals. High risk of inducing contact allergies, eczema, dermatitis, and migraines.', substitute: 'Unscented formulas or products colored/scented with organic hydrosols.' },
    'parfum': { status: 'Concerning', reason: 'Synonym for Fragrance. Houses hidden phthalates (which keep scent longer) that disrupt thyroid and reproductive hormones.', substitute: 'Fragrance-free options.' },
    'phthalates': { status: 'Avoid', reason: 'Plasticizing chemical class. Act as severe reproductive toxins and endocrine disruptors, linked to asthma and allergy development.', substitute: 'Phthalate-free formulas.' },
    'phenoxyethanol': { status: 'Moderate', reason: 'Common cosmetic preservative. Generally safe up to 1%, but can cause contact hives, eczema, and infant neurotoxicity if ingested.', substitute: 'Sodium levulinate or ethylhexylglycerin.' },
    'disodium edta': { status: 'Moderate', reason: 'Chelating agent that binds heavy metals. Enhances the dermal penetration of other toxic chemicals through the skin barrier.', substitute: 'Sodium phytate.' },
    'bht in cosmetics': { status: 'Harmful', reason: 'Butylated Hydroxytoluene. Used as cosmetic antioxidant; proven hormone disruptor.', substitute: 'Tocopherol (Vitamin E).' },
    'triclosan': { status: 'Avoid', reason: 'Antimicrobial agent. Banned in consumer washes by FDA. Disrupts thyroid hormones, induces bacterial antibiotic resistance, and harms aquatic ecosystems.', substitute: 'Tea tree oil or colloidal silver.' },
    'talc': { status: 'Concerning', reason: 'Mined mineral powder carrying high risk of natural asbestos contamination; linked to ovarian cancer and respiratory inflammation when inhaled.', substitute: 'Cornstarch or arrowroot powder.' },
    'carbomer': { status: 'Moderate', reason: 'Synthetic polyacrylic acid polymer (microplastic). Safe on skin but non-biodegradable and causes environmental microplastic pollution.', substitute: 'Xanthan gum or sclerotium gum.' },
    'peg-100 stearate': { status: 'Moderate', reason: 'Polyethylene glycol derivative. Penetration enhancer that carries risk of contamination with toxic 1,4-dioxane and ethylene oxide.', substitute: 'Cetearyl glucoside.' },
    'stearic acid': { status: 'Safe', reason: 'Naturally occurring fatty acid found in plant fats. Nourishing emollient and stabilizer that softens the skin barrier.' },
    'cetyl alcohol': { status: 'Safe', reason: 'Beneficial fatty alcohol derived from coconut oil. Non-drying, deeply conditioning, and stabilizes formulations.' },
    'glycol stearate': { status: 'Safe', reason: 'Fatty acid ester used for pearlescent opacity and skin conditioning. Non-toxic.' },
    'isopropyl palmitate': { status: 'Moderate', reason: 'Ester of isopropyl alcohol and palmitic acid. Highly comedogenic (pore-clogging rating 4/5) for acne-prone skin.', substitute: 'Squalane.' },
    'hyaluronic acid': { status: 'Safe', reason: 'Powerful humectant. Draws up to 1000x its weight in water into the skin, plumping fine lines and reinforcing the moisture barrier.' },
    'glycerin': { status: 'Safe', reason: 'Natural humectant and skin-identical ingredient. Extremely safe, highly effective at hydration, and repairs damaged skin barrier.' },
    'niacinamide': { status: 'Safe', reason: 'Vitamin B3. Regulates sebum production, strengthens the skin barrier, fades hyperpigmentation, and exerts anti-inflammatory action.' },
    'ceramides': { status: 'Safe', reason: 'Essential lipids that make up 50% of the skin barrier. Restores the moisture barrier, locks in hydration, and protects against irritants.' },
    'salicylic acid': { status: 'Safe', reason: 'Beta Hydroxy Acid (BHA). Penetrates deep into pores to dissolve sebum, exfoliate dead skin, and clear acne. Anti-inflammatory.' },
    'centella asiatica': { status: 'Safe', reason: 'Korean Cica extract. Rich in amino acids and active compounds. Extremely soothing, heals wounds, and stimulates collagen synthesis.' },
    'aloe vera': { status: 'Safe', reason: 'Natural botanical extract. Contains vitamins, minerals, and polysaccharides. Intensely hydrates, cools, and soothes inflamed skin.' },
    'retinol': { status: 'Moderate', reason: 'Vitamin A derivative. Highly effective at accelerating cell turnover and boosting collagen, but can cause redness, peeling, and sun sensitivity.' },
    'glycolic acid': { status: 'Moderate', reason: 'Alpha Hydroxy Acid (AHA). Exfoliates the surface skin cells to brighten tone, but makes skin highly sensitive to UV rays.' },
    'squalane': { status: 'Safe', reason: 'Bio-compatible plant oil derived from olives or sugarcane. Mimics skin sebum, non-comedogenic, and deeply replenishes the moisture barrier.' },
    'panthenol': { status: 'Safe', reason: 'Pro-vitamin B5. Powerful soothing humectant that relieves redness, accelerates wound healing, and restores damaged barrier integrity.' },
    'tocopherol': { status: 'Safe', reason: 'Pure Vitamin E. Potent lipid-soluble antioxidant that neutralizes free radicals and protects skin against UV photodamage.' },
    'allantoin': { status: 'Safe', reason: 'Non-toxic botanical soothing agent that calms irritation, stimulates cellular regeneration, and protects sensitive skin.' },
    'zinc oxide': { status: 'Safe', reason: 'Clean mineral physical sunscreen filter. Broad-spectrum UVA/UVB protection, anti-inflammatory, and reef-safe.' },

    'extra virgin olive oil': { status: 'Safe', reason: 'Unrefined cold-pressed fruit oil loaded with oleic acid and polyphenols. Strongly cardioprotective and anti-inflammatory.' },
    'olive oil': { status: 'Safe', reason: 'Heart-healthy monounsaturated fat that supports HDL cholesterol.' },
    'avocado oil': { status: 'Safe', reason: 'High-heat stable monounsaturated fat rich in lutein and vitamin E.' },
    'coconut oil': { status: 'Safe', reason: 'Plant-derived source of medium-chain triglycerides (MCTs) like lauric acid.' },
    'sesame oil': { status: 'Safe', reason: 'Cold-pressed traditional oil rich in sesamol and sesamolin antioxidants.' },
    'mustard oil': { status: 'Safe', reason: 'Traditional pungently flavored cold-pressed oil with balanced omega fatty acids.' },
    'ghee': { status: 'Safe', reason: 'Clarified cultured butter rich in butyric acid, fat-soluble vitamins A, D, E, K, and free of lactose/casein solids.' },
    'butter': { status: 'Safe', reason: 'Natural dairy fat providing conjugated linoleic acid (CLA) and butyrate.' },
    'ascorbic acid': { status: 'Safe', reason: 'Pure Vitamin C. Powerful essential water-soluble antioxidant and immunity cofactor.' },
    'ins 300': { status: 'Safe', reason: 'INS Code for Ascorbic Acid (Vitamin C). Healthy antioxidant.' },
    'e300': { status: 'Safe', reason: 'European code for Vitamin C (Ascorbic Acid).' },
    'vitamin c': { status: 'Safe', reason: 'Essential micronutrient that neutralizes free radicals and supports collagen synthesis.' },
    'lemon juice': { status: 'Safe', reason: 'Fresh citrus juice high in natural citric acid, vitamin C, and flavonoids.' },
    'lime juice': { status: 'Safe', reason: 'Natural citrus antioxidant source.' },
    'black pepper': { status: 'Safe', reason: 'Aromatic spice rich in piperine, which boosts nutrient and curcumin bioavailability by up to 2000%.' },
    'rice': { status: 'Safe', reason: 'Digestible complex carbohydrate grain.' },
    'brown rice': { status: 'Safe', reason: 'Whole grain retaining bran and germ, rich in manganese, magnesium, and dietary fiber.' },
    'lentils': { status: 'Safe', reason: 'Plant protein and soluble fiber powerhouse supporting gut health and glycemic control.' },
    'dal': { status: 'Safe', reason: 'Traditional legume source rich in folate, iron, and plant protein.' },
    'chickpeas': { status: 'Safe', reason: 'Garbanzo beans packed with prebiotic fiber and sustained plant-based energy.' },
    'beans': { status: 'Safe', reason: 'High-fiber legume supporting metabolic and colon health.' },
    'tofu': { status: 'Safe', reason: 'Minimally processed soybean curd rich in complete protein, calcium, and isoflavones.' },
    'paneer': { status: 'Safe', reason: 'Fresh non-melting cottage cheese high in bioavailable milk protein and calcium.' },
    'eggs': { status: 'Safe', reason: 'Gold standard biological value protein packed with choline, lutein, and essential fatty acids.' },
    'fish': { status: 'Safe', reason: 'Excellent lean protein source rich in anti-inflammatory omega-3 EPA and DHA.' },
    'salmon': { status: 'Safe', reason: 'Fatty fish delivering premier omega-3 fatty acids and astaxanthin.' },
    'chicken': { status: 'Safe', reason: 'Lean poultry protein supporting muscle repair and metabolic satiety.' },
    'broccoli': { status: 'Safe', reason: 'Cruciferous vegetable rich in sulforaphane, indole-3-carbinol, and vitamins C and K.' },
    'carrots': { status: 'Safe', reason: 'Beta-carotene rich root vegetable supporting ocular vision and immune defenses.' },
    'garlic': { status: 'Safe', reason: 'Allium rich in allicin, supporting cardiovascular elasticity and antimicrobial resistance.' },
    'honey': { status: 'Safe', reason: 'Raw unheated bee nectar containing enzymes, pollen, and natural antibacterial compounds (use mindfully for diabetes).' },
    'raw honey': { status: 'Safe', reason: 'Unfiltered enzymatic natural sweetener.' },
    'dates': { status: 'Safe', reason: 'Whole fruit natural sweetener containing dietary fiber, potassium, and antioxidants.' },
    'maple syrup': { status: 'Safe', reason: '100% pure tree sap containing 24+ antioxidants and minerals like zinc and manganese.' },
    'stevia': { status: 'Safe', reason: 'Zero-calorie natural leaf extract with no glycemic impact.' },
    'monk fruit': { status: 'Safe', reason: 'Natural fruit mogroside extract with zero glycemic index.' }
};

// --- Supplemental dictionary: common label ingredients that were previously "Unknown" ---
(() => {
    const S = (status, reason, substitute) => ({ status, reason, substitute });
    const WHOLE = 'Whole-food ingredient with no known safety concerns at normal dietary levels.';
    const SPICE = 'Natural spice/herb. Safe, and often rich in antioxidant polyphenols.';
    const add = {
        // Grains, flours, starches
        'wheat flour': S('Moderate', 'Usually refined wheat flour unless labelled whole wheat. Low fibre and fast-digesting, raising blood sugar quickly.', 'Whole wheat (atta) or millet flour.'),
        'atta': S('Safe', 'Whole wheat flour retaining bran and fibre. Slower glucose release than maida.'),
        'whole wheat flour': S('Safe', 'Whole grain flour with fibre, B-vitamins and minerals.'),
        'wheat gluten': S('Moderate', 'Concentrated wheat protein. Fine for most people, but must be avoided with celiac disease or gluten sensitivity.', 'Pea or soy protein.'),
        'semolina': S('Moderate', 'Refined durum wheat. Moderate glycemic impact; contains gluten.', 'Whole wheat or millet semolina.'),
        'rice flour': S('Moderate', 'Refined, high-glycemic starch base, though gluten-free.', 'Brown rice or millet flour.'),
        'gram flour': S('Safe', 'Chickpea flour (besan). High protein and fibre, low glycemic index.'),
        'besan': S('Safe', 'Chickpea flour. High protein and fibre, low glycemic index.'),
        'corn flour': S('Moderate', 'Refined maize starch. High glycemic index with little nutritional value.', 'Arrowroot or whole grain flour.'),
        'maize': S('Safe', WHOLE),
        'corn': S('Safe', WHOLE),
        'millet': S('Safe', 'Whole grain rich in fibre and minerals with a low glycemic index.'),
        'ragi': S('Safe', 'Finger millet. Excellent source of calcium and fibre.'),
        'jowar': S('Safe', 'Sorghum whole grain. Gluten-free and high in fibre.'),
        'bajra': S('Safe', 'Pearl millet whole grain, rich in iron and fibre.'),
        'starch': S('Moderate', 'Refined carbohydrate thickener with a high glycemic index.', 'Whole-food thickeners like chia or oat flour.'),
        'tapioca starch': S('Moderate', 'Refined cassava starch. High glycemic index, minimal nutrients.'),
        'potato starch': S('Moderate', 'Refined starch with a high glycemic index.'),
        'wheat bran': S('Safe', 'Insoluble fibre that supports digestion.'),
        'oat fibre': S('Safe', 'Soluble/insoluble fibre supporting gut health and cholesterol.'),
        'inulin': S('Safe', 'Prebiotic fibre (chicory root). May cause bloating in large amounts.'),
        'yeast': S('Safe', 'Natural leavening agent.'),
        // Fats & oils
        'palm': S('Harmful', 'Palm oil/fat: high in saturated fat; raises LDL cholesterol when eaten frequently.', 'Cold-pressed groundnut or olive oil.'),
        'seasoning': S('Moderate', 'Flavour blend; check its sub-ingredients for salt, sugar and flavour enhancers.'),
        'vegetable oil': S('Moderate', 'Unspecified refined oil, often palm or soybean. Refined oils are high in omega-6 and may be heat-oxidised.', 'Cold-pressed olive, mustard or groundnut oil.'),
        'palmolein': S('Harmful', 'Refined palm oil fraction high in saturated fat; raises LDL cholesterol when eaten frequently.', 'Cold-pressed groundnut or olive oil.'),
        'palm olein': S('Harmful', 'Refined palm oil fraction high in saturated fat; raises LDL cholesterol when eaten frequently.', 'Cold-pressed groundnut or olive oil.'),
        'rice bran oil': S('Safe', 'Heat-stable oil containing oryzanol, which may support cholesterol balance.'),
        'sunflower oil': S('Moderate', 'High omega-6 refined oil; can oxidise during high-heat frying.', 'Cold-pressed or high-oleic oils.'),
        'groundnut oil': S('Safe', 'Peanut oil with mostly monounsaturated fat. (Peanut allergy: highly refined oil is usually tolerated, but check with your doctor.)'),
        'peanut oil': S('Safe', 'Mostly monounsaturated fat. (Peanut allergy: check with your doctor.)'),
        'corn oil': S('Moderate', 'High omega-6 refined oil.'),
        'cocoa mass': S('Safe', 'Ground cocoa beans, rich in flavanols.'),
        'cocoa powder': S('Safe', 'Rich in antioxidant flavanols and minerals.'),
        'chocolate': S('Moderate', 'Typically contains added sugar and fat. Dark chocolate (70%+) is the better choice.'),
        'compound chocolate': S('Harmful', 'Cocoa substitute made with vegetable fats (often palm) and high sugar.', 'Real dark chocolate.'),
        // Dairy & proteins
        'milk': S('Safe', 'Good source of protein and calcium. Avoid with dairy allergy or lactose intolerance.'),
        'milk powder': S('Safe', 'Dried milk providing protein and calcium. Contains dairy.'),
        'skimmed milk powder': S('Safe', 'Low-fat dried milk; protein and calcium source. Contains dairy.'),
        'cream': S('Moderate', 'High in saturated fat. Contains dairy.'),
        'cheese': S('Moderate', 'Good protein and calcium but high in saturated fat and sodium.'),
        'yogurt': S('Safe', 'Probiotic fermented dairy supporting gut health.'),
        'curd': S('Safe', 'Probiotic fermented dairy supporting gut health.'),
        'egg': S('Safe', 'Complete protein with choline and B-vitamins.'),
        'soy protein': S('Safe', 'Complete plant protein. Contains soy allergen.'),
        'pea protein': S('Safe', 'Hypoallergenic plant protein.'),
        'gelatin': S('Safe', 'Animal-derived collagen protein (not vegetarian).'),
        'hydrolyzed protein': S('Harmful', 'Hydrolysed proteins contain free glutamate (a hidden MSG source) used as a flavour enhancer.', 'Natural herbs and spices.'),
        'soy sauce': S('Moderate', 'Very high in sodium; contains soy and often wheat.'),
        // Fruits, vegetables, nuts, seeds
        'potato': S('Safe', WHOLE), 'tomato': S('Safe', WHOLE), 'tomato powder': S('Safe', WHOLE), 'tomato paste': S('Safe', WHOLE),
        'onion': S('Safe', WHOLE), 'peas': S('Safe', WHOLE), 'carrot': S('Safe', WHOLE), 'cabbage': S('Safe', WHOLE),
        'beetroot': S('Safe', WHOLE), 'pumpkin': S('Safe', WHOLE), 'mushroom': S('Safe', WHOLE), 'cucumber': S('Safe', WHOLE),
        'apple': S('Safe', WHOLE), 'banana': S('Safe', WHOLE), 'mango': S('Safe', WHOLE), 'strawberry': S('Safe', WHOLE),
        'orange': S('Safe', WHOLE), 'lemon': S('Safe', WHOLE), 'pineapple': S('Safe', WHOLE), 'grape': S('Safe', WHOLE),
        'raisins': S('Safe', 'Dried fruit with natural sugars and fibre.'), 'dried fruit': S('Safe', 'Natural sugars plus fibre; portion-control advised.'),
        'fruit pulp': S('Safe', 'Real fruit content.'), 'mango pulp': S('Safe', 'Real fruit content.'),
        'fruit juice concentrate': S('Moderate', 'Concentrated fruit sugar with the fibre removed; behaves like added sugar.', 'Whole fruit.'),
        'coconut': S('Safe', WHOLE), 'desiccated coconut': S('Safe', 'Dried coconut; fibre-rich but high in saturated fat.'),
        'coconut milk': S('Safe', 'Plant-based (dairy-free) but high in saturated fat.'),
        'peanut butter': S('Safe', 'Protein and healthy fats. Contains peanuts.'),
        'groundnut': S('Safe', 'Peanuts: protein and healthy fats. Major allergen.'),
        'pumpkin seeds': S('Safe', 'Rich in magnesium, zinc and protein.'), 'sunflower seeds': S('Safe', 'Vitamin E and healthy fats.'),
        'sesame': S('Safe', 'Calcium-rich seed. Sesame is a major allergen for some people.'),
        'pistachio': S('Safe', 'Nutrient-dense nut. Tree-nut allergen.'), 'hazelnut': S('Safe', 'Nutrient-dense nut. Tree-nut allergen.'),
        'vinegar': S('Safe', 'Acetic acid from fermentation; safe natural acidulant.'),
        'cocoa': S('Safe', 'Rich in flavanols.'),
        'coffee': S('Safe', 'Contains caffeine; moderate intake is generally safe.'),
        'tea extract': S('Safe', 'Natural polyphenols; contains caffeine.'),
        // Spices & herbs
        'spices': S('Safe', SPICE), 'mixed spices': S('Safe', SPICE), 'condiments': S('Safe', SPICE), 'spices & condiments': S('Safe', SPICE),
        'coriander': S('Safe', SPICE), 'cumin': S('Safe', SPICE), 'fenugreek': S('Safe', SPICE), 'clove': S('Safe', SPICE),
        'cardamom': S('Safe', SPICE), 'chilli': S('Safe', SPICE), 'chili': S('Safe', SPICE), 'chilli powder': S('Safe', SPICE),
        'red chilli': S('Safe', SPICE), 'paprika': S('Safe', SPICE), 'nutmeg': S('Safe', SPICE), 'mace': S('Safe', SPICE),
        'aniseed': S('Safe', SPICE), 'fennel': S('Safe', SPICE), 'ajwain': S('Safe', SPICE), 'carom': S('Safe', SPICE),
        'mustard': S('Safe', SPICE + ' Mustard is an allergen for some people.'), 'asafoetida': S('Safe', SPICE + ' Commercial hing often contains wheat flour.'),
        'bay leaf': S('Safe', SPICE), 'curry leaves': S('Safe', SPICE), 'oregano': S('Safe', SPICE), 'basil': S('Safe', SPICE),
        'thyme': S('Safe', SPICE), 'rosemary': S('Safe', SPICE), 'mint': S('Safe', SPICE), 'parsley': S('Safe', SPICE),
        'saffron': S('Safe', SPICE), 'star anise': S('Safe', SPICE), 'dry mango powder': S('Safe', SPICE), 'amchur': S('Safe', SPICE),
        'black salt': S('Moderate', 'Mineral salt; still high in sodium.'), 'herbs': S('Safe', SPICE), 'pepper': S('Safe', SPICE),
        // Additive classes (generic label words)
        'acidity regulator': S('Moderate', 'pH control agent. Usually low-risk (e.g. citric acid) but some phosphates add to dietary phosphorus load.'),
        'humectant': S('Moderate', 'Moisture-retaining additive (e.g. glycerol, sorbitol, polyphosphates). Typical of ultra-processed foods.'),
        'dough conditioner': S('Moderate', 'Processing aid for bread texture; may be sulphite (INS 223) based, a trigger for asthma-sensitive people.'),
        'flour treatment agent': S('Moderate', 'Processing aid that bleaches or strengthens flour.'),
        'anticaking agent': S('Moderate', 'Prevents clumping (often silicon dioxide). Low risk but marks a processed product.'),
        'thickener': S('Moderate', 'Industrial texturiser; usually gums or modified starch.'),
        'stabilizer': S('Moderate', 'Texture-stabilising additive common in ultra-processed foods.'),
        'emulsifier': S('Moderate', 'Blends fat and water. Some emulsifiers (e.g. polysorbate 80, CMC) may disturb gut microbiota in studies.'),
        'natural colour': S('Safe', 'Plant-derived colouring (e.g. beetroot, paprika, curcumin).'),
        'natural color': S('Safe', 'Plant-derived colouring (e.g. beetroot, paprika, curcumin).'),
        'natural flavour': S('Moderate', 'Flavour extracts from natural sources, but highly processed and undisclosed.'),
        'natural flavor': S('Moderate', 'Flavour extracts from natural sources, but highly processed and undisclosed.'),
        'flavour enhancer': S('Harmful', 'Glutamate/ribonucleotide-type taste enhancers used to boost palatability of processed food.', 'Herbs, spices, lemon.'),
        'flavor enhancer': S('Harmful', 'Glutamate/ribonucleotide-type taste enhancers used to boost palatability of processed food.', 'Herbs, spices, lemon.'),
        'sodium bicarbonate': S('Safe', 'Baking soda leavening agent.'), 'baking soda': S('Safe', 'Leavening agent.'), 'baking powder': S('Safe', 'Leavening agent.'),
        'ammonium bicarbonate': S('Safe', 'Leavening agent that decomposes fully during baking.'),
        'salt': S('Safe', 'Essential mineral; limit total sodium to under 2 g/day (5 g salt).'),
        // INS / E codes
        'ins 100': S('Safe', 'Curcumin (turmeric colour).'), 'ins 101': S('Safe', 'Riboflavin (vitamin B2) colour.'),
        'ins 120': S('Moderate', 'Carmine (insect-derived red). Can cause allergic reactions; not vegetarian.'),
        'ins 140': S('Safe', 'Chlorophyll (natural green).'), 'ins 141': S('Safe', 'Copper chlorophyll (green colour).'),
        'ins 150a': S('Moderate', 'Plain caramel colour.'), 'ins 160a': S('Safe', 'Beta-carotene (provitamin A) colour.'),
        'ins 160b': S('Safe', 'Annatto (natural colour). Rare allergies.'), 'ins 160c': S('Safe', 'Paprika extract colour.'),
        'ins 162': S('Safe', 'Beetroot red.'), 'ins 170': S('Safe', 'Calcium carbonate.'),
        'ins 200': S('Moderate', 'Sorbic acid preservative; low toxicity.'), 'ins 210': S('Harmful', 'Benzoic acid preservative; can form benzene with vitamin C and may worsen hyperactivity.'),
        'ins 260': S('Safe', 'Acetic acid (vinegar).'), 'ins 270': S('Safe', 'Lactic acid.'), 'ins 296': S('Safe', 'Malic acid.'),
        'ins 306': S('Safe', 'Tocopherols (vitamin E) antioxidant.'), 'ins 307': S('Safe', 'Alpha-tocopherol (vitamin E).'),
        'ins 322': S('Safe', 'Lecithin emulsifier (soy or sunflower). Soy allergy: check source.'),
        'ins 325': S('Safe', 'Sodium lactate.'), 'ins 327': S('Safe', 'Calcium lactate.'), 'ins 331': S('Safe', 'Sodium citrates.'),
        'ins 332': S('Safe', 'Potassium citrates.'), 'ins 333': S('Safe', 'Calcium citrates.'), 'ins 334': S('Safe', 'Tartaric acid.'),
        'ins 338': S('Harmful', 'Phosphoric acid. Linked to lower bone mineral density and dental erosion in high cola intake.', 'Sparkling water with lemon.'),
        'ins 339': S('Moderate', 'Sodium phosphates; adds phosphorus load (caution with kidney disease).'),
        'ins 340': S('Moderate', 'Potassium phosphates; caution with kidney disease.'),
        'ins 341': S('Moderate', 'Calcium phosphates.'),
        'ins 401': S('Safe', 'Sodium alginate (seaweed).'), 'ins 406': S('Safe', 'Agar (seaweed).'), 'ins 410': S('Safe', 'Locust bean gum.'),
        'ins 414': S('Safe', 'Gum arabic (soluble fibre).'), 'ins 422': S('Safe', 'Glycerol humectant.'),
        'ins 450': S('Moderate', 'Diphosphates; excess phosphate intake is linked to cardiovascular and kidney strain.'),
        'ins 451': S('Moderate', 'Triphosphates; excess phosphate intake is linked to cardiovascular and kidney strain.'),
        'ins 452': S('Moderate', 'Polyphosphates; excess phosphate intake is linked to cardiovascular and kidney strain.'),
        'ins 460': S('Safe', 'Cellulose (fibre).'), 'ins 461': S('Moderate', 'Methyl cellulose.'), 'ins 464': S('Moderate', 'HPMC thickener.'),
        'ins 481': S('Moderate', 'Sodium stearoyl lactylate emulsifier.'), 'ins 482': S('Moderate', 'Calcium stearoyl lactylate emulsifier.'),
        'ins 501': S('Safe', 'Potassium carbonate (leavening/acidity regulator).'), 'ins 504': S('Safe', 'Magnesium carbonate.'),
        'ins 508': S('Safe', 'Potassium chloride (salt substitute). Caution with kidney disease.'),
        'ins 509': S('Safe', 'Calcium chloride.'), 'ins 516': S('Safe', 'Calcium sulphate.'),
        'ins 551': S('Moderate', 'Silicon dioxide anticaking agent; nano forms under EFSA review.'),
        'ins 900': S('Moderate', 'Dimethylpolysiloxane antifoaming agent used in frying oils.'),
        'ins 960': S('Safe', 'Steviol glycosides (stevia).'), 'ins 1100': S('Safe', 'Amylase enzyme.'), 'ins 1101': S('Safe', 'Protease enzyme.'),
        'ins 1404': S('Moderate', 'Modified starch.'), 'ins 1412': S('Moderate', 'Modified starch.'), 'ins 1414': S('Moderate', 'Modified starch.'),
        'ins 1422': S('Moderate', 'Modified starch.'), 'ins 1442': S('Moderate', 'Modified starch.'), 'ins 1450': S('Moderate', 'Modified starch.'),
        'ins 1520': S('Moderate', 'Propylene glycol carrier.'),
        // Cosmetics / skincare (INCI)
        'cetearyl alcohol': S('Safe', 'Fatty alcohol emollient/thickener. Non-drying, unlike ethanol.'),
        'stearyl alcohol': S('Safe', 'Fatty alcohol emollient. Non-drying.'),
        'behenyl alcohol': S('Safe', 'Fatty alcohol emollient.'),
        'glyceryl stearate': S('Safe', 'Gentle emulsifier and emollient.'),
        'butylene glycol': S('Safe', 'Humectant and solvent; well tolerated.'),
        'propylene glycol': S('Moderate', 'Humectant/penetration enhancer; can irritate sensitive or eczema-prone skin.'),
        'pentylene glycol': S('Safe', 'Humectant with mild preservative boosting.'),
        'caprylyl glycol': S('Safe', 'Humectant and preservative booster.'),
        'hexanediol': S('Safe', 'Humectant/preservative booster.'),
        'sodium hyaluronate': S('Safe', 'Salt form of hyaluronic acid; excellent hydrator.'),
        'tocopheryl acetate': S('Safe', 'Stable vitamin E antioxidant.'),
        'caprylic/capric triglyceride': S('Safe', 'Lightweight coconut-derived emollient.'),
        'capric triglyceride': S('Safe', 'Lightweight coconut-derived emollient.'),
        'isopropyl myristate': S('Concerning', 'Highly comedogenic emollient; can trigger breakouts.', 'Squalane.'),
        'shea butter': S('Safe', 'Rich emollient with anti-inflammatory fatty acids.'),
        'butyrospermum parkii': S('Safe', 'Shea butter; rich emollient.'),
        'jojoba': S('Safe', 'Non-comedogenic oil similar to skin sebum.'), 'argan': S('Safe', 'Antioxidant-rich nourishing oil.'),
        'rosehip': S('Safe', 'Oil rich in fatty acids and provitamin A.'),
        'kaolin': S('Safe', 'Gentle clay that absorbs oil.'), 'bentonite': S('Safe', 'Absorbent clay.'), 'mica': S('Safe', 'Mineral shimmer pigment.'),
        'silica': S('Safe', 'Oil-absorbing mineral texturiser.'), 'sodium chloride': S('Safe', 'Salt used as a thickener in cleansers.'),
        'lactic acid': S('Moderate', 'Gentle AHA exfoliant; use sunscreen.'), 'mandelic acid': S('Moderate', 'Mild AHA exfoliant; use sunscreen.'),
        'azelaic acid': S('Safe', 'Anti-acne and anti-redness active.'), 'benzoyl peroxide': S('Moderate', 'Effective acne active but can dry, irritate and bleach fabrics.'),
        'hydroquinone': S('Avoid', 'Potent skin bleach; prolonged use can cause ochronosis. Restricted in many countries.', 'Alpha arbutin or azelaic acid.'),
        'mercury': S('Avoid', 'Toxic heavy metal sometimes found in illegal skin-lightening creams.', 'Discard the product.'),
        'mercurous chloride': S('Avoid', 'Toxic mercury compound.'), 'calomel': S('Avoid', 'Toxic mercury compound.'),
        'lead acetate': S('Avoid', 'Toxic heavy metal compound.'), 'coal tar': S('Avoid', 'Carcinogen-linked ingredient in some dyes and shampoos.'),
        'toluene': S('Avoid', 'Toxic solvent (nail products) linked to developmental harm.'),
        'alpha arbutin': S('Safe', 'Gentle brightening active.'), 'kojic acid': S('Moderate', 'Brightening active; can sensitise skin.'),
        'peptides': S('Safe', 'Skin-repairing signal peptides.'), 'collagen': S('Safe', 'Film-forming humectant.'),
        'urea': S('Safe', 'Natural moisturising factor and gentle exfoliant (not a formaldehyde releaser).'),
        'polyquaternium': S('Moderate', 'Conditioning polymer; generally safe but builds up.'),
        'cocamidopropyl betaine': S('Moderate', 'Mild surfactant; occasional contact allergies.'),
        'sodium cocoyl isethionate': S('Safe', 'Very gentle surfactant.'), 'decyl glucoside': S('Safe', 'Gentle plant-based surfactant.'),
        'coco glucoside': S('Safe', 'Gentle plant-based surfactant.'), 'lauryl glucoside': S('Safe', 'Gentle plant-based surfactant.'),
        'acrylates copolymer': S('Moderate', 'Synthetic film-former (liquid microplastic).'),
        'sodium hydroxide': S('Moderate', 'pH adjuster; safe in small finished-product amounts.'),
        'methylisothiazolinone': S('Avoid', 'Preservative with very high rates of contact allergy; banned in EU leave-on products.', 'Phenoxyethanol-free gentle preservatives.'),
        'methylchloroisothiazolinone': S('Avoid', 'Strong skin sensitiser preservative.'),
        'chlorphenesin': S('Moderate', 'Preservative; can irritate sensitive skin.'),
        'ethylhexylglycerin': S('Safe', 'Mild preservative booster and skin conditioner.'),
        'bisabolol': S('Safe', 'Chamomile-derived soothing agent.'), 'madecassoside': S('Safe', 'Centella active; soothes and repairs.'),
        'snail mucin': S('Safe', 'Hydrating, repairing secretion filtrate.'), 'zinc pca': S('Safe', 'Oil-regulating active.'),
        'resorcinol': S('Concerning', 'Hair dye/acne ingredient; potential thyroid disruptor and sensitiser.'),
        'lanolin': S('Moderate', 'Rich emollient but a common allergen.'), 'beeswax': S('Safe', 'Natural occlusive.'),
        'paraffin': S('Moderate', 'Petroleum-derived occlusive; may clog pores in acne-prone skin.'),
        'carnauba': S('Safe', 'Plant wax.'), 'candelilla': S('Safe', 'Plant wax.'), 'ozokerite': S('Moderate', 'Mineral wax.'),
        'polyethylene': S('Moderate', 'Plastic polymer (microplastic).'), 'nylon-12': S('Moderate', 'Plastic powder texturiser.'),
        'ptfe': S('Avoid', 'Teflon (PFAS "forever chemical").'), 'perfluoro': S('Avoid', 'PFAS "forever chemical".'),
        'aluminum chlorohydrate': S('Moderate', 'Antiperspirant active; may irritate. Evidence of harm at normal use is weak.'),
        'ci 77891': S('Safe', 'Titanium dioxide pigment/UV filter. Safe on skin; avoid inhaling powders.'),
        'ci 77491': S('Safe', 'Iron oxide pigment.'), 'ci 77492': S('Safe', 'Iron oxide pigment.'), 'ci 77499': S('Safe', 'Iron oxide pigment.'),
        'ci 77007': S('Safe', 'Ultramarine pigment.'), 'ci 77019': S('Safe', 'Mica pigment.'),
        'benzyl alcohol': S('Moderate', 'Preservative/fragrance component; occasional irritation.'),
        'limonene': S('Concerning', 'Fragrance allergen (EU-listed); oxidises into a skin sensitiser.'),
        'linalool': S('Concerning', 'Fragrance allergen (EU-listed); oxidises into a skin sensitiser.'),
        'citral': S('Concerning', 'Fragrance allergen.'), 'geraniol': S('Concerning', 'Fragrance allergen.'),
        'citronellol': S('Concerning', 'Fragrance allergen.'), 'eugenol': S('Concerning', 'Fragrance allergen.'),
        'coumarin': S('Concerning', 'Fragrance allergen.'), 'hexyl cinnamal': S('Concerning', 'Fragrance allergen.'),
        'benzyl salicylate': S('Concerning', 'Fragrance allergen and weak endocrine activity.'),
        'benzyl benzoate': S('Concerning', 'Fragrance allergen.'), 'cinnamal': S('Concerning', 'Strong fragrance allergen.'),
        'butylphenyl methylpropional': S('Avoid', 'Lilial; banned in the EU as a reproductive toxin.'),
        'xanthan gum': S('Safe', 'Natural thickener.'), 'glycerin': S('Safe', 'Excellent humectant.'),
        'propanediol': S('Safe', 'Plant-derived humectant.'), 'dimethiconol': S('Moderate', 'Silicone; can feel occlusive.')
    };
    Object.keys(add).forEach(k => { if (!OFFLINE_INGREDIENTS[k]) OFFLINE_INGREDIENTS[k] = add[k]; });
})();


// Common Medication Interactions for local engine
const MED_INTERACTIONS = [
    { drug1: 'aspirin', drug2: 'warfarin', severity: 'Major', effect: 'Concomitant use significantly increases the risk of serious gastrointestinal and systemic bleeding due to dual antiplatelet and anticoagulant action.', recommendation: 'Avoid combination. If necessary, monitor coagulation metrics (INR) extremely closely. Discuss safer alternatives with your physician.' },
    { drug1: 'ibuprofen', drug2: 'aspirin', severity: 'Moderate', effect: 'Ibuprofen may inhibit the cardioprotective antiplatelet effect of low-dose aspirin and increases the risk of stomach ulcers.', recommendation: 'Take aspirin at least 30 minutes before or 8 hours after ibuprofen. Monitor for abdominal pain.' },
    { drug1: 'ibuprofen', drug2: 'lisinopril', severity: 'Moderate', effect: 'NSAIDs like ibuprofen can impair kidney function and decrease the blood pressure lowering efficacy of Lisinopril.', recommendation: 'Monitor blood pressure and kidney biomarkers regularly. Consider acetaminophen as a pain substitute.' },
    { drug1: 'metformin', drug2: 'aspirin', severity: 'None', effect: 'No significant pharmacokinetic interactions detected.', recommendation: 'Generally safe to take together.' },
    { drug1: 'omeprazole', drug2: 'clopidogrel', severity: 'Major', effect: 'Omeprazole strongly inhibits CYP2C19, preventing metabolic activation of Clopidogrel. Significantly increases risk of recurrent myocardial infarction and ischemic stroke.', recommendation: 'Avoid combination. Consider switching to Pantoprazole or a histamine-2 receptor antagonist (Famotidine) which does not inhibit CYP2C19.' },
    { drug1: 'pantoprazole', drug2: 'clopidogrel', severity: 'Minor', effect: 'Pantoprazole exhibits weak CYP2C19 inhibition compared to Omeprazole, but monitor antiplatelet response.', recommendation: 'Safer proton pump inhibitor option when on Clopidogrel therapy.' },
    { drug1: 'sildenafil', drug2: 'nitroglycerin', severity: 'Contraindicated', effect: 'Co-administration produces massive, life-threatening systemic vasodilation and catastrophic hypotension.', recommendation: 'STRICTLY CONTRAINDICATED. Never take PDE5 inhibitors within 24-48 hours of nitrate medications.' },
    { drug1: 'tadalafil', drug2: 'nitroglycerin', severity: 'Contraindicated', effect: 'Severe, potentially fatal refractory hypotension due to synergistic nitric oxide cGMP pathway amplification.', recommendation: 'STRICTLY CONTRAINDICATED. Allow at least 48 hours between Tadalafil and nitrates.' },
    { drug1: 'simvastatin', drug2: 'clarithromycin', severity: 'Major', effect: 'Clarithromycin potently inhibits CYP3A4, dramatically elevating statin blood plasma concentration. High risk of severe rhabdomyolysis and fatal acute kidney failure.', recommendation: 'Temporarily discontinue statin while taking macrolide antibiotics, or use Azithromycin.' },
    { drug1: 'atorvastatin', drug2: 'clarithromycin', severity: 'Major', effect: 'CYP3A4 inhibition increases Atorvastatin exposure 4-fold. Severe risk of myopathy, muscle breakdown, and hepatic strain.', recommendation: 'Limit Atorvastatin dose to 20mg daily or suspend during antibiotic course.' },
    { drug1: 'tramadol', drug2: 'fluoxetine', severity: 'Major', effect: 'Combined serotonergic activity dramatically increases risk of life-threatening Serotonin Syndrome and lowers the seizure threshold.', recommendation: 'Avoid concomitant use. Monitor for tremors, hyperreflexia, agitation, and hyperthermia.' },
    { drug1: 'tramadol', drug2: 'sertraline', severity: 'Major', effect: 'Dual serotonin reuptake inhibition increases central serotonin toxicity and seizure potential.', recommendation: 'Use non-serotonergic analgesics (e.g. Paracetamol) for acute pain.' },
    { drug1: 'paracetamol', drug2: 'alcohol', severity: 'Major', effect: 'Chronic alcohol consumption induces CYP2E1 enzymes, converting Paracetamol into toxic NAPQI and causing acute liver necrosis.', recommendation: 'Strictly avoid combining alcohol with Paracetamol. Do not exceed 2g daily if drinking.' },
    { drug1: 'acetaminophen', drug2: 'alcohol', severity: 'Major', effect: 'Synergistic hepatotoxicity. High risk of fulminant acute liver failure.', recommendation: 'Avoid alcohol while taking acetaminophen.' },
    { drug1: 'warfarin', drug2: 'ibuprofen', severity: 'Major', effect: 'NSAIDs displace warfarin from albumin, inhibit platelet aggregation, and induce gastric erosions, triggering life-threatening gastrointestinal hemorrhage.', recommendation: 'Avoid NSAIDs completely while on Warfarin. Use Paracetamol for analgesia.' },
    { drug1: 'lisinopril', drug2: 'spironolactone', severity: 'Major', effect: 'Dual potassium-sparing action produces severe hyperkalemia, which can cause fatal cardiac conduction blocks and arrhythmias.', recommendation: 'Strictly monitor serum potassium and renal function within 1-2 weeks of initiation.' },
    { drug1: 'ciprofloxacin', drug2: 'calcium', severity: 'Moderate', effect: 'Cation chelation in the digestive tract prevents up to 90% of fluoroquinolone antibiotic absorption.', recommendation: 'Take Ciprofloxacin at least 2 hours before or 6 hours after dairy or calcium supplements.' },
    { drug1: 'methotrexate', drug2: 'ibuprofen', severity: 'Major', effect: 'NSAIDs reduce renal methotrexate clearance, precipitating bone marrow suppression, leukopenia, and fatal toxicity.', recommendation: 'Avoid NSAIDs during Methotrexate therapy without strict rheumatology supervision.' },
    { drug1: 'lithium', drug2: 'ibuprofen', severity: 'Major', effect: 'NSAIDs decrease renal prostaglandin synthesis, reducing lithium excretion and causing toxic serum accumulation (tremors, ataxia, renal failure).', recommendation: 'Avoid NSAIDs; monitor lithium serum levels closely if co-prescribed.' },
    { drug1: 'digoxin', drug2: 'amiodarone', severity: 'Major', effect: 'Amiodarone inhibits P-glycoprotein, doubling serum Digoxin concentrations and inducing fatal cardiac arrhythmias.', recommendation: 'Reduce Digoxin dosage by 50% when initiating Amiodarone and check serum levels.' },
    { drug1: 'metformin', drug2: 'contrast', severity: 'Major', effect: 'Iodinated radiocontrast agents can cause acute renal failure, precipitating fatal Metformin-associated lactic acidosis (MALA).', recommendation: 'Withhold Metformin at time of radiocontrast procedure and resume 48 hours later after verifying kidney function.' },
    { drug1: 'levothyroxine', drug2: 'calcium', severity: 'Moderate', effect: 'Calcium carbonate binds thyroxine in the gastrointestinal tract, causing clinical hypothyroidism.', recommendation: 'Separate administration of Levothyroxine and calcium supplements by at least 4 hours.' }
];

// --- Vector Icons (one consistent 24px set, 1.75 stroke) ---
const ICON_PATHS = {
    food: <g><path d="M7 3h10v3H7z" /><path d="M6 6h12v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" /><path d="M9.5 11h5M9.5 14.5h3.5" /></g>,
    skin: <g><path d="M12 3.5s6 6.4 6 10.9a6 6 0 0 1-12 0c0-4.5 6-10.9 6-10.9z" /><path d="M9.4 14.6a2.6 2.6 0 0 0 2.6 2.6" /></g>,
    meds: <g><rect x="2.8" y="8.6" width="18.4" height="6.8" rx="3.4" transform="rotate(-45 12 12)" /><path d="m9.6 9.6 4.8 4.8" /></g>,
    menu: <g><path d="M7 3v7M5 3v4.5a2 2 0 0 0 4 0V3M7 10v11" /><path d="M17 21V3c-2.2 1.3-3.2 4-3.2 7.2V13H17" /></g>,
    scan: <g><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" /><path d="M7 12h10" /></g>,
    history: <g><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" /><path d="M3.5 3.5v5h5" /><path d="M12 7.5V12l3 2" /></g>,
    profile: <g><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></g>,
    camera: <g><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" /><circle cx="12" cy="13" r="3.5" /></g>,
    upload: <g><path d="M12 15V3M7 8l5-5 5 5" /><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></g>,
    clipboard: <g><rect x="8" y="2.5" width="8" height="4" rx="1" /><path d="M16 4.5h2a2 2 0 0 1 2 2V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h2" /></g>,
    image: <g><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></g>,
    arrowR: <path d="M5 12h14M13 6l6 6-6 6" />,
    arrowL: <path d="M19 12H5M11 18l-6-6 6-6" />,
    x: <path d="M18 6 6 18M6 6l12 12" />,
    check: <path d="M20 6 9 17l-5-5" />,
    alert: <g><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4M12 17h.01" /></g>,
    search: <g><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></g>,
    minus: <g><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></g>,
    chevron: <path d="m6 9 6 6 6-6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    trash: <g><path d="M3 6h18M8 6V4h8v2" /><path d="m6 6 1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" /></g>,
    deep: <g><circle cx="12" cy="12" r="2.5" /><circle cx="12" cy="12" r="6.5" /><circle cx="12" cy="12" r="10.5" strokeDasharray="2.5 3" /></g>,
    swap: <g><path d="M4 8h14l-4-4" /><path d="M20 16H6l4 4" /></g>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    torch: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
};

const Icon = ({ name, className = 'w-6 h-6', strokeWidth = 1.75 }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        {ICON_PATHS[name] || <circle cx="12" cy="12" r="9" />}
    </svg>
);

// --- Client-Side Tesseract OCR (v5, reusable workers keyed by language) ---
const ocrWorkers = {};
let ocrProgressCb = null;

const getOcrWorker = (langSpec = 'eng') => {
    if (!ocrWorkers[langSpec]) {
        ocrWorkers[langSpec] = Tesseract.createWorker(langSpec, 1, {
            logger: m => ocrProgressCb && ocrProgressCb(m.status, m.progress || 0)
        }).then(async (worker) => {
            await worker.setParameters({
                tessedit_pageseg_mode: '3',     // automatic layout (best for real photos)
                preserve_interword_spaces: '1'
            });
            return worker;
        }).catch(err => { delete ocrWorkers[langSpec]; throw err; });
    }
    return ocrWorkers[langSpec];
};

const validationError = (msg) => Object.assign(new Error(msg), { isValidation: true });
const UNICODE_LETTER_RE = /[\p{L}\p{M}]/gu;
const UNICODE_ALNUM_RE = /[\p{L}\p{M}\p{N}]/gu;
const UNICODE_WORD_RE = /[\p{L}\p{M}]{2,}/gu;
const HAS_WORD_RE = /[\p{L}\p{M}]{2,}/u;

const ALLOWED_IMAGE_MIME = /^image\/(jpeg|jpg|png|webp|heic|heif|bmp|tiff)$/i;
const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp|heic|heif|bmp|tiff)$/i;
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const MIN_IMAGE_BYTES = 1024;

const validateImageFile = (file) => {
    if (!file) throw validationError('No image file selected.');
    const type = String(file.type || '').trim();
    const name = String(file.name || '').trim();
    if (type === 'image/svg+xml' || type === 'image/gif' || /\.svg$/i.test(name)) {
        throw validationError('Vector graphics and animated GIFs are not allowed. Upload a real photo or screenshot of a label.');
    }
    const validType = type ? ALLOWED_IMAGE_MIME.test(type) : ALLOWED_IMAGE_EXT.test(name);
    if (!validType) {
        throw validationError("That file isn't a supported label photo. Upload a JPG, PNG, WEBP, or HEIC image of the label.");
    }
    if (typeof file.size === 'number') {
        if (file.size < MIN_IMAGE_BYTES) throw validationError('Image file is too small or empty to be a readable label.');
        if (file.size > MAX_IMAGE_BYTES) throw validationError('Image file is too large (max 25 MB).');
    }
};

const loadImage = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(validationError('Could not read this image file. Please upload a valid photo of a label.'));
    img.src = src;
});

// Resize to an OCR-friendly resolution, convert to luminance grayscale and stretch contrast.
// (Hard binarization hurts on glossy/curved labels, so we only normalize and let Tesseract threshold.)
const drawNormalizedCanvas = (img) => {
    if (!img.width || !img.height || img.width < 150 || img.height < 150) {
        throw validationError('Image resolution is too low to read a label. Upload a clear, close-up photo.');
    }
    const aspect = Math.max(img.width / img.height, img.height / img.width);
    if (aspect > 10) {
        throw validationError('Image dimensions do not look like a product label or menu.');
    }
    const longest = Math.max(img.width, img.height);
    const scale = longest > 2400 ? 2400 / longest : longest <= 550 ? 1600 / longest : longest < 1200 ? 1200 / longest : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imageData.data;
    const lum = new Float32Array(d.length / 4);
    let rawSum = 0;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        lum[p] = y;
        rawSum += y;
    }
    // Sharpen condensed text on upscaled low-resolution photos (e.g. 300x300 webp bottles)
    if (scale > 1.5) {
        const w = canvas.width, h = canvas.height;
        const sharp = new Float32Array(lum.length);
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const idx = y * w + x;
                if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { sharp[idx] = lum[idx]; continue; }
                const blur = (lum[idx - w] + lum[idx + w] + lum[idx - 1] + lum[idx + 1]) * 0.25;
                sharp[idx] = Math.max(0, Math.min(255, lum[idx] + (lum[idx] - blur) * 0.75));
            }
        }
        lum.set(sharp);
    }
    return { canvas, ctx, imageData, lum, rawMean: rawSum / lum.length };
};

const stretchToCanvas = (canvas, ctx, imageData, vals) => {
    const hist = new Uint32Array(256);
    for (let i = 0; i < vals.length; i++) hist[Math.max(0, Math.min(255, vals[i] | 0))]++;
    const total = vals.length;
    let lo = 0, hi = 255, acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > total * 0.01) { lo = v; break; } }
    acc = 0;
    for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > total * 0.01) { hi = v; break; } }
    const range = hi - lo;
    if (range < 8) {
        throw validationError('Image appears blank or has almost no contrast. Point the camera directly at a well-lit label.');
    }
    const d = imageData.data;
    // Measure post-stretch brightness so dim dark-on-white labels are never falsely inverted
    let stretchedSum = 0;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        const v = Math.max(0, Math.min(255, ((vals[p] - lo) * 255) / range));
        d[i] = v;
        stretchedSum += v;
    }
    const invert = stretchedSum / total < 110;
    for (let i = 0; i < d.length; i += 4) {
        const v = invert ? 255 - d[i] : d[i];
        d[i] = d[i + 1] = d[i + 2] = v;
    }
    ctx.putImageData(imageData, 0, 0);
    return canvas;
};

const preprocessForOCR = (img) => {
    const { canvas, ctx, imageData, lum, rawMean } = drawNormalizedCanvas(img);
    stretchToCanvas(canvas, ctx, imageData, lum);
    return { canvas, rawMean };
};

// Local illumination normalization for dim photos and uneven shadows across curved labels
const preprocessLowLight = (img) => {
    const { canvas, ctx, imageData, lum, rawMean } = drawNormalizedCanvas(img);
    const w = canvas.width, h = canvas.height;
    const gw = 40, gh = 40;
    const grid = new Float32Array(gw * gh);
    const counts = new Uint32Array(gw * gh);
    for (let y = 0; y < h; y++) {
        const gy = Math.min(gh - 1, ((y * gh) / h) | 0);
        for (let x = 0; x < w; x++) {
            const gx = Math.min(gw - 1, ((x * gw) / w) | 0);
            const idx = gy * gw + gx;
            grid[idx] += lum[y * w + x];
            counts[idx]++;
        }
    }
    for (let i = 0; i < grid.length; i++) grid[i] = counts[i] ? grid[i] / counts[i] : rawMean;
    // Smooth the coarse illumination field so sharp text doesn't create halos
    let smoothed = grid;
    for (let pass = 0; pass < 2; pass++) {
        const next = new Float32Array(gw * gh);
        for (let gy = 0; gy < gh; gy++) {
            for (let gx = 0; gx < gw; gx++) {
                let s = 0, c = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    const ny = gy + dy;
                    if (ny < 0 || ny >= gh) continue;
                    for (let dx = -1; dx <= 1; dx++) {
                        const nx = gx + dx;
                        if (nx < 0 || nx >= gw) continue;
                        s += smoothed[ny * gw + nx]; c++;
                    }
                }
                next[gy * gw + gx] = s / c;
            }
        }
        smoothed = next;
    }
    const equalized = new Float32Array(lum.length);
    const gamma = rawMean < 95 ? 0.8 : 1;
    for (let y = 0; y < h; y++) {
        const fy = (y / Math.max(1, h - 1)) * (gh - 1);
        const y0 = Math.min(gh - 2, fy | 0), wy = fy - y0;
        for (let x = 0; x < w; x++) {
            const fx = (x / Math.max(1, w - 1)) * (gw - 1);
            const x0 = Math.min(gw - 2, fx | 0), wx = fx - x0;
            const i00 = smoothed[y0 * gw + x0], i10 = smoothed[y0 * gw + x0 + 1];
            const i01 = smoothed[(y0 + 1) * gw + x0], i11 = smoothed[(y0 + 1) * gw + x0 + 1];
            const bg = (i00 * (1 - wx) + i10 * wx) * (1 - wy) + (i01 * (1 - wx) + i11 * wx) * wy;
            let v = (lum[y * w + x] / Math.max(10, bg)) * 210;
            if (gamma !== 1) v = Math.pow(Math.max(0, Math.min(255, v)) / 255, gamma) * 255;
            equalized[y * w + x] = Math.max(0, Math.min(255, v));
        }
    }
    stretchToCanvas(canvas, ctx, imageData, equalized);
    return canvas;
};

// Clean typical OCR artefacts without destroying ingredient punctuation
const cleanOcrText = (text) => (text || '')
    .replace(/[|¦]/g, ',')
    .replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
    .replace(/-\s*\n\s*/g, '')          // re-join hyphenated line breaks
    .replace(/[^\S\n]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();

const recognizeWithSpec = async (langSpec, canvas, lowLightCanvas, img, rawMean) => {
    const worker = await getOcrWorker(langSpec);
    let best = (await worker.recognize(canvas)).data;
    // Low light or low confidence: try local shadow-equalized pass, single-block mode, and original colour
    if (rawMean < 95 || best.confidence < 68) {
        const equalized = (await worker.recognize(lowLightCanvas)).data;
        if (equalized.confidence > best.confidence) best = equalized;
        if (best.confidence < 70) {
            await worker.setParameters({ tessedit_pageseg_mode: '6' });
            const block = (await worker.recognize(equalized.confidence >= best.confidence ? lowLightCanvas : canvas)).data;
            if (block.confidence > best.confidence) best = block;
            if (best.confidence < 55) {
                const colour = (await worker.recognize(img)).data;
                if (colour.confidence > best.confidence) best = colour;
            }
            await worker.setParameters({ tessedit_pageseg_mode: '3' });
        }
    }
    const lines = (best.lines || []).filter(l => l.confidence >= 24 && HAS_WORD_RE.test(l.text)).map(l => l.text);
    return {
        text: cleanOcrText(lines.length ? lines.join('\n') : best.text),
        confidence: Number(best.confidence || 0),
        keptLines: lines.length
    };
};

const performOCR = async (imageSrc, onProgress, langCode = 'en', forceMultiLang = false) => {
    try {
        ocrProgressCb = onProgress || null;
        const img = await loadImage(imageSrc);
        const { canvas, rawMean } = preprocessForOCR(img);
        const lowLightCanvas = preprocessLowLight(img);
        const tess = TESS_LANG[langCode];
        const primarySpec = forceMultiLang
            ? Array.from(new Set(['eng', 'fra', 'spa', 'deu'].concat(tess ? [tess] : []))).join('+')
            : (tess && tess !== 'eng' ? 'eng+' + tess : 'eng');
        let result = await recognizeWithSpec(primarySpec, canvas, lowLightCanvas, img, rawMean);
        if (!forceMultiLang && (result.confidence < 45 || result.keptLines < 2)) {
            const multiSpec = Array.from(new Set(['eng', 'fra', 'spa', 'deu'].concat(tess ? [tess] : []))).join('+');
            if (multiSpec !== primarySpec) {
                const multi = await recognizeWithSpec(multiSpec, canvas, lowLightCanvas, img, rawMean);
                if (multi.confidence > result.confidence || multi.keptLines > result.keptLines) result = multi;
            }
        }
        return result;
    } catch (err) {
        if (err && err.isValidation) throw err;
        console.error('OCR Core Error:', err);
        throw new Error(err.message && err.message.indexOf('image') !== -1 ? err.message : 'OCR engine failed to load. Check your connection and try again.');
    } finally {
        ocrProgressCb = null;
    }
};

// --- Deep AI Analysis (via SafeLens backend; the API key never reaches the browser) ---
const LOCAL_BACKEND = 'http://localhost:3000';
const APK_DEFAULT_BACKEND = 'https://labelchecker.vercel.app';
const BACKEND_URL_KEY = 'safelens_backend_url';
const IS_APK_SHELL = typeof window !== 'undefined' && window.location && window.location.hostname === 'safelens.local';
let bridgeSeq = 0;

const cleanBackendUrl = (u) => String(u || '').trim().replace(/\/+$/, '');
const getBackendUrl = () => {
    try {
        const saved = cleanBackendUrl(localStorage.getItem(BACKEND_URL_KEY));
        if (saved) return saved;
    } catch (_) {}
    return IS_APK_SHELL ? APK_DEFAULT_BACKEND : LOCAL_BACKEND;
};
const setBackendUrl = (u) => {
    try {
        const cleaned = cleanBackendUrl(u);
        if (cleaned) localStorage.setItem(BACKEND_URL_KEY, cleaned);
        else localStorage.removeItem(BACKEND_URL_KEY);
    } catch (_) {}
};

const postAnalyze = async (base, payload, signal) => {
    const url = base + '/api/analyze';
    if (typeof window !== 'undefined' && window.SafeLensBridge && typeof window.SafeLensBridge.postJson === 'function') {
        const resObj = await new Promise((resolve, reject) => {
            const id = 'cb_' + (++bridgeSeq);
            window.__slBridge = window.__slBridge || {};
            const cleanup = () => { delete window.__slBridge[id]; };
            const onAbort = () => { cleanup(); reject(Object.assign(new Error('Aborted'), { name: 'AbortError' })); };
            if (signal) {
                if (signal.aborted) { onAbort(); return; }
                signal.addEventListener('abort', onAbort, { once: true });
            }
            window.__slBridge[id] = (raw) => {
                if (signal) signal.removeEventListener('abort', onAbort);
                cleanup();
                try { resolve(JSON.parse(raw)); } catch (e) { reject(e); }
            };
            window.SafeLensBridge.postJson(id, url, JSON.stringify(payload));
        });
        if (resObj.error) throw new Error(resObj.error);
        let data = null;
        try { data = JSON.parse(resObj.body); } catch (_) {}
        return { res: { status: resObj.status, ok: resObj.status >= 200 && resObj.status < 300 }, data };
    }
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal
    });
    let data = null;
    try { data = await res.json(); } catch (_) {}
    return { res, data };
};

const callDeepAI = async (tab, text, profile) => {
    const payload = {
        tab,
        text: text.slice(0, 6000),
        profile: { age: profile.age, conditions: profile.conditions, allergies: profile.allergies, skinType: profile.skinType, goal: profile.goal }
    };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60000);
    const isLocalPage = window.location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
    const sameOrigin = (window.location.protocol === 'file:' || IS_APK_SHELL) ? null : '';
    const remoteBackend = getBackendUrl();
    try {
        let out = null;
        // 1) Same origin (npm start / Vercel)
        if (sameOrigin !== null) {
            try { out = await postAnalyze(sameOrigin, payload, ctrl.signal); } catch (e) { if (e.name === 'AbortError') throw e; }
        }
        // 2) Mobile APK shell or local dev server -> call configured backend URL
        const servedElsewhere = !out || !out.data || out.res.status === 404 || out.res.status === 405;
        if (servedElsewhere && (IS_APK_SHELL || (isLocalPage && window.location.origin !== remoteBackend))) {
            try { out = await postAnalyze(remoteBackend, payload, ctrl.signal); }
            catch (e) {
                if (e.name === 'AbortError') throw e;
                if (IS_APK_SHELL) {
                    throw new Error('Deep AI server not reachable at ' + remoteBackend + '. Run "npm start" on your PC (same Wi-Fi) or set your deployed URL in Profile.');
                }
                throw new Error('SafeLens backend is not running. Open a terminal in the project folder and run "npm start", then retry.');
            }
        }
        if (!out || !out.data) throw new Error('Deep AI backend not reachable. Run "npm start" (or deploy the /api folder).');
        if (!out.res.ok) throw new Error(out.data.error || ('Deep AI request failed (' + out.res.status + ')'));
        return normalizeResult(tab, out.data);
    } catch (err) {
        if (err.name === 'AbortError') throw new Error('Deep AI timed out. Please try again.');
        throw err;
    } finally {
        clearTimeout(timer);
    }
};

// Guarantee the UI always receives the shape it expects, whatever the model returns
const normalizeResult = (tab, r) => {
    r = (r && typeof r === 'object') ? r : {};
    const arr = (v) => Array.isArray(v) ? v : [];
    const strArr = (v) => arr(v).map(x => typeof x === 'string' ? x : (x && (x.name || x.text)) || '').filter(Boolean);
    const num = (v, d) => { const n = Number(v); return isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : d; };
    const pick = (v, allowed, d) => allowed.indexOf(v) !== -1 ? v : d;

    if (tab === TABS.MEDS) {
        const sev = arr(r.interactions).map(i => i && i.severity);
        let overallRisk = pick(r.overallRisk, ['Safe', 'Caution', 'High Risk', 'Dangerous'], 'Caution');
        // Never let the summary understate the worst interaction found
        if (sev.indexOf('Contraindicated') !== -1) overallRisk = 'Dangerous';
        else if (sev.indexOf('Major') !== -1 && (overallRisk === 'Safe' || overallRisk === 'Caution')) overallRisk = 'High Risk';
        else if (sev.indexOf('Moderate') !== -1 && overallRisk === 'Safe') overallRisk = 'Caution';
        return {
            overallRisk,
            medicines: strArr(r.medicines),
            interactions: arr(r.interactions).filter(i => i && i.drug1).map(i => ({
                drug1: String(i.drug1), drug2: String(i.drug2 || ''),
                severity: pick(i.severity, ['None', 'Minor', 'Moderate', 'Major', 'Contraindicated'], 'Moderate'),
                effect: String(i.effect || ''), recommendation: String(i.recommendation || '')
            })),
            generalAdvice: String(r.generalAdvice || ''),
            disclaimer: String(r.disclaimer || 'Always consult a licensed physician or pharmacist. This evaluation is educational only.')
        };
    }
    if (tab === TABS.MENU) {
        return {
            dishes: arr(r.dishes).filter(d => d && d.name).map(d => ({
                name: String(d.name), estimatedCalories: Number(d.estimatedCalories) || 0,
                macros: Object.assign({ protein: '-', carbs: '-', fat: '-' }, d.macros || {}),
                allergens: strArr(d.allergens), healthScore: num(d.healthScore, 50), suitable: !!d.suitable,
                reason: String(d.reason || ''), healthierVersion: String(d.healthierVersion || '')
            })),
            topPicks: strArr(r.topPicks), avoid: strArr(r.avoid), generalAdvice: String(r.generalAdvice || '')
        };
    }
    if (tab === TABS.SKIN) {
        const st = ['Safe', 'Moderate', 'Concerning', 'Avoid'];
        return {
            overallScore: num(r.overallScore, 50),
            overallRating: pick(r.overallRating, st, 'Moderate'),
            ingredients: arr(r.ingredients).filter(i => i && i.name).map(i => ({
                name: String(i.name), function: String(i.function || ''), status: pick(i.status, st, 'Moderate'),
                reason: String(i.reason || ''), comedogenic: !!i.comedogenic, endocrineDisruptor: !!i.endocrineDisruptor,
                healthySubstitute: String(i.healthySubstitute || '')
            })),
            topConcerns: strArr(r.topConcerns).slice(0, 3), positives: strArr(r.positives).slice(0, 3),
            skinTypeWarning: String(r.skinTypeWarning || ''), summary: String(r.summary || '')
        };
    }
    const fs = ['Safe', 'Moderate', 'Harmful', 'Extremely Harmful'];
    return {
        productName: String(r.productName || 'Scanned Product'),
        overallScore: num(r.overallScore, 50),
        overallRating: pick(r.overallRating, fs, 'Moderate'),
        nutriscoreGrade: pick(String(r.nutriscoreGrade || '').toUpperCase(), ['A', 'B', 'C', 'D', 'E'], ''),
        personalizedWarning: String(r.personalizedWarning || ''),
        ingredients: arr(r.ingredients).filter(i => i && i.name).map(i => ({
            name: String(i.name), status: pick(i.status, fs, 'Moderate'), reason: String(i.reason || ''),
            dailyLimitExceeded: !!i.dailyLimitExceeded, limitInfo: String(i.limitInfo || ''),
            healthySubstitute: String(i.healthySubstitute || '')
        })),
        nutritionFlags: arr(r.nutritionFlags).filter(n => n && n.nutrient).map(n => ({
            nutrient: String(n.nutrient), value: String(n.value || ''), flag: pick(n.flag, ['ok', 'warning', 'danger'], 'warning'), note: String(n.note || '')
        })),
        allergenAlert: strArr(r.allergenAlert),
        topConcerns: strArr(r.topConcerns).slice(0, 3), positives: strArr(r.positives).slice(0, 3),
        overallSubstituteSuggestion: String(r.overallSubstituteSuggestion || ''),
        summary: String(r.summary || '')
    };
};

// --- Offline engine matching helpers ---
const escapeRe = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Normalize additive codes: "E-211", "INS211", "e 211" -> "ins 211"
const normCodes = (str) => str.replace(/\b(?:ins|e)\s*[-.]?\s*(\d{3,4}[a-z]?)\b/gi, 'ins $1');

// Normalize spelling variants, accents, + common OCR confusions so keys and label text line up
const normText = (str) => normCodes(String(str).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase())
    .replace(/\bl(?=n[a-z])/g, 'i')
    .replace(/([a-z])0(?=[a-z])|\b0(?=[a-z]{2})/g, (m, a) => (a || '') + 'o')   // "palm 0il" -> "palm oil"
    .replace(/([a-z])1(?=[a-z])/g, '$1l')                                      // "g1ucose" -> "glucose"         // OCR: "lngredients", "lnvert" -> "ingredients", "invert"
    .replace(/sulph/g, 'sulf')
    .replace(/([a-z])ysed\b/g, '$1yzed')    // hydrolysed -> hydrolyzed
    .replace(/([a-z])ysate\b/g, '$1yzate')
    .replace(/aluminium/g, 'aluminum')
    .replace(/\bsoya\b/g, 'soy');

// Whole-word term match (allows plural s/es) so "tea" doesn't match "instead", "rice" doesn't match "licorice"
const termRegexCache = {};
const hasTerm = (text, term) => {
    let re = termRegexCache[term];
    if (!re) {
        re = new RegExp('(^|[^\\p{L}\\p{M}\\p{N}])' + escapeRe(term) + '(e?s)?(?=$|[^\\p{L}\\p{M}\\p{N}])', 'iu');
        termRegexCache[term] = re;
    }
    return re.test(text);
};

// Dictionary keys, normalized and sorted longest-first for best phrase match
const DICT_ENTRIES = Object.keys(OFFLINE_INGREDIENTS)
    .map(key => ({ key, term: normText(key) }))
    .sort((a, b) => b.term.length - a.term.length);
const HIDDEN_MSG_RE = /hydrolyzed\s.*protein|protein hydrolyzate|autolyzed yeast/i;
const findDictEntry = (tok) => HIDDEN_MSG_RE.test(tok)
    ? { key: 'hydrolyzed protein', term: 'hydrolyzed protein' }
    : DICT_ENTRIES.find(e => hasTerm(tok, e.term));

const splitMergedToken = (tok) => {
    if (tok.split(/\s+/).length < 5) return [tok];
    let masked = tok;
    const hits = [];
    for (const e of DICT_ENTRIES) {
        if (masked.indexOf(e.term) === -1) continue;
        const re = new RegExp('(^|[^\\p{L}\\p{M}\\p{N}])(' + escapeRe(e.term) + '(?:e?s)?)(?=$|[^\\p{L}\\p{M}\\p{N}])', 'giu');
        let m;
        while ((m = re.exec(masked))) {
            const start = m.index + m[1].length;
            hits.push({ pos: start, text: m[2] });
            masked = masked.slice(0, start) + ' '.repeat(m[2].length) + masked.slice(start + m[2].length);
            re.lastIndex = start + 1;
        }
    }
    if (hits.length < 2) return [tok];
    // Keep leftover words too (they may be allergens or unknown ingredients)
    const leftRe = /[a-z][a-z0-9'\-]*(?: [a-z0-9'\-]+)*/gi;
    let m;
    while ((m = leftRe.exec(masked))) {
        if (m[0].replace(/[^a-z]/gi, '').length >= 3 && !/^(and|with|of|the|in|from|contains?)$/i.test(m[0])) hits.push({ pos: m.index, text: m[0] });
    }
    return hits.sort((a, b) => a.pos - b.pos).map(h => h.text.trim());
};

// Allergen detection rules (word-boundary based, with plant-based / look-alike exclusions)
const ALLERGEN_RULES = {
    nuts: {
        re: /\b(peanuts?|groundnuts?|almonds?|cashews?|walnuts?|hazelnuts?|pistachios?|pecans?|macadamia|brazil nuts?|tree nuts?|nuts?|badam|kaju|praline|marzipan|nougat)\b/i,
        exclude: /nut[\s-]?free|free from nuts/i,
        label: 'Nuts', substitute: 'Sunflower seed butter or pumpkin seeds.'
    },
    dairy: {
        re: /\b(milk|cheese|butter|buttermilk|whey|lactose|cream|casein(ate)?s?|curds?|ghee|yog(h)?urt|paneer|khoa|khoya|lactalbumin|lactoglobulin|dairy)\b/i,
        exclude: /\b(cocoa|cacao|shea|peanut|nut|coconut|almond|soy|soya|oat|rice|cashew|apple|mango|kokum|illipe)\s+(milk|butter|cream)|cream of tartar|dairy[\s-]?free|milk[\s-]?free/i,
        label: 'Dairy', substitute: 'Oat milk, almond milk, or vegan nutritional cheese.'
    },
    gluten: {
        re: /\b(wheat|maida|barley|rye|malt|malt extract|gluten|semolina|sooji|suji|rava|atta|spelt|seitan|couscous|bulgur|triticale|farina|durum)\b/i,
        exclude: /gluten[\s-]?free|buckwheat/i,
        label: 'Gluten', substitute: 'Almond flour, coconut flour, rice or buckwheat.'
    },
    soy: {
        re: /\b(soy|soya|soybeans?|soyabeans?|tofu|edamame|tempeh|miso|shoyu|tamari)\b/i,
        exclude: /soy[\s-]?free/i,
        label: 'Soy', substitute: 'Sunflower lecithin or soy-free alternatives.'
    },
    eggs: {
        re: /\b(eggs?|egg yolks?|egg whites?|albumin|ovalbumin|lysozyme|mayonnaise|meringue)\b/i,
        exclude: /egg[\s-]?free|eggless|eggplant/i,
        label: 'Eggs', substitute: 'Flax egg, chia gel or aquafaba.'
    },
    shellfish: {
        re: /\b(shellfish|shrimps?|prawns?|crabs?|lobsters?|crayfish|krill|oysters?|mussels?|clams?|scallops?|squid|calamari|octopus)\b/i,
        exclude: /shellfish[\s-]?free/i,
        label: 'Shellfish', substitute: 'Plant-based or finfish alternatives (if tolerated).'
    }
};

// Returns the allergen label hit by this token for the user's allergies (presets + custom free-text)
const matchAllergen = (tok, allergies) => {
    for (const a of allergies) {
        const rule = ALLERGEN_RULES[a];
        if (rule) {
            if (rule.re.test(tok) && !rule.exclude.test(tok)) return rule;
        } else if (a.length > 2 && hasTerm(tok, a)) {
            return { label: a.charAt(0).toUpperCase() + a.slice(1), substitute: 'A product free from ' + a + '.' };
        }
    }
    return null;
};

// --- OCR error correction ---
const levenshtein = (a, b) => {
    if (Math.abs(a.length - b.length) > 3) return 99;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const cur = [i];
        for (let j = 1; j <= b.length; j++) {
            cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        prev = cur;
    }
    return prev[b.length];
};

// Closest dictionary term for a misread token, e.g. "sodiun benzoaet" -> "sodium benzoate"
const fuzzyDictTerm = (tok) => {
    const t = tok.replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
    if (t.length < 4) return null;
    const maxDist = t.length <= 5 ? 1 : t.length <= 10 ? 2 : 3;
    let best = null, bestD = 99;
    for (const e of DICT_ENTRIES) {
        if (e.term.length < 4 || /^ins /.test(e.term)) continue;
        const d = levenshtein(t, e.term);
        if (d < bestD) { bestD = d; best = e.term; }
    }
    return bestD <= maxDist ? best : null;
};

// Does this fragment look like real words rather than OCR noise?
const looksLikeWords = (tok) => {
    const letters = (tok.match(UNICODE_LETTER_RE) || []).length;
    const nonSpace = tok.replace(/\s/g, '').length;
    if (letters < 2 || !nonSpace || letters / nonSpace < 0.70) return false;
    const words = tok.split(/\s+/).filter(w => w.length > 0);
    const good = words.filter(w => {
        const ww = w.replace(/[^\p{L}\p{M}]/gu, '');
        if (ww.length < 2 || ww.length > 24 || /(.)\1{3,}/.test(ww)) return false;
        // Apply English vowel heuristic only to pure ASCII words; accented/non-Latin scripts pass directly
        if (!/[^\x00-\x7f]/.test(ww)) {
            return ww.length >= 3 && /[aeiouy]/i.test(ww) && !/[^aeiouy]{5,}/i.test(ww);
        }
        return true;
    });
    return good.length / words.length >= 0.6;
};

// Correct OCR tokens, drop noise. Returns { tokens, skipped }
const cleanOcrTokens = (tokens) => {
    const out = [];
    let skipped = 0;
    tokens.forEach(tok => {
        if (/^ins \d/.test(tok)) { out.push(tok); return; }
        if (DICT_ENTRIES.some(e => e.term === tok)) { out.push(tok); return; }
        const fixed = fuzzyDictTerm(tok);
        if (fixed) { out.push(fixed); return; }
        if (findDictEntry(tok)) { out.push(tok); return; }
        // Unrecognized: keep only short, word-like fragments (likely real but unknown ingredients)
        if (looksLikeWords(tok) && tok.split(/\s+/).length <= 4) out.push(tok);
        else skipped++;
    });
    return { tokens: out.filter((t, i, a) => a.indexOf(t) === i), skipped };
};

// Extract key consumer metadata (expiry, net content, FSSAI license, storage) from full OCR text
const extractLabelMeta = (raw) => {
    const t = String(raw || '');
    const meta = {};
    const exp = t.match(/\b(best\s*before|use\s*by|exp(?:iry)?\.?\s*date|shelf\s*life)\s*[:\-]?\s*([^\n.;]{3,55})/i);
    if (exp) meta.bestBefore = exp[2].replace(/\s+/g, ' ').trim();
    const net = t.match(/\bnet\s*(?:wt|weight|qty|quantity|content|vol(?:ume)?)\s*[:\-]?\s*([0-9.]+\s*(?:ml|l|ltr|g|gm|kg|oz|fl\.?\s*oz|tablets?|caps(?:ules?)?))\b/i);
    if (net) meta.netContent = net[1].replace(/\s+/g, ' ').trim();
    const lic = t.match(/\b(?:fssai|lic\.?\s*no\.?)\s*[:\-]?\s*([0-9]{10,16})\b/i);
    if (lic) meta.license = lic[1].trim();
    const store = t.match(/\b(store\s+in\s+[^\n.;]{5,60})/i);
    if (store) meta.storage = store[1].replace(/\s+/g, ' ').trim();
    return Object.keys(meta).length ? meta : null;
};

const LABEL_NOISE_LINE_RE = /^\s*(?:mfg\.?\s*&?\s*mktd\.?\s*by|manufactured\s*(?:&|and)?\s*(?:packed|marketed)?\s*by|marketed\s*by|packed\s*by|distributed\s*by|imported\s*by|batch\s*no|lot\s*no|mfg\.?\s*date|mfd\.?\s*date|m\.?r\.?p|incl\.?\s*of\s*all\s*taxes|check\s*seal|crush\s*the\s*bottle|store\s+in\s+a\s+cool|best\s*before|use\s*by|exp(?:iry)?\.?\s*date|net\s*(?:wt|weight|qty|quantity|content)|lic\.?\s*no|fssai|customer\s*care|toll\s*free|e-?mail|website|plot\s*no|ind\.?\s*estate|industrial\s+(?:area|estate)|made\s+in\s+india|bottled\s+in|embouteill[eé]\s+au|return\s+for\s+refund|retourner\s+pour\s+remboursement|used\s+under\s+licen[cs]e|utilis[eé]e?\s+sous\s+licence|recycle|pet\b|non-?carbonated\s+water\s+based\s+beverages)\b/i;
const MFG_STOP_RE = /^\s*(?:mfg\.?\s*&?\s*mktd\.?\s*by|manufactured\s*(?:&|and)?\s*(?:packed|marketed)?\s*by|marketed\s*by|packed\s*by|distributed\s*by|imported\s*by|fabriqu[eé]\s+par|distribu[eé]\s+par|import[eé]\s+par)\b/i;
const ADDRESS_LINE_RE = /@|\b(?:www\.|http|pin\s*code|pincode|\d{6}\b|1-800-\d+|customer\s*care|\bplot\s*(?:no\.?)?\s*\d*|\bind\.?\s*estate\b|\bsector\b|\broad\b|\bdist\.?\b|\bemail\s*:|\bpvt\.?\s*ltd\.?\b|\blabs?\s+ltd\.?\b|\bprivate\s+limited\b|ltd\.?\/lt[eé]e|used\s+under\s+licen[cs]e|bottled\s+in\b)/i;

const MED_NOISE_LINE_RE = /^\s*(?:dosage\b|as\s+directed|keep\s+out\s+of\s+reach|store\s+(?:in|below|at)\b|protect\s+from\b|schedule\s+[ghx]\b|prescription\s+drug|warning\b|caution\b|for\s+external\s+use|not\s+for\s+(?:injection|veterinary)|mfg\.?\s*lic|lic\.?\s*no|batch\s*no|m\.?r\.?p|exp(?:iry)?|mfg\.?\s*date|mfd\.?\s*date|each\s+(?:uncoated|film[- ]coated|hard\s+gelatin|soft\s+gelatin|chewable)?\s*(?:tablet|capsule|5\s*ml|ml)\s+contains\s*:?\s*$)/i;
const MENU_HEADER_LINE_RE = /^\s*(?:menu|starters?|appetizers?|soups?(?:\s*(?:&|and)\s*salads?)?|salads?|main\s*course|mains?|entrees?|entr[eé]es?|sides?|breads?|rice(?:\s*(?:&|and)\s*biryani)?|noodles|pasta|pizza|burgers?|desserts?|beverages?|boissons?|drinks?|breakfast(?:\s*(?:&|and)\s*coffee)?|lunch|dinner|snacks?|combos?|platters?|specials?|veg|non[- ]?veg)\s*$/i;
const MENU_FOOTER_LINE_RE = /\b(?:gst|taxes?\s+extra|service\s+charge|all\s+prices|menu\s+card|thank\s+you|home\s+delivery|take\s*away|order\s+now)\b/i;

// Keep only relevant ingredient / process / composition / dish lines from scanned labels
const cleanScannedLabel = (raw, mode) => {
    const text = String(raw || '').trim();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    if (mode === TABS.MEDS) {
        const kept = [];
        let inMfgBlock = false;
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (/^\s*(?:composition|active\s+ingredients?|ingr[eé]dients\s+actifs|principios\s+activos|each\s+.*contains)\b/i.test(line)) inMfgBlock = false;
            else if (MFG_STOP_RE.test(line)) { inMfgBlock = true; continue; }
            if (inMfgBlock || MED_NOISE_LINE_RE.test(line) || ADDRESS_LINE_RE.test(line)) continue;
            if (/^[^\p{L}]*\d{6,}[^\p{L}]*$/u.test(line)) continue;
            kept.push(line);
        }
        return kept.length ? kept.join('\n').trim() : text;
    }

    if (mode === TABS.MENU) {
        const kept = [];
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i]
                .replace(/\s*\.{2,}\s*(?:[$₹€£]|rs\.?|inr|usd)?\s*\d+(?:\.\d+)?\s*(?:\/-)?\s*$/i, '')
                .replace(/\s+(?:[$₹€£]|rs\.?|inr|usd)?\s*\d+(?:\.\d+)?\s*(?:\/-)?\s*$/i, '')
                .replace(/[._]{3,}/g, ' ')
                .trim();
            if (!line || MENU_HEADER_LINE_RE.test(line) || MENU_FOOTER_LINE_RE.test(line) || ADDRESS_LINE_RE.test(line)) continue;
            if ((line.match(UNICODE_LETTER_RE) || []).length < 2) continue;
            kept.push(line);
        }
        return kept.length ? kept.join('\n').trim() : text;
    }

    if (mode !== TABS.FOOD && mode !== TABS.SKIN) return text;
    const kept = [];
    let inMfgBlock = false;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/^\s*(?:active\s+ingredients?|inactive\s+ingredients?|ingredients?|ingr[e\u00e9]dients|ingredientes|ingredienti|zutaten|composition|inci|processed|purified|nutrition(?:al)?\s*(?:information|facts|values?)|valeurs?\s+nutritives?)\b/i.test(line)) {
            inMfgBlock = false;
        } else if (MFG_STOP_RE.test(line)) {
            inMfgBlock = true;
            continue;
        }
        if (inMfgBlock) continue;
        if (LABEL_NOISE_LINE_RE.test(line) || ADDRESS_LINE_RE.test(line)) continue;
        if (/^[^\p{L}]*\d{8,}[^\p{L}]*$/u.test(line)) continue;
        kept.push(line);
    }
    const startIdx = kept.findIndex(l => /\b(?:active\s+ingredients?|inactive\s+ingredients?|ingredients?|ingr[e\u00e9]dients|ingredientes|ingredienti|zutaten|composition|inci|processed|purified|content|packaged\s+(?:drinking\s+)?water|mineral\s+water|added\s+minerals?|carbonated\s+water|eau\s+gaz[eé]ifi[eé]e|nutrition(?:al)?\s*(?:information|facts|values?)|valeurs?\s+nutritives?)\b/i.test(l));
    const finalLines = startIdx > 0 ? kept.slice(startIdx) : kept;
    const cleaned = finalLines.join('\n').trim();
    return cleaned.length >= 6 ? cleaned : extractIngredientSection(text);
};

// Keep only the ingredient/process section of an OCR'd label (drop nutrition tables, addresses, etc.)
const extractIngredientSection = (raw) => {
    let t = raw;
    const start = t.search(/\b(active\s+ingredients?|inactive\s+ingredients?|ingredients?|ingr[e\u00e9]dients|ingredientes|ingredienti|zutaten|composition|inci|processed|purified|content|carbonated\s+water|eau\s+gaz[eé]ifi[eé]e)\b\s*[:\-;]?/i);
    if (start > 0) t = t.slice(start);
    const end = t.search(/\b(nutrition(al)?\s+(information|facts|values?)|typical values|valeurs?\s+nutritives?|for\s+calorie-reduced|pour\s+r[eé]gimes|best before|use by|exp(iry)?\.?\s*date|mfd\.?|mfg\.?|manufactured|marketed by|packed by|net\s*(wt|weight|qty|quantity|content)|m\.?r\.?p|storage|store in|directions( for use)?|how to use|customer care|fssai|lic\.?\s*no|batch\s*no|check seal|crush the bottle|non-?carbonated water based|bottled in|embouteill[eé]|used under licen|plot\s*no|email|for external use)\b/i);
    if (end > 15) t = t.slice(0, end);
    return t;
};

// Known drug names + common brand aliases (India/US) -> generic used in MED_INTERACTIONS
const DRUG_ALIASES = {
    crocin: 'paracetamol', dolo: 'paracetamol', calpol: 'paracetamol', panadol: 'paracetamol', tylenol: 'acetaminophen',
    advil: 'ibuprofen', motrin: 'ibuprofen', brufen: 'ibuprofen', combiflam: 'ibuprofen',
    ecosprin: 'aspirin', disprin: 'aspirin', 'asa': 'aspirin',
    coumadin: 'warfarin', plavix: 'clopidogrel', clopilet: 'clopidogrel',
    prilosec: 'omeprazole', omez: 'omeprazole', pantocid: 'pantoprazole', pan: 'pantoprazole', protonix: 'pantoprazole',
    glycomet: 'metformin', glucophage: 'metformin',
    viagra: 'sildenafil', cialis: 'tadalafil', nitrostat: 'nitroglycerin', glyceryl: 'nitroglycerin', sorbitrate: 'nitroglycerin', isosorbide: 'nitroglycerin',
    zocor: 'simvastatin', lipitor: 'atorvastatin', atorva: 'atorvastatin', biaxin: 'clarithromycin', claribid: 'clarithromycin',
    ultram: 'tramadol', prozac: 'fluoxetine', zoloft: 'sertraline',
    prinivil: 'lisinopril', zestril: 'lisinopril', aldactone: 'spironolactone',
    cipro: 'ciprofloxacin', ciplox: 'ciprofloxacin', shelcal: 'calcium',
    lanoxin: 'digoxin', cordarone: 'amiodarone',
    synthroid: 'levothyroxine', thyronorm: 'levothyroxine', eltroxin: 'levothyroxine', thyroxine: 'levothyroxine',
    ethanol: 'alcohol', beer: 'alcohol', wine: 'alcohol', whiskey: 'alcohol', vodka: 'alcohol'
};
const KNOWN_DRUGS = Array.from(new Set(MED_INTERACTIONS.reduce((acc, m) => acc.concat([m.drug1, m.drug2]), [])));

const detectDrugs = (text) => {
    const found = new Set();
    KNOWN_DRUGS.forEach(d => { if (hasTerm(text, d)) found.add(d); });
    Object.keys(DRUG_ALIASES).forEach(b => { if (hasTerm(text, b)) found.add(DRUG_ALIASES[b]); });
    return Array.from(found);
};

// Strict label-content gate: rejects unrelated images (memes, selfies, screenshots, landscapes, etc.)
const LABEL_HEADER_RES = {
    food: /(?:\b(ingredients?|ingr[e\u00e9]dients|ingredientes|ingredienti|zutaten|teneur\s+en|contient|contiene|enth[aä]lt|cont[eé]m|nutrition(al)?\s*(facts|information|values?)?|valeurs?\s+nutritives?|informaci[oó]n\s+nutricional|n[aä]hrwerte|valori\s+nutrizionali|serving\s*size|calories|kcal|energy\s*[:\-]?\s*\d|carbohydrate|glucides|total\s*fat|saturated\s*fat|trans\s*fat|sodium|protein|prot[eé]ines|dietary\s*fiber|allergen|may\s*contain|contains\s*:|emulsifier|preservative|stabilizer|acidity\s*regulator|colorant|acide\s+phosphorique|acide\s+citrique|benzoate\s+de\s+sodium|ac[eé]sulfame|aspartame|caf[eé]ine|ph[eé]nylalanine|net\s*(wt|weight|content)|best\s*before|use\s*by|packaged\s*(?:drinking\s*)?water|drinking\s*water|mineral\s*water|treated\s*water|carbonated\s+water|eau\s+gaz[eé]ifi[eé]e|added\s*minerals?|mineral\s*profile|bisleri|kinley|aquafina|processed\s*:|reverse\s*osmosis|ro\s*(?:&|and|\+)?\s*uv|ozonis[a-z]*|ozonat[a-z]*|uv\s*sterili[sz][a-z]*|magnesium\s*sulph?ate|potassium\s*bicarbonate|sodium\s*bicarbonate|tds|is\s*:?\s*14543|cm\/l|fssai|ins\s*\d{3}[a-z]?)\b|सामग्री|घटक|पोषण|चीनी|नमक|पानी|जल|原材料|栄養成分|원재료|영양정보|المكونات|القيمة الغذائية)/gi,
    skin: /(?:\b(ingredients?|ingr[e\u00e9]dients|ingredientes|zutaten|inci|aqua|eau|glycerin|glyc[eé]rine|parfum|fragrance|phenoxyethanol|niacinamide|hyaluronic|hyaluronate|panthenol|allantoin|ceramide|centella|madecassoside|retinol|retinyl|retinal|bakuchiol|azelaic|glycolic|lactic|mandelic|kojic|arbutin|tranexamic|squalane|betaine|urea|carbomer|disodium\s*edta|salicylic|tocopherol|dimethicone|cetearyl|cetyl|stearyl|caprylic|capric|butylene\s*glycol|propanediol|xanthan\s*gum|citric\s*acid|sodium\s*benzoate|potassium\s*sorbate|zinc\s*oxide|titanium\s*dioxide|benzoyl\s*peroxide|adapalene|petrolatum|lanolin|jojoba|rosehip|tea\s*tree|witch\s*hazel|for\s*external\s*use|pour\s+usage\s+externe|uso\s+externo|directions\s*(for\s*use)?|dermatologist|spf|net\s*wt|fl\.?\s*oz)\b|त्वचा|बाहरी उपयोग)/gi,
    meds: /(?:\b(active\s*ingredient|ingr[eé]dients\s+actifs|principios\s+activos|composition|each\s*(?:uncoated|film[- ]coated|hard\s*gelatin|soft\s*gelatin)?\s*(tablet|capsule|5\s*ml|ml)\s*contains|dosage|posologie|dosierung|dose|tablets?|comprim[eé]s?|capsules?|g[eé]lules?|c[aá]psulas?|syrup|sirop|ointment|suspension|drops|rx|prescription|usp|bp|ip|mg|mcg|iu|warning|caution|keep\s*out\s*of\s*reach|store\s*below|pharma|relief|antacid|antibiotic)\b|दवा|गोली|कैप्सूल|खुराक)/gi,
    menu: /(?:\b(menu|men[uú]|speisekarte|starter|entr[eé]e|appetizer|main\s*course|plats?|platos|dessert|postres|beverage|boissons?|bebidas|getr[aä]nke|drinks?|salad|salade|soup|soupe|grill(ed)?|roasted|fried|curry|biryani|pulao|dosa|idli|vada|samosa|paratha|momos|manchurian|thali|naan|roti|paneer|tikka|kebab|pasta|pizza|burger|sandwich|wrap|taco|noodles|rice|ramen|sushi|chicken|poulet|cheese|fromage|veg|non[- ]?veg|spicy|served\s*with|combo|platter|breakfast|petit\s*d[eé]jeuner|lunch|dinner|coffee|caf[eé]|cappuccino|latte|espresso|chai|tea|th[eé]|lassi|juice|jus|smoothie|toast|croissant|muffin|kcal)\b|मेनू|स्टार्टर|मुख्य भोजन)/gi
};
const STRONG_FOOD_LABEL_RE = /(?:\b(ingredients?|ingr[e\u00e9]dients|ingredientes|ingredienti|zutaten|nutrition(?:al)?\s*(?:facts|information|values?)|valeurs?\s+nutritives?|informaci[oó]n\s+nutricional|n[aä]hrwerte|serving\s*size|packaged\s*(?:drinking\s*)?water|mineral\s*water|treated\s*water|carbonated\s+water|eau\s+gaz[eé]ifi[eé]e|added\s*minerals?|teneur\s+en\s+caf[eé]ine|benzoate\s+de\s+sodium|acide\s+phosphorique|acide\s+citrique|colorant\s+au\s+caramel|bisleri|kinley|aquafina|reverse\s*osmosis|ozonis[a-z]*|ozonat[a-z]*|uv\s*sterili[sz][a-z]*|magnesium\s*sulph?ate|potassium\s*bicarbonate|sodium\s*bicarbonate|best\s*before|net\s*(?:wt|weight|content)|is\s*:?\s*14543|fssai|ins\s*\d{3}[a-z]?)\b|सामग्री|घटक तत्व|पोषण मूल्य|原材料|栄養成分|원재료|المكونات)/gi;
const SKIN_SPECIFIC_RE = /\b(inci|aqua|glycerin|glyc[eé]rine|parfum|fragrance|phenoxyethanol|niacinamide|hyaluronic|hyaluronate|panthenol|allantoin|ceramide|centella|madecassoside|retinol|retinyl|retinal|bakuchiol|azelaic|glycolic|lactic|mandelic|kojic|arbutin|tranexamic|squalane|betaine|urea|carbomer|disodium\s*edta|salicylic|tocopherol|dimethicone|cetearyl|cetyl|stearyl|caprylic|capric|paraben|sulfate|sles|sls|zinc\s*oxide|titanium\s*dioxide|benzoyl\s*peroxide|adapalene|petrolatum|lanolin|jojoba|rosehip|tea\s*tree|witch\s*hazel|for\s*external\s*use|pour\s+usage\s+externe|uso\s+externo|dermatologist|spf)\b/i;
const MEDS_PHARMA_RE = /(?:\b(active\s*ingredient|ingr[e\u00e9]dients\s+actifs|principios\s+activos|each\s*(?:uncoated|film[- ]coated|hard\s*gelatin|soft\s*gelatin)?\s*(?:tablet|capsule|ml)\s*contains|dosage|posologie|tablets?|comprim[eé]s?|capsules?|g[eé]lules?|c[aá]psulas?|syrup|sirop|ointment|suspension|drops|rx|prescription|usp|bp|ip|shelcal|pharma|antacid|antibiotic)\b|दवा|गोली|कैप्सूल)/i;
const MENU_PRICE_RE = /(?:[$₹€£]\s*\d+|\b(?:rs\.?|inr|usd|eur|cad)\s*\d+|\b\d{2,4}\s*\/-|\.{2,}\s*\d{2,4}\b|[\p{L}]\s+\d{2,4}\s*$)/gimu;

const countUniqueMatches = (text, re) => {
    const m = text.match(re);
    return m ? new Set(m.map(x => x.toLowerCase().trim())).size : 0;
};

const scoreLabelMode = (raw, norm, targetMode) => {
    const commaCount = (raw.match(/[,;]/g) || []).length;
    const combined = raw + '\n' + norm;
    const headerHits = countUniqueMatches(combined, LABEL_HEADER_RES[targetMode]);
    if (targetMode === TABS.MEDS) {
        const drugs = detectDrugs(norm).filter(d => d !== 'calcium' || MEDS_PHARMA_RE.test(combined));
        const drugHits = drugs.length;
        return drugHits >= 1 || headerHits >= 2 || (headerHits >= 1 && MEDS_PHARMA_RE.test(combined));
    }
    if (targetMode === TABS.MENU) {
        const priceHits = (raw.match(MENU_PRICE_RE) || []).length;
        return (headerHits >= 2 && priceHits >= 1) || headerHits >= 3 || (priceHits >= 2 && headerHits >= 1);
    }
    let knownHits = 0;
    for (let i = 0; i < DICT_ENTRIES.length; i++) {
        if (hasTerm(norm, DICT_ENTRIES[i].term)) {
            knownHits++;
            if (knownHits >= 3) break;
        }
    }
    if (targetMode === TABS.SKIN) {
        return SKIN_SPECIFIC_RE.test(combined) && ((headerHits >= 1 && (knownHits >= 1 || commaCount >= 2)) || knownHits >= 2 || headerHits >= 2);
    }
    const strongFoodHits = countUniqueMatches(combined, STRONG_FOOD_LABEL_RE);
    return strongFoodHits >= 2 || (strongFoodHits >= 1 && (knownHits >= 1 || headerHits >= 2 || commaCount >= 1)) || (headerHits >= 1 && (knownHits >= 1 || commaCount >= 2)) || knownHits >= 2;
};

const validateLabelImageText = (ocrResult, mode) => {
    const raw = (ocrResult && ocrResult.text) || '';
    const confidence = Number((ocrResult && ocrResult.confidence) || 0);
    const keptLines = Number((ocrResult && ocrResult.keptLines) || 0);
    const alphaCount = (raw.match(UNICODE_LETTER_RE) || []).length;
    const alnumCount = (raw.match(UNICODE_ALNUM_RE) || []).length;
    const nonSpaceCount = raw.replace(/\s+/g, '').length;
    const words = raw.match(UNICODE_WORD_RE) || [];

    if (alphaCount < 10 || words.length < 2) {
        throw validationError("Couldn't find enough readable label text. Fill the frame with the ingredient list or menu and hold steady.");
    }
    if (nonSpaceCount > 0 && (alnumCount / nonSpaceCount) < 0.45) {
        throw validationError("This image doesn't contain clear label text (too many unreadable symbols or background noise).");
    }
    if (confidence < 24 && keptLines < 2) {
        throw validationError('Image is too blurry or not a readable label. Hold steady in good lighting and try again.');
    }

    const norm = normText(raw);
    if (scoreLabelMode(raw, norm, mode)) return raw;

    const otherMode = Object.values(TABS).find(t => t !== mode && scoreLabelMode(raw, norm, t));
    if (otherMode) {
        throw validationError("This doesn't look like a " + modeOf(mode).label + ' label — it looks like a ' + modeOf(otherMode).label + ' label. Switch tabs or scan the right label.');
    }
    throw validationError('Unrelated image rejected: no valid ' + modeOf(mode).label.toLowerCase() + ' label detected. Please upload or capture a clear photo of an actual label or menu.');
};

// --- Smart Local Offline Analysis Engine ---
const runOfflineAnalysis = (input, tab, profile) => {
    // 1. Core Profile Context
    const profileAllergies = (profile.allergies || []).map(a => a.toLowerCase());
    const profileConditions = (profile.conditions || []).map(c => c.toLowerCase());
    

    // 2. Clean input and tokenize
    const section = (tab === TABS.FOOD || tab === TABS.SKIN) ? extractIngredientSection(input) : input;
    let cleanText = normText(section)
        .replace(/^\s*(active\s+ingredients?|inactive\s+ingredients?|ingredients?|ingr[e\u00e9]dients|ingredientes|ingredienti|zutaten|composition|inci|contains|contient|processed|purified|content)\s*[:\-;.]?\s*/i, '')
        .replace(/\([ivx\s]+\)/gi, '') // normalize roman numerals e.g. (ii) in INS 503(ii)
        .replace(/\[/g, '(')
        .replace(/\]/g, ')')
        .replace(/(caprylic|peg|ppg)\s*\/\s*(capric|ppg)/gi, '$1\u0000$2')
        .replace(/[•|\/、，]/g, ',')
        .replace(/\u0000/g, '/');
    // OCR wraps long ingredient/process names across lines; join wrapped prose when commas or process phrases appear
    if ((cleanText.match(/,/g) || []).length >= 3 || /\b(processed|disinfected|purified|reverse osmosis|sterili[sz]ation)\b/i.test(cleanText)) {
        cleanText = cleanText.replace(/\s*\n\s*/g, ' ');
    }

    const isMenu = tab === TABS.MENU;
    const rawTokens = cleanText.split(isMenu ? /[,;\n\(\)\{\}]/ : /[,;\n\(\)\{\}&*]|\s+(?:and|et|y|und)\s+|\.(?!\d)|\s[-\u2013]\s/)
        // "Noodles: wheat flour" / "Contains: milk" / "Content: Treated Water" -> drop the sub-header before the colon
        .map(t => (!isMenu && t.indexOf(':') !== -1) ? t.slice(t.lastIndexOf(':') + 1) : t)
        .reduce((acc, t) => acc.concat((tab === TABS.FOOD || tab === TABS.SKIN) ? splitMergedToken(t.trim()) : [t]), [])
        .map(t => t.trim()
            .replace(/^(?:and|et|with|contains|contient|edible)\s+/i, '')
            .replace(/^(?:disinfected|purified|treated|filtered)\s+(?:by|with|via|using)\s+/i, '')
            .replace(/\s*\d+(\.\d+)?%\s*/g, '')
            .replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N})]+$/gu, '')
            .trim()
        )
        // Bare additive numbers, e.g. "Emulsifier (322, 471)" -> "ins 322"
        .map(t => (tab === TABS.FOOD && /^\d{3}[a-z]?$/.test(t)) ? 'ins ' + t : t)
        .filter(t => !/^(roasted|dried|dehydrated|powder|mixed|natural|added|organic|fresh|refined|edible|raw|whole|ground|pure|sugar[\s-]?free|e|ins|contains?|ingredients?|may contain|traces?)$/i.test(t))
        .filter(t => t.length > 1 && !/^\d+$/.test(t) && !/^(i|ii|iii|iv|v|vi)$/i.test(t))
        .filter((t, i, arr) => arr.indexOf(t) === i);
    let tokens = rawTokens;

    let skippedNoise = 0;
    if (tab === TABS.FOOD || tab === TABS.SKIN) {
        const cleaned = cleanOcrTokens(rawTokens);
        tokens = cleaned.tokens;
        skippedNoise = cleaned.skipped;
    }
    const noiseNote = skippedNoise ? ' ' + skippedNoise + ' unreadable fragment' + (skippedNoise > 1 ? 's were' : ' was') + ' ignored; scan closer/flatter for full accuracy.' : '';

    if (tab === TABS.MEDS) {
        // --- Medications offline engine ---
        const cleanMedTokens = tokens
            .map(t => t
                .replace(/\beach\s+(?:uncoated|film[- ]coated|hard\s+gelatin|soft\s+gelatin|chewable)?\s*(?:tablet|capsule|5\s*ml|ml)\s+contains\b/gi, '')
                .replace(/^.*?\b(?:equivalent|eq\.?)\s+to\s+/gi, '')
                .replace(/\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu)\b/gi, '')
                .replace(/\b(?:tablets?|capsules?|syrup|suspension|ointment|drops|ip|bp|usp|sustained\s+release|sr|er|xr)\b/gi, '')
                .replace(/\s+/g, ' ')
                .trim()
            )
            .filter(t => t.length > 1 && !/^(?:dosage|dose|composition|active\s+ingredients?|prescription|schedule\s+[ghx]|warning|caution|mfg|lic|no|batch|exp|mrp|for\s+external\s+use|as\s+directed|keep\s+out)/i.test(t))
            .filter((t, i, arr) => arr.indexOf(t) === i);
        const medNames = cleanMedTokens.length ? cleanMedTokens : tokens;
        const detected = detectDrugs(cleanText);
        const allAliasesRecognized = medNames.every(m => {
            const lm = m.toLowerCase();
            return detected.indexOf(lm) !== -1 || Object.keys(DRUG_ALIASES).some(b => lm.indexOf(b) !== -1) || KNOWN_DRUGS.some(d => lm.indexOf(d) !== -1);
        });
        const interactions = [];
        let worst = 0; // 0 none, 1 moderate, 2 major/contraindicated
        for (let i = 0; i < detected.length; i++) {
            for (let j = i + 1; j < detected.length; j++) {
                const a = detected[i], b = detected[j];
                const match = MED_INTERACTIONS.find(m => (m.drug1 === a && m.drug2 === b) || (m.drug1 === b && m.drug2 === a));
                if (match && match.severity !== 'None') {
                    interactions.push(match);
                    worst = Math.max(worst, (match.severity === 'Major' || match.severity === 'Contraindicated') ? 2 : match.severity === 'Moderate' ? 1 : 0);
                }
            }
        }

        let overallRisk = 'Safe';
        let advice = 'No known interactions between these medicines in the offline database.';
        if (worst === 2) {
            overallRisk = 'Dangerous';
            advice = 'CRITICAL: Dangerous medication interactions detected. Co-administration poses severe toxicity or adverse clinical risks. Consult your prescribing physician immediately.';
        } else if (worst === 1) {
            overallRisk = 'Caution';
            advice = 'WARNING: Moderate medication interactions found. May result in reduced therapeutic efficacy, altered blood pressure, or organ stress.';
        } else if (!allAliasesRecognized || medNames.length > detected.length) {
            // Some medicines were not recognized offline -> do not claim "Safe"
            overallRisk = 'Caution';
            advice = 'Some medicines were not recognized by the offline database (it covers common high-risk pairs only). Run the Deep AI Scan for a complete interaction check.';
        }

        if (profileConditions.includes('diabetes') && cleanText.includes('steroid')) {
            interactions.push({
                drug1: 'Steroids',
                drug2: 'Metformin/Insulin',
                severity: 'Major',
                effect: 'Corticosteroids significantly elevate blood glucose levels and counteract anti-diabetic medications.',
                recommendation: 'Strict glycemic tracking required. Contact your endocrinologist to adjust diabetic doses.'
            });
            overallRisk = 'Dangerous';
        }

        return {
            medicines: medNames.map(t => t.charAt(0).toUpperCase() + t.slice(1)),
            interactions,
            overallRisk,
            generalAdvice: advice,
            disclaimer: 'DISCLAIMER: Always consult a licensed clinical medical professional. SafeLens offline assessments are educational only.'
        };
    }

    if (tab === TABS.SKIN) {
        // --- Skincare INCI offline engine ---
        let totalScore = 100;
        const ingredients = [];
        const topConcerns = [];
        const positives = [];
        let skinTypeWarning = '';
        let unknownCount = 0;

        tokens.forEach(tok => {
            let matched = false;
            const normTok = tok.toLowerCase().trim();
            if (normTok.length < 2 || /^\d+$/.test(normTok) || /^[^\p{L}\p{N}]+$/u.test(normTok)) return;

            // 1. Scan expanded cosmetic DB with sorted keys
            const entry = findDictEntry(normTok);
            if (entry) {
                const key = entry.key;
                {
                    matched = true;
                    const details = OFFLINE_INGREDIENTS[key];
                    let status = details.status;
                    let deduction = status === 'Avoid' ? 25 : status === 'Concerning' ? 15 : status === 'Harmful' ? 20 : status === 'Moderate' ? 8 : 0;

                    // Skin type specific modifiers
                    if (profile.skinType === 'Oily' && (key.includes('mineral oil') || key.includes('petrolatum') || key.includes('palmitate') || key.includes('dimethicone'))) {
                        deduction += 10; status = 'Avoid';
                        skinTypeWarning = 'Contains heavy comedogenic lipids or silicones which can trap sebum on Oily skin, triggering acne cosmetica.';
                    } else if (profile.skinType === 'Dry' && (key.includes('sls') || key.includes('sulfate') || key.includes('alcohol denat') || key.includes('isopropyl alcohol'))) {
                        deduction += 15; status = 'Avoid';
                        skinTypeWarning = 'Harsh surfactants or drying alcohols detected. Extremely damaging for your Dry skin profile, stripping the natural lipid barrier.';
                    } else if (profile.skinType === 'Sensitive' && (key.includes('fragrance') || key.includes('parfum') || key.includes('acid') || key.includes('paraben'))) {
                        deduction += 10;
                        skinTypeWarning = 'Sensitizing fragrances, harsh acids, or synthetic preservatives detected. High risk of redness and erythema on Sensitive skin.';
                    }

                    totalScore -= deduction;
                    
                    ingredients.push({
                        name: tok.charAt(0).toUpperCase() + tok.slice(1),
                        function: key.includes('paraben') || key.includes('sorbate') || key.includes('hydantoin') ? 'Preservative' : key.includes('sulfate') || key.includes('sls') ? 'Surfactant / Cleanser' : key.includes('acid') ? 'Active Exfoliant / Acid' : key.includes('oil') || key.includes('butter') ? 'Emollient / Lipid' : 'Cosmetic Active',
                        status,
                        reason: details.reason,
                        comedogenic: key.includes('mineral oil') || key.includes('petrolatum') || key.includes('palmitate') || key.includes('dimethicone'),
                        endocrineDisruptor: key.includes('paraben') || key.includes('phthalate') || key.includes('oxybenzone') || key.includes('octinoxate'),
                        healthySubstitute: details.substitute
                    });

                    if (status === 'Avoid' || status === 'Concerning' || status === 'Harmful') topConcerns.push(tok.toUpperCase() + ": " + details.reason.slice(0, 60) + "...");
                    else if (status === 'Safe') positives.push(tok.charAt(0).toUpperCase() + tok.slice(1));
                }
            }

            // 2. Smart Heuristic Regex Engine for Skincare
            if (!matched) {
                let status = 'Unknown';
                let reason = 'Ingredient not recognized in local INCI database. May require Deep AI Scan.';
                let deduction = 0;
                let func = 'Formulation Base';
                let comedogenic = false;
                let edc = false;

                if (/paraben|phthalate|triclosan|pf[ao]s|formaldehyd|hydantoin|idinyl urea/i.test(normTok)) {
                    status = 'Avoid'; reason = 'Heuristically identified as a toxic preservative, formaldehyde donor, or endocrine disruptor. Avoid prolonged dermal absorption.';
                    deduction = 25; func = 'Toxic Preservative / EDC'; edc = true;
                } else if (/sulfate|sls|sles|peg-|steareth|ceteareth|polysorbate/i.test(normTok)) {
                    status = 'Concerning'; reason = 'Heuristically identified as an ethoxylated surfactant or harsh cleanser. Risk of 1,4-dioxane traces and epidermal barrier stripping.';
                    deduction = 15; func = 'Surfactant / Emulsifier';
                } else if (/oxybenzone|octinoxate|homosalate|avobenzone|octocrylene/i.test(normTok)) {
                    status = 'Avoid'; reason = 'Chemical UV filter flagged for systemic endocrine disruption and photo-degradation.';
                    deduction = 20; func = 'Chemical UV Filter'; edc = true;
                } else if (/oil|butter|wax|dimethicone|siloxane|petrolat/i.test(normTok)) {
                    func = 'Emollient / Occlusive';
                    if (profile.skinType === 'Oily') {
                        status = 'Concerning'; reason = 'Heuristically identified as a heavy lipid or silicone. High risk of clogging pores on Oily skin.';
                        deduction = 10; comedogenic = true; skinTypeWarning = 'Heavy oils/silicones detected. May cause acne cosmetica on Oily skin.';
                    } else {
                        status = 'Safe'; reason = 'Moisturizing lipid barrier component.';
                    }
                } else if (/acid\b/i.test(normTok)) {
                    func = 'Active Chemical Acid';
                    if (profile.skinType === 'Sensitive') {
                        status = 'Moderate'; reason = 'Chemical acid detected. May provoke barrier stinging or erythema on Sensitive skin profiles.';
                        deduction = 8; skinTypeWarning = 'Active chemical acids detected. Use with caution on Sensitive skin.';
                    } else {
                        status = 'Moderate'; reason = 'Active chemical exfoliant. Requires sun protection during daytime.';
                        deduction = 4;
                    }
                } else if (/fragrance|parfum|perfume|aroma/i.test(normTok)) {
                    status = 'Concerning'; reason = 'Synthetic fragrance mixture. High potential for contact allergies and hidden phthalates.';
                    deduction = 15; func = 'Sensitizing Fragrance';
                } else if (/alcohol\b|ethanol\b|isoprop/i.test(normTok) && !/cetyl|stearyl|cetearyl/i.test(normTok)) {
                    status = 'Concerning'; reason = 'Astringent drying alcohol. Strips epidermal lipids and disrupts barrier function.';
                    deduction = 15; func = 'Drying Alcohol';
                } else if (/extract|water|aqua|glycerin|juice|distillate|hydrosol|cica|ceramide|squalane|panthenol|allantoin/i.test(normTok)) {
                    status = 'Safe'; reason = 'Clean botanical hydration or skin-identical restorative active.';
                } else {
                    unknownCount++;
                    deduction = 3;
                }

                ingredients.push({
                    name: tok.charAt(0).toUpperCase() + tok.slice(1),
                    function: func,
                    status,
                    reason,
                    comedogenic,
                    endocrineDisruptor: edc
                });
                totalScore -= deduction;

                if (status === 'Avoid' || status === 'Concerning' || status === 'Harmful') topConcerns.push(tok.toUpperCase() + ": " + reason.slice(0, 60) + "...");
                else if (status === 'Safe') positives.push(tok.charAt(0).toUpperCase() + tok.slice(1));
            }
        });

        if (unknownCount >= 3 && totalScore > 75) {
            totalScore = 75;
        }

        const score = Math.max(10, Math.min(100, totalScore));
        let overallRating = 'Safe';
        if (score < 40) overallRating = 'Avoid';
        else if (score < 60) overallRating = 'Concerning';
        else if (score < 80) overallRating = 'Moderate';

        return {
            overallScore: score,
            overallRating,
            ingredients,
            topConcerns: topConcerns.slice(0, 3),
            positives: positives.slice(0, 3),
            skinTypeWarning: skinTypeWarning || ('Ingredients align appropriately with your ' + (profile.skinType || 'skin') + ' type.'),
            summary: "Skin Safety score evaluated at " + score + "/100 from " + ingredients.length + " recognized ingredients." + noiseNote
        };
    }

    if (tab === TABS.MENU) {
        // --- Restaurant Menu offline decoder ---
        const dishes = tokens.map(dish => {
            let calories = 350;
            let macros = { protein: '15g', carbs: '35g', fat: '14g' };
            let score = 70;
            let suitable = true;
            let reason = 'Standard restaurant preparation. Enjoy in moderation with mindful portions.';
            let substitute = '';
            let allergens = [];

            const name = dish.toLowerCase();

            // Allergen alerts (applied after grading below so they are not overwritten)
            const menuAllergens = [];
            profileAllergies.forEach(al => {
                const hit = matchAllergen(name, [al]);
                if (hit && menuAllergens.indexOf(hit.label) === -1) menuAllergens.push(hit.label);
            });

            // Food category grading
            if (/fries|fried|crispy|tempura|nuggets|wings|fritters|pakora|samosa|puri|bhatura|chole bhature|chips|spring roll|manchurian/i.test(name)) {
                calories = 580; macros = { protein: '8g', carbs: '65g', fat: '32g' };
                score = 30; suitable = false;
                reason = 'Deep fried item loaded with high oxidized saturated/trans fats and inflammatory thermal lipids.';
                substitute = 'Choose roasted, air-fried, or grilled alternatives with salsa or hummus.';
            } else if (/cake|brownie|lava|sundae|ice cream|gelato|donut|doughnut|churros|cheesecake|muffin|gulab jamun|jalebi|halwa|pastry|waffle|pancake|pudding/i.test(name)) {
                calories = 520; macros = { protein: '5g', carbs: '78g', fat: '24g' };
                score = 25; suitable = false;
                reason = 'High sugar density confectionery. Provokes steep insulin spikes, visceral adiposity, and metabolic stress.';
                substitute = 'Fresh seasonal fruit bowl, berries, or sugar-free Greek yogurt.';
            } else if (/bacon|sausage|pepperoni|salami|hot dog|chorizo|ham/i.test(name)) {
                calories = 460; macros = { protein: '18g', carbs: '4g', fat: '42g' };
                score = 35; suitable = false;
                reason = 'Processed cured meat containing nitrates, high sodium, and pro-inflammatory saturated fats.';
                substitute = 'Fresh grilled chicken breast, roasted turkey, or wild-caught fish.';
            } else if (/cocktail|beer|wine|whiskey|vodka|soda|cola|shake|frappe|sweet tea|lassi/i.test(name)) {
                calories = 300; macros = { protein: '1g', carbs: '48g', fat: '6g' };
                score = 25; suitable = false;
                reason = 'Concentrated liquid sugar and/or alcohol. High empty calories that elevate hepatic triglycerides.';
                substitute = 'Sparkling mineral water with fresh lime or unsweetened green tea.';
            } else if (/pasta|pizza|burger|naan|roti|paratha|biryani|momos|noodles|lasagna|quesadilla|tacos|mac and cheese/i.test(name)) {
                calories = 620; macros = { protein: '18g', carbs: '80g', fat: '26g' };
                score = 45;
                if (profileConditions.includes('diabetes')) {
                    suitable = false; score = 25;
                    reason = 'Extremely high refined carbohydrate load. Triggers dangerous postprandial glycemic excursions.';
                    substitute = 'Zucchini noodles, lettuce-wrapped burger, or cauliflower crust.';
                } else {
                    reason = 'High refined starch and caloric density. Limit portion size and balance with fiber.';
                    substitute = 'Whole wheat or high-protein alternative.';
                }
            } else if (/idli|dosa|uttapam|poha|avocado toast|espresso|black coffee|cappuccino|latte/i.test(name)) {
                calories = 220; macros = { protein: '8g', carbs: '28g', fat: '7g' };
                score = 78; suitable = true;
                reason = 'Light fermented or cafe preparation with moderate calories; avoid excess butter, ghee, or added syrups.';
                substitute = 'Request minimal oil/butter or unsweetened milk.';
            } else if (/salad|soup|sprouts|grilled|steamed|roasted|quinoa|bowl|tofu|paneer|chicken breast|fish|salmon|lentil|dal|greens|broccoli/i.test(name)) {
                calories = 320; macros = { protein: '26g', carbs: '18g', fat: '12g' };
                score = 92; suitable = true;
                reason = 'Nutrient-rich, fiber-dense clean whole food supporting steady glycemic and metabolic balance.';
                substitute = 'Ask for dressing or sauces on the side to restrict excess sodium and seed oils.';
            }

            if (menuAllergens.length) {
                allergens = menuAllergens;
                score = Math.min(score, 15); suitable = false;
                reason = 'ALLERGY ALERT: likely contains ' + menuAllergens.join(', ') + ' (in your allergy profile). ' + reason;
                substitute = 'Ask the restaurant for a ' + menuAllergens.join('/').toLowerCase() + '-free preparation.';
            }

            return {
                name: dish.charAt(0).toUpperCase() + dish.slice(1),
                estimatedCalories: calories,
                macros,
                allergens,
                healthScore: score,
                suitable,
                reason,
                healthierVersion: substitute || 'Choose dressing on the side and restrict liquid fats.'
            };
        });

        const safeDishes = dishes.filter(d => d.suitable).map(d => d.name);
        const unsafeDishes = dishes.filter(d => !d.suitable).map(d => d.name);

        return {
            dishes,
            topPicks: safeDishes.length ? safeDishes.slice(0, 3) : ['Fresh Garden Salad with Grilled Protein'],
            avoid: unsafeDishes.length ? unsafeDishes.slice(0, 3) : ['Refined flour pastas or deep-fried sides'],
            generalAdvice: 'Prioritize clean grilled or steamed proteins and fiber-rich greens. Steer clear of deep-fried preparations and sugary dessert finishers.'
        };
    }

    // --- FOOD INGREDIENTS/NUTRITION offline engine ---
    let totalScore = 100;
    const ingredients = [];
    const allergenAlerts = [];
    const concerns = [];
    const positives = [];
    let personalizedWarning = '';
    let unknownCount = 0;

    tokens.forEach(tok => {
        let matched = false;
        const normTok = tok.toLowerCase().trim();

        // Noise filtering
        if (normTok.length < 2 || /^\d+$/.test(normTok) || /^[^\p{L}\p{N}]+$/u.test(normTok)) return;

        // 1. High-risk allergens first (all presets + any custom allergy the user typed)
        const allergen = matchAllergen(normTok, profileAllergies);
        if (allergen) {
            totalScore -= 40;
            if (allergenAlerts.indexOf(allergen.label) === -1) allergenAlerts.push(allergen.label);
            personalizedWarning = "ALLERGY ALERT: '" + tok + "' contains " + allergen.label + ", which is in your allergy profile. Avoid this product.";
            ingredients.push({
                name: tok.charAt(0).toUpperCase() + tok.slice(1),
                status: 'Extremely Harmful',
                reason: allergen.label + ' allergen matching your profile. Can trigger an allergic reaction, including anaphylaxis in severe allergies.',
                dailyLimitExceeded: true,
                limitInfo: 'ZERO TOLERANCE - ALLERGEN',
                healthySubstitute: allergen.substitute
            });
            concerns.unshift(tok.toUpperCase() + ': ' + allergen.label + ' allergen in your profile');
            return;
        }

        // 2. Scan exact expanded dictionary with sorted keys
        const entry = findDictEntry(normTok);
        if (entry) {
            const key = entry.key;
            {
                matched = true;
                const details = OFFLINE_INGREDIENTS[key];
                let status = details.status;
                let deduction = status === 'Extremely Harmful' ? 25 : status === 'Harmful' ? 15 : status === 'Concerning' ? 12 : status === 'Moderate' ? 6 : 0;
                let limitExceeded = false;
                let limitInfo = '';

                if (details.status !== 'Safe' && profileConditions.includes('diabetes') && (key.includes('sugar') || key.includes('syrup') || key.includes('glucose') || key.includes('dextrose') || key.includes('maltodextrin') || key.includes('fructose') || key.includes('maida') || key.includes('flour'))) {
                    deduction *= 2; status = 'Extremely Harmful'; limitExceeded = true;
                    limitInfo = 'CRITICAL LIMIT EXCEEDED FOR DIABETIC METABOLISM';
                    personalizedWarning = "High glycemic ingredient (" + tok.toUpperCase() + ") found. Poses immediate risks of severe postprandial glucose surges under Diabetes profile.";
                }

                if (profileConditions.includes('hypertension') && (key.includes('sodium') || key.includes('salt') || key.includes('msg') || key.includes('nitrite') || key.includes('nitrate'))) {
                    deduction *= 2; status = 'Harmful'; limitExceeded = true;
                    limitInfo = 'SODIUM LIMIT WARNING FOR HYPERTENSIVE ARTERIAL PRESSURES';
                    personalizedWarning = "Sodium-concentrated additive discovered. Exerts immediate fluid retention pressures under Hypertension.";
                }

                totalScore -= deduction;

                ingredients.push({
                    name: tok.charAt(0).toUpperCase() + tok.slice(1),
                    status,
                    reason: details.reason,
                    dailyLimitExceeded: limitExceeded,
                    limitInfo,
                    healthySubstitute: details.substitute
                });

                if (status === 'Extremely Harmful' || status === 'Harmful' || status === 'Concerning') concerns.push(tok.toUpperCase() + ": " + details.reason.slice(0, 60) + "...");
                else if (status === 'Safe') positives.push(tok.charAt(0).toUpperCase() + tok.slice(1));
            }
        }

        // 3. Smart Heuristic Regex Engine (Fallback for Unknowns)
        if (!matched) {
            let status = 'Unknown';
            let reason = 'Ingredient not recognized in local offline dictionary. May require Deep AI Scan.';
            let deduction = 0;
            let limitExceeded = false;
            let limitInfo = '';
            let substitute = '';

            // Hidden MSG sources
            if (/hydrolyzed .*protein|protein hydrolyzate|autolyzed/i.test(normTok)) {
                status = 'Harmful';
                reason = 'Hydrolysed/autolysed proteins contain free glutamate, a hidden MSG-type flavour enhancer.';
                deduction = 10;
                substitute = 'Natural herbs and spices.';
            }
            // Sugars & Sweeteners
            else if (/ose\b|itol\b|syrup|sweetener|honey|nectar|jaggery/i.test(normTok) && !/cellulose/i.test(normTok)) {
                status = 'Harmful';
                reason = 'Identified heuristically as a refined sugar, sugar alcohol, or concentrated sweetener. Triggers insulin and metabolic demand.';
                deduction = 12;
                substitute = 'Organic Stevia or Monk Fruit extract.';
                if (profileConditions.includes('diabetes')) {
                    status = 'Extremely Harmful'; deduction = 25; limitExceeded = true;
                    limitInfo = 'DIABETIC CARBOHYDRATE THRESHOLD DANGER';
                }
            } 
            // Uncataloged INS / E numbers
            else if (/\bins \d{3}/i.test(normTok)) {
                status = 'Harmful';
                reason = 'Identified as an industrial chemical additive or preservative code (INS/E number). Processed additive with potential digestive sensitivity.';
                deduction = 12;
                substitute = 'Fresh whole foods without synthetic food numbers.';
            }
            // Preservatives & Chemical Acids
            else if (/(benzoat|sorbat|nitrit|nitrat|sulfit|sulfat|propionat|preservative|antioxidant)/i.test(normTok)) {
                status = 'Harmful';
                reason = 'Identified heuristically as a synthetic chemical preservative or antioxidant. Can disrupt intestinal microbiome balance.';
                deduction = 12;
                substitute = 'Clean, minimally processed organic alternatives.';
            }
            // Artificial Flavors & Enhancers
            else if (/(flavour|flavor|aroma|enhancer|glutamate|ribonucleotide)/i.test(normTok)) {
                status = 'Harmful';
                reason = 'Identified heuristically as a synthetic flavor compound or excitotoxic taste enhancer designed to hyper-palatalize processed food.';
                deduction = 10;
                substitute = 'Natural culinary spices and fresh herbs.';
            }
            // Artificial Colors & Dyes
            else if (/\b(colou?rs?|dyes?|lake|pigments?|yellow|red|blue|green)\b/i.test(normTok) && !/beet|carrot|berry|turmeric|paprika|annatto|chil+i|pepper|onion|lentil|bean|apple|grape|tea|natural|spirulina|saffron|curcumin|chlorophyll/i.test(normTok)) {
                status = 'Harmful';
                reason = 'Identified heuristically as an artificial synthetic dye or lake color. Associated with behavioral changes and cellular inflammation.';
                deduction = 15;
                substitute = 'Natural fruit or vegetable colorings.';
            }
            // Emulsifiers & Thickeners
            else if (/(emulsifi|thickener|stabiliz|gum\b|carrageenan|lecithin|polysorbate|cellulose)/i.test(normTok)) {
                status = 'Moderate';
                reason = 'Identified heuristically as an industrial food emulsifier or thickener. May alter mucosal lining and gut microbiota.';
                deduction = 6;
                substitute = 'Natural dietary pectin or chia seeds.';
            }
            // Salts & Sodium
            else if (/(sodium|potassium|chloride|salt\b|salts\b)/i.test(normTok)) {
                status = 'Safe';
                reason = 'Dietary mineral salt compound detected.';
                if (profileConditions.includes('hypertension')) {
                    status = 'Harmful'; deduction = 15; limitExceeded = true;
                    limitInfo = 'HYPERTENSION SODIUM WARNING';
                }
            }
            // Healthy Whole Food Bases
            else if (/(extract|juice|water|puree|flour|meal|seed|nut|bean|lentil|leaf|vegetable|fruit|herb|spice)/i.test(normTok) && !/bleached|refined|modified/i.test(normTok)) {
                status = 'Safe';
                reason = 'Natural agricultural plant or whole-food base ingredient.';
            }
            else {
                unknownCount++;
                deduction = 4;
            }

            if (status !== 'Unknown') matched = true;

            ingredients.push({
                name: tok.charAt(0).toUpperCase() + tok.slice(1),
                status,
                reason,
                dailyLimitExceeded: limitExceeded,
                limitInfo,
                healthySubstitute: substitute
            });
            totalScore -= deduction;
            
            if (status === 'Extremely Harmful' || status === 'Harmful' || status === 'Concerning') concerns.push(tok.toUpperCase() + ": " + reason.slice(0, 60) + "...");
            else if (status === 'Safe') positives.push(tok.charAt(0).toUpperCase() + tok.slice(1));
        }
    });

    if (unknownCount >= 3 && totalScore > 75) {
        totalScore = 75;
    }

    const score = Math.max(0, Math.min(100, totalScore));
    let overallRating = 'Safe';
    if (score < 40) overallRating = 'Extremely Harmful';
    else if (score < 60) overallRating = 'Harmful';
    else if (score < 80) overallRating = 'Moderate';

    const normLower = normText(input).toLowerCase();
    const normSection = normText(section).toLowerCase();
    const isWaterProduct = /\b(packaged\s+(?:drinking\s+)?water|mineral\s*water|treated\s*water|purified\s*water|spring\s*water|added\s*minerals?|reverse\s*osmosis|ozonis[a-z]*|ozonat[a-z]*|uv\s*sterili[sz][a-z]*|magnesium\s*sulph?ate|potassium\s*bicarbonate|bisleri|kinley|aquafina)\b/i.test(normLower)
        && !/\b(sugar|syrup|glucose|fructose|sucrose|juice|flour|milk|cola|flavour|flavor|caffeine|ins\s*\d+)\b/i.test(normSection);

    if (isWaterProduct) {
        const steps = ingredients.map(i => i.name).filter(Boolean);
        return {
            productName: 'Packaged Drinking Water',
            overallScore: score,
            overallRating,
            nutriscoreGrade: '',
            personalizedWarning: personalizedWarning || '',
            ingredients,
            nutritionFlags: [],
            allergenAlert: allergenAlerts,
            topConcerns: concerns.slice(0, 3),
            positives: positives.slice(0, 3),
            overallSubstituteSuggestion: 'Safe for daily hydration. Store PET bottles away from heat and direct sunlight; prefer a reusable steel or glass bottle when convenient.',
            summary: steps.length
                ? 'Packaged drinking water purified via ' + steps.join(', ') + '. Listed treatment steps are safe for microbial and contaminant removal.'
                : 'Packaged drinking water evaluated at ' + score + '/100.' + noiseNote
        };
    }

    return {
        productName: 'Scanned Product',
        overallScore: score,
        overallRating,
        nutriscoreGrade: score > 85 ? 'A' : score > 70 ? 'B' : score > 50 ? 'C' : score > 35 ? 'D' : 'E',
        personalizedWarning: personalizedWarning || (score < 60 ? 'Multiple health-risk ingredients detected violating metabolic wellness standards.' : ''),
        ingredients,
        nutritionFlags: [
            { nutrient: 'Sugar / Carbs', value: cleanText.includes('sugar') || cleanText.includes('syrup') || cleanText.includes('glucose') ? 'High' : 'Normal', flag: cleanText.includes('sugar') || cleanText.includes('syrup') || cleanText.includes('glucose') ? 'danger' : 'ok', note: 'Checked locally.' },
            { nutrient: 'Sodium / Salts', value: cleanText.includes('sodium') || cleanText.includes('salt') ? 'Moderate-High' : 'Low', flag: cleanText.includes('sodium') || cleanText.includes('salt') ? 'warning' : 'ok', note: 'Standard dietary thresholds.' }
        ],
        allergenAlert: allergenAlerts,
        topConcerns: concerns.slice(0, 3),
        positives: positives.slice(0, 3),
        overallSubstituteSuggestion: score < 70 ? 'Replace with clean, minimally processed organic whole foods.' : 'Clean formulation aligned with your health profile.',
        summary: "Personalized safety score rated at " + score + "/100 from " + ingredients.length + " recognized ingredients." + noiseNote
    };
};

// =====================================================================
// UI LAYER
// Design language: "the label, re-read". Paper, ink and heavy label
// rules; one ultramarine for actions; a laser lime that only lives
// inside the scanner; signal colours reserved strictly for risk.
// Every component is defined at top level so React never remounts a
// page on unrelated state changes (keeps input text and animations stable).
// =====================================================================
const { useMemo } = React;

const INGREDIENT_COUNT = Object.keys(OFFLINE_INGREDIENTS).length;

const MODES = [
    { id: TABS.FOOD, label: 'Food', icon: 'food', unit: 'ingredients' },
    { id: TABS.SKIN, label: 'Skincare', icon: 'skin', unit: 'ingredients' },
    { id: TABS.MEDS, label: 'Medicine', icon: 'meds', unit: 'medicines' },
    { id: TABS.MENU, label: 'Menu', icon: 'menu', unit: 'dishes' }
];
const modeOf = (id) => MODES.find(m => m.id === id) || MODES[0];

const MODE_COPY = {
    [TABS.FOOD]: {
        kicker: 'Food labels',
        title: ['Read the', 'fine print.'],
        sub: 'Scan any ingredient list. SafeLens flags the sugars, additives and allergens that matter for your body, right on your phone.',
        camera: 'Scan a food label',
        inputTitle: 'Ingredients',
        placeholder: 'Wheat flour, sugar, palm oil, INS 621, salt…',
        cta: 'Check this label',
        samples: [
            { label: 'Instant noodles', text: 'Wheat flour, Palm oil, Salt, Sugar, Monosodium glutamate (INS 621), Tartrazine (INS 102), Guar gum, Turmeric, Garlic powder' },
            { label: 'Cola', text: 'Carbonated water, Sugar, Caramel colour (INS 150d), Acidity regulator (INS 338), Natural flavours, Caffeine' },
            { label: 'Nut granola', text: 'Rolled oats, Almonds, Honey, Dates, Flax seeds, Pumpkin seeds, Cinnamon, Sea salt' }
        ]
    },
    [TABS.SKIN]: {
        kicker: 'Skincare',
        title: ["What's in", 'the bottle?'],
        sub: 'Check the ingredient list on any cream, wash or serum for irritants, parabens and pore-cloggers, matched to your skin type.',
        camera: 'Scan the back of the bottle',
        inputTitle: 'Ingredients',
        placeholder: 'Aqua, glycerin, niacinamide, methylparaben…',
        cta: 'Check this product',
        samples: [
            { label: 'Foaming face wash', text: 'Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine, Glycerin, Fragrance, Methylparaben, Propylparaben, Niacinamide' },
            { label: 'Niacinamide serum', text: 'Aqua, Niacinamide, Glycerin, Hyaluronic Acid, Panthenol, Allantoin, Zinc PCA, Phenoxyethanol' }
        ]
    },
    [TABS.MEDS]: {
        kicker: 'Medicines',
        title: ['Mix with', 'care.'],
        sub: 'List the medicines you take together. SafeLens checks them for known interactions and explains each one in plain language.',
        camera: 'Scan a strip or prescription',
        inputTitle: 'Medicines',
        placeholder: 'Aspirin, warfarin, ibuprofen…',
        cta: 'Check interactions',
        samples: [
            { label: 'Blood thinner + painkillers', text: 'Aspirin, Warfarin, Ibuprofen' },
            { label: 'Statin + antibiotic', text: 'Atorvastatin, Clarithromycin' },
            { label: 'Antidepressant + painkiller', text: 'Sertraline, Tramadol' }
        ]
    },
    [TABS.MENU]: {
        kicker: 'Menus',
        title: ['Order', 'smarter.'],
        sub: 'Snap or paste a restaurant menu. SafeLens ranks every dish against your goals and flags allergens before you order.',
        camera: 'Snap the menu',
        inputTitle: 'Menu',
        placeholder: 'Garlic naan, butter chicken, paneer tikka…',
        cta: 'Decode this menu',
        samples: [
            { label: 'Indian restaurant', text: 'Garlic Naan, Butter Chicken, Paneer Tikka, Dal Makhani, Gulab Jamun, Grilled Fish, Masala Dosa' },
            { label: 'Café', text: 'Caesar Salad, Cheeseburger, French Fries, Grilled Chicken Wrap, Chocolate Brownie, Greek Yogurt Bowl, Cold Coffee' }
        ]
    }
};

const NAV = [
    { id: 'scan', label: 'Scan', icon: 'scan' },
    { id: 'history', label: 'History', icon: 'history' },
    { id: 'profile', label: 'Profile', icon: 'profile' }
];

// --- Small helpers ---
const prefersReducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const hashStr = (s) => { let h = 5381; const str = String(s || ''); for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; return h; };
const capFirst = (s) => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
const initialOf = (name) => (String(name || '').trim().charAt(0) || 'S').toUpperCase();
const pad2 = (n) => String(n).padStart(2, '0');
// 'ins 621' / 'e211' -> 'INS 621' / 'E211' for display
// Well-known short forms, used where space is tight (small map tiles). Full name stays in the list and focus panel.
const SHORT_NAMES = {
    'monosodium glutamate': 'MSG', 'sodium laureth sulfate': 'SLES', 'sodium lauryl sulfate': 'SLS',
    'high fructose corn syrup': 'HFCS', 'butylated hydroxyanisole': 'BHA', 'butylated hydroxytoluene': 'BHT',
    'partially hydrogenated oil': 'PHO', 'tertiary butylhydroquinone': 'TBHQ', 'carboxymethyl cellulose': 'CMC',
    'ethylenediaminetetraacetic acid': 'EDTA', 'disodium edta': 'Disodium EDTA'
};
const shortName = (n) => SHORT_NAMES[String(n || '').trim().toLowerCase()] || displayName(n);
const longestWord = (s) => String(s || '').split(/[\s,()/-]+/).reduce((m, w) => Math.max(m, w.length), 0);

const displayName = (n) => String(n || '').replace(/\bins\s*(\d)/gi, 'INS $1').replace(/\be(\d{3})/gi, 'E$1').replace(/\buv\b/gi, 'UV').replace(/\bro\b/gi, 'RO');

// --- Risk tiers (shared by every report) ---
const RISK_TIERS = [
    { id: 'critical', label: 'High risk', color: '#E0241B', ink: '#FFFFFF', icon: 'alert', statuses: ['Extremely Harmful', 'Avoid'] },
    { id: 'serious', label: 'Harmful', color: '#FF6A1A', ink: '#131311', icon: 'alert', statuses: ['Harmful', 'Concerning'] },
    { id: 'warning', label: 'Moderate', color: '#F5B700', ink: '#131311', icon: 'minus', statuses: ['Moderate'] },
    { id: 'good', label: 'Safe', color: '#17914B', ink: '#FFFFFF', icon: 'check', statuses: ['Safe'] },
    { id: 'unknown', label: 'Unrated', color: '#8F8B80', ink: '#FFFFFF', icon: 'search', statuses: [] }
];
const TIER = (id) => RISK_TIERS.find(t => t.id === id);
const tierOf = (status) => RISK_TIERS.find(t => t.statuses.indexOf(status) !== -1) || RISK_TIERS[4];
const riskTier = (risk) => TIER({ Dangerous: 'critical', 'High Risk': 'serious', Caution: 'warning', Safe: 'good' }[risk] || 'warning');
const scoreTier = (s) => s < 40 ? TIER('critical') : s < 60 ? TIER('serious') : s < 80 ? TIER('warning') : TIER('good');
const hexA = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0');

const VERDICT = { critical: 'Put it back.', serious: 'Think twice.', warning: 'Fine, in moderation.', good: 'Looks clean.', unknown: 'Hard to say.' };
const MED_VERDICT = { critical: "Don't combine these.", serious: 'Ask your doctor first.', warning: 'Use with care.', good: 'No known clashes.', unknown: 'Hard to say.' };
const SEVERITIES = ['None', 'Minor', 'Moderate', 'Major', 'Contraindicated'];
const SEV_COLOR = { None: '#17914B', Minor: '#8DC63F', Moderate: '#F5B700', Major: '#FF6A1A', Contraindicated: '#E0241B' };
const SEV_INK = { None: '#FFFFFF', Minor: '#131311', Moderate: '#131311', Major: '#131311', Contraindicated: '#FFFFFF' };
const GRADE_COLOR = { A: ['#17914B', '#FFFFFF'], B: ['#8DC63F', '#131311'], C: ['#F5B700', '#131311'], D: ['#FF6A1A', '#131311'], E: ['#E0241B', '#FFFFFF'] };
const FLAG_COLOR = { ok: '#17914B', warning: '#F5B700', danger: '#E0241B' };

// A short human title for a scan, used in history
const scanTitle = (result, input) => {
    const r = result || {};
    if (r.productName && r.productName !== 'Scanned Product') return r.productName;
    if (r.medicines && r.medicines.length) return r.medicines.join(' + ');
    if (r.dishes && r.dishes.length) return r.dishes.length + ' dishes: ' + r.dishes.slice(0, 3).map(d => d.name).join(', ');
    if (r.ingredients && r.ingredients.length) {
        const names = r.ingredients.map(i => i.name);
        return names.slice(0, 3).join(', ') + (names.length > 3 ? ' +' + (names.length - 3) : '');
    }
    return String(input || '').slice(0, 48) || 'Scan';
};

// --- Hooks ---
// Counts from the current value to the target with an exponential ease
const useCountUp = (target, duration = 1200, delay = 0) => {
    const reduced = prefersReducedMotion();
    const [value, setValue] = useState(reduced ? target : 0);
    const valueRef = useRef(value);
    useEffect(() => {
        if (reduced) { valueRef.current = target; setValue(target); return; }
        let raf = 0, start = 0;
        const from = valueRef.current;
        const timer = setTimeout(() => {
            const step = (ts) => {
                if (!start) start = ts;
                const p = Math.min(1, (ts - start) / duration);
                const v = Math.round(from + (target - from) * (p === 1 ? 1 : 1 - Math.pow(2, -10 * p)));
                valueRef.current = v;
                setValue(v);
                if (p < 1) raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);
        }, delay);
        return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
    }, [target]);
    return value;
};

const useDelayedFlag = (delay) => {
    const [on, setOn] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setOn(true), prefersReducedMotion() ? 0 : delay);
        return () => clearTimeout(t);
    }, []);
    return on;
};

// --- Brand mark: a lens mid-scan (unread ink above, read blue below) ---
let logoSeq = 0;
const LogoMark = ({ size = 28 }) => {
    const id = useMemo(() => 'lm' + (++logoSeq), []);
    return (
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" style={{ flex: 'none' }}>
            <defs><clipPath id={id}><circle cx="16" cy="16" r="15" /></clipPath></defs>
            <g clipPath={'url(#' + id + ')'}>
                <rect width="32" height="32" style={{ fill: 'var(--ink)' }} />
                <rect y="17" width="32" height="15" style={{ fill: 'var(--blue)' }} />
                <rect className="lm-beam" y="15.5" width="32" height="2" style={{ fill: 'var(--laser)' }} />
            </g>
        </svg>
    );
};

const Section = ({ n, title, aside, children, i = 0 }) => (
    <section className="min-w-0">
        <div className="sec rv" style={{ '--i': i }}>
            {n && <span className="sec-n">§ {n}</span>}
            <h2 className="sec-t">{title}</h2>
            <span className="sec-line" />
            {aside && <span className="sec-aside">{aside}</span>}
        </div>
        {children}
    </section>
);

const Sticker = ({ text, tier, delay = 0 }) => (
    <span className="sticker" style={{ background: tier.color, color: tier.ink, '--d': delay + 'ms' }}>
        <Icon name={tier.icon} className="w-[0.85em] h-[0.85em]" strokeWidth={2.75} />
        {text}
    </span>
);

// --- Masthead (desktop nav lives here) ---
const Masthead = ({ page, onNav, profile, historyCount }) => {
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    const idx = Math.max(0, NAV.findIndex(n => n.id === page));
    return (
        <header className={'mast' + (scrolled ? ' is-scrolled' : '')}>
            <div className="wrap mast-inner">
                <button className="brand" onClick={() => onNav('scan')} aria-label="SafeLens, go to scan">
                    <LogoMark size={30} />
                    <span className="wordmark">SafeLens</span>
                </button>
                <nav className="topnav hidden md:grid" aria-label="Primary">
                    <span className="topnav-ind" style={{ transform: 'translateX(' + idx * 100 + '%)' }} />
                    {NAV.map(n => (
                        <button key={n.id} onClick={() => onNav(n.id)} aria-current={page === n.id ? 'page' : undefined}>
                            {n.label}{n.id === 'history' && historyCount > 0 && <sup>{historyCount}</sup>}
                        </button>
                    ))}
                </nav>
                <button className="avatar md:hidden" onClick={() => onNav('profile')} aria-label="Open your health profile">
                    {initialOf(profile.name)}
                </button>
            </div>
        </header>
    );
};

// --- Mobile dock ---
const Dock = ({ page, onNav }) => {
    const idx = Math.max(0, NAV.findIndex(n => n.id === page));
    return (
        <nav className="dock md:hidden" aria-label="Primary">
            <span className="dock-ind" style={{ transform: 'translateX(' + idx * 100 + '%)' }} />
            {NAV.map(n => (
                <button key={n.id} onClick={() => onNav(n.id)} aria-current={page === n.id ? 'page' : undefined}>
                    <Icon name={n.icon} className="w-5 h-5" strokeWidth={page === n.id ? 2.1 : 1.75} />
                    <span>{n.label}</span>
                </button>
            ))}
        </nav>
    );
};

const Ticker = () => {
    const items = [
        'Reads labels on your device',
        INGREDIENT_COUNT + ' ingredients & additive codes indexed',
        MED_INTERACTIONS.length + ' known drug interactions',
        'Your photos never leave your phone',
        'Tuned to your health profile',
        'Food · Skincare · Medicine · Menus'
    ];
    const row = (k) => (
        <div className="flex" key={k}>
            {items.concat(items).map((t, i) => <span key={i} className="tick-item">{t}<span className="tick-sep">✳</span></span>)}
        </div>
    );
    return <div className="ticker" aria-hidden="true"><div className="ticker-track">{row('a')}{row('b')}</div></div>;
};

const ModeSwitch = ({ mode, onChange }) => {
    const idx = Math.max(0, MODES.findIndex(m => m.id === mode));
    return (
        <div className="seg" role="tablist" aria-label="What are you scanning?">
            <span className="seg-ind" style={{ transform: 'translateX(' + idx * 100 + '%)' }} />
            {MODES.map(m => (
                <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => onChange(m.id)}>
                    <Icon name={m.icon} className="w-[18px] h-[18px]" />
                    <span>{m.label}</span>
                </button>
            ))}
        </div>
    );
};

const ProfileStrip = ({ profile, onEdit }) => {
    const tags = []
        .concat(profile.conditions || [])
        .concat((profile.allergies || []).map(a => a + ' allergy'))
        .concat(profile.skinType ? [profile.skinType + ' skin'] : []);
    return (
        <div className="pstrip rv" style={{ '--i': 4 }}>
            <div className="pstrip-avatar">{initialOf(profile.name)}</div>
            <div className="min-w-0 flex-1">
                <div className="t-eyebrow">Personalised for {profile.name || 'you'}</div>
                <div className="pstrip-tags">
                    {tags.length ? tags.map(t => <span key={t}>{t}</span>) : <span>No conditions set yet</span>}
                </div>
            </div>
            <button className="link flex-none" onClick={onEdit}>Edit</button>
        </div>
    );
};

// --- Live camera ---
const CameraModal = ({ isOpen, onClose, onCapture, onError, mode }) => {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const nativeInputRef = useRef(null);
    const [cameraError, setCameraError] = useState(null);
    const [ready, setReady] = useState(false);
    const [flash, setFlash] = useState(false);
    const [torchSupported, setTorchSupported] = useState(false);
    const [torchOn, setTorchOn] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        let cancelled = false;
        setCameraError(null);
        setReady(false);
        setFlash(false);
        setTorchSupported(false);
        setTorchOn(false);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setCameraError('Live camera is not available in this browser. Take a photo with your phone camera or upload one instead.');
        } else {
            navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 }, advanced: [{ focusMode: 'continuous' }] } })
                .then(s => {
                    if (cancelled) { s.getTracks().forEach(t => t.stop()); return; }
                    streamRef.current = s;
                    if (videoRef.current) videoRef.current.srcObject = s;
                    const track = s.getVideoTracks && s.getVideoTracks()[0];
                    const caps = track && track.getCapabilities ? track.getCapabilities() : null;
                    if (caps && caps.torch) setTorchSupported(true);
                })
                .catch(err => {
                    console.error('Camera Hardware Error:', err);
                    if (!cancelled) setCameraError('Camera access was blocked or is unavailable. Use your phone camera or upload a photo instead.');
                });
        }
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            cancelled = true;
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
            if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
        };
    }, [isOpen]);

    const toggleTorch = async () => {
        const s = streamRef.current;
        const track = s && s.getVideoTracks && s.getVideoTracks()[0];
        if (!track || !track.applyConstraints) return;
        const next = !torchOn;
        try {
            await track.applyConstraints({ advanced: [{ torch: next }] });
            setTorchOn(next);
        } catch (err) {
            console.warn('Torch unavailable:', err);
        }
    };

    const finish = (data) => {
        setFlash(true);
        setTimeout(() => { onCapture(data); onClose(); }, prefersReducedMotion() ? 0 : 200);
    };

    const capture = () => {
        const v = videoRef.current;
        if (!v || !v.videoWidth) return;
        const canvas = document.createElement('canvas');
        canvas.width = v.videoWidth;
        canvas.height = v.videoHeight;
        canvas.getContext('2d').drawImage(v, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL('image/jpeg', 0.95));
    };

    // Native phone camera: full sensor resolution + autofocus, best OCR accuracy
    const onNativePhoto = (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        try {
            validateImageFile(file);
        } catch (err) {
            onClose();
            if (onError) onError(err.message);
            return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => { onCapture(ev.target.result); onClose(); };
        reader.readAsDataURL(file);
    };

    if (!isOpen) return null;

    return ReactDOM.createPortal(
        <div className="cam" role="dialog" aria-modal="true" aria-label="Label scanner">
            <div className="cam-top">
                <button className="cam-x" onClick={onClose} aria-label="Close camera"><Icon name="x" className="w-5 h-5" strokeWidth={2} /></button>
                <div className="cam-title">
                    <span className="mono">{modeOf(mode).label} scanner</span>
                    <b>Fill the frame with the list. Avoid glare.</b>
                </div>
                {!cameraError && <span className="cam-live"><i />LIVE</span>}
            </div>

            <div className="cam-stage" onClick={capture}>
                {cameraError ? (
                    <div className="cam-error" onClick={(e) => e.stopPropagation()}>
                        <div className="max-w-sm">
                            <div className="w-14 h-14 mx-auto rounded-full grid place-items-center mb-5" style={{ background: 'var(--crit)' }}>
                                <Icon name="camera" className="w-6 h-6" />
                            </div>
                            <p className="t-display" style={{ fontSize: 40 }}>No camera feed.</p>
                            <p className="mt-3 text-[15px] leading-relaxed" style={{ color: 'rgba(255,255,255,.7)' }}>{cameraError}</p>
                            <div className="flex gap-3 justify-center mt-7">
                                <button onClick={() => nativeInputRef.current && nativeInputRef.current.click()} className="btn btn-laser" style={{ height: 52 }}>Use phone camera</button>
                                <button onClick={onClose} className="btn" style={{ height: 52, background: 'rgba(255,255,255,.14)', color: '#fff' }}>Close</button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <React.Fragment>
                        <video ref={videoRef} autoPlay playsInline muted onLoadedMetadata={() => setReady(true)} className="cam-video" />
                        <div className="cam-frame">
                            <i className="tl" /><i className="tr" /><i className="bl" /><i className="br" />
                            <span className="cam-beam" />
                        </div>
                    </React.Fragment>
                )}
                {flash && <div className="cam-flash" />}
            </div>

            {!cameraError && (
                <div className="cam-bar">
                    <button className="cam-side" onClick={(e) => { e.stopPropagation(); nativeInputRef.current && nativeInputRef.current.click(); }}>
                        <Icon name="image" className="w-[18px] h-[18px]" />HD photo
                    </button>
                    <button className="shutter" disabled={!ready} onClick={(e) => { e.stopPropagation(); capture(); }} aria-label="Capture label">
                        <span />
                    </button>
                    {torchSupported ? (
                        <button
                            className="cam-side"
                            style={{ justifySelf: 'end', background: torchOn ? 'var(--laser)' : undefined, color: torchOn ? 'var(--ink)' : undefined }}
                            onClick={(e) => { e.stopPropagation(); toggleTorch(); }}
                            aria-pressed={torchOn}
                        >
                            <Icon name="torch" className="w-[18px] h-[18px]" />{torchOn ? 'Light on' : 'Light'}
                        </button>
                    ) : <span />}
                </div>
            )}
            <input ref={nativeInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onNativePhoto} />
        </div>,
        document.body
    );
};

// --- Scan page (home) ---
const ScanPage = ({ mode, onMode, profile, draft, setDraft, onAnalyze, onImage, onNav, onError }) => {
    const copy = MODE_COPY[mode];
    const unit = modeOf(mode).unit;
    const [camOpen, setCamOpen] = useState(false);
    const [dragging, setDragging] = useState(false);
    const fileRef = useRef(null);
    const onImageRef = useRef(onImage);
    onImageRef.current = onImage;

    const readFile = (file) => {
        if (!file) return;
        try {
            validateImageFile(file);
        } catch (err) {
            onError(err.message);
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => onImageRef.current(e.target.result);
        reader.readAsDataURL(file);
    };
    const readFileRef = useRef(readFile);
    readFileRef.current = readFile;

    // Paste a screenshot anywhere on the page; drop an image anywhere on the window
    useEffect(() => {
        let depth = 0;
        const hasFiles = (e) => e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') !== -1;
        const onPaste = (e) => {
            const items = (e.clipboardData && e.clipboardData.items) || [];
            for (let i = 0; i < items.length; i++) {
                if (items[i].kind === 'file' && /^image\//.test(items[i].type)) { e.preventDefault(); readFileRef.current(items[i].getAsFile()); return; }
            }
        };
        const onEnter = (e) => { if (!hasFiles(e)) return; e.preventDefault(); depth++; setDragging(true); };
        const onOver = (e) => { if (hasFiles(e)) e.preventDefault(); };
        const onLeave = (e) => { if (!hasFiles(e)) return; depth = Math.max(0, depth - 1); if (!depth) setDragging(false); };
        const onDrop = (e) => {
            if (!hasFiles(e)) return;
            e.preventDefault();
            depth = 0;
            setDragging(false);
            readFileRef.current(e.dataTransfer.files && e.dataTransfer.files[0]);
        };
        window.addEventListener('paste', onPaste);
        window.addEventListener('dragenter', onEnter);
        window.addEventListener('dragover', onOver);
        window.addEventListener('dragleave', onLeave);
        window.addEventListener('drop', onDrop);
        return () => {
            window.removeEventListener('paste', onPaste);
            window.removeEventListener('dragenter', onEnter);
            window.removeEventListener('dragover', onOver);
            window.removeEventListener('dragleave', onLeave);
            window.removeEventListener('drop', onDrop);
        };
    }, []);

    const count = useMemo(() => {
        const t = draft.trim();
        return t ? t.split(/[,;\n]+/).filter(s => s.trim().length > 1).length : 0;
    }, [draft]);

    const run = () => { if (draft.trim()) onAnalyze(draft); };

    return (
        <div>
            <Ticker />
            <div className="wrap pt-9 md:pt-16">
                {/* Mobile order: headline → modes → actions → profile. Desktop: two columns, actions on the right. */}
                <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] gap-x-16 gap-y-8 items-start">
                    <section className="min-w-0">
                        <div className="t-eyebrow rv">§ 01 — Scan · {copy.kicker}</div>
                        <h1 key={mode} className="t-display hero-title">
                            {copy.title.map((line, i) => <span className="mask" key={i}><span style={{ '--i': i }}>{line}</span></span>)}
                        </h1>
                        <p key={mode + '-sub'} className="hero-sub rv" style={{ '--i': 2 }}>{copy.sub}</p>
                        <div className="mt-8 md:mt-9 rv" style={{ '--i': 3 }}>
                            <ModeSwitch mode={mode} onChange={onMode} />
                        </div>
                    </section>

                    <section className="min-w-0 lg:col-start-1 lg:row-start-2 order-last lg:order-none -mt-2 lg:mt-0">
                        <ProfileStrip profile={profile} onEdit={() => onNav('profile')} />
                        <p className="hint mono mt-4 flex items-center gap-2 rv" style={{ '--i': 5 }}>
                            <Icon name="shield" className="w-3.5 h-3.5 flex-none" /> Photos are read on your device. Text leaves it only when you ask for a deep scan.
                        </p>
                    </section>

                    <section className="min-w-0 space-y-3 lg:col-start-2 lg:row-start-1 lg:row-span-2">
                        <button className="camcard rv" style={{ '--i': 2 }} onClick={() => setCamOpen(true)}>
                            <span className="camcard-lines" aria-hidden="true">
                                {[86, 62, 94, 44, 78].map((w, i) => <span key={i} style={{ width: w + '%' }} />)}
                            </span>
                            <span className="camcard-frame" aria-hidden="true"><i className="tl" /><i className="tr" /><i className="bl" /><i className="br" /></span>
                            <span className="camcard-beam" aria-hidden="true" />
                            <span className="camcard-copy">
                                <span className="min-w-0">
                                    <span className="camcard-kicker"><i />Camera · on-device OCR</span>
                                    <span className="camcard-title">{copy.camera}</span>
                                </span>
                                <span className="camcard-go"><Icon name="arrowR" className="w-6 h-6" strokeWidth={2.25} /></span>
                            </span>
                        </button>

                        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 rv" style={{ '--i': 3 }}>
                            <button className="tile-btn" onClick={() => fileRef.current && fileRef.current.click()}>
                                <Icon name="upload" className="w-5 h-5 flex-none" />
                                <span className="min-w-0"><b>Upload a photo</b><small className="mono">or drop it anywhere</small></span>
                            </button>
                            <div className="tile-btn is-static only-fine">
                                <Icon name="clipboard" className="w-5 h-5 flex-none" />
                                <span className="min-w-0"><b>Paste a screenshot</b><small className="mono">Ctrl + V on this page</small></span>
                            </div>
                            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { readFile(e.target.files[0]); e.target.value = ''; }} />
                        </div>

                        <div className="labelcard rv" style={{ '--i': 4 }}>
                            <div className="labelcard-head">
                                <h2>{copy.inputTitle}</h2>
                                <span key={count} className={'labelcard-count' + (count ? ' is-pop' : '')}>{count} {unit}</span>
                            </div>
                            <div className="rule-8" />
                            <textarea
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); } }}
                                placeholder={'Or type it in: ' + copy.placeholder}
                                aria-label={copy.inputTitle}
                                rows={5}
                            />
                            <div className="rule-1" />
                            <div className="samples">
                                <span className="t-eyebrow mr-1">Try</span>
                                {copy.samples.map(s => (
                                    <button key={s.label} className="sample" onClick={() => setDraft(s.text)}>{s.label}</button>
                                ))}
                            </div>
                        </div>

                        <div className="rv" style={{ '--i': 5 }}>
                            <button className="btn btn-primary w-full" onClick={run} disabled={!draft.trim()}>
                                {copy.cta}<Icon name="arrowR" className="arrow w-5 h-5" strokeWidth={2.25} />
                            </button>
                            <p className="hint mono text-center mt-3 only-fine">Ctrl + Enter runs the check</p>
                        </div>
                    </section>
                </div>
            </div>
            <CameraModal isOpen={camOpen} onClose={() => setCamOpen(false)} onCapture={onImage} onError={onError} mode={mode} />
            {dragging && <div className="dropzone"><span>Drop to scan.</span></div>}
        </div>
    );
};

// --- Darkroom: the scanning overlay ---
const buildMarks = (result) => {
    if (!result) return [];
    if (result.ingredients) return result.ingredients.map(i => { const t = tierOf(i.status); return { name: i.name, color: t.color, inv: t.ink === '#FFFFFF' }; });
    if (result.dishes) return result.dishes.map(d => ({ name: d.name, color: d.suitable ? TIER('good').color : TIER('critical').color, inv: true }));
    if (result.medicines) {
        const bad = {};
        (result.interactions || []).forEach(it => {
            if (SEVERITIES.indexOf(it.severity) >= 3) { bad[String(it.drug1).toLowerCase()] = 1; bad[String(it.drug2).toLowerCase()] = 1; }
        });
        return result.medicines.map(m => ({ name: m, color: bad[String(m).toLowerCase()] ? TIER('critical').color : 'var(--blue)', inv: true }));
    }
    return [];
};

// Split the input text into plain runs and highlighted matches, in reading order
const buildSegments = (text, marks) => {
    const src = String(text || '').slice(0, 900);
    const lower = src.toLowerCase();
    const hits = [];
    marks.forEach(m => {
        const n = String(m.name || '').toLowerCase().trim();
        if (n.length < 3) return;
        let from = 0, idx;
        while ((idx = lower.indexOf(n, from)) !== -1) { hits.push({ start: idx, end: idx + n.length, m }); from = idx + n.length; }
    });
    hits.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
    const out = [];
    let pos = 0;
    hits.forEach(h => {
        if (h.start < pos) return;
        if (h.start > pos) out.push({ text: src.slice(pos, h.start) });
        out.push({ text: src.slice(h.start, h.end), color: h.m.color, inv: h.m.inv, at: h.start / Math.max(1, src.length) });
        pos = h.end;
    });
    if (pos < src.length) out.push({ text: src.slice(pos) });
    if (String(text || '').length > 900) out.push({ text: ' …' });
    return out;
};

const overlaySteps = (s) => {
    if (s.phase === 'deep') return [
        { t: 'Text sent (never the photo)', s: 'done' },
        { t: 'Deep model is reading', s: 'active' },
        { t: 'Cross-checking the result', s: '' }
    ];
    const steps = [];
    if (s.fromImage || s.phase === 'ocr') {
        steps.push({ t: 'Photo captured on device', s: 'done' });
        steps.push({ t: 'Reading the text', s: s.phase === 'ocr' ? 'active' : 'done' });
    } else {
        steps.push({ t: 'Text received', s: 'done' });
    }
    ['Matching ' + modeOf(s.mode).unit, 'Checking your profile', 'Scoring'].forEach((t, i) => {
        steps.push({ t, s: s.phase === 'reading' ? 'timed' : '', d: s.phase === 'reading' ? 250 + i * 380 : null });
    });
    return steps;
};

const ScanOverlay = ({ state, onCancel }) => {
    const { phase, image, text, marks, progress, status, mode, count, closing } = state;
    const found = useCountUp(phase === 'reading' ? (count || 0) : 0, 1100, 200);
    const [elapsed, setElapsed] = useState(0);
    const segments = useMemo(() => buildSegments(text, marks || []), [text, marks]);
    const cancelRef = useRef(onCancel);
    cancelRef.current = onCancel;

    useEffect(() => {
        if (phase !== 'deep') return;
        const t0 = Date.now();
        const id = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 250);
        return () => clearInterval(id);
    }, [phase]);

    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e) => { if (e.key === 'Escape') cancelRef.current(); };
        window.addEventListener('keydown', onKey);
        return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
    }, []);

    const pct = Math.round((progress || 0) * 100);
    const label = phase === 'ocr' ? 'Reading label' : phase === 'deep' ? 'Deep read' : 'Analysing';
    const statusLine = phase === 'ocr' ? capFirst(status || 'Reading text')
        : phase === 'deep' ? 'Only the text is sent. This can take a few seconds.'
        : mode === TABS.MEDS ? 'Checking ' + MED_INTERACTIONS.length + ' known interaction pairs'
        : mode === TABS.MENU ? 'Weighing each dish against your goals'
        : 'Matching against ' + INGREDIENT_COUNT + ' indexed entries';

    return ReactDOM.createPortal(
        <div className={'darkroom' + (closing ? ' is-closing' : '')} role="status" aria-live="polite">
            <div className="wrap dr-top">
                <span className="dr-brand"><LogoMark size={24} /><span className="mono">SafeLens / {label} <b>●</b></span></span>
                <button className="dr-cancel mono" onClick={onCancel}>{phase === 'reading' ? 'Skip' : 'Cancel'}</button>
            </div>
            <div className="wrap dr-body">
                <div className={'specimen ' + (phase === 'ocr' ? 'is-image' : 'is-text')}>
                    {phase === 'ocr' ? (
                        <img src={image} alt="" />
                    ) : (
                        <div>
                            <div className="specimen-head mono"><span>{modeOf(mode).label} · input</span><span>{String(text || '').length} chars</span></div>
                            <p className="mono specimen-text">
                                {segments.map((s, i) => s.color
                                    ? <mark key={i} className={s.inv ? 'inv' : ''} style={{ '--c': s.color, '--d': Math.round((phase === 'reading' ? 150 : 300) + s.at * (phase === 'reading' ? 1150 : 1500)) + 'ms' }}>{s.text}</mark>
                                    : <span key={i}>{s.text}</span>)}
                            </p>
                        </div>
                    )}
                    <span className={'dr-beam' + (phase === 'reading' ? ' once' : '')} />
                </div>
                <div>
                    <div className="dr-big t-mega tnum">
                        {phase === 'ocr' ? <React.Fragment>{pct}<small>% read</small></React.Fragment>
                            : phase === 'deep' ? <React.Fragment>{elapsed}<small>sec</small></React.Fragment>
                            : <React.Fragment>{found}<small>{modeOf(mode).unit} found</small></React.Fragment>}
                    </div>
                    <div className="dr-status mono">{statusLine}</div>
                    <div className={'dr-bar' + (phase === 'deep' ? ' indet' : phase === 'reading' ? ' timed' : '')}>
                        <i style={{ width: (phase === 'ocr' ? pct : 100) + '%' }} />
                    </div>
                    <ol className="dr-steps">
                        {overlaySteps(state).map(s => (
                            <li key={s.t} className={'dr-step ' + s.s} style={s.d != null ? { '--d': s.d + 'ms' } : null}>
                                <span className="dot"><Icon name="check" className="w-3 h-3" strokeWidth={3} /></span>{s.t}
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </div>,
        document.body
    );
};

// --- Result building blocks ---
const ScoreRuler = ({ score }) => {
    const on = useDelayedFlag(300);
    const zones = [[0, 40, '#E0241B'], [40, 60, '#FF6A1A'], [60, 80, '#F5B700'], [80, 100, '#17914B']];
    return (
        <div className="ruler rv" style={{ '--i': 3 }} aria-hidden="true">
            <div className="ruler-zones">
                {zones.map((z, i) => <span key={z[0]} style={{ width: (z[1] - z[0]) + '%', background: z[2], animationDelay: (200 + i * 90) + 'ms' }} />)}
            </div>
            <div className="ruler-ticks">
                {Array.from({ length: 21 }).map((_, i) => <span key={i} className={i % 4 === 0 ? 'major' : ''} style={{ left: (i * 5) + '%' }} />)}
            </div>
            <div className="ruler-labels mono">{[0, 20, 40, 60, 80, 100].map(v => <span key={v} style={{ left: v + '%' }}>{v}</span>)}</div>
            <div className="ruler-needle" style={{ left: (on ? score : 0) + '%' }}><i /></div>
        </div>
    );
};

const GradeStrip = ({ grade }) => (
    <div className="grades rv" style={{ '--i': 4 }}>
        <span className="t-eyebrow">Health<br />grade</span>
        <div className="grades-row">
            {['A', 'B', 'C', 'D', 'E'].map(g => (
                <span key={g} className={'grade' + (g === grade ? ' is-on' : '')} style={g === grade ? { background: GRADE_COLOR[g][0], color: GRADE_COLOR[g][1] } : null}>{g}</span>
            ))}
        </div>
    </div>
);

const ProfileAlert = ({ warning, allergens, profile }) => {
    const hasAllergens = allergens && allergens.length > 0;
    if (!warning && !hasAllergens) return null;
    return (
        <div className="palert rv" style={{ '--i': 6 }}>
            <div className="palert-mark"><Icon name="alert" className="w-5 h-5" strokeWidth={2.25} /></div>
            <div className="min-w-0">
                <div className="palert-k">{hasAllergens ? 'Allergy alert · your profile' : mentionsProfile(warning, profile) ? 'Conflicts with your profile' : 'Health alert'}</div>
                {warning && <p>{warning}</p>}
                {hasAllergens && (
                    <div className="flex flex-wrap gap-2 mt-3">
                        {allergens.map(a => <span key={a} className="palert-chip">{a}</span>)}
                    </div>
                )}
            </div>
        </div>
    );
};

const DeepCTA = ({ data, mode, onDeep }) => {
    if (!data.needsAI || !onDeep) return null;
    const unknown = (data.ingredients || []).filter(i => i.status === 'Unknown').length;
    const text = mode === TABS.MEDS
        ? 'The offline check covers ' + MED_INTERACTIONS.length + ' well-known interaction pairs. A deep AI read checks every combination on your list.'
        : mode === TABS.MENU
            ? 'Offline numbers are typical-recipe estimates. A deep AI read estimates calories, macros and allergens dish by dish.'
            : unknown + ' ingredient' + (unknown === 1 ? " isn't" : "s aren't") + ' in the offline index. A deep AI read rates ' + (unknown === 1 ? 'it' : 'them') + ' in context.';
    return (
        <div className="deep rv" style={{ '--i': 7 }}>
            <div className="deep-orb"><Icon name="deep" className="w-6 h-6" /></div>
            <div className="min-w-0 relative z-[1]">
                <div className="deep-k">Second opinion</div>
                <p className="deep-text">{text}</p>
            </div>
            <button className="btn btn-laser" onClick={onDeep}>Run a deep scan<Icon name="arrowR" className="arrow w-5 h-5" strokeWidth={2.25} /></button>
        </div>
    );
};

const IngredientRow = ({ item, forceOpen }) => {
    const [open, setOpen] = useState(!!forceOpen);
    useEffect(() => { if (forceOpen) setOpen(true); }, [forceOpen]);
    const t = item.tier || tierOf(item.status);
    const statusText = t.id === 'unknown' ? 'Unrated' : item.status;
    return (
        <div className={'irow' + (open ? ' is-open' : '')} style={{ '--c': t.color, '--ci': t.ink }}>
            <button className="irow-head" onClick={() => setOpen(!open)} aria-expanded={open}>
                <span className="irow-n">{pad2((item.idx || 0) + 1)}</span>
                <span className="irow-name">{displayName(item.name)}</span>
                <span className="irow-tag">
                    <Icon name={t.icon} className="w-3 h-3" strokeWidth={2.75} />
                    <span className="hidden sm:inline">{statusText}</span>
                    <span className="sm:hidden">{t.label}</span>
                </span>
                <Icon name="chevron" className="irow-chev w-4 h-4" strokeWidth={2.25} />
            </button>
            <div className="irow-body">
                <div>
                    <div className="irow-inner">
                        <p className="irow-reason">{item.reason || 'No detail available for this ingredient yet.'}</p>
                        {item.function && (
                            <div><span className="irow-k">What it does</span><span className="font-semibold text-[14.5px]">{item.function}</span></div>
                        )}
                        {(item.comedogenic || item.endocrineDisruptor) && (
                            <div className="flex flex-wrap gap-2">
                                {item.comedogenic && <span className="flag-chip">Pore-clogging</span>}
                                {item.endocrineDisruptor && <span className="flag-chip">Hormone disruptor</span>}
                            </div>
                        )}
                        {item.limitInfo && (
                            <div className="irow-limit"><Icon name="alert" className="w-4 h-4 flex-none" strokeWidth={2.25} />{item.limitInfo}</div>
                        )}
                        {item.healthySubstitute && (
                            <div className="irow-swap">
                                <Icon name="swap" className="w-4 h-4 flex-none mt-0.5" strokeWidth={2.25} />
                                <span><span className="irow-k" style={{ color: 'inherit', opacity: .7 }}>Swap it for</span>{item.healthySubstitute}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Ingredient map: risk split bar + label-order tiles + filterable detail list
const IngredientBreakdown = ({ ingredients }) => {
    const items = useMemo(() => (ingredients || []).map((it, idx) => Object.assign({}, it, { idx, tier: tierOf(it.status) })), [ingredients]);
    const [filter, setFilter] = useState(null);
    const [selected, setSelected] = useState(null);
    const [hovered, setHovered] = useState(null);
    const listRefs = useRef({});

    if (!items.length) return null;

    const total = items.length;
    const counts = RISK_TIERS.map(t => ({ tier: t, n: items.filter(i => i.tier.id === t.id).length })).filter(c => c.n > 0);

    // Labels list ingredients by quantity, so the first few make up most of the product
    const top = items.slice(0, Math.min(5, total));
    const topBad = top.filter(i => i.tier.id === 'critical' || i.tier.id === 'serious').length;
    const takeaway = topBad === 0
        ? 'None of the top ' + top.length + ' ingredients (the bulk of the product) are rated harmful.'
        : topBad + ' of the top ' + top.length + ' ingredients (the bulk of the product) ' + (topBad === 1 ? 'is' : 'are') + ' rated harmful.';

    const focus = hovered !== null ? items[hovered] : selected !== null ? items[selected] : null;
    const visible = filter ? items.filter(i => i.tier.id === filter) : items;

    const pick = (idx) => {
        setSelected(idx);
        setFilter(null);
        setTimeout(() => {
            const el = listRefs.current[idx];
            if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        }, 80);
    };

    return (
        <div className="space-y-5 min-w-0">
            <div className="imap rv" style={{ '--i': 1 }}>
                <p className="imap-take">{takeaway}</p>
                <div className="split" role="img" aria-label={'Risk split: ' + counts.map(c => c.tier.label + ' ' + c.n + ' of ' + total).join(', ')}>
                    {counts.map((c, k) => {
                        const share = Math.round((c.n / total) * 100);
                        const active = filter === c.tier.id;
                        return (
                            <button
                                key={c.tier.id}
                                onClick={() => setFilter(active ? null : c.tier.id)}
                                title={c.tier.label + ': ' + c.n + ' of ' + total + ' (' + share + '%)'}
                                style={{
                                    flexGrow: c.n, flexBasis: 0, background: c.tier.color, color: c.tier.ink,
                                    opacity: filter && !active ? 0.3 : 1,
                                    boxShadow: active ? '0 0 0 2px var(--card), 0 0 0 4px ' + c.tier.color : 'none',
                                    animationDelay: (350 + k * 110) + 'ms'
                                }}
                            >
                                {c.n / total >= 0.12 ? share + '%' : ''}
                            </button>
                        );
                    })}
                </div>
                <div className="legend">
                    {counts.map(c => {
                        const active = filter === c.tier.id;
                        return (
                            <button key={c.tier.id} aria-pressed={active} onClick={() => setFilter(active ? null : c.tier.id)}>
                                <i style={{ background: c.tier.color }} />
                                <Icon name={c.tier.icon} className="w-3 h-3" strokeWidth={2.5} />
                                {c.tier.label} · {c.n}
                            </button>
                        );
                    })}
                    {filter && <button onClick={() => setFilter(null)} style={{ borderColor: 'transparent', color: 'var(--blue)' }}>Show all</button>}
                </div>

                <div className="tiles-head mono">In label order · biggest quantity first</div>
                <div className="tiles">
                    {items.map(it => {
                        const big = it.idx < 3 && total > 4;
                        const isSel = selected === it.idx;
                        const dim = filter && it.tier.id !== filter;
                        return (
                            <button
                                key={it.idx}
                                onClick={() => pick(it.idx)}
                                onMouseEnter={() => setHovered(it.idx)}
                                onMouseLeave={() => setHovered(null)}
                                onFocus={() => setHovered(it.idx)}
                                onBlur={() => setHovered(null)}
                                aria-label={'#' + (it.idx + 1) + ' ' + it.name + ', ' + it.tier.label}
                                className={'tile' + (big ? ' tile-big' : '') + (isSel ? ' is-sel' : '') + (dim ? ' is-dim' : '')}
                                style={{ '--c': it.tier.color, '--i': Math.min(it.idx, 24), background: hexA(it.tier.color, isSel ? 0.3 : 0.14) }}
                            >
                                <span className="tile-n"><span>{pad2(it.idx + 1)}</span><Icon name={it.tier.icon} className={big ? 'w-4 h-4' : 'w-3 h-3'} strokeWidth={2.5} /></span>
                                {(() => { const nm = big ? displayName(it.name) : shortName(it.name); return <span className={'tile-name capitalize' + (!big && longestWord(nm) > 8 ? ' is-long' : '')} title={displayName(it.name)}>{nm}</span>; })()}
                                {big && <span className="tile-status">{it.tier.id === 'unknown' ? 'Unrated' : it.status}</span>}
                            </button>
                        );
                    })}
                </div>

                <div className="focus">
                    {focus ? (
                        <div className="flex gap-3 items-start">
                            <span className="w-2.5 h-2.5 rounded-full mt-1.5 flex-none" style={{ background: focus.tier.color }} />
                            <div className="min-w-0">
                                <span className="font-extrabold capitalize">#{focus.idx + 1} {displayName(focus.name)}</span>
                                <span className="mono text-[11px] uppercase" style={{ color: 'var(--ink-3)' }}> · {focus.tier.id === 'unknown' ? 'Unrated' : focus.status}</span>
                                <p className="mt-0.5" style={{ color: 'var(--ink-2)' }}>{focus.reason}</p>
                            </div>
                        </div>
                    ) : (
                        <span style={{ color: 'var(--ink-3)' }}>Tap a tile for details. Tap a colour in the bar to filter.</span>
                    )}
                </div>
            </div>

            <div>
                <div className="flex justify-between items-end mb-3 px-1">
                    <span className="t-eyebrow">Every ingredient{filter ? ' · ' + TIER(filter).label : ''}</span>
                    <span className="t-eyebrow">{visible.length} shown</span>
                </div>
                <div className="ilist rv" style={{ '--i': 2 }}>
                    {visible.map(it => (
                        <div key={it.idx} ref={el => { listRefs.current[it.idx] = el; }}>
                            <IngredientRow item={it} forceOpen={selected === it.idx} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const NutritionPanel = ({ flags }) => {
    const notes = Array.from(new Set(flags.map(f => f.note).filter(Boolean)));
    return (
        <div className="nfacts rv" style={{ '--i': 1 }}>
            <div className="nfacts-title">Nutrition flags</div>
            <div className="rule-8" />
            <div className="nfacts-sub mono"><span>Nutrient</span><span>Level</span></div>
            <div className="rule-4" />
            {flags.map((f, i) => (
                <div key={i} className="nfacts-row">
                    <span className="font-bold">{f.nutrient}</span>
                    <span className="nfacts-val">{f.value}<i style={{ background: FLAG_COLOR[f.flag] || FLAG_COLOR.warning }} /></span>
                </div>
            ))}
            <div className="rule-4" />
            {notes.length > 0 && <p className="mono nfacts-note">{notes.join(' ')}</p>}
        </div>
    );
};

// Does a warning name one of the user's conditions or allergies?
const mentionsProfile = (text, profile) => {
    const t = String(text || '').toLowerCase();
    return [].concat((profile && profile.conditions) || [], (profile && profile.allergies) || []).some(x => x && t.indexOf(String(x).toLowerCase()) !== -1);
};

const firstSentence = (s) => { const m = String(s || '').match(/^.*?[.!?](?=\s+[A-Z]|\s*$)/); return (m ? m[0] : String(s || '')).trim(); };

const splitConcern = (c) => {
    const k = c.indexOf(':');
    if (k > 0 && k < 48) return { name: capFirst(c.slice(0, k).toLowerCase()), text: c.slice(k + 1).trim() };
    return { name: '', text: c };
};

const ProsCons = ({ concerns, positives, ingredients }) => (
    <div className="grid sm:grid-cols-2 gap-3">
        {concerns.length > 0 && (
            <div className="pc pc-bad rv" style={{ '--i': 1 }}>
                <div className="pc-h"><span className="pc-ic"><Icon name="minus" className="w-4 h-4" strokeWidth={2.5} /></span>Watch out for</div>
                <ul>{concerns.map((c, i) => {
                    const s = splitConcern(c);
                    const ing = s.name && (ingredients || []).find(x => String(x.name).toLowerCase() === s.name.toLowerCase());
                    return <li key={i}>{s.name && <b>{displayName(s.name)}. </b>}{ing && ing.reason ? firstSentence(ing.reason) : s.text}</li>;
                })}</ul>
            </div>
        )}
        {positives.length > 0 && (
            <div className="pc pc-good rv" style={{ '--i': 2 }}>
                <div className="pc-h"><span className="pc-ic"><Icon name="plus" className="w-4 h-4" strokeWidth={2.5} /></span>The good stuff</div>
                <ul>{positives.map((p, i) => <li key={i}><b>{capFirst(p)}</b></li>)}</ul>
            </div>
        )}
    </div>
);

const SwapCard = ({ text }) => (
    <div className="swap rv" style={{ '--i': 1 }}>
        <div className="t-eyebrow">The swap</div>
        <p className="swap-text">{text}</p>
        <Icon name="swap" className="swap-ic" strokeWidth={1.5} />
    </div>
);

const EmptyNote = ({ icon = 'search', title, text }) => (
    <div className="empty rv" style={{ '--i': 1 }}>
        <div className="empty-ic"><Icon name={icon} className="w-6 h-6" /></div>
        <p className="font-extrabold text-lg">{title}</p>
        {text && <p className="t-body mt-1 max-w-sm mx-auto">{text}</p>}
    </div>
);

// --- Reports ---
const LabelReport = ({ data, mode, profile, onDeep }) => {
    const isSkin = mode === TABS.SKIN || !!data.skinTypeWarning;
    const tier = tierOf(data.overallRating);
    const score = Math.max(0, Math.min(100, Math.round(data.overallScore || 0)));
    const shown = useCountUp(score, 1300, 300);
    const ings = data.ingredients || [];
    const named = data.productName && data.productName !== 'Scanned Product' ? data.productName : null;
    const concerns = data.topConcerns || [];
    const positives = data.positives || [];
    const flags = (!isSkin && data.nutritionFlags) || [];
    let sn = 1;
    const next = () => pad2(++sn);

    const hasNutrition = flags.length > 0;
    const hasGlance = concerns.length > 0 || positives.length > 0;

    return (
        <div className="space-y-12">
            <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] gap-12 lg:gap-16 items-start">
                <div className="space-y-6 min-w-0 report-sticky">
                    <section>
                        <div className="t-eyebrow rv">§ 01 — {named || (isSkin ? 'Skincare report' : 'Food label report')} · {ings.length} ingredients</div>
                        <h1 className="t-display verdict-title"><span className="mask"><span>{VERDICT[tier.id]}</span></span></h1>
                        <div className="score-row">
                            <div className="score-num rv" style={{ '--i': 2 }} aria-label={'Safety score ' + score + ' out of 100'}>
                                <span className="t-mega tnum">{shown}</span>
                                <span className="score-of mono">/100</span>
                            </div>
                            <Sticker text={tier.id === 'critical' ? 'Avoid' : data.overallRating} tier={tier} delay={1250} />
                        </div>
                        <ScoreRuler score={score} />
                        {data.nutriscoreGrade && <GradeStrip grade={data.nutriscoreGrade} />}
                        {data.summary && <p className="summary rv" style={{ '--i': 5 }}>{data.summary}</p>}
                        {data.labelMeta && (
                            <div className="flex flex-wrap gap-2 mt-4 rv" style={{ '--i': 5 }}>
                                {data.labelMeta.bestBefore && <span className="tag mono">Best before: {data.labelMeta.bestBefore}</span>}
                                {data.labelMeta.netContent && <span className="tag mono">Net: {data.labelMeta.netContent}</span>}
                                {data.labelMeta.license && <span className="tag mono">FSSAI: {data.labelMeta.license}</span>}
                            </div>
                        )}
                    </section>
                    <ProfileAlert warning={data.personalizedWarning} allergens={data.allergenAlert} profile={profile} />
                    {isSkin && data.skinTypeWarning && (
                        <div className="note rv" style={{ '--i': 6 }}>
                            <span className="note-ic"><Icon name="skin" className="w-5 h-5" /></span>
                            <div className="min-w-0">
                                <div className="note-k">For {String(profile.skinType || 'your').toLowerCase()} skin</div>
                                <p>{data.skinTypeWarning}</p>
                            </div>
                        </div>
                    )}
                    <DeepCTA data={data} mode={mode} onDeep={onDeep} />
                </div>

                <div className="min-w-0">
                    <Section n={next()} title="Ingredient map" aside={ings.length + ' items'}>
                        {ings.length ? <IngredientBreakdown ingredients={ings} /> : (
                            <EmptyNote title="No ingredients recognised." text="Try a sharper photo of the ingredient list, or paste the text in." />
                        )}
                    </Section>
                </div>
            </div>

            {(hasNutrition || hasGlance) && (
                <div className={hasNutrition && hasGlance ? 'grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-10 lg:gap-14 items-start' : ''}>
                    {hasNutrition && (
                        <Section n={next()} title="Nutrition"><NutritionPanel flags={flags} /></Section>
                    )}
                    {hasGlance && (
                        <Section n={next()} title="At a glance"><ProsCons concerns={concerns} positives={positives} ingredients={ings} /></Section>
                    )}
                </div>
            )}
            {data.overallSubstituteSuggestion && <SwapCard text={data.overallSubstituteSuggestion} />}
        </div>
    );
};

const CAPSULE_COLORS = ['var(--blue)', 'var(--laser)', 'var(--serious)', 'var(--warn)', 'var(--ink)'];

const MedsReport = ({ data, onDeep }) => {
    const tier = riskTier(data.overallRisk);
    const inter = (data.interactions || []).slice().sort((a, b) => SEVERITIES.indexOf(b.severity) - SEVERITIES.indexOf(a.severity));
    const meds = data.medicines || [];
    return (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] gap-12 lg:gap-16 items-start">
            <div className="space-y-6 min-w-0 report-sticky">
                <section>
                    <div className="t-eyebrow rv">§ 01 — {meds.length} medicine{meds.length === 1 ? '' : 's'} · {inter.length} interaction{inter.length === 1 ? '' : 's'}</div>
                    <h1 className="t-display verdict-title"><span className="mask"><span>{MED_VERDICT[tier.id]}</span></span></h1>
                    <div className="mt-8"><Sticker text={data.overallRisk} tier={tier} delay={500} /></div>
                    <div className="capsules">
                        {meds.map((m, i) => (
                            <span key={m + i} className="capsule" style={{ animationDelay: (300 + i * 90) + 'ms' }}>
                                <i style={{ background: CAPSULE_COLORS[i % CAPSULE_COLORS.length] }} /><span>{m}</span>
                            </span>
                        ))}
                    </div>
                    {data.generalAdvice && <p className="summary rv" style={{ '--i': 4 }}>{data.generalAdvice}</p>}
                </section>
                <DeepCTA data={data} mode={TABS.MEDS} onDeep={onDeep} />
            </div>
            <div className="space-y-8 min-w-0">
                <Section n="02" title="Interactions" aside={inter.length + ' found'}>
                    {inter.length ? inter.map((it, i) => {
                        const level = SEVERITIES.indexOf(it.severity);
                        return (
                            <article key={i} className="icard rv" style={{ '--i': i + 1 }}>
                                <div className="icard-head">
                                    <div className="icard-pair">
                                        <span>{it.drug1}</span>
                                        <span className="icard-x"><Icon name="swap" className="w-4 h-4" strokeWidth={2.25} /></span>
                                        <span>{it.drug2}</span>
                                    </div>
                                    <span className="sev-tag" style={{ background: SEV_COLOR[it.severity], color: SEV_INK[it.severity] }}>{it.severity}</span>
                                </div>
                                <div className="sevmeter" role="img" aria-label={'Severity ' + it.severity + ', level ' + (level + 1) + ' of 5'}>
                                    {SEVERITIES.map((s, k) => (
                                        <span key={s} className={k <= level ? 'on' : ''} style={k <= level ? { background: SEV_COLOR[it.severity], animationDelay: (400 + i * 70 + k * 90) + 'ms' } : null} />
                                    ))}
                                </div>
                                <div className="sevmeter-labels mono"><span>None</span><span>Contraindicated</span></div>
                                {it.effect && <p className="icard-effect">{it.effect}</p>}
                                {it.recommendation && (
                                    <div className="icard-do"><span className="t-eyebrow block mb-1" style={{ color: 'var(--blue-2)' }}>What to do</span>{it.recommendation}</div>
                                )}
                            </article>
                        );
                    }) : (
                        <EmptyNote icon="check" title="No known clashes in the offline set."
                            text={onDeep ? 'A deep scan checks every combination on your list.' : 'That covers the ' + MED_INTERACTIONS.length + ' well-known pairs SafeLens checks offline.'} />
                    )}
                </Section>
                {data.disclaimer && <p className="disclaimer mono rv" style={{ '--i': 3 }}>{data.disclaimer}</p>}
            </div>
        </div>
    );
};

const MenuReport = ({ data, onDeep }) => {
    const dishes = data.dishes || [];
    const goodCount = dishes.filter(d => d.suitable).length;
    const nGood = useCountUp(goodCount, 1000, 300);
    const nSkip = useCountUp(dishes.length - goodCount, 1000, 450);
    return (
        <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)] gap-12 lg:gap-16 items-start">
            <div className="space-y-6 min-w-0 report-sticky">
                <section>
                    <div className="t-eyebrow rv">§ 01 — {dishes.length} dishes read</div>
                    <h1 className="t-display verdict-title"><span className="mask"><span>Menu, decoded.</span></span></h1>
                    <div className="menu-stats rv" style={{ '--i': 2 }}>
                        <div><b className="tnum">{nGood}</b><span><i style={{ background: 'var(--good)' }} />Good picks</span></div>
                        <div><b className="tnum">{nSkip}</b><span><i style={{ background: 'var(--crit)' }} />Better to skip</span></div>
                    </div>
                    {data.generalAdvice && <p className="summary rv" style={{ '--i': 3 }}>{data.generalAdvice}</p>}
                </section>
                {((data.topPicks || []).length > 0 || (data.avoid || []).length > 0) && (
                    <div className="picks rv" style={{ '--i': 4 }}>
                        {(data.topPicks || []).length > 0 && (
                            <div className="pick">
                                <div className="pc-h" style={{ marginBottom: 0 }}><span className="pc-ic" style={{ background: 'var(--good)' }}><Icon name="check" className="w-4 h-4" strokeWidth={2.5} /></span>Order this</div>
                                <ol>{data.topPicks.map((p, i) => <li key={i}>{p}</li>)}</ol>
                            </div>
                        )}
                        {(data.avoid || []).length > 0 && (
                            <div className="pick">
                                <div className="pc-h" style={{ marginBottom: 0 }}><span className="pc-ic" style={{ background: 'var(--crit)' }}><Icon name="x" className="w-4 h-4" strokeWidth={2.5} /></span>Skip this</div>
                                <ol>{data.avoid.map((p, i) => <li key={i}>{p}</li>)}</ol>
                            </div>
                        )}
                    </div>
                )}
                <DeepCTA data={data} mode={TABS.MENU} onDeep={onDeep} />
            </div>
            <div className="min-w-0">
                <Section n="02" title="The menu" aside="Estimates per serving">
                    <div className="menucard rv" style={{ '--i': 1 }}>
                        {dishes.map((d, i) => {
                            const st = scoreTier(d.healthScore);
                            const m = d.macros || {};
                            return (
                                <div key={i} className="dish">
                                    <div className="dish-line">
                                        <span className="dish-name">{d.name}</span>
                                        <span className="dish-dots" />
                                        <span className="dish-kcal mono">{d.estimatedCalories ? d.estimatedCalories + ' kcal' : '—'}</span>
                                    </div>
                                    <div className="dish-meta">
                                        <span className="dish-verdict" style={{ background: d.suitable ? 'var(--good)' : 'var(--crit)' }}>{d.suitable ? 'Good pick' : 'Skip'}</span>
                                        <span className="flex items-center gap-2">
                                            <span className="dish-bar"><i style={{ width: d.healthScore + '%', background: st.color, animationDelay: (300 + i * 80) + 'ms' }} /></span>
                                            <b className="mono">{d.healthScore}</b>
                                        </span>
                                        <span className="mono" style={{ color: 'var(--ink-3)' }}>P {m.protein} · C {m.carbs} · F {m.fat}</span>
                                    </div>
                                    {d.allergens && d.allergens.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-3">{d.allergens.map(a => <span key={a} className="palert-chip" style={{ fontSize: 12 }}>{a}</span>)}</div>
                                    )}
                                    {d.reason && <p className="dish-reason">{d.reason}</p>}
                                    {!d.suitable && d.healthierVersion && (
                                        <p className="dish-swap"><Icon name="swap" className="w-4 h-4 flex-none mt-0.5" strokeWidth={2.25} />{d.healthierVersion}</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </Section>
            </div>
        </div>
    );
};

const ResultPage = ({ data, mode, profile, onBack, onDeep }) => {
    const isLocal = data.needsAI !== undefined;
    return (
        <div className="wrap pt-6 md:pt-10">
            <div className="flex items-center justify-between gap-3 rv">
                <button className="back" onClick={onBack}>
                    <span className="back-ic"><Icon name="arrowL" className="w-[18px] h-[18px]" strokeWidth={2.25} /></span>New scan
                </button>
                <div className="flex gap-2">
                    <span className="tag mono hidden min-[380px]:inline-flex">{modeOf(mode).label}</span>
                    <span className={'tag mono' + (isLocal ? '' : ' tag-blue')}>{isLocal ? 'On-device' : 'Deep AI'}</span>
                </div>
            </div>
            <div className="mt-8 md:mt-12">
                {data.interactions ? <MedsReport data={data} onDeep={onDeep} />
                    : data.dishes ? <MenuReport data={data} onDeep={onDeep} />
                    : <LabelReport data={data} mode={mode} profile={profile} onDeep={onDeep} />}
            </div>
        </div>
    );
};

// --- History ---
const shortDate = (item) => {
    const d = new Date(item.id);
    if (!item.id || isNaN(d)) return item.date || '';
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
};

const badgeOf = (item) => {
    const r = item.result || {};
    if (typeof r.overallScore === 'number') return { value: Math.round(r.overallScore), tier: r.overallRating ? tierOf(r.overallRating) : scoreTier(r.overallScore) };
    if (r.overallRisk) { const t = riskTier(r.overallRisk); return { icon: t.icon, tier: t }; }
    if (r.dishes) {
        const good = r.dishes.filter(d => d.suitable).length;
        const share = r.dishes.length ? good / r.dishes.length : 0;
        return { value: good + '/' + r.dishes.length, small: true, tier: share >= 0.6 ? TIER('good') : share >= 0.3 ? TIER('warning') : TIER('critical') };
    }
    return { icon: 'search', tier: TIER('unknown') };
};

const HistoryPage = ({ history, onOpen, onDelete, onClear, onNav }) => {
    const [filter, setFilter] = useState('all');
    const [confirmClear, setConfirmClear] = useState(false);
    const [removing, setRemoving] = useState({});

    const scored = history.filter(h => h.result && typeof h.result.overallScore === 'number');
    const avg = scored.length ? Math.round(scored.reduce((s, h) => s + h.result.overallScore, 0) / scored.length) : 0;
    const flagged = history.filter(h => { const t = badgeOf(h).tier.id; return t === 'critical' || t === 'serious'; }).length;
    const nTotal = useCountUp(history.length, 900, 250);
    const nAvg = useCountUp(avg, 1100, 350);
    const nFlag = useCountUp(flagged, 900, 450);
    const list = filter === 'all' ? history : history.filter(h => h.type === filter);

    const remove = (id) => {
        setRemoving(r => Object.assign({}, r, { [id]: true }));
        setTimeout(() => onDelete(id), prefersReducedMotion() ? 0 : 300);
    };

    return (
        <div className="wrap pt-10 md:pt-16">
            <div className="t-eyebrow rv">§ History · stored on this device</div>
            <h1 className="t-display page-title"><span className="mask"><span>Your scans.</span></span></h1>

            {history.length === 0 ? (
                <div className="mt-12 max-w-xl">
                    <div className="empty rv" style={{ '--i': 2, textAlign: 'left', padding: '32px 28px' }}>
                        <LogoMark size={56} />
                        <p className="t-display mt-6" style={{ fontSize: 44 }}>Nothing scanned yet.</p>
                        <p className="t-body mt-3">Every label you check lands here, so you can compare products and revisit a verdict later. Nothing is uploaded.</p>
                        <button className="btn btn-primary mt-7" onClick={() => onNav('scan')}>Scan your first label<Icon name="arrowR" className="arrow w-5 h-5" strokeWidth={2.25} /></button>
                    </div>
                </div>
            ) : (
                <React.Fragment>
                    <div className="stats rv" style={{ '--i': 2 }}>
                        <div className="stat"><b className="tnum">{nTotal}</b><span>Scans</span></div>
                        <div className="stat"><b className="tnum">{scored.length ? nAvg : '—'}</b><span>Avg. score</span></div>
                        <div className="stat"><b className="tnum" style={{ color: flagged ? 'var(--crit)' : undefined }}>{nFlag}</b><span>Flagged</span></div>
                    </div>

                    <div className="filters rv" style={{ '--i': 3 }}>
                        {[{ id: 'all', label: 'All' }].concat(MODES).map(f => {
                            const n = f.id === 'all' ? history.length : history.filter(h => h.type === f.id).length;
                            if (f.id !== 'all' && !n) return null;
                            return (
                                <button key={f.id} className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                                    {f.label}<span className="mono">{n}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="hlist">
                        {list.map((item, i) => {
                            const b = badgeOf(item);
                            const local = item.result && item.result.needsAI !== undefined;
                            const title = item.title || scanTitle(item.result, item.input) || item.productName;
                            return (
                                <div key={item.id || i} className={'hrow rv' + (removing[item.id] ? ' is-removing' : '')} style={{ '--i': Math.min(i, 10) + 4 }}>
                                    <button className="hrow-main" onClick={() => onOpen(item)}>
                                        <span className="hbadge" style={{ background: b.tier.color, color: b.tier.ink, fontSize: b.small ? 22 : undefined }}>
                                            {b.icon ? <Icon name={b.icon} className="w-6 h-6" strokeWidth={2.25} /> : b.value}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="hrow-title">{title}</span>
                                            <span className="hrow-meta mono">{modeOf(item.type).label} · <span className="whitespace-nowrap">{shortDate(item)}</span>{local ? '' : ' · Deep AI'}</span>
                                        </span>
                                        <Icon name="arrowR" className="hrow-arrow w-5 h-5" strokeWidth={2} />
                                    </button>
                                    <button className="hrow-del" onClick={() => remove(item.id)} aria-label={'Delete scan: ' + title}>
                                        <Icon name="trash" className="w-[18px] h-[18px]" />
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-end gap-3 mt-6 rv" style={{ '--i': 6 }}>
                        {confirmClear ? (
                            <React.Fragment>
                                <span className="t-body text-sm">Delete all {history.length} scans?</span>
                                <button className="btn btn-ghost" onClick={() => setConfirmClear(false)}>Keep</button>
                                <button className="btn btn-ink" style={{ height: 48, fontSize: 15, padding: '0 20px', background: 'var(--crit)', color: '#fff' }} onClick={() => { onClear(); setConfirmClear(false); }}>Delete all</button>
                            </React.Fragment>
                        ) : (
                            <button className="btn btn-ghost" onClick={() => setConfirmClear(true)}><Icon name="trash" className="w-4 h-4" />Clear history</button>
                        )}
                    </div>
                </React.Fragment>
            )}
        </div>
    );
};

// --- Profile ---
const Barcode = ({ seed }) => {
    let h = hashStr(seed || 'safelens') || 1;
    const bars = [];
    let x = 0;
    for (let i = 0; i < 44; i++) {
        h = (Math.imul(h, 1103515245) + 12345) >>> 0;
        const w = 1 + ((h >>> 27) % 3);
        if (i % 2 === 0) bars.push(<rect key={i} x={x} y="0" width={w} height="40" />);
        x += w;
    }
    return <svg viewBox={'0 0 ' + x + ' 40'} preserveAspectRatio="none" className="barcode" aria-hidden="true">{bars}</svg>;
};

const HealthCard = ({ profile }) => {
    const name = (profile.name || '').trim() || 'Your name';
    const list = (arr) => (arr && arr.length ? arr.join(', ') : 'None');
    return (
        <div className="hcard rv" style={{ '--i': 2 }}>
            <div className="hcard-top mono"><span>SafeLens · Health ID</span><span>No. {String(hashStr(name) % 100000).padStart(5, '0')}</span></div>
            <div className="hcard-name">
                <span className="hcard-mono">{initialOf(name)}</span>
                <div className="min-w-0">
                    <div className="t-display hcard-title">{name}</div>
                    <div className="hcard-sub mono">{profile.age ? profile.age + ' yrs' : 'Age not set'} · {profile.skinType || 'Normal'} skin</div>
                </div>
            </div>
            <div className="rule-8" />
            <div className="hcrow"><span className="k">Conditions</span><span className="v">{list(profile.conditions)}</span></div>
            <div className="hcrow"><span className="k">Allergies</span><span className="v">{list(profile.allergies)}</span></div>
            <div className="hcrow" style={{ borderBottom: 0 }}><span className="k">Goal</span><span className="v">{profile.goal || '—'}</span></div>
            <div className="rule-4" />
            <div className="hcard-foot">
                <Barcode seed={name + (profile.age || '')} />
                <span className="mono text-[10.5px] text-right uppercase tracking-wide" style={{ color: 'var(--ink-3)' }}>Kept on this<br />device only</span>
            </div>
        </div>
    );
};

const Field = ({ label, aside, children, i }) => (
    <div className="rv" style={{ '--i': i }}>
        <span className="field-label"><span>{label}</span>{aside && <span>{aside}</span>}</span>
        {children}
    </div>
);

const ToggleChip = ({ on, onClick, children, warm }) => (
    <button className={'chip' + (warm ? ' chip-warm' : '')} aria-pressed={on} onClick={onClick}>
        <span className="tick"><Icon name="check" className="w-[15px] h-[15px]" strokeWidth={2.75} /></span>
        {children}
    </button>
);

const SKIN_TYPES = ['Normal', 'Dry', 'Oily', 'Sensitive', 'Combination'];

const ProfilePage = ({ profile, setProfile }) => {
    const [saved, setSaved] = useState(0);
    const [custom, setCustom] = useState('');
    const [backendUrl, setBackendUrlState] = useState(() => getBackendUrl());
    const allergies = profile.allergies || [];
    const conditions = profile.conditions || [];

    const update = (key, val) => { setProfile(p => Object.assign({}, p, { [key]: val })); setSaved(s => s + 1); };
    const toggle = (key, val) => {
        setProfile(p => {
            const l = p[key] || [];
            return Object.assign({}, p, { [key]: l.indexOf(val) !== -1 ? l.filter(x => x !== val) : l.concat([val]) });
        });
        setSaved(s => s + 1);
    };
    const addCustom = () => {
        const v = custom.trim();
        if (!v) return;
        if (!allergies.some(a => a.toLowerCase() === v.toLowerCase())) update('allergies', allergies.concat([capFirst(v)]));
        setCustom('');
    };
    const customAllergies = allergies.filter(a => ALLERGY_PRESETS.indexOf(a) === -1);

    return (
        <div className="wrap pt-10 md:pt-16">
            <div className="t-eyebrow rv">§ Profile · every scan is checked against this</div>
            <h1 className="t-display page-title"><span className="mask"><span>Your health ID.</span></span></h1>
            <p className="page-sub rv" style={{ '--i': 1 }}>Tell SafeLens what your body needs to avoid. It stays in this browser and is never uploaded.</p>

            <div className="grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-12 lg:gap-20 mt-12 items-start">
                <div className="lg:sticky lg:top-28">
                    <HealthCard profile={profile} />
                    <div className="mt-7 h-6">
                        {saved > 0 && <span key={saved} className="saved"><Icon name="check" className="w-4 h-4" strokeWidth={2.5} />Saved on this device</span>}
                    </div>
                </div>

                <div className="space-y-9 min-w-0">
                    <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-3">
                        <Field label="First name" i={3}>
                            <input className="input" value={profile.name} onChange={e => update('name', e.target.value)} placeholder="Your name" autoComplete="given-name" />
                        </Field>
                        <Field label="Age" i={3}>
                            <input className="input tnum" type="number" inputMode="numeric" min="0" max="120" value={profile.age} onChange={e => update('age', e.target.value)} placeholder="—" />
                        </Field>
                    </div>

                    <Field label="Medical conditions" aside={conditions.length + ' selected'} i={4}>
                        <div className="flex flex-wrap gap-2">
                            {CONDITION_PRESETS.map(c => <ToggleChip key={c} on={conditions.indexOf(c) !== -1} onClick={() => toggle('conditions', c)}>{c}</ToggleChip>)}
                        </div>
                    </Field>

                    <Field label="Allergies" aside={allergies.length + ' selected'} i={5}>
                        <div className="flex flex-wrap gap-2">
                            {ALLERGY_PRESETS.map(a => <ToggleChip key={a} warm on={allergies.indexOf(a) !== -1} onClick={() => toggle('allergies', a)}>{a}</ToggleChip>)}
                            {customAllergies.map(a => (
                                <button key={a} className="chip chip-warm" aria-pressed="true" onClick={() => toggle('allergies', a)} aria-label={'Remove ' + a}>
                                    {a}<span className="chip-x"><Icon name="x" className="w-3 h-3" strokeWidth={2.75} /></span>
                                </button>
                            ))}
                        </div>
                        <div className="flex gap-2 mt-3">
                            <input className="input" style={{ height: 48 }} value={custom} onChange={e => setCustom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addCustom(); }} placeholder="Add another, e.g. sesame" />
                            <button className="btn btn-ink flex-none" style={{ height: 48, padding: '0 18px', fontSize: 15 }} onClick={addCustom} disabled={!custom.trim()}>
                                <Icon name="plus" className="w-4 h-4" strokeWidth={2.5} />Add
                            </button>
                        </div>
                    </Field>

                    <Field label="Skin type" i={6}>
                        <div className="flex flex-wrap gap-2">
                            {SKIN_TYPES.map(s => <ToggleChip key={s} on={profile.skinType === s} onClick={() => update('skinType', s)}>{s}</ToggleChip>)}
                        </div>
                    </Field>

                    <Field label="Health goal" i={7}>
                        <input className="input" value={profile.goal} onChange={e => update('goal', e.target.value)} placeholder="e.g. Cut sugar, avoid trans fats" />
                    </Field>

                    <Field label="Language" i={8}>
                        <select className="input" value={profile.language} onChange={e => update('language', e.target.value)}>
                            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                        </select>
                    </Field>

                    {IS_APK_SHELL && (
                        <Field label="Deep AI server URL" aside="For cloud or PC Wi-Fi" i={9}>
                            <input
                                className="input mono"
                                style={{ fontSize: 14 }}
                                value={backendUrl}
                                onChange={e => { setBackendUrlState(e.target.value); setBackendUrl(e.target.value); setSaved(s => s + 1); }}
                                placeholder={APK_DEFAULT_BACKEND}
                            />
                            <p className="hint mono mt-2">Use your deployed Vercel URL (https://...) or your PC's Wi-Fi URL ({APK_DEFAULT_BACKEND}) while running npm start.</p>
                        </Field>
                    )}
                </div>
            </div>
        </div>
    );
};

const Toast = ({ message, onClose }) => (
    <div className="toast" role="alert">
        <span className="toast-mark"><Icon name="alert" className="w-4 h-4" strokeWidth={2.25} /></span>
        <p>{message}</p>
        <button onClick={onClose} aria-label="Dismiss"><Icon name="x" className="w-4 h-4" strokeWidth={2.25} /></button>
    </div>
);

const Footer = () => (
    <footer className="wrap foot">
        <div className="foot-row mono">
            <span>SafeLens is educational, not medical advice. Check with a doctor or pharmacist before acting on a result.</span>
            <span>Photos are read on your device.</span>
        </div>
    </footer>
);

// --- App Core Component ---
const SafeLens = () => {
    const [page, setPage] = useState('scan');
    const [navPage, setNavPage] = useState('scan');
    const [mode, setMode] = useState(TABS.FOOD);
    const [profile, setProfile] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('safelens_profile'));
            return saved ? Object.assign({}, DEFAULT_PROFILE, saved) : DEFAULT_PROFILE;
        } catch (_) { return DEFAULT_PROFILE; }
    });
    const [scanHistory, setScanHistory] = useState(() => {
        try { return JSON.parse(localStorage.getItem('safelens_history')) || []; } catch (_) { return []; }
    });
    const [drafts, setDrafts] = useState({ [TABS.FOOD]: '', [TABS.SKIN]: '', [TABS.MEDS]: '', [TABS.MENU]: '' });
    const [analysis, setAnalysis] = useState(null);
    const [analysisMode, setAnalysisMode] = useState(TABS.FOOD);
    const [resultId, setResultId] = useState(0);
    const [lastInputData, setLastInputData] = useState('');
    const [overlay, setOverlay] = useState(null);
    const [error, setError] = useState(null);
    const [leaving, setLeaving] = useState(false);

    const runRef = useRef(0);          // id of the newest scan; stale async results are ignored
    const skipRef = useRef(null);      // resolves the "reading" pause early
    const navTimer = useRef(null);
    const profileRef = useRef(profile);
    profileRef.current = profile;

    useEffect(() => { localStorage.setItem('safelens_profile', JSON.stringify(profile)); }, [profile]);
    useEffect(() => {
        try { localStorage.setItem('safelens_history', JSON.stringify(scanHistory)); }
        catch (_) { /* storage full: keep the in-memory history */ }
    }, [scanHistory]);

    // Page change: fade the old page out, then swap and let the new page animate in
    const transition = (fn) => {
        clearTimeout(navTimer.current);
        if (prefersReducedMotion()) { fn(); window.scrollTo(0, 0); return; }
        setLeaving(true);
        navTimer.current = setTimeout(() => { fn(); setLeaving(false); window.scrollTo(0, 0); }, 170);
    };

    const nav = (target) => {
        setNavPage(target);
        if (target === page && !(target === 'scan' && analysis)) return;
        transition(() => { setPage(target); setAnalysis(null); setError(null); });
    };

    const closeOverlay = (run) => {
        setOverlay(o => o ? Object.assign({}, o, { closing: true }) : o);
        setTimeout(() => setOverlay(o => (o && o.closing && o.run === run) ? null : o), prefersReducedMotion() ? 0 : 480);
    };

    const commitResult = (result, m, text) => {
        setAnalysis(result);
        setAnalysisMode(m);
        setLastInputData(text);
        setResultId(n => n + 1);
        setPage('scan');
        setNavPage('scan');
        setScanHistory(prev => [{
            id: Date.now(),
            date: new Date().toLocaleString(),
            type: m,
            result,
            input: String(text || '').slice(0, 6000),
            title: scanTitle(result, text),
            productName: result.productName || result.overallRisk || 'Local Analysis'
        }].concat(prev).slice(0, 50));
        window.scrollTo(0, 0);
    };

    // --- Analysis pipeline: offline engine first, with a short "reading" moment that shows its work ---
    const runAnalysis = async (inputData, opts) => {
        opts = opts || {};
        const m = opts.mode || mode;
        if (!inputData || !inputData.trim()) {
            setError('Add an ingredient list or scan a label first.');
            return;
        }
        const run = opts.run || ++runRef.current;
        setError(null);

        let result;
        try {
            result = runOfflineAnalysis(inputData, m, profileRef.current);
            if (opts.labelMeta) result.labelMeta = opts.labelMeta;
            const hasUnknowns = !!(result.ingredients && result.ingredients.some(i => i.status === 'Unknown'));
            result.needsAI = hasUnknowns || m === TABS.MEDS || m === TABS.MENU;
        } catch (err) {
            console.error('Analysis Error:', err);
            setOverlay(null);
            setError(err.message || 'Analysis failed. Please check your text and try again.');
            return;
        }

        if (!prefersReducedMotion()) {
            const count = (result.ingredients || result.medicines || result.dishes || []).length;
            setOverlay({ run, phase: 'reading', mode: m, text: inputData, marks: buildMarks(result), fromImage: !!opts.fromImage, count });
            let skip = null;
            await new Promise(resolve => {
                const t = setTimeout(resolve, 1550);
                skip = () => { clearTimeout(t); resolve(); };
                skipRef.current = skip;
            });
            if (skipRef.current === skip) skipRef.current = null;
            if (run !== runRef.current) return;
        }
        commitResult(result, m, inputData);
        closeOverlay(run);
    };

    // Shared image -> OCR -> analysis pipeline used by every mode
    const scanImage = async (imageSrc) => {
        const m = mode;
        const run = ++runRef.current;
        setError(null);
        setOverlay({ run, phase: 'ocr', mode: m, image: imageSrc, progress: 0, status: 'Starting OCR engine' });
        try {
            const langCode = (profileRef.current && profileRef.current.language) || 'en';
            const onOcrProgress = (status, progress) => {
                if (run === runRef.current) setOverlay(o => (o && o.run === run && o.phase === 'ocr') ? Object.assign({}, o, { status, progress }) : o);
            };
            let ocrResult = await performOCR(imageSrc, onOcrProgress, langCode, false);
            if (run !== runRef.current) return;
            let rawText;
            try {
                rawText = validateLabelImageText(ocrResult, m);
            } catch (valErr) {
                // Retry once with expanded multi-language OCR (French/Spanish/German + user language) if initial pass failed
                let multiResult = null;
                try { multiResult = await performOCR(imageSrc, onOcrProgress, langCode, true); } catch (_) {}
                if (run !== runRef.current) return;
                if (!multiResult) throw valErr;
                rawText = validateLabelImageText(multiResult, m);
            }
            const labelMeta = extractLabelMeta(rawText);
            const text = cleanScannedLabel(rawText, m);
            // Keep only the relevant extracted ingredients/process text so boilerplate/addresses are excluded
            setDrafts(d => Object.assign({}, d, { [m]: text }));
            await runAnalysis(text, { run, mode: m, fromImage: true, labelMeta });
        } catch (err) {
            if (run !== runRef.current) return;
            setOverlay(null);
            setError(err.message || 'Image scan failed.');
        }
    };

    const runDeepAnalysis = async () => {
        const text = lastInputData;
        const m = analysisMode;
        if (!text || !text.trim()) return;
        const run = ++runRef.current;
        setError(null);
        setOverlay({ run, phase: 'deep', mode: m, text, marks: buildMarks(analysis) });
        try {
            const result = await callDeepAI(m, text, profileRef.current);
            if (run !== runRef.current) return;
            if (analysis && analysis.labelMeta) result.labelMeta = analysis.labelMeta;
            commitResult(result, m, text);
            closeOverlay(run);
        } catch (err) {
            if (run !== runRef.current) return;
            console.error('Deep Analysis Failure:', err);
            setOverlay(null);
            setError(err.message || 'Deep AI analysis failed. Your offline result is still shown.');
        }
    };

    const cancelOverlay = () => {
        if (skipRef.current) { skipRef.current(); return; }   // "Skip" during the reading moment
        const run = ++runRef.current;                          // "Cancel" during OCR / deep scan
        setOverlay(o => o ? Object.assign({}, o, { run }) : o);
        closeOverlay(run);
    };

    const openHistoryItem = (item) => {
        setNavPage('scan');
        transition(() => {
            const m = MODE_COPY[item.type] ? item.type : TABS.FOOD;
            setMode(m);
            setAnalysis(item.result);
            setAnalysisMode(m);
            setLastInputData(item.input || '');
            setResultId(n => n + 1);
            setPage('scan');
        });
    };

    const changeMode = (m) => { setMode(m); setError(null); };
    const viewKey = page + (page === 'scan' && analysis ? ':r' + resultId : '');

    return (
        <div className="app">
            <Masthead page={navPage} onNav={nav} profile={profile} historyCount={scanHistory.length} />

            <main className={'main' + (leaving ? ' is-leaving' : '')}>
                <div key={viewKey}>
                    {page === 'scan' && !analysis && (
                        <ScanPage
                            mode={mode}
                            onMode={changeMode}
                            profile={profile}
                            draft={drafts[mode] || ''}
                            setDraft={(v) => setDrafts(d => Object.assign({}, d, { [mode]: v }))}
                            onAnalyze={(text) => runAnalysis(text)}
                            onImage={scanImage}
                            onNav={nav}
                            onError={setError}
                        />
                    )}
                    {page === 'scan' && analysis && (
                        <ResultPage
                            data={analysis}
                            mode={analysisMode}
                            profile={profile}
                            onBack={() => transition(() => setAnalysis(null))}
                            onDeep={lastInputData ? runDeepAnalysis : null}
                        />
                    )}
                    {page === 'history' && (
                        <HistoryPage
                            history={scanHistory}
                            onOpen={openHistoryItem}
                            onDelete={(id) => setScanHistory(prev => prev.filter(item => item.id !== id))}
                            onClear={() => setScanHistory([])}
                            onNav={nav}
                        />
                    )}
                    {page === 'profile' && <ProfilePage profile={profile} setProfile={setProfile} />}
                </div>
                <Footer />
            </main>

            <Dock page={navPage} onNav={nav} />
            {error && <Toast key={error} message={error} onClose={() => setError(null)} />}
            {overlay && <ScanOverlay state={overlay} onCancel={cancelOverlay} />}
        </div>
    );
};

// Render the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<SafeLens />);
