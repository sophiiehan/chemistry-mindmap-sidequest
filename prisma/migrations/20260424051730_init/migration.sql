-- CreateTable
CREATE TABLE "Element" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "symbol" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "atomicNumber" INTEGER NOT NULL,
    "atomicMass" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "group" INTEGER,
    "period" INTEGER NOT NULL,
    "electronConfig" TEXT NOT NULL,
    "boilingPoint" TEXT,
    "meltingPoint" TEXT,
    "density" TEXT,
    "discoveredBy" TEXT,
    "discoveryYear" TEXT,
    "commonUses" TEXT NOT NULL,
    "funFactSeed" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "UserElementData" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "elementId" INTEGER NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "UserElementData_elementId_fkey" FOREIGN KEY ("elementId") REFERENCES "Element" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Fact" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "elementId" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Fact_elementId_fkey" FOREIGN KEY ("elementId") REFERENCES "Element" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Connection" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "elementAId" INTEGER NOT NULL,
    "elementBId" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Connection_elementAId_fkey" FOREIGN KEY ("elementAId") REFERENCES "Element" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Connection_elementBId_fkey" FOREIGN KEY ("elementBId") REFERENCES "Element" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Element_symbol_key" ON "Element"("symbol");

-- CreateIndex
CREATE UNIQUE INDEX "Element_atomicNumber_key" ON "Element"("atomicNumber");

-- CreateIndex
CREATE UNIQUE INDEX "UserElementData_elementId_key" ON "UserElementData"("elementId");
