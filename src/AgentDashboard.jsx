
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  query,
  orderBy,
} from "firebase/firestore";
import {
  Briefcase,
  Clock,
  CheckCircle,
  LogOut,
  User,
  FileText,
} from "lucide-react";
import { db } from "./firebase";
import "./AgentDashboard.css";

function AgentDashboard({ user, onLogout }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "serviceRequests"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setRequests(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );
        setLoading(false);
      },
      (error) => {
        console.error("Request loading error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, "serviceRequests", id), {
        status,
      });
    } catch (error) {
      console.error(error);
      alert("Could not update request. Check Firebase permissions.");
    }
  };

  const pending = requests.filter(
    (r) => r.status === "Pending"
  ).length;

  const inProgress = requests.filter(
    (r) => r.status === "In Progress"
  ).length;

  const completed = requests.filter(
    (r) => r.status === "Completed"
  ).length;

  return (
    <div className="agent-dashboard">
      <header className="agent-header">
        <div>
          <h2>SevaSetu</h2>
          <p>Service Agent Dashboard</p>
        </div>

        <button onClick={onLogout}>
          <LogOut size={17} /> Log out
        </button>
      </header>

      <main className="agent-content">
        <section className="agent-welcome">
          <div>
            <span>AGENT WORKSPACE</span>
            <h1>Welcome, {user?.fullName || "Agent"}!</h1>
            <p>Manage citizen service requests and update their progress.</p>
          </div>
          <Briefcase size={45} />
        </section>

        <section className="agent-stats">
          <article>
            <FileText />
            <h3>{requests.length}</h3>
            <p>Total Requests</p>
          </article>
          <article>
            <Clock />
            <h3>{pending}</h3>
            <p>Pending</p>
          </article>
          <article>
            <Briefcase />
            <h3>{inProgress}</h3>
            <p>In Progress</p>
          </article>
          <article>
            <CheckCircle />
            <h3>{completed}</h3>
            <p>Completed</p>
          </article>
        </section>

        <section className="agent-requests">
          <h2>Citizen Service Requests</h2>
          <p>Review requests and manage their progress.</p>

          {loading ? (
            <p>Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="agent-empty">No citizen requests available yet.</p>
          ) : (
            <div className="agent-request-list">
              {requests.map((request) => (
                <article className="agent-request-card" key={request.id}>
                  <div className="request-top">
                    <div>
                      <h3>{request.serviceName}</h3>
                      <p>Citizen: {request.citizenName}</p>
                    </div>
                    <span className={`status status-${(request.status || "Pending").toLowerCase().replace(" ", "-")}`}>
                      {request.status || "Pending"}
                    </span>
                  </div>

                  <p className="request-description">
                    {request.description}
                  </p>

                  <small>Request ID: {request.id}</small>

                  <div className="request-actions">
                    {request.status === "Pending" && (
                      <>
                        <button
                          className="accept-btn"
                          onClick={() => updateStatus(request.id, "In Progress")}
                        >
                          Accept Request
                        </button>
                        <button
                          className="reject-btn"
                          onClick={() => updateStatus(request.id, "Rejected")}
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {request.status === "In Progress" && (
                      <button
                        className="complete-btn"
                        onClick={() => updateStatus(request.id, "Completed")}
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AgentDashboard;
