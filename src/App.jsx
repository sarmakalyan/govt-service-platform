
import { useEffect, useState } from "react";
import {
  Landmark,
  Menu,
  X,
  FileText,
  Wallet,
  ShieldCheck,
  MapPin,
  ClipboardCheck,
  Users,
  ArrowRight,
  Clock,
  Search,
  Headphones,
  CheckCircle2,
  FileCheck,
  UserRound,
  Activity,
} from "lucide-react";

import Auth from "./Auth";
import { auth, db } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import CitizenDashboard from "./CitizenDashboard";
import AgentDashboard from "./AgentDashboard";
import AdminDashboard from "./AdminDashboard";

import "./App.css";

const services = [
  {
    icon: FileText,
    title: "Birth Certificate",
    description:
      "Get assistance with birth certificate applications and corrections.",
    time: "7–15 working days",
  },
  {
    icon: Landmark,
    title: "Income Certificate",
    description:
      "Apply for income certificates with guidance on required documents.",
    time: "7–10 working days",
  },
  {
    icon: ShieldCheck,
    title: "Caste Certificate",
    description:
      "Get support with caste certificate applications and verification.",
    time: "15–30 working days",
  },
  {
    icon: MapPin,
    title: "Domicile Certificate",
    description:
      "Get help applying for your residential or domicile certificate.",
    time: "7–15 working days",
  },
  {
    icon: FileCheck,
    title: "PAN & Aadhaar Services",
    description:
      "Assistance with PAN and Aadhaar-related application processes.",
    time: "Varies by service",
  },
  {
    icon: Users,
    title: "Other Government Services",
    description:
      "Find assistance for other available public documentation services.",
    time: "Depends on service",
  },
];

const steps = [
  {
    number: "01",
    title: "Create an account",
    description:
      "Register securely as a citizen and access available services.",
  },
  {
    number: "02",
    title: "Choose your service",
    description:
      "Select a certificate and check its requirements and charges.",
  },
  {
    number: "03",
    title: "Submit your request",
    description:
      "Share your details and upload the required documents.",
  },
  {
    number: "04",
    title: "Track your progress",
    description:
      "Follow your request as a service agent handles it.",
  },
];

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      setCurrentUser(null);
      return;
    }

    try {
      const userDoc = await getDoc(
        doc(db, "users", firebaseUser.uid)
      );

      if (userDoc.exists()) {
        setCurrentUser({
          ...userDoc.data(),
          uid: firebaseUser.uid,
        });
      } else {
        setCurrentUser(null);
      }
    } catch (error) {
      console.error("Unable to load user profile:", error);
      setCurrentUser(null);
    }
  });

  return () => unsubscribe();
}, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const filteredServices = services.filter((service) =>
    service.title.toLowerCase().includes(search.toLowerCase())
  );

  // CITIZEN DASHBOARD
  if (currentUser?.role === "Citizen") {
    return (
      <CitizenDashboard
        user={currentUser}
        onLogout={handleLogout}
      />
    );
  }

  // SERVICE AGENT DASHBOARD
  if (currentUser?.role === "Service Agent") {
    return (
      <AgentDashboard
        user={currentUser}
        onLogout={handleLogout}
      />
    );
  }

  // ADMIN DASHBOARD
  if (currentUser?.role === "Admin") {
    return (
      <AdminDashboard
        user={currentUser}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="app" id="home">

      {/* NAVIGATION */}
      <header className="navbar">
        <a href="#home" className="brand">
          <span className="brand-icon">
            <Landmark size={25} />
          </span>

          <span>
            <strong>
              Seva<span className="brand-highlight">Setu</span>
            </strong>
            <small>GOVERNMENT SERVICE ASSISTANCE</small>
          </span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>

        <div className="nav-actions">
          <button
            className="btn btn-outline"
            onClick={() => setShowAuth(true)}
          >
            Log in
          </button>

          <button
            className="btn btn-primary"
            onClick={() => setShowAuth(true)}
          >
            Get Started <ArrowRight size={16} />
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">
              YOUR DOCUMENTATION, MADE SIMPLE
            </span>

            <h1>
              Government services,
              <span> without the confusion.</span>
            </h1>

            <p>
              Get guided assistance for government certificates and
              documentation. Connect with service agents, submit requests,
              and track your progress from one convenient platform.
            </p>

            <div className="hero-buttons">
              <a href="#services" className="btn btn-primary">
                Explore Services <ArrowRight size={17} />
              </a>

              <a href="#how-it-works" className="btn btn-outline">
                How It Works
              </a>
            </div>

            <div className="hero-trust">
              <span><ShieldCheck size={17} /> Transparent process</span>
              <span>•</span>
              <span>Guided assistance</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-icon">
                  <Landmark size={25} />
                </span>
                <span className="status-pill">
                  <CheckCircle2 size={13} /> Assistance
                </span>
              </div>

              <span className="card-eyebrow">DOCUMENT SERVICE</span>

              <h3>Your application journey</h3>

              <div className="progress-track">
                <div className="progress-fill"></div>
              </div>

              <div className="progress-label">
                <span>Request submitted</span>
                <strong>Step 1 of 4</strong>
              </div>

              <div className="journey-item">
                <FileText size={18} />
                <span>Document checklist</span>
                <CheckCircle2 size={16} />
              </div>

              <div className="journey-item">
                <Users size={18} />
                <span>Agent assistance</span>
                <Clock size={16} />
              </div>

              <div className="journey-item">
                <Activity size={18} />
                <span>Application tracking</span>
                <Clock size={16} />
              </div>

              <div className="journey-note">
                <ShieldCheck size={21} />
                <span>
                  <strong>Clear guidance</strong>
                  <small>Know what you need</small>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="features-strip">
          <div>
            <Wallet size={23} />
            <span>
              <strong>One platform</strong>
              <small>Multiple services</small>
            </span>
          </div>

          <div>
            <ClipboardCheck size={23} />
            <span>
              <strong>Guided process</strong>
              <small>Step-by-step assistance</small>
            </span>
          </div>

          <div>
            <Activity size={23} />
            <span>
              <strong>Live updates</strong>
              <small>Request status tracking</small>
            </span>
          </div>

          <div>
            <ShieldCheck size={23} />
            <span>
              <strong>Verified agents</strong>
              <small>Admin-reviewed profiles</small>
            </span>
          </div>
        </section>

        {/* SERVICES */}
        <section className="services-section" id="services">
          <div className="section-heading">
            <div>
              <span className="eyebrow">OUR SERVICES</span>
              <h2>Find the help you need.</h2>
              <p>
                Explore common government documentation services
                and their requirements.
              </p>
            </div>

            <div className="service-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search services..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="service-grid">
            {filteredServices.length > 0 ? (
              filteredServices.map((service, index) => {
                const Icon = service.icon;

                return (
                  <article className="service-card" key={index}>
                    <div className="service-icon">
                      <Icon size={25} />
                    </div>

                    <h3>{service.title}</h3>
                    <p>{service.description}</p>

                    <div className="service-card-bottom">
                      <span>
                        <Clock size={15} />
                        {service.time}
                      </span>

                      <button
                        aria-label={`Get help with ${service.title}`}
                        onClick={() => setShowAuth(true)}
                      >
                        <ArrowRight size={19} />
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <p>No services found. Try another search.</p>
            )}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="steps-section" id="how-it-works">
          <div className="section-heading centered">
            <span className="eyebrow">SIMPLE PROCESS</span>
            <h2>Four steps. One easier journey.</h2>
            <p>
              From choosing a service to tracking your request,
              everything is organised.
            </p>
          </div>

          <div className="steps-grid">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ABOUT */}
        <section className="about-section" id="about">
          <div className="about-icon">
            <Headphones size={36} />
          </div>

          <div>
            <span className="eyebrow">WHY SEVASETU?</span>
            <h2>Making public services easier to navigate.</h2>
            <p>
              SevaSetu is a service-assistance platform concept designed
              to help citizens understand documentation requirements
              and connect with service agents. It aims to improve
              convenience, transparency, and communication throughout
              the request process.
            </p>
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="cta-section" id="contact">
          <div>
            <span className="eyebrow">GET STARTED</span>
            <h2>Need help with a government certificate?</h2>
            <p>
              Explore available services and learn how the assistance
              process works.
            </p>
          </div>

          <button
            className="btn btn-light"
            onClick={() => setShowAuth(true)}
          >
            Create an account <ArrowRight size={17} />
          </button>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#home" className="brand">
          <span className="brand-icon">
            <Landmark size={23} />
          </span>

          <span>
            <strong>
              Seva<span className="brand-highlight">Setu</span>
            </strong>
            <small>GOVERNMENT SERVICE ASSISTANCE</small>
          </span>
        </a>

        <p>
          © 2026 SevaSetu. Academic project demonstration.
          Not an official government website.
        </p>
      </footer>

      {/* LOGIN AND REGISTRATION */}
      {showAuth && (
        <Auth
          onClose={() => setShowAuth(false)}
          onLogin={(user) => {
            setCurrentUser(user);
            setShowAuth(false);
          }}
        />
      )}
    </div>
  );
}

export default App;
