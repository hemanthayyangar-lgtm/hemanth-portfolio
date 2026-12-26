import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ScanEye,
  Terminal,
  Cloud,
  Network,
  LockKeyhole,
  Fingerprint,
  ExternalLink,
  Code2,
  Mail,
  ArrowUpRight,
  GraduationCap,
  Award,
  Target,
  X,
} from "lucide-react";
import "./App.css";

const NAV_ITEMS = [
  { id: "about", label: "About", index: "01" },
  { id: "projects", label: "Projects", index: "02" },
  { id: "career", label: "Career", index: "03" },
  { id: "contact", label: "Contact", index: "04" },
];

const EXIT_DURATION = 320;
const ENTER_DURATION = 600;
const INTRO_TRANSITION_DURATION = 650;

export default function App() {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const transitionTimerRef = useRef(null);
  const navigationLockRef = useRef(false);
  const overviewCloseTimerRef = useRef(null);

  const [entered, setEntered] = useState(false);
  const [page, setPage] = useState("intro");
  const [selectedNavPage, setSelectedNavPage] = useState("about");
  const [transitionPhase, setTransitionPhase] = useState("idle");
  const [isProjectOverviewOpen, setIsProjectOverviewOpen] = useState(false);
  const [isProjectOverviewClosing, setIsProjectOverviewClosing] =
    useState(false);

  // Scroll to the top whenever the active page changes.
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [page]);

  // Audio handling and timer cleanup.
  useEffect(() => {
    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      if (audio && audio.currentTime >= 14) {
        audio.pause();
        audio.currentTime = 0;
      }
    };

    if (audio) {
      audio.addEventListener("timeupdate", handleTimeUpdate);
    }

    return () => {
      if (audio) {
        audio.removeEventListener("timeupdate", handleTimeUpdate);
        audio.pause();
      }

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
    };
  }, []);

  const openProjectOverview = useCallback(() => {
    if (overviewCloseTimerRef.current !== null) {
      window.clearTimeout(overviewCloseTimerRef.current);
      overviewCloseTimerRef.current = null;
    }
    setIsProjectOverviewClosing(false);
    setIsProjectOverviewOpen(true);
  }, []);

  const closeProjectOverview = useCallback(() => {
    if (!isProjectOverviewOpen || isProjectOverviewClosing) return;
    setIsProjectOverviewClosing(true);
    overviewCloseTimerRef.current = window.setTimeout(() => {
      setIsProjectOverviewOpen(false);
      setIsProjectOverviewClosing(false);
      overviewCloseTimerRef.current = null;
    }, 220);
  }, [isProjectOverviewOpen, isProjectOverviewClosing]);

  // Keep the project overview accessible and prevent background scrolling while open.
  useEffect(() => {
    if (!isProjectOverviewOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeProjectOverview();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProjectOverviewOpen, closeProjectOverview]);

  useEffect(
    () => () => {
      if (overviewCloseTimerRef.current !== null) {
        window.clearTimeout(overviewCloseTimerRef.current);
      }
    },
    [],
  );

  // Clear any pending transition timer.
  function clearTransitionTimer() {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }

  // Navigate with an exit animation followed by an entrance animation.
  function navigateTo(nextPage) {
    const validPages = NAV_ITEMS.map((item) => item.id);

    if (!validPages.includes(nextPage)) return;
    if (nextPage === page) return;
    if (navigationLockRef.current) return;

    navigationLockRef.current = true;
    setSelectedNavPage(nextPage);
    clearTransitionTimer();

    // Animate the current page out.
    setTransitionPhase("exit");

    transitionTimerRef.current = window.setTimeout(() => {
      // Switch to the requested page after the exit animation.
      setPage(nextPage);
      setTransitionPhase("enter");

      // Finish the entrance animation.
      transitionTimerRef.current = window.setTimeout(() => {
        setTransitionPhase("idle");
        navigationLockRef.current = false;
        transitionTimerRef.current = null;
      }, ENTER_DURATION);
    }, EXIT_DURATION);
  }

  // Return the appropriate animation class for the current page.
  function getPageTransitionClass() {
    if (transitionPhase === "exit") return "page-exit";
    if (transitionPhase === "enter") return "page-enter";

    return "";
  }

  // Start the cinematic intro experience.
  function enterWorld() {
    if (entered) return;

    setEntered(true);

    const audio = audioRef.current;
    const video = videoRef.current;

    if (audio) {
      audio.currentTime = 0;

      const audioPromise = audio.play();

      if (audioPromise !== undefined) {
        audioPromise.catch(() => {
          // The portfolio still works if audio playback is blocked.
        });
      }
    }

    if (video) {
      video.currentTime = 0;
      video.playbackRate = 0.7;

      const videoPromise = video.play();

      if (videoPromise !== undefined) {
        videoPromise.catch(() => {
          // The welcome screen remains available if video playback fails.
        });
      }
    }
  }

  // Transition from the welcome screen to the portfolio.
  function explorePortfolio() {
    if (page !== "intro" || navigationLockRef.current) return;

    navigationLockRef.current = true;
    setSelectedNavPage("about");
    clearTransitionTimer();

    setPage("transitioning");

    transitionTimerRef.current = window.setTimeout(() => {
      setPage("about");
      setTransitionPhase("enter");

      transitionTimerRef.current = window.setTimeout(() => {
        setTransitionPhase("idle");
        navigationLockRef.current = false;
        transitionTimerRef.current = null;
      }, ENTER_DURATION);
    }, INTRO_TRANSITION_DURATION);
  }

  function continueFromAbout() {
    navigateTo("projects");
  }

  // Navigation links and sliding active indicator.
  function renderNavigation(activePage) {
    const activeIndex = NAV_ITEMS.findIndex((item) => item.id === activePage);

    return (
      <div
        className="cyber-nav-links"
        style={{
          "--active-index": Math.max(activeIndex, 0),
        }}
        aria-label="Portfolio navigation"
      >
        <span className="nav-active-indicator" aria-hidden="true" />

        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`cyber-nav-link ${
              activePage === item.id ? "active" : ""
            }`}
            aria-current={activePage === item.id ? "page" : undefined}
            disabled={transitionPhase !== "idle"}
            onClick={() => navigateTo(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    );
  }

  // Portfolio logo.
  function renderLogo() {
    return (
      <a
        className="cyber-logo"
        href="#about"
        onClick={(event) => {
          event.preventDefault();
          navigateTo("about");
        }}
      >
        <ShieldCheck size={23} />

        <span>
          HVA<span className="gold">.SECURITY</span>
        </span>
      </a>
    );
  }

  // Reusable navigation bar.
  function renderNavbar(activePage, statusText) {
    const activeItem = NAV_ITEMS.find((item) => item.id === activePage);

    return (
      <nav className="cyber-nav" aria-label="Main navigation">
        {renderLogo()}

        {renderNavigation(activePage)}

        <div className="cyber-nav-status">
          <span className="status-dot" />
          {statusText}
        </div>

        <span className="nav-index">
          {activeItem?.index} / {activeItem?.label.toUpperCase()}
        </span>
      </nav>
    );
  }

  // Reusable portfolio footer.
  function renderFooter() {
    return (
      <footer className="cyber-footer">
        <span>HVA // DIGITAL PORTFOLIO</span>
        <span>LEARN. BUILD. SECURE.</span>
        <span>EST. {new Date().getFullYear()}</span>
      </footer>
    );
  }

  const pageStatus = {
    about: "PORTFOLIO SYSTEM ONLINE",
    projects: "PROJECT MODULE ONLINE",
    career: "CAREER MODULE ONLINE",
    contact: "CONTACT MODULE ONLINE",
  };

  return (
    <>
      {/* Persistent navigation: stays mounted while page content changes. */}
      {page !== "intro" && page !== "transitioning" && (
        <div className="shared-nav-shell">
          {renderNavbar(selectedNavPage, pageStatus[selectedNavPage])}
        </div>
      )}

      {/* =====================================
          INTRO AND WELCOME SCREEN
      ====================================== */}

      {(page === "intro" || page === "transitioning") && (
        <main
          className={`portfolio ${
            entered ? "entered" : ""
          } ${page === "transitioning" ? "transition-out" : ""}`}
        >
          <div className="ambient ambient-one" />
          <div className="ambient ambient-two" />

          <video
            ref={videoRef}
            className={`intro-video ${entered ? "visible" : ""}`}
            src={`${import.meta.env.BASE_URL}videos/intro.mp4`}
            muted
            playsInline
            preload="auto"
          />

          <audio
            ref={audioRef}
            src={`${import.meta.env.BASE_URL}audios/into%20music%202.mp3`}
            preload="metadata"
          />

          <div
            className={`scanlines ${
              entered && page === "intro" ? "hidden" : ""
            }`}
          />

          {!entered && (
            <section className="entry-screen">
              <div className="status">
                <span className="status-dot" />
                SYSTEM ONLINE
              </div>

              <div className="shield">
                <ShieldCheck size={35} strokeWidth={1.3} />
              </div>

              <p className="eyebrow">A CYBERSECURITY EXPERIENCE</p>

              <h1>
                ENTER THE
                <span> DIGITAL WORLD</span>
              </h1>

              <p className="description">
                Exploring cybersecurity. Building a safer digital future.
              </p>

              <button className="enter-button" onClick={enterWorld}>
                <span>ENTER THE WORLD</span>
                <ArrowRight size={18} />
              </button>

              <p className="hint">CLICK TO BEGIN YOUR EXPERIENCE</p>

              <div className="corner corner-tl" />
              <div className="corner corner-tr" />
              <div className="corner corner-bl" />
              <div className="corner corner-br" />
            </section>
          )}

          {entered && (
            <section className="welcome-content">
              <p className="eyebrow">WELCOME TO MY DIGITAL WORLD</p>

              <p className="signature-name">Hemanth Venkata Ayyangar</p>

              <p>Cybersecurity &amp; Cloud Security Enthusiast</p>

              <button
                className="enter-button"
                onClick={explorePortfolio}
                disabled={page === "transitioning"}
              >
                <span>EXPLORE PORTFOLIO</span>
                <ArrowRight size={18} />
              </button>
            </section>
          )}
        </main>
      )}

      {/* =====================================
          ABOUT SCREEN
      ====================================== */}

      {page === "about" && (
        <section
          id="about"
          className={`about-section about-visible ${getPageTransitionClass()}`}
        >
          <div className="about-grid-bg" />
          <div className="about-glow about-glow-one" />
          <div className="about-glow about-glow-two" />

          <div className="about-layout">
            <div className="about-copy">
              <div className="section-kicker">
                <span className="kicker-line" />
                PERSONAL PROFILE
              </div>

              <h1 className="about-heading">
                BEYOND
                <br />
                THE <span className="gold-text">SCREEN.</span>
              </h1>

              <p className="about-lead">
                Hi I'm Hemanth Venkata Ayyangar Narayanam
              </p>

              <p className="about-role">
                COMPUTER SCIENCE ENGINEERING STUDENT
                <span className="role-divider"> / </span>
                CYBERSECURITY ENTHUSIAST
              </p>

              <div className="about-rule" />

              <p className="about-description">
                I'm a third-year Computer Science and Engineering student at
                S.R.K. Institute of Technology, exploring the world of
                cybersecurity, cloud security, and computer networks.
              </p>

              <p className="about-description">
                Through continuous learning and hands-on projects, I'm working
                towards building secure digital solutions and gaining practical
                experience with real-world challenges.
              </p>

              <div className="about-tags">
                <span>
                  <LockKeyhole size={14} />
                  CYBERSECURITY
                </span>

                <span>
                  <Cloud size={14} />
                  CLOUD SECURITY
                </span>

                <span>
                  <Network size={14} />
                  NETWORKING
                </span>
              </div>

              <button
                className="cyber-continue"
                onClick={continueFromAbout}
                disabled={transitionPhase !== "idle"}
              >
                <span>VIEW MY PROJECTS</span>
                <ArrowRight size={17} />
              </button>
            </div>

            <div className="about-visual">
              <div className="visual-topline">
                <span>SECURITY MODULE</span>
                <span>SYS.001</span>
              </div>

              <div className="security-core">
                <div className="core-ring ring-outer" />
                <div className="core-ring ring-middle" />
                <div className="core-ring ring-inner" />

                <div className="core-crosshair crosshair-horizontal" />
                <div className="core-crosshair crosshair-vertical" />

                <div className="core-center">
                  <div className="fingerprint-scanner">
                    <Fingerprint
                      className="fingerprint-icon"
                      size={78}
                      strokeWidth={1.35}
                    />
                    <span className="fingerprint-scan-line" />
                  </div>
                  <span>IDENTITY VERIFIED</span>
                </div>

                <span className="orbit-label orbit-label-top">ENCRYPTION</span>

                <span className="orbit-label orbit-label-right">DEFENCE</span>

                <span className="orbit-label orbit-label-bottom">SECURITY</span>

                <span className="orbit-label orbit-label-left">NETWORK</span>
              </div>

              <div className="terminal-panel">
                <div className="terminal-header">
                  <Terminal size={15} />
                  <span>HEMANTH@PORTFOLIO:~</span>
                  <span className="terminal-live">LIVE</span>
                </div>

                <div className="terminal-content">
                  <p>
                    <span className="terminal-green">root@hva</span>
                    :~$ whoami
                  </p>

                  <p className="terminal-output">Cybersecurity Learner</p>

                  <p>
                    <span className="terminal-green">root@hva</span>
                    :~$ focus --list
                  </p>

                  <p className="terminal-output">[+] Cloud Security</p>

                  <p className="terminal-output">[+] Network Defence</p>

                  <p className="terminal-output">[+] Secure Systems</p>

                  <p>
                    <span className="terminal-green">root@hva</span>
                    :~$ <span className="terminal-cursor">_</span>
                  </p>
                </div>
              </div>

              <div className="visual-corner visual-corner-one" />
              <div className="visual-corner visual-corner-two" />
              <div className="visual-corner visual-corner-three" />
              <div className="visual-corner visual-corner-four" />
            </div>
          </div>

          {renderFooter()}
        </section>
      )}

      {/* =====================================
          PROJECTS SCREEN
      ====================================== */}

      {page === "projects" && (
        <section className={`projects-section ${getPageTransitionClass()}`}>
          <div className="about-grid-bg" />
          <div className="about-glow about-glow-one" />
          <div className="about-glow about-glow-two" />

          <div className="projects-content" id="projects">
            <div className="section-kicker">
              <span className="kicker-line" />
              PROJECTS
            </div>

            <h1 className="projects-heading">
              BUILDING
              <br />
              <span className="gold-text">THE FUTURE.</span>
            </h1>

            <p className="projects-intro">
              Projects driven by curiosity, technology, and the goal of solving
              real-world problems.
            </p>

            <div className="project-grid">
              {/* PROJECT 01 */}

              <article className="project-card">
                <div className="project-card-top">
                  <div className="project-icon">
                    <ShieldCheck size={30} />
                  </div>

                  <span className="project-number">PROJECT_01</span>
                </div>

                <p className="project-category">
                  CYBERSECURITY / WEB DEVELOPMENT
                </p>

                <h2>Awareness on Cyber Safety</h2>

                <p className="project-description">
                  An awareness website designed to help people recognize
                  phishing attacks, OTP fraud, malware, fake websites, and
                  common online scams.
                </p>

                <div className="project-tags">
                  <span>Cyber Safety</span>
                  <span>Web Development</span>
                  <span>Awareness</span>
                </div>

                <a
                  className="project-link"
                  href="https://hemanthayyangar-lgtm.github.io/cyber-safety-awareness/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>EXPLORE PROJECT</span>
                  <ExternalLink size={16} />
                </a>
              </article>

              {/* PROJECT 02 */}

              <article className="project-card">
                <div className="project-card-top">
                  <div className="project-icon">
                    <Code2 size={30} />
                  </div>

                  <span className="project-number">PROJECT_02</span>
                </div>

                <p className="project-category">
                  ROBOTICS / FIRE SAFETY / REMOTE CONTROL
                </p>

                <h2>Smart Firefighting and Rescue Robot</h2>

                <p className="project-description">
                  A basic working robot prototype developed to demonstrate
                  remote-controlled movement and a water-spraying mechanism for
                  a controlled firefighting demonstration.
                </p>

                <div className="project-tags">
                  <span>Robotics</span>
                  <span>Remote Control</span>
                  <span>Fire Safety</span>
                </div>

                <button
                  type="button"
                  className="project-link project-link-button"
                  onClick={openProjectOverview}
                  aria-haspopup="dialog"
                  aria-expanded={isProjectOverviewOpen}
                >
                  <span>PROJECT OVERVIEW</span>
                  <ArrowRight size={16} />
                </button>
              </article>

              {/* PROJECT 03 */}

              <article className="project-card project-card-wide">
                <div className="project-card-top">
                  <div className="project-icon">
                    <ScanEye size={30} />
                  </div>

                  <span className="project-number">PROJECT_03</span>
                </div>

                <p className="project-category">
                  CYBERSECURITY / SCAM DETECTION / WEB DEVELOPMENT
                </p>

                <h2>ScamLens – Multilingual Scam Detection</h2>

                <p className="project-description">
                  A multilingual scam detection platform designed to identify
                  suspicious messages, URLs, QR codes, and images. Supports
                  English, Telugu, and Hindi to help users recognize potential
                  digital scams and stay safer online.
                </p>

                <div className="project-tags">
                  <span>Cybersecurity</span>
                  <span>React</span>
                  <span>FastAPI</span>
                  <span>Supabase</span>
                </div>

                <a
                  className="project-link"
                  href="https://hemanthayyangar-lgtm.github.io/Scamlens/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>EXPLORE PROJECT</span>
                  <ExternalLink size={16} />
                </a>
              </article>
            </div>

            {/* PROJECT 02 — DETAILED OVERVIEW PANEL */}
            {isProjectOverviewOpen && (
              <div
                className={`project-overview-backdrop ${isProjectOverviewClosing ? "is-closing" : ""}`}
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget)
                    closeProjectOverview();
                }}
              >
                <section
                  className={`project-overview-panel ${isProjectOverviewClosing ? "is-closing" : ""}`}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="project-overview-title"
                  aria-describedby="project-overview-intro"
                >
                  <div className="project-overview-topline">
                    <span>PROJECT_02 / ROBOTICS</span>
                    <span className="project-overview-status">
                      BASIC WORKING PROTOTYPE
                    </span>
                  </div>

                  <button
                    type="button"
                    className="project-overview-close"
                    onClick={closeProjectOverview}
                    aria-label="Close project overview"
                  >
                    <X size={20} />
                  </button>

                  <div className="project-overview-heading-block">
                    <p className="project-overview-kicker">
                      ROBOTICS / FIRE SAFETY / EMERGENCY RESPONSE
                    </p>
                    <h2 id="project-overview-title">
                      Smart Firefighting
                      <span>and Rescue Robot</span>
                    </h2>
                    <p
                      id="project-overview-intro"
                      className="project-overview-lead"
                    >
                      My team and I developed this basic working prototype to
                      demonstrate smartphone-based manual control, four-wheel
                      movement, and a water-spraying mechanism. In this
                      showcase, I'll walk you through what we have built and how
                      our prototype works. This is our first step toward
                      developing a more capable firefighting and rescue support
                      system.
                    </p>
                    <p className="project-overview-showcase">
                      MSME Idea Hackathon 6.0 – Project Showcase
                    </p>
                    <div className="project-overview-tracker">
                      <span className="tracker-label">DEVELOPMENT STATUS</span>
                      <strong>Working Prototype</strong>
                      <span>
                        Basic model built · Initial demonstration completed
                      </span>
                    </div>
                  </div>

                  <section className="overview-section overview-video-section">
                    <div className="overview-video-heading">
                      <span className="overview-index">
                        PROTOTYPE DEMONSTRATION
                      </span>
                      <h3>Watch the Working Model</h3>
                      <p>
                        Here, I'll show you our working prototype in action,
                        including its movement, smartphone control, and
                        water-spraying mechanism.
                      </p>
                    </div>
                    <video
                      className="project-prototype-video"
                      controls
                      playsInline
                      preload="metadata"
                      aria-label="Smart Firefighting and Rescue Robot prototype demonstration"
                    >
                      <source
                        src={`${import.meta.env.BASE_URL}videos/Smart fire fighting robot.mp4`}
                        type="video/mp4"
                      />
                      Your browser does not support the video element.
                    </video>
                    <p className="overview-video-caption">
                      This video shows the features our team has implemented so
                      far. AI-based detection and advanced rescue capabilities
                      are future enhancements, not features of the current
                      prototype.
                    </p>
                  </section>

                  <div className="project-overview-sections">
                    <article className="overview-section overview-section-wide">
                      <span className="overview-index">01 / OVERVIEW</span>
                      <h3>Project Overview</h3>
                      <p>
                        We chose this problem because firefighters may have to
                        work in places affected by heat, smoke, hazardous gases,
                        or unsafe structures. Approaching these areas can put
                        their safety at risk. Through this project, our team is
                        exploring how a remotely operated ground robot could
                        provide initial support. Our current prototype
                        demonstrates the basic robotic platform and water
                        spraying; advanced sensing and intelligent functions are
                        part of our future development plans.
                      </p>
                    </article>

                    <article className="overview-section">
                      <span className="overview-index">02 / THE CHALLENGE</span>
                      <h3>Problem Statement</h3>
                      <p>
                        The challenge we focused on is how to reduce the need
                        for firefighters to approach a potentially dangerous
                        area just to make an initial assessment. We believe a
                        compact, remotely operated robot could help create some
                        distance between responders and an immediate hazard. Our
                        present prototype is an early demonstration model; it
                        does not yet perform autonomous assessment or victim
                        detection.
                      </p>
                    </article>

                    <article className="overview-section">
                      <span className="overview-index">03 / THE APPROACH</span>
                      <h3>Proposed Solution</h3>
                      <p>
                        To demonstrate our approach, we built a four-wheeled
                        robot that we can control manually using a smartphone.
                        We can move the robot and operate its water-spraying
                        mechanism during a controlled demonstration. Our next
                        goal is to build on this model by adding sensing,
                        monitoring, and assistance capabilities. These advanced
                        functions are not implemented in our current prototype.
                      </p>
                    </article>

                    <article className="overview-section overview-section-wide">
                      <span className="overview-index">
                        04 / CORE CAPABILITIES
                      </span>
                      <h3>Key Features &amp; Technologies</h3>
                      <div className="overview-feature-grid">
                        <div>
                          <strong>Four-wheel movement</strong>
                          <span>
                            Our team implemented and demonstrated movement using
                            the four-wheel chassis.
                          </span>
                        </div>
                        <div>
                          <strong>Smartphone remote control</strong>
                          <span>
                            We use a smartphone for manual movement and
                            operation of the robot.
                          </span>
                        </div>
                        <div>
                          <strong>Water-spraying mechanism</strong>
                          <span>
                            Our team demonstrated the water-spraying mechanism
                            in a controlled fire test.
                          </span>
                        </div>
                        <div>
                          <strong>Basic robotic integration</strong>
                          <span>
                            We assembled the initial mechanical and electronic
                            parts into a working prototype.
                          </span>
                        </div>
                      </div>
                      <p className="overview-method-note">
                        <strong>Planned future enhancements:</strong> AI-based
                        fire detection, thermal imaging, SOS alerts, autonomous
                        navigation, obstacle avoidance, environmental
                        monitoring, and victim detection. These capabilities are
                        not part of the current working prototype.
                      </p>
                    </article>

                    <article className="overview-section overview-section-wide">
                      <span className="overview-index">05 / SYSTEM NEEDS</span>
                      <h3>Project Requirements</h3>
                      <p className="overview-requirements-note">
                        To build and demonstrate our current model, we brought
                        together the following basic system elements. This list
                        describes the main requirements of the prototype.
                      </p>
                      <div className="overview-chip-list">
                        <span>Four-wheel robot chassis</span>
                        <span>Motorised movement system</span>
                        <span>Smartphone-based manual control</span>
                        <span>Water pump and spray nozzle</span>
                        <span>Power supply and control electronics</span>
                      </div>
                    </article>

                    <article className="overview-section">
                      <span className="overview-index">
                        06 / WHERE IT CAN HELP
                      </span>
                      <h3>Scope &amp; Applications</h3>
                      <p>
                        As we develop and validate the system further, we see
                        potential applications in fire and emergency services,
                        industrial facilities, warehouses, chemical and
                        petroleum sites, transport hubs, and disaster-management
                        operations. These are possible future application areas.
                        Our current model is a basic prototype for demonstration
                        and is not a field-ready firefighting product.
                      </p>
                    </article>

                    <article className="overview-section">
                      <span className="overview-index">
                        07 / DEVELOPMENT ROADMAP
                      </span>
                      <h3>Development Status</h3>
                      <p>
                        Our four-member team has assembled and demonstrated a
                        basic working prototype. So far, we have demonstrated
                        smartphone-based manual control, four-wheel movement,
                        and water spraying. We have not yet implemented AI
                        functions, thermal imaging, SOS alerts, autonomous
                        navigation, or advanced rescue features. These remain
                        part of our future development roadmap.
                      </p>
                      <div className="overview-roadmap">
                        <span>
                          <b>COMPLETED</b> Basic robot prototype assembled
                        </span>
                        <span>
                          <b>DEMO</b> Remote movement and water spraying
                          showcased
                        </span>
                        <span>
                          <b>NEXT</b> Improve chassis and system reliability
                        </span>
                        <span>
                          <b>FUTURE</b> Add sensors, thermal imaging, and SOS
                          alerts
                        </span>
                        <span>
                          <b>FUTURE</b> Explore AI-assisted detection and
                          autonomous functions
                        </span>
                      </div>
                    </article>

                    <article className="overview-section overview-section-wide">
                      <span className="overview-index">
                        08 / EXPECTED IMPACT
                      </span>
                      <h3>Expected Outcomes</h3>
                      <ul className="overview-outcomes">
                        <li>
                          We have demonstrated the basic concept of a remotely
                          operated firefighting robot.
                        </li>
                        <li>
                          Our prototype gives us a starting point for adding
                          further safety and monitoring features.
                        </li>
                        <li>
                          Working as a four-member team has given us practical
                          experience in robotics, hardware integration, and
                          prototype testing.
                        </li>
                        <li>
                          We aim to use what we have built as a foundation for a
                          more capable firefighting and rescue support system.
                        </li>
                      </ul>
                    </article>
                  </div>

                  <div className="project-overview-footer">
                    <span>BASIC WORKING PROTOTYPE / FUTURE DEVELOPMENT</span>
                    <button type="button" onClick={closeProjectOverview}>
                      CLOSE OVERVIEW <X size={15} />
                    </button>
                  </div>
                </section>
              </div>
            )}

            <div className="projects-bottom">
              <button
                className="projects-back"
                onClick={() => navigateTo("about")}
                disabled={transitionPhase !== "idle"}
              >
                <ArrowLeft size={16} />
                <span>BACK TO ABOUT</span>
              </button>

              <button
                className="projects-back"
                onClick={() => navigateTo("career")}
                disabled={transitionPhase !== "idle"}
              >
                <ShieldCheck size={16} />
                <span>CAREER PROFILE</span>
                <ArrowRight size={16} />
              </button>

              <button
                className="projects-back"
                onClick={() => navigateTo("contact")}
                disabled={transitionPhase !== "idle"}
              >
                <span>CONTACT ME</span>
                <ArrowUpRight size={15} />
              </button>

              <span className="projects-footer-note">
                MORE IDEAS. MORE BUILDS. MORE IMPACT.
              </span>
            </div>
          </div>

          {renderFooter()}
        </section>
      )}

      {/* =====================================
          CAREER PROFILE SCREEN
      ====================================== */}

      {page === "career" && (
        <section className={`career-section ${getPageTransitionClass()}`}>
          <div className="about-grid-bg" />

          <div className="career-content" id="career">
            <div className="section-kicker">
              <span className="kicker-line" />
              PROFESSIONAL JOURNEY
            </div>

            <h1 className="career-heading">
              MY CAREER
              <br />
              <span>PROFILE.</span>
            </h1>

            <p className="career-intro">
              My education, technical interests, and continuous learning journey
              as a Computer Science and Engineering student.
            </p>

            <div className="career-grid">
              {/* EDUCATION */}

              <article className="career-card">
                <div className="career-card-icon">
                  <GraduationCap size={32} />
                </div>

                <h2>Education</h2>

                <p>
                  <strong>B.Tech — Computer Science and Engineering</strong>
                </p>

                <p>S.R.K. Institute of Technology</p>
                <p>Andhra Pradesh, India</p>
                <p>Currently pursuing third year.</p>
              </article>

              {/* TECHNICAL INTERESTS */}

              <article className="career-card">
                <div className="career-card-icon">
                  <Code2 size={30} />
                </div>

                <h2>Technical Interests &amp; Skills</h2>

                <p>
                  Developing my knowledge through coursework, hands-on learning,
                  and personal projects.
                </p>

                <div className="career-list">
                  <span>Cybersecurity</span>
                  <span>Cloud Security</span>
                  <span>Computer Networking</span>
                </div>
              </article>

              {/* CERTIFICATIONS */}

              <article className="career-card">
                <div className="career-card-icon">
                  <Award size={32} />
                </div>

                <h2>Certifications &amp; Courses</h2>

                <p>
                  <strong>Cisco</strong> — Introduction to Cybersecurity
                </p>

                <p>
                  <strong>Cisco</strong> — Networking Basics
                </p>

                <p>
                  <strong>Google Cloud</strong> — Generative AI course
                </p>

                <p>
                  <strong>Google Cloud</strong> — Cybersecurity Certificate
                  [course in progress...]
                </p>
              </article>

              {/* CAREER GOAL */}

              <article className="career-card">
                <div className="career-card-icon">
                  <Target size={32} />
                </div>

                <h2>Career Goal</h2>

                <span className="career-status">LEARN // BUILD // GROW</span>

                <p>
                  Working towards a career in cybersecurity and cloud security
                  by strengthening my technical skills and gaining practical
                  experience.
                </p>

                <p>
                  <strong>
                    Interested in internships, collaborative projects, and
                    opportunities to solve real-world security challenges.
                  </strong>
                </p>
              </article>
            </div>

            <div className="career-bottom">
              <button
                className="projects-back"
                onClick={() => navigateTo("projects")}
                disabled={transitionPhase !== "idle"}
              >
                <ArrowLeft size={16} />
                <span>BACK TO PROJECTS</span>
              </button>

              <button
                className="projects-back"
                onClick={() => navigateTo("contact")}
                disabled={transitionPhase !== "idle"}
              >
                <span>CONTACT ME</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {renderFooter()}
        </section>
      )}

      {/* =====================================
          CONTACT SCREEN
      ====================================== */}

      {page === "contact" && (
        <section className={`contact-section ${getPageTransitionClass()}`}>
          <div className="about-grid-bg" />
          <div className="about-glow about-glow-one" />
          <div className="about-glow about-glow-two" />

          <div className="contact-content" id="contact">
            <div className="section-kicker">
              <span className="kicker-line" />
              ESTABLISH CONNECTION
            </div>

            <h1 className="contact-heading">
              LET'S
              <br />
              <span className="gold-text">CONNECT.</span>
            </h1>

            <p className="contact-intro">
              Interested in cybersecurity, cloud security, or technology? Let's
              connect, share ideas, and explore opportunities to learn and build
              meaningful projects together.
            </p>

            <div className="contact-availability">
              <span className="status-dot" />
              <span>OPEN TO INTERNSHIPS &amp; COLLABORATIONS</span>
            </div>

            <div className="contact-grid">
              {/* LINKEDIN */}

              <a
                className="contact-card"
                href="https://www.linkedin.com/in/hemanth-venkata-ayyangar-n-164a66387/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="contact-card-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="27"
                    height="27"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-label="LinkedIn"
                    role="img"
                  >
                    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.44c.98 0 1.79-.77 1.79-1.72V1.72C24 .77 23.19 0 22.21 0Z" />
                  </svg>
                </div>

                <div className="contact-card-copy">
                  <span className="contact-label">PROFESSIONAL NETWORK</span>

                  <h2>LinkedIn</h2>

                  <p>Connect with me professionally.</p>
                </div>

                <ArrowUpRight className="contact-arrow" size={21} />
              </a>

              {/* GITHUB */}

              <a
                className="contact-card"
                href="https://github.com/hemanthayyangar-lgtm?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="contact-card-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="29"
                    height="29"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-label="GitHub"
                    role="img"
                  >
                    <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.08c-3.1.68-3.75-1.32-3.75-1.32-.5-1.29-1.23-1.63-1.23-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.92.1-.72.39-1.21.71-1.49-2.47-.28-5.07-1.24-5.07-5.51 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.04-1.14 3.04-1.14.61 1.54.23 2.68.12 2.96.71.78 1.14 1.78 1.14 3 0 4.28-2.61 5.22-5.1 5.5.4.35.75 1.03.75 2.08V22c0 .29.2.64.77.53A11.1 11.1 0 0 0 12 .9Z" />
                  </svg>
                </div>

                <div className="contact-card-copy">
                  <span className="contact-label">CODE &amp; PROJECTS</span>

                  <h2>GitHub</h2>

                  <p>Explore my repositories and projects.</p>
                </div>

                <ArrowUpRight className="contact-arrow" size={21} />
              </a>

              {/* EMAIL */}

              <a
                className="contact-card contact-card-email"
                href="mailto:hemanthayyangar@gmail.com"
              >
                <div className="contact-card-icon">
                  <Mail size={27} />
                </div>

                <div className="contact-card-copy">
                  <span className="contact-label">DIRECT CONTACT</span>

                  <h2>Email Me</h2>

                  <p>hemanthayyangar@gmail.com</p>
                </div>

                <ArrowUpRight className="contact-arrow" size={21} />
              </a>
            </div>

            <div className="contact-bottom">
              <button
                className="projects-back"
                onClick={() => navigateTo("projects")}
                disabled={transitionPhase !== "idle"}
              >
                <ArrowLeft size={16} />
                <span>BACK TO PROJECTS</span>
              </button>

              <button
                className="projects-back"
                onClick={() => navigateTo("about")}
                disabled={transitionPhase !== "idle"}
              >
                <ArrowLeft size={16} />
                <span>BACK TO ABOUT</span>
              </button>
            </div>
          </div>

          {renderFooter()}
        </section>
      )}
    </>
  );
}
