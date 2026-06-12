import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getTransactionHistory } from '../../services/rewardService'; // Import the service function

const AdminTransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentFilter, setStudentFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('earned'); // Set default to 'earned'

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async (studentId = '') => {
    setLoading(true);
    setError('');
    try {
      console.log('Attempting to filter by studentId:', studentId);
      
      // Use the service function with fetchAll=true for admin
      const data = await getTransactionHistory(studentId, !studentId); // Only fetchAll if no studentId
      console.log('Transactions response:', data);
      
      if (Array.isArray(data)) {
        // Only store transactions of type 'earned'
        const earnedTransactions = data.filter(t => t.type === 'earned');
        setTransactions(earnedTransactions);
        
        if (studentId && earnedTransactions.length === 0) {
          setError(`No transactions found for student: ${studentId}`);
        }
      } else {
        console.error('Response is not an array:', data);
        setError('Invalid response format from server');
      }
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setError(`Failed to load transaction history: ${err.response?.data?.msg || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStudentFilterChange = (e) => {
    setStudentFilter(e.target.value);
  };

  return (
    <div className="admin-transaction-history">
      <div className="filters mb-4">
        <div className="row">
          <div className="col-md-12 mb-3">
            <label htmlFor="studentFilter" className="form-label">Student ID:</label>
            <div className="input-group">
              <input
                type="text"
                id="studentFilter"
                value={studentFilter}
                onChange={handleStudentFilterChange}
                className="form-control"
                placeholder="Enter student ID"
              />
              <button 
                onClick={() => fetchTransactions(studentFilter)}
                className="btn btn-primary"
              >
                Filter
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading && <div className="alert alert-info">Loading transactions...</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      
      {!loading && !error && transactions.length === 0 && (
        <div className="alert alert-warning">
          No earned point transactions found. Try approving some reward requests.
        </div>
      )}
      
      {!loading && !error && transactions.length > 0 && (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>Date</th>
                <th>Student ID</th>
                <th>Type</th>
                <th>Points</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(transaction => (
                <tr key={transaction._id || Math.random().toString()}>
                  <td>{new Date(transaction.date).toLocaleString()}</td>
                  <td>
                    {/* Handle ObjectId appropriately */}
                    {typeof transaction.student === 'object' 
                      ? transaction.student.name || transaction.student._id 
                      : transaction.student}
                  </td>
                  <td>
                    <span className="badge bg-success">
                      Earned
                    </span>
                  </td>
                  <td>{transaction.points}</td>
                  <td>{transaction.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminTransactionHistory; 