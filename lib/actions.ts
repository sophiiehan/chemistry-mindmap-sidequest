'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from './prisma'

export async function getElement(id: number) {
  return prisma.element.findUnique({
    where: { id },
    include: {
      userData: true,
      facts: { orderBy: { createdAt: 'desc' } },
      connectionsA: { include: { elementB: true } },
      connectionsB: { include: { elementA: true } },
    },
  })
}

export async function getAllElements() {
  return prisma.element.findMany({
    include: {
      userData: true,
      facts: { select: { id: true } },
      connectionsA: { select: { id: true } },
      connectionsB: { select: { id: true } },
    },
    orderBy: { atomicNumber: 'asc' },
  })
}

export async function addFact(elementId: number, body: string, source: string) {
  await prisma.fact.create({ data: { elementId, body, source } })
  revalidatePath('/')
}

export async function deleteFact(factId: number) {
  await prisma.fact.delete({ where: { id: factId } })
  revalidatePath('/')
}

export async function updateNotes(elementId: number, notes: string) {
  await prisma.userElementData.upsert({
    where: { elementId },
    create: { elementId, notes },
    update: { notes },
  })
  revalidatePath('/')
}

export async function addConnection(elementAId: number, elementBId: number, label: string) {
  const exists = await prisma.connection.findFirst({
    where: {
      OR: [
        { elementAId, elementBId },
        { elementAId: elementBId, elementBId: elementAId },
      ],
    },
  })
  if (!exists) {
    await prisma.connection.create({ data: { elementAId, elementBId, label } })
  }
  revalidatePath('/')
}

export async function deleteConnection(connectionId: number) {
  await prisma.connection.delete({ where: { id: connectionId } })
  revalidatePath('/')
}
