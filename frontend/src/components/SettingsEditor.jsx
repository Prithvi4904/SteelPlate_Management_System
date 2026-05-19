import React, { useEffect, useState, useMemo } from "react";
import { api } from "../config/api";
import { useToast } from "./Toast";

export function SettingsEditor({ dashboard, mode, canEditPricing = false }) {
  const showToast = useToast();
  const days = useMemo(() => Object.keys(dashboard.weeklyMenu), [dashboard]);
  const [selectedDay, setSelectedDay] = useState(days[0] || "");
  const [weeklyMenu, setWeeklyMenu] = useState(dashboard.weeklyMenu);
  const [mealConfig, setMealConfig] = useState(dashboard.mealConfig);
  const [rolePricing, setRolePricing] = useState(dashboard.rolePricing || {});

  useEffect(() => {
    setWeeklyMenu(dashboard.weeklyMenu);
    setMealConfig(dashboard.mealConfig);
    setRolePricing(dashboard.rolePricing || {});
  }, [dashboard]);

  useEffect(() => {
    if (!selectedDay && days.length > 0) {
      setSelectedDay(days[0]);
    }
  }, [days, selectedDay]);

  function updateMenu(mealType, value) {
    setWeeklyMenu((current) => ({
      ...current,
      [selectedDay]: {
        ...current[selectedDay],
        [mealType]: value
      }
    }));
  }

  function updateMeal(mealType, field, value) {
    setMealConfig((current) => ({
      ...current,
      [mealType]: {
        ...current[mealType],
        [field]: field === "label" ? value : Number(value)
      }
    }));
  }

  async function saveMenu() {
    try {
      const formattedMenu = {};
      Object.keys(weeklyMenu).forEach(day => {
        formattedMenu[day] = {};
        Object.keys(weeklyMenu[day]).forEach(mealType => {
          const val = weeklyMenu[day][mealType];
          formattedMenu[day][mealType] = typeof val === 'string' 
            ? val.split(",").map(i => i.trim()).filter(Boolean)
            : val;
        });
      });

      await api.updateWeeklyMenu({ weeklyMenu: formattedMenu });
      showToast("Weekly menu updated successfully!");
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  function updateRolePrice(role, mealType, value) {
    setRolePricing(current => ({
      ...current,
      [role]: {
        ...current[role],
        [mealType]: Number(value)
      }
    }));
  }

  function updateRoleSubsidy(role, value) {
    setRolePricing(current => ({
      ...current,
      [role]: {
        ...current[role],
        subsidy: Number(value)
      }
    }));
  }

  async function saveRolePricing() {
    try {
      await api.updateRolePricing({ rolePricing });
      showToast("Role-based pricing matrix updated successfully!");
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  async function saveMealConfig() {
    try {
      await api.updateMealConfig({ mealConfig });
      showToast("Meal timings updated successfully!");
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  const menuToEdit = {};
  Object.keys(weeklyMenu).forEach(day => {
    menuToEdit[day] = {};
    Object.keys(weeklyMenu[day]).forEach(mealType => {
      const val = weeklyMenu[day][mealType];
      menuToEdit[day][mealType] = Array.isArray(val) ? val.join(", ") : val;
    });
  });

  if (mode === "pricing") {
    return (
      <section className="panel">
        <div className="panel-heading">
          <p className="eyebrow">Pricing Matrix</p>
          <h2>Role-Based Meal Rates & Subsidies</h2>
        </div>
        <p className="hero-copy" style={{ marginBottom: '20px' }}>Configure prices and company share percentages for each employee category.</p>
        
        <div className="table-shell" style={{ marginBottom: '20px' }}>
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Breakfast (Rs)</th>
                <th>Lunch (Rs)</th>
                <th>Snacks (Rs)</th>
                <th>Co. Share (%)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(rolePricing).map(([role, data]) => (
                <tr key={role}>
                  <td style={{ fontWeight: 'bold' }}>{role}</td>
                  <td><input type="number" value={data.breakfast} onChange={e => updateRolePrice(role, 'breakfast', e.target.value)} style={{ width: '100%', padding: '8px' }} /></td>
                  <td><input type="number" value={data.lunch} onChange={e => updateRolePrice(role, 'lunch', e.target.value)} style={{ width: '100%', padding: '8px' }} /></td>
                  <td><input type="number" value={data.snacks} onChange={e => updateRolePrice(role, 'snacks', e.target.value)} style={{ width: '100%', padding: '8px' }} /></td>
                  <td><input type="number" step="0.01" value={data.subsidy} onChange={e => updateRoleSubsidy(role, e.target.value)} style={{ width: '100%', padding: '8px' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className="primary-button" onClick={saveRolePricing}>Save Pricing Matrix</button>
      </section>
    );
  }

  if (mode === "menu") {
    return (
      <section className="panel">
        <div className="panel-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <p className="eyebrow">Weekly Menu Control</p>
            <h2 style={{ margin: 0 }}>Edit Daily Menus</h2>
          </div>
          <div style={{ minWidth: '200px' }}>
            <label className="sp-select-label" style={{ color: 'var(--brand)', fontSize: '0.7rem', fontWeight: 'bold' }}>SELECT DAY</label>
            <select 
              value={selectedDay} 
              onChange={(e) => setSelectedDay(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'var(--bg-deep)', color: 'white', border: '1px solid var(--line)' }}
            >
              {days.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
        
        <div className="menu-linear-list">
          <article className="menu-row-card" style={{ 
            padding: '24px', 
            background: 'rgba(255,255,255,0.02)', 
            borderRadius: '16px', 
            border: '1px solid var(--border)',
            display: 'grid',
            gridTemplateColumns: '140px 1fr',
            gap: '30px'
          }}>
            <div>
              <h3 style={{ margin: 0, color: 'var(--brand)', fontSize: '1.3rem' }}>{selectedDay}</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Editing Menu</span>
            </div>

            <div style={{ display: 'grid', gap: '20px' }}>
              {Object.entries(menuToEdit[selectedDay] || {}).map(([mealType, items]) => (
                <div key={mealType}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.8rem', fontWeight: '700', color: 'var(--muted)', textTransform: 'uppercase' }}>
                    {mealType}
                  </label>
                  <textarea 
                    value={items} 
                    onChange={(event) => updateMenu(mealType, event.target.value)} 
                    style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '10px', background: 'var(--bg-deep)', color: 'var(--text)', border: '1px solid var(--border)', resize: 'vertical' }}
                  />
                </div>
              ))}
            </div>
          </article>
        </div>

        <button type="button" className="primary-button" onClick={saveMenu} style={{ marginTop: '20px' }}>Save {selectedDay} Menu</button>
      </section>
    );
  }

  if (mode === "timings") {
    return (
      <section className="panel">
        <div className="panel-heading">
          <p className="eyebrow">Meal Timing Control</p>
          <h2>Adjust Serving Windows</h2>
        </div>
        <p className="hero-copy" style={{ marginBottom: '20px' }}>Edit labels and hours for each meal service.</p>
        
        <div className="settings-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {Object.entries(mealConfig).map(([mealType, meal]) => (
            <article key={mealType} className="metric-card" style={{ padding: '20px' }}>
              <h3 style={{ borderBottom: '1px solid var(--line)', paddingBottom: '10px', marginBottom: '15px' }}>{meal.label}</h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                <label style={{ fontSize: '0.8rem' }}>
                  Label
                  <input value={meal.label} onChange={(e) => updateMeal(mealType, "label", e.target.value)} style={{ width: '100%', marginTop: '5px' }} />
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <label style={{ fontSize: '0.8rem' }}>
                    Start
                    <input type="number" value={meal.startHour} onChange={(e) => updateMeal(mealType, "startHour", e.target.value)} style={{ width: '100%', marginTop: '5px' }} />
                  </label>
                  <label style={{ fontSize: '0.8rem' }}>
                    End
                    <input type="number" value={meal.endHour} onChange={(e) => updateMeal(mealType, "endHour", e.target.value)} style={{ width: '100%', marginTop: '5px' }} />
                  </label>
                </div>
                <label style={{ fontSize: '0.8rem' }}>
                  Cutoff (Mins)
                  <input type="number" value={meal.cutoffMinutes} onChange={(e) => updateMeal(mealType, "cutoffMinutes", e.target.value)} style={{ width: '100%', marginTop: '5px' }} />
                </label>
              </div>
            </article>
          ))}
        </div>
        <button type="button" className="primary-button" onClick={saveMealConfig} style={{ marginTop: '20px' }}>Save Timings</button>
      </section>
    );
  }

  return null;
}
