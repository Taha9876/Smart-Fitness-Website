// Built-in generic foods database with nutrition per 100g.
// Sourced from common USDA reference values. Used as a fast, reliable
// primary source before falling back to Open Food Facts.
// All values are per 100 grams.

const FOODS = [
  // Fruits
  { name: 'Apple', aliases: ['apple', 'apples'], calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4 },
  { name: 'Banana', aliases: ['banana', 'bananas'], calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6 },
  { name: 'Orange', aliases: ['orange', 'oranges'], calories: 47, protein: 0.9, carbs: 12, fat: 0.1, fiber: 2.4 },
  { name: 'Strawberries', aliases: ['strawberry', 'strawberries'], calories: 32, protein: 0.7, carbs: 8, fat: 0.3, fiber: 2 },
  { name: 'Blueberries', aliases: ['blueberry', 'blueberries'], calories: 57, protein: 0.7, carbs: 14, fat: 0.3, fiber: 2.4 },
  { name: 'Grapes', aliases: ['grape', 'grapes'], calories: 69, protein: 0.7, carbs: 18, fat: 0.2, fiber: 0.9 },
  { name: 'Mango', aliases: ['mango', 'mangoes'], calories: 60, protein: 0.8, carbs: 15, fat: 0.4, fiber: 1.6 },
  { name: 'Pineapple', aliases: ['pineapple'], calories: 50, protein: 0.5, carbs: 13, fat: 0.1, fiber: 1.4 },
  { name: 'Watermelon', aliases: ['watermelon'], calories: 30, protein: 0.6, carbs: 8, fat: 0.2, fiber: 0.4 },
  { name: 'Pear', aliases: ['pear', 'pears'], calories: 57, protein: 0.4, carbs: 15, fat: 0.1, fiber: 3.1 },
  { name: 'Peach', aliases: ['peach', 'peaches'], calories: 39, protein: 0.9, carbs: 10, fat: 0.3, fiber: 1.5 },
  { name: 'Avocado', aliases: ['avocado'], calories: 160, protein: 2, carbs: 9, fat: 15, fiber: 7 },
  { name: 'Kiwi', aliases: ['kiwi'], calories: 61, protein: 1.1, carbs: 15, fat: 0.5, fiber: 3 },
  { name: 'Lemon', aliases: ['lemon'], calories: 29, protein: 1.1, carbs: 9, fat: 0.3, fiber: 2.8 },
  { name: 'Pomegranate', aliases: ['pomegranate'], calories: 83, protein: 1.7, carbs: 19, fat: 1.2, fiber: 4 },
  { name: 'Dates', aliases: ['date', 'dates'], calories: 277, protein: 1.8, carbs: 75, fat: 0.2, fiber: 6.7 },

  // Vegetables
  { name: 'Broccoli', aliases: ['broccoli'], calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6 },
  { name: 'Spinach', aliases: ['spinach'], calories: 23, protein: 2.9, carbs: 4, fat: 0.4, fiber: 2.2 },
  { name: 'Carrot', aliases: ['carrot', 'carrots'], calories: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8 },
  { name: 'Potato', aliases: ['potato', 'potatoes'], calories: 77, protein: 2, carbs: 17, fat: 0.1, fiber: 2.2 },
  { name: 'Sweet Potato', aliases: ['sweet potato', 'sweet potatoes'], calories: 86, protein: 1.6, carbs: 20, fat: 0.1, fiber: 3 },
  { name: 'Tomato', aliases: ['tomato', 'tomatoes'], calories: 18, protein: 0.9, carbs: 4, fat: 0.2, fiber: 1.2 },
  { name: 'Cucumber', aliases: ['cucumber'], calories: 16, protein: 0.7, carbs: 4, fat: 0.1, fiber: 0.5 },
  { name: 'Onion', aliases: ['onion', 'onions'], calories: 40, protein: 1.1, carbs: 9, fat: 0.1, fiber: 1.7 },
  { name: 'Garlic', aliases: ['garlic'], calories: 149, protein: 6.4, carbs: 33, fat: 0.5, fiber: 2.1 },
  { name: 'Bell Pepper', aliases: ['bell pepper', 'capsicum', 'pepper'], calories: 31, protein: 1, carbs: 6, fat: 0.3, fiber: 2.1 },
  { name: 'Lettuce', aliases: ['lettuce'], calories: 15, protein: 1.4, carbs: 3, fat: 0.2, fiber: 1.3 },
  { name: 'Cabbage', aliases: ['cabbage'], calories: 25, protein: 1.3, carbs: 6, fat: 0.1, fiber: 2.5 },
  { name: 'Cauliflower', aliases: ['cauliflower'], calories: 25, protein: 1.9, carbs: 5, fat: 0.3, fiber: 2 },
  { name: 'Mushroom', aliases: ['mushroom', 'mushrooms'], calories: 22, protein: 3.1, carbs: 3, fat: 0.3, fiber: 1 },
  { name: 'Corn', aliases: ['corn', 'maize'], calories: 86, protein: 3.3, carbs: 19, fat: 1.4, fiber: 2.7 },
  { name: 'Peas', aliases: ['pea', 'peas'], calories: 81, protein: 5.4, carbs: 14, fat: 0.4, fiber: 5.7 },

  // Proteins - Meat
  { name: 'Chicken Breast (cooked)', aliases: ['chicken', 'chicken breast'], calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  { name: 'Chicken Thigh (cooked)', aliases: ['chicken thigh'], calories: 209, protein: 26, carbs: 0, fat: 11, fiber: 0 },
  { name: 'Beef (lean, cooked)', aliases: ['beef', 'steak'], calories: 250, protein: 26, carbs: 0, fat: 15, fiber: 0 },
  { name: 'Ground Beef (cooked)', aliases: ['ground beef', 'minced beef'], calories: 254, protein: 26, carbs: 0, fat: 17, fiber: 0 },
  { name: 'Pork (cooked)', aliases: ['pork'], calories: 242, protein: 27, carbs: 0, fat: 14, fiber: 0 },
  { name: 'Bacon', aliases: ['bacon'], calories: 541, protein: 37, carbs: 1.4, fat: 42, fiber: 0 },
  { name: 'Lamb (cooked)', aliases: ['lamb', 'mutton'], calories: 294, protein: 25, carbs: 0, fat: 21, fiber: 0 },
  { name: 'Turkey Breast (cooked)', aliases: ['turkey'], calories: 135, protein: 30, carbs: 0, fat: 1, fiber: 0 },

  // Proteins - Fish & Seafood
  { name: 'Salmon (cooked)', aliases: ['salmon'], calories: 208, protein: 22, carbs: 0, fat: 13, fiber: 0 },
  { name: 'Tuna (canned in water)', aliases: ['tuna'], calories: 116, protein: 26, carbs: 0, fat: 1, fiber: 0 },
  { name: 'Shrimp (cooked)', aliases: ['shrimp', 'prawn', 'prawns'], calories: 99, protein: 24, carbs: 0.2, fat: 0.3, fiber: 0 },
  { name: 'Cod (cooked)', aliases: ['cod'], calories: 105, protein: 23, carbs: 0, fat: 0.9, fiber: 0 },
  { name: 'Tilapia (cooked)', aliases: ['tilapia'], calories: 128, protein: 26, carbs: 0, fat: 2.7, fiber: 0 },

  // Proteins - Other
  { name: 'Egg (whole)', aliases: ['egg', 'eggs'], calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0 },
  { name: 'Egg White', aliases: ['egg white', 'egg whites'], calories: 52, protein: 11, carbs: 0.7, fat: 0.2, fiber: 0 },
  { name: 'Tofu', aliases: ['tofu'], calories: 76, protein: 8, carbs: 1.9, fat: 4.8, fiber: 0.3 },
  { name: 'Tempeh', aliases: ['tempeh'], calories: 192, protein: 20, carbs: 7.6, fat: 11, fiber: 0 },
  { name: 'Greek Yogurt (plain)', aliases: ['greek yogurt'], calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0 },

  // Dairy
  { name: 'Milk (whole)', aliases: ['milk', 'whole milk'], calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, fiber: 0 },
  { name: 'Milk (skim)', aliases: ['skim milk', 'skimmed milk'], calories: 34, protein: 3.4, carbs: 5, fat: 0.1, fiber: 0 },
  { name: 'Yogurt (plain)', aliases: ['yogurt', 'yoghurt'], calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0 },
  { name: 'Cheese (cheddar)', aliases: ['cheese', 'cheddar'], calories: 402, protein: 25, carbs: 1.3, fat: 33, fiber: 0 },
  { name: 'Mozzarella', aliases: ['mozzarella'], calories: 280, protein: 28, carbs: 3.1, fat: 17, fiber: 0 },
  { name: 'Cottage Cheese', aliases: ['cottage cheese'], calories: 98, protein: 11, carbs: 3.4, fat: 4.3, fiber: 0 },
  { name: 'Butter', aliases: ['butter'], calories: 717, protein: 0.9, carbs: 0.1, fat: 81, fiber: 0 },
  { name: 'Cream Cheese', aliases: ['cream cheese'], calories: 342, protein: 6, carbs: 4, fat: 34, fiber: 0 },

  // Grains
  { name: 'White Rice (cooked)', aliases: ['rice', 'white rice'], calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4 },
  { name: 'Brown Rice (cooked)', aliases: ['brown rice'], calories: 112, protein: 2.6, carbs: 24, fat: 0.9, fiber: 1.8 },
  { name: 'Pasta (cooked)', aliases: ['pasta', 'spaghetti', 'macaroni'], calories: 131, protein: 5, carbs: 25, fat: 1.1, fiber: 1.8 },
  { name: 'Bread (white)', aliases: ['bread', 'white bread'], calories: 265, protein: 9, carbs: 49, fat: 3.2, fiber: 2.7 },
  { name: 'Whole Wheat Bread', aliases: ['whole wheat bread', 'wheat bread', 'brown bread'], calories: 247, protein: 13, carbs: 41, fat: 3.4, fiber: 7 },
  { name: 'Oats', aliases: ['oat', 'oats', 'oatmeal'], calories: 389, protein: 17, carbs: 66, fat: 7, fiber: 11 },
  { name: 'Quinoa (cooked)', aliases: ['quinoa'], calories: 120, protein: 4.4, carbs: 21, fat: 1.9, fiber: 2.8 },
  { name: 'Cornflakes', aliases: ['cornflakes', 'corn flakes'], calories: 357, protein: 7.5, carbs: 84, fat: 0.4, fiber: 3 },
  { name: 'Tortilla', aliases: ['tortilla'], calories: 218, protein: 5.7, carbs: 45, fat: 2.9, fiber: 3.2 },
  { name: 'Roti / Chapati', aliases: ['roti', 'chapati', 'chapatti'], calories: 297, protein: 11, carbs: 46, fat: 7.4, fiber: 4.9 },
  { name: 'Naan', aliases: ['naan'], calories: 310, protein: 9, carbs: 53, fat: 6, fiber: 2.2 },

  // Legumes
  { name: 'Lentils (cooked)', aliases: ['lentil', 'lentils', 'dal', 'daal'], calories: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 7.9 },
  { name: 'Chickpeas (cooked)', aliases: ['chickpea', 'chickpeas', 'garbanzo'], calories: 164, protein: 8.9, carbs: 27, fat: 2.6, fiber: 7.6 },
  { name: 'Black Beans (cooked)', aliases: ['black beans', 'black bean'], calories: 132, protein: 8.9, carbs: 24, fat: 0.5, fiber: 8.7 },
  { name: 'Kidney Beans (cooked)', aliases: ['kidney beans', 'rajma'], calories: 127, protein: 8.7, carbs: 23, fat: 0.5, fiber: 6.4 },
  { name: 'Soybeans (cooked)', aliases: ['soybeans', 'soybean', 'soya'], calories: 173, protein: 17, carbs: 10, fat: 9, fiber: 6 },
  { name: 'Hummus', aliases: ['hummus'], calories: 166, protein: 8, carbs: 14, fat: 10, fiber: 6 },

  // Nuts & Seeds
  { name: 'Almonds', aliases: ['almond', 'almonds'], calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 13 },
  { name: 'Walnuts', aliases: ['walnut', 'walnuts'], calories: 654, protein: 15, carbs: 14, fat: 65, fiber: 6.7 },
  { name: 'Cashews', aliases: ['cashew', 'cashews'], calories: 553, protein: 18, carbs: 30, fat: 44, fiber: 3.3 },
  { name: 'Peanuts', aliases: ['peanut', 'peanuts'], calories: 567, protein: 26, carbs: 16, fat: 49, fiber: 8.5 },
  { name: 'Peanut Butter', aliases: ['peanut butter'], calories: 588, protein: 25, carbs: 20, fat: 50, fiber: 6 },
  { name: 'Pistachios', aliases: ['pistachio', 'pistachios'], calories: 560, protein: 20, carbs: 28, fat: 45, fiber: 10 },
  { name: 'Chia Seeds', aliases: ['chia', 'chia seeds'], calories: 486, protein: 17, carbs: 42, fat: 31, fiber: 34 },
  { name: 'Flax Seeds', aliases: ['flax', 'flax seeds', 'flaxseed'], calories: 534, protein: 18, carbs: 29, fat: 42, fiber: 27 },
  { name: 'Sunflower Seeds', aliases: ['sunflower seeds'], calories: 584, protein: 21, carbs: 20, fat: 51, fiber: 8.6 },

  // Oils & Fats
  { name: 'Olive Oil', aliases: ['olive oil'], calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0 },
  { name: 'Coconut Oil', aliases: ['coconut oil'], calories: 862, protein: 0, carbs: 0, fat: 100, fiber: 0 },
  { name: 'Vegetable Oil', aliases: ['vegetable oil', 'cooking oil'], calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0 },

  // Sweets & Beverages
  { name: 'Sugar', aliases: ['sugar'], calories: 387, protein: 0, carbs: 100, fat: 0, fiber: 0 },
  { name: 'Honey', aliases: ['honey'], calories: 304, protein: 0.3, carbs: 82, fat: 0, fiber: 0.2 },
  { name: 'Dark Chocolate', aliases: ['dark chocolate'], calories: 546, protein: 4.9, carbs: 61, fat: 31, fiber: 7 },
  { name: 'Milk Chocolate', aliases: ['chocolate', 'milk chocolate'], calories: 535, protein: 7.6, carbs: 59, fat: 30, fiber: 3.4 },
  { name: 'Coffee (black)', aliases: ['coffee'], calories: 2, protein: 0.3, carbs: 0, fat: 0, fiber: 0 },
  { name: 'Tea (plain)', aliases: ['tea'], calories: 1, protein: 0, carbs: 0.3, fat: 0, fiber: 0 },
  { name: 'Orange Juice', aliases: ['orange juice'], calories: 45, protein: 0.7, carbs: 10, fat: 0.2, fiber: 0.2 },
  { name: 'Apple Juice', aliases: ['apple juice'], calories: 46, protein: 0.1, carbs: 11, fat: 0.1, fiber: 0.2 },
  { name: 'Coca-Cola', aliases: ['coke', 'cola', 'coca-cola', 'coca cola'], calories: 42, protein: 0, carbs: 11, fat: 0, fiber: 0 },

  // Snacks / Common Items
  { name: 'Pizza (cheese)', aliases: ['pizza'], calories: 266, protein: 11, carbs: 33, fat: 10, fiber: 2.3 },
  { name: 'Burger (beef)', aliases: ['burger', 'hamburger', 'cheeseburger'], calories: 295, protein: 17, carbs: 24, fat: 14, fiber: 1 },
  { name: 'French Fries', aliases: ['fries', 'french fries', 'chips'], calories: 312, protein: 3.4, carbs: 41, fat: 15, fiber: 3.8 },
  { name: 'Sandwich', aliases: ['sandwich'], calories: 250, protein: 12, carbs: 30, fat: 9, fiber: 2 },
  { name: 'Salad (mixed greens)', aliases: ['salad'], calories: 20, protein: 1.5, carbs: 4, fat: 0.2, fiber: 1.8 },
  { name: 'Ice Cream', aliases: ['ice cream'], calories: 207, protein: 3.5, carbs: 24, fat: 11, fiber: 0.7 },
  { name: 'Donut', aliases: ['donut', 'doughnut'], calories: 452, protein: 4.9, carbs: 51, fat: 25, fiber: 1.5 },
  { name: 'Cookie', aliases: ['cookie', 'cookies', 'biscuit'], calories: 502, protein: 5.7, carbs: 64, fat: 25, fiber: 2 },
  { name: 'Cake (chocolate)', aliases: ['cake'], calories: 371, protein: 5, carbs: 50, fat: 16, fiber: 1.5 },
  { name: 'Popcorn', aliases: ['popcorn'], calories: 387, protein: 13, carbs: 78, fat: 4.5, fiber: 14 },
  { name: 'Potato Chips', aliases: ['potato chips', 'crisps'], calories: 536, protein: 7, carbs: 53, fat: 35, fiber: 4.8 },

  // South Asian common items
  { name: 'Biryani (chicken)', aliases: ['biryani'], calories: 200, protein: 9, carbs: 26, fat: 7, fiber: 1 },
  { name: 'Samosa', aliases: ['samosa'], calories: 308, protein: 5, carbs: 32, fat: 18, fiber: 2 },
  { name: 'Paneer', aliases: ['paneer'], calories: 265, protein: 18, carbs: 1.2, fat: 21, fiber: 0 },
  { name: 'Curd / Plain Yogurt', aliases: ['curd', 'dahi'], calories: 60, protein: 3.1, carbs: 4.7, fat: 3.3, fiber: 0 },
];

/**
 * Search the local foods database. Returns items whose name or any alias
 * matches the query (case-insensitive). Exact alias matches rank highest,
 * then prefix matches, then substring matches.
 */
function searchLocalFoods(query, limit = 8) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored = FOODS.map(food => {
    const allTerms = [food.name.toLowerCase(), ...food.aliases.map(a => a.toLowerCase())];
    let score = 0;
    for (const term of allTerms) {
      if (term === q) { score = Math.max(score, 100); }
      else if (term.startsWith(q)) { score = Math.max(score, 50); }
      else if (term.includes(q)) { score = Math.max(score, 20); }
      else if (q.includes(term) && term.length > 2) { score = Math.max(score, 10); }
    }
    return { food, score };
  }).filter(x => x.score > 0);

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ food }) => ({
    id: 'local-' + food.name.toLowerCase().replace(/\s+/g, '-'),
    name: food.name,
    brand: 'Generic',
    image: null,
    calories: food.calories,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
    fiber: food.fiber,
    servingNote: 'Per 100g',
    source: 'local',
  }));
}

module.exports = { FOODS, searchLocalFoods };
