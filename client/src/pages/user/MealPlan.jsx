import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { apiGet } from '../../lib/api';
import Header from '../../components/Header';
import StatCard from '../../components/StatCard';
import { UtensilsCrossed, Flame, Apple, Plus, X, Trash2, Search, Scale } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#6366f1', '#f59e0b', '#ec4899'];

export default function MealPlan() {
  const { user, profile } = useAuth();
  const [meals, setMeals] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ meal_time: 'Breakfast', name: '', calories: '', protein: '', carbs: '', fat: '', quantity: '100' });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [searchError, setSearchError] = useState('');
  // Stores the per-100g nutrition of the selected food from API
  const [per100g, setPer100g] = useState(null);
  const searchTimeout = useRef(null);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!user) return;
    fetchMeals();

    const channel = supabase
      .channel('meals_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'meals', filter: `user_id=eq.${user.id}` }, () => {
        fetchMeals();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchMeals = async () => {
    const { data } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .order('created_at', { ascending: true });
    setMeals(data || []);
    setLoading(false);
  };

  // When per100g data exists AND quantity changes, auto-fill the nutrition fields
  const recalcFromQuantity = (qty, base) => {
    if (!base) return {};
    const q = parseFloat(qty) || 0;
    return {
      calories: String(Math.round((base.calories * q) / 100)),
      protein: String(Math.round(((base.protein * q) / 100) * 10) / 10),
      carbs: String(Math.round(((base.carbs * q) / 100) * 10) / 10),
      fat: String(Math.round(((base.fat * q) / 100) * 10) / 10),
    };
  };

  const handleQuantityChange = (qty) => {
    const calc = recalcFromQuantity(qty, per100g);
    setForm(prev => ({ ...prev, quantity: qty, ...calc }));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await supabase.from('meals').insert({
      user_id: user.id,
      name: form.name,
      meal_time: form.meal_time,
      calories: parseInt(form.calories) || 0,
      protein: parseInt(form.protein) || 0,
      carbs: parseInt(form.carbs) || 0,
      fat: parseInt(form.fat) || 0,
      date: today,
    });
    resetModal();
    fetchMeals();
  };

  const resetModal = () => {
    setForm({ meal_time: 'Breakfast', name: '', calories: '', protein: '', carbs: '', fat: '', quantity: '100' });
    setShowModal(false);
    setSearchQuery('');
    setSearchResults([]);
    setPer100g(null);
    setSearchError('');
  };

  const handleDelete = async (id) => {
    await supabase.from('meals').delete().eq('id', id);
    fetchMeals();
  };

  const handleFoodSearch = (query) => {
    setSearchQuery(query);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (!query || query.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      setSearchError('');
      return;
    }
    setSearching(true);
    setSearchError('');
    searchTimeout.current = setTimeout(async () => {
      try {
        const data = await apiGet(`/nutrition/search?q=${encodeURIComponent(query)}`);
        if (data.error) {
          setSearchError(data.error);
          setSearchResults([]);
        } else if (data.results) {
          setSearchResults(data.results);
          setShowResults(true);
          setSearchError('');
        }
      } catch (err) {
        setSearchError('Failed to search. Check server connection.');
        setSearchResults([]);
      }
      setSearching(false);
    }, 400);
  };

  const selectFood = (food) => {
    const base = { calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat };
    setPer100g(base);
    const qty = form.quantity || '100';
    const calc = recalcFromQuantity(qty, base);
    setForm({
      ...form,
      name: food.name + (food.brand && food.brand !== 'Generic' ? ` (${food.brand})` : ''),
      quantity: qty,
      ...calc,
    });
    setSearchQuery(food.name);
    setShowResults(false);
  };

  const totals = meals.reduce((acc, m) => ({
    calories: acc.calories + (m.calories || 0),
    protein: acc.protein + (m.protein || 0),
    carbs: acc.carbs + (m.carbs || 0),
    fat: acc.fat + (m.fat || 0),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const macroData = [
    { name: 'Protein', value: totals.protein, color: '#6366f1' },
    { name: 'Carbs', value: totals.carbs, color: '#f59e0b' },
    { name: 'Fat', value: totals.fat, color: '#ec4899' },
  ];

  const calorieGoal = profile?.daily_calorie_goal || 2000;

  return (
    <>
      <Header title="Meal Plans" subtitle="Track your nutrition and diet" />
      <div className="page-content">
        <div className="stats-grid">
          <StatCard icon={Flame} label="Total Calories" value={totals.calories.toString()} change={`Goal: ${calorieGoal}`} color="orange" />
          <StatCard icon={UtensilsCrossed} label="Meals Today" value={meals.length.toString()} color="purple" />
          <StatCard icon={Apple} label="Protein Intake" value={`${totals.protein}g`} color="green" />
        </div>

        <div className="two-col-grid">
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <h3>Today's Meals</h3>
                <div className="subtitle">{today}</div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
                <Plus size={16} /> Add Meal
              </button>
            </div>
            {meals.length > 0 ? (
              <div className="meal-grid" style={{ gridTemplateColumns: '1fr' }}>
                {meals.map(meal => (
                  <div key={meal.id} className="meal-card">
                    <div className="meal-card-header">
                      <span className="meal-time">{meal.meal_time}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="meal-calories">{meal.calories} kcal</span>
                        <button className="btn btn-danger btn-sm" style={{ padding: '4px 6px' }} onClick={() => handleDelete(meal.id)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="meal-name">{meal.name}</div>
                    <div className="meal-macros">
                      <div className="macro-item">
                        <span className="macro-label">Protein</span>
                        <span className="macro-value protein">{meal.protein}g</span>
                      </div>
                      <div className="macro-item">
                        <span className="macro-label">Carbs</span>
                        <span className="macro-value carbs">{meal.carbs}g</span>
                      </div>
                      <div className="macro-item">
                        <span className="macro-label">Fat</span>
                        <span className="macro-value fat">{meal.fat}g</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <UtensilsCrossed size={48} className="empty-icon" />
                <h3>No meals logged today</h3>
                <p>Click "Add Meal" to start tracking</p>
              </div>
            )}
          </div>

          <div className="content-card">
            <div className="content-card-header">
              <h3>Macro Breakdown</h3>
            </div>
            {(totals.protein + totals.carbs + totals.fat) > 0 ? (
              <>
                <div style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={macroData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                        paddingAngle={4} dataKey="value" stroke="none">
                        {macroData.map((entry, i) => (
                          <Cell key={i} fill={COLORS[i]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 8 }}>
                  {macroData.map((m, i) => (
                    <div key={i} style={{ textAlign: 'center' }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: m.color, margin: '0 auto 6px' }} />
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{m.name}</div>
                      <div style={{ fontSize: '1rem', fontWeight: 700 }}>{m.value}g</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <Apple size={48} className="empty-icon" />
                <h3>No macro data</h3>
                <p>Add meals with nutritional info to see your macro breakdown</p>
              </div>
            )}

            <div style={{ marginTop: 24, padding: 16, background: 'rgba(245,158,11,0.06)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(245,158,11,0.15)' }}>
              <h4 style={{ marginBottom: 8, color: 'var(--accent-warning)', fontSize: '0.9rem' }}>📊 Daily Summary</h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <span>Calories: <strong>{totals.calories} / {calorieGoal}</strong></span>
                <span style={{ color: totals.calories <= calorieGoal ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                  {totals.calories <= calorieGoal ? '✅ On Track' : '⚠️ Over'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={resetModal}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Add Meal</h2>
                <button className="modal-close" onClick={resetModal}><X size={18} /></button>
              </div>
              <form className="modal-form" onSubmit={handleAdd}>
                <div className="form-group">
                  <label>Meal Time</label>
                  <select className="form-select" value={form.meal_time} onChange={e => setForm({...form, meal_time: e.target.value})}>
                    <option>Breakfast</option><option>Snack</option><option>Lunch</option><option>Dinner</option>
                  </select>
                </div>

                {/* Food Search - dropdown uses normal flow to avoid overflow clipping */}
                <div className="form-group">
                  <label><Search size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />Search Food (auto-fill nutrition)</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Search food... e.g. apple, chicken breast, rice"
                      value={searchQuery}
                      onChange={e => handleFoodSearch(e.target.value)}
                      onFocus={() => searchResults.length > 0 && setShowResults(true)}
                      onBlur={() => setTimeout(() => setShowResults(false), 250)}
                    />
                    {searching && (
                      <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Searching...</div>
                    )}
                  </div>
                  {searchError && (
                    <div style={{ marginTop: 4, color: '#ef4444', fontSize: '0.8rem' }}>{searchError}</div>
                  )}
                  {/* Dropdown results - rendered in normal document flow (not absolute) so modal scroll works */}
                  {showResults && searchResults.length > 0 && (
                    <div style={{
                      marginTop: 4, borderRadius: 'var(--radius-md, 8px)',
                      border: '1px solid var(--border, rgba(255,255,255,0.1))',
                      background: 'var(--bg-secondary, #1e1e2e)',
                      maxHeight: 180, overflowY: 'auto',
                    }}>
                      {searchResults.map((food, i) => (
                        <div key={food.id + '-' + i}
                          onMouseDown={() => selectFood(food)}
                          style={{
                            padding: '10px 14px', cursor: 'pointer',
                            borderBottom: '1px solid var(--border, rgba(255,255,255,0.06))',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            transition: 'background 0.15s',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.12)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{food.name}</div>
                            {food.brand && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #888)' }}>{food.brand} - per 100g</div>}
                          </div>
                          <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-secondary, #aaa)', flexShrink: 0, marginLeft: 12 }}>
                            <div style={{ fontWeight: 700, color: '#f59e0b' }}>{food.calories} kcal</div>
                            <div>P:{food.protein}g C:{food.carbs}g F:{food.fat}g</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Per-100g info banner when food is selected from search */}
                {per100g && (
                  <div style={{
                    padding: '8px 12px', borderRadius: 'var(--radius-md, 8px)',
                    background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
                    fontSize: '0.8rem', color: 'var(--text-muted, #888)',
                  }}>
                    Per 100g: <strong>{per100g.calories}</strong> kcal | P: <strong>{per100g.protein}</strong>g | C: <strong>{per100g.carbs}</strong>g | F: <strong>{per100g.fat}</strong>g
                  </div>
                )}

                <div className="form-group">
                  <label>Meal Name</label>
                  <input type="text" className="form-input" placeholder="e.g. Grilled Chicken Salad"
                    value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                </div>

                {/* Quantity input */}
                <div className="form-group">
                  <label><Scale size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />Quantity (grams)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="100"
                    min="1"
                    value={form.quantity}
                    onChange={e => handleQuantityChange(e.target.value)}
                  />
                  {per100g && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted, #888)', marginTop: 2 }}>
                      Change quantity to auto-recalculate nutrition below
                    </div>
                  )}
                </div>

                {/* Nutrition fields - editable, auto-filled from API or manual */}
                <div className="form-row">
                  <div className="form-group">
                    <label>Calories</label>
                    <input type="number" className="form-input" placeholder="0"
                      value={form.calories} onChange={e => setForm({...form, calories: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Protein (g)</label>
                    <input type="number" className="form-input" placeholder="0"
                      value={form.protein} onChange={e => setForm({...form, protein: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Carbs (g)</label>
                    <input type="number" className="form-input" placeholder="0"
                      value={form.carbs} onChange={e => setForm({...form, carbs: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Fat (g)</label>
                    <input type="number" className="form-input" placeholder="0"
                      value={form.fat} onChange={e => setForm({...form, fat: e.target.value})} />
                  </div>
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #888)' }}>
                  Search a food to auto-fill values, or enter them manually. You can also edit auto-filled values.
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={resetModal} style={{ flex: 1 }}>Cancel</button>
                  <button type="submit" className="btn btn-success" style={{ flex: 1 }}>Add Meal</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
