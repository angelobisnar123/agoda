import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingSpinner from "../components/LoadingSpinner";
import { useNavigate, useLocation } from "react-router-dom";

function Accommodations() {
  const [accommodations, setAccommodations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [priceFilter, setPriceFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Best match");

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.destination) setSearch(location.state.destination);
    async function fetchData() {
      const snapshot = await getDocs(collection(db, "accommodations"));
      setAccommodations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }
    fetchData();
  }, []);

  const priceRanges = [
    { label: "All", min: 0, max: Infinity },
    { label: "Under ₱3,000", min: 0, max: 3000 },
    { label: "₱3,000 – ₱7,000", min: 3000, max: 7000 },
    { label: "₱7,000 – ₱15,000", min: 7000, max: 15000 },
    { label: "₱15,000+", min: 15000, max: Infinity },
  ];

  const ratingOptions = [
    { label: "Any", min: 0 },
    { label: "9+ Exceptional", min: 9 },
    { label: "8+ Excellent", min: 8 },
    { label: "7+ Very Good", min: 7 },
  ];

  const types = ["All", "Resort", "Hotel", "Boutique", "City Hotel", "Villa"];

  const selectedPrice = priceRanges.find(p => p.label === priceFilter) || priceRanges[0];
  const selectedRating = ratingOptions.find(r => r.label === ratingFilter) || ratingOptions[0];

  let filtered = accommodations.filter(a => {
    const matchSearch =
      a.AccommodationName?.toLowerCase().includes(search.toLowerCase()) ||
      a.Location?.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "All" || a.AccommodationType === typeFilter;
    const matchPrice = (a.MinPrice || 0) >= selectedPrice.min && (a.MinPrice || 0) <= selectedPrice.max;
    const matchRating = (a.Rating || 0) >= selectedRating.min;
    return matchSearch && matchType && matchPrice && matchRating;
  });

  if (sortBy === "Price: Low to High") filtered = [...filtered].sort((a, b) => (a.MinPrice || 0) - (b.MinPrice || 0));
  if (sortBy === "Price: High to Low") filtered = [...filtered].sort((a, b) => (b.MinPrice || 0) - (a.MinPrice || 0));
  if (sortBy === "Rating: High to Low") filtered = [...filtered].sort((a, b) => (b.Rating || 0) - (a.Rating || 0));

  function clearFilters() {
    setSearch("");
    setTypeFilter("All");
    setPriceFilter("All");
    setRatingFilter("All");
    setSortBy("Best match");
  }

  const hotelEmojis = ["🏖️", "🏔️", "🌴", "🏙️", "🌊", "🏝️", "🌅", "🏕️"];
  const hotelGradients = [
    "linear-gradient(135deg,#0050A8,#0099CC)",
    "linear-gradient(135deg,#1A7A4A,#2ECC71)",
    "linear-gradient(135deg,#8B6914,#C4932A)",
    "linear-gradient(135deg,#5C4033,#8D6E63)",
    "linear-gradient(135deg,#006064,#00ACC1)",
    "linear-gradient(135deg,#4A6741,#7DAA70)",
    "linear-gradient(135deg,#2D5A8E,#4A90C4)",
    "linear-gradient(135deg,#7B1FA2,#CE93D8)",
  ];

  return (
    <div style={{ background: "#f0f2f5", minHeight: "100vh" }}>
      <Navbar />

      {/* Top search bar — like Agoda */}
      <div style={{ background: "#0050A8", padding: "12px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 8, overflow: "hidden", background: "white" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRight: "1px solid #E5E7EB" }}>
              <span style={{ color: "#9CA3AF" }}>🔍</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Destination, hotel name..."
                style={{ border: "none", outline: "none", fontSize: 14, width: "100%", fontFamily: "inherit" }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRight: "1px solid #E5E7EB" }}>
              <span style={{ color: "#9CA3AF", fontSize: 13 }}>📅</span>
              <div>
                <div style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600 }}>CHECK-IN</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{location.state?.checkIn || "Select date"}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRight: "1px solid #E5E7EB" }}>
              <span style={{ color: "#9CA3AF", fontSize: 13 }}>📅</span>
              <div>
                <div style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600 }}>CHECK-OUT</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{location.state?.checkOut || "Select date"}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRight: "1px solid #E5E7EB" }}>
              <span style={{ color: "#9CA3AF", fontSize: 13 }}>👤</span>
              <div>
                <div style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600 }}>GUESTS</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{location.state?.guests || "1 adult"}</div>
              </div>
            </div>
            <button
              onClick={() => navigate("/")}
              style={{ background: "#0064D2", color: "white", border: "none", padding: "0 24px", fontWeight: 700, fontSize: 14, cursor: "pointer", letterSpacing: 0.5 }}
            >
              SEARCH
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 24px", display: "grid", gridTemplateColumns: "260px 1fr", gap: 20, alignItems: "start" }}>

        {/* LEFT SIDEBAR */}
        <div style={{ background: "white", borderRadius: 12, border: "1px solid #E5E7EB", overflow: "hidden", position: "sticky", top: 20 }}>

          {/* Your budget */}
          <div style={{ padding: 16, borderBottom: "1px solid #F0F2F5" }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Your budget (per night)</div>
            {priceRanges.map(p => (
              <label key={p.label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, cursor: "pointer", fontSize: 13 }}>
                <input
                  type="radio" name="price"
                  checked={priceFilter === p.label}
                  onChange={() => setPriceFilter(p.label)}
                  style={{ accentColor: "#0064D2" }}
                />
                <span style={{ color: priceFilter === p.label ? "#0064D2" : "#374151", fontWeight: priceFilter === p.label ? 600 : 400 }}>
                  {p.label}
                </span>
              </label>
            ))}
          </div>

          {/* Guest rating */}
          <div style={{ padding: 16, borderBottom: "1px solid #F0F2F5" }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Guest rating</div>
            {ratingOptions.map(r => (
              <label key={r.label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, cursor: "pointer", fontSize: 13 }}>
                <input
                  type="radio" name="rating"
                  checked={ratingFilter === r.label}
                  onChange={() => setRatingFilter(r.label)}
                  style={{ accentColor: "#0064D2" }}
                />
                <span style={{ color: ratingFilter === r.label ? "#0064D2" : "#374151", fontWeight: ratingFilter === r.label ? 600 : 400 }}>
                  {r.label}
                </span>
              </label>
            ))}
          </div>

          {/* Property type */}
          <div style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Property type</div>
            {types.map(type => (
              <label key={type} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, cursor: "pointer", fontSize: 13 }}>
                <input
                  type="radio" name="type"
                  checked={typeFilter === type}
                  onChange={() => setTypeFilter(type)}
                  style={{ accentColor: "#0064D2" }}
                />
                <span style={{ color: typeFilter === type ? "#0064D2" : "#374151", fontWeight: typeFilter === type ? 600 : 400 }}>
                  {type}
                </span>
              </label>
            ))}
          </div>

          {/* Clear filters */}
          {(typeFilter !== "All" || priceFilter !== "All" || ratingFilter !== "Any") && (
            <div style={{ padding: "0 16px 16px" }}>
              <button onClick={clearFilters} style={{
                width: "100%", background: "none", border: "1px solid #E5E7EB",
                color: "#6B7280", borderRadius: 8, padding: "8px 0",
                fontSize: 13, cursor: "pointer", fontWeight: 500
              }}>
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* RIGHT — Results */}
        <div>
          {/* Results header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <h1 style={{ fontWeight: 700, fontSize: 18, marginBottom: 2 }}>
                {filtered.length} {filtered.length === 1 ? "property" : "properties"}
                {search && <span style={{ color: "#0064D2" }}> in {search}</span>}
              </h1>
              {location.state?.checkIn && location.state?.checkOut && (
                <div style={{ fontSize: 13, color: "#6B7280" }}>
                  {location.state.checkIn} → {location.state.checkOut} · {location.state.guests}
                </div>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, color: "#6B7280" }}>Sort by:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                style={{ border: "1px solid #E5E7EB", borderRadius: 8, padding: "6px 12px", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}
              >
                <option>Best match</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Rating: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner message="Finding the best hotels for you..." />
          ) : filtered.length === 0 ? (
            <div style={{ background: "white", borderRadius: 12, padding: 60, textAlign: "center", border: "1px solid #E5E7EB" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>No properties found</h3>
              <p style={{ color: "#6B7280", marginBottom: 20 }}>Try adjusting your search or filters.</p>
              <button onClick={clearFilters} style={{ background: "#0064D2", color: "white", border: "none", borderRadius: 8, padding: "10px 24px", fontWeight: 700, cursor: "pointer" }}>
                Clear filters
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {filtered.map((acc, index) => (
                <div key={acc.id}
                  onClick={() => navigate(`/accommodations/${acc.id}`, {
                    state: { checkIn: location.state?.checkIn, checkOut: location.state?.checkOut, guests: location.state?.guests }
                  })}
                  style={{
                    background: "white", borderRadius: 12, border: "1px solid #E5E7EB",
                    display: "flex", overflow: "hidden", cursor: "pointer",
                    transition: "box-shadow 0.2s, transform 0.2s"
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.12)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  {/* Hotel image */}
                  <div style={{
                    width: 220, minHeight: 160, flexShrink: 0,
                    background: hotelGradients[index % hotelGradients.length],
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 56, position: "relative"
                  }}>
                    {hotelEmojis[index % hotelEmojis.length]}
                    <div style={{
                      position: "absolute", bottom: 8, left: 8,
                      background: "rgba(0,0,0,0.5)", color: "white",
                      fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 4
                    }}>
                      {acc.AccommodationType}
                    </div>
                  </div>

                  {/* Hotel info */}
                  <div style={{ flex: 1, padding: "16px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <h3 style={{ fontWeight: 700, fontSize: 17, marginBottom: 4, color: "#1A1A1A" }}>
                        {acc.AccommodationName}
                      </h3>
                      <p style={{ color: "#6B7280", fontSize: 13, marginBottom: 8 }}>
                        📍 {acc.Location}
                      </p>
                      <p style={{ color: "#6B7280", fontSize: 13, lineHeight: 1.5, marginBottom: 12 }}>
                        {acc.Description}
                      </p>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <span style={{ background: "#DCFCE7", color: "#16A34A", fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 4 }}>
                          ✅ Free cancellation
                        </span>
                        <span style={{ background: "#EFF6FF", color: "#0064D2", fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 4 }}>
                          🛏️ Room available
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Price & rating */}
                  <div style={{
                    width: 180, flexShrink: 0, padding: 16,
                    borderLeft: "1px solid #F0F2F5",
                    display: "flex", flexDirection: "column",
                    justifyContent: "space-between", alignItems: "flex-end"
                  }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end", marginBottom: 4 }}>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 12, color: "#6B7280" }}>
                            {acc.Rating >= 9 ? "Exceptional" : acc.Rating >= 8 ? "Excellent" : "Very Good"}
                          </div>
                          <div style={{ fontSize: 11, color: "#9CA3AF" }}>
                            {Math.floor(Math.random() * 3000 + 500)} reviews
                          </div>
                        </div>
                        <div style={{
                          background: "#0050A8", color: "white",
                          fontWeight: 700, fontSize: 14,
                          padding: "6px 10px", borderRadius: "8px 8px 8px 0",
                          minWidth: 40, textAlign: "center"
                        }}>
                          {acc.Rating}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      {acc.MinPrice && (
                        <>
                          <div style={{ fontSize: 11, color: "#9CA3AF" }}>Starting from</div>
                          <div style={{ fontSize: 22, fontWeight: 700, color: "#0050A8" }}>
                            ₱{acc.MinPrice?.toLocaleString()}
                          </div>
                          <div style={{ fontSize: 11, color: "#6B7280", marginBottom: 10 }}>per night</div>
                        </>
                      )}
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          navigate(`/accommodations/${acc.id}`, {
                            state: { checkIn: location.state?.checkIn, checkOut: location.state?.checkOut, guests: location.state?.guests }
                          });
                        }}
                        style={{
                          background: "#0064D2", color: "white", border: "none",
                          borderRadius: 8, padding: "10px 16px", fontWeight: 700,
                          fontSize: 13, cursor: "pointer", width: "100%"
                        }}
                      >
                        See availability
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Accommodations;