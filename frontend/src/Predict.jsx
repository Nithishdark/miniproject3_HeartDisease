import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AnimatePresence, motion } from 'framer-motion'
import { User, Cigarette, Stethoscope, Activity, Loader2 } from 'lucide-react'
import { Info, Shuffle } from 'lucide-react'
import { predict } from './api'

const toast = detail => window.dispatchEvent(new CustomEvent('toast', { detail }))
const tips = { education: 'Highest level, using the dataset’s categories.', BPMeds: 'Currently taking blood pressure medicine.', prevalentStroke: 'Has had a stroke before.',
  prevalentHyp: 'Has high blood pressure (hypertension).', totChol: 'All cholesterol measured in the blood.', sysBP: 'Upper blood pressure number.', diaBP: 'Lower blood pressure number.',
  BMI: 'Weight in kg divided by height in metres squared.', heartRate: 'Heartbeats per minute.', glucose: 'Sugar level in the blood.' }
const Tip = ({ text }) => <span className="group relative ml-1 inline-block align-middle"><button type="button" aria-label={text}><Info size={14} /></button>
  <span aria-hidden="true" className="pointer-events-none absolute bottom-6 left-1/2 z-10 w-44 -translate-x-1/2 rounded-lg bg-slate-900 p-2 text-xs text-white opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">{text}</span></span>
const rand = (a, b) => String(Math.floor(Math.random() * (b - a + 1)) + a)
function randomValues() {
  const smoker = Math.random() < .5, o = {}
  fields.forEach(f => { if (f.options) o[f.name] = f.options[Math.floor(Math.random() * f.options.length)][0] })
  return { ...o, currentSmoker: smoker ? '1' : '0', cigsPerDay: smoker ? rand(1, 30) : '0', age: rand(32, 70), totChol: rand(150, 300),
    sysBP: rand(105, 175), diaBP: rand(65, 100), BMI: rand(19, 35), heartRate: rand(55, 100), glucose: rand(65, 140) }
}

const yn = [['1', 'Yes'], ['0', 'No']]
const num = (name, label, min, max) => ({ name, label, min, max })
const pick = (name, label, options) => ({ name, label, options })
const steps = [
  ['Personal information', User, 'Basic demographic details.', [pick('Gender', 'Gender', [['Male', 'Male'], ['Female', 'Female']]), num('age', 'Age (years)', 18, 100),
    pick('education', 'Education', [['postgraduate', 'Postgraduate'], ['primaryschool', 'Primary school'], ['uneducated', 'Uneducated'], ['graduate', 'Graduate']])]],
  ['Lifestyle', Cigarette, 'Current smoking habits.', [pick('currentSmoker', 'Current smoker', yn), num('cigsPerDay', 'Cigarettes per day', 0, 100)]],
  ['Medical history', Stethoscope, 'Existing conditions and medication.', [pick('BPMeds', 'On blood pressure medication', yn), pick('prevalentStroke', 'Prevalent stroke', [['yes', 'Yes'], ['no', 'No']]),
    pick('prevalentHyp', 'Prevalent hypertension', yn), pick('diabetes', 'Diabetes', yn)]],
  ['Health measurements', Activity, 'Use values in the units shown.', [num('totChol', 'Total cholesterol (mg/dL)', 80, 700), num('sysBP', 'Systolic BP (mmHg)', 70, 300), num('diaBP', 'Diastolic BP (mmHg)', 40, 160),
    num('BMI', 'BMI (kg/m²)', 10, 70), num('heartRate', 'Heart rate (BPM)', 30, 220), num('glucose', 'Glucose (mg/dL)', 30, 500)]],
]
const fields = steps.flatMap(s => s[3])
const empty = Object.fromEntries(fields.map(f => [f.name, '']))
const schema = z.object(Object.fromEntries(fields.map(f => [f.name, f.options ? z.string().min(1, 'Required')
  : z.string().min(1, 'Required').refine(v => +v >= f.min && +v <= f.max, `Enter ${f.min} to ${f.max}`)])))

export default function Predict() {
  const [step, setStep] = useState(0), [result, setResult] = useState(), [error, setError] = useState(), [busy, setBusy] = useState(false), [sample, setSample] = useState(false)
  const { register, handleSubmit, trigger, watch, setValue, getValues, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: empty })
  const values = watch(), smoker = values.currentSmoker
  const done = fields.filter(f => values[f.name] !== '').length
  useEffect(() => {
    if (smoker === '0') setValue('cigsPerDay', '0')
    else if (getValues('cigsPerDay') === '0') setValue('cigsPerDay', '')
  }, [smoker])
  const send = async v => {
    setBusy(true); setError()
    const body = Object.fromEntries(fields.map(f => [f.name, ['Gender', 'education', 'prevalentStroke'].includes(f.name) ? v[f.name] : Number(v[f.name])]))
    try { setResult({ ...(await predict(body)), input: v }); toast('Prediction ready') } catch (e) { setError(e.message); toast('Prediction failed') }
    setBusy(false)
  }
  const submit = async e => {
    e.preventDefault()
    if (step === 3) return handleSubmit(send)()
    if (await trigger(steps[step][3].map(f => f.name))) setStep(step + 1)
  }
  const clear = () => { reset(empty); setStep(0); setResult(); setError(); setSample(false); toast('Form cleared') }
  const fill = () => { reset(randomValues()); setSample(true); setError(); toast('Filled with random fictional values') }

  if (busy) return <div className="panel animate-pulse space-y-4" role="status"><p>Running the model…</p>{[1, 2, 3].map(i => <div key={i} className="h-12 rounded-xl bg-slate-200" />)}</div>
  if (result) return (
    <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} className="panel" aria-live="polite">
      <h3 className="text-3xl font-extrabold">Predicted class: {result.prediction}</h3>
      {sample && <p className="my-3 rounded-xl bg-sky-50 p-3 text-sm text-sky-900">Started from random fictional sample data, not a real patient.</p>}
      <p className="mt-6 text-sm">Model Score: <b>{result.model_score.toFixed(3)}</b> (scale of 0 to 1)</p>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100"><motion.div className="h-full bg-teal-600" initial={{ width: 0 }} animate={{ width: `${result.model_score * 100}%` }} transition={{ duration: .8 }} /></div>
      <p className="mt-4 text-slate-600">{result.message} The score ranks how strongly the model leans towards “Yes”. Class weighting means it is not a calibrated real-world risk.</p>
      <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm">Educational machine learning demonstration, not a medical diagnosis.</p>
      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm md:grid-cols-3">{fields.map(f => <div key={f.name}><dt className="text-slate-500">{f.label}</dt><dd className="font-semibold">{f.options ? f.options.find(o => o[0] === result.input[f.name])[1] : result.input[f.name]}</dd></div>)}</dl>
      <div className="mt-6 flex gap-3"><button className="btn primary" onClick={() => setResult()}>Edit inputs</button><button className="btn ghost" onClick={clear}>New prediction</button></div>
    </motion.div>)

  const [title, Icon, hint, current] = steps[step]
  return (
    <form onSubmit={submit} noValidate className="panel">
      <div className="h-2 rounded-full bg-slate-100"><motion.div className="h-full rounded-full bg-teal-600" animate={{ width: `${done / fields.length * 100}%` }} /></div>
      <p className="mt-2 text-sm text-slate-500">Step {step + 1} of 4. {done} of {fields.length} fields filled. All fields are required.</p>
      {sample && <p className="my-3 rounded-xl bg-sky-50 p-3 text-sm text-sky-900">Started from random fictional sample data, not a real patient.</p>}
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .25 }}>
          <h3 className="mt-6 flex items-center gap-2 text-xl font-extrabold"><Icon className="text-teal-600" />{title}</h3><p className="text-slate-500">{hint}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">{current.map(f => {
            const locked = f.name === 'cigsPerDay' && smoker === '0'
            return <div key={f.name} className="text-sm font-semibold"><label htmlFor={f.name}>{f.label} *</label>{tips[f.name] && <Tip text={tips[f.name]} />}
              {f.options ? <select id={f.name} {...register(f.name)} className="input"><option value="">Select</option>{f.options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
                : <input id={f.name} type="number" step="any" {...register(f.name)} readOnly={locked} aria-disabled={locked} className={`input ${locked ? '!bg-slate-100 text-slate-400' : ''}`} />}
              <span className="text-red-700">{errors[f.name]?.message}</span></div>
          })}</div>
        </motion.div>
      </AnimatePresence>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-between gap-3"><button type="button" className="btn ghost" onClick={clear}>Clear all</button><button type="button" className="btn ghost" onClick={fill}><Shuffle size={16} />Random fill</button>
        <div className="flex gap-3">{step > 0 && <button type="button" className="btn ghost" onClick={() => setStep(step - 1)}>Back</button>}<button className="btn primary">{step === 3 ? 'Submit prediction' : 'Next'}</button></div></div>
    </form>)
}
