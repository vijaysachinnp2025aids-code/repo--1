const request = require('supertest')
const app = require('../app')

describe('student API', () => {
  test('returns all students', async () => {
    const response = await request(app).get('/getStudents')

    expect(response.statusCode).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data).toHaveLength(4)
  })

  test('returns a student by ID', async () => {
    const response = await request(app).get('/getStudents/2')

    expect(response.statusCode).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data).toEqual({
      id: 2,
      name: 'test_user2',
      dept: 'AIDS',
    })
  })

  test('returns a client error for an unknown student ID', async () => {
    const response = await request(app).get('/getStudents/999')

    expect(response.statusCode).toBe(400)
    expect(response.body).toEqual({
      success: false,
      message: 'Student not found',
    })
  })
})
