import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Home() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Hotels");
  const [stayType, setStayType] = useState("Overnight Stays");
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1 adult · 1 room");
  const [showDropdown, setShowDropdown] = useState(false);
  const [accommodations, setAccommodations] = useState([]);
  const [recentSearches, setRecentSearches] = useState(() => {
    try { return JSON.parse(localStorage.getItem("recentSearches") || "[]"); }
    catch { return []; }
  });

  const inputRef = useRef(null);
  const wrapperRef = useRef(null);

  const tabs = [
    { label: "Hotels", icon: "🏨" },
    { label: "Flights", icon: "✈️" },
    { label: "Homes & Apts", icon: "🏠" },
    { label: "Flight + Hotel", icon: "✈️🏨" },
    { label: "Activities", icon: "🎯" },
    { label: "Airport transfer", icon: "🚗" },
  ];

  const popularDestinations = [
    { name: "Manila", emoji: "🏙️" },
    { name: "Cebu", emoji: "🏛️" },
    { name: "Boracay Island", emoji: "🏖️" },
    { name: "Baguio", emoji: "⛰️" },
    { name: "Davao City", emoji: "🦅" },
    { name: "Palawan", emoji: "🌊" },
  ];

  useEffect(() => {
    async function fetchAccommodations() {
      const snapshot = await getDocs(collection(db, "accommodations"));
      setAccommodations(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }
    fetchAccommodations();
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const suggestions = destination.trim().length > 0
    ? accommodations.filter(a =>
        a.AccommodationName?.toLowerCase().includes(destination.toLowerCase()) ||
        a.Location?.toLowerCase().includes(destination.toLowerCase())
      ).slice(0, 6)
    : [];

  function saveRecentSearch(dest, cIn, cOut) {
    const entry = { dest, checkIn: cIn, checkOut: cOut, guests };
    const updated = [entry, ...recentSearches.filter(r => r.dest !== dest)].slice(0, 3);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  }

  function handleSearch() {
    if (!destination.trim()) {
      inputRef.current?.focus();
      setShowDropdown(true);
      return;
    }
    saveRecentSearch(destination, checkIn, checkOut);
    setShowDropdown(false);
    navigate("/accommodations", { state: { destination, checkIn, checkOut, guests } });
  }

  function handleSuggestionClick(acc) {
    saveRecentSearch(acc.AccommodationName, checkIn, checkOut);
    setShowDropdown(false);
    navigate(`/accommodations/${acc.id}`, { state: { checkIn, checkOut, guests } });
  }

  function handleDestinationClick(name) {
    setDestination(name);
    saveRecentSearch(name, checkIn, checkOut);
    setShowDropdown(false);
    navigate("/accommodations", { state: { destination: name, checkIn, checkOut, guests } });
  }

  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
      <Navbar />

      <div style={{
        background: "linear-gradient(180deg,#0077B6 0%,#0096C7 50%,#48CAE4 100%)",
        minHeight: 340, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", padding: "40px 16px 60px",
        position: "relative"
      }}>
        <div style={{ position: "absolute", top: -60, right: -60, width: 300, height: 300, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
        <div style={{ position: "absolute", bottom: -80, left: -40, width: 250, height: 250, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />

        <h1 style={{ color: "white", fontWeight: 700, fontSize: 24, marginBottom: 28, letterSpacing: 0.5 }}>
          SEE THE WORLD FOR LESS
        </h1>

        {/* Entire search widget wrapper — dropdown lives here */}
        <div ref={wrapperRef} style={{ width: "100%", maxWidth: 820, position: "relative", zIndex: 300 }}>

          {/* White card */}
          <div style={{
            background: "white", borderRadius: 16,
            boxShadow: "0 8px 40px rgba(0,0,0,0.18)"
          }}>
            {/* Tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid #E5E7EB", padding: "0 8px", overflowX: "auto", borderRadius: "16px 16px 0 0" }}>
              {tabs.map(tab => (
                <button key={tab.label} onClick={() => setActiveTab(tab.label)} style={{
                  background: "none", border: "none",
                  borderBottom: activeTab === tab.label ? "2px solid #0064D2" : "2px solid transparent",
                  color: activeTab === tab.label ? "#0064D2" : "#6B7280",
                  fontWeight: activeTab === tab.label ? 600 : 400,
                  padding: "14px 14px 12px", fontSize: 13, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 5,
                  whiteSpace: "nowrap", fontFamily: "inherit", marginBottom: -1
                }}>
                  <span>{tab.icon}</span> {tab.label}
                </button>
              ))}
            </div>

            <div style={{ padding: "16px 20px 20px" }}>
              {/* Toggle */}
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                {["Overnight Stays", "Day Use Stays"].map(type => (
                  <button key={type} onClick={() => setStayType(type)} style={{
                    padding: "6px 16px", borderRadius: 20, border: "1px solid",
                    borderColor: stayType === type ? "#0064D2" : "#E5E7EB",
                    background: stayType === type ? "#EFF6FF" : "white",
                    color: stayType === type ? "#0064D2" : "#6B7280",
                    fontWeight: stayType === type ? 600 : 400,
                    fontSize: 13, cursor: "pointer", fontFamily: "inherit"
                  }}>{type}</button>
                ))}
              </div>

              {/* Search Fields */}
              <div style={{
                display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr",
                border: "1px solid #E5E7EB", borderRadius: 10,
                marginBottom: 12
              }}>
                {/* Destination */}
                <div style={{ padding: "10px 16px", borderRight: "1px solid #E5E7EB", display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ color: "#9CA3AF", fontSize: 16 }}>🔍</span>
                  <input
                    ref={inputRef}
                    value={destination}
                    onChange={e => { setDestination(e.target.value); setShowDropdown(true); }}
                    onFocus={() => setShowDropdown(true)}
                    onKeyDown={e => e.key === "Enter" && handleSearch()}
                    placeholder="Where are you going?"
                    style={{ border: "none", outline: "none", fontSize: 14, width: "100%", fontFamily: "inherit" }}
                  />
                  {destination && (
                    <span
                      onMouseDown={e => { e.preventDefault(); setDestination(""); }}
                      style={{ cursor: "pointer", color: "#9CA3AF", fontSize: 18 }}
                    >✕</span>
                  )}
                </div>

                {/* Check-in */}
                <div style={{ padding: "10px 16px", borderRight: "1px solid #E5E7EB", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "#9CA3AF" }}>📅</span>
                  <div>
                    <div style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", marginBottom: 2 }}>Check-in</div>
                    <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      style={{ border: "none", outline: "none", fontSize: 13, fontFamily: "inherit", width: "100%" }}
                    />
                  </div>
                </div>

                {/* Check-out */}
                <div style={{ padding: "10px 16px", borderRight: "1px solid #E5E7EB", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "#9CA3AF" }}>📅</span>
                  <div>
                    <div style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", marginBottom: 2 }}>Check-out</div>
                    <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                      min={checkIn || new Date().toISOString().split("T")[0]}
                      style={{ border: "none", outline: "none", fontSize: 13, fontFamily: "inherit", width: "100%" }}
                    />
                  </div>
                </div>

                {/* Guests */}
                <div style={{ padding: "10px 16px", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "#9CA3AF" }}>👤</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", marginBottom: 2 }}>Guests & rooms</div>
                    <select value={guests} onChange={e => setGuests(e.target.value)}
                      style={{ border: "none", outline: "none", fontSize: 13, fontFamily: "inherit", width: "100%", background: "none", cursor: "pointer" }}
                    >
                      <option>1 adult · 1 room</option>
                      <option>2 adults · 1 room</option>
                      <option>2 adults · 2 rooms</option>
                      <option>3 adults · 2 rooms</option>
                      <option>4 adults · 2 rooms</option>
                    </select>
                  </div>
                </div>
              </div>

              <div style={{ color: "#0064D2", fontSize: 13, fontWeight: 500, marginBottom: 14, cursor: "pointer" }}>
                + Add a flight
              </div>

              <button onClick={handleSearch} style={{
                width: "100%", background: "#0064D2", color: "white", border: "none",
                borderRadius: 10, padding: "14px", fontSize: 15, fontWeight: 700,
                cursor: "pointer", fontFamily: "inherit", letterSpacing: 0.5
              }}>
                SEARCH
              </button>
            </div>
          </div>

          {/* Dropdown — outside white card, inside wrapperRef */}
          {showDropdown && (
            <div style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              marginTop: 6,
              background: "white",
              borderRadius: 12,
              boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
              border: "1px solid #E5E7EB",
              zIndex: 999,
              maxHeight: 400,
              overflowY: "auto"
            }}>
              {/* Typing — show matching hotels */}
              {suggestions.length > 0 && (
                <div style={{ padding: "12px 0" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", padding: "0 16px 8px" }}>
                    Hotels & Properties
                  </div>
                  {suggestions.map(acc => (
                    <div key={acc.id}
                      onMouseDown={() => handleSuggestionClick(acc)}
                      style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", cursor: "pointer" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
                      onMouseLeave={e => e.currentTarget.style.background = "white"}
                    >
                      <div style={{
                        width: 40, height: 40, borderRadius: 8, flexShrink: 0,
                        background: "linear-gradient(135deg,#0050A8,#0099CC)",
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20
                      }}>🏨</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{acc.AccommodationName}</div>
                        <div style={{ color: "#6B7280", fontSize: 12 }}>📍 {acc.Location}</div>
                      </div>
                      <div style={{ marginLeft: "auto", fontSize: 11, color: "#0064D2", fontWeight: 600 }}>
                        {acc.AccommodationType}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Typing but no results */}
              {destination.trim().length > 0 && suggestions.length === 0 && (
                <div style={{ padding: 24, textAlign: "center", color: "#6B7280", fontSize: 14 }}>
                  No hotels found for "<strong>{destination}</strong>"
                </div>
              )}

              {/* Default: recent + popular */}
              {destination.trim().length === 0 && (
                <div style={{ padding: "12px 0" }}>
                  {recentSearches.length > 0 && (
                    <>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", padding: "0 16px 8px" }}>
                        Recent Searches
                      </div>
                      {recentSearches.map((r, i) => (
                        <div key={i}
                          onMouseDown={() => handleDestinationClick(r.dest)}
                          style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", cursor: "pointer" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
                          onMouseLeave={e => e.currentTarget.style.background = "white"}
                        >
                          <div style={{
                            width: 36, height: 36, borderRadius: 8, background: "#F3F4F6",
                            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
                          }}>🕐</div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{r.dest}</div>
                            {r.checkIn && r.checkOut && (
                              <div style={{ color: "#6B7280", fontSize: 12 }}>{r.checkIn} – {r.checkOut} · {r.guests}</div>
                            )}
                          </div>
                        </div>
                      ))}
                      <div style={{ borderTop: "1px solid #F0F2F5", margin: "8px 0" }} />
                    </>
                  )}

                  <div style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", padding: "0 16px 8px" }}>
                    Popular Destinations
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, padding: "0 8px 8px" }}>
                    {popularDestinations.map(dest => (
                      <div key={dest.name}
                        onMouseDown={() => handleDestinationClick(dest.name)}
                        style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, cursor: "pointer" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
                        onMouseLeave={e => e.currentTarget.style.background = "white"}
                      >
                        <span style={{ fontSize: 22 }}>{dest.emoji}</span>
                        <span style={{ fontWeight: 500, fontSize: 13 }}>{dest.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Destinations */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
        <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>Top destinations in the Philippines</h2>
        <div style={{ display: "flex", gap: 16, overflowX: "auto", paddingBottom: 8 }}>
          {[
            { name: "Manila", count: "13,223", emoji: "🏙️", bg: "linear-gradient(135deg,#8B6914,#C4932A)" },
            { name: "Cebu", count: "5,254", emoji: "🏛️", bg: "linear-gradient(135deg,#2D5A8E,#4A90C4)" },
            { name: "Boracay Island", count: "1,038", emoji: "🏖️", bg: "linear-gradient(135deg,#1A7A4A,#2ECC71)" },
            { name: "Baguio", count: "1,944", emoji: "⛰️", bg: "linear-gradient(135deg,#4A6741,#7DAA70)" },
            { name: "Davao City", count: "1,609", emoji: "🦅", bg: "linear-gradient(135deg,#5C4033,#8D6E63)" },
            { name: "Palawan", count: "890", emoji: "🌊", bg: "linear-gradient(135deg,#006064,#00ACC1)" },
          ].map(dest => (
            <div key={dest.name}
              onClick={() => handleDestinationClick(dest.name)}
              style={{ flex: "0 0 160px", cursor: "pointer" }}
            >
              <div style={{
                width: 160, height: 130, borderRadius: 10, background: dest.bg,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 40, marginBottom: 8, transition: "transform 0.2s"
              }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
              >{dest.emoji}</div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{dest.name}</div>
              <div style={{ color: "#6B7280", fontSize: 11, marginTop: 2 }}>{dest.count} accommodations</div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Home;