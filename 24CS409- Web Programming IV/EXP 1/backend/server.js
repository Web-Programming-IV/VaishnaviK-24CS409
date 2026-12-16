require('dotenv').config()
const mongoose = require('mongoose')
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const toolRoutes = require('./routes/toolRoutes')
const bookingRoutes = require('./routes/bookingRoutes')
const dashboardRoutes = require('./routes/dashboardRoutes')
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler')

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing in environment variables.')
  process.exit(1)
}

const app = express()

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((item) => item.trim())
  : []

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  })
)
app.use(express.json())

app.get('/api/health', (request, response) => {
  const dbConnected = mongoose.connection.readyState === 1
  response.json({
    status: 'GearShare backend is running',
    message: 'Connected to GearShare Express API & MongoDB',
    database: dbConnected ? 'Connected' : 'Disconnected',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/tools', toolRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api', dashboardRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`)))
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message)
    process.exit(1)
  })
