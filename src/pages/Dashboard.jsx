import { useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const emptyHotel = { name: '', address: '', city: '', contact: '', description: '' };
const emptyRoom = { roomType: '', pricePerNight: '', amenities: '' };

export default function Dashboard() {
  const [tab, setTab] = useState('hotels');
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [hotelForm, setHotelForm] = useState(emptyHotel);
  const [roomForms, setRoomForms] = useState({}); // { [hotelId]: { roomType, pricePerNight, amenities } }
  const [expandedHotel, setExpandedHotel] = useState(null);
  const [rooms, setRooms] = useState({}); // { [hotelId]: [room, ...] }

  const showToast = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3000);
  };

  const loadHotels = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/hotels/mine');
      setHotels(res.data.hotels);
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/hotels/mine/bookings');
      setBookings(res.data.bookings);
      setTotalRevenue(res.data.totalRevenue);
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'hotels') loadHotels();
    if (tab === 'bookings') loadBookings();
  }, [tab, loadHotels, loadBookings]);

  const handleCreateHotel = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/v1/hotel/new', hotelForm);
      setHotels((prev) => [res.data.hotel, ...prev]);
      setHotelForm(emptyHotel);
      showToast('Hotel created');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const toggleRooms = async (hotelId) => {
    if (expandedHotel === hotelId) {
      setExpandedHotel(null);
      return;
    }
    setExpandedHotel(hotelId);
    if (!rooms[hotelId]) {
      try {
        const res = await api.get(`/api/v1/hotel/${hotelId}/rooms`);
        setRooms((prev) => ({ ...prev, [hotelId]: res.data.rooms }));
      } catch (err) {
        showToast(err.message, true);
      }
    }
  };

  const handleCreateRoom = async (e, hotelId) => {
    e.preventDefault();
    const form = roomForms[hotelId] || emptyRoom;
    try {
      const payload = {
        roomType: form.roomType,
        pricePerNight: Number(form.pricePerNight),
        amenities: form.amenities ? form.amenities.split(',').map((a) => a.trim()).filter(Boolean) : [],
      };
      const res = await api.post(`/api/v1/hotel/${hotelId}/room/new`, payload);
      setRooms((prev) => ({ ...prev, [hotelId]: [res.data.room, ...(prev[hotelId] || [])] }));
      setRoomForms((prev) => ({ ...prev, [hotelId]: emptyRoom }));
      showToast('Room added');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleDeleteRoom = async (hotelId, roomId) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await api.delete(`/api/v1/room/${roomId}`);
      setRooms((prev) => ({ ...prev, [hotelId]: prev[hotelId].filter((r) => r._id !== roomId) }));
      showToast('Room deleted');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleDeleteHotel = async (hotelId) => {
    if (!window.confirm('Delete this hotel and all its rooms?')) return;
    try {
      await api.delete(`/api/v1/hotel/${hotelId}`);
      setHotels((prev) => prev.filter((h) => h._id !== hotelId));
      showToast('Hotel deleted');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await api.put(`/api/v1/booking/${bookingId}/status`, { status });
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? { ...b, status } : b)));
      showToast('Booking updated');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="main">
      <div className="page-head">
        <div>
          <h1 className="page-title">Owner Dashboard</h1>
          <p className="page-sub">Manage your hotels, rooms, and bookings.</p>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'hotels' ? 'active' : ''}`} onClick={() => setTab('hotels')}>
          Hotels
        </button>
        <button className={`tab ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}>
          Bookings
        </button>
      </div>

      {tab === 'hotels' && (
        <>
          <form className="card" onSubmit={handleCreateHotel}>
            <h3 style={{ marginTop: 0 }}>Add a hotel</h3>
            <div className="field-row">
              <div className="field">
                <label>Name</label>
                <input required value={hotelForm.name} onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })} />
              </div>
              <div className="field">
                <label>City</label>
                <input required value={hotelForm.city} onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>Address</label>
              <input required value={hotelForm.address} onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })} />
            </div>
            <div className="field-row">
              <div className="field">
                <label>Contact</label>
                <input required value={hotelForm.contact} onChange={(e) => setHotelForm({ ...hotelForm, contact: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>Description</label>
              <textarea rows={2} value={hotelForm.description} onChange={(e) => setHotelForm({ ...hotelForm, description: e.target.value })} />
            </div>
            <button className="btn btn-primary btn-sm" type="submit">
              Create hotel
            </button>
          </form>

          {loading ? (
            <p className="loading-dots">Loading…</p>
          ) : hotels.length === 0 ? (
            <div className="empty-state">
              <h3>No hotels yet</h3>
              <p>Add your first hotel above.</p>
            </div>
          ) : (
            hotels.map((hotel) => (
              <div className="card" key={hotel._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ margin: '0 0 4px' }}>{hotel.name}</h3>
                    <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 13 }}>
                      {hotel.address}, {hotel.city}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleRooms(hotel._id)}>
                      {expandedHotel === hotel._id ? 'Hide rooms' : 'Manage rooms'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteHotel(hotel._id)}>
                      Delete hotel
                    </button>
                  </div>
                </div>

                {expandedHotel === hotel._id && (
                  <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                    <form onSubmit={(e) => handleCreateRoom(e, hotel._id)} style={{ marginBottom: 16 }}>
                      <div className="field-row">
                        <div className="field">
                          <label>Room type</label>
                          <input
                            required
                            value={roomForms[hotel._id]?.roomType || ''}
                            onChange={(e) =>
                              setRoomForms((prev) => ({ ...prev, [hotel._id]: { ...(prev[hotel._id] || emptyRoom), roomType: e.target.value } }))
                            }
                          />
                        </div>
                        <div className="field">
                          <label>Price / night</label>
                          <input
                            required
                            type="number"
                            value={roomForms[hotel._id]?.pricePerNight || ''}
                            onChange={(e) =>
                              setRoomForms((prev) => ({ ...prev, [hotel._id]: { ...(prev[hotel._id] || emptyRoom), pricePerNight: e.target.value } }))
                            }
                          />
                        </div>
                      </div>
                      <div className="field">
                        <label>Amenities (comma separated)</label>
                        <input
                          placeholder="WiFi, AC, Breakfast"
                          value={roomForms[hotel._id]?.amenities || ''}
                          onChange={(e) =>
                            setRoomForms((prev) => ({ ...prev, [hotel._id]: { ...(prev[hotel._id] || emptyRoom), amenities: e.target.value } }))
                          }
                        />
                      </div>
                      <button className="btn btn-primary btn-sm" type="submit">
                        Add room
                      </button>
                    </form>

                    {(rooms[hotel._id] || []).map((room) => (
                      <div className="room-card" key={room._id}>
                        <div>
                          <h4>{room.roomType}</h4>
                          <div className="price">Rs {room.pricePerNight.toLocaleString()} / night</div>
                        </div>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteRoom(hotel._id, room._id)}>
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </>
      )}

      {tab === 'bookings' && (
        <>
          <div className="stat-row">
            <span className="stat-pill">
              total bookings <strong>{bookings.length}</strong>
            </span>
            <span className="stat-pill">
              revenue (paid) <strong>Rs {totalRevenue.toLocaleString()}</strong>
            </span>
          </div>

          {loading ? (
            <p className="loading-dots">Loading…</p>
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <h3>No bookings yet</h3>
            </div>
          ) : (
            bookings.map((b) => (
              <div className="booking-card" key={b._id}>
                <div>
                  <h4>
                    {b.hotel?.name} · {b.room?.roomType} · {b.user?.name}
                  </h4>
                  <div className="booking-meta">
                    <span>{new Date(b.checkInDate).toLocaleDateString()} → {new Date(b.checkOutDate).toLocaleDateString()}</span>
                    <span>Rs {b.totalPrice.toLocaleString()}</span>
                    <span>{b.user?.email}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className={`badge status-${b.status}`}>{b.status}</span>
                  <select value={b.status} onChange={(e) => handleUpdateBookingStatus(b._id, e.target.value)}>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {toast && <div className={`toast ${toast.isError ? 'toast-error' : ''}`}>{toast.message}</div>}
    </div>
  );
}
