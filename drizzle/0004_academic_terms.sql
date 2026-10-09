CREATE TABLE "academicTerms" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "academicYear" text NOT NULL,
  "term" text NOT NULL,
  "createdAt" timestamp DEFAULT now()
);

CREATE UNIQUE INDEX "academic_terms_year_term_unique"
  ON "academicTerms" ("academicYear", "term");

INSERT INTO "academicTerms" ("academicYear", "term")
SELECT DISTINCT "academicYear", "term"
FROM "studentIepRecords"
ON CONFLICT ("academicYear", "term") DO NOTHING;
