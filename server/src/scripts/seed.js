const mongoose = require('mongoose')
const { seedCoreData } = require('../services/seedService')

async function run() {
  await seedCoreData()
  console.log('Seeded teams, players, and auction state.')
  await mongoose.connection.close()
}

run().catch(async (error) => {
  console.error('Seed failed', error)
  await mongoose.connection.close()
  process.exit(1)
})
