import { useState } from 'react'
import AgentLoader from './components/AgentLoader'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Experience from './components/Experience'
import ProjectsGrid from './components/ProjectsGrid'
import Skills from './components/Skills'
import Contact from './components/Contact'
import { projects } from './data/projects'

export default function App() {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="relative min-h-screen bg-paper text-ink selection:bg-gold/25 selection:text-gold-light bg-grid-pattern overflow-x-clip">
      {!loaded && <AgentLoader onComplete={() => setLoaded(true)} />}
      <div inert={!loaded} aria-hidden={!loaded || undefined}>
        <Navbar />
        <main>
          <Hero />
          <About />
          <Experience />
          <ProjectsGrid projects={projects} />
          <Skills />
          <Contact />
        </main>
      </div>
    </div>
  )
}
