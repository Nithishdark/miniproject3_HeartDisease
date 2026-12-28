import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
class Boundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? <div role="alert" className="p-10 text-center"><p>Something broke while showing this page.</p><button className="btn primary mt-4" onClick={() => location.reload()}>Reload</button></div> : this.props.children
  }
}
createRoot(document.getElementById('root')).render(<Boundary><App /></Boundary>)
