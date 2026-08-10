'use strict';

// Simple keyword-based categorization. This is intentionally deterministic and explainable.
// Returns { categoryName, confidence, matchedKeywords }

const DEFAULT_KEYWORDS = {
  Food: ['restaurant', 'cafe', 'coffee', 'pizza', 'burger', 'groceries', 'grocery', 'meal', 'swiggy', 'zomato'],
  Transport: ['uber', 'ola', 'taxi', 'bus', 'train', 'metro', 'fuel', 'petrol', 'diesel', 'parking'],
  Housing: ['rent', 'mortgage', 'landlord', 'apartment'],
  Utilities: ['electric', 'electricity', 'water', 'gas', 'internet', 'wifi', 'mobile', 'phone', 'broadband'],
  Entertainment: ['movie', 'netflix', 'spotify', 'concert', 'game', 'gaming'],
  Health: ['pharmacy', 'doctor', 'hospital', 'medicine', 'gym'],
  Shopping: ['amazon', 'flipkart', 'mall', 'clothes', 'shopping', 'store'],
};

function normalize(text) {
  return String(text || '').toLowerCase();
}

function categorizeText(text, keywordsByCategory = DEFAULT_KEYWORDS) {
  const normalized = normalize(text);
  const scores = Object.entries(keywordsByCategory).map(([category, keywords]) => {
    const matched = keywords.filter((k) => normalized.includes(k));
    return { category, matched, score: matched.length };
  });

  scores.sort((a, b) => b.score - a.score);
  const best = scores[0];
  if (!best || best.score === 0) {
    return { categoryName: 'Other', confidence: 0.2, matchedKeywords: [] };
  }

  // Confidence heuristic: more matches => higher confidence, capped.
  const confidence = Math.min(0.95, 0.5 + best.score * 0.15);
  return { categoryName: best.category, confidence, matchedKeywords: best.matched };
}

module.exports = { categorizeText, DEFAULT_KEYWORDS };
