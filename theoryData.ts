import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  ChevronRight, 
  RotateCcw, 
  BookOpen, 
  Flame, 
  ArrowRight,
  RefreshCw,
  Info,
  CheckCircle2,
  XCircle,
  Car,
  Shield,
  Star,
  Check,
  AlertTriangle,
  Bookmark,
  Clock,
  LayoutGrid,
  HelpCircle,
  Activity,
  History,
  AlertCircle
} from 'lucide-react';
import { UnifiedQuestion, QuizProgress, ConfidenceLevel, MockTestResult } from './types';
import { ALL_SIGN_INFOS } from './signsData';
import { THEORY_QUESTIONS } from './theoryData';
import { RoadSign } from './components/RoadSign';
import { ShapeGuide } from './components/ShapeGuide';
import { ProgressCard } from './components/ProgressCard';
import { generateQuestions, shuffleArray, buildMockTest } from './utils/questionBuilder';

// Custom steering wheel logo icon
function SteeringWheelIcon({ size = 20, className = "" }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className} 
      width={size} 
      height={size} 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="8" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <circle cx="50" cy="50" r="42" strokeWidth="9" />
      <circle cx="50" cy="50" r="12" strokeWidth="7" />
      <path d="M50 8v30M8 50h34M92 50h-34" strokeWidth="7" />
    </svg>
  );
}

const THEORY_CATEGORIES_LIST = [
  "Alertness",
  "Attitude",
  "Safety Margins",
  "Hazard Awareness",
  "Vulnerable Road Users",
  "Road Conditions",
  "Vehicle Handling",
  "Motorway Rules",
  "Rules of the Road",
  "Traffic Signs",
  "Documents",
  "Incidents and Emergencies",
  "Vehicle Loading",
  "Environmental Driving",
  "Stopping Distances",
  "Road Markings",
  "Junctions",
  "Roundabouts",
  "Overtaking",
  "Speed Limits",
  "Pedestrian Crossings",
  "Cyclists and Motorcyclists"
];

export default function App() {
  // Screen views: 'intro' | 'welcome' | 'todays_study' | 'quiz' | 'results'
  const [view, setView] = useState<'intro' | 'welcome' | 'todays_study' | 'quiz' | 'results'>('intro');
  const [activeSection, setActiveSection] = useState<'road_signs' | 'theory' | 'mock_tests' | 'weak_areas' | 'progress'>('road_signs');
  
  const [introStep, setIntroStep] = useState<number>(0);
  const [quizQuestions, setQuizQuestions] = useState<UnifiedQuestion[]>([]);
  const [activeQuizTitle, setActiveQuizTitle] = useState<string>("Practice Session");
  const [isTimedQuiz, setIsTimedQuiz] = useState<boolean>(false);
  const [quizDurationSeconds, setQuizDurationSeconds] = useState<number>(0);
  
  // Storage for Today's 20 focus signs
  const [todaysSigns, setTodaysSigns] = useState<string[]>([]);

  // Timer Ref and state
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [progress, setProgress] = useState<QuizProgress>({
    currentQuestionIndex: 0,
    score: 0,
    answers: [],
    isFinished: false
  });

  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('pokua_best_streak');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [wrongAnswerBlink, setWrongAnswerBlink] = useState<boolean>(false);
  
  // Confidence level step state
  const [showConfidenceStep, setShowConfidenceStep] = useState<boolean>(false);
  const [selectedConfidence, setSelectedConfidence] = useState<ConfidenceLevel | null>(null);

  // Persistence States
  const [weakSigns, setWeakSigns] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('pokua_weak_signs_v2');
      return saved ? JSON.parse(saved) : ['slippery-road', 'zebra-crossing', 'road-narrows'];
    } catch {
      return ['slippery-road', 'zebra-crossing', 'road-narrows'];
    }
  });

  const [weakTheoryTopics, setWeakTheoryTopics] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('pokua_weak_theory_topics');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [weakTheoryQuestions, setWeakTheoryQuestions] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('pokua_weak_theory_questions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showAbandonConfirm, setShowAbandonConfirm] = useState<boolean>(false);

  // Keep track of how the current quiz was initialized so we can randomize from scratch upon Retry
  const [currentQuizType, setCurrentQuizType] = useState<{
    type: 'road_sign' | 'theory' | 'mock' | 'weak' | 'today';
    value: string;
    count: number;
    title: string;
    timed: boolean;
    durationMinutes: number;
    mixPercent?: number;
  } | null>(null);

  const [completedMockTests, setCompletedMockTests] = useState<MockTestResult[]>(() => {
    try {
      const saved = localStorage.getItem('pokua_completed_mocks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Local storage synchronization
  useEffect(() => {
    try {
      localStorage.setItem('pokua_weak_signs_v2', JSON.stringify(weakSigns));
    } catch (e) {
      console.error(e);
    }
  }, [weakSigns]);

  useEffect(() => {
    try {
      localStorage.setItem('pokua_weak_theory_topics', JSON.stringify(weakTheoryTopics));
    } catch (e) {
      console.error(e);
    }
  }, [weakTheoryTopics]);

  useEffect(() => {
    try {
      localStorage.setItem('pokua_weak_theory_questions', JSON.stringify(weakTheoryQuestions));
    } catch (e) {
      console.error(e);
    }
  }, [weakTheoryQuestions]);

  useEffect(() => {
    try {
      localStorage.setItem('pokua_completed_mocks', JSON.stringify(completedMockTests));
    } catch (e) {
      console.error(e);
    }
  }, [completedMockTests]);

  useEffect(() => {
    try {
      localStorage.setItem('pokua_best_streak', bestStreak.toString());
    } catch (e) {
      console.error(e);
    }
  }, [bestStreak]);

  // Handle countdown timer for timed mock tests
  useEffect(() => {
    if (view === 'quiz' && isTimedQuiz && timerSecondsLeft > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSecondsLeft(prev => {
          if (prev <= 1) {
            handleQuizTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [view, isTimedQuiz, timerSecondsLeft]);


  const handleQuizTimeout = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setView('results');
  };

  const currentQuestion = useMemo(() => {
    if (progress.currentQuestionIndex < quizQuestions.length) {
      return quizQuestions[progress.currentQuestionIndex];
    }
    return null;
  }, [progress.currentQuestionIndex, quizQuestions]);

  // Pick 20 signs for "Today's 20 Signs" focusing on weak spots first
  const initiateTodaysFocus = () => {
    const allSignIds = Object.keys(ALL_SIGN_INFOS);
    
    // Prioritize weak signs first, pad with others
    const weakList = allSignIds.filter(id => weakSigns.includes(id));
    const cleanList = allSignIds.filter(id => !weakSigns.includes(id));
    const prioritized = [...shuffleArray(weakList), ...shuffleArray(cleanList)];
    const picked20 = prioritized.slice(0, 20);
    
    setTodaysSigns(picked20);
    setView('todays_study');
  };

  // Launch customized repetitions quiz for "Today's 20 Signs"
  const startTodaysChallenge = () => {
    // Generate questions centered around these 20 focused signs
    const targetQs: UnifiedQuestion[] = [];
    todaysSigns.forEach(signId => {
      const matches = generateQuestions(2, 100, 'all', 'random').filter(q => q.focusSignId === signId);
      if (matches.length > 0) {
        targetQs.push(...matches);
      } else {
        // Fallback default meaning question
        const info = ALL_SIGN_INFOS[signId];
        const distractors = shuffleArray(Object.keys(ALL_SIGN_INFOS)).filter(k => k !== signId).slice(0, 3);
        const options = shuffleArray([
          { id: signId, label: info.name },
          ...distractors.map(d => ({ id: d, label: ALL_SIGN_INFOS[d].name }))
        ]);
        targetQs.push({
          id: `today-custom-${signId}`,
          questionType: 'sign',
          category: info.category,
          question: `Which of the following describes the meaning of this sign?`,
          options: options,
          correctAnswer: signId,
          explanation: info.description,
          focusSignId: signId
        });
      }
    });

    const finalQuestions = shuffleArray(targetQs).slice(0, 20);
    setCurrentQuizType({
      type: 'today',
      value: 'all',
      count: 20,
      title: "Today's 20 Signs Practice",
      timed: false,
      durationMinutes: 0
    });
    startSession(finalQuestions, "Today's 20 Signs Practice", false);
  };

  const startSession = (questions: UnifiedQuestion[], title: string, timed: boolean = false, durationMinutes: number = 50) => {
    setQuizQuestions(questions);
    setActiveQuizTitle(title);
    setIsTimedQuiz(timed);
    
    setProgress({
      currentQuestionIndex: 0,
      score: 0,
      answers: [],
      isFinished: false
    });
    setStreak(0);
    setSelectedOptionId(null);
    setHasSubmitted(false);
    setShowConfidenceStep(false);
    setSelectedConfidence(null);
    
    if (timed) {
      setQuizDurationSeconds(durationMinutes * 60);
      setTimerSecondsLeft(durationMinutes * 60);
    } else {
      setQuizDurationSeconds(0);
      setTimerSecondsLeft(0);
    }

    setView('quiz');
  };

  // Start specific quick categories or curriculum stages
  const startRoadSignQuiz = (categoryCode: string, title: string) => {
    // Generate 10 specialized road sign questions
    const qs = generateQuestions(10, 100, categoryCode, 'random');
    setCurrentQuizType({
      type: 'road_sign',
      value: categoryCode,
      count: 10,
      title: title,
      timed: false,
      durationMinutes: 0
    });
    startSession(qs, title, false);
  };

  // Start general theory section category quizzes
  const startTheoryQuiz = (category: string) => {
    const qs = generateQuestions(15, 0, category, 'random');
    setCurrentQuizType({
      type: 'theory',
      value: category,
      count: 15,
      title: `${category} Practice`,
      timed: false,
      durationMinutes: 0
    });
    startSession(qs, `${category} Practice`, false);
  };

  // Start custom mock test modes
  const startMockTestMode = (mode: 'quick' | 'practice' | 'full') => {
    if (mode === 'quick') {
      const qs = buildMockTest(10);
      setCurrentQuizType({
        type: 'mock',
        value: 'quick',
        count: 10,
        title: "Quick Mock Quiz (10 Qs)",
        timed: false,
        durationMinutes: 0
      });
      startSession(qs, "Quick Mock Quiz (10 Qs)", false);
    } else if (mode === 'practice') {
      const qs = buildMockTest(25);
      setCurrentQuizType({
        type: 'mock',
        value: 'practice',
        count: 25,
        title: "Practice Mock Test (25 Qs)",
        timed: false,
        durationMinutes: 0
      });
      startSession(qs, "Practice Mock Test (25 Qs)", false);
    } else if (mode === 'full') {
      const qs = buildMockTest(50);
      setCurrentQuizType({
        type: 'mock',
        value: 'full',
        count: 50,
        title: "Full Timed Mock Test (50 Qs)",
        timed: true,
        durationMinutes: 50
      });
      startSession(qs, "Full Timed Mock Test (50 Qs)", true, 50); // 50 mins limits
    }
  };

  // Weak areas review triggers
  const startWeakReview = (type: 'signs' | 'topics' | 'mixed') => {
    if (type === 'signs') {
      const qs = generateQuestions(10, 100, 'all', 'weak_spots', weakSigns, []);
      setCurrentQuizType({
        type: 'weak',
        value: 'signs',
        count: 10,
        title: "Weak Signs Focused Room",
        timed: false,
        durationMinutes: 0,
        mixPercent: 100
      });
      startSession(qs, "Weak Signs Focused Room", false);
    } else if (type === 'topics') {
      const qs = generateQuestions(10, 0, 'all', 'weak_spots', [], weakTheoryQuestions);
      setCurrentQuizType({
        type: 'weak',
        value: 'topics',
        count: 10,
        title: "Weak Theory Topics Room",
        timed: false,
        durationMinutes: 0,
        mixPercent: 0
      });
      startSession(qs, "Weak Theory Topics Room", false);
    } else if (type === 'mixed') {
      const qs = generateQuestions(12, 50, 'all', 'weak_spots', weakSigns, weakTheoryQuestions);
      setCurrentQuizType({
        type: 'weak',
        value: 'mixed',
        count: 12,
        title: "Mixed Weak Spots Practice",
        timed: false,
        durationMinutes: 0,
        mixPercent: 50
      });
      startSession(qs, "Mixed Weak Spots Practice", false);
    }
  };

  // Handle option selection in active quiz
  const handleSelectOption = (optionId: string) => {
    if (hasSubmitted || !currentQuestion) return;

    setSelectedOptionId(optionId);
    setHasSubmitted(true);

    const isCorrect = optionId === currentQuestion.correctAnswer;

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > bestStreak) {
        setBestStreak(nextStreak);
      }
    } else {
      setStreak(0);
      setWrongAnswerBlink(true);
      setTimeout(() => setWrongAnswerBlink(false), 400);

      // Save to weak lists immediately on wrong answer
      if (currentQuestion.questionType === 'sign' && currentQuestion.focusSignId) {
        if (!weakSigns.includes(currentQuestion.focusSignId)) {
          setWeakSigns(prev => [...prev, currentQuestion.focusSignId as string]);
        }
      } else if (currentQuestion.questionType === 'theory') {
        if (!weakTheoryQuestions.includes(currentQuestion.id)) {
          setWeakTheoryQuestions(prev => [...prev, currentQuestion.id]);
        }
        if (!weakTheoryTopics.includes(currentQuestion.category)) {
          setWeakTheoryTopics(prev => [...prev, currentQuestion.category]);
        }
      }
    }

    // Trigger Confidence Level Tracking instantly
    setShowConfidenceStep(true);
  };

  // Record confidence input and proceed
  const handleRecordConfidence = (level: ConfidenceLevel) => {
    if (!currentQuestion) return;

    setSelectedConfidence(level);
    const isCorrect = selectedOptionId === currentQuestion.correctAnswer;

    // Spec: "low_confidence_answers: Save as weak areas. Repeat later even if correct."
    if (isCorrect && (level === 'GUESSING' || level === 'SOMEWHAT SURE')) {
      if (currentQuestion.questionType === 'sign' && currentQuestion.focusSignId) {
        if (!weakSigns.includes(currentQuestion.focusSignId)) {
          setWeakSigns(prev => [...prev, currentQuestion.focusSignId as string]);
        }
      } else if (currentQuestion.questionType === 'theory') {
        if (!weakTheoryQuestions.includes(currentQuestion.id)) {
          setWeakTheoryQuestions(prev => [...prev, currentQuestion.id]);
        }
        if (!weakTheoryTopics.includes(currentQuestion.category)) {
          setWeakTheoryTopics(prev => [...prev, currentQuestion.category]);
        }
      }
    } else if (isCorrect && level === 'VERY SURE') {
      // Remove from weak lists if previously saved and now got it right with full confidence
      if (currentQuestion.questionType === 'sign' && currentQuestion.focusSignId) {
        setWeakSigns(prev => prev.filter(id => id !== currentQuestion.focusSignId));
      } else if (currentQuestion.questionType === 'theory') {
        setWeakTheoryQuestions(prev => prev.filter(id => id !== currentQuestion.id));
        // Check if there are no more weak questions registered for this category
        const stillHasWeakInTopic = weakTheoryQuestions.some(id => {
          const qObj = THEORY_QUESTIONS.find(tq => tq.id === id);
          return qObj && qObj.category === currentQuestion.category && id !== currentQuestion.id;
        });
        if (!stillHasWeakInTopic) {
          setWeakTheoryTopics(prev => prev.filter(t => t !== currentQuestion.category));
        }
      }
    }

    // Record answer results inside state
    setProgress(prev => {
      const updatedAnswers = [...prev.answers, {
        questionId: currentQuestion.id.toString(),
        selectedId: selectedOptionId as string,
        isCorrect: isCorrect,
        confidence: level
      }];

      return {
        ...prev,
        score: prev.score + (isCorrect ? 1 : 0),
        answers: updatedAnswers
      };
    });

    // Reset temporary states
    setSelectedOptionId(null);
    setHasSubmitted(false);
    setShowConfidenceStep(false);
    setSelectedConfidence(null);

    // Go to next question or screen
    if (progress.currentQuestionIndex + 1 < quizQuestions.length) {
      setProgress(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1
      }));
    } else {
      finishQuizSession();
    }
  };

  const finishQuizSession = () => {
    // If it's a styled simulation (Mock Test), commit history
    const total = quizQuestions.length || 1;
    const correctAnswersCount = progress.score + (selectedOptionId === currentQuestion?.correctAnswer ? 1 : 0);
    const score = correctAnswersCount;
    const percentage = Math.round((score / total) * 100);

    // standard driving pass threshold is typically 86% in the mock quizzes
    const isMockPass = percentage >= 86;

    if (activeQuizTitle.toLowerCase().includes("mock") || activeQuizTitle.toLowerCase().includes("quiz")) {
      const modeName = activeQuizTitle;
      const date = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });

      const newHistoryRecord: MockTestResult = {
        date,
        modeName,
        score,
        total,
        percentage,
        isPass: isMockPass
      };

      setCompletedMockTests(prev => [...prev, newHistoryRecord]);
    }

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setView('results');
  };

  // Helper values for calculations
  const stats = useMemo(() => {
    const total = progress.answers.length || 1;
    const correct = progress.answers.filter(a => a.isCorrect).length;
    const percentage = Math.round((correct / total) * 100);
    
    const isPass = percentage >= 86;

    let titleText = "Keep Training, Pokua!";
    let feedbackText = "Every mistake is a beautiful stepping stone. Review your weak topics below and practice with calm confidence!";

    if (percentage === 100) {
      titleText = "Flawless Score! Amazing, Pokua! 🎉";
      feedbackText = "You answered every single challenge perfectly! You are showing incredible competence.";
    } else if (percentage >= 86) {
      titleText = "Official Pass! Fantastic Work, Pokua! 🏆";
      feedbackText = "You scored above the 86% driving threshold. Excellent discipline and visual instinct.";
    } else if (percentage >= 60) {
      titleText = "Solid Attempt, Pokua!";
      feedbackText = "A wonderful, competent effort. Practice a few more card lessons to fully clear your weak reviews.";
    }

    return { total, correct, percentage, isPass, titleText, feedbackText };
  }, [progress.answers]);

  // Retrieve the full set of incorrect/weak responses in the active session for review
  const sessionWrongAnswers = useMemo(() => {
    return progress.answers.filter(a => !a.isCorrect).map(a => {
      // Find matching item in quiz questions
      return quizQuestions.find(qq => qq.id.toString() === a.questionId);
    }).filter(Boolean) as UnifiedQuestion[];
  }, [progress.answers, quizQuestions]);

  // Compute category breakdown from the current session answers
  const sessionTopicBreakdown = useMemo(() => {
    const topicsMap: Record<string, { total: number; correct: number }> = {};
    progress.answers.forEach(a => {
      const q = quizQuestions.find(qq => qq.id.toString() === a.questionId);
      if (q) {
        const cat = q.category;
        if (!topicsMap[cat]) {
          topicsMap[cat] = { total: 0, correct: 0 };
        }
        topicsMap[cat].total += 1;
        if (a.isCorrect) {
          topicsMap[cat].correct += 1;
        }
      }
    });

    return Object.entries(topicsMap).map(([title, metrics]) => {
      const pct = Math.round((metrics.correct / metrics.total) * 100);
      return { title, ...metrics, pct };
    });
  }, [progress.answers, quizQuestions]);

  const progressTotalSigns = Object.keys(ALL_SIGN_INFOS).length;

  return (
    <div className="min-h-screen flex flex-col items-center justify-between p-4 md:p-8 max-w-4xl mx-auto w-full select-none selection:bg-purple-100 selection:text-purple-900" id="app-wrapper">
      
      {/* Modern High-End Floating Header Bar without Underline */}
      <header className="w-full bg-white/75 backdrop-blur-md rounded-2xl p-4 mb-6 shadow-xs border border-purple-100/40 flex flex-col items-center justify-center gap-3 transition-all text-center" id="header-bar">
        <div className="flex flex-col items-center justify-center gap-2.5" id="logo-block">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-purple-500/10 border border-purple-400/20" id="logo-accent">
            <SteeringWheelIcon size={20} className="text-white transform hover:rotate-45 transition-transform duration-300" />
          </div>
          <div className="text-center">
            <h1 className="font-display font-extrabold text-xs sm:text-sm md:text-base tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-950 via-purple-900 to-indigo-950" id="app-title-header">
              Pokua's Driving Suite
            </h1>
            <p className="text-[10px] font-bold tracking-wider text-purple-600 font-sans" id="target-spec">
              Premium Study Companion
            </p>
          </div>
        </div>

        {/* Global Streak overlay / clock and cancel buttons */}
        {(streak >= 2 || view === 'quiz') && (
          <div className="flex items-center justify-center gap-2 font-sans" id="header-right-actions">
            {streak >= 2 && (
              <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1 rounded-full border border-amber-100 text-[10px] font-bold shadow-xs">
                <Flame size={12} className="fill-amber-500 stroke-amber-600 animate-pulse" />
                <span>{streak} Streak 🔥</span>
              </div>
            )}

            {view === 'quiz' && (
              <div className="flex items-center gap-2" id="quiz-header-pills">
                {isTimedQuiz && (
                  <div className="flex items-center gap-1.5 bg-red-50 border border-red-100 text-red-700 font-mono text-xs px-2.5 py-1 rounded-lg font-bold">
                    <Clock size={12} className="animate-pulse" />
                    <span>
                      {Math.floor(timerSecondsLeft / 60)}:{(timerSecondsLeft % 60).toString().padStart(2, '0')}
                    </span>
                  </div>
                )}
                <button
                  onClick={() => setShowAbandonConfirm(true)}
                  className="text-xs font-bold bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-650 px-3 py-1.5 rounded-lg transition-all shadow-xs cursor-pointer"
                >
                  Cancel Practice
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Framework Interactive Canvas */}
      <main className="w-full flex-grow flex flex-col justify-center py-2 relative" id="view-router">
        <AnimatePresence mode="wait">

          {/* SCREEN 1: INTRO SEQUENCE */}
          {view === 'intro' && (
            <motion.div
              key="intro-panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-lg mx-auto flex flex-col justify-between min-h-[400px] p-6 text-center text-purple-950 relative"
              id="intro-flow-screen"
            >
              <div className="my-auto space-y-8 py-10" id="intro-slide-content">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`step-${introStep}`}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4 px-2"
                  >
                    <h2 className="font-display font-bold text-2xl sm:text-3xl text-purple-950 tracking-tight leading-relaxed text-center max-w-md mx-auto">
                      {introStep === 0 && "Hi Pokua"}
                      {introStep === 1 && "Welcome"}
                      {introStep === 2 && "I Built This For You So You Can Understand Road Signs Better And Feel More Confident For Your Driving Test."}
                      {introStep === 3 && "You’ve Got This."}
                      {introStep === 4 && "I Love You ❤️"}
                    </h2>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Progress dots and button navigation */}
              <div className="space-y-6" id="intro-controls">
                <div className="flex justify-center gap-2" id="intro-dot-markers">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <button
                      key={`dot-${idx}`}
                      onClick={() => setIntroStep(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        introStep === idx ? 'w-6 bg-purple-600' : 'w-2 bg-purple-200'
                      }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>

                <div className="flex justify-center" id="intro-act">
                  {introStep < 4 ? (
                    <button
                      onClick={() => setIntroStep(prev => prev + 1)}
                      className="flex items-center gap-1.5 bg-purple-600 text-white hover:bg-purple-700 transition-all font-display font-semibold text-xs px-6 py-3 rounded-xl cursor-pointer shadow-sm tracking-wider"
                      id="intro-next-btn"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={() => setView('welcome')}
                      className="flex items-center gap-2 bg-purple-600 text-white hover:bg-purple-700 transition-all font-display font-bold text-sm py-4 px-8 rounded-xl shadow-sm active:scale-98 cursor-pointer tracking-wider"
                      id="intro-complete-btn"
                    >
                      <span>Start Practice</span>
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN 2: MAIN HUB WELCOME SCREEN */}
          {view === 'welcome' && (
            <motion.div
              key="dashboard-viewport"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-2xl mx-auto space-y-6"
              id="welcome-panel"
            >
              {/* SECTION TABS FOR HOME SCREEN (Five core blocks in line with the Home screen spec) */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" id="home-sections-nav">
                {[
                  { id: 'road_signs', label: "Road Signs", icon: "🚧" },
                  { id: 'theory', label: "Theory Qs", icon: "📚" },
                  { id: 'mock_tests', label: "Mock Tests", icon: "⏱️" },
                  { id: 'weak_areas', label: "Weak Areas", icon: "🎯" },
                  { id: 'progress', label: "Progress", icon: "🏆" }
                ].map((sec) => (
                  <button
                    key={sec.id}
                    onClick={() => setActiveSection(sec.id as any)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      activeSection === sec.id 
                        ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
                        : 'bg-white border-purple-100 text-purple-950 hover:border-purple-200'
                    }`}
                    id={`tab-btn-${sec.id}`}
                  >
                    <span className="text-lg mb-1 leading-none">{sec.icon}</span>
                    <span className="text-[10px] font-bold font-sans tracking-tight">
                      {sec.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Dynamic rendering of chosen screen section */}
              <div className="space-y-4" id="section-outlet">
                
                {/* 1. ROAD SIGNS SECTION */}
                {activeSection === 'road_signs' && (
                  <motion.div 
                     initial={{ opacity: 0, y: 5 }} 
                     animate={{ opacity: 1, y: 0 }} 
                     className="space-y-5"
                     id="section-road-signs-pane"
                  >
                    {/* Shape learning trigger */}
                    <div className="bg-gradient-to-tr from-purple-50/50 to-white bg-white rounded-3xl border border-purple-100 p-6 flex flex-col md:flex-row items-center justify-between gap-4 text-left">
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold uppercase font-mono tracking-wider text-purple-600 bg-purple-55 border border-purple-100 px-2.5 py-1 rounded-md">
                          Theory Guide
                        </span>
                        <h3 className="font-display font-bold text-base md:text-lg text-purple-950">
                          Shape & Rule Recognition Guide
                        </h3>
                        <p className="text-purple-700 text-sm leading-relaxed max-w-md font-sans">
                          Learn the visual rules. Triangles warn, circles order/restrict, squares guide. Touch to understand standard shape grammars.
                        </p>
                      </div>
                      <button
                        onClick={() => startRoadSignQuiz('all', "Road Signs Shape Practice")}
                        className="flex items-center gap-1.5 shrink-0 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs px-5 py-2.5 rounded-xl border border-purple-200/50 font-sans transition-all cursor-pointer"
                      >
                        <BookOpen size={14} />
                        <span>Practice All Shapes</span>
                      </button>
                    </div>

                    {/* Today's 20 focus signs */}
                    <div className="bg-white rounded-3xl border-2 border-purple-200 p-6 space-y-4 shadow-none text-left relative">
                      <div className="flex items-center gap-1.5 text-purple-800">
                        <Star fill="currentColor" size={16} className="text-purple-600" />
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-purple-50 px-2 py-0.5 rounded border border-purple-100">Today's Focus</span>
                      </div>
                      
                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-base text-purple-950">Your Daily Focus Room</h4>
                        <p className="text-purple-605 text-xs font-sans leading-relaxed">
                          Review 20 personalized signs, study their shapes, then take a rapid challenge. We prioritize previously wrong signs to build your driving memory!
                        </p>
                      </div>

                      <button
                        onClick={initiateTodaysFocus}
                        className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-sm font-sans"
                        id="btn-start-todays"
                      >
                        <span>Start Today's 20 Focus Signs</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>

                    {/* Standard Category Quick sign practice */}
                    <div className="space-y-3 text-left">
                      <h4 className="font-display font-bold text-xs tracking-wider text-purple-900 uppercase border-b border-purple-100 pb-1.5 font-mono">
                        Study Road Signs by Category
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" id="sign-categories-deck">
                        {[
                          { id: 'orders', label: "Prohibitive Orders", desc: "Red circles (what you shouldn't do)", emoji: "🚘" },
                          { id: 'positive', label: "Mandatory Instructions", desc: "Blue circles (what you must do)", emoji: "🔵" },
                          { id: 'warnings', label: "Warning & Hazards", desc: "Triangles (danger warnings)", emoji: "⚠️" }
                        ].map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => startRoadSignQuiz(cat.id, `${cat.label} Practice`)}
                            className="bg-white border border-purple-100 hover:border-purple-200 hover:shadow-xs p-4 rounded-2xl text-left cursor-pointer transition-all flex flex-col justify-between h-36"
                            id={`sign-cat-btn-${cat.id}`}
                          >
                            <span className="text-2xl leading-none">{cat.emoji}</span>
                            <div className="space-y-1 mt-2">
                              <h5 className="font-bold text-sm text-purple-950 leading-snug">{cat.label}</h5>
                              <p className="text-xs text-purple-650 font-sans leading-snug">{cat.desc}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                              {activeSection === 'theory' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="space-y-5 text-left"
                    id="section-theory-pane"
                  >
                    <div className="bg-white p-6 rounded-3xl border border-purple-100 space-y-2">
                      <h3 className="font-display font-bold text-[15px] text-purple-950">
                        Unlimited Driving Theory Practice
                      </h3>
                      <p className="text-purple-600 text-xs font-sans leading-relaxed">
                        Tackle realistic multiple choice questions designed to resemble official tests across all core subjects. No verbatim copyrighted questions — completely original, calibrated for success!
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-display font-bold text-xs tracking-wider text-purple-900 uppercase border-b border-purple-100 pb-1.5 flex justify-between items-center font-mono">
                        <span>Select a Practice Domain</span>
                        <span className="text-xs font-mono font-bold text-purple-500">22 Categories Available</span>
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1" id="theory-categories-grid">
                        {THEORY_CATEGORIES_LIST.map((topic, i) => {
                          const isWeak = weakTheoryTopics.includes(topic);
                          return (
                            <button
                              key={i}
                              onClick={() => startTheoryQuiz(topic)}
                              className={`bg-white border rounded-2xl p-4 flex items-center justify-between hover:border-purple-300 cursor-pointer text-left transition-all relative ${
                                isWeak ? "border-amber-300 bg-amber-50/15" : "border-purple-100/85"
                              }`}
                              id={`theory-topic-btn-${i}`}
                            >
                              <div className="space-y-1 flex-grow pr-2">
                                <span className="text-[10px] font-mono tracking-wider text-purple-500 font-bold uppercase block">
                                  Suite {i + 1}
                                </span>
                                <h5 className="font-bold text-sm text-purple-950 leading-snug">{topic}</h5>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {isWeak && (
                                  <span className="text-[10px] sm:text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md font-mono shrink-0 uppercase">
                                    Weak
                                  </span>
                                )}
                                <div className="p-1 rounded-md bg-purple-50 text-purple-600 group-hover:bg-purple-100">
                                  <ChevronRight size={14} />
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. MOCK TESTS SECTION */}
                {activeSection === 'mock_tests' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="space-y-4 text-left"
                    id="section-mock-pane"
                  >
                    <div className="bg-white p-6 rounded-3xl border border-purple-100 space-y-2">
                      <h3 className="font-display font-bold text-[15px] text-purple-950">
                        Exam Simulator
                      </h3>
                      <p className="text-purple-600 text-xs font-sans leading-relaxed">
                        Assess your real stamina under varying test constraints. Mock simulations pull a balanced mix of 30% road warning/instruction signs and 70% core driving rules.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="mock-modes-deck">
                      {[
                        { 
                          id: 'quick', 
                          name: "Quick Quiz", 
                          icon: "⚡", 
                          qs: 10, 
                          time: "Untimed",
                          styledBorder: "border-purple-100",
                          desc: "A rapid, low-stakes warm up featuring 10 essential questions." 
                        },
                        { 
                          id: 'practice', 
                          name: "Practice Test", 
                          icon: "📝", 
                          qs: 25, 
                          time: "Untimed",
                          styledBorder: "border-purple-150-v3",
                          desc: "A solid, standard-length assessment to verify general theory categories." 
                        },
                        { 
                          id: 'full', 
                          name: "Full Mock Test", 
                          icon: "⏳", 
                          qs: 50, 
                          time: "50 Minutes",
                          styledBorder: "border-purple-400 bg-gradient-to-tr from-purple-50/20 to-white",
                          desc: "Completely timed, realistic simulator matching official test conditions. You need 86% to pass!" 
                        }
                      ].map((mode) => (
                        <div
                          key={mode.id}
                          className={`bg-white border rounded-3xl p-6 flex flex-col justify-between space-y-4 ${mode.styledBorder}`}
                          id={`mock-mode-card-${mode.id}`}
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-3xl leading-none">{mode.icon}</span>
                              <div className="text-right">
                                <span className="block text-sm font-bold font-mono text-purple-950">{mode.qs} Qs</span>
                                <span className="block text-xs font-medium text-purple-500 font-sans">{mode.time}</span>
                              </div>
                            </div>
                            <h4 className="font-bold text-base text-purple-950">{mode.name}</h4>
                            <p className="text-purple-750 text-xs sm:text-sm leading-relaxed font-sans">{mode.desc}</p>
                          </div>

                          <button
                            onClick={() => startMockTestMode(mode.id as any)}
                            className="w-full flex items-center justify-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer font-sans shadow-sm"
                            id={`mock-launch-${mode.id}`}
                          >
                            <span>Launch</span>
                            <ArrowRight size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* 4. WEAK AREAS SECTION */}
                {activeSection === 'weak_areas' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="space-y-5 text-left"
                    id="section-weaks-pane"
                  >
                    <div className="bg-white p-6 rounded-3xl border border-purple-100 space-y-2">
                      <h3 className="font-display font-bold text-[15px] text-purple-950">
                        Adaptive Review Room
                      </h3>
                      <p className="text-purple-600 text-xs font-sans leading-relaxed">
                        We track wrong answers and topics you marked with lower confidence level tags. Focus your effort directly on material you find hardest to lock in.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="weaks-summary-grid">
                      <div className="bg-white p-5 border border-purple-100 rounded-2xl space-y-4 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <span className="text-2xl">⚠️</span>
                          <h4 className="font-bold text-sm md:text-base text-purple-950">Struggling Road Signs</h4>
                          <p className="text-xs text-purple-500 font-mono tracking-wider font-bold uppercase">{weakSigns.length} Signs Pending</p>
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {weakSigns.map((id) => (
                              <span
                                key={id}
                                className="bg-purple-50/50 border border-purple-100 text-xs font-bold text-purple-700 px-2.5 py-1 rounded-md flex items-center gap-1"
                              >
                                <span>{ALL_SIGN_INFOS[id]?.name || id}</span>
                              </span>
                            ))}
                            {weakSigns.length === 0 && (
                              <span className="text-xs sm:text-sm text-zinc-500 font-sans">No weak road signs! Brilliant! 😍</span>
                            )}
                          </div>
                        </div>

                        <button
                          disabled={weakSigns.length === 0}
                          onClick={() => startWeakReview('signs')}
                          className="w-full mt-4 flex items-center justify-center gap-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-50 disabled:text-purple-300 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm py-3 rounded-xl transition-all font-sans"
                        >
                          Review Weak Signs
                        </button>
                      </div>

                      <div className="bg-white p-5 border border-purple-100 rounded-2xl space-y-4 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <span className="text-2xl">📚</span>
                          <h4 className="font-bold text-sm md:text-base text-purple-950">Struggling Theory Topics</h4>
                          <p className="text-xs text-purple-500 font-mono tracking-wider font-bold uppercase">{weakTheoryTopics.length} Topics Hit</p>
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {weakTheoryTopics.map((topic, i) => (
                              <span
                                key={i}
                                className="bg-amber-50/50 border border-amber-100 text-xs font-bold text-amber-700 px-2.5 py-1 rounded-md"
                              >
                                {topic}
                              </span>
                            ))}
                            {weakTheoryTopics.length === 0 && (
                              <span className="text-xs sm:text-sm text-zinc-500 font-sans">No weak topics recorded! Complete! 🎉</span>
                            )}
                          </div>
                        </div>

                        <button
                          disabled={weakTheoryTopics.length === 0}
                          onClick={() => startWeakReview('topics')}
                          className="w-full mt-4 flex items-center justify-center gap-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-50 disabled:text-purple-300 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm py-3 rounded-xl transition-all font-sans"
                        >
                          Review Weak Topics
                        </button>
                      </div>
                    </div>

                    <button
                      disabled={weakSigns.length === 0 && weakTheoryTopics.length === 0}
                      onClick={() => startWeakReview('mixed')}
                      className="w-full py-4 rounded-2xl bg-gradient-to-tr from-purple-50 hover:bg-purple-100 text-purple-700 hover:text-purple-800 disabled:opacity-40 disabled:cursor-not-allowed border-2 border-purple-200/50 flex items-center justify-center gap-2 font-display font-bold text-xs sm:text-sm tracking-wide font-sans"
                    >
                      <Activity size={14} />
                      <span>Launch Mixed Weak Spots Practice Room ({weakSigns.length + weakTheoryQuestions.length} Items)</span>
                    </button>
                  </motion.div>
                )}

                {/* 5. PROGRESS & ACHIEVEMENT SECTION */}
                {activeSection === 'progress' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }}
                    id="section-progress-pane"
                  >
                    <ProgressCard
                      totalSigns={progressTotalSigns}
                      weakSignsCount={weakSigns.length}
                      completedMockTests={completedMockTests}
                      streak={streak}
                      bestStreak={bestStreak}
                      onNavigateSection={(sec) => setActiveSection(sec)}
                    />
                  </motion.div>
                )}

              </div>
            </motion.div>
          )}

          {/* SCREEN 3: TODAY'S 20 FOCUS FLASH CARDS */}
          {view === 'todays_study' && (
            <motion.div
              key="todays_study_panel"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-xl mx-auto space-y-5 text-left"
              id="todays-study-suite-view"
            >
              <div className="bg-white rounded-3xl border border-purple-100 p-6 md:p-8 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-605 mx-auto">
                  <Star fill="currentColor" size={20} />
                </div>
                <h2 className="font-display font-bold text-lg md:text-xl text-purple-950 tracking-tight">
                  Today's Special Road Cards
                </h2>
                <p className="text-purple-600 text-xs md:text-sm max-w-sm mx-auto leading-relaxed font-sans">
                  Review these 20 selective signs properly to understand their meanings and regulatory purposes before testing your reaction.
                </p>
              </div>

              {/* Stack of the 20 focus signs */}
              <div className="space-y-3" id="todays-cards-list">
                {todaysSigns.map((id) => {
                  const meta = ALL_SIGN_INFOS[id];
                  if (!meta) return null;
                  return (
                    <div 
                      key={id} 
                      className="bg-white rounded-2xl p-5 border border-purple-100 flex flex-col sm:flex-row items-center sm:items-start gap-4"
                      id={`today-sign-row-${id}`}
                    >
                      <div className="w-20 h-20 bg-purple-50/20 border border-purple-100/30 rounded-2xl p-2.5 flex items-center justify-center shrink-0">
                        <RoadSign signId={id} className="w-16 h-16" hasSubmitted={true} />
                      </div>
                      
                      <div className="space-y-1 text-center sm:text-left flex-grow">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <h4 className="font-bold text-base text-purple-950 leading-tight">{meta.name}</h4>
                          <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-purple-600 bg-purple-50 border border-purple-100 px-2.5 py-0.5 rounded-md self-center sm:self-start">
                            {meta.category}
                          </span>
                        </div>
                        <p className="text-sm text-purple-700 leading-relaxed font-sans">
                          {meta.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onClick={startTodaysChallenge}
                  className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm py-4 rounded-xl cursor-pointer transition-all shadow-sm font-sans"
                  id="btn-trigger-todays-quiz"
                >
                  <span>Start Practice Time</span>
                  <ArrowRight size={16} />
                </button>
                
                <button
                  onClick={() => setView('welcome')}
                  className="w-full flex items-center justify-center gap-1 bg-white hover:bg-purple-50/40 text-purple-700 border border-purple-150 font-bold text-sm py-3.5 rounded-xl cursor-pointer transition-all font-sans"
                  id="btn-back-todays"
                >
                  <span>Cancel View</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN 4: ACTIVE INTERACTIVE QUIZ WINDOW */}
          {view === 'quiz' && currentQuestion && (
            <motion.div
              key="active-quiz-panel"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-xl mx-auto space-y-6"
              id="quiz-arena"
            >
              <div className="text-center space-y-2.5" id="quiz-question-banner">
                <span className="text-xs sm:text-sm font-semibold tracking-wide text-purple-700 bg-purple-50 border border-purple-200/55 px-4 py-1.5 rounded-full font-sans shadow-xs">
                  Question {progress.currentQuestionIndex + 1} of {quizQuestions.length} — {activeQuizTitle}
                </span>
                
                <h2 className="font-display font-extrabold text-base sm:text-lg md:text-xl text-purple-950 tracking-normal px-2 leading-relaxed text-center">
                  {currentQuestion.question}
                </h2>
              </div>

              {/* RENDERING OF QUESTION TYPES USING TAILWIND */}
              <div className="flex flex-col items-center justify-center" id="current-question-stage">
                
                {/* 1. SIGN RECOGNITION STYLE (WITH CENTERING IMMERSIVE SIGN CARD) */}
                {currentQuestion.questionType === 'sign' && currentQuestion.focusSignId && (
                  <div className="w-full space-y-6" id="sign-sign-pane-layout">
                    {/* Centered Sign Card as mandated */}
                    <div 
                      className="bg-white border border-[#E8DDF7] rounded-[24px] p-6 mx-auto w-[85%] sm:w-[320px] max-w-[360px] flex items-center justify-center h-48 md:h-56 relative animate-fade-in"
                      id="immersive-sign-card"
                    >
                      <RoadSign 
                        signId={currentQuestion.focusSignId} 
                        className="w-28 h-28 md:w-36 md:h-36" 
                        hasSubmitted={hasSubmitted}
                      />
                      
                      {weakSigns.includes(currentQuestion.focusSignId) && (
                        <div 
                          className="absolute top-3.5 right-3.5 bg-amber-50 text-[10px] md:text-xs text-amber-800 tracking-wide font-bold px-2.5 py-1 rounded border border-amber-200 flex items-center gap-1 font-mono"
                          id="weak-badge-overlay"
                        >
                          <Bookmark size={11} fill="currentColor" />
                          <span>Requires Practice</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* OPTIONS GRID FOR THE QUESTION */}
                <div className="w-full max-w-md mx-auto pt-6" id="question-responses">
                  <div className="grid grid-cols-1 gap-2.5" id="options-deck">
                    {currentQuestion.options.map((option) => {
                      const isSelected = selectedOptionId === option.id;
                      const isCorrect = option.id === currentQuestion.correctAnswer;
                      const isWrong = isSelected && !isCorrect;

                      // Default flat styles
                      let cardClass = "bg-white border-purple-100 hover:border-purple-200";
                      let iconIndicator = null;

                      // Answer reveal states
                      if (hasSubmitted) {
                        if (isCorrect) {
                          cardClass = "border-emerald-500 bg-emerald-50/65 border-2 text-emerald-950 font-bold";
                          iconIndicator = <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />;
                        } else if (isWrong) {
                          cardClass = "border-red-500 bg-red-50/65 border-2 text-red-950 font-medium";
                          iconIndicator = <XCircle size={16} className="text-red-500 shrink-0 animate-bounce" />;
                        } else {
                          cardClass = "border-purple-50/50 bg-white opacity-40";
                        }
                      } else if (isSelected) {
                        cardClass = "border-purple-500 bg-purple-50/30 font-semibold";
                      }

                      return (
                        <motion.button
                          key={option.id}
                          disabled={hasSubmitted}
                          onClick={() => handleSelectOption(option.id)}
                          id={`option-btn-${option.id}`}
                          whileTap={{ scale: 0.992 }}
                          animate={isWrong && wrongAnswerBlink ? { x: [-3, 3, -3, 3, 0] } : {}}
                          className={`flex items-center justify-between p-4 rounded-2xl border text-left text-sm sm:text-base transition-all cursor-pointer ${cardClass}`}
                        >
                          <div className="flex items-center gap-3 w-full pr-2">
                            {option.image && (
                              <div className="w-9 h-9 p-1 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center shrink-0">
                                <RoadSign signId={option.id} className="w-7 h-7" hasSubmitted={hasSubmitted} />
                              </div>
                            )}
                            <span className="font-medium text-purple-950 leading-relaxed font-sans">
                              {option.label}
                            </span>
                          </div>
                          {iconIndicator}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* POST-ANSWER FEEDBACK AND ACTIONS PANE */}
              <div className="max-w-md mx-auto" id="quiz-feedback-pane">
                <AnimatePresence>
                  {hasSubmitted && !showConfidenceStep && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="bg-white rounded-3xl p-5 border border-purple-100 text-left space-y-3"
                      id="explanation-block"
                    >
                      <div className="flex items-center gap-2">
                        {selectedOptionId === currentQuestion.correctAnswer ? (
                          <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md text-xs">
                            Correct Answer
                          </span>
                        ) : (
                          <span className="text-red-700 font-bold bg-red-50 border border-red-200 px-2.5 py-1 rounded-md text-xs">
                            Not Quite
                          </span>
                        )}
                      </div>
                      
                      <p className="text-purple-950 text-sm sm:text-base leading-relaxed font-sans font-medium">
                        {currentQuestion.explanation}
                      </p>
                    </motion.div>
                  )}

                  {/* Mandated Confidence Level Interlock after each submission */}
                  {showConfidenceStep && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-purple-900 text-white rounded-3xl p-6 text-center space-y-4 shadow-sm"
                      id="confidence-tracking-block"
                    >
                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-xs sm:text-sm tracking-wide text-purple-200">
                          Confidence Check-in
                        </h4>
                        <p className="text-xs sm:text-sm text-purple-100 font-sans leading-relaxed">
                          How certain were you about this answer? We track this to configure your repeating review schedules.
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2" id="confidence-pills">
                        {([
                          { id: 'GUESSING', label: "I guessed 🤷", color: "bg-red-500/25 border-red-400 hover:bg-red-500/40 text-red-100" },
                          { id: 'SOMEWHAT SURE', label: "Somewhat sure 🤔", color: "bg-amber-500/25 border-amber-400 hover:bg-amber-500/40 text-amber-100" },
                          { id: 'VERY SURE', label: "Very sure! 😎", color: "bg-emerald-500/25 border-emerald-400 hover:bg-emerald-500/40 text-emerald-100" }
                        ]).map((lvl) => (
                          <button
                            key={lvl.id}
                            onClick={() => handleRecordConfidence(lvl.id as ConfidenceLevel)}
                            className={`py-3.5 px-2 border-2 rounded-xl text-[11px] sm:text-xs font-semibold cursor-pointer transition-all font-sans ${lvl.color}`}
                            id={`conf-btn-${lvl.id}`}
                          >
                            {lvl.label}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* SCREEN 5: SCORE / RESULTS BOARD */}
          {view === 'results' && (
            <motion.div
              key="quiz-results"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-xl mx-auto space-y-6"
              id="results-panel"
            >
              {/* Score announcement banner */}
              <div className="bg-white rounded-3xl border border-purple-100 p-6 md:p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center mx-auto text-purple-600">
                  {stats.isPass ? <Award size={32} /> : <Info size={32} />}
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold tracking-wide text-purple-500 uppercase">
                    Practice complete
                  </span>
                  <h2 className="font-display font-bold text-xl md:text-2xl text-purple-950 tracking-tight">
                    {stats.titleText}
                  </h2>
                </div>

                {/* Score donut percentage banner */}
                <div className="flex justify-center items-center gap-6 py-2" id="score-ring">
                  <div className="text-center">
                    <span className="block text-4xl font-mono font-black text-purple-900 leading-none">
                      {stats.percentage}%
                    </span>
                    <span className="text-xs font-medium tracking-normal text-purple-400 font-sans">
                      Accuracy Score
                    </span>
                  </div>

                  <div className="h-10 w-[1px] bg-purple-100" />

                  <div className="text-center">
                    <span className="block text-2xl font-mono font-black text-purple-900 leading-none mt-2">
                      {stats.correct}<span className="text-sm text-purple-300">/{stats.total}</span>
                    </span>
                    <span className="text-xs font-medium tracking-normal text-purple-400 font-sans">
                      Correct Answers
                    </span>
                  </div>
                </div>

                <p className="text-purple-750 text-sm sm:text-base leading-relaxed max-w-md mx-auto">
                  {stats.feedbackText}
                </p>

                {/* Pass/Review Label pill */}
                <div className="flex justify-center">
                  {stats.isPass ? (
                    <span className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 font-bold text-xs tracking-wide px-5 py-2 rounded-full border border-emerald-100 font-sans">
                      <CheckCircle2 size={14} />
                      <span>Theory matched (Pass marks achieved)</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 bg-amber-50 text-amber-700 font-bold text-xs tracking-wide px-2.5 py-1.5 rounded-full border border-amber-100 font-sans">
                      <AlertCircle size={14} />
                      <span>Requires practice review</span>
                    </span>
                  )}
                </div>
              </div>

              {/* DYNAMIC TOPICS BREAKDOWN */}
              {sessionTopicBreakdown.length > 0 && (
                <div className="bg-white p-6 rounded-3xl border border-purple-100 space-y-4 text-left">
                  <h3 className="font-display font-bold text-sm tracking-wide text-purple-950">
                    Subject / Topic Competence Breakdown
                  </h3>

                  <div className="space-y-3.5" id="topic-results-stack">
                    {sessionTopicBreakdown.map((topic, i) => (
                      <div key={i} className="space-y-2" id={`topic-row-${i}`}>
                        <div className="flex justify-between items-center text-sm">
                          <span className="font-bold text-purple-950">{topic.title}</span>
                          <span className="font-mono font-bold text-purple-700">
                            {topic.correct}/{topic.total} ({topic.pct}%)
                          </span>
                        </div>
                        <div className="w-full bg-purple-50 h-2.5 rounded-full overflow-hidden border border-purple-100/40">
                          <div 
                            className={`h-full rounded-full ${topic.pct >= 86 ? 'bg-emerald-500' : 'bg-purple-600'}`} 
                            style={{ width: `${topic.pct}%` }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* WEAK REVIEWS SAVED */}
              {sessionWrongAnswers.length > 0 && (
                <div className="bg-white p-6 rounded-3xl border border-purple-100 space-y-4 text-left">
                  <h3 className="font-display font-bold text-sm tracking-wide text-purple-950 text-amber-700 flex items-center gap-1.5">
                    <AlertTriangle size={14} strokeWidth={2} />
                    <span>Added To Weak Areas List For Review</span>
                  </h3>

                  <div className="divide-y divide-purple-50" id="wrong-answers-review">
                    {sessionWrongAnswers.map((item, idx) => (
                      <div key={idx} className={`py-4 ${idx === 0 ? 'pt-0' : ''} flex gap-4 items-start`}>
                        {item.focusSignId ? (
                          <div className="w-14 h-14 bg-purple-50/40 rounded-xl p-2 flex items-center justify-center shrink-0">
                            <RoadSign signId={item.focusSignId} className="w-10 h-10" hasSubmitted={true} />
                          </div>
                        ) : (
                          <span className="text-2xl p-1 shrink-0 select-none">📚</span>
                        )}
                        <div className="space-y-1">
                          <h4 className="font-bold text-sm text-purple-950">{item.question}</h4>
                          <p className="text-xs text-purple-500 font-bold uppercase font-mono leading-none">
                            Category: {item.category}
                          </p>
                          <p className="text-purple-700 text-xs sm:text-sm leading-relaxed pt-1 font-sans">
                            {item.explanation}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* NAVIGATION BUTTONS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2" id="results-actions">
                <button
                  onClick={() => {
                    // Regenerate a fully randomized quiz dynamically depending on the current quiz type config save
                    if (currentQuizType) {
                      if (currentQuizType.type === 'road_sign') {
                        const newQs = generateQuestions(currentQuizType.count, 100, currentQuizType.value, 'random');
                        startSession(newQs, currentQuizType.title, currentQuizType.timed, currentQuizType.durationMinutes);
                      } else if (currentQuizType.type === 'theory') {
                        const newQs = generateQuestions(currentQuizType.count, 0, currentQuizType.value, 'random');
                        startSession(newQs, currentQuizType.title, currentQuizType.timed, currentQuizType.durationMinutes);
                      } else if (currentQuizType.type === 'mock') {
                        const newQs = buildMockTest(currentQuizType.count, currentQuizType.timed);
                        startSession(newQs, currentQuizType.title, currentQuizType.timed, currentQuizType.durationMinutes);
                      } else if (currentQuizType.type === 'weak') {
                        const newQs = generateQuestions(
                          currentQuizType.count, 
                          currentQuizType.mixPercent ?? 50, 
                          'all', 
                          'weak_spots', 
                          currentQuizType.value === 'topics' ? [] : weakSigns, 
                          currentQuizType.value === 'signs' ? [] : weakTheoryQuestions
                        );
                        startSession(newQs, currentQuizType.title, currentQuizType.timed, currentQuizType.durationMinutes);
                      } else if (currentQuizType.type === 'today') {
                        const targetQs: UnifiedQuestion[] = [];
                        todaysSigns.forEach(signId => {
                          const matches = generateQuestions(2, 100, 'all', 'random').filter(q => q.focusSignId === signId);
                          if (matches.length > 0) {
                            targetQs.push(...matches);
                          } else {
                            const info = ALL_SIGN_INFOS[signId];
                            const distractors = shuffleArray(Object.keys(ALL_SIGN_INFOS)).filter(k => k !== signId).slice(0, 3);
                            const options = shuffleArray([
                              { id: signId, label: info.name },
                              ...distractors.map(d => ({ id: d, label: ALL_SIGN_INFOS[d].name }))
                            ]);
                            targetQs.push({
                              id: `today-custom-${signId}`,
                              questionType: 'sign',
                              category: info.category,
                              question: `Which of the following describes the meaning of this sign?`,
                              options: options,
                              correctAnswer: signId,
                              explanation: info.description,
                              focusSignId: signId
                            });
                          }
                        });
                        const finalQuestions = shuffleArray(targetQs).slice(0, 20);
                        startSession(finalQuestions, currentQuizType.title, currentQuizType.timed, currentQuizType.durationMinutes);
                      } else {
                        // Fallback static reshuffle
                        startSession(shuffleArray(quizQuestions), activeQuizTitle, isTimedQuiz, Math.round(quizDurationSeconds / 60));
                      }
                    } else {
                      // Fallback static reshuffle
                      startSession(shuffleArray(quizQuestions), activeQuizTitle, isTimedQuiz, Math.round(quizDurationSeconds / 60));
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 border border-purple-200 bg-white hover:bg-purple-50/30 text-purple-700 font-bold text-xs py-3.5 rounded-xl cursor-pointer transition-all font-sans"
                  id="btn-retry-session"
                >
                  <RotateCcw size={14} />
                  <span>Retry Quiz</span>
                </button>

                <button
                  onClick={() => setView('welcome')}
                  className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-3.5 rounded-xl cursor-pointer transition-all font-sans"
                  id="btn-return-hub"
                >
                  <span>Return to Hub</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Subtle Encouraging Footer */}
      <footer className="w-full pt-6 mt-6 border-t border-purple-100 text-center text-[10px] text-purple-400 font-sans tracking-wide" id="suite-footer">
        <span>Handcrafted for Pokua — Drive with safety</span>
      </footer>

      {/* Elegant in-app confirmation modal overlay */}
      <AnimatePresence>
        {showAbandonConfirm && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-purple-950/60 backdrop-blur-sm" id="abandon-confirm-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white rounded-3xl border border-purple-100 p-6 text-center space-y-5 shadow-xl"
              id="abandon-confirm-box"
            >
              <div className="w-12 h-12 rounded-full bg-red-55 flex items-center justify-center mx-auto text-red-650">
                <AlertCircle size={24} />
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-lg text-purple-950 tracking-tight">
                  Abandon Practice?
                </h3>
                <p className="text-purple-650 text-xs sm:text-sm leading-relaxed max-w-xs mx-auto font-sans">
                  Your current practice score won't be saved. Are you sure you want to exit back to the lobby?
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowAbandonConfirm(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold text-xs py-2.5 rounded-xl cursor-pointer transition-all font-sans"
                  id="btn-keep-practicing"
                >
                  Continue
                </button>
                <button
                  onClick={() => {
                    setShowAbandonConfirm(false);
                    setView('welcome');
                  }}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2.5 rounded-xl cursor-pointer transition-all font-sans shadow-sm"
                  id="btn-confirm-abandon"
                >
                  Yes, Exit
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
