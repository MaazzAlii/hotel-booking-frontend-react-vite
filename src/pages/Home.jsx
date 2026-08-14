import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function Home() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [city, setCity] = useState('');
  const [keyword, setKeyword] = useState('');

  const loadHotels = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/v1/hotels', { params });
      setHotels(res.data.hotels);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (city.trim()) params.city = city.trim();
    if (keyword.trim()) params.keyword = keyword.trim();
    loadHotels(params);
  };

  return (
    <div className="main">
      <div className="hero">
        <h1>Find your next stay</h1>
        <p>Search hotels by city or name, check real-time room availability, and book instantly.</p>
        <form className="search-bar" onSubmit={handleSearch}>
          <input placeholder="City (e.g. Karachi)" value={city} onChange={(e) => setCity(e.target.value)} />
          <input placeholder="Hotel name" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
          <button className="btn btn-gold" type="submit">
            Search
          </button>
        </form>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="page-head">
        <div>
          <h2 className="page-title">{hotels.length > 0 ? `${hotels.length} hotels` : 'Hotels'}</h2>
          <p className="page-sub">Tap a hotel to view rooms and availability.</p>
        </div>
      </div>

      {loading ? (
        <p className="loading-dots">Loading hotels…</p>
      ) : hotels.length === 0 ? (
        <div className="empty-state">
          <h3>No hotels found</h3>
          <p>Try a different city or clear your search.</p>
        </div>
      ) : (
        <div className="hotel-grid">
          {hotels.map((hotel) => (
            <Link to={`/hotel/${hotel._id}`} key={hotel._id} className="hotel-card">
              <div className="hotel-card-img">
                {hotel.images?.[0] ? <img src={hotel.images[0]} alt={hotel.name} /> : 'No image'}
              </div>
              <h3>{hotel.name}</h3>
              <div className="city">{hotel.city}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
