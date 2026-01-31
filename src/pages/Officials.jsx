import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import './Officials.css';

const CATEGORIES = [
  'Transport', 'Education', 'Safety', 'Women Safety', 
  'Healthcare', 'Environment', 'Infrastructure', 
  'Employment', 'Housing', 'Other'
];

const Officials = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('petitions');
  const [petitions, setPetitions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  
  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteType, setDeleteType] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchData();
  }, [user, navigate, activeTab, searchTerm, categoryFilter, locationFilter, statusFilter, sortBy]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'petitions') {
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (categoryFilter) params.append('category', categoryFilter);
        if (locationFilter) params.append('location', locationFilter);
        if (sortBy) params.append('sort', sortBy);
        
        const { data } = await axios.get(`/officials/petitions?${params.toString()}`);
        setPetitions(data);
      } else {
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (categoryFilter) params.append('category', categoryFilter);
        if (locationFilter) params.append('location', locationFilter);
        if (statusFilter) params.append('status', statusFilter);
        if (sortBy) params.append('sort', sortBy);
        
        const { data } = await axios.get(`/officials/polls?${params.toString()}`);
        setPolls(data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImplementPetition = async (petitionId) => {
    if (!window.confirm('Are you sure you want to implement this petition?')) return;
    
    try {
      await axios.put(`/officials/petitions/${petitionId}/implement`);
      alert('Petition marked as implemented! Users have been notified.');
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to implement petition');
    }
  };

  const openDeleteModal = (item, type) => {
    setDeleteItem(item);
    setDeleteType(type);
    setDeleteReason('');
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteReason.trim()) {
      alert('Please provide a reason for deletion');
      return;
    }
    
    try {
      if (deleteType === 'petition') {
        await axios.delete(`/officials/petitions/${deleteItem._id}`, {
          data: { reason: deleteReason }
        });
        alert('Petition deleted! Users have been notified.');
      } else {
        await axios.delete(`/officials/polls/${deleteItem._id}`, {
          data: { reason: deleteReason }
        });
        alert('Poll deleted! Users have been notified.');
      }
      setShowDeleteModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="officials">
      <div className="officials-header">
        <h1>Officials Dashboard</h1>
        <p>Manage achieved petitions and polls</p>
      </div>

      <div className="officials-tabs">
        <button
          className={`tab ${activeTab === 'petitions' ? 'active' : ''}`}
          onClick={() => setActiveTab('petitions')}
        >
          Achieved Petitions
        </button>
        <button
          className={`tab ${activeTab === 'polls' ? 'active' : ''}`}
          onClick={() => setActiveTab('polls')}
        >
          All Polls
        </button>
      </div>

      <div className="officials-filters">
        <input
          type="text"
          placeholder="🔍 Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="filter-input"
        />
        
        <input
          type="text"
          placeholder="📍 Location..."
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="filter-input"
        />
        
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="filter-select"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        {activeTab === 'polls' && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </select>
        )}

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="filter-select"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          {activeTab === 'petitions' && <option value="mostSignatures">Most Signatures</option>}
          {activeTab === 'polls' && <option value="mostVotes">Most Votes</option>}
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="officials-content">
          {activeTab === 'petitions' ? (
            petitions.length === 0 ? (
              <div className="empty-message">No achieved petitions found</div>
            ) : (
              <div className="items-grid">
                {petitions.map(petition => (
                  <div key={petition._id} className="official-card">
                    <div className="card-header">
                      <span className="category-badge">{petition.category}</span>
                      <span className={`status-badge ${petition.status}`}>
                        {petition.status}
                      </span>
                    </div>
                    
                    <h3>{petition.title}</h3>
                    <p className="description">{petition.description}</p>
                    
                    <div className="card-meta">
                      <div className="meta-item">
                        <strong>Location:</strong> {petition.location}
                      </div>
                      <div className="meta-item">
                        <strong>Signatures:</strong> {petition.signatures.length} / {petition.targetSignatures}
                      </div>
                      <div className="meta-item">
                        <strong>Created by:</strong> {petition.createdBy?.name}
                      </div>
                      <div className="meta-item">
                        <strong>Email:</strong> {petition.createdBy?.email}
                      </div>
                      <div className="meta-item">
                        <strong>Created:</strong> {formatDate(petition.createdAt)}
                      </div>
                    </div>

                    <div className="card-actions">
                      {petition.status === 'achieved' && (
                        <button
                          onClick={() => handleImplementPetition(petition._id)}
                          className="btn-implement"
                        >
                          ✓ Implement Petition
                        </button>
                      )}
                      {petition.status === 'implemented' && (
                        <span className="implemented-text">
                          ✓ Implemented on {formatDate(petition.implementedAt)}
                        </span>
                      )}
                      <button
                        onClick={() => openDeleteModal(petition, 'petition')}
                        className="btn-delete"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            polls.length === 0 ? (
              <div className="empty-message">No polls found</div>
            ) : (
              <div className="items-grid">
                {polls.map(poll => (
                  <div key={poll._id} className="official-card">
                    <div className="card-header">
                      <span className="category-badge">{poll.category}</span>
                      <span className={`status-badge ${poll.status}`}>
                        {poll.status}
                      </span>
                    </div>
                    
                    <h3>{poll.question}</h3>
                    <p className="description">{poll.description}</p>
                    
                    <div className="poll-options">
                      {poll.options.map((option, idx) => (
                        <div key={idx} className="poll-option-display">
                          <span>{option.text}</span>
                          <span className="vote-count">{option.votes.length} votes</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="card-meta">
                      <div className="meta-item">
                        <strong>Location:</strong> {poll.location}
                      </div>
                      <div className="meta-item">
                        <strong>Total Votes:</strong> {poll.options.reduce((sum, opt) => sum + opt.votes.length, 0)}
                      </div>
                      <div className="meta-item">
                        <strong>Created by:</strong> {poll.createdBy?.name}
                      </div>
                      <div className="meta-item">
                        <strong>Email:</strong> {poll.createdBy?.email}
                      </div>
                      <div className="meta-item">
                        <strong>End Date:</strong> {formatDate(poll.endDate)}
                      </div>
                    </div>

                    <div className="card-actions">
                      <button
                        onClick={() => openDeleteModal(poll, 'poll')}
                        className="btn-delete"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Delete {deleteType === 'petition' ? 'Petition' : 'Poll'}</h2>
            <p>
              You are about to delete: <strong>{deleteType === 'petition' ? deleteItem.title : deleteItem.question}</strong>
            </p>
            <p className="warning-text">
              ⚠️ Users will be notified about this deletion. Please provide a reason:
            </p>
            <textarea
              placeholder="Enter reason for deletion (required)"
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              rows="4"
              className="reason-textarea"
            />
            <div className="modal-actions">
              <button onClick={handleDelete} className="btn-confirm-delete">
                Delete & Notify Users
              </button>
              <button onClick={() => setShowDeleteModal(false)} className="btn-cancel">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Officials;
