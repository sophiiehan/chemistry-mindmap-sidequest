import 'dotenv/config'
import path from 'path'
import { PrismaClient } from '../app/generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import elements from './elements.json'

const rawUrl = process.env.DATABASE_URL!.replace('file:', '')
const dbPath = path.resolve(__dirname, '..', rawUrl)
const adapter = new PrismaBetterSqlite3({ url: dbPath })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding elements...')
  for (const el of elements) {
    await prisma.element.upsert({
      where: { id: el.id },
      update: { commonUses: el.commonUses },
      create: {
        id: el.id,
        symbol: el.symbol,
        name: el.name,
        atomicNumber: el.atomicNumber,
        atomicMass: el.atomicMass,
        category: el.category,
        group: el.group ?? null,
        period: el.period,
        electronConfig: el.electronConfig,
        boilingPoint: el.boilingPoint ?? null,
        meltingPoint: el.meltingPoint ?? null,
        density: el.density ?? null,
        discoveredBy: el.discoveredBy ?? null,
        discoveryYear: el.discoveryYear ?? null,
        commonUses: el.commonUses,
        funFactSeed: el.funFactSeed,
      },
    })
  }
  console.log(`Seeded ${elements.length} elements.`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
