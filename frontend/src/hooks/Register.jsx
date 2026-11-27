import { useState } from 'react'

const fields = ['name', 'email', 'password']
const types = { name: 'text', email: 'email', password: 'password' }

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [submitted, setSubmitted] = useState(false)

  const handleChange = ({ target: { name, value } }) => {
    setForm((current) => ({ ...current, [name]: value }))
    setSubmitted(false)
  }

  return (
    <form onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}>
      <h2>Register form</h2>
      {fields.map((name) => (
        <label key={name} htmlFor={name}>
          {name[0].toUpperCase() + name.slice(1)}:
          <input
            id={name}
            type={types[name]}
            name={name}
            value={form[name]}
            onChange={handleChange}
            minLength={name === 'password' ? 8 : undefined}
            required
          />
        </label>
      ))}
      <button type="submit">Submit</button>
      <p role="status" aria-live="polite">
        {submitted ? 'Submitted (demo only; details are not saved).' : ''}
      </p>
    </form>
  )
}

export default Register
