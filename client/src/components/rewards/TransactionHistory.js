import React, { useState, useEffect } from 'react';
import { getTransactionHistory } from '../../services/rewardService';
import './TransactionHistory.css';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const data = await getTransactionHistory();
        console.log('Student transaction data:', data);
        setTransactions(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching transactions:', err);
        setError('Failed to load transaction history');
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  if (loading) return <div className="alert alert-info">Loading transactions...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (transactions.length === 0) return <div className="alert alert-warning">No transactions found. Try earning or redeeming some points!</div>;

  // Calculate total points
  const totalEarned = transactions
    .filter(t => t.type === 'earned')
    .reduce((sum, t) => sum + t.points, 0);
    
  const totalSpent = transactions
    .filter(t => t.type === 'spent')
    .reduce((sum, t) => sum + t.points, 0);

  const currentBalance = totalEarned - totalSpent;

  return (
    <div className="transaction-history">
      <div className="transaction-summary">
        <div className="summary-cards">
          <div className="summary-card">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Points Earned</h5>
                <p className="card-text">{totalEarned}</p>
              </div>
            </div>
          </div>
          <div className="summary-card">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Points Spent</h5>
                <p className="card-text">{totalSpent}</p>
              </div>
            </div>
          </div>
          <div className="summary-card">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Current Balance</h5>
                <p className="card-text">{currentBalance}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <h4 className="subsection-title">Transaction Details</h4>

      <div className="transaction-table-container">
        <table className="transaction-table">
          <thead>
            <tr>
              <th className="date-col">Date</th>
              <th className="type-col">Type</th>
              <th className="points-col">Points</th>
              <th className="desc-col">Description</th>
              <th className="price-col">Original Price</th>
              <th className="price-col">Discounted Price</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(transaction => (
              <tr key={transaction._id}>
                <td className="date-col">{new Date(transaction.date).toLocaleString()}</td>
                <td className="type-col text-center">
                  <span className={`status-badge ${transaction.type === 'earned' ? 'earned' : 'spent'}`}>
                    {transaction.type === 'earned' ? 'Earned' : 'Spent'}
                  </span>
                </td>
                <td className="points-col text-center">{transaction.points}</td>
                <td className="desc-col">{transaction.description}</td>
                <td className="price-col text-right">
                  {transaction.originalPrice 
                    ? `₹${transaction.originalPrice.toFixed(2)}` 
                    : '-'}
                </td>
                <td className="price-col text-right">
                  {transaction.discountedPrice 
                    ? `₹${transaction.discountedPrice.toFixed(2)}` 
                    : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionHistory; 