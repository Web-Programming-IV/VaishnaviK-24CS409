require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('./models/User')
const Tool = require('./models/Tool')
const Booking = require('./models/Booking')

/**
 * Development seed script to safely clean legacy test data and populate
 * sample Seller, Buyer, and GearShare tool listings in MongoDB.
 */
async function seedDatabase() {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Connected to MongoDB for seeding...')

  // Safely remove any legacy plain-text test accounts or schema-mismatched tools
  const allUsers = await User.find().select('+password')
  const legacyUsers = allUsers.filter((u) => !u.password || !u.password.startsWith('$2'))
  if (legacyUsers.length > 0) {
    await User.deleteMany({ _id: { $in: legacyUsers.map((u) => u._id) } })
    console.log(`Removed ${legacyUsers.length} legacy non-bcrypt user(s).`)
  }

  const rawTools = await mongoose.connection.db.collection('tools').find({}).toArray()
  const legacyTools = rawTools.filter((t) => t.rentalPrice === undefined || !t.sellerId)
  if (legacyTools.length > 0) {
    await mongoose.connection.db
      .collection('tools')
      .deleteMany({ _id: { $in: legacyTools.map((t) => t._id) } })
    console.log(`Removed ${legacyTools.length} legacy schema-mismatched tool(s).`)
  }

  const hashedPassword = await bcrypt.hash('Password@123', 10)

  let seller = await User.findOne({ email: 'seller@gearshare.in' })
  if (!seller) {
    seller = await User.create({
      fullName: 'Karthik Rajan',
      email: 'seller@gearshare.in',
      password: hashedPassword,
      mobileNumber: '9876543210',
      role: 'Seller',
      address: 'RS Puram, Coimbatore',
      location: 'Coimbatore',
    })
  }

  let buyer = await User.findOne({ email: 'buyer@gearshare.in' })
  if (!buyer) {
    buyer = await User.create({
      fullName: 'Arun Kumar',
      email: 'buyer@gearshare.in',
      password: hashedPassword,
      mobileNumber: '9123456780',
      role: 'Buyer',
      address: 'Gandhipuram, Coimbatore',
      location: 'Coimbatore',
    })
  }

  const sampleTools = [
    {
      name: 'Electric Drill',
      description: 'Cordless hammer drill with variable speed control for wood, masonry, and metal.',
      category: 'Power Tools',
      rentalPrice: 250,
      location: 'Coimbatore',
      imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80',
      availability: 'Available',
      sellerId: seller._id,
    },
    {
      name: 'Lawn Mower',
      description: 'Electric rotary lawn mower with adjustable cutting height and grass collection box.',
      category: 'Gardening',
      rentalPrice: 450,
      location: 'Chennai',
      imageUrl: 'https://gogogarden.dk/images/blog/hvornaar-maa-man-slaa-graes-alt-om-regler-og-hensyn-til-din-graesplaene-og-naboerne-wide.png',
      availability: 'Available',
      sellerId: seller._id,
    },
    {
      name: 'Power Saw',
      description: 'Heavy-duty circular power saw with 185mm blade for accurate timber cutting.',
      category: 'Power Tools',
      rentalPrice: 350,
      location: 'Tiruppur',
      imageUrl: 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=700&q=80',
      availability: 'Available',
      sellerId: seller._id,
    },
    {
      name: 'Cleaning Machine',
      description: 'High-pressure washer ideal for driveways, patios, vehicles, and exterior surfaces.',
      category: 'Cleaning',
      rentalPrice: 300,
      location: 'Erode',
      imageUrl: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=700&q=80',
      availability: 'Limited',
      sellerId: seller._id,
    },
  ]

  for (const item of sampleTools) {
    const exists = await Tool.findOne({ name: item.name, sellerId: seller._id })
    if (!exists) {
      await Tool.create(item)
    }
  }

  const drill = await Tool.findOne({ name: 'Electric Drill', sellerId: seller._id })
  const existingBooking = await Booking.findOne({ toolId: drill._id, buyerId: buyer._id })
  if (!existingBooking && drill) {
    const start = new Date('2026-12-26T00:00:00.000Z')
    const end = new Date('2026-12-28T00:00:00.000Z')
    await Booking.create({
      toolId: drill._id,
      buyerId: buyer._id,
      sellerId: seller._id,
      startDate: start,
      endDate: end,
      numberOfDays: 2,
      totalAmount: 2 * drill.rentalPrice,
      bookingStatus: 'Booking Requested',
    })
  }

  console.log('Seed completed. Sample credentials: seller@gearshare.in / buyer@gearshare.in (Password@123)')
  await mongoose.disconnect()
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
