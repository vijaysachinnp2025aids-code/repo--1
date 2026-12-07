import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import Chat from '../SocketDemo.jsx'
import Home from '../pages/Home.jsx'
import ProductDetail from '../pages/task.jsx'
import AiAssistant from './components/AiAssistant.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import './App.css'

function NotFound() {
  return (
    <main className="page-message">
      <h1>That page isn't here</h1>
      <Link to="/">Back to the shop</Link>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <SiteHeader />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products/:productId" element={<ProductDetail />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <AiAssistant />
    </BrowserRouter>
  )
}

export default App
