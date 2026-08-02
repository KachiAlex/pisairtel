import bcrypt from 'bcryptjs'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { createInterface } from 'readline'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ENV_FILE = join(__dirname, '..', '.env')

const rl = createInterface({ input: process.stdin, output: process.stdout })

function ask(prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve))
}

async function main() {
  console.log('\n--- Pisairtel Admin Password Setup ---\n')
  const password = await ask('Enter admin password: ')
  if (!password || password.length < 4) {
    console.error('Password must be at least 4 characters.')
    process.exit(1)
  }
  const hash = bcrypt.hashSync(password, 10)
  let envContent = ''
  if (existsSync(ENV_FILE)) {
    envContent = readFileSync(ENV_FILE, 'utf-8')
    envContent = envContent.replace(/^ADMIN_PASSWORD_HASH=.*$/m, '')
  }
  envContent = envContent.trim() + `\nADMIN_PASSWORD_HASH=${hash}\nJWT_SECRET=pisairtel-$(Date.now()).toString(36)\n`
  writeFileSync(ENV_FILE, envContent.trim() + '\n')
  console.log('\nPassword hashed and saved to .env')
  rl.close()
}

main()
