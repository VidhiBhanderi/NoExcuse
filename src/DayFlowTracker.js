import React, { useState, useEffect, useCallback, useRef } from "react";

const DEFAULT_BLOCKS = [
  { id: "b1", habit: "Wake Up & Morning Routine", emoji: "🌅", start: "07:00", end: "07:30", color: "#FF6B35", category: "routine" },
  { id: "b2", habit: "Gym / Workout", emoji: "💪", start: "07:30", end: "08:30", color: "#E74C3C", category: "health" },
  { id: "b3", habit: "Cold Shower", emoji: "🧊", start: "08:30", end: "08:45", color: "#00B4D8", category: "health" },
  { id: "b4", habit: "Breakfast", emoji: "🍳", start: "08:45", end: "09:15", color: "#F7C548", category: "routine" },
  { id: "b5", habit: "Day Planning", emoji: "📝", start: "09:15", end: "09:30", color: "#7B68EE", category: "productivity" },
  { id: "b6", habit: "Deep Work / Project", emoji: "🎯", start: "09:30", end: "12:30", color: "#E74C3C", category: "productivity" },
  { id: "b7", habit: "Lunch Break", emoji: "🥗", start: "12:30", end: "13:00", color: "#2ECC71", category: "routine" },
  { id: "b8", habit: "Reading / Learning", emoji: "📖", start: "13:00", end: "14:00", color: "#3EC1D3", category: "growth" },
  { id: "b9", habit: "Project Work", emoji: "💻", start: "14:00", end: "17:00", color: "#9B59B6", category: "productivity" },
  { id: "b10", habit: "Budget Tracking", emoji: "💰", start: "17:00", end: "17:30", color: "#2ECC71", category: "productivity" },
  { id: "b11", habit: "Exercise / Walk", emoji: "🏃", start: "17:30", end: "18:30", color: "#FF6B35", category: "health" },
  { id: "b12", habit: "Dinner", emoji: "🍽️", start: "18:30", end: "19:00", color: "#F7C548", category: "routine" },
  { id: "b13", habit: "Social Media Detox / Free Time", emoji: "🌿", start: "19:00", end: "20:00", color: "#1ABC9C", category: "wellness" },
  { id: "b14", habit: "Journaling", emoji: "📓", start: "20:00", end: "20:30", color: "#E67E22", category: "growth" },
  { id: "b15", habit: "Skill Building / Side Project", emoji: "🚀", start: "20:30", end: "22:00", color: "#7B68EE", category: "growth" },
  { id: "b16", habit: "Wind Down & Sleep Prep", emoji: "🌙", start: "22:00", end: "23:00", color: "#34495E", category: "routine" },
];

const CATEGORIES = {
  routine: { label: "Routine", color: "#F7C548", icon: "🔄" },
  health: { label: "Health", color: "#E74C3C", icon: "❤️" },
  productivity: { label: "Productivity", color: "#7B68EE", icon: "⚡" },
  growth: { label: "Growth", color: "#3EC1D3", icon: "🌱" },
  wellness: { label: "Wellness", color: "#1ABC9C", icon: "🧘" },
};

const HOURS = [];
for (let h = 7; h <= 23; h++) HOURS.push(h);

const timeToMinutes = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const minutesToTime = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const formatTime12 = (t) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`; };
const getDuration = (start, end) => {
  const diff = timeToMinutes(end) - timeToMinutes(start);
  if (diff < 60) return `${diff}m`;
  const h = Math.floor(diff / 60); const m = diff % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};
const getDateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Simple localStorage wrapper
const storage = {
  get: (key) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { } },
};

const EMOJI_LIST = ["🌅","💪","🧊","🍳","📝","🎯","📖","💻","💰","🏃","🍽️","🌿","📓","🚀","🌙","🧘","🎨","🎵","☕","📱","🏋️","🧠","💊","🛌","📚","🎮","🗣️","✍️","🏊","🚶","🧹","📧","🤝","🎯","⭐","🔥"];

export default function DayFlowTracker() {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [blocks, setBlocks] = useState(DEFAULT_BLOCKS);
  const [completions, setCompletions] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [view, setView] = useState("timeline");
  const [newBlock, setNewBlock] = useState({ habit: "", emoji: "⭐", start: "09:00", end: "10:00", color: "#7B68EE", category: "productivity" });
  const [currentTime, setCurrentTime] = useState(new Date());
  const timelineRef = useRef(null);

  const dateKey = getDateKey(selectedDate);
  const isToday = getDateKey(today) === dateKey;

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Load
  useEffect(() => {
    setLoading(true);
    const data = storage.get(`dayflow-${dateKey}`);
    if (data) {
      if (data.blocks) setBlocks(data.blocks);
      if (data.completions) setCompletions(data.completions);
      else setCompletions({});
    } else {
      setCompletions({});
      const config = storage.get("dayflow-config");
      if (config && config.blocks) setBlocks(config.blocks);
    }
    setLoading(false);
  }, [dateKey]);

  const saveData = useCallback((newComp, newBlocks) => {
    const b = newBlocks || blocks;
    const c = newComp || completions;
    storage.set(`dayflow-${dateKey}`, { blocks: b, completions: c });
    storage.set("dayflow-config", { blocks: b });
  }, [dateKey, blocks, completions]);

  const toggleComplete = (blockId) => {
    const newComp = { ...completions, [blockId]: completions[blockId] ? null : new Date().toISOString() };
    if (!newComp[blockId]) delete newComp[blockId];
    setCompletions(newComp);
    saveData(newComp);
  };

  const addBlock = () => {
    if (!newBlock.habit.trim()) return;
    const b = { ...newBlock, id: `b_${Date.now()}` };
    const updated = [...blocks, b].sort((a, c) => timeToMinutes(a.start) - timeToMinutes(c.start));
    setBlocks(updated);
    setNewBlock({ habit: "", emoji: "⭐", start: "09:00", end: "10:00", color: "#7B68EE", category: "productivity" });
    setShowAddModal(false);
    saveData(completions, updated);
  };

  const updateBlock = () => {
    if (!editingBlock) return;
    const updated = blocks.map(b => b.id === editingBlock.id ? editingBlock : b).sort((a, c) => timeToMinutes(a.start) - timeToMinutes(c.start));
    setBlocks(updated);
    setEditingBlock(null);
    saveData(completions, updated);
  };

  const removeBlock = (id) => {
    const updated = blocks.filter(b => b.id !== id);
    const newComp = { ...completions }; delete newComp[id];
    setBlocks(updated); setCompletions(newComp); setEditingBlock(null);
    saveData(newComp, updated);
  };

  const navigateDate = (dir) => { const d = new Date(selectedDate); d.setDate(d.getDate() + dir); setSelectedDate(d); };
  const goToToday = () => setSelectedDate(new Date());

  const completedCount = Object.keys(completions).length;
  const totalCount = blocks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const nowMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const timelineStart = 7 * 60; const timelineEnd = 23 * 60;
  const nowPct = Math.max(0, Math.min(100, ((nowMinutes - timelineStart) / (timelineEnd - timelineStart)) * 100));
  const completedMin = blocks.filter(b => completions[b.id]).reduce((sum, b) => sum + (timeToMinutes(b.end) - timeToMinutes(b.start)), 0);
  const currentBlock = isToday ? blocks.find(b => nowMinutes >= timeToMinutes(b.start) && nowMinutes < timeToMinutes(b.end)) : null;

  const getWeekDates = () => {
    const d = new Date(selectedDate); const day = d.getDay(); const start = new Date(d); start.setDate(d.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => { const wd = new Date(start); wd.setDate(start.getDate() + i); return wd; });
  };

  const DAYS_SHORT = ["S","M","T","W","T","F","S"];
  const DAYS_FULL = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  return (
    <div style={{ minHeight: "100vh", background: "#0B0E14", fontFamily: "'DM Sans', 'Satoshi', system-ui, sans-serif", color: "#C8CCD4", position: "relative" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)", backgroundSize: "60px 60px", zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 860, margin: "0 auto", padding: "16px 16px 60px" }}>
        <header style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, color: "#fff", letterSpacing: -1, lineHeight: 1.1 }}>No<span style={{ color: "#6C5CE7" }}>Excuse</span></h1>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: "#555", letterSpacing: 2, textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace" }}>no excuses. just execute.</p>
            </div>
            {isToday && currentBlock && (
              <div style={{ background: `${currentBlock.color}18`, border: `1px solid ${currentBlock.color}40`, borderRadius: 12, padding: "8px 14px", maxWidth: 200 }}>
                <div style={{ fontSize: 9, color: "#888", textTransform: "uppercase", letterSpacing: 1, marginBottom: 2 }}>Now</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: currentBlock.color }}>{currentBlock.emoji} {currentBlock.habit}</div>
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <button onClick={() => navigateDate(-1)} style={chevronBtn}>‹</button>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: 4, justifyContent: "center" }}>
                {getWeekDates().map((wd, i) => {
                  const isSel = getDateKey(wd) === dateKey;
                  const isTd = getDateKey(wd) === getDateKey(today);
                  return (
                    <button key={i} onClick={() => setSelectedDate(wd)} style={{
                      flex: 1, maxWidth: 52, padding: "6px 4px", borderRadius: 12, border: "none", cursor: "pointer", textAlign: "center", transition: "all 0.2s",
                      background: isSel ? "linear-gradient(135deg, #6C5CE7, #a29bfe)" : "rgba(255,255,255,0.03)",
                      boxShadow: isSel ? "0 4px 20px rgba(108,92,231,0.3)" : "none"
                    }}>
                      <div style={{ fontSize: 10, color: isSel ? "#fff" : "#555", fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>{DAYS_SHORT[i]}</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: isSel ? "#fff" : isTd ? "#6C5CE7" : "#888", lineHeight: 1.3 }}>{wd.getDate()}</div>
                    </button>
                  );
                })}
              </div>
              <div style={{ textAlign: "center", fontSize: 11, color: "#555", marginTop: 6, fontFamily: "'JetBrains Mono', monospace" }}>
                {DAYS_FULL[selectedDate.getDay()]}, {MONTHS[selectedDate.getMonth()]} {selectedDate.getDate()}, {selectedDate.getFullYear()}
                {!isToday && <button onClick={goToToday} style={{ marginLeft: 8, background: "none", border: "1px solid #6C5CE740", color: "#6C5CE7", fontSize: 10, padding: "2px 8px", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>Today</button>}
              </div>
            </div>
            <button onClick={() => navigateDate(1)} style={chevronBtn}>›</button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            <div style={statCard}><div style={{ fontSize: 22, fontWeight: 800, color: "#fff", fontFamily: "'JetBrains Mono', monospace" }}>{completedCount}<span style={{ fontSize: 13, color: "#555" }}>/{totalCount}</span></div><div style={statLabel}>Tasks Done</div></div>
            <div style={statCard}><div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", color: progressPct >= 70 ? "#00D2A0" : progressPct >= 40 ? "#F7C548" : "#FF6B6B" }}>{progressPct}%</div><div style={statLabel}>Progress</div></div>
            <div style={statCard}><div style={{ fontSize: 22, fontWeight: 800, color: "#fff", fontFamily: "'JetBrains Mono', monospace" }}>{getDuration("00:00", minutesToTime(completedMin))}</div><div style={statLabel}>Productive</div></div>
          </div>
        </header>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ display: "flex", gap: 2, background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 3 }}>
            {[{ key: "timeline", icon: "⏱️", label: "Timeline" }, { key: "list", icon: "📋", label: "List" }].map(v => (
              <button key={v.key} onClick={() => setView(v.key)} style={{
                padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, transition: "all 0.2s",
                background: view === v.key ? "#6C5CE7" : "transparent", color: view === v.key ? "#fff" : "#666"
              }}>{v.icon} {v.label}</button>
            ))}
          </div>
          <button onClick={() => { setShowAddModal(true); setEditingBlock(null); }} style={{
            padding: "8px 16px", borderRadius: 10, border: "1px solid #6C5CE740", background: "#6C5CE715", color: "#a29bfe", fontSize: 12, fontWeight: 700, cursor: "pointer"
          }}>＋ Add Block</button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 60, color: "#555" }}><div style={{ fontSize: 36, marginBottom: 10 }}>⏱️</div>Loading your day...</div>
        ) : view === "timeline" ? (
          <div ref={timelineRef} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 20, border: "1px solid rgba(255,255,255,0.05)", padding: "16px 8px 16px 0", position: "relative", overflow: "hidden" }}>
            {HOURS.map((hour) => {
              const hourBlocks = blocks.filter(b => Math.floor(timeToMinutes(b.start) / 60) === hour);
              return (
                <div key={hour} style={{ display: "flex", minHeight: 56, position: "relative" }}>
                  <div style={{ width: 54, flexShrink: 0, paddingTop: 4, textAlign: "right", paddingRight: 10, fontSize: 11, fontWeight: 600, color: "#444", fontFamily: "'JetBrains Mono', monospace", borderRight: "1px solid rgba(255,255,255,0.04)" }}>
                    {hour === 0 ? "12 AM" : hour < 12 ? `${hour} AM` : hour === 12 ? "12 PM" : `${hour - 12} PM`}
                  </div>
                  <div style={{ flex: 1, padding: "2px 8px 2px 12px", position: "relative" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: "rgba(255,255,255,0.03)" }} />
                    {hourBlocks.map(block => {
                      const duration = timeToMinutes(block.end) - timeToMinutes(block.start);
                      const isDone = !!completions[block.id];
                      const isActive = currentBlock?.id === block.id && isToday;
                      const blockHeight = Math.max(48, duration * 0.9);
                      return (
                        <div key={block.id} style={{
                          background: isDone ? `linear-gradient(135deg, ${block.color}12, ${block.color}08)` : isActive ? `linear-gradient(135deg, ${block.color}20, ${block.color}10)` : "rgba(255,255,255,0.025)",
                          border: `1px solid ${isDone ? block.color + "35" : isActive ? block.color + "50" : "rgba(255,255,255,0.05)"}`,
                          borderLeft: `3px solid ${block.color}${isDone ? "90" : ""}`, borderRadius: 12, padding: "10px 12px", marginBottom: 4,
                          minHeight: blockHeight, cursor: "pointer", transition: "all 0.25s", position: "relative", opacity: isDone ? 0.7 : 1,
                        }} onClick={() => setEditingBlock({...block})}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                <span style={{ fontSize: 18 }}>{block.emoji}</span>
                                <span style={{ fontSize: 14, fontWeight: 700, color: isDone ? "#888" : "#E8E8E8", textDecoration: isDone ? "line-through" : "none" }}>{block.habit}</span>
                                {isActive && <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 4, background: block.color + "30", color: block.color, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>now</span>}
                              </div>
                              <div style={{ fontSize: 11, color: "#555", fontFamily: "'JetBrains Mono', monospace", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                                <span>{formatTime12(block.start)} → {formatTime12(block.end)}</span>
                                <span style={{ background: "rgba(255,255,255,0.05)", padding: "1px 6px", borderRadius: 4, fontSize: 10 }}>{getDuration(block.start, block.end)}</span>
                                <span style={{ fontSize: 10, color: CATEGORIES[block.category]?.color || "#888" }}>{CATEGORIES[block.category]?.icon} {CATEGORIES[block.category]?.label}</span>
                              </div>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); toggleComplete(block.id); }} style={{
                              width: 32, height: 32, borderRadius: 10, border: `2px solid ${isDone ? block.color : "rgba(255,255,255,0.12)"}`,
                              background: isDone ? block.color : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 14, color: "#fff", transition: "all 0.2s", flexShrink: 0
                            }}>{isDone ? "✓" : ""}</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {blocks.map((block, i) => {
              const isDone = !!completions[block.id];
              const isActive = currentBlock?.id === block.id && isToday;
              return (
                <div key={block.id} style={{
                  display: "flex", alignItems: "center", gap: 12, background: isDone ? `${block.color}08` : "rgba(255,255,255,0.025)",
                  borderRadius: 14, padding: "12px 14px", border: `1px solid ${isActive ? block.color + "40" : "rgba(255,255,255,0.04)"}`,
                  cursor: "pointer", transition: "all 0.2s", opacity: isDone ? 0.65 : 1
                }} onClick={() => setEditingBlock({...block})}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, background: `${block.color}15`, color: block.color, fontSize: 12, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'JetBrains Mono', monospace" }}>{i + 1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: isDone ? "#666" : "#E0E0E0", textDecoration: isDone ? "line-through" : "none", marginBottom: 2 }}>{block.emoji} {block.habit}</div>
                    <div style={{ fontSize: 11, color: "#555", fontFamily: "'JetBrains Mono', monospace" }}>{formatTime12(block.start)} → {formatTime12(block.end)} · {getDuration(block.start, block.end)}</div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); toggleComplete(block.id); }} style={{
                    width: 34, height: 34, borderRadius: 10, border: `2px solid ${isDone ? block.color : "rgba(255,255,255,0.1)"}`,
                    background: isDone ? block.color : "transparent", cursor: "pointer", color: "#fff", fontSize: 15, fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", flexShrink: 0
                  }}>{isDone ? "✓" : ""}</button>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 12, color: "#555", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Categories</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {Object.entries(CATEGORIES).map(([key, cat]) => {
              const catBlocks = blocks.filter(b => b.category === key);
              const catDone = catBlocks.filter(b => completions[b.id]).length;
              const catMin = catBlocks.reduce((s, b) => s + timeToMinutes(b.end) - timeToMinutes(b.start), 0);
              if (catBlocks.length === 0) return null;
              return (
                <div key={key} style={{ background: `${cat.color}10`, border: `1px solid ${cat.color}20`, borderRadius: 10, padding: "8px 14px", flex: "1 1 140px" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: cat.color, marginBottom: 2 }}>{cat.icon} {cat.label}</div>
                  <div style={{ fontSize: 10, color: "#666", fontFamily: "'JetBrains Mono', monospace" }}>{catDone}/{catBlocks.length} done · {getDuration("00:00", minutesToTime(catMin))}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {(showAddModal || editingBlock) && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) { setShowAddModal(false); setEditingBlock(null); } }}>
          <div style={{ width: "100%", maxWidth: 500, background: "#151822", borderRadius: "24px 24px 0 0", padding: 24, maxHeight: "80vh", overflowY: "auto", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>{editingBlock ? "Edit Block" : "Add Time Block"}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingBlock(null); }} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "#888", width: 32, height: 32, borderRadius: 10, cursor: "pointer", fontSize: 16 }}>✕</button>
            </div>
            {(() => {
              const data = editingBlock || newBlock;
              const updateField = (field, value) => {
                if (editingBlock) setEditingBlock({ ...editingBlock, [field]: value });
                else setNewBlock({ ...newBlock, [field]: value });
              };
              return (
                <>
                  <label style={labelStyle}>Activity Name</label>
                  <input value={data.habit} onChange={e => updateField("habit", e.target.value)} placeholder="e.g., Deep Work Session" style={inputStyle} />
                  <label style={labelStyle}>Emoji</label>
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 16 }}>
                    {EMOJI_LIST.map(e => (
                      <button key={e} onClick={() => updateField("emoji", e)} style={{
                        width: 34, height: 34, borderRadius: 8, border: "none", cursor: "pointer",
                        background: data.emoji === e ? "#6C5CE730" : "rgba(255,255,255,0.04)", fontSize: 16,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        boxShadow: data.emoji === e ? "inset 0 0 0 2px #6C5CE7" : "none"
                      }}>{e}</button>
                    ))}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                    <div><label style={labelStyle}>Start Time</label><input type="time" value={data.start} onChange={e => updateField("start", e.target.value)} style={inputStyle} /></div>
                    <div><label style={labelStyle}>End Time</label><input type="time" value={data.end} onChange={e => updateField("end", e.target.value)} style={inputStyle} /></div>
                  </div>
                  <label style={labelStyle}>Category</label>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
                    {Object.entries(CATEGORIES).map(([key, cat]) => (
                      <button key={key} onClick={() => updateField("category", key)} style={{
                        padding: "7px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                        background: data.category === key ? `${cat.color}25` : "rgba(255,255,255,0.04)",
                        color: data.category === key ? cat.color : "#888",
                        boxShadow: data.category === key ? `inset 0 0 0 1.5px ${cat.color}50` : "none"
                      }}>{cat.icon} {cat.label}</button>
                    ))}
                  </div>
                  <label style={labelStyle}>Color</label>
                  <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
                    {["#FF6B35","#E74C3C","#F7C548","#2ECC71","#3EC1D3","#00B4D8","#7B68EE","#9B59B6","#E67E22","#1ABC9C","#34495E","#FF69B4"].map(c => (
                      <button key={c} onClick={() => updateField("color", c)} style={{
                        width: 30, height: 30, borderRadius: 8, border: "none", cursor: "pointer", background: c,
                        boxShadow: data.color === c ? `0 0 0 3px ${c}50, inset 0 0 0 2px #fff` : "none",
                        transform: data.color === c ? "scale(1.15)" : "scale(1)"
                      }} />
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    {editingBlock ? (
                      <><button onClick={updateBlock} style={{ ...primaryBtn, flex: 1 }}>Save Changes</button>
                      <button onClick={() => removeBlock(editingBlock.id)} style={{ padding: "12px 20px", borderRadius: 12, border: "1px solid #E74C3C40", background: "#E74C3C15", color: "#E74C3C", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Delete</button></>
                    ) : (
                      <button onClick={addBlock} style={{ ...primaryBtn, flex: 1 }}>Add to Schedule</button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      <style>{`
        button:hover { filter: brightness(1.1); }
        button:active { transform: scale(0.97); }
        input[type="time"]::-webkit-calendar-picker-indicator { filter: invert(0.7); }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
      `}</style>
    </div>
  );
}

const chevronBtn = { width: 36, height: 36, borderRadius: 10, border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.03)", color: "#666", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" };
const statCard = { background: "rgba(255,255,255,0.03)", borderRadius: 14, padding: "12px 14px", textAlign: "center", border: "1px solid rgba(255,255,255,0.04)" };
const statLabel = { fontSize: 10, color: "#555", textTransform: "uppercase", letterSpacing: 1, fontFamily: "'JetBrains Mono', monospace", marginTop: 2 };
const labelStyle = { display: "block", fontSize: 11, fontWeight: 700, color: "#666", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 };
const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(0,0,0,0.3)", color: "#fff", fontSize: 14, outline: "none", marginBottom: 16, fontFamily: "'DM Sans', system-ui", boxSizing: "border-box" };
const primaryBtn = { padding: "14px 24px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #6C5CE7, #a29bfe)", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 20px rgba(108,92,231,0.3)" };
