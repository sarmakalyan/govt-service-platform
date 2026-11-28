import { useEffect, useState } from "react";
import {
  FileText,
  Clock,
  CheckCircle,
  PlusCircle,
  LogOut,
  User,
} from "lucide-react";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp
} from "firebase/firestore";
import { db } from "./firebase";
import "./CitizenDashboard.css";

function CitizenDashboard({ user, onLogout }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
const [serviceName, setServiceName] = useState("");
const [description, setDescription] = useState("");
const [submitting, setSubmitting] = useState(false);
const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(
      collection(db, "serviceRequests"),
      where("citizenId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setRequests(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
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
  }, [user?.uid]);

  const pending = requests.filter(
    (request) => request.status !== "Completed"
  ).length;

  const completed = requests.filter(
    (request) => request.status === "Completed"
  ).length;
  const handleSubmitRequest = async (e) => {
  e.preventDefault();
  setFormError("");

  if (!serviceName || !description.trim()) {
    setFormError("Please select a service and enter your details.");
    return;
  }

  setSubmitting(true);

  try {
    await addDoc(collection(db, "serviceRequests"), {
      citizenId: user.uid,
      citizenName: user.fullName || user.displayName || "Citizen",
      serviceName,
      description: description.trim(),
      status: "Pending",
      createdAt: serverTimestamp(),
    });

    setServiceName("");
    setDescription("");
    setShowForm(false);
  } catch (error) {
    console.error("Request submission error:", error);
    setFormError("Could not submit your request. Please try again.");
  } finally {
    setSubmitting(false);
  }
};
  return (
    <div className="citizen-dashboard">
      <header className="dashboard-header">
        <div>
          <h2>SevaSetu</h2>
          <p>Citizen Dashboard</p>
        </div>

        <button onClick={onLogout}>
          <LogOut size={17} /> Log out
        </button>
      </header>

      <main className="dashboard-content">
        <section className="welcome-card">
          <div>
            <p>WELCOME BACK</p>
            <h1>Hello, {user?.fullName || "Citizen"}!</h1>
            <span>Manage your government service assistance requests.</span>
          </div>
          <User size={48} />
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <FileText />
            <h3>{requests.length}</h3>
            <p>Total Requests</p>
          </article>

          <article className="stat-card">
            <Clock />
            <h3>{pending}</h3>
            <p>In Progress</p>
          </article>

          <article className="stat-card">
            <CheckCircle />
            <h3>{completed}</h3>
            <p>Completed</p>
          </article>
        </section>
        
<section className="dashboard-section apply-section">
  <div className="dashboard-section-heading">
    <div>
      <h2>Apply for a Service</h2>
      <p>Choose a government service and submit your assistance request.</p>
    </div>
    <button
      type="button"
      className="apply-button"
      onClick={() => {
        setShowForm(!showForm);
        setFormError("");
      }}
    >
      <PlusCircle size={18} />
      {showForm ? "Close Form" : "Apply Now"}
    </button>
  </div>

  {showForm && (
    <form onSubmit={handleSubmitRequest} className="service-request-form">
      <label>Select Service</label>
      <select
        value={serviceName}
        onChange={(e) => setServiceName(e.target.value)}
        required
      >
        <option value="">Choose a service</option>
        <option value="Birth Certificate">Birth Certificate</option>
        <option value="Income Certificate">Income Certificate</option>
        <option value="Caste Certificate">Caste Certificate</option>
        <option value="Domicile Certificate">Domicile Certificate</option>
        <option value="PAN & Aadhaar Services">PAN & Aadhaar Services</option>
        <option value="Other Government Services">Other Government Services</option>
      </select>

      <label>Describe your requirements</label>
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Explain what assistance you need..."
        required
      />

      {formError && <p className="form-error">{formError}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit Request"}
      </button>
    </form>
  )}
</section>

        <section className="requests-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>My Applications</h2>
              <p>Track your submitted service requests.</p>
            </div>
          </div>

          {loading ? (
            <p>Loading your applications...</p>
          ) : requests.length === 0 ? (
            <div className="empty-dashboard">
              <FileText size={40} />
              <h3>No applications yet</h3>
              <p>Your submitted requests will appear here.</p>
            </div>
          ) : (
            <div className="request-list">
              {requests.map((request) => (
                <article key={request.id} className="request-card">
                  <div>
                    <h3>{request.serviceName}</h3>
                    <p>Request ID: {request.id}</p>
                  </div>
                  <span className="request-status">
                    {request.status || "Submitted"}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default CitizenDashboard;