import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  const categories = ['Food', 'Transportation', 'Utilities', 'Entertainment', 'Shopping', 'Health', 'Education', 'Other'];
  const colors = {
    Food: '#FF99CC',
    Transportation: '#FFB3D9',
    Utilities: '#A5D6A7',
    Entertainment: '#81C784',
    Shopping: '#66BB6A',
    Health: '#FFE5F0',
    Education: '#C8E6C9',
    Other: '#E8F5E9',
  };

  useEffect(() => {
    const savedExpenses = localStorage.getItem('expenses');
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || '' : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount || !formData.date) {
      alert('Please fill in title, amount, and date');
      return;
    }

    if (editingId) {
      setExpenses(expenses.map(expense =>
        expense.id === editingId ? { ...formData, id: editingId } : expense
      ));
      setEditingId(null);
    } else {
      const newExpense = {
        ...formData,
        id: Date.now(),
      };
      setExpenses([newExpense, ...expenses]);
    }

    setFormData({
      title: '',
      amount: '',
      category: 'Food',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  const handleEdit = (expense) => {
    setFormData(expense);
    setEditingId(expense.id);
    window.scrollTo(0, 0);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      setExpenses(expenses.filter(expense => expense.id !== id));
    }
  };

  const filteredExpenses = expenses.filter(expense => {
    const matchCategory = filterCategory === 'All' || expense.category === filterCategory;
    const matchStartDate = !filterStartDate || expense.date >= filterStartDate;
    const matchEndDate = !filterEndDate || expense.date <= filterEndDate;
    return matchCategory && matchStartDate && matchEndDate;
  });

  const sortedExpenses = [...filteredExpenses].sort((a, b) => new Date(b.date) - new Date(a.date));

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const categoryData = filteredExpenses.reduce((acc, expense) => {
    const existing = acc.find(item => item.name === expense.category);
    if (existing) {
      existing.value += expense.amount;
    } else {
      acc.push({ name: expense.category, value: expense.amount });
    }
    return acc;
  }, []);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>💰 Expense Tracker</h1>
        <p style={styles.subtitle}>Manage and track your spending</p>
      </header>

      <div style={styles.content}>
        {/* Form Section */}
        <section style={styles.formSection}>
          <h2 style={styles.sectionTitle}>{editingId ? 'Edit Expense' : 'Add New Expense'}</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGrid}>
              <input
                type="text"
                name="title"
                placeholder="Expense title"
                value={formData.title}
                onChange={handleInputChange}
                style={styles.input}
              />
              <input
                type="number"
                name="amount"
                placeholder="Amount"
                value={formData.amount}
                onChange={handleInputChange}
                step="0.01"
                style={styles.input}
              />
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                style={styles.input}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                style={styles.input}
              />
            </div>
            <textarea
              name="notes"
              placeholder="Notes (optional)"
              value={formData.notes}
              onChange={handleInputChange}
              style={styles.textarea}
            />
            <div style={styles.buttonGroup}>
              <button type="submit" style={styles.submitBtn}>
                {editingId ? '✓ Update Expense' : '+ Add Expense'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setFormData({
                      title: '',
                      amount: '',
                      category: 'Food',
                      date: new Date().toISOString().split('T')[0],
                      notes: '',
                    });
                  }}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Summary Section */}
        {filteredExpenses.length > 0 && (
          <section style={styles.summarySection}>
            <h2 style={styles.sectionTitle}>Summary</h2>
            <div style={styles.summaryTop}>
              <div style={styles.totalCard}>
                <p style={styles.totalLabel}>Total Spent</p>
                <p style={styles.totalAmount}>PKR {totalAmount.toFixed(2)}</p>
              </div>
            </div>

            <div style={styles.chartsGrid}>
              {categoryData.length > 0 && (
                <div style={styles.chartContainer}>
                  <h3 style={styles.chartTitle}>By Category</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={colors[entry.name] || '#8884d8'} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `PKR ${value.toFixed(2)}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {categoryData.length > 0 && (
                <div style={styles.chartContainer}>
                  <h3 style={styles.chartTitle}>Amount by Category</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={categoryData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => `PKR ${value.toFixed(2)}`} />
                      <Bar dataKey="value" fill="#FF99CC" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Filter Section */}
        <section style={styles.filterSection}>
          <h2 style={styles.sectionTitle}>Filter Expenses</h2>
          <div style={styles.filterGrid}>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              style={styles.filterInput}
            >
              <option value="All">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <input
              type="date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
              placeholder="Start Date"
              style={styles.filterInput}
            />
            <input
              type="date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
              placeholder="End Date"
              style={styles.filterInput}
            />
            <button
              onClick={() => {
                setFilterCategory('All');
                setFilterStartDate('');
                setFilterEndDate('');
              }}
              style={styles.clearFilterBtn}
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* Expenses List */}
        <section style={styles.listSection}>
          <h2 style={styles.sectionTitle}>
            Recent Expenses {sortedExpenses.length > 0 && `(${sortedExpenses.length})`}
          </h2>

          {sortedExpenses.length === 0 ? (
            <p style={styles.emptyMessage}>
              {expenses.length === 0 ? 'No expenses yet. Add one to get started!' : 'No expenses match your filters.'}
            </p>
          ) : (
            <div style={styles.expensesList}>
              {sortedExpenses.map(expense => (
                <div key={expense.id} style={styles.expenseCard}>
                  <div style={styles.expenseHeader}>
                    <div style={styles.expenseInfo}>
                      <h3 style={styles.expenseTitle}>{expense.title}</h3>
                      <p style={styles.expenseDate}>
                        {new Date(expense.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div style={styles.expenseAmount}>
                      <p style={styles.amount}>PKR {expense.amount.toFixed(2)}</p>
                      <p style={{ ...styles.categoryBadge, backgroundColor: colors[expense.category] || '#FFE5F0' }}>
                        {expense.category}
                      </p>
                    </div>
                  </div>
                  {expense.notes && (
                    <p style={styles.expenseNotes}>📝 {expense.notes}</p>
                  )}
                  <div style={styles.actionButtons}>
                    <button
                      onClick={() => handleEdit(expense)}
                      style={styles.editBtn}
                    >
                      ✎ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      style={styles.deleteBtn}
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFE5F0 0%, #E8F5E9 100%)',
    padding: '2rem',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  header: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  title: {
    fontSize: '2.5rem',
    color: '#C2185B',
    margin: '0 0 0.5rem 0',
    fontWeight: '700',
  },
  subtitle: {
    fontSize: '1rem',
    color: '#558B2F',
    margin: '0',
  },
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  formSection: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    marginBottom: '2rem',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#C2185B',
    marginTop: '0',
    marginBottom: '1.5rem',
    fontWeight: '600',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  input: {
    padding: '0.75rem',
    border: '2px solid #FFB3D9',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    transition: 'border-color 0.3s',
    boxSizing: 'border-box',
  },
  textarea: {
    padding: '0.75rem',
    border: '2px solid #FFB3D9',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    minHeight: '80px',
    resize: 'vertical',
    boxSizing: 'border-box',
  },
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
  },
  submitBtn: {
    padding: '0.75rem 1.5rem',
    background: 'linear-gradient(135deg, #FF99CC 0%, #FFB3D9 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    flex: 1,
  },
  cancelBtn: {
    padding: '0.75rem 1.5rem',
    background: '#E8F5E9',
    color: '#558B2F',
    border: '2px solid #A5D6A7',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  summarySection: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    marginBottom: '2rem',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  summaryTop: {
    marginBottom: '2rem',
  },
  totalCard: {
    background: 'linear-gradient(135deg, #FFE5F0 0%, #FFB3D9 100%)',
    padding: '1.5rem',
    borderRadius: '12px',
    textAlign: 'center',
  },
  totalLabel: {
    color: '#C2185B',
    fontSize: '0.95rem',
    fontWeight: '600',
    margin: '0 0 0.5rem 0',
  },
  totalAmount: {
    color: '#C2185B',
    fontSize: '2rem',
    fontWeight: '700',
    margin: '0',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '1.5rem',
  },
  chartContainer: {
    background: '#FAFAFA',
    padding: '1.5rem',
    borderRadius: '12px',
  },
  chartTitle: {
    color: '#558B2F',
    fontSize: '1.1rem',
    marginTop: '0',
    marginBottom: '1rem',
    fontWeight: '600',
  },
  filterSection: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    marginBottom: '2rem',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '1rem',
  },
  filterInput: {
    padding: '0.75rem',
    border: '2px solid #A5D6A7',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  clearFilterBtn: {
    padding: '0.75rem 1.5rem',
    background: '#E8F5E9',
    color: '#558B2F',
    border: '2px solid #A5D6A7',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  listSection: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  expensesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  expenseCard: {
    background: '#FAFAFA',
    padding: '1.5rem',
    borderRadius: '12px',
    border: '2px solid #FFE5F0',
    transition: 'all 0.3s',
  },
  expenseHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
    gap: '1rem',
  },
  expenseInfo: {
    flex: 1,
  },
  expenseTitle: {
    color: '#C2185B',
    fontSize: '1.1rem',
    margin: '0 0 0.3rem 0',
    fontWeight: '600',
  },
  expenseDate: {
    color: '#999',
    fontSize: '0.9rem',
    margin: '0',
  },
  expenseAmount: {
    textAlign: 'right',
  },
  amount: {
    color: '#558B2F',
    fontSize: '1.3rem',
    fontWeight: '700',
    margin: '0 0 0.3rem 0',
  },
  categoryBadge: {
    display: 'inline-block',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'white',
    margin: '0',
  },
  expenseNotes: {
    color: '#666',
    fontSize: '0.9rem',
    margin: '0.5rem 0 1rem 0',
    fontStyle: 'italic',
  },
  actionButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  editBtn: {
    padding: '0.5rem 1rem',
    background: '#FFE5F0',
    color: '#C2185B',
    border: '1px solid #FFB3D9',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  deleteBtn: {
    padding: '0.5rem 1rem',
    background: '#E8F5E9',
    color: '#558B2F',
    border: '1px solid #A5D6A7',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  emptyMessage: {
    textAlign: 'center',
    color: '#999',
    padding: '2rem',
    fontSize: '1rem',
  },
};
