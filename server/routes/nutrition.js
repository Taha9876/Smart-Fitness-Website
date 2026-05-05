const express = require('express');
const router = express.Router();
const { searchLocalFoods } = require('./foods_db');

// Using Open Food Facts API - completely FREE, no API key needed
const BASE_URL = 'https://world.openfoodfacts.org';

// Helper: fetch from Open Food Facts. Returns { results } or { error }.
async function searchOpenFoodFacts(q) {
  try {
    // NOTE: Do NOT add a `fields` parameter here. Open Food Facts returns a 503 HTML
    // page for common queries (e.g. "apple", "banana") when `fields` is used.
    const url = `${BASE_URL}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=15`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const response = await fetch(url, {
      headers: { 'User-Agent': 'HealthTrack/1.0 (healthtrack-app)' },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      return { error: `Open Food Facts unavailable (${response.status})` };
    }

    const data = await response.json();
    const results = (data.products || [])
      .filter(p => p.product_name && p.nutriments)
      .map(p => {
        const n = p.nutriments;
        return {
          id: p.code || Math.random().toString(36).slice(2),
          name: p.product_name,
          brand: p.brands || null,
          image: p.image_small_url || null,
          calories: Math.round(n['energy-kcal_100g'] || n['energy-kcal'] || 0),
          protein: Math.round((n.proteins_100g || n.proteins || 0) * 10) / 10,
          carbs: Math.round((n.carbohydrates_100g || n.carbohydrates || 0) * 10) / 10,
          fat: Math.round((n.fat_100g || n.fat || 0) * 10) / 10,
          fiber: Math.round((n.fiber_100g || n.fiber || 0) * 10) / 10,
          servingNote: 'Per 100g',
          source: 'openfoodfacts',
        };
      })
      .filter(p => p.calories > 0); // skip products with no kcal data
    return { results };
  } catch (err) {
    return { error: err.message || 'Network error' };
  }
}

// GET /api/nutrition/search?q=chicken breast
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: 'Query parameter "q" is required' });

    // 1) Always check the local generic foods DB first (instant, reliable)
    const localResults = searchLocalFoods(q, 8);

    // 2) Also try Open Food Facts in parallel for branded products
    const offResult = await searchOpenFoodFacts(q);
    const remoteResults = offResult.results || [];

    // Merge: local foods first (better for fitness tracking), then branded
    const seen = new Set(localResults.map(r => r.name.toLowerCase()));
    const combined = [
      ...localResults,
      ...remoteResults.filter(r => !seen.has((r.name || '').toLowerCase())).slice(0, 10),
    ];

    if (combined.length === 0) {
      return res.json({
        results: [],
        total: 0,
        message: offResult.error
          ? 'No local match and food database is unavailable. Try a different term or enter values manually.'
          : 'No foods found. Try a different term or enter values manually.',
      });
    }

    res.json({ results: combined, total: combined.length });
  } catch (err) {
    console.error('Nutrition search error:', err);
    res.status(500).json({ error: 'Failed to search foods', details: err.message });
  }
});

// GET /api/nutrition/barcode/:code - Lookup by barcode
router.get('/barcode/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const url = `${BASE_URL}/api/v2/product/${code}?fields=product_name,brands,nutriments,image_small_url,serving_size`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'HealthTrack/1.0 (healthtrack-app)' },
    });
    const data = await response.json();

    if (data.status !== 1 || !data.product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const p = data.product;
    const n = p.nutriments || {};
    res.json({
      name: p.product_name,
      brand: p.brands || null,
      image: p.image_small_url || null,
      servingSize: p.serving_size || '100g',
      calories: Math.round(n['energy-kcal_100g'] || 0),
      protein: Math.round(n.proteins_100g || 0),
      carbs: Math.round(n.carbohydrates_100g || 0),
      fat: Math.round(n.fat_100g || 0),
      fiber: Math.round(n.fiber_100g || 0),
      sugar: Math.round(n.sugars_100g || 0),
      sodium: Math.round(n.sodium_100g || 0),
    });
  } catch (err) {
    console.error('Barcode lookup error:', err);
    res.status(500).json({ error: 'Failed to lookup barcode', details: err.message });
  }
});

module.exports = router;
