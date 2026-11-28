
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  FileText,
  UserCheck,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw,
  LogOut,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import {
  collection,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";

import { db } from "./firebase";
import "./AdminDashboard.css";

function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const usersSnapshot = await getDocs(collection(db, "users"));
      const requestsSnapshot = await getDocs(
        collection(db, "serviceRequests")
      );

      setUsers(
        usersSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }))
      );

      setRequests(
        requestsSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }))
      );
    } catch (err) {
      console.error("Admin dashboard error:", err);
      setError("Unable to load dashboard data. Please check your Firestore rules and connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateRequestStatus = async (requestId, status) => {
    try {
      await updateDoc(doc(db, "serviceRequests", requestId), {
        status,
      });

      await loadData();
    } catch (err) {
      console.error(err);
      alert("Could not update request status. Check Firestore permissions.");
    }
  };

  const updateAgentStatus = async (agentId, verificationStatus) => {
    try {
      await updateDoc(doc(db, "users", agentId), {
        verificationStatus,
      });

      await loadData();
    } catch (err) {
      console.error(err);
      alert("Could not update agent status. Check Firestore permissions.");
    }
  };

  const totalCitizens = users.filter(
    (item) => item.role === "Citizen"
  ).length;

  const totalAgents = users.filter(
    (item) => item.role === "Service Agent"
  ).length;

  const pendingAgents = users.filter(
    (item) =>
      item.role === "Service Agent" &&
      item.verificationStatus !== "Approved"
  );

  const pendingRequests = requests.filter(
    (item) =>
      item.status === "Pending" ||
      item.status === "Submitted"
  ).length;

  const completedRequests = requests.filter(
    (item) => item.status === "Completed"
  ).length;

  const filteredRequests = requests.filter((item) =>
    `${item.citizenName || ""} ${item.serviceName || ""} ${item.status || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredUsers = users.filter((item) =>
    `${item.fullName || ""} ${item.email || ""} ${item.role || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Requests", icon: FileText },
    { name: "Users", icon: Users },
    { name: "Agent Verification", icon: UserCheck },
  ];

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <ShieldCheck size={25} />
          </div>
          <div>
            <h2>SevaSetu</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">
            {(user?.fullName || "Admin").charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{user?.fullName || "Administrator"}</strong>
            <span>Administrator</span>
          </div>
        </div>

        <nav className="admin-navigation">
          <p className="admin-nav-label">MAIN MENU</p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={
                  activeTab === item.name
                    ? "admin-nav-item active"
                    : "admin-nav-item"
                }
                onClick={() => {
                  setActiveTab(item.name);
                  setSearch("");
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <button className="admin-logout" onClick={onLogout}>
          <LogOut size={19} />
          <span>Log out</span>
        </button>
      </aside>

      <main className="admin-main">

        <header className="admin-header">
          <div>
            <p>SEVASETU ADMINISTRATION</p>
            <h1>{activeTab}</h1>
            <span>Manage platform activities and service requests.</span>
          </div>

          <button className="admin-refresh" onClick={loadData}>
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        {error && (
          <div className="admin-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            <RefreshCw size={24} />
            <p>Loading dashboard data...</p>
          </div>
        ) : (
          <>
            {activeTab === "Overview" && (
              <>
                <section className="admin-stats">

                  <div className="admin-stat-card">
                    <div className="admin-stat-icon blue">
                      <Users size={23} />
                    </div>
                    <p>Total Citizens</p>
                    <h2>{totalCitizens}</h2>
                  </div>

                  <div className="admin-stat-card">
                    <div className="admin-stat-icon purple">
                      <UserCheck size={23} />
                    </div>
                    <p>Service Agents</p>
                    <h2>{totalAgents}</h2>
                  </div>

                  <div className="admin-stat-card">
                    <div className="admin-stat-icon orange">
                      <Clock size={23} />
                    </div>
                    <p>Pending Requests</p>
                    <h2>{pendingRequests}</h2>
                  </div>

                  <div className="admin-stat-card">
                    <div className="admin-stat-icon green">
                      <CheckCircle size={23} />
                    </div>
                    <p>Completed Requests</p>
                    <h2>{completedRequests}</h2>
                  </div>

                </section>

                <section className="admin-content-card">
                  <div className="admin-section-heading">
                    <div>
                      <h2>Recent Service Requests</h2>
                      <p>Latest requests submitted by citizens.</p>
                    </div>

                    <button
                      onClick={() => setActiveTab("Requests")}
                      className="admin-view-all"
                    >
                      View all
                    </button>
                  </div>

                  {requests.length === 0 ? (
                    <p className="admin-empty">
                      No service requests found.
                    </p>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Citizen</th>
                            <th>Service</th>
                            <th>Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {requests.slice(0, 5).map((item) => (
                            <tr key={item.id}>
                              <td>{item.citizenName || "Citizen"}</td>
                              <td>{item.serviceName || "Service"}</td>
                              <td>
                                <span className="admin-status">
                                  {item.status || "Pending"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                <section className="admin-content-card">
                  <div className="admin-section-heading">
                    <div>
                      <h2>Agent Verification</h2>
                      <p>Agents waiting for administrator approval.</p>
                    </div>
                  </div>

                  <h2>{pendingAgents.length}</h2>
                  <p>Agents awaiting verification</p>

                  <button
                    className="admin-primary-button"
                    onClick={() => setActiveTab("Agent Verification")}
                  >
                    Review Agents
                  </button>
                </section>
              </>
            )}

            {activeTab === "Requests" && (
              <section className="admin-content-card">
                <div className="admin-section-heading">
                  <div>
                    <h2>All Service Requests</h2>
                    <p>Review and manage citizen requests.</p>
                  </div>
                </div>

                <div className="admin-search">
                  <Search size={18} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by citizen, service or status..."
                  />
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Citizen</th>
                        <th>Service</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredRequests.map((item) => (
                        <tr key={item.id}>
                          <td>{item.citizenName || "Citizen"}</td>
                          <td>{item.serviceName || "Service"}</td>
                          <td>{item.description || "—"}</td>
                          <td>
                            <span className="admin-status">
                              {item.status || "Pending"}
                            </span>
                          </td>
                          <td>
                            <select
                              value={item.status || "Pending"}
                              onChange={(e) =>
                                updateRequestStatus(item.id, e.target.value)
                              }
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>
                        </tr>
                      ))}

                      {filteredRequests.length === 0 && (
                        <tr>
                          <td colSpan="5">No matching requests found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === "Users" && (
              <section className="admin-content-card">
                <div className="admin-section-heading">
                  <div>
                    <h2>Registered Users</h2>
                    <p>View citizens and service agents registered on SevaSetu.</p>
                  </div>
                </div>

                <div className="admin-search">
                  <Search size={18} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search users by name, email or role..."
                  />
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Verification</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredUsers.map((item) => (
                        <tr key={item.id}>
                          <td>{item.fullName || "—"}</td>
                          <td>{item.email || "—"}</td>
                          <td>{item.role || "—"}</td>
                          <td>
                            {item.role === "Service Agent"
                              ? item.verificationStatus || "Pending"
                              : "—"}
                          </td>
                        </tr>
                      ))}

                      {filteredUsers.length === 0 && (
                        <tr>
                          <td colSpan="4">No users found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === "Agent Verification" && (
              <section className="admin-content-card">
                <div className="admin-section-heading">
                  <div>
                    <h2>Service Agent Verification</h2>
                    <p>Review and approve registered service agents.</p>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Agent Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {users
                        .filter((item) => item.role === "Service Agent")
                        .map((item) => (
                          <tr key={item.id}>
                            <td>{item.fullName || "Agent"}</td>
                            <td>{item.email || "—"}</td>
                            <td>
                              {item.verificationStatus || "Pending"}
                            </td>
                            <td>
                              {item.verificationStatus === "Approved" ? (
                                <span className="admin-approved">
                                  <CheckCircle size={16} />
                                  Approved
                                </span>
                              ) : (
                                <button
                                  className="admin-approve-button"
                                  onClick={() =>
                                    updateAgentStatus(item.id, "Approved")
                                  }
                                >
                                  Approve Agent
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}

                      {totalAgents === 0 && (
                        <tr>
                          <td colSpan="4">No service agents registered.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}

        <footer className="admin-footer">
          <span>© 2026 SevaSetu</span>
          <span>Government Service Assistance Platform</span>
        </footer>

      </main>
    </div>
  );
}

export default AdminDashboard;
