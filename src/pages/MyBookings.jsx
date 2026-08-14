import { useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const STATUS_LABEL = { pending: 'Pending', confirmed: 'Confirmed', cancelled: 'Cancelled', completed: 'Completed' };

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3000);
  };

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/v1/bookings/me');
      setBookings(res.data.bookings);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (booking) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.put(`/api/v1/booking/${booking._id}/cancel`);
      setBookings((prev) => prev.map((b) => (b._id === booking._id ? { ...b, status: 'cancelled' } : b)));
      showToast('Booking cancelled');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="main">
      <div className="page-head">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p className="page-sub">Everything you've booked, in one place.</p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="loading-dots">Loading bookings…</p>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h3>No bookings yet</h3>
          <p>Search for a hotel and book your first stay.</p>
        </div>
      ) : (
        bookings.map((b) => (
          <div className="booking-card" key={b._id}>
            <div>
              <h4>
                {b.hotel?.name} · {b.room?.roomType}
              </h4>
              <div className="booking-meta">
                <span>{new Date(b.checkInDate).toLocaleDateString()} → {new Date(b.checkOutDate).toLocaleDateString()}</span>
                <span>{b.guests} guest{b.guests > 1 ? 's' : ''}</span>
                <span>Rs {b.totalPrice.toLocaleString()}</span>
                <span>{b.paymentMethod}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className={`badge status-${b.status}`}>{STATUS_LABEL[b.status]}</span>
              {b.status !== 'cancelled' && b.status !== 'completed' && (
                <button className="btn btn-danger btn-sm" onClick={() => handleCancel(b)}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))
      )}

      {toast && <div className={`toast ${toast.isError ? 'toast-error' : ''}`}>{toast.message}</div>}
    </div>
  );
}
