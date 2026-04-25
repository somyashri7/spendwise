"use client";

import { useState, useEffect, useMemo } from "react";

const CATEGORIES = [
  "Food", "Transport", "Shopping", "Entertainment",
  "Health", "Bills", "Salary", "Freelance", "Other",
];

const CATEGORY_COLORS = {
  Food: "#FF6B6B", Transport: "#4ECDC4", Shopping: "#FFE66D",
  Entertainment: "#A29BFE", Health: "#55EFC4", Bills: "#FD79A8",
  Salary: "#00CEC9", Freelance: "#6C5CE7", Other: "#B2BEC3",
};

const SAMPLE = [
  { id: 1, title: "Monthly Salary",    amount: 4500, type: "income",  category: "Salary",        date: "2026-04-01", createdAt: 1 },
  { id: 2, title: "Grocery Run",       amount: 120,  type: "expense", category: "Food",          date: "2026-04-03", createdAt: 2 },
  { id: 3, title: "Netflix & Spotify", amount: 28,   type: "expense", category: "Entertainment", date: "2026-04-05", createdAt: 3 },
  { id: 4, title: "Freelance Project", amount: 850,  type: "income",  category: "Freelance",     date: "2026-04-08", createdAt: 4 },
  { id: 5, title: "Electricity Bill",  amount: 95,   type: "expense", category: "Bills",         date: "2026-04-10", createdAt: 5 },
  { id: 6, title: "Dinner Out",        amount: 67,   type: "expense", category: "Food",          date: "2026-04-12", createdAt: 6 },
  { id: 7, title: "Uber Rides",        amount: 45,   type: "expense", category: "Transport",     date: "2026-04-15", createdAt: 7 },
  { id: 8, title: "New Shoes",         amount: 189,  type: "expense", category: "Shopping",      date: "2026-04-18", createdAt: 8 },
];

const formatCurrency = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });

function TxRow({ tx, onEdit, onDel, delay }) {
  return (
    <div className="tx-row" style={{ ...styles.txRow, animationDelay: `${delay}ms`, animation: "slideUp .4s ease both" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 0 }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: CATEGORY_COLORS[tx.category] + "22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: CATEGORY_COLORS[tx.category], display: "inline-block" }} />
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={{ color: "#e0e0e0", fontFamily: "Syne, sans-serif", fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tx.title}</p>
          <p style={{ color: "#555", fontSize: 12, fontFamily: "DM Mono, monospace", marginTop: 2 }}>{tx.category} · {formatDate(tx.date)}</p>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <span style={{ fontFamily: "DM Mono, monospace", fontWeight: 500, fontSize: 15, color: tx.type === "income" ? "#4ade80" : "#f87171" }}>
          {tx.type === "income" ? "+" : "−"}{formatCurrency(tx.amount)}
        </span>
        <button className="icon-btn" onClick={() => onEdit(tx)} style={styles.iconBtn} title="Edit">✎</button>
        <button className="icon-btn" onClick={() => onDel(tx.id)} style={{ ...styles.iconBtn, color: "#f87171" }} title="Delete">✕</button>
      </div>
    </div>
  );
}

export default function SpendWise() {
  const [mounted, setMounted] = useState(false);
  const [transactions, setTransactions] = useState(SAMPLE);
  const [showForm, setShowForm]   = useState(false);
  const [editTx, setEditTx]       = useState(null);
  const [filter, setFilter]       = useState("all");
  const [search, setSearch]       = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [form, setForm] = useState({
    title: "", amount: "", type: "expense",
    category: "Food", date: new Date().toISOString().split("T")[0],
  });

  // Load from localStorage only after mount (avoids hydration mismatch)
  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem("spendwise_txns");
      if (saved) setTransactions(JSON.parse(saved));
    } catch {
      // keep SAMPLE
    }
  }, []);

  // Persist whenever transactions change (after mount)
  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("spendwise_txns", JSON.stringify(transactions));
  }, [transactions, mounted]);

  const income   = useMemo(() => transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [transactions]);
  const expenses = useMemo(() => transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [transactions]);
  const balance  = income - expenses;

  const filtered = useMemo(() =>
    transactions
      .filter(t => filter === "all" || t.type === filter)
      .filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [transactions, filter, search]
  );

  const categoryTotals = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === "expense").forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [transactions]);

  const openAdd = () => {
    setEditTx(null);
    setForm({ title: "", amount: "", type: "expense", category: "Food", date: new Date().toISOString().split("T")[0] });
    setShowForm(true);
  };

  const openEdit = (tx) => {
    setEditTx(tx);
    setForm({ title: tx.title, amount: tx.amount, type: tx.type, category: tx.category, date: tx.date });
    setShowForm(true);
  };

  const save = () => {
    if (!form.title.trim() || !form.amount || isNaN(form.amount) || +form.amount <= 0) return;
    if (editTx) {
      setTransactions(ts => ts.map(t => t.id === editTx.id ? { ...t, ...form, amount: +form.amount } : t));
    } else {
      setTransactions(ts => [{ id: Date.now(), ...form, amount: +form.amount, createdAt: Date.now() }, ...ts]);
    }
    setShowForm(false);
  };

  const del = (id) => setTransactions(ts => ts.filter(t => t.id !== id));
  const maxCat = categoryTotals[0]?.[1] || 1;

  return (
    <div style={styles.root}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>◈</span>
          <span style={styles.logoText}>SpendWise</span>
        </div>
        <nav style={styles.nav}>
          {["dashboard", "transactions", "insights"].map(tab => (
            <button key={tab} className="tab-btn" onClick={() => setActiveTab(tab)}
              style={{ ...styles.tabBtn, color: activeTab === tab ? "#d4f542" : "#666", borderBottom: activeTab === tab ? "2px solid #d4f542" : "2px solid transparent" }}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
        <button className="add-btn" onClick={openAdd} style={styles.addBtn}>+ Add</button>
      </header>

      <main style={styles.main}>
        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <div style={{ animation: "slideUp .4s ease" }}>
            <div style={styles.cardGrid}>
              <div style={{ ...styles.card, background: "linear-gradient(135deg, #d4f542 0%, #a8cc1a 100%)" }}>
                <p style={{ ...styles.cardLabel, color: "#2a3a00" }}>Net Balance</p>
                <p style={{ ...styles.cardAmount, color: "#1a2800", fontSize: 36 }}>{formatCurrency(balance)}</p>
                <p style={{ color: "#4a6400", fontSize: 12, marginTop: 8, fontFamily: "DM Mono, monospace" }}>as of today</p>
              </div>
              <div style={{ ...styles.card, background: "#111" }}>
                <p style={styles.cardLabel}>Total Income</p>
                <p style={{ ...styles.cardAmount, color: "#4ade80" }}>{formatCurrency(income)}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8 }}>
                  <span style={{ color: "#4ade80", fontSize: 11 }}>▲</span>
                  <span style={{ color: "#555", fontSize: 11, fontFamily: "DM Mono, monospace" }}>{transactions.filter(t => t.type === "income").length} entries</span>
                </div>
              </div>
              <div style={{ ...styles.card, background: "#111" }}>
                <p style={styles.cardLabel}>Total Expenses</p>
                <p style={{ ...styles.cardAmount, color: "#f87171" }}>{formatCurrency(expenses)}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8 }}>
                  <span style={{ color: "#f87171", fontSize: 11 }}>▼</span>
                  <span style={{ color: "#555", fontSize: 11, fontFamily: "DM Mono, monospace" }}>{transactions.filter(t => t.type === "expense").length} entries</span>
                </div>
              </div>
            </div>

            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Recent Activity</h2>
                <button onClick={() => setActiveTab("transactions")} style={styles.seeAll}>See all →</button>
              </div>
              {[...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5).map((tx, i) => (
                <TxRow key={tx.id} tx={tx} onEdit={openEdit} onDel={del} delay={i * 60} />
              ))}
            </div>
          </div>
        )}

        {/* TRANSACTIONS */}
        {activeTab === "transactions" && (
          <div style={{ animation: "slideUp .4s ease" }}>
            <div style={styles.toolbar}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions…" style={styles.searchInput} />
              <div style={styles.filterGroup}>
                {["all", "income", "expense"].map(f => (
                  <button key={f} onClick={() => setFilter(f)}
                    style={{ ...styles.filterBtn, background: filter === f ? "#d4f542" : "#1a1a1a", color: filter === f ? "#0f0f0f" : "#888" }}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <p style={{ color: "#444", fontSize: 12, fontFamily: "DM Mono, monospace", marginBottom: 16 }}>{filtered.length} records</p>
            {filtered.length === 0 && <p style={{ color: "#555", textAlign: "center", padding: "60px 0" }}>No transactions found</p>}
            {filtered.map((tx, i) => <TxRow key={tx.id} tx={tx} onEdit={openEdit} onDel={del} delay={i * 40} />)}
          </div>
        )}

        {/* INSIGHTS */}
        {activeTab === "insights" && (
          <div style={{ animation: "slideUp .4s ease" }}>
            <div style={styles.section}>
              <h2 style={{ ...styles.sectionTitle, marginBottom: 24 }}>Spending by Category</h2>
              {categoryTotals.length === 0
                ? <p style={{ color: "#555", padding: "40px 0" }}>No expense data yet</p>
                : categoryTotals.map(([cat, total]) => (
                  <div key={cat} style={{ marginBottom: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ width: 10, height: 10, borderRadius: "50%", background: CATEGORY_COLORS[cat], display: "inline-block" }} />
                        <span style={{ color: "#ccc", fontSize: 14, fontFamily: "Syne, sans-serif" }}>{cat}</span>
                      </div>
                      <span style={{ color: "#888", fontSize: 13, fontFamily: "DM Mono, monospace" }}>{formatCurrency(total)}</span>
                    </div>
                    <div style={{ background: "#1a1a1a", borderRadius: 4, height: 8, overflow: "hidden" }}>
                      <div style={{ height: "100%", borderRadius: 4, background: CATEGORY_COLORS[cat], width: `${(total / maxCat) * 100}%`, transition: "width 1s ease" }} />
                    </div>
                    <p style={{ color: "#444", fontSize: 11, fontFamily: "DM Mono, monospace", marginTop: 4 }}>
                      {((total / expenses) * 100).toFixed(1)}% of total spending
                    </p>
                  </div>
                ))
              }
            </div>
            <div style={{ ...styles.card, background: "#111", marginTop: 24 }}>
              <p style={styles.cardLabel}>Savings Rate</p>
              <p style={{ ...styles.cardAmount, color: balance >= 0 ? "#4ade80" : "#f87171" }}>
                {income > 0 ? ((balance / income) * 100).toFixed(1) : 0}%
              </p>
              <p style={{ color: "#444", fontSize: 12, fontFamily: "DM Mono, monospace", marginTop: 8 }}>
                {balance >= 0 ? `You're saving ${formatCurrency(balance)} this period` : "Spending exceeds income"}
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Modal */}
      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
              <h2 style={{ color: "#fff", fontFamily: "Syne, sans-serif", fontSize: 20, fontWeight: 800 }}>
                {editTx ? "Edit Transaction" : "New Transaction"}
              </h2>
              <button onClick={() => setShowForm(false)} style={{ background: "none", border: "none", color: "#666", fontSize: 22, cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              {["expense", "income"].map(t => (
                <button key={t} onClick={() => setForm(f => ({ ...f, type: t }))}
                  style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 14, transition: "all .2s",
                    background: form.type === t ? (t === "income" ? "#4ade80" : "#f87171") : "#1a1a1a",
                    color: form.type === t ? "#0f0f0f" : "#666" }}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
            {[
              { label: "Title",      key: "title",  type: "text",   placeholder: "e.g. Coffee, Rent…" },
              { label: "Amount ($)", key: "amount", type: "number", placeholder: "0.00" },
              { label: "Date",       key: "date",   type: "date" },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key} style={{ marginBottom: 16 }}>
                <label style={styles.formLabel}>{label}</label>
                <input type={type} placeholder={placeholder} value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  style={styles.formInput} />
              </div>
            ))}
            <div style={{ marginBottom: 24 }}>
              <label style={styles.formLabel}>Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={styles.formInput}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button onClick={save} style={{ ...styles.addBtn, width: "100%", justifyContent: "center", fontSize: 15, padding: "14px 0" }}>
              {editTx ? "Save Changes" : "Add Transaction"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root:          { minHeight: "100vh", background: "#0a0a0a", fontFamily: "Syne, sans-serif", color: "#fff" },
  header:        { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", height: 64, borderBottom: "1px solid #1a1a1a", position: "sticky", top: 0, background: "#0a0a0a", zIndex: 100 },
  logo:          { display: "flex", alignItems: "center", gap: 10 },
  logoIcon:      { color: "#d4f542", fontSize: 22 },
  logoText:      { fontWeight: 800, fontSize: 18, letterSpacing: "-0.5px" },
  nav:           { display: "flex", gap: 4 },
  tabBtn:        { background: "none", border: "none", cursor: "pointer", fontFamily: "Syne, sans-serif", fontWeight: 600, fontSize: 14, padding: "20px 16px", transition: "color .2s", letterSpacing: "0.3px" },
  addBtn:        { background: "#d4f542", border: "none", borderRadius: 10, padding: "9px 20px", fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 14, color: "#0f0f0f", cursor: "pointer", transition: "all .2s", display: "flex", alignItems: "center", gap: 6 },
  main:          { maxWidth: 720, margin: "0 auto", padding: "32px 20px 80px" },
  cardGrid:      { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 36 },
  card:          { borderRadius: 16, padding: "24px 20px", border: "1px solid #1a1a1a" },
  cardLabel:     { color: "#888", fontSize: 12, fontFamily: "DM Mono, monospace", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 10 },
  cardAmount:    { fontFamily: "DM Mono, monospace", fontWeight: 500, fontSize: 26, letterSpacing: "-1px" },
  section:       { marginBottom: 32 },
  sectionHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  sectionTitle:  { fontSize: 16, fontWeight: 800, color: "#fff", letterSpacing: "-0.3px" },
  seeAll:        { background: "none", border: "none", color: "#d4f542", fontSize: 13, cursor: "pointer", fontFamily: "Syne, sans-serif", fontWeight: 600 },
  txRow:         { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: 12, background: "#111", marginBottom: 8, transition: "background .15s", border: "1px solid #1a1a1a" },
  iconBtn:       { background: "#1a1a1a", border: "none", color: "#888", width: 30, height: 30, borderRadius: 8, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", transition: "background .15s" },
  toolbar:       { display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" },
  searchInput:   { flex: 1, minWidth: 200, background: "#111", border: "1px solid #222", borderRadius: 10, padding: "10px 16px", color: "#fff", fontFamily: "Syne, sans-serif", fontSize: 14 },
  filterGroup:   { display: "flex", gap: 6 },
  filterBtn:     { padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 13, transition: "all .2s" },
  overlay:       { position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)", animation: "fadeIn .2s ease" },
  modal:         { background: "#111", border: "1px solid #222", borderRadius: 20, padding: 28, width: "100%", maxWidth: 440, animation: "slideUp .3s ease" },
  formLabel:     { display: "block", color: "#666", fontSize: 12, fontFamily: "DM Mono, monospace", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 8 },
  formInput:     { width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 10, padding: "12px 14px", color: "#fff", fontFamily: "Syne, sans-serif", fontSize: 14 },
};