ALTER TABLE "studentAttendance" ADD COLUMN "academicYear" text;
ALTER TABLE "studentAttendance" ADD COLUMN "term" text;
UPDATE "studentAttendance"
SET
  "academicYear" = CASE
    WHEN EXTRACT(MONTH FROM "attendanceDate") >= 6
      THEN EXTRACT(YEAR FROM "attendanceDate")::int::text || '-' || (EXTRACT(YEAR FROM "attendanceDate")::int + 1)::text
    ELSE (EXTRACT(YEAR FROM "attendanceDate")::int - 1)::text || '-' || EXTRACT(YEAR FROM "attendanceDate")::int::text
  END,
  "term" = CASE WHEN EXTRACT(MONTH FROM "attendanceDate") BETWEEN 6 AND 11 THEN '1' ELSE '2' END;
ALTER TABLE "studentAttendance" ALTER COLUMN "academicYear" SET NOT NULL;
ALTER TABLE "studentAttendance" ALTER COLUMN "term" SET NOT NULL;

ALTER TABLE "teacherAttendance" ADD COLUMN "academicYear" text;
ALTER TABLE "teacherAttendance" ADD COLUMN "term" text;
UPDATE "teacherAttendance"
SET
  "academicYear" = CASE
    WHEN EXTRACT(MONTH FROM "attendanceDate") >= 6
      THEN EXTRACT(YEAR FROM "attendanceDate")::int::text || '-' || (EXTRACT(YEAR FROM "attendanceDate")::int + 1)::text
    ELSE (EXTRACT(YEAR FROM "attendanceDate")::int - 1)::text || '-' || EXTRACT(YEAR FROM "attendanceDate")::int::text
  END,
  "term" = CASE WHEN EXTRACT(MONTH FROM "attendanceDate") BETWEEN 6 AND 11 THEN '1' ELSE '2' END;
ALTER TABLE "teacherAttendance" ALTER COLUMN "academicYear" SET NOT NULL;
ALTER TABLE "teacherAttendance" ALTER COLUMN "term" SET NOT NULL;

ALTER TABLE "donors" ADD COLUMN "pan" text;
ALTER TABLE "donors" ADD COLUMN "transactionId" text;

CREATE TABLE "studentIepRecords" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "studentId" uuid NOT NULL,
  "academicYear" text NOT NULL,
  "term" text NOT NULL,
  "formData" jsonb DEFAULT '{}'::jsonb,
  "createdAt" timestamp DEFAULT now(),
  "updatedAt" timestamp DEFAULT now()
);
CREATE UNIQUE INDEX "student_iep_period_unique" ON "studentIepRecords" ("studentId", "academicYear", "term");

CREATE TABLE "mdpsDomains" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "code" text NOT NULL UNIQUE,
  "label" text NOT NULL,
  "sortOrder" integer NOT NULL DEFAULT 0,
  "createdAt" timestamp DEFAULT now(),
  "updatedAt" timestamp DEFAULT now()
);

CREATE TABLE "mdpsDomainItems" (
  "id" text PRIMARY KEY NOT NULL,
  "domainCode" text NOT NULL REFERENCES "mdpsDomains"("code") ON DELETE CASCADE,
  "label" text NOT NULL,
  "sortOrder" integer NOT NULL DEFAULT 0,
  "createdAt" timestamp DEFAULT now(),
  "updatedAt" timestamp DEFAULT now()
);

UPDATE "students"
SET "printSections" = (
  SELECT COALESCE(jsonb_agg(section ORDER BY first_order), '[]'::jsonb)
  FROM (
    SELECT
      CASE WHEN value = 'A4' THEN 'P2' ELSE value END AS section,
      MIN(ordinality) AS first_order
    FROM jsonb_array_elements_text(COALESCE("printSections", '[]'::jsonb)) WITH ORDINALITY AS old_sections(value, ordinality)
    GROUP BY 1
  ) AS normalized_sections
);
UPDATE "donors"
SET "printSections" = (
  SELECT COALESCE(jsonb_agg(section ORDER BY first_order), '[]'::jsonb)
  FROM (
    SELECT
      CASE WHEN value = 'A4' THEN 'P2' ELSE value END AS section,
      MIN(ordinality) AS first_order
    FROM jsonb_array_elements_text(COALESCE("printSections", '[]'::jsonb)) WITH ORDINALITY AS old_sections(value, ordinality)
    GROUP BY 1
  ) AS normalized_sections
);
