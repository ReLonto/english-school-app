const dashboardView = document.querySelector('#dashboardView');
const programView = document.querySelector('#programView');
const practiceView = document.querySelector('#practiceView');
const wordsView = document.querySelector('#wordsView');
const statsView = document.querySelector('#statsView');
const todayPracticeCount = document.querySelector('#todayPracticeCount');
const todayPracticeMeta = document.querySelector('#todayPracticeMeta');
const dashboardTomorrowTitle = document.querySelector('#dashboardTomorrowTitle');
const dashboardTomorrowMeta = document.querySelector('#dashboardTomorrowMeta');
const progressSummaryValue = document.querySelector('#progressSummaryValue');
const progressSummaryMeta = document.querySelector('#progressSummaryMeta');
const currentPathTitle = document.querySelector('#currentPathTitle');
const currentPathMeta = document.querySelector('#currentPathMeta');
const topicsGrid = document.querySelector('#topicsGrid');
const currentStreakValue = document.querySelector('#currentStreakValue');
const longestStreakValue = document.querySelector('#longestStreakValue');
const weeklyProgressText = document.querySelector('#weeklyProgressText');
const weeklyFill = document.querySelector('#weeklyFill');
const dashboardNavBtn = document.querySelector('#dashboardNavBtn');
const programNavBtn = document.querySelector('#programNavBtn');
const wordsNavBtn = document.querySelector('#wordsNavBtn');
const practiceNavBtn = document.querySelector('#practiceNavBtn');
const statsNavBtn = document.querySelector('#statsNavBtn');
const startPracticeButton = document.querySelector('#startPracticeButton');
const chooseTopicButton = document.querySelector('#chooseTopicButton');
const editPathButton = document.querySelector('#editPathButton');
const programBackToDashboardButton = document.querySelector('#programBackToDashboard');
const backToDashboardButton = document.querySelector('#backToDashboard');
const completionBackToDashboardButton = document.querySelector('#completionBackToDashboard');
const wordsBackToDashboardButton = document.querySelector('#wordsBackToDashboard');
const statsBackToDashboardButton = document.querySelector('#statsBackToDashboard');
const sessionStats = document.querySelector('#sessionStats');
const courseSelect = document.querySelector('#courseSelect');
const gradeSelect = document.querySelector('#gradeSelect');
const unitSelect = document.querySelector('#unitSelect');
const wordCourseSelect = document.querySelector('#wordCourseSelect');
const wordGradeSelect = document.querySelector('#wordGradeSelect');
const wordUnitSelect = document.querySelector('#wordUnitSelect');
const programCourseSelect = document.querySelector('#programCourseSelect');
const programGradeSelect = document.querySelector('#programGradeSelect');
const programHeaderMeta = document.querySelector('#programHeaderMeta');
const programPathMeta = document.querySelector('#programPathMeta');
const chapterGrid = document.querySelector('#chapterGrid');
const wordsHeaderMeta = document.querySelector('#wordsHeaderMeta');
const wordStudyLabel = document.querySelector('#wordStudyLabel');
const wordStudyTitle = document.querySelector('#wordStudyTitle');
const wordStudyCounter = document.querySelector('#wordStudyCounter');
const wordStudyProgress = document.querySelector('#wordStudyProgress');
const wordCard = document.querySelector('#wordCard');
const wordCardTrack = document.querySelector('#wordCardTrack');
const wordCardFront = document.querySelector('#wordCardFront');
const wordCardBack = document.querySelector('#wordCardBack');
const wordAnswerOptions = document.querySelector('#wordAnswerOptions');
const wordNextItemButton = document.querySelector('#wordNextItemButton');
const prevWordButton = document.querySelector('#prevWordButton');
const flipWordButton = document.querySelector('#flipWordButton');
const nextWordButton = document.querySelector('#nextWordButton');
const newWordsModeBtn = document.querySelector('#newWordsModeBtn');
const reviewWordsModeBtn = document.querySelector('#reviewWordsModeBtn');
const statsCurrentStreak = document.querySelector('#statsCurrentStreak');
const statsLongestStreak = document.querySelector('#statsLongestStreak');
const statsTotalReviews = document.querySelector('#statsTotalReviews');
const statsMasteredTopics = document.querySelector('#statsMasteredTopics');
const statsPathMeta = document.querySelector('#statsPathMeta');
const statsTopicList = document.querySelector('#statsTopicList');
const flowStepButtons = [...document.querySelectorAll('[data-section]')];
const tomorrowLesson = document.querySelector('#tomorrowLesson');
const practiceSessionContent = document.querySelector('#practiceSessionContent');
const sessionCompleteScreen = document.querySelector('#sessionCompleteScreen');
const sessionCompleteCount = document.querySelector('#sessionCompleteCount');
const sessionCompleteMessage = document.querySelector('#sessionCompleteMessage');
const cardEl = document.querySelector('#card');
const cardTypeEl = document.querySelector('#cardType');
const cardFrontEl = document.querySelector('#cardFront');
const cardBackEl = document.querySelector('#cardBack');
const practiceAnswerOptions = document.querySelector('#practiceAnswerOptions');
const practiceNextItemButton = document.querySelector('#practiceNextItemButton');
const progressFill = document.querySelector('#progressFill');
const gradeButtons = [...document.querySelectorAll('[data-grade]')];

const STORAGE_KEY = 'englishSchoolSrsProgress';
const STREAK_STORAGE_KEY = 'englishSchoolDailyStreak';
const PATH_STORAGE_KEY = 'englishSchoolLearningPath';
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_REVIEW_CARDS = 10;
const MAX_NEW_CARDS = 3;

let units = [];
let progress = {};
let streak = {
  current: 0,
  longest: 0,
  lastCompletedAt: 0,
};
let sessionQueue = [];
let queueIndex = 0;
let revealed = false;
let unseenUnitIds = new Set();
let sessionCompleted = false;
let sessionReviewedCount = 0;
let selectedTrack = 'all';
let selectedGrade = 'all';
let activePracticeSection = 'words';
let activePracticeItemIndex = 0;
let activePracticeAnswered = false;
let activePracticeOptions = [];
let activeView = 'dashboard';
let selectedWordUnitId = '';
let wordStudyIndex = 0;
let wordStudyRevealed = false;
let wordStudyMode = 'new';
let wordStudyAnswered = false;
let wordStudyOptions = [];

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    progress = raw ? JSON.parse(raw) : {};
  } catch {
    progress = {};
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function loadStreak() {
  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    streak = raw ? JSON.parse(raw) : { current: 0, longest: 0, lastCompletedAt: 0 };
  } catch {
    streak = { current: 0, longest: 0, lastCompletedAt: 0 };
  }

  if (typeof streak.current !== 'number' || Number.isNaN(streak.current)) {
    streak.current = 0;
  }

  if (typeof streak.longest !== 'number' || Number.isNaN(streak.longest)) {
    streak.longest = 0;
  }

  if (typeof streak.lastCompletedAt !== 'number' || Number.isNaN(streak.lastCompletedAt)) {
    streak.lastCompletedAt = 0;
  }
}

function saveStreak() {
  localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(streak));
}

function loadLearningPath() {
  try {
    const raw = localStorage.getItem(PATH_STORAGE_KEY);
    const savedPath = raw ? JSON.parse(raw) : null;

    if (savedPath?.track) {
      selectedTrack = savedPath.track;
    }

    if (savedPath?.grade) {
      selectedGrade = String(savedPath.grade);
    }
  } catch {
    selectedTrack = 'all';
    selectedGrade = 'all';
  }
}

function saveLearningPath() {
  localStorage.setItem(
    PATH_STORAGE_KEY,
    JSON.stringify({
      track: selectedTrack,
      grade: selectedGrade,
    })
  );
}

function getStartOfDay(timestamp = Date.now()) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function getDayDifference(fromTimestamp, toTimestamp) {
  return Math.floor((getStartOfDay(toTimestamp) - getStartOfDay(fromTimestamp)) / DAY_MS);
}

function normalizeStreak(now = Date.now()) {
  if (!streak.lastCompletedAt) {
    streak.current = 0;
    return;
  }

  const dayDifference = getDayDifference(streak.lastCompletedAt, now);

  if (dayDifference > 1) {
    streak.current = 0;
    saveStreak();
  }
}

function recordSessionCompletion() {
  const now = Date.now();

  normalizeStreak(now);

  if (!streak.lastCompletedAt) {
    streak.current = 1;
  } else {
    const dayDifference = getDayDifference(streak.lastCompletedAt, now);

    if (dayDifference === 0) {
      saveStreak();
      return;
    }

    if (dayDifference === 1) {
      streak.current += 1;
    } else {
      streak.current = 1;
    }
  }

  streak.lastCompletedAt = now;
  streak.longest = Math.max(streak.longest, streak.current);
  saveStreak();
}

function getUnitId(unit) {
  return unit.id || unit.unit;
}

function getTrackLabel(track) {
  if (track === 'spotlight') {
    return 'Spotlight';
  }

  if (track === 'enjoy_english') {
    return 'Enjoy English';
  }

  return 'School Track';
}

function getUnitTitle(unit) {
  return unit.unit || unit.title || 'Untitled unit';
}

function getUnitSubtitle(unit) {
  const parts = [];

  if (unit.track) {
    parts.push(getTrackLabel(unit.track));
  }

  if (unit.grade) {
    parts.push(`Grade ${unit.grade}`);
  }

  if (unit.cefr) {
    parts.push(unit.cefr);
  }

  return parts.join(' - ');
}

function getUnitDisplayName(unit) {
  const subtitle = getUnitSubtitle(unit);
  return subtitle ? `${getUnitTitle(unit)} (${subtitle})` : getUnitTitle(unit);
}

function getSectionLabel(section) {
  if (section === 'words') return 'Learn words';
  if (section === 'patterns') return 'Pattern cards';
  if (section === 'rule') return 'Rule focus';
  if (section === 'practice') return 'Sentence practice';
  if (section === 'review') return 'Checkpoint';
  return 'Lesson section';
}

function getCurrentPathLabel() {
  const trackLabel = selectedTrack === 'all' ? 'All courses' : getTrackLabel(selectedTrack);
  const gradeLabel = selectedGrade === 'all' ? 'All grades' : `Grade ${selectedGrade}`;
  return `${trackLabel} - ${gradeLabel}`;
}

function getTopicIcon(unit, index) {
  const icons = ['A', 'B', 'C', 'D', 'E', 'F'];
  if (unit.track === 'spotlight') {
    return icons[index % icons.length];
  }

  if (unit.track === 'enjoy_english') {
    return ['E', 'J', 'O', 'Y'][index % 4];
  }

  return icons[index % icons.length];
}

function getTopicProgress(unit) {
  const state = getUnitState(getUnitId(unit));

  if (unseenUnitIds.has(getUnitId(unit))) {
    return 10;
  }

  return Math.min(100, state.repetitions * 25 + Math.min(state.interval * 4, 20));
}

function getTopicStatus(unit) {
  const unitId = getUnitId(unit);
  const state = getUnitState(unitId);

  if (unseenUnitIds.has(unitId)) {
    return { key: 'new', label: 'New' };
  }

  if (state.repetitions >= 4 || state.interval >= 8) {
    return { key: 'mastered', label: 'Mastered' };
  }

  if (state.repetitions > 0 && state.nextReview <= Date.now()) {
    return { key: 'review', label: 'Review' };
  }

  return { key: 'learning', label: 'Learning' };
}

function getChapterLessonCount(unit) {
  return ['words', 'patterns', 'rule', 'practice'].filter((section) => getSectionItems(unit, section).length > 0).length + 1;
}

function renderTopicsGrid() {
  if (!topicsGrid) {
    return;
  }

  const filteredUnits = getFilteredUnits();
  topicsGrid.innerHTML = '';

  if (filteredUnits.length === 0) {
    topicsGrid.innerHTML = `
      <article class="topic-card">
        <div class="topic-card-icon">A</div>
        <div class="topic-card-name">No topics for this path</div>
        <div class="topic-card-sub">Try another course or grade to open a different school route.</div>
        <div class="topic-progress-mini"><div class="topic-progress-mini-fill" style="width: 0%"></div></div>
      </article>
    `;
    return;
  }

  filteredUnits.slice(0, 6).forEach((unit, index) => {
    const topicStatus = getTopicStatus(unit);
    const topicCard = document.createElement('article');
    topicCard.className = 'topic-card';
    topicCard.innerHTML = `
      <div class="topic-card-icon">${getTopicIcon(unit, index)}</div>
      <div class="topic-card-name">${getUnitTitle(unit)}</div>
      <div class="topic-card-sub">${getUnitSubtitle(unit)} - ${makeUnitPreview(unit)}</div>
      <span class="topic-status ${topicStatus.key}">${topicStatus.label}</span>
      <div class="topic-progress-mini">
        <div class="topic-progress-mini-fill" style="width: ${getTopicProgress(unit)}%"></div>
      </div>
    `;

    topicCard.addEventListener('click', () => {
      syncFiltersFromUnit(unit);
      buildSessionQueue();
      showPracticeView();
      showPracticeCards();
      goToUnitInQueue(getUnitId(unit));
    });

    topicsGrid.append(topicCard);
  });
}

function renderChapterGrid() {
  if (!chapterGrid) {
    return;
  }

  const filteredUnits = getFilteredUnits();
  chapterGrid.innerHTML = '';

  if (filteredUnits.length === 0) {
    chapterGrid.innerHTML = `
      <article class="topic-card">
        <div class="topic-card-icon">A</div>
        <div class="topic-card-name">No chapters for this path</div>
        <div class="topic-card-sub">Choose another course or grade to see a different chapter route.</div>
        <div class="topic-progress-mini"><div class="topic-progress-mini-fill" style="width: 0%"></div></div>
      </article>
    `;
    return;
  }

  filteredUnits.forEach((unit, index) => {
    const topicStatus = getTopicStatus(unit);
    const chapterCard = document.createElement('article');
    chapterCard.className = 'topic-card';
    chapterCard.innerHTML = `
      <div class="topic-card-icon">${getTopicIcon(unit, index)}</div>
      <div class="topic-card-name">${getUnitTitle(unit)}</div>
      <div class="topic-card-sub">${getUnitSubtitle(unit)} - ${getChapterLessonCount(unit)} lessons in this chapter</div>
      <span class="topic-status ${topicStatus.key}">${topicStatus.label}</span>
      <div class="topic-progress-mini">
        <div class="topic-progress-mini-fill" style="width: ${getTopicProgress(unit)}%"></div>
      </div>
    `;

    chapterCard.addEventListener('click', () => {
      syncFiltersFromUnit(unit);
      selectedWordUnitId = getUnitId(unit);
      wordStudyMode = 'new';
      wordStudyIndex = 0;
      wordStudyRevealed = false;
      wordStudyAnswered = false;
      wordStudyOptions = [];
      showWordsView();
    });

    chapterGrid.append(chapterCard);
  });
}

function getFilteredUnits() {
  return units.filter((unit) => {
    const matchesTrack = selectedTrack === 'all' || unit.track === selectedTrack;
    const matchesGrade = selectedGrade === 'all' || String(unit.grade) === String(selectedGrade);
    return matchesTrack && matchesGrade;
  });
}

function getDefaultState() {
  return {
    interval: 1,
    repetitions: 0,
    ease: 2.5,
    nextReview: 0,
  };
}

function getUnitState(unitId) {
  if (!progress[unitId]) {
    progress[unitId] = getDefaultState();
  }

  const state = progress[unitId];

  if (typeof state.interval !== 'number' || Number.isNaN(state.interval)) {
    state.interval = 1;
  }

  if (typeof state.repetitions !== 'number' || Number.isNaN(state.repetitions)) {
    state.repetitions = 0;
  }

  if (typeof state.ease !== 'number' || Number.isNaN(state.ease)) {
    state.ease = 2.5;
  }

  if (typeof state.nextReview !== 'number' || Number.isNaN(state.nextReview)) {
    state.nextReview = 0;
  }

  return state;
}

function updateState(unitId, rating) {
  const state = getUnitState(unitId);

  if (rating === 'again') {
    state.repetitions = 0;
    state.interval = 1;
    state.ease = Math.max(1.3, state.ease - 0.2);
  }

  if (rating === 'good') {
    state.repetitions += 1;
    state.interval = Math.max(1, state.interval * 2);
  }

  if (rating === 'easy') {
    state.repetitions += 1;
    state.interval = Math.max(1, state.interval * 4);
    state.ease += 0.1;
  }

  state.nextReview = Date.now() + state.interval * DAY_MS;
  progress[unitId] = state;
}

function getItemsByType(unit, type) {
  return Array.isArray(unit.items) ? unit.items.filter((item) => item.type === type) : [];
}

function getSectionItems(unit, section) {
  if (section === 'words') return getItemsByType(unit, 'vocabulary');
  if (section === 'patterns') return getItemsByType(unit, 'pattern');
  if (section === 'rule') return getItemsByType(unit, 'rule');
  if (section === 'practice') return getItemsByType(unit, 'practice');
  return [];
}

function getAvailableSections(unit) {
  const orderedSections = ['words', 'patterns', 'rule', 'practice'];
  const available = orderedSections.filter((section) => getSectionItems(unit, section).length > 0);
  return available.length > 0 ? available : ['review'];
}

function ensureActiveSection(unit) {
  const availableSections = getAvailableSections(unit);
  if (!availableSections.includes(activePracticeSection)) {
    activePracticeSection = availableSections[0];
    activePracticeItemIndex = 0;
  }
}

function getPracticeSectionDeck(unit, section) {
  if (section === 'review') {
    return [{ content: { front: 'How confident are you with this chapter?', back: 'Use the buttons below to schedule the next review.' } }];
  }

  return getSectionItems(unit, section);
}

function getCurrentPracticeItem(unit, section) {
  const deck = getPracticeSectionDeck(unit, section);
  if (deck.length === 0) {
    return null;
  }

  const safeIndex = Math.min(activePracticeItemIndex, deck.length - 1);
  if (safeIndex !== activePracticeItemIndex) {
    activePracticeItemIndex = safeIndex;
  }

  return {
    item: deck[activePracticeItemIndex],
    index: activePracticeItemIndex,
    total: deck.length,
  };
}

function getPracticeFrontText(section, itemData) {
  const content = itemData?.content || {};

  if (section === 'words' || section === 'patterns') {
    return content.front || '-';
  }

  if (section === 'rule') {
    return content.title || 'Rule focus';
  }

  if (section === 'practice') {
    return `${content.title || 'Practice'}\n${content.front || '-'}`.trim();
  }

  return content.front || 'Ready for checkpoint';
}

function getPracticeBackText(section, itemData) {
  const content = itemData?.content || {};

  if (section === 'words' || section === 'patterns' || section === 'practice' || section === 'review') {
    return content.back || '-';
  }

  if (section === 'rule') {
    return content.front || '-';
  }

  return '-';
}

function shuffleArray(items) {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

function buildAnswerOptions(correctAnswer, pool) {
  const uniquePool = [...new Set(pool.filter(Boolean).filter((item) => item !== correctAnswer))];
  const distractors = shuffleArray(uniquePool).slice(0, 3);
  return shuffleArray([correctAnswer, ...distractors]);
}

function getSectionAnswerPool(section) {
  if (section === 'review') {
    return ['Repeat soon', 'Doing well', 'Easy for me', 'Review later'];
  }

  return units.flatMap((unit) =>
    getSectionItems(unit, section)
      .map((item) => getPracticeBackText(section, item))
      .filter(Boolean)
  );
}

function renderAnswerOptions(container, options, correctAnswer, answered, onSelect) {
  container.innerHTML = '';

  options.forEach((optionValue) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer-option';
    button.textContent = optionValue;

    if (answered) {
      button.disabled = true;

      if (optionValue === correctAnswer) {
        button.classList.add('correct');
      } else {
        button.classList.add('wrong');
      }
    } else {
      button.addEventListener('click', () => {
        onSelect(optionValue);
      });
    }

    container.append(button);
  });
}

function moveToNextPracticeItem() {
  const unit = sessionQueue[queueIndex];
  const deck = unit ? getPracticeSectionDeck(unit, activePracticeSection) : [];

  if (activePracticeItemIndex < deck.length - 1) {
    activePracticeItemIndex += 1;
    activePracticeAnswered = false;
    activePracticeOptions = [];
    revealed = false;
    renderCurrentCard();
  }
}

function moveToNextWordItem() {
  const unit = getWordStudyUnit();
  const words = getWordStudyDeck(unit);

  if (wordStudyIndex < words.length - 1) {
    wordStudyIndex += 1;
    wordStudyAnswered = false;
    wordStudyOptions = [];
    wordStudyRevealed = false;
    renderWordStudy();
  }
}

function updateFlowSteps(unit) {
  const sectionOrder = ['words', 'patterns', 'rule', 'practice', 'review'];
  const currentIndex = sectionOrder.indexOf(activePracticeSection);

  flowStepButtons.forEach((button) => {
    const section = button.dataset.section;
    const buttonIndex = sectionOrder.indexOf(section);
    const hasContent = section === 'review' || getSectionItems(unit, section).length > 0;

    button.classList.remove('done', 'active');
    button.disabled = !hasContent;

    if (!hasContent) {
      return;
    }

    if (buttonIndex < currentIndex) {
      button.classList.add('done');
    }

    if (buttonIndex === currentIndex) {
      button.classList.add('active');
    }
  });
}

function makeUnitPreview(unit) {
  const vocab = getItemsByType(unit, 'vocabulary')
    .slice(0, 3)
    .map((item) => item.content?.front)
    .filter(Boolean);

  const patterns = getItemsByType(unit, 'pattern')
    .slice(0, 2)
    .map((item) => item.content?.front)
    .filter(Boolean);

  const rule = getItemsByType(unit, 'rule')[0];

  return [
    `Words: ${vocab.join(', ') || '-'}`,
    `Patterns: ${patterns.join(' | ') || '-'}`,
    `Rule: ${rule ? rule.content?.title || rule.content?.front || '-' : '-'}`,
  ].join(' - ');
}

function getRecommendedWordLimit(unit) {
  return Math.min(6, getSectionItems(unit, 'words').length);
}

function getReviewWordPool() {
  const now = Date.now();
  const reviewedUnits = getFilteredUnits().filter((unit) => {
    const unitId = getUnitId(unit);
    return !unseenUnitIds.has(unitId) && getUnitState(unitId).nextReview <= now;
  });

  return reviewedUnits
    .flatMap((unit) =>
      getSectionItems(unit, 'words').slice(0, 3).map((item) => ({
        ...item,
        studyUnit: unit,
      }))
    )
    .slice(0, 6);
}

function getTomorrowUnit() {
  const filteredUnits = getFilteredUnits();
  return filteredUnits.find((unit) => unit.lessonForTomorrow) || filteredUnits[0] || units[0] || null;
}

function getReviewCounts() {
  const now = Date.now();
  let dueReviews = 0;

  units.forEach((unit) => {
    const unitId = getUnitId(unit);
    const matchesTrack = selectedTrack === 'all' || unit.track === selectedTrack;
    const matchesGrade = selectedGrade === 'all' || String(unit.grade) === String(selectedGrade);

    if (matchesTrack && matchesGrade && !unseenUnitIds.has(unitId) && getUnitState(unitId).nextReview <= now) {
      dueReviews += 1;
    }
  });

  return {
    dueReviews,
    newUnits: getFilteredUnits().filter((unit) => unseenUnitIds.has(getUnitId(unit))).length,
  };
}

function buildSessionQueue() {
  const now = Date.now();
  const reviewed = [];
  const unseen = [];

  getFilteredUnits().forEach((unit) => {
    const unitId = getUnitId(unit);

    if (unseenUnitIds.has(unitId)) {
      unseen.push(unit);
      return;
    }

    const state = getUnitState(unitId);
    if (state.nextReview <= now) {
      reviewed.push(unit);
    }
  });

  const reviewQueue = reviewed.slice(0, MAX_REVIEW_CARDS);

  if (reviewQueue.length < MAX_REVIEW_CARDS) {
    const newSlots = Math.min(MAX_NEW_CARDS, MAX_REVIEW_CARDS - reviewQueue.length);
    reviewQueue.push(...unseen.slice(0, newSlots));
  }

  sessionQueue = reviewQueue;
  queueIndex = 0;
}

function updateSessionStats() {
  const reviewCount = sessionQueue.filter((unit) => !unseenUnitIds.has(getUnitId(unit))).length;
  const newCount = sessionQueue.filter((unit) => unseenUnitIds.has(getUnitId(unit))).length;
  sessionStats.textContent = `Today: ${reviewCount} reviews - ${newCount} new`;
}

function updateDashboard() {
  normalizeStreak();

  const counts = getReviewCounts();
  const reviewCardsReady = Math.min(counts.dueReviews, MAX_REVIEW_CARDS);
  const newCardsReady = Math.min(counts.newUnits, Math.min(MAX_NEW_CARDS, MAX_REVIEW_CARDS - reviewCardsReady));
  const todayCount = reviewCardsReady + newCardsReady;
  const tomorrowUnit = getTomorrowUnit();
  const studiedUnits = Object.values(progress).filter((state) => state.repetitions > 0).length;
  const totalRepetitions = Object.values(progress).reduce(
    (sum, state) => sum + (Number.isFinite(state.repetitions) ? state.repetitions : 0),
    0
  );

  todayPracticeCount.textContent = `${todayCount} cards ready`;
  todayPracticeMeta.textContent = `${Math.min(counts.dueReviews, MAX_REVIEW_CARDS)} reviews due - ${Math.min(
    counts.newUnits,
    MAX_NEW_CARDS
  )} new cards available`;

  if (tomorrowUnit) {
    dashboardTomorrowTitle.textContent = getUnitTitle(tomorrowUnit);
    dashboardTomorrowMeta.textContent = `${getUnitSubtitle(tomorrowUnit)} - ${makeUnitPreview(tomorrowUnit)}`;
  } else {
    dashboardTomorrowTitle.textContent = 'No preview yet';
    dashboardTomorrowMeta.textContent = "Add learning units to see tomorrow's lesson here.";
  }

  progressSummaryValue.textContent = `${studiedUnits} units studied`;
  progressSummaryMeta.textContent = `${totalRepetitions} successful reviews recorded in local progress`;
  currentStreakValue.textContent = `${streak.current} day streak`;
  longestStreakValue.textContent = `Longest streak: ${streak.longest} days`;

  if (weeklyProgressText) {
    const weeklyDays = Math.min(streak.current, 7);
    weeklyProgressText.textContent = `${weeklyDays} / 7 days`;
  }

  if (weeklyFill) {
    const weeklyPercent = Math.min((streak.current / 7) * 100, 100);
    weeklyFill.style.width = `${weeklyPercent}%`;
  }

  if (currentPathTitle) {
    currentPathTitle.textContent = getCurrentPathLabel();
  }

  if (currentPathMeta) {
    const filteredCount = getFilteredUnits().length;
    currentPathMeta.textContent =
      filteredCount > 0
        ? `${filteredCount} chapters available in this route. Practice and review will follow this learning path.`
        : 'Choose a course and grade to build a school-focused route.';
  }

  renderTopicsGrid();
  renderChapterGrid();
  renderStatsView();
  renderWordStudy();
}

function showPracticeCards() {
  practiceSessionContent.classList.remove('hidden');
  sessionCompleteScreen.classList.add('hidden');
}

function showSessionCompleteScreen() {
  practiceSessionContent.classList.add('hidden');
  sessionCompleteScreen.classList.remove('hidden');
}

function getCompletionMessage(reviewedCount) {
  if (reviewedCount >= 8) {
    return 'Excellent focus today. You are building real momentum.';
  }

  if (reviewedCount >= 4) {
    return 'Nice work. Consistent practice makes each lesson easier.';
  }

  if (reviewedCount >= 1) {
    return 'Good job showing up today. Every review helps your streak grow.';
  }

  return 'No cards were due right now, but you still checked in and stayed on track.';
}

function completeSession() {
  sessionCompleted = true;
  sessionQueue = [];
  queueIndex = 0;
  revealed = false;
  activePracticeAnswered = false;
  activePracticeOptions = [];
  progressFill.style.width = '100%';
  tomorrowLesson.textContent = 'Unit state: session complete';
  sessionStats.textContent = `Today: ${sessionReviewedCount} reviewed - session complete`;
  sessionCompleteCount.textContent = `You reviewed ${sessionReviewedCount} cards.`;
  sessionCompleteMessage.textContent = getCompletionMessage(sessionReviewedCount);
  showSessionCompleteScreen();
  if (sessionReviewedCount > 0) {
    recordSessionCompletion();
  }
  updateDashboard();
}

function renderCurrentCard() {
  if (sessionCompleted) {
    return;
  }

  updateSessionStats();

  if (sessionQueue.length === 0) {
    completeSession();
    return;
  }

  const unit = sessionQueue[queueIndex];
  const unitId = getUnitId(unit);
  const state = getUnitState(unitId);
  ensureActiveSection(unit);
  updateFlowSteps(unit);
  const currentItemData = getCurrentPracticeItem(unit, activePracticeSection);
  const correctAnswer = getPracticeBackText(activePracticeSection, currentItemData?.item);
  if (activePracticeOptions.length === 0) {
    activePracticeOptions = buildAnswerOptions(correctAnswer, getSectionAnswerPool(activePracticeSection));
  }
  const answerOptions = activePracticeOptions;

  const reviewStateLabel = unseenUnitIds.has(unitId) ? 'New topic' : 'Review topic';
  const subtitle = getUnitSubtitle(unit);
  const itemProgressLabel =
    currentItemData && currentItemData.total > 1 ? ` - card ${currentItemData.index + 1}/${currentItemData.total}` : '';

  cardTypeEl.textContent = subtitle
    ? `${reviewStateLabel} - ${subtitle} - ${getSectionLabel(activePracticeSection)}${itemProgressLabel}`
    : `${reviewStateLabel} - ${getSectionLabel(activePracticeSection)}${itemProgressLabel}`;
  cardFrontEl.textContent = getPracticeFrontText(activePracticeSection, currentItemData?.item);
  cardBackEl.textContent = getPracticeBackText(activePracticeSection, currentItemData?.item);

  if (revealed || activePracticeAnswered) {
    cardBackEl.classList.remove('hidden');
  } else {
    cardBackEl.classList.add('hidden');
  }

  renderAnswerOptions(practiceAnswerOptions, answerOptions, correctAnswer, activePracticeAnswered, () => {
    activePracticeAnswered = true;
    revealed = true;
    renderCurrentCard();
  });

  practiceNextItemButton.classList.toggle(
    'hidden',
    !(activePracticeAnswered && currentItemData && currentItemData.index < currentItemData.total - 1)
  );

  const progressValue = ((queueIndex + 1) / sessionQueue.length) * 100;
  progressFill.style.width = `${progressValue}%`;

  tomorrowLesson.textContent = `${subtitle || 'Unit state'} - ${state.repetitions} reps - ${state.interval}d interval`;

  if (unitSelect.value !== unitId) {
    unitSelect.value = unitId;
  }
}

function showNextCard() {
  queueIndex += 1;
  revealed = false;
  activePracticeItemIndex = 0;
  activePracticeAnswered = false;
  activePracticeOptions = [];

  if (queueIndex >= sessionQueue.length) {
    completeSession();
    return;
  }

  updateDashboard();
  renderCurrentCard();
}

function initUnitSelect() {
  const filteredUnits = getFilteredUnits();
  unitSelect.innerHTML = '';

  filteredUnits.forEach((unit) => {
    const option = document.createElement('option');
    option.value = getUnitId(unit);
    option.textContent = getUnitDisplayName(unit);
    unitSelect.append(option);
  });

  if (filteredUnits.length === 0) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'No units for this selection';
    unitSelect.append(option);
  }
}

function initWordUnitSelect() {
  const filteredUnits = getFilteredUnits().filter((unit) => getSectionItems(unit, 'words').length > 0);
  wordUnitSelect.innerHTML = '';

  filteredUnits.forEach((unit) => {
    const option = document.createElement('option');
    option.value = getUnitId(unit);
    option.textContent = getUnitDisplayName(unit);
    wordUnitSelect.append(option);
  });

  if (filteredUnits.length === 0) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'No word topics for this selection';
    wordUnitSelect.append(option);
  }

  if (!filteredUnits.some((unit) => getUnitId(unit) === selectedWordUnitId)) {
    selectedWordUnitId = filteredUnits[0] ? getUnitId(filteredUnits[0]) : '';
    wordStudyIndex = 0;
    wordStudyRevealed = false;
    wordStudyAnswered = false;
    wordStudyOptions = [];
  }

  wordUnitSelect.value = selectedWordUnitId || '';
}

function populateCourseSelect(selectEl) {
  const trackOptions = [
    { value: 'all', label: 'All courses' },
    { value: 'spotlight', label: 'Spotlight' },
    { value: 'enjoy_english', label: 'Enjoy English' },
  ];

  selectEl.innerHTML = '';

  trackOptions.forEach((trackOption) => {
    const option = document.createElement('option');
    option.value = trackOption.value;
    option.textContent = trackOption.label;
    selectEl.append(option);
  });
}

function initCourseSelect() {
  populateCourseSelect(courseSelect);
  courseSelect.value = selectedTrack;
}

function initWordCourseSelect() {
  populateCourseSelect(wordCourseSelect);
  wordCourseSelect.value = selectedTrack;
}

function initProgramCourseSelect() {
  populateCourseSelect(programCourseSelect);
  programCourseSelect.value = selectedTrack;
}

function populateGradeSelect(selectEl) {
  const grades = [...new Set(units.map((unit) => unit.grade).filter(Boolean))].sort((a, b) => a - b);

  selectEl.innerHTML = '';

  const allOption = document.createElement('option');
  allOption.value = 'all';
  allOption.textContent = 'All grades';
  selectEl.append(allOption);

  grades.forEach((grade) => {
    const option = document.createElement('option');
    option.value = String(grade);
    option.textContent = `Grade ${grade}`;
    selectEl.append(option);
  });
}

function initGradeSelect() {
  populateGradeSelect(gradeSelect);
  gradeSelect.value = selectedGrade;
}

function initWordGradeSelect() {
  populateGradeSelect(wordGradeSelect);
  wordGradeSelect.value = selectedGrade;
}

function initProgramGradeSelect() {
  populateGradeSelect(programGradeSelect);
  programGradeSelect.value = selectedGrade;
}

function refreshSelectors() {
  initCourseSelect();
  initWordCourseSelect();
  initProgramCourseSelect();
  initGradeSelect();
  initWordGradeSelect();
  initProgramGradeSelect();
  initUnitSelect();
  initWordUnitSelect();
}

function goToUnitInQueue(unitId) {
  const idx = sessionQueue.findIndex((unit) => getUnitId(unit) === unitId);
  if (idx >= 0) {
    queueIndex = idx;
    revealed = false;
    activePracticeItemIndex = 0;
    activePracticeAnswered = false;
    activePracticeOptions = [];
    renderCurrentCard();
    return;
  }

  const selectedUnit = getFilteredUnits().find((unit) => getUnitId(unit) === unitId);
  if (selectedUnit) {
    sessionQueue.unshift(selectedUnit);
    queueIndex = 0;
    revealed = false;
    activePracticeItemIndex = 0;
    activePracticeAnswered = false;
    activePracticeOptions = [];
    renderCurrentCard();
  }
}

function syncFiltersFromUnit(unit) {
  if (!unit) {
    return;
  }

  selectedTrack = unit.track || 'all';
  selectedGrade = unit.grade ? String(unit.grade) : 'all';
  selectedWordUnitId = getUnitId(unit);
  activePracticeSection = getAvailableSections(unit)[0];
  activePracticeItemIndex = 0;
  activePracticeAnswered = false;
  activePracticeOptions = [];
  saveLearningPath();
  refreshSelectors();
  unitSelect.value = getUnitId(unit);
}

function applySelectionFilters() {
  saveLearningPath();
  refreshSelectors();
  buildSessionQueue();
  updateDashboard();

  if (!sessionCompleted && !practiceView.classList.contains('hidden')) {
    if (sessionQueue.length > 0) {
      queueIndex = 0;
      revealed = false;
      activePracticeItemIndex = 0;
      activePracticeAnswered = false;
      activePracticeOptions = [];
      renderCurrentCard();
    } else {
      completeSession();
    }
  }
}

function getWordStudyUnit() {
  const filteredUnits = getFilteredUnits().filter((unit) => getSectionItems(unit, 'words').length > 0);
  return filteredUnits.find((unit) => getUnitId(unit) === selectedWordUnitId) || filteredUnits[0] || null;
}

function getWordStudyDeck(unit) {
  if (wordStudyMode === 'review') {
    return getReviewWordPool();
  }

  return unit ? getSectionItems(unit, 'words').slice(0, getRecommendedWordLimit(unit)) : [];
}

function updateWordModeButtons() {
  newWordsModeBtn.classList.toggle('active', wordStudyMode === 'new');
  reviewWordsModeBtn.classList.toggle('active', wordStudyMode === 'review');
}

function renderWordStudy() {
  if (!wordStudyTitle) {
    return;
  }

  const unit = getWordStudyUnit();
  const words = getWordStudyDeck(unit);
  updateWordModeButtons();

  if ((!unit && wordStudyMode === 'new') || words.length === 0) {
    wordStudyLabel.textContent = wordStudyMode === 'review' ? 'Review words' : 'New words';
    wordStudyTitle.textContent = wordStudyMode === 'review' ? 'No words due right now' : 'Choose a chapter';
    wordStudyCounter.textContent = '0 / 0 words';
    wordCardTrack.textContent = 'Vocabulary card';
    wordCardFront.textContent =
      wordStudyMode === 'review' ? 'Your review deck is empty for now' : 'Select a chapter to start';
    wordCardBack.textContent =
      wordStudyMode === 'review'
        ? 'When older words become due, they will appear here for spaced repetition.'
        : 'Word translation and a simple support line will appear here.';
    wordCardBack.classList.add('hidden');
    wordStudyProgress.style.width = '0%';
    wordsHeaderMeta.textContent =
      wordStudyMode === 'review'
        ? 'This tab will bring back words from previous days for review.'
        : 'Choose a chapter and study its vocabulary as separate flashcards.';
    prevWordButton.disabled = true;
    nextWordButton.disabled = true;
    flipWordButton.disabled = true;
    wordAnswerOptions.innerHTML = '';
    wordNextItemButton.classList.add('hidden');
    wordStudyOptions = [];
    return;
  }

  const safeIndex = Math.min(wordStudyIndex, words.length - 1);
  if (safeIndex !== wordStudyIndex) {
    wordStudyIndex = safeIndex;
  }

  const currentWord = words[wordStudyIndex];
  const currentContent = currentWord.content || {};
  const progressPercent = words.length > 0 ? ((wordStudyIndex + 1) / words.length) * 100 : 0;
  const studyUnit = currentWord.studyUnit || unit;
  const wordTrackMeta = studyUnit ? getUnitSubtitle(studyUnit) : 'Review vocabulary';
  const correctAnswer = currentContent.back || 'Translation';
  const wordAnswerPool = units.flatMap((unitItem) =>
    getSectionItems(unitItem, 'words')
      .map((item) => item.content?.back)
      .filter(Boolean)
  );
  if (wordStudyOptions.length === 0) {
    wordStudyOptions = buildAnswerOptions(correctAnswer, wordAnswerPool);
  }
  const answerOptions = wordStudyOptions;

  if (wordStudyMode === 'review') {
    wordStudyLabel.textContent = 'Review words';
    wordStudyTitle.textContent = 'Older words due today';
  } else {
    wordStudyLabel.textContent = `${getTrackLabel(unit.track)} - Grade ${unit.grade}`;
    wordStudyTitle.textContent = getUnitTitle(unit);
  }

  wordStudyCounter.textContent = `${wordStudyIndex + 1} / ${words.length} words`;
  wordCardTrack.textContent =
    wordStudyMode === 'review'
      ? `${wordTrackMeta} - review deck`
      : `${wordTrackMeta} - new words`;
  wordCardFront.textContent = currentContent.front || 'Word';
  wordCardBack.textContent = currentContent.back || 'Translation';
  wordStudyProgress.style.width = `${progressPercent}%`;
  wordsHeaderMeta.textContent =
    wordStudyMode === 'review'
      ? `${words.length} review words are due in your current route.`
      : `${words.length} new words in this chapter. Flip each card and move at your own pace.`;

  if (wordStudyRevealed || wordStudyAnswered) {
    wordCardBack.classList.remove('hidden');
  } else {
    wordCardBack.classList.add('hidden');
  }

  renderAnswerOptions(wordAnswerOptions, answerOptions, correctAnswer, wordStudyAnswered, () => {
    wordStudyAnswered = true;
    wordStudyRevealed = true;
    renderWordStudy();
  });

  wordNextItemButton.classList.toggle('hidden', !(wordStudyAnswered && wordStudyIndex < words.length - 1));

  prevWordButton.disabled = wordStudyIndex === 0;
  nextWordButton.disabled = wordStudyIndex >= words.length - 1;
  flipWordButton.disabled = false;
}

function renderProgramView() {
  if (!programPathMeta) {
    return;
  }

  const filteredUnits = getFilteredUnits();
  if (filteredUnits.length === 0) {
    programHeaderMeta.textContent = 'Choose a course and grade to open a chapter-based school route.';
    programPathMeta.textContent = 'No chapters in the current route.';
  } else {
    programHeaderMeta.textContent = 'Open a chapter, study its words, then continue into pattern and sentence practice.';
    programPathMeta.textContent = `${getCurrentPathLabel()} - ${filteredUnits.length} chapters available`;
  }

  renderChapterGrid();
}

function renderStatsView() {
  if (!statsTopicList) {
    return;
  }

  const filteredUnits = getFilteredUnits();
  const totalReviews = Object.values(progress).reduce(
    (sum, state) => sum + (Number.isFinite(state.repetitions) ? state.repetitions : 0),
    0
  );
  const masteredCount = filteredUnits.filter((unit) => getTopicStatus(unit).key === 'mastered').length;

  statsCurrentStreak.textContent = String(streak.current);
  statsLongestStreak.textContent = String(streak.longest);
  statsTotalReviews.textContent = String(totalReviews);
  statsMasteredTopics.textContent = String(masteredCount);
  statsPathMeta.textContent = `${getCurrentPathLabel()} - ${filteredUnits.length} topics in this route`;
  statsTopicList.innerHTML = '';

  if (filteredUnits.length === 0) {
    statsTopicList.innerHTML = `
      <article class="stats-topic-item">
        <div class="stats-topic-main">
          <div class="stats-topic-name">No topics in this route</div>
          <div class="stats-topic-sub">Choose another course or grade to see a different progress map.</div>
        </div>
        <div class="stats-topic-side">
          <span class="topic-status new">Empty</span>
        </div>
      </article>
    `;
    return;
  }

  filteredUnits.forEach((unit) => {
    const topicStatus = getTopicStatus(unit);
    const item = document.createElement('article');
    item.className = 'stats-topic-item';
    item.innerHTML = `
      <div class="stats-topic-main">
        <div class="stats-topic-name">${getUnitTitle(unit)}</div>
        <div class="stats-topic-sub">${getUnitSubtitle(unit)} - ${makeUnitPreview(unit)}</div>
        <div class="topic-progress-mini">
          <div class="topic-progress-mini-fill" style="width: ${getTopicProgress(unit)}%"></div>
        </div>
      </div>
      <div class="stats-topic-side">
        <span class="topic-status ${topicStatus.key}">${topicStatus.label}</span>
        <div class="stats-topic-sub">${getTopicProgress(unit)}% progress</div>
      </div>
    `;
    statsTopicList.append(item);
  });
}

async function loadUnits() {
  const paths = ['./data/units.json', './units.json'];

  for (const path of paths) {
    try {
      const response = await fetch(path);
      if (!response.ok) {
        continue;
      }

      const text = await response.text();
      if (!text.trim()) {
        continue;
      }

      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      continue;
    }
  }

  return [];
}

function setupUnseenUnits() {
  const seenIds = new Set(Object.keys(progress));
  unseenUnitIds = new Set();

  units.forEach((unit) => {
    const unitId = getUnitId(unit);
    if (!seenIds.has(unitId)) {
      unseenUnitIds.add(unitId);
    }
    getUnitState(unitId);
  });

  saveProgress();
}

function setActiveView(viewName) {
  activeView = viewName;
  dashboardView.classList.toggle('hidden', viewName !== 'dashboard');
  programView.classList.toggle('hidden', viewName !== 'program');
  practiceView.classList.toggle('hidden', viewName !== 'practice');
  wordsView.classList.toggle('hidden', viewName !== 'words');
  statsView.classList.toggle('hidden', viewName !== 'stats');
  dashboardNavBtn.classList.toggle('active', viewName === 'dashboard');
  programNavBtn.classList.toggle('active', viewName === 'program');
  wordsNavBtn.classList.toggle('active', viewName === 'words');
  practiceNavBtn.classList.toggle('active', viewName === 'practice');
  statsNavBtn.classList.toggle('active', viewName === 'stats');
}

function showDashboardView() {
  setActiveView('dashboard');
}

function showPracticeView() {
  setActiveView('practice');
}

function showProgramView() {
  refreshSelectors();
  renderProgramView();
  setActiveView('program');
}

function showWordsView() {
  refreshSelectors();
  renderWordStudy();
  setActiveView('words');
}

function showStatsView() {
  renderStatsView();
  setActiveView('stats');
}

function startPracticeSession() {
  buildSessionQueue();
  sessionCompleted = false;
  sessionReviewedCount = 0;

  const tomorrowUnit = getTomorrowUnit();
  if (tomorrowUnit && sessionQueue.some((unit) => getUnitId(unit) === getUnitId(tomorrowUnit))) {
    queueIndex = sessionQueue.findIndex((unit) => getUnitId(unit) === getUnitId(tomorrowUnit));
    syncFiltersFromUnit(tomorrowUnit);
  } else {
    queueIndex = 0;
    activePracticeSection = 'words';
    activePracticeItemIndex = 0;
    activePracticeAnswered = false;
    activePracticeOptions = [];
    refreshSelectors();
  }

  revealed = false;
  showPracticeCards();
  showPracticeView();
  renderCurrentCard();
}

async function init() {
  units = await loadUnits();
  loadProgress();
  loadStreak();
  loadLearningPath();
  normalizeStreak();
  setupUnseenUnits();
  refreshSelectors();
  buildSessionQueue();
  updateDashboard();
  showPracticeCards();
  showDashboardView();
}

cardEl.addEventListener('click', () => {});

cardEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
  }
});

unitSelect.addEventListener('change', (event) => {
  goToUnitInQueue(event.target.value);
});

flowStepButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (button.disabled || sessionQueue.length === 0) {
      return;
    }

    activePracticeSection = button.dataset.section;
    activePracticeItemIndex = 0;
    activePracticeAnswered = false;
    activePracticeOptions = [];
    revealed = false;
    renderCurrentCard();
  });
});

courseSelect.addEventListener('change', (event) => {
  selectedTrack = event.target.value;
  applySelectionFilters();
});

gradeSelect.addEventListener('change', (event) => {
  selectedGrade = event.target.value;
  applySelectionFilters();
});

startPracticeButton.addEventListener('click', () => {
  startPracticeSession();
});

chooseTopicButton.addEventListener('click', () => {
  showProgramView();
});

editPathButton.addEventListener('click', () => {
  showProgramView();
});

dashboardNavBtn.addEventListener('click', () => {
  updateDashboard();
  showDashboardView();
});

programNavBtn.addEventListener('click', () => {
  showProgramView();
});

practiceNavBtn.addEventListener('click', () => {
  startPracticeSession();
});

wordsNavBtn.addEventListener('click', () => {
  showWordsView();
});

statsNavBtn.addEventListener('click', () => {
  showStatsView();
});

backToDashboardButton.addEventListener('click', () => {
  updateDashboard();
  showDashboardView();
});

programBackToDashboardButton.addEventListener('click', () => {
  updateDashboard();
  showDashboardView();
});

completionBackToDashboardButton.addEventListener('click', () => {
  updateDashboard();
  showDashboardView();
});

wordsBackToDashboardButton.addEventListener('click', () => {
  updateDashboard();
  showDashboardView();
});

statsBackToDashboardButton.addEventListener('click', () => {
  updateDashboard();
  showDashboardView();
});

wordCourseSelect.addEventListener('change', (event) => {
  selectedTrack = event.target.value;
  wordStudyIndex = 0;
  wordStudyRevealed = false;
  wordStudyAnswered = false;
  wordStudyOptions = [];
  applySelectionFilters();
  renderWordStudy();
});

wordGradeSelect.addEventListener('change', (event) => {
  selectedGrade = event.target.value;
  wordStudyIndex = 0;
  wordStudyRevealed = false;
  wordStudyAnswered = false;
  wordStudyOptions = [];
  applySelectionFilters();
  renderWordStudy();
});

programCourseSelect.addEventListener('change', (event) => {
  selectedTrack = event.target.value;
  applySelectionFilters();
  renderProgramView();
});

programGradeSelect.addEventListener('change', (event) => {
  selectedGrade = event.target.value;
  applySelectionFilters();
  renderProgramView();
});

wordUnitSelect.addEventListener('change', (event) => {
  selectedWordUnitId = event.target.value;
  wordStudyIndex = 0;
  wordStudyRevealed = false;
  wordStudyAnswered = false;
  wordStudyOptions = [];
  renderWordStudy();
});

wordCard.addEventListener('click', () => {});

wordCard.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
  }
});

flipWordButton.addEventListener('click', () => {
  return;
});

prevWordButton.addEventListener('click', () => {
  return;
});

nextWordButton.addEventListener('click', () => {
  return;
});

practiceNextItemButton.addEventListener('click', () => {
  moveToNextPracticeItem();
});

wordNextItemButton.addEventListener('click', () => {
  moveToNextWordItem();
});

newWordsModeBtn.addEventListener('click', () => {
  wordStudyMode = 'new';
  wordStudyIndex = 0;
  wordStudyRevealed = false;
  wordStudyAnswered = false;
  wordStudyOptions = [];
  renderWordStudy();
});

reviewWordsModeBtn.addEventListener('click', () => {
  wordStudyMode = 'review';
  wordStudyIndex = 0;
  wordStudyRevealed = false;
  wordStudyAnswered = false;
  wordStudyOptions = [];
  renderWordStudy();
});

gradeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (sessionQueue.length === 0) {
      return;
    }

    const rating = button.dataset.grade;
    const unit = sessionQueue[queueIndex];
    const unitId = getUnitId(unit);

    updateState(unitId, rating);
    unseenUnitIds.delete(unitId);
    sessionReviewedCount += 1;
    saveProgress();
    showNextCard();
  });
});

init();
