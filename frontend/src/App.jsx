import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, animate, useReducedMotion } from 'framer-motion'
import { HeartPulse, Menu, X, Moon, Sun, ShieldCheck, Workflow, BarChart3 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import Predict from './Predict'

const pages = [['home', 'Home'], ['predict', 'Predict'], ['how', 'How it works'], ['model', 'Model'], ['about', 'About']]
const flow = ['You enter health information', 'The browser validates it', 'Flask receives the request', 'The saved Pipeline prepares the features', 'Logistic Regression makes a prediction', 'Flask returns the result', 'The page displays it']
const metrics = [['Accuracy', 66.63], ['Precision', 25], ['Recall', 58], ['F1', 35]].map(([name, value]) => ({ name, value }))
const highlights = [[Workflow, 'Real model inference', 'Your inputs go to the saved scikit-learn pipeline.'], [BarChart3, 'Open about performance', 'Evaluation results are shown, weak spots included.'], [ShieldCheck, 'Nothing stored', 'The app does not save your submissions.']]
const stack = ['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'React Hook Form', 'Zod', 'Recharts', 'Flask', 'pandas', 'scikit-learn']
const current = () => pages.some(p => p[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'home'

function Count({ to }) {
  const [n, set] = useState(0), reduce = useReducedMotion()
  useEffect(() => { const c = animate(0, to, { duration: reduce ? 0 : 1.2, onUpdate: set }); return () => c.stop() }, [to, reduce])
  return <>{n.toFixed(to % 1 ? 2 : 0)}%</>
}

export default function App() {
  const [page, setPage] = useState(current), [open, setOpen] = useState(false), [loading, setLoading] = useState(true), [msg, setMsg] = useState('')
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  useEffect(() => {
    let timer
    const route = () => { setPage(current()); setOpen(false); scrollTo({ top: 0, behavior: 'instant' }) }
    const show = e => { clearTimeout(timer); setMsg(e.detail); timer = setTimeout(() => setMsg(''), 2500) }
    addEventListener('hashchange', route); addEventListener('toast', show)
    const load = setTimeout(() => setLoading(false), 700)
    return () => { removeEventListener('hashchange', route); removeEventListener('toast', show); clearTimeout(load); clearTimeout(timer) }
  }, [])
  const view = id => ({ hidden: page !== id, initial: false, animate: page === id ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }, transition: { duration: .35 } })
  const links = pages.map(([id, t]) => <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined} className={page === id ? 'border-b-2 border-teal-500' : ''}>{t}</a>)
  const wrap = 'mx-auto max-w-5xl px-5 py-14', h2 = 'mb-6 text-3xl font-extrabold'

  return (<MotionConfig reducedMotion="user">
    <AnimatePresence>{loading && <motion.div exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-[#0b2545] text-teal-300" role="status" aria-label="Loading"><motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: .8 }}><HeartPulse size={48} /></motion.div></motion.div>}</AnimatePresence>
    <nav className="sticky top-0 z-20 border-b border-slate-200 bg-white px-6 py-4">
      <div className="flex items-center justify-between"><a href="#home" className="flex items-center gap-2 font-extrabold"><HeartPulse className="text-teal-600" />CardioLens</a>
        <div className="flex items-center gap-5 text-sm font-semibold"><div className="hidden gap-5 md:flex">{links}</div>
          <button onClick={() => setDark(!dark)} aria-label={dark ? 'Use light theme' : 'Use dark theme'}>{dark ? <Sun /> : <Moon />}</button>
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button></div></div>
      <AnimatePresence>{open && <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden md:hidden"><div className="flex flex-col items-start gap-4 pt-4 font-semibold">{links}</div></motion.div>}</AnimatePresence>
    </nav>
    <main className="min-h-screen">
      <motion.div {...view('home')}>
        <header className="hero relative overflow-hidden px-5 py-20 text-white">
          {['-left-10 top-10', 'right-0 bottom-0'].map((p, i) => <motion.div key={p} aria-hidden="true" className={`absolute ${p} h-64 w-64 rounded-full bg-teal-300/20 blur-3xl`} animate={{ y: [0, i ? 30 : -30, 0] }} transition={{ repeat: Infinity, duration: 8 + i * 2 }} />)}
          <div className="relative mx-auto max-w-5xl">
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">Understand Cardiovascular Outcomes Through Machine Learning.</h1>
            <p className="mt-5 max-w-xl text-teal-50">Explore how machine learning analyzes demographic, lifestyle, and health measurements to classify cardiovascular outcomes.</p>
            <div className="mt-8 flex flex-wrap gap-3"><a href="#predict" className="btn bg-white text-[#0b2545]">Explore Prediction</a><a href="#how" className="btn border border-white/40">How It Works</a></div>
            <svg viewBox="0 0 800 100" className="mt-10 w-full" aria-hidden="true"><motion.path d="M0 60H220l20-15 20 15h40l18-50 26 85 20-35h90q30-35 60 0H800" fill="none" stroke="#5eead4" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: loading ? 0 : 1 }} transition={{ duration: 2.2 }} /></svg>
          </div></header>
        <div className={wrap}>
          <div className="grid gap-4 md:grid-cols-3">{highlights.map(([Icon, t, d], i) => <motion.div key={t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .12 }} whileHover={{ y: -6 }} className="panel"><Icon className="text-teal-600" /><h3 className="mt-3 font-extrabold">{t}</h3><p className="text-slate-600">{d}</p></motion.div>)}</div>
          <h2 className={`${h2} mt-14`}>Inside the dashboard</h2>
          <a href="#predict" className="panel block" aria-label="Open the prediction dashboard"><div className="h-2 w-1/3 rounded-full bg-teal-600" /><div className="mt-5 grid grid-cols-2 gap-3">{['Personal information', 'Lifestyle', 'Medical history', 'Health measurements'].map(t => <div key={t} className="rounded-xl border border-slate-300 p-4 text-sm font-semibold">{t}</div>)}</div></a>
        </div></motion.div>
      <motion.div {...view('predict')} className={wrap}><h2 className={h2}>Try a prediction</h2><Predict /></motion.div>
      <motion.div {...view('how')} className={wrap}><h2 className={h2}>How it works</h2>
        {page === 'how' && <ol className="space-y-3 border-l-2 border-teal-600 pl-6">{flow.map((t, i) => <motion.li key={t} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .12 }}>{i + 1}. {t}</motion.li>)}</ol>}
        <p className="mt-6 max-w-2xl text-slate-600">Preprocessing puts raw inputs into the form the model learned from. Logistic Regression then adds up weighted features and squeezes the total into a score between 0 and 1.</p></motion.div>
      <motion.div {...view('model')} className={wrap}><h2 className={h2}>Model information</h2>
        <p className="max-w-2xl text-slate-600">Logistic Regression with balanced class weights. Preprocessing: median imputation and StandardScaler for numbers, most-frequent imputation for binary fields, constant “Unknown” filling and one-hot encoding for categories.</p>
        {page === 'model' && <><div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{metrics.map(m => <div key={m.name} className="panel"><p className="text-slate-500">{m.name}</p><p className="text-2xl font-extrabold"><Count to={m.value} /></p></div>)}</div>
          <div className="panel mt-6 h-72"><ResponsiveContainer><BarChart data={metrics}><XAxis dataKey="name" /><YAxis domain={[0, 100]} unit="%" /><Tooltip /><Bar dataKey="value" fill="#13857a" radius={6} /></BarChart></ResponsiveContainer></div></>}
        <table className="panel mt-6 w-full text-center"><caption className="mb-2 font-semibold">Confusion matrix (848 evaluation records)</caption><thead><tr><th /><th>Predicted No</th><th>Predicted Yes</th></tr></thead><tbody><tr><th>Actual No</th><td>490</td><td>229</td></tr><tr><th>Actual Yes</th><td>54</td><td>75</td></tr></tbody></table>
        <p className="mt-4 text-sm text-slate-600">Positive-class precision, recall and F1. These come from the project’s evaluation data, not clinical validation. Always answering “No” would reach 84.8% accuracy here but find no positive cases.</p></motion.div>
      <motion.div {...view('about')} className={wrap}><h2 className={h2}>About the project</h2><p className="max-w-2xl text-slate-600">An educational machine learning demonstration of cardiovascular outcome classification.</p>
        <h2 className={`${h2} mt-10`}>Technical stack</h2><ul className="flex flex-wrap gap-2">{stack.map(t => <li key={t} className="rounded-full border border-slate-300 px-4 py-1">{t}</li>)}</ul>
        <h2 className={`${h2} mt-10`}>Privacy and disclaimer</h2><p className="max-w-2xl text-slate-600">The app does not save or log your inputs. It does not diagnose conditions or give medical advice.</p></motion.div>
    </main>
    <footer className="bg-[#0b2545] py-8 text-center text-sm text-white">CardioLens, an educational demonstration</footer>
    <div role="status" className="fixed bottom-5 right-5 z-30"><AnimatePresence>{msg && <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl bg-slate-900 px-4 py-3 text-sm text-white">{msg}</motion.p>}</AnimatePresence></div>
  </MotionConfig>)
}
