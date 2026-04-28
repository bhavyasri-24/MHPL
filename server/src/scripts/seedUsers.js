const mongoose = require('mongoose')
const { seedUsersFromFile } = require('../services/seedService')

function getArgValue(flag) {
  const flagIndex = process.argv.findIndex((arg) => arg === flag)
  return flagIndex >= 0 ? process.argv[flagIndex + 1] : null
}

async function run() {
  const file = getArgValue('--file') || 'src/scripts/sample-users.json'

  await seedUsersFromFile(file)
  console.log(`Seeded users from ${file}.`)
  await mongoose.connection.close()
}

run().catch(async (error) => {
  console.error('User seed failed', error)
  await mongoose.connection.close()
  process.exit(1)
})
