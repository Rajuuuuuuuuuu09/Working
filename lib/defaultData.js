// Default programs: which exercises belong to each training day, in order.
export const PROGRAMS = {
  A: [
    'Hack Squat',
    'Incline DB Press',
    'T-Bar Row (เครื่อง)',
    'DB Shoulder Press',
    'Preacher Curl',
    'Tricep Pushdown',
    'Cable Crunch',
  ],
  B: [
    'Romanian Deadlift',
    'Leg Press',
    'Flat Chest Press (เครื่อง)',
    'Lat Pulldown',
    'Cable Hammer Curl',
    'Overhead Tricep Extension',
    'Cable Lateral Raise',
    'Hanging Leg Raise',
    'Standing Calf Raise',
  ],
  C: [
    'Hack Squat (เท้าสูง/กว้าง)',
    'Incline Chest Press Machine',
    'Seated Cable Row',
    'Rear Delt Fly',
    'Incline DB Curl',
    'Tricep Pushdown',
    'Cable Crunch',
  ],
  D: [
    'Romanian Deadlift',
    'Bulgarian Split Squat',
    'Flat DB Press',
    'Neutral Grip Lat Pulldown',
    'Cable Lateral Raise',
    'Overhead Tricep Extension',
    'Hammer Curl (Cable)',
    'Hanging Leg Raise',
    'Standing Calf Raise',
  ],
};

// Default starting weight + unit per exercise name.
// Exercises that share an identical name across programs (e.g. "Cable Crunch"
// in A and C) intentionally share one weight/history record.
export const EXERCISE_DEFAULTS = {
  'Hack Squat': { weight: 120, unit: 'kg' },
  'Incline DB Press': { weight: 20, unit: 'kg/ข้าง' },
  'T-Bar Row (เครื่อง)': { weight: 30, unit: 'kg' },
  'DB Shoulder Press': { weight: 15, unit: 'kg/ข้าง' },
  'Preacher Curl': { weight: 7.5, unit: 'kg/ข้าง' },
  'Tricep Pushdown': { weight: 53, unit: 'kg' },
  'Cable Crunch': { weight: 59, unit: 'kg' },

  'Romanian Deadlift': { weight: 22.5, unit: 'kg/ข้าง' },
  'Leg Press': { weight: 130, unit: 'kg' },
  'Flat Chest Press (เครื่อง)': { weight: 27.5, unit: 'kg' },
  'Lat Pulldown': { weight: 53, unit: 'kg' },
  'Cable Hammer Curl': { weight: 35, unit: 'kg' },
  'Overhead Tricep Extension': { weight: 29, unit: 'kg' },
  'Cable Lateral Raise': { weight: 11, unit: 'kg' },
  'Hanging Leg Raise': { weight: null, unit: 'Bodyweight' },
  'Standing Calf Raise': { weight: 50, unit: 'kg' },

  'Hack Squat (เท้าสูง/กว้าง)': { weight: 120, unit: 'kg' },
  'Incline Chest Press Machine': { weight: 27.5, unit: 'kg' },
  'Seated Cable Row': { weight: 30, unit: 'kg' },
  'Rear Delt Fly': { weight: 8, unit: 'kg/ข้าง' },
  'Incline DB Curl': { weight: 7.5, unit: 'kg/ข้าง' },

  'Bulgarian Split Squat': { weight: 15, unit: 'kg/ข้าง' },
  'Flat DB Press': { weight: 20, unit: 'kg/ข้าง' },
  'Neutral Grip Lat Pulldown': { weight: 53, unit: 'kg' },
  'Hammer Curl (Cable)': { weight: 35, unit: 'kg' },
};

export function buildInitialExercises() {
  const exercises = {};
  Object.entries(EXERCISE_DEFAULTS).forEach(([name, def]) => {
    exercises[name] = {
      name,
      weight: def.weight,
      unit: def.unit,
      history: [],
    };
  });
  return exercises;
}

export function buildInitialData() {
  return {
    exercises: buildInitialExercises(),
    programs: PROGRAMS,
    sessions: [],
    checks: { A: {}, B: {}, C: {}, D: {} },
  };
}

export const STORAGE_KEY = 'fbeod-tracker-data-v1';
