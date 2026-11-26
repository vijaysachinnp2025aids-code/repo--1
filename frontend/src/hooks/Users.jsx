import { useEffect, useState } from 'react'
import axios from 'axios'

const USERS_URL = 'https://jsonplaceholder.typicode.com/users'

const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const getUsers = async () => {
      try {
        const response = await axios.get(USERS_URL, { signal: controller.signal })
        const data = response.data
        if (!Array.isArray(data)) {
          throw new Error('The users response was not a list.')
        }

        setUsers(data)
      } catch (fetchError) {
        if (controller.signal.aborted) {
          return
        }

        setError(fetchError instanceof Error ? fetchError.message : 'Unknown error')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    getUsers()
    return () => controller.abort()
  }, [])

  return (
    <section className="users-section" aria-labelledby="users-title">
      <h2 id="users-title">Users</h2>
      {loading && <p>Loading users...</p>}
      {error && <p role="alert">Could not load users: {error}</p>}
      {!loading && !error && users.length === 0 && <p>No users found.</p>}
      {!loading && !error && users.length > 0 && (
        <div className="users-table-wrap">
          <table className="users-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default Users
