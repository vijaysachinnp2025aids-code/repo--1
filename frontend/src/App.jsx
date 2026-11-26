import Students from './components/Students.jsx'
import Count from './hooks/count.jsx'
import Users from './hooks/Users.jsx'
import './App.css'

const App = () => {
  const name = 'John Doe'

  return (
    <>
      <div>App</div>
      <h1>this is my name {name}</h1>
      <Students name={name} age={20} />
     
      <div className="button-stack">
        <button className="button button--delete" type="button">Delete</button>
        <button className="button button--outline" type="button">Outline</button>
        <button className="button button--secondary" type="button">Secondary</button>
        <button className="button button--default" type="button">Default</button>
        <button className="button button--ghost" type="button">Ghost</button>
      </div>
      <Count />
      <Users />
      <h1>this is {name}</h1>
      <Students name="user" age={20} />
    </>
  )
}

export default App
