import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ViewExpenses.css";

function ViewExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [reps, setReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [newExpense, setNewExpense] = useState({
    amount: '',
    expenseType: '',
    description: '',
    repId: ''
  });
  const [editExpense, setEditExpense] = useState({
    amount: '',
    expenseType: '',
    description: '',
    repId: ''
  });
  const [notification, setNotification] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isEditDropdownOpen, setIsEditDropdownOpen] = useState(false);

  // Fetch managers and expenses
  const testConnections = async () => {
    try {
      setLoading(true);

      const managersResponse = await axios.get("http://localhost:5001/managers");
      const expensesResponse = await axios.get("http://localhost:5001/expenses");

      const allManagers = Array.isArray(managersResponse.data)
        ? managersResponse.data
        : managersResponse.data.managers || [];

      const repsOnly = allManagers.filter(manager => manager.position === "Rep");
      setReps(repsOnly);

      setExpenses(Array.isArray(expensesResponse.data) ? expensesResponse.data : []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async () => {
    if (!newExpense.amount || !newExpense.expenseType || !newExpense.repId) {
      setNotification('Please fill in all required fields');
      setTimeout(() => setNotification(''), 3000);
      return;
    }

    try {
      const response = await axios.post("http://localhost:5001/expenses", {
        amount: Number(newExpense.amount),
        expenseType: newExpense.expenseType,
        description: newExpense.description,
        repId: newExpense.repId
      });

      setNotification('Expense added successfully!');
      setShowAddModal(false);
      setNewExpense({ amount: '', expenseType: '', description: '', repId: '' });
      testConnections(); // Refresh data

      // Clear notification after 3 seconds
      setTimeout(() => setNotification(''), 3000);
    } catch (err) {
      setNotification('Failed to add expense. Please try again.');
      setTimeout(() => setNotification(''), 3000);
    }
  };

  // Handle edit expense
  const handleEditExpense = (expense) => {
    setEditingExpense(expense);
    setEditExpense({
      amount: expense.amount,
      expenseType: expense.expenseType,
      description: expense.description || '',
      repId: expense.rep || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateExpense = async () => {
    if (!editExpense.amount || !editExpense.expenseType || !editExpense.repId) {
      setNotification('Please fill in all required fields');
      setTimeout(() => setNotification(''), 3000);
      return;
    }

    try {
      const response = await axios.put(`http://localhost:5001/expenses/${editingExpense._id}`, {
        amount: Number(editExpense.amount),
        expenseType: editExpense.expenseType,
        description: editExpense.description,
        repId: editExpense.repId
      });

      setNotification('Expense updated successfully!');
      setShowEditModal(false);
      setEditingExpense(null);
      setEditExpense({ amount: '', expenseType: '', description: '', repId: '' });
      testConnections(); // Refresh data

      // Clear notification after 3 seconds
      setTimeout(() => setNotification(''), 3000);
    } catch (err) {
      setNotification('Failed to update expense. Please try again.');
      setTimeout(() => setNotification(''), 3000);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;

    try {
      await axios.delete(`http://localhost:5001/expenses/${id}`);
      setNotification('Expense deleted successfully!');
      testConnections(); // Refresh data

      // Clear notification after 3 seconds
      setTimeout(() => setNotification(''), 3000);
    } catch (err) {
      setNotification('Failed to delete expense. Please try again.');
      setTimeout(() => setNotification(''), 3000);
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSelectedRepName = (repId) => {
    const rep = reps.find(r => r._id === repId);
    return rep ? `${rep.name} - ${rep.position}` : 'Select a Rep';
  };

  const getSelectedEditRepName = (repId) => {
    const rep = reps.find(r => r._id === repId);
    return rep ? `${rep.name} - ${rep.position}` : 'Select a Rep';
  };

  const filteredAndSortedExpenses = React.useMemo(() => {
    let filteredExpenses = expenses.filter(expense =>
      expense.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.expenseType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.repName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig.key) {
      filteredExpenses.sort((a, b) => {
        if (sortConfig.key === 'amount') {
          return sortConfig.direction === 'asc' 
            ? Number(a.amount) - Number(b.amount)
            : Number(b.amount) - Number(a.amount);
        }
        
        const aValue = a[sortConfig.key] || '';
        const bValue = b[sortConfig.key] || '';
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return filteredExpenses;
  }, [expenses, searchTerm, sortConfig]);

  useEffect(() => {
    testConnections();
  }, []);

  if (loading) {
    return (
      <div className="view-expenses-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <h2>Loading Expenses...</h2>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="view-expenses-container">
        <div className="error-message">
          <h2>Connection Error: {error}</h2>
          <button className="retry-button" onClick={testConnections}>
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="view-expenses-container">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-title">
          <h1>💼 Expense Management</h1>
          <p className="header-subtitle">Manage and track all business expenses</p>
        </div>
        <div className="header-buttons">
          <button 
            className="add-expense-btn"
            onClick={() => setShowAddModal(true)}
          >
            <span className="btn-icon">💰</span>
            Add New Expense
          </button>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div className="notification-message">
          <span className="notification-icon">✅</span>
          {notification}
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{expenses.length}</h3>
            <p>Total Expenses</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{reps.length}</h3>
            <p>Active Reps</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💵</div>
          <div className="stat-content">
            <h3>${expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0).toFixed(2)}</h3>
            <p>Total Amount</p>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="search-section">
        <div className="search-container">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search expenses by description, type, or rep name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                className="clear-search-btn"
                onClick={() => setSearchTerm('')}
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={testConnections}
        className="refresh-btn"
      >
        <span>🔄</span>
        Refresh Data
      </button>

      {/* Main Table Container */}
      {filteredAndSortedExpenses.length > 0 ? (
        <div className="expenses-table-container">
          <div className="table-header">
            <h2>📋 Expense Records</h2>
            <div className="table-info">
              Showing {filteredAndSortedExpenses.length} of {expenses.length} expenses
            </div>
          </div>

          <div className="table-wrapper">
            <table className="expenses-table">
              <thead>
                <tr>
                  <th 
                    className="sortable" 
                    onClick={() => handleSort('amount')}
                  >
                    💰 Amount
                    {sortConfig.key === 'amount' && (
                      <span className="sort-indicator">
                        {sortConfig.direction === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th 
                    className="sortable" 
                    onClick={() => handleSort('expenseType')}
                  >
                    🏷️ Type
                    {sortConfig.key === 'expenseType' && (
                      <span className="sort-indicator">
                        {sortConfig.direction === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th 
                    className="sortable" 
                    onClick={() => handleSort('description')}
                  >
                    📝 Description
                    {sortConfig.key === 'description' && (
                      <span className="sort-indicator">
                        {sortConfig.direction === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th 
                    className="sortable" 
                    onClick={() => handleSort('repName')}
                  >
                    👤 Rep Name
                    {sortConfig.key === 'repName' && (
                      <span className="sort-indicator">
                        {sortConfig.direction === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th>🎯 Position</th>
                  <th>⚙️ Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedExpenses.map((exp, index) => (
                  <tr key={exp._id} className="table-row" style={{ animationDelay: `${index * 0.05}s` }}>
                    <td>
                      <div className="amount-cell">
                        <span className="amount-value">
                          ${Number(exp.amount).toFixed(2)}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="expense-type-badge">
                        {exp.expenseType}
                      </span>
                    </td>
                    <td>
                      <div className="description-cell">
                        <span className="description" title={exp.description}>
                          {exp.description || "No description"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="rep-info">
                        <div className="rep-avatar">
                          {exp.repName ? exp.repName.charAt(0).toUpperCase() : '?'}
                        </div>
                        <span className="rep-name">
                          {exp.repName || "No Rep"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="position-badge">
                        {exp.repPosition || "-"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-edit"
                          onClick={() => handleEditExpense(exp)}
                          title="Edit expense"
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDelete(exp._id)}
                          title="Delete expense"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="expenses-table-container">
          <div className="empty-state">
            <div className="empty-content">
              <div className="empty-icon">📊</div>
              <h3>No expenses found</h3>
              <p>
                {searchTerm 
                  ? `No expenses match your search "${searchTerm}"`
                  : "Add some expenses to see them here."
                }
              </p>
              {!searchTerm && (
                <button 
                  className="add-first-expense-btn"
                  onClick={() => setShowAddModal(true)}
                >
                  <span>💰</span>
                  Add Your First Expense
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Add Expense Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <span className="modal-icon">💰</span>
                <h2>Add New Expense</h2>
              </div>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>💵 Amount *</label>
                  <div className="input-with-icon">
                    <span className="input-icon">$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                      placeholder="0.00"
                      className="amount-input"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>🏷️ Expense Type *</label>
                  <div className="input-with-icon">
                    <span className="input-icon">📂</span>
                    <input
                      type="text"
                      value={newExpense.expenseType}
                      onChange={(e) => setNewExpense({...newExpense, expenseType: e.target.value})}
                      placeholder="Travel, Food, Office Supplies..."
                      className="type-input"
                    />
                  </div>
                </div>
              </div>
              
              <div className="form-group">
                <label>📝 Description</label>
                <div className="textarea-wrapper">
                  <textarea
                    value={newExpense.description}
                    onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                    placeholder="Enter detailed description of the expense..."
                    rows="3"
                    className="description-textarea"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>👤 Assign to Rep *</label>
                <div className="custom-select-wrapper">
                  <div 
                    className={`custom-select ${isDropdownOpen ? 'open' : ''}`}
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    <div className="select-display">
                      <span className="select-icon">👤</span>
                      <span className="select-text">
                        {newExpense.repId ? getSelectedRepName(newExpense.repId) : 'Choose a representative'}
                      </span>
                      <span className={`dropdown-arrow ${isDropdownOpen ? 'open' : ''}`}>▼</span>
                    </div>
                    {isDropdownOpen && (
                      <div className="dropdown-options">
                        {reps.length > 0 ? (
                          reps.map(rep => (
                            <div
                              key={rep._id}
                              className={`dropdown-option ${newExpense.repId === rep._id ? 'selected' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setNewExpense({...newExpense, repId: rep._id});
                                setIsDropdownOpen(false);
                              }}
                            >
                              <div className="rep-option">
                                <div className="rep-avatar-small">
                                  {rep.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="rep-details">
                                  <div className="rep-name-small">{rep.name}</div>
                                  <div className="rep-position-small">{rep.position}</div>
                                </div>
                                {newExpense.repId === rep._id && (
                                  <span className="selected-check">✓</span>
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="dropdown-option disabled">
                            <span className="no-reps-message">No representatives available</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handleAddExpense}
              >
                <span>💾</span>
                Add Expense
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Edit Expense Modal */}
      {showEditModal && editingExpense && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <span className="modal-icon">✏️</span>
                <h2>Edit Expense</h2>
              </div>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>💵 Amount *</label>
                  <div className="input-with-icon">
                    <span className="input-icon">$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={editExpense.amount}
                      onChange={(e) => setEditExpense({...editExpense, amount: e.target.value})}
                      placeholder="0.00"
                      className="amount-input"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>🏷️ Expense Type *</label>
                  <div className="input-with-icon">
                    <span className="input-icon">📂</span>
                    <input
                      type="text"
                      value={editExpense.expenseType}
                      onChange={(e) => setEditExpense({...editExpense, expenseType: e.target.value})}
                      placeholder="Travel, Food, Office Supplies..."
                      className="type-input"
                    />
                  </div>
                </div>
              </div>
              
              <div className="form-group">
                <label>📝 Description</label>
                <div className="textarea-wrapper">
                  <textarea
                    value={editExpense.description}
                    onChange={(e) => setEditExpense({...editExpense, description: e.target.value})}
                    placeholder="Enter detailed description of the expense..."
                    rows="3"
                    className="description-textarea"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>👤 Assign to Rep *</label>
                <div className="custom-select-wrapper">
                  <div 
                    className={`custom-select ${isEditDropdownOpen ? 'open' : ''}`}
                    onClick={() => setIsEditDropdownOpen(!isEditDropdownOpen)}
                  >
                    <div className="select-display">
                      <span className="select-icon">👤</span>
                      <span className="select-text">
                        {editExpense.repId ? getSelectedEditRepName(editExpense.repId) : 'Choose a representative'}
                      </span>
                      <span className={`dropdown-arrow ${isEditDropdownOpen ? 'open' : ''}`}>▼</span>
                    </div>
                    {isEditDropdownOpen && (
                      <div className="dropdown-options">
                        {reps.length > 0 ? (
                          reps.map(rep => (
                            <div
                              key={rep._id}
                              className={`dropdown-option ${editExpense.repId === rep._id ? 'selected' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditExpense({...editExpense, repId: rep._id});
                                setIsEditDropdownOpen(false);
                              }}
                            >
                              <div className="rep-option">
                                <div className="rep-avatar-small">
                                  {rep.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="rep-details">
                                  <div className="rep-name-small">{rep.name}</div>
                                  <div className="rep-position-small">{rep.position}</div>
                                </div>
                                {editExpense.repId === rep._id && (
                                  <span className="selected-check">✓</span>
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="dropdown-option disabled">
                            <span className="no-reps-message">No representatives available</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => setShowEditModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handleUpdateExpense}
              >
                <span>💾</span>
                Update Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewExpenses;