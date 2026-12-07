import { useState } from 'react'
import api from '../api'

const EXERCISE_SUGGESTIONS = [
  'Bench press',
  'Squat',
  'Deadlift',
  'Overhead press',
  'Barbell row',
  'Pull-up',
  'Push-up',
  'Dumbbell curl',
  'Lat pulldown',
  'Leg press',
  'Lunge',
  'Plank',
]

function AddExerciseForm({ sessionId, onAdded, exercise, onCancel }) {
  const isEditing = Boolean(exercise)
  const [name, setName] = useState(exercise?.name ?? '')
  const [sets, setSets] = useState(exercise?.sets ?? 3)
  const [reps, setReps] = useState(exercise?.reps ?? 10)
  const [weight, setWeight] = useState(exercise?.weight ?? '')
  const [rest, setRest] = useState(exercise?.rest_seconds ?? '')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      name,
      sets,
      reps,
      weight: weight || null,
      rest_seconds: rest || null,
    }
    if (isEditing) {
      await api.patch(`exercises/${exercise.id}/`, payload)
    } else {
      await api.post('exercises/', { session: sessionId, ...payload })
      setName('')
      setWeight('')
      setRest('')
    }
    onAdded()
  }

  return (
    <form className="exercise-form" onSubmit={handleSubmit}>
      <input placeholder="Exercise" list="exercise-suggestions" value={name} onChange={(e) => setName(e.target.value)} required />
      <datalist id="exercise-suggestions">
        {EXERCISE_SUGGESTIONS.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>
      <input type="number" min="1" value={sets} onChange={(e) => setSets(e.target.value)} />
      <input type="number" min="1" value={reps} onChange={(e) => setReps(e.target.value)} />
      <input type="number" step="0.5" placeholder="Weight (kg)" value={weight} onChange={(e) => setWeight(e.target.value)} />
      <input type="number" placeholder="Rest (s)" value={rest} onChange={(e) => setRest(e.target.value)} />
      <button type="submit" className="btn-outline">{isEditing ? 'Save' : 'Add exercise'}</button>
      {isEditing && <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>}
    </form>
  )
}

export default AddExerciseForm
