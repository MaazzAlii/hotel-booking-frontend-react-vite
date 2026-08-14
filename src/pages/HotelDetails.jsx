import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HotelDetails() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();

  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const [dates, setDates] = useState({ checkInDate: '', checkOutDate: '', guests: 1 });
  const [availability, setAvailability] = useState({});
  const [bookingRoomId, setBookingRoomId] = useState(null);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const showToast = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3000);
  };

  const loadHotel = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [hotelRes, reviewsRes] = await Promise.all([
        api.get(`/api/v1/hotel/${id}`),
        api.get(`/api/v1/hotel/${id}/reviews`),
      ]);
      setHotel(hotelRes.data.hotel);
      setRooms(hotelRes.data.rooms);
      setReviews(reviewsRes.data.reviews);
      setAvgRating(reviewsRes.data.avgRating);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadHotel();
  }, [loadHotel]);

  const checkRoomAvailability = async (roomId) => {
    if (!dates.checkInDate || !dates.checkOutDate) {
      showToast('Pick check-in and check-out dates first', true);
      return;
    }
    try {
      const res = await api.get(`/api/v1/room/${roomId}/availability`, { params: dates });
      setAvailability((prev) => ({ ...prev, [roomId]: res.data.isAvailable }));
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleBook = async (roomId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to book a room', true);
      return;
    }
    if (!dates.checkInDate || !dates.checkOutDate) {
      showToast('Pick check-in and check-out dates first', true);
      return;
    }

    setBookingRoomId(roomId);
    try {
      await api.post('/api/v1/booking/new', { roomId, ...dates });
      showToast('Booking confirmed! Check My Bookings.');
      setAvailability((prev) => ({ ...prev, [roomId]: false }));
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setBookingRoomId(null);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/api/v1/hotel/${id}/review`, reviewForm);
      showToast('Review submitted');
      loadHotel();
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      showToast(err.message, true);
    }
  };

  if (loading) return <div className="main"><p className="loading-dots">Loading hotel…</p></div>;
  if (error) return <div className="main"><div className="error-banner">{error}</div></div>;
  if (!hotel) return null;

  return (
    <div className="main">
      <div className="page-head">
        <div>
          <h1 className="page-title">{hotel.name}</h1>
          <p className="page-sub">
            {hotel.address}, {hotel.city} · {hotel.contact}
            {avgRating > 0 && ` · ★ ${avgRating.toFixed(1)}`}
          </p>
        </div>
      </div>

      {hotel.description && <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>{hotel.description}</p>}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Check dates</h3>
        <div className="field-row">
          <div className="field">
            <label>Check-in</label>
            <input
              type="date"
              value={dates.checkInDate}
              onChange={(e) => setDates({ ...dates, checkInDate: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Check-out</label>
            <input
              type="date"
              value={dates.checkOutDate}
              onChange={(e) => setDates({ ...dates, checkOutDate: e.target.value })}
            />
          </div>
        </div>
        <div className="field" style={{ maxWidth: 140 }}>
          <label>Guests</label>
          <input
            type="number"
            min="1"
            value={dates.guests}
            onChange={(e) => setDates({ ...dates, guests: Number(e.target.value) })}
          />
        </div>
      </div>

      <h3>Rooms</h3>
      {rooms.length === 0 ? (
        <div className="empty-state">
          <h3>No rooms listed yet</h3>
        </div>
      ) : (
        <div className="room-list">
          {rooms.map((room) => (
            <div className="room-card" key={room._id}>
              <div>
                <h4>{room.roomType}</h4>
                <div className="price">Rs {room.pricePerNight.toLocaleString()} / night</div>
                {room.amenities?.length > 0 && (
                  <div className="amenities">
                    {room.amenities.map((a) => (
                      <span className="pill" key={a}>
                        {a}
                      </span>
                    ))}
                  </div>
                )}
                {availability[room._id] === false && (
                  <p style={{ color: 'var(--red)', fontSize: 13, marginTop: 6 }}>Not available for those dates</p>
                )}
                {availability[room._id] === true && (
                  <p style={{ color: 'var(--primary-dark)', fontSize: 13, marginTop: 6 }}>Available!</p>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => checkRoomAvailability(room._id)}>
                  Check availability
                </button>
                <button
                  className="btn btn-gold btn-sm"
                  onClick={() => handleBook(room._id)}
                  disabled={bookingRoomId === room._id}
                >
                  {bookingRoomId === room._id ? 'Booking…' : 'Book now'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h3 style={{ marginTop: 32 }}>Reviews {reviews.length > 0 && `(${reviews.length})`}</h3>
      {isAuthenticated && (
        <form className="card" onSubmit={handleReviewSubmit}>
          <div className="field-row">
            <div className="field">
              <label>Rating</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} star{r > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label>Comment</label>
            <textarea
              rows={2}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="How was your stay?"
            />
          </div>
          <button className="btn btn-primary btn-sm" type="submit">
            Submit review
          </button>
        </form>
      )}
      {reviews.length === 0 ? (
        <p style={{ color: 'var(--ink-muted)' }}>No reviews yet.</p>
      ) : (
        reviews.map((r) => (
          <div className="card" key={r._id}>
            <strong>{r.user?.name}</strong> · ★ {r.rating}
            {r.comment && <p style={{ margin: '6px 0 0', color: 'var(--ink-muted)' }}>{r.comment}</p>}
          </div>
        ))
      )}

      {toast && <div className={`toast ${toast.isError ? 'toast-error' : ''}`}>{toast.message}</div>}
    </div>
  );
}
