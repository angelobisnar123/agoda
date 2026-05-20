import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [bookings, setBookings] = useState([]);
  const [accommodations, setAccommodations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchAll();
  }, [user]);

  async function fetchAll() {
    const [bookSnap, accSnap, roomSnap, userSnap] = await Promise.all([
      getDocs(collection(db, "bookings")),
      getDocs(collection(db, "accommodations")),
      getDocs(collection(db, "rooms")),
      getDocs(collection(db, "users")),
    ]);
    setBookings(bookSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    setAccommodations(accSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    setRooms(roomSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    setUsers(userSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    setLoading(false);
  }

  async function updateBookingStatus(bookingId, status) {
    await updateDoc(doc(db, "bookings", bookingId), { BookingStatus: status });
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, BookingStatus: status } : b));
  }

  async function updateRoomAvailability(roomId, status) {
    await updateDoc(doc(db, "rooms", roomId), { AvailabilityStatus: status });
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, AvailabilityStatus: status } : r));
  }

  async function deleteBooking(bookingId) {
    if (!window.confirm("Delete this booking permanently?")) return;
    await deleteDoc(doc(db, "bookings", bookingId));
    setBookings(prev => prev.filter(b => b.id !== bookingId));
  }

  const totalRevenue = bookings
    .filter(b => b.BookingStatus === "Confirmed")
    .reduce((sum, b) => sum + (b.TotalPrice || 0), 0);

  const confirmedBookings = bookings.filter(b => b.BookingStatus === "Confirmed").length;
  const cancelledBookings = bookings.filter(b => b.BookingStatus === "Cancelled").length;
  const pendingBookings = bookings.filter(b => b.BookingStatus === "Pending").length;

  const tabs = [
    { id: "overview", label: "📊 Overview" },
    { id: "bookings", label: "📋 Bookings" },
    { id: "rooms", label: "🛏️ Rooms" },
    { id: "users", label: "👥 Users" },
  ];

  if (loading) return (
    <div style={{ textAlign: "center", padding: 60, color: "#6B7280" }}>Loading dashboard...</div>
  );

  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
      <Navbar />

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ fontWeight: 700, fontSize: 22, marginBottom: 4 }}>Admin Dashboard</h1>
            <p style={{ color: "#6B7280", fontSize: 13 }}>Manage your hotel bookings, rooms, and users</p>
          </div>
          <button
            onClick={fetchAll}
            style={{ background: "white", color: "#0064D2", border: "1px solid #0064D2", borderRadius: 8, padding: "8px 16px", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
          >
            🔄 Refresh
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "white", padding: 4, borderRadius: 10, border: "1px solid #E5E7EB", width: "fit-content" }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "8px 20px", borderRadius: 8, border: "none",
                background: activeTab === tab.id ? "#0064D2" : "transparent",
                color: activeTab === tab.id ? "white" : "#6B7280",
                fontWeight: activeTab === tab.id ? 700 : 500,
                fontSize: 13, cursor: "pointer"
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div>
            {/* Stats cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Total Revenue", value: `₱${totalRevenue.toLocaleString()}`, color: "#0064D2", bg: "#EFF6FF", icon: "💰" },
                { label: "Confirmed Bookings", value: confirmedBookings, color: "#16A34A", bg: "#DCFCE7", icon: "✅" },
                { label: "Cancelled Bookings", value: cancelledBookings, color: "#DC2626", bg: "#FEE2E2", icon: "❌" },
                { label: "Total Users", value: users.length, color: "#7C3AED", bg: "#EDE9FE", icon: "👥" },
              ].map(stat => (
                <div key={stat.label} style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB" }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
                  <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>{stat.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: stat.color }}>{stat.value}</div>
                </div>
              ))}
            </div>

            {/* Recent bookings */}
            <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB" }}>
              <h2 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Recent Bookings</h2>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #F0F2F5" }}>
                    {["Hotel", "Room", "Check-in", "Check-out", "Total", "Status"].map(h => (
                      <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bookings.slice(0, 5).map(b => (
                    <tr key={b.id} style={{ borderBottom: "1px solid #F0F2F5" }}>
                      <td style={{ padding: "12px", fontSize: 13, fontWeight: 600 }}>{b.AccommodationName}</td>
                      <td style={{ padding: "12px", fontSize: 13, color: "#6B7280" }}>{b.RoomType}</td>
                      <td style={{ padding: "12px", fontSize: 13 }}>{b.CheckIn}</td>
                      <td style={{ padding: "12px", fontSize: 13 }}>{b.CheckOut}</td>
                      <td style={{ padding: "12px", fontSize: 13, fontWeight: 700, color: "#0050A8" }}>₱{b.TotalPrice?.toLocaleString()}</td>
                      <td style={{ padding: "12px" }}>
                        <span style={{
                          background: b.BookingStatus === "Confirmed" ? "#DCFCE7" : b.BookingStatus === "Cancelled" ? "#FEE2E2" : "#FEF9C3",
                          color: b.BookingStatus === "Confirmed" ? "#16A34A" : b.BookingStatus === "Cancelled" ? "#DC2626" : "#CA8A04",
                          fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20
                        }}>{b.BookingStatus}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === "bookings" && (
          <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB" }}>
            <h2 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>All Bookings ({bookings.length})</h2>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #F0F2F5" }}>
                  {["Hotel", "Room", "Check-in", "Check-out", "Total", "Status", "Actions"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.id} style={{ borderBottom: "1px solid #F0F2F5" }}>
                    <td style={{ padding: "12px", fontSize: 13, fontWeight: 600 }}>{b.AccommodationName}</td>
                    <td style={{ padding: "12px", fontSize: 13, color: "#6B7280" }}>{b.RoomType}</td>
                    <td style={{ padding: "12px", fontSize: 13 }}>{b.CheckIn}</td>
                    <td style={{ padding: "12px", fontSize: 13 }}>{b.CheckOut}</td>
                    <td style={{ padding: "12px", fontSize: 13, fontWeight: 700, color: "#0050A8" }}>₱{b.TotalPrice?.toLocaleString()}</td>
                    <td style={{ padding: "12px" }}>
                      <select
                        value={b.BookingStatus}
                        onChange={e => updateBookingStatus(b.id, e.target.value)}
                        style={{
                          border: "1px solid #E5E7EB", borderRadius: 6,
                          padding: "4px 8px", fontSize: 12, cursor: "pointer",
                          background: b.BookingStatus === "Confirmed" ? "#DCFCE7" : b.BookingStatus === "Cancelled" ? "#FEE2E2" : "#FEF9C3",
                          color: b.BookingStatus === "Confirmed" ? "#16A34A" : b.BookingStatus === "Cancelled" ? "#DC2626" : "#CA8A04",
                          fontWeight: 700
                        }}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Pending">Pending</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td style={{ padding: "12px" }}>
                      <button
                        onClick={() => deleteBooking(b.id)}
                        style={{ background: "#FEE2E2", color: "#DC2626", border: "none", borderRadius: 6, padding: "5px 10px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ROOMS TAB */}
        {activeTab === "rooms" && (
          <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB" }}>
            <h2 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>All Rooms ({rooms.length})</h2>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #F0F2F5" }}>
                  {["Room Type", "Price/Night", "Max Guests", "Availability", "Actions"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rooms.map(room => (
                  <tr key={room.id} style={{ borderBottom: "1px solid #F0F2F5" }}>
                    <td style={{ padding: "12px", fontSize: 13, fontWeight: 600 }}>{room.RoomType}</td>
                    <td style={{ padding: "12px", fontSize: 13, color: "#0050A8", fontWeight: 700 }}>₱{room.PricePerNight?.toLocaleString()}</td>
                    <td style={{ padding: "12px", fontSize: 13 }}>{room.MaxGuests} guests</td>
                    <td style={{ padding: "12px" }}>
                      <select
                        value={room.AvailabilityStatus}
                        onChange={e => updateRoomAvailability(room.id, e.target.value)}
                        style={{
                          border: "1px solid #E5E7EB", borderRadius: 6,
                          padding: "4px 8px", fontSize: 12, cursor: "pointer",
                          background: room.AvailabilityStatus === "Available" ? "#DCFCE7" : "#FEE2E2",
                          color: room.AvailabilityStatus === "Available" ? "#16A34A" : "#DC2626",
                          fontWeight: 700
                        }}
                      >
                        <option value="Available">Available</option>
                        <option value="Unavailable">Unavailable</option>
                      </select>
                    </td>
                    <td style={{ padding: "12px", fontSize: 13, color: "#6B7280" }}>
                      {accommodations.find(a => a.id === room.AccommodationID)?.AccommodationName || "Unknown Hotel"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === "users" && (
          <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB" }}>
            <h2 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>All Users ({users.length})</h2>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #F0F2F5" }}>
                  {["Name", "Email", "Phone", "Nationality", "Joined"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: "1px solid #F0F2F5" }}>
                    <td style={{ padding: "12px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: "50%",
                          background: "linear-gradient(135deg,#0064D2,#0099CC)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "white", fontWeight: 700, fontSize: 13
                        }}>
                          {(u.displayName || u.email || "?")[0].toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: 13 }}>{u.displayName || "No name"}</span>
                      </div>
                    </td>
                    <td style={{ padding: "12px", fontSize: 13, color: "#6B7280" }}>{u.email}</td>
                    <td style={{ padding: "12px", fontSize: 13 }}>{u.phone || "—"}</td>
                    <td style={{ padding: "12px", fontSize: 13 }}>{u.nationality || "—"}</td>
                    <td style={{ padding: "12px", fontSize: 13, color: "#6B7280" }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      <Footer />
    </div>
  );
}

export default AdminDashboard;