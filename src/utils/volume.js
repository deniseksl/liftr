export function setVolume(set) {
  return (set.gewicht_kg ?? 0) * (set.wiederholungen ?? 0)
}

export function sessionExerciseVolume(sessionExercise) {
  return (sessionExercise.sets ?? []).reduce((sum, s) => sum + setVolume(s), 0)
}

export function sessionVolume(session) {
  return (session.session_exercises ?? []).reduce((sum, se) => sum + sessionExerciseVolume(se), 0)
}
