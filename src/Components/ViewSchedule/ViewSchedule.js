import React, { useEffect, useState } from "react";
import axios from "axios";
import "../ViewSchedule/ViewSchedule.css";

function ViewSchedule() {
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [newManagerData, setNewManagerData] = useState({
    name: "",
    age: "",
    email: "",
    phone_number: "",
    address: "",
    salary: "",
    position: "",
    work_experience: "",
    work_started_date: "",
    working_place: "",
  });

  // Fetch all managers
  const fetchManagers = () => {
    setLoading(true);
    axios
      .get("http://localhost:5001/managers")
      .then((res) => {
        if (Array.isArray(res.data)) setManagers(res.data);
        else if (res.data.managers && Array.isArray(res.data.managers))
          setManagers(res.data.managers);
        else setManagers([]);
      })
      .catch(() => setError("Failed to fetch managers"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchManagers();
  }, []);

  const showMessageFor = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this staff member?")) return;
    axios
      .delete(`http://localhost:5001/managers/${id}`)
      .then(() => {
        fetchManagers();
        showMessageFor("Deleted successfully!");
      })
      .catch((err) => console.error(err));
  };

  const handleEdit = (manager) => {
    setEditingId(manager._id);
    setFormData({ ...manager });
    setShowPopup(true);
  };

  const handleSave = (id) => {
    // Validation for edit
    if (!formData.name || !formData.email || !formData.position) {
      showMessageFor("Please fill in required fields (Name, Email, Position)");
      return;
    }
    
    axios
      .put(`http://localhost:5001/managers/${id}`, formData)
      .then(() => {
        setEditingId(null);
        setShowPopup(false);
        fetchManagers();
        showMessageFor("Updated successfully!");
      })
      .catch((err) => {
        console.error(err);
        showMessageFor("Failed to update staff member");
      });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({});
    setShowPopup(false);
  };

  const handleAddClick = () => setShowPopup(true);

  const handleSaveNewManager = () => {
    if (!newManagerData.name || !newManagerData.email || !newManagerData.position) {
      showMessageFor("Please fill in required fields (Name, Email, Position)");
      return;
    }
    axios
      .post("http://localhost:5001/managers", newManagerData)
      .then(() => {
        fetchManagers();
        showMessageFor("Added successfully!");
        setShowPopup(false);
        setNewManagerData({
          name: "",
          age: "",
          email: "",
          phone_number: "",
          address: "",
          salary: "",
          position: "",
          work_experience: "",
          work_started_date: "",
          working_place: "",
        });
      })
      .catch((err) => {
        console.error(err);
        showMessageFor("Failed to add staff member");
      });
  };

  const formatSalary = (salary) => (salary ? `$${parseInt(salary).toLocaleString()}` : "-");
  const formatDate = (date) => (date ? new Date(date).toLocaleDateString() : "-");

  // Helper function to get placeholders
  const getPlaceholder = (field) => {
    const placeholders = {
      name: "Enter full name",
      age: "Enter age",
      email: "Enter email address",
      phone_number: "Enter phone number",
      address: "Enter full address",
      salary: "Enter salary amount",
      position: "Enter job position (Store Manager/Rep)",
      work_experience: "Years of experience",
      work_started_date: "Select start date",
      working_place: "Enter workplace location"
    };
    return placeholders[field] || "";
  };

  // Helper function to update form data
  const updateFormData = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  if (loading)
    return (
      <div className="view-schedule-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading staff members...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="view-schedule-container">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchManagers} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );

  return (
    <div className="view-schedule-container">
      <div className="page-header">
        <h1>Staff Management</h1>
        <button className="add-staff-btn" onClick={handleAddClick}>
          + Add Staff Member
        </button>
      </div>

      {message && <div className="notification-message">{message}</div>}

      {/* Add/Edit Staff Modal */}
      {showPopup && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && handleCancel()}>
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingId ? 'Edit Staff Member' : 'Add New Staff Member'}</h2>
              <button className="close-btn" onClick={handleCancel}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                {Object.entries(editingId ? formData : newManagerData).map(([key, value]) => (
                  <div key={key} className="form-group">
                    <label>
                      {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      {(key === 'name' || key === 'email' || key === 'position') && <span className="required">*</span>}
                    </label>
                    {key === "position" ? (
                      <select
                        value={value || ""}
                        onChange={(e) => {
                          if (editingId) {
                            updateFormData(key, e.target.value);
                          } else {
                            setNewManagerData({ ...newManagerData, [key]: e.target.value });
                          }
                        }}
                        className="form-input required-field"
                      >
                        <option value="">Select Position</option>
                        <option value="Store Manager">Store Manager</option>
                        <option value="Rep">Rep</option>
                      </select>
                    ) : (
                      <input
                        type={
                          key === "age" || key === "salary" ? "number" : 
                          key === "work_started_date" ? "date" : 
                          key === "email" ? "email" :
                          key === "phone_number" ? "tel" : "text"
                        }
                        value={value || ""}
                        placeholder={getPlaceholder(key)}
                        onChange={(e) => {
                          if (editingId) {
                            updateFormData(key, e.target.value);
                          } else {
                            setNewManagerData({ ...newManagerData, [key]: e.target.value });
                          }
                        }}
                        className={`form-input ${(key === 'name' || key === 'email' || key === 'position') ? 'required-field' : ''}`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={handleCancel}>Cancel</button>
              <button 
                className="btn-primary" 
                onClick={editingId ? () => handleSave(editingId) : handleSaveNewManager}
              >
                {editingId ? 'Update' : 'Add'} Staff Member
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Staff Table */}
      <div className="table-wrapper">
        <table className="staff-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Age</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Salary</th>
              <th>Position</th>
              <th>Experience</th>
              <th>Started</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {managers.map((m) => (
              <tr key={m._id} className={editingId === m._id ? 'editing' : ''}>
                <td className="staff-name">{m.name}</td>
                <td className="age-value">{m.age || "-"}</td>
                <td className="email-value">{m.email}</td>
                <td className="phone-value">{m.phone_number || "-"}</td>
                <td className="address-value" title={m.address}>{m.address || "-"}</td>
                <td className="salary-value">{formatSalary(m.salary)}</td>
                <td><span className="position-badge">{m.position}</span></td>
                <td className="experience-value">{m.work_experience || "-"}</td>
                <td className="date-value">{formatDate(m.work_started_date)}</td>
                <td className="location-value">{m.working_place || "-"}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-edit" onClick={() => handleEdit(m)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(m._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewSchedule;