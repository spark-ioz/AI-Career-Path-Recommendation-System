import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, Sparkles, Compass, BriefcaseBusiness, FileUser,
  Search, Menu, X, CheckCircle2,
  Clock3, BookOpen, Target, WandSparkles, ChevronLeft, ChevronRight, MapPinned
} from 'lucide-react';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api').replace(/\/+$/, '');
const ROLE_OPTIONS = [
  'Machine Learning Engineer',
  'Data Scientist',
  'AI Engineer',
  'Data Analyst',
  'Cybersecurity Engineer',
  'Custom career'
];

const DEMO_JOBS = [
  { role: 'AI / Machine Learning Intern', company: 'Sample Technology Company', place: 'India · Hybrid', kind: 'Internship', skills: 'Python · ML fundamentals · Pandas', note: 'Sample listing — not an active vacancy.' },
  { role: 'Junior Data Analyst', company: 'Sample Analytics Team', place: 'India · On-site', kind: 'Entry level', skills: 'SQL · Excel · Python · Visualization', note: 'Sample listing — not an active vacancy.' },
  { role: 'Python Developer Intern', company: 'Sample Software Studio', place: 'Remote', kind: 'Internship', skills: 'Python · APIs · Git · SQL', note: 'Sample listing — replace with verified provider results.' },
];

const SHARD_POLYGONS = [
  'polygon(0 4%, 94% 0, 100% 91%, 8% 100%)',
  'polygon(7% 0, 100% 9%, 91% 100%, 0 91%)',
  'polygon(0 12%, 88% 0, 100% 100%, 7% 92%)',
  'polygon(10% 0, 100% 4%, 93% 88%, 0 100%)',
  'polygon(0 0, 90% 10%, 100% 94%, 6% 100%)',
  'polygon(5% 8%, 100% 0, 92% 100%, 0 89%)',
];

const PAGE_SHARDS = Array.from({ length: 35 }, (_, index) => {
  const column = index % 7;
  const row = Math.floor(index / 7);
  return {
    left: column * (100 / 7),
    top: row * 20,
    width: 100 / 7,
    height: 20,
    driftX: ((index * 37) % 180) - 90,
    rotation: ((index * 29) % 88) - 44,
    coverDelay: (index % 7) * 0.009,
    fallDelay: ((index * 11) % 17) * 0.018,
  };
});

const REVEAL_TITLES = {
  top: 'Returning to the beginning',
  discover: 'Opening career discovery',
  roadmap: 'Opening your roadmap',
  opportunities: 'Opening sample opportunities',
  resume: 'Opening the resume checklist',
  'how-it-works': 'Showing how PATHFINDER works',
};

const FALLBACK_ROADMAP = [
  { period: 'Months 1–3', title: 'Foundations', detail: 'Practice programming, core concepts and the tools used in the role.', focus: ['Learn', 'Practice', 'Review'] },
  { period: 'Months 4–6', title: 'Core skills', detail: 'Study the fundamentals and complete small guided exercises.', focus: ['Learn', 'Practice', 'Review'] },
  { period: 'Months 7–9', title: 'Applied practice', detail: 'Use your new skills to solve a focused, well-scoped problem.', focus: ['Learn', 'Practice', 'Review'] },
  { period: 'Months 10–12', title: 'First portfolio project', detail: 'Build and document a project with clear steps and limitations.', focus: ['Learn', 'Practice', 'Review'] },
  { period: 'Months 13–15', title: 'Deeper learning', detail: 'Explore a more advanced topic and learn from feedback.', focus: ['Learn', 'Practice', 'Review'] },
  { period: 'Months 16–18', title: 'Second project', detail: 'Build a second project and describe your contribution honestly.', focus: ['Learn', 'Practice', 'Review'] },
  { period: 'Months 19–21', title: 'Preparation', detail: 'Review fundamentals and practice explaining your work.', focus: ['Learn', 'Practice', 'Review'] },
  { period: 'Months 22–24', title: 'Explore opportunities', detail: 'Compare verified learning resources, internships and entry-level options.', focus: ['Learn', 'Practice', 'Review'] },
];

async function apiRequest(path, body) {
  const hasBody = body !== undefined;
  const response = await fetch(API_BASE_URL + path, {
    method: hasBody ? 'POST' : 'GET',
    headers: hasBody ? { 'Content-Type': 'application/json' } : {},
    body: hasBody ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'The request could not be completed.');
  }
  return payload;
}

function splitItems(value) {
  return value.split(/[,;\n|]+/).map(item => item.trim()).filter(Boolean);
}

function SectionTitle({ eyebrow, title, copy }) {
  return <div className="section-title"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{copy}</p></div>;
}

export default function App() {
  const prefersReducedMotion = useReducedMotion();
  const [motionReducedOverride, setMotionReducedOverride] = useState(null);
  const reduceMotion = motionReducedOverride === null ? prefersReducedMotion : motionReducedOverride;
  const [menuOpen, setMenuOpen] = useState(false);
  const [education, setEducation] = useState('B.Tech / Computer Science');
  const [subjects, setSubjects] = useState('Python, Mathematics, Statistics, DBMS');
  const [skills, setSkills] = useState('Python, SQL, Java');
  const [interests, setInterests] = useState('Artificial Intelligence, Data Science, problem solving');
  const [target, setTarget] = useState('Machine Learning Engineer');
  const [customCareer, setCustomCareer] = useState('');
  const [careerResults, setCareerResults] = useState([]);
  const [careerSubmitted, setCareerSubmitted] = useState(false);
  const [careerLoading, setCareerLoading] = useState(false);
  const [careerError, setCareerError] = useState('');
  const [apiState, setApiState] = useState('checking');
  const [roadmap, setRoadmap] = useState(FALLBACK_ROADMAP);
  const [roadmapSource, setRoadmapSource] = useState('offline');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageDirection, setPageDirection] = useState(1);
  const [isPageTurning, setIsPageTurning] = useState(false);
  const pageTurnLock = useRef(false);
  const [revealPhase, setRevealPhase] = useState('idle');
  const [revealTitle, setRevealTitle] = useState('');
  const revealLock = useRef(false);
  const revealTimers = useRef([]);
  const [jobQuery, setJobQuery] = useState('');
  const [jobs, setJobs] = useState(DEMO_JOBS);
  const [jobSource, setJobSource] = useState('sample');
  const [resumeText, setResumeText] = useState('');
  const [resumeFeedback, setResumeFeedback] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeMessage, setResumeMessage] = useState('');

  const selectedRole = target === 'Custom career'
    ? (customCareer.trim() || 'Custom career')
    : target;
  const currentPhase = roadmap[pageIndex] || FALLBACK_ROADMAP[0];
  const underPageIndex = isPageTurning
    ? Math.max(0, Math.min(roadmap.length - 1, pageIndex + pageDirection))
    : Math.min(pageIndex + 1, roadmap.length - 1);
  const underPhase = roadmap[underPageIndex] || FALLBACK_ROADMAP[0];
  const filteredFallbackJobs = useMemo(
    () => DEMO_JOBS.filter(job => (job.role + ' ' + job.skills + ' ' + job.place).toLowerCase().includes(jobQuery.toLowerCase())),
    [jobQuery]
  );

  useEffect(() => () => {
    revealTimers.current.forEach(timer => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/health').then(() => {
      if (!cancelled) setApiState('online');
    }).catch(() => {
      if (!cancelled) setApiState('offline');
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setPageIndex(0);
    setIsPageTurning(false);
    pageTurnLock.current = false;
    setRoadmapSource('loading');
    const timer = window.setTimeout(() => {
      apiRequest('/roadmap', { role: selectedRole }).then(data => {
        if (cancelled) return;
        setRoadmap(Array.isArray(data.phases) && data.phases.length ? data.phases : FALLBACK_ROADMAP);
        setRoadmapSource('backend');
        setApiState('online');
      }).catch(() => {
        if (cancelled) return;
        setRoadmap(FALLBACK_ROADMAP);
        setRoadmapSource('offline');
      });
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [selectedRole]);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      apiRequest('/job-match', { query: jobQuery, role: selectedRole }).then(data => {
        if (cancelled) return;
        setJobs(Array.isArray(data.jobs) ? data.jobs : filteredFallbackJobs);
        setJobSource('sample');
        setApiState('online');
      }).catch(() => {
        if (cancelled) return;
        setJobs(filteredFallbackJobs);
        setJobSource('sample');
      });
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [jobQuery, selectedRole, filteredFallbackJobs]);

  const go = id => {
    setMenuOpen(false);
    const destination = document.getElementById(id);
    if (!destination) return;
    if (reduceMotion) {
      destination.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    if (revealLock.current) return;

    revealLock.current = true;
    setRevealTitle(REVEAL_TITLES[id] || 'Opening the next section');
    setRevealPhase('cover');
    const scrollTimer = window.setTimeout(() => {
      destination.scrollIntoView({ behavior: 'auto', block: 'start' });
      setRevealPhase('fall');
    }, 500);
    const finishTimer = window.setTimeout(() => {
      setRevealPhase('idle');
      revealLock.current = false;
      revealTimers.current = [];
    }, 2260);
    revealTimers.current = [scrollTimer, finishTimer];
  };

  const submitCareerProfile = async event => {
    event.preventDefault();
    setCareerError('');
    setCareerSubmitted(true);
    setCareerLoading(true);
    try {
      const data = await apiRequest('/career-recommendations', {
        education,
        subjects: splitItems(subjects),
        skills: splitItems(skills),
        interests: splitItems(interests),
      });
      setCareerResults(data.recommendations || []);
      setApiState('online');
    } catch (error) {
      setCareerResults([]);
      setCareerError(error.message || 'Could not reach the career service. Start the backend using the README instructions.');
      setApiState('offline');
    } finally {
      setCareerLoading(false);
    }
  };

  const changePage = direction => {
    const nextIndex = pageIndex + direction;
    if (pageTurnLock.current || nextIndex < 0 || nextIndex >= roadmap.length) return;
    setPageDirection(direction);
    if (reduceMotion) {
      setPageIndex(nextIndex);
      return;
    }
    pageTurnLock.current = true;
    setIsPageTurning(true);
  };

  const finishPageTurn = () => {
    if (!isPageTurning || !pageTurnLock.current) return;
    const nextIndex = pageIndex + pageDirection;
    setPageIndex(Math.max(0, Math.min(roadmap.length - 1, nextIndex)));
    setIsPageTurning(false);
    pageTurnLock.current = false;
  };

  const submitResume = async event => {
    event.preventDefault();
    setResumeFeedback(null);
    setResumeMessage('');
    setResumeLoading(true);
    try {
      const data = await apiRequest('/resume-feedback', { text: resumeText, role: selectedRole });
      setResumeFeedback(data);
      setApiState('online');
    } catch (error) {
      setResumeMessage(error.message || 'Could not reach the resume checklist. Start the backend using the README instructions.');
      setApiState('offline');
    } finally {
      setResumeLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <a className="brand" href="#top" onClick={event => { event.preventDefault(); go('top'); }}>
          <span className="brand-mark"><Sparkles size={18}/></span>
          <span>PATH<span className="gold">FINDER</span><small>AI CAREER INTELLIGENCE</small></span>
        </a>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <button onClick={() => go('discover')}>Discover</button>
          <button onClick={() => go('roadmap')}>Career roadmap</button>
          <button onClick={() => go('opportunities')}>Opportunities</button>
          <button onClick={() => go('resume')}>Resume checklist</button>
        </nav>
        <button className="nav-cta" onClick={() => go('discover')}>Start exploring <ArrowRight size={15}/></button>
        <button className="menu-toggle" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-backdrop" aria-hidden="true"></div>
          <div className="sunset-scene" aria-hidden="true">
            <span className="sunset-orb"></span>
            <span className="sunset-horizon"></span>
            <span className="sunset-cloud sunset-cloud-one"></span>
            <span className="sunset-cloud sunset-cloud-two"></span>
            <span className="sunset-cloud sunset-cloud-three"></span>
          </div>
          <div className="hero-content">
            <motion.span className="eyebrow" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>A MORE INTENTIONAL WAY TO BUILD YOUR FUTURE</motion.span>
            <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>Your ambition.<br/><em>Mapped with clarity.</em></motion.h1>
            <motion.p initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>Understand your strengths, explore the work you want to do, and follow a practical path from where you are to where you want to be.</motion.p>
            <motion.div className="hero-actions" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
              <button className="button button-gold" onClick={() => go('discover')}>Discover my path <ArrowRight size={16}/></button>
              <button className="button button-outline" onClick={() => go('roadmap')}>Explore a dream role</button>
            </motion.div>
            <div className="hero-note"><span className="pulse-dot"></span> A practical guide with clear demo limits</div>
          </div>
          <div className="hero-side-card">
            <span className="card-kicker">THE JOURNEY</span>
            <div className="journey-line"><span>01</span><i></i><span>02</span><i></i><span>03</span></div>
            <div className="journey-labels"><span>Discover</span><span>Prepare</span><span>Progress</span></div>
            <p>Small, focused steps. A clearer direction.</p>
          </div>
          <div className="hero-bottom"><span>CAREER CLARITY</span><span>01 — 04</span></div>
        </section>

        <section className="intro section-pad">
          <div className="intro-image"><div className="image-caption">A FUTURE, WITH A PLAN</div></div>
          <div className="intro-copy">
            <span className="eyebrow">BEYOND A JOB SEARCH</span>
            <h2>Not just where<br/>you could work.<br/><em>How to get there.</em></h2>
            <p>Career decisions are easier when you can see the next step. PATHFINDER brings career discovery, skill planning, sample opportunity search and resume guidance into one considered experience.</p>
            <button className="text-link" onClick={() => go('how-it-works')}>See how it works <ArrowRight size={15}/></button>
          </div>
        </section>

        <section className="discover-section section-pad" id="discover">
          <SectionTitle eyebrow="01 / FIND YOUR DIRECTION" title="Start with what you know." copy="Share your education, subjects, skills and interests. The connected demo backend compares your profile with a small, transparent career list."/>
          <div className="discovery-grid">
            <form className="form-panel" onSubmit={submitCareerProfile}>
              <div className="panel-heading"><span className="panel-icon"><Compass size={18}/></span><div><h3>Your starting point</h3><p>There are no wrong answers. Be as specific as you can.</p></div></div>
              <label>Education / degree<input value={education} onChange={event => setEducation(event.target.value)} placeholder="e.g. B.Tech AIML, 2nd year"/></label>
              <label>Subjects you have studied<textarea value={subjects} onChange={event => setSubjects(event.target.value)} rows="2"/></label>
              <label>Skills you currently have<textarea value={skills} onChange={event => setSkills(event.target.value)} rows="2"/></label>
              <label>What are you interested in?<textarea value={interests} onChange={event => setInterests(event.target.value)} rows="2"/></label>
              <button className="button button-gold full" type="submit" disabled={careerLoading}>{careerLoading ? 'Checking your profile…' : 'Find careers that fit'} <Sparkles size={16}/></button>
              <p className="api-status" role="status"><i className={apiState === 'online' ? 'status-dot online' : 'status-dot'}></i>{apiState === 'online' ? 'Backend connected · transparent rule-based demo' : apiState === 'checking' ? 'Connecting to the local career backend…' : 'Backend offline · start it using the README instructions'}</p>
              <p className="form-hint">Scores show overlap with the included profiles. This is not a trained ML model, a prediction or a job guarantee.</p>
            </form>
            <div className="results-panel" aria-live="polite">
              <div className="results-top"><span className="eyebrow">YOUR CAREER LANDSCAPE</span><span className="live-tag"><i></i> {careerLoading ? 'CHECKING PROFILE' : careerSubmitted ? 'PROFILE REVIEWED' : 'READY WHEN YOU ARE'}</span></div>
              {careerResults.length > 0 ? <div className="career-list">
                <p className="results-intro">Starting points based on exact overlaps in the demo profiles. Explore them; they are not fixed labels.</p>
                {careerResults.map((career, index) => <motion.div className="career-result" key={career.title} initial={reduceMotion ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.08 }}>
                  <div className="career-number">0{index + 1}</div>
                  <div className="career-info"><h4>{career.title}</h4><p>{career.description}</p><p className="career-reason">{career.reason}</p><div className="skill-chips">{(career.matchedSkills || []).slice(0, 3).map(skill => <span key={skill}>{skill}</span>)}</div></div>
                  <div className="match-score">{career.score}<small>OVERLAP</small></div>
                </motion.div>)}
                <small className="disclaimer">Scores are weighted skill, interest and subject overlap only.</small>
              </div> : careerError ? <div className="empty-state error-state"><div className="orbit"><X size={28}/></div><h3>The backend did not respond.</h3><p>{careerError}</p></div> : <div className="empty-state"><div className="orbit"><Sparkles size={30}/></div><h3>Your next chapter starts here.</h3><p>Complete the profile to see directions and skill areas from the connected demo matcher.</p><div className="empty-lines"><i/><i/><i/></div></div>}
            </div>
          </div>
        </section>

        <section className="dream-section section-pad" id="roadmap">
          <div className="dream-heading">
            <div><span className="eyebrow">02 / CHOOSE YOUR OWN DESTINATION</span><h2>Have a dream role<br/><em>in mind already?</em></h2></div>
            <p>Choose a role and turn its example learning outline one page at a time. It is a planning aid, not a promise about hiring timelines.</p>
          </div>
          <div className="roadmap-builder">
            <div className="target-select">
              <label htmlFor="target-role">YOUR TARGET CAREER</label>
              <select id="target-role" value={target} onChange={event => { setTarget(event.target.value); setPageIndex(0); }}>
                {ROLE_OPTIONS.map(role => <option key={role}>{role}</option>)}
              </select>
              {target === 'Custom career' && <label className="custom-career-label">Name your role<input value={customCareer} onChange={event => setCustomCareer(event.target.value)} placeholder="e.g. Product Designer"/></label>}
              <div className="target-meta"><span><Clock3 size={14}/> 24-month example plan</span><span><MapPinned size={14}/> {roadmapSource === 'backend' ? 'Loaded from the backend' : roadmapSource === 'loading' ? 'Loading role outline…' : 'Offline example outline'}</span></div>
              <div className="roadmap-callout"><WandSparkles size={20}/><p><strong>Built for exploration.</strong><br/>The backend serves role templates. It does not know your experience or adjust timing to your schedule.</p></div>
              <p className="form-hint">The outline is an example. Verify learning resources and role requirements before making decisions.</p>
            </div>
            <div className="roadmap-book-area">
              <div className="roadmap-book" aria-label="Career roadmap book">
                <div className="book-left-page">
                  <span className="book-kicker">PATHFINDER · FIELD GUIDE</span>
                  <div className="book-emblem"><BookOpen size={24}/></div>
                  <h3>{selectedRole}</h3>
                  <p>A 24-month example route, arranged as eight milestones.</p>
                  <div className="book-rule"></div>
                  <small>LEARN · PRACTICE · REVIEW</small>
                </div>
                <div className="book-page-stack">
                  <div className="book-under-page" aria-hidden="true">
                    <span className="book-page-number">{String(underPageIndex + 1).padStart(2, '0')} / {String(roadmap.length).padStart(2, '0')}</span>
                    <span className="phase-period">{underPhase.period}</span>
                    <strong>{underPhase.title}</strong>
                    <p>{underPhase.detail}</p>
                    <div className="under-page-lines"><i/><i/><i/></div>
                  </div>
                  <motion.article
                    className={isPageTurning ? 'book-right-page turning' : 'book-right-page'}
                    key={selectedRole + '-' + pageIndex}
                    initial={false}
                    animate={{
                      rotateY: isPageTurning ? (pageDirection > 0 ? -180 : 180) : 0,
                      rotateX: isPageTurning ? (pageDirection > 0 ? 2.2 : -2.2) : 0,
                      scaleX: isPageTurning ? 0.965 : 1,
                      skewY: isPageTurning ? (pageDirection > 0 ? 1.4 : -1.4) : 0,
                    }}
                    transition={isPageTurning
                      ? { type: 'spring', stiffness: 48, damping: 17, mass: 1.18 }
                      : { duration: 0 }}
                    onAnimationComplete={finishPageTurn}
                    style={{ transformOrigin: 'left center' }}
                    aria-live="polite"
                  >
                    <div className="book-page-front">
                      <span className="book-page-number">{String(pageIndex + 1).padStart(2, '0')} / {String(roadmap.length).padStart(2, '0')}</span>
                      <span className="phase-period">{currentPhase.period}</span>
                      <h3>{currentPhase.title}</h3>
                      <p>{currentPhase.detail}</p>
                      <span className="phase-focus-label">FOCUS FOR THIS PHASE</span>
                      <div className="task-pills">{(currentPhase.focus || ['Learn', 'Practice', 'Review']).map((item, index) => <span key={item + index}>{index === 0 ? <BookOpen size={12}/> : index === 1 ? <Target size={12}/> : <CheckCircle2 size={12}/>} {item}</span>)}</div>
                      <div className="page-footer"><span>PATHFINDER</span><span>{currentPhase.period}</span></div>
                    </div>
                    <div className="book-page-back" aria-hidden="true">
                      <span>PATHFINDER · FIELD GUIDE</span>
                      <div className="page-back-lines"><i/><i/><i/><i/><i/></div>
                      <span className="page-back-seal"><BookOpen size={21}/></span>
                      <small>A PAGE TURNED, A STEP FORWARD</small>
                    </div>
                  </motion.article>
                </div>
                <div className="book-spine" aria-hidden="true"></div>
              </div>
              <div className="book-controls">
                <button className="book-control" type="button" onClick={() => changePage(-1)} disabled={pageIndex === 0} aria-label="Previous roadmap page"><ChevronLeft size={17}/> Previous</button>
                <span>{pageIndex + 1} of {roadmap.length}</span>
                <button className="book-control" type="button" onClick={() => changePage(1)} disabled={pageIndex >= roadmap.length - 1} aria-label="Next roadmap page">Next <ChevronRight size={17}/></button>
              </div>
            </div>
          </div>
        </section>

        <section className="opportunities section-pad" id="opportunities">
          <SectionTitle eyebrow="03 / TURN PREPARATION INTO OPPORTUNITY" title="Find work that fits your next step." copy="Search a small sample dataset through the backend. Listings are examples only; there is no live vacancy provider or application link."/>
          <div className="job-toolbar"><div className="search-box"><Search size={17}/><input value={jobQuery} onChange={event => setJobQuery(event.target.value)} placeholder="Search sample roles, skills or locations"/></div><span className="sample-label">SAMPLE DATA · NOT LIVE VACANCIES</span></div>
          <div className="job-grid">
            {jobs.map(job => <article className="job-card" key={job.role}><div className="job-card-top"><span className="job-kind">{job.kind}</span><BriefcaseBusiness size={18}/></div><h3>{job.role}</h3><p className="company">{job.company}</p><p className="job-place">{job.place}</p><div className="job-skills">{job.skills}</div><p className="job-note">{job.note}</p><span className="text-link sample-link">Sample only · no active application link</span></article>)}
            {jobs.length === 0 && <p className="no-results">No sample roles match that search. Try another keyword.</p>}
          </div>
          <p className="form-hint job-source-note">{jobSource === 'sample' ? 'Results come from the included sample listing set.' : 'Searching sample listings…'}</p>
        </section>

        <section className="resume-section section-pad" id="resume">
          <div className="resume-visual"><div className="resume-sheet"><div className="resume-topline"></div><div className="resume-name">YOUR NAME</div><div className="resume-role">ASPIRING PROFESSIONAL</div><div className="resume-rule"></div><div className="resume-block"><b>PROFILE</b><i/><i/></div><div className="resume-block"><b>SKILLS</b><i/><i/><i/></div><div className="resume-block"><b>PROJECTS</b><i/><i/><i/></div><div className="resume-block"><b>EDUCATION</b><i/><i/></div><div className="resume-stamp"><FileUser size={18}/></div></div></div>
          <div className="resume-copy">
            <span className="eyebrow">04 / PRESENT YOUR POTENTIAL</span><h2>A resume that tells<br/><em>the right story.</em></h2>
            <p>Paste resume text for a simple role-keyword checklist. The demo checks for listed skill terms; it does not judge writing quality or verify experience.</p>
            <ul><li><CheckCircle2/> Compare words with the selected role profile</li><li><CheckCircle2/> See matching and missing skill terms</li><li><CheckCircle2/> Get a few honest review prompts</li></ul>
            <form className="resume-form" onSubmit={submitResume}>
              <label htmlFor="resume-text">Paste resume text<textarea id="resume-text" value={resumeText} onChange={event => setResumeText(event.target.value)} rows="6" maxLength="20000" placeholder="Paste a short resume draft here…"/></label>
              <p className="resume-privacy">This local demo does not save the text. Remove your name, address, phone number and email before pasting.</p>
              <button className="button button-gold" type="submit" disabled={resumeLoading}>{resumeLoading ? 'Checking terms…' : 'Run keyword checklist'} <ArrowRight size={15}/></button>
            </form>
            {resumeMessage && <p className="resume-message" role="alert">{resumeMessage}</p>}
            {resumeFeedback && <div className="resume-feedback" aria-live="polite">
              <div className="resume-feedback-top"><strong>{resumeFeedback.score}% keyword overlap</strong><span>Checklist only</span></div>
              <p><b>Found:</b> {resumeFeedback.matchedKeywords.length ? resumeFeedback.matchedKeywords.join(', ') : 'No exact role keywords found yet.'}</p>
              <p><b>Review:</b> {resumeFeedback.keywordsToReview.length ? resumeFeedback.keywordsToReview.join(', ') : 'No remaining demo skill terms.'}</p>
              <ul>{resumeFeedback.nextSteps.map(step => <li key={step}>{step}</li>)}</ul>
              <small>{resumeFeedback.disclaimer}</small>
            </div>}
          </div>
        </section>

        <section className="how-section section-pad" id="how-it-works">
          <SectionTitle eyebrow="05 / A CLEARER WAY FORWARD" title="From uncertainty to action." copy="A connected demo journey that helps you explore options, build skills and prepare for opportunities."/>
          <div className="steps-grid">{[
            ['01', 'Understand', 'Build a profile from your education, knowledge and interests.'],
            ['02', 'Choose', 'Explore transparent career matches or select a role to investigate.'],
            ['03', 'Prepare', 'Turn through an example roadmap with skills and milestones.'],
            ['04', 'Move forward', 'Search sample listings and run a role-keyword checklist.']
          ].map(step => <div className="step-card" key={step[0]}><span>{step[0]}</span><h3>{step[1]}</h3><p>{step[2]}</p></div>)}</div>
        </section>

        <section className="closing">
          <span className="eyebrow">YOUR FUTURE IS NOT A GUESS</span>
          <h2>Make your next move<br/><em>with intention.</em></h2>
          <p>Start with what you know. Build toward what matters to you.</p>
          <button className="button button-gold" onClick={() => go('discover')}>Begin your career journey <ArrowRight size={16}/></button>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand"><span className="brand-mark"><Sparkles size={17}/></span><span>PATH<span className="gold">FINDER</span><small>AI CAREER INTELLIGENCE</small></span></div>
        <p>Discover your potential. Build your future.</p>
        <div className="footer-actions">
          <button className="motion-toggle" type="button" aria-pressed={reduceMotion} onClick={() => setMotionReducedOverride(!reduceMotion)}>
            {reduceMotion ? 'Enable animations' : 'Reduce motion'}
          </button>
          <span>© 2026 PATHFINDER · AI CAREER PATH</span>
        </div>
      </footer>

      <AnimatePresence>
        {revealPhase !== 'idle' && <motion.div
          className="page-reveal-overlay"
          key="page-reveal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          aria-hidden="true"
        >
          <motion.div
            className="page-reveal-veil"
            animate={{ opacity: revealPhase === 'cover' ? 0.72 : 0 }}
            transition={{ duration: revealPhase === 'cover' ? 0.34 : 0.92, ease: [0.22, 0.78, 0.18, 1] }}
          />
          <div className="page-reveal-shards">
            {PAGE_SHARDS.map((shard, index) => <motion.span
              className="page-reveal-shard"
              key={index}
              style={{
                left: shard.left + '%',
                top: shard.top + '%',
                width: shard.width + '%',
                height: shard.height + '%',
                clipPath: SHARD_POLYGONS[index % SHARD_POLYGONS.length],
                '--shard-tone': String(index % 5),
              }}
              initial={{ opacity: 0, y: -12, x: shard.driftX * -0.08, rotate: shard.rotation * -0.12, scale: 0.9 }}
              animate={revealPhase === 'cover'
                ? { opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }
                : {
                  opacity: [1, 0.86, 0],
                  y: [0, window.innerHeight * 0.58, window.innerHeight + 190],
                  x: [0, shard.driftX * 0.45, shard.driftX],
                  rotate: [0, shard.rotation * 0.58, shard.rotation],
                  scale: [1, 0.97, 0.82],
                }}
              transition={revealPhase === 'cover'
                ? { duration: 0.44, delay: shard.coverDelay, ease: [0.22, 0.78, 0.18, 1] }
                : { duration: 1.26, delay: shard.fallDelay, times: [0, 0.55, 1], ease: ['easeIn', 'easeOut'] }}
            />)}
          </div>
          <motion.div
            className="page-reveal-message"
            animate={{ opacity: revealPhase === 'cover' ? 1 : 0, y: revealPhase === 'cover' ? 0 : -12, scale: revealPhase === 'cover' ? 1 : 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 0.78, 0.18, 1] }}
          >
            <span className="reveal-spark"></span>{revealTitle}
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </div>
  );
}
