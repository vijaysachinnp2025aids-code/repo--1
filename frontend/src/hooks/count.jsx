import { useEffect, useState } from 'react'

const Count = () => {
  const [count, setCount] = useState(0)
  useEffect(() => {
    console.log('Count changed:', count)

  }, [count])

  return (
    <div className="counter-panel">
      <h2 className="counter-value">Count: {count}</h2>
      <div className="button-stack">
        <button
          className="button button--default"
          type="button"
          onClick={() => setCount((current) => current + 1)}
        >
          Count
        </button>
        <button
          className="button button--secondary"
          type="button"
          onClick={() => setCount(0)}
        >
          Reset
        </button>
      </div>
    </div>
  )
}

export default Count
