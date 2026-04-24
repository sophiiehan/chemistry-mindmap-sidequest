import { getAllElements } from '@/lib/actions'
import PeriodicTableApp from '@/components/PeriodicTableApp'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const elements = await getAllElements()
  return <PeriodicTableApp elements={elements} />
}
