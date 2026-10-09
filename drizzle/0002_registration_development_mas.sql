WITH registration_base AS (
  SELECT GREATEST(
    COUNT(*) FILTER (WHERE "registrationNumber" ~ '^[0-9]+$'),
    COALESCE(MAX(CASE
      WHEN "registrationNumber" ~ '^[0-9]+$' THEN "registrationNumber"::integer
    END), 0)
  ) AS value
  FROM "students"
),
unregistered_students AS (
  SELECT
    student."id",
    registration_base.value + ROW_NUMBER() OVER (ORDER BY student."createdAt", student."id") AS next_number
  FROM "students" AS student
  CROSS JOIN registration_base
  WHERE student."registrationNumber" IS NULL
)
UPDATE "students" AS student
SET "registrationNumber" = CASE
  WHEN unregistered_students.next_number < 1000
    THEN LPAD(unregistered_students.next_number::text, 3, '0')
  ELSE unregistered_students.next_number::text
END
FROM unregistered_students
WHERE student."id" = unregistered_students."id";

CREATE TABLE "masQuestions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "code" text NOT NULL UNIQUE,
  "label" text NOT NULL,
  "sortOrder" integer NOT NULL DEFAULT 0,
  "active" boolean NOT NULL DEFAULT true,
  "createdAt" timestamp DEFAULT now(),
  "updatedAt" timestamp DEFAULT now()
);

UPDATE "students" AS record
SET "printSections" = (
  SELECT COALESCE(jsonb_agg(section ORDER BY first_order), '[]'::jsonb)
  FROM (
    SELECT section, MIN(first_order) AS first_order
    FROM (
      SELECT
        CASE WHEN value = 'A4' THEN 'P5' ELSE value END AS section,
        ordinality::numeric AS first_order
      FROM jsonb_array_elements_text(COALESCE(record."printSections", '[]'::jsonb))
        WITH ORDINALITY AS old_sections(value, ordinality)
      UNION ALL
      SELECT 'P5', ordinality::numeric + 0.5
      FROM jsonb_array_elements_text(COALESCE(record."printSections", '[]'::jsonb))
        WITH ORDINALITY AS old_sections(value, ordinality)
      WHERE value IN ('A4', 'P2')
    ) AS candidates
    GROUP BY section
  ) AS normalized_sections
);

UPDATE "donors" AS record
SET "printSections" = (
  SELECT COALESCE(jsonb_agg(section ORDER BY first_order), '[]'::jsonb)
  FROM (
    SELECT section, MIN(first_order) AS first_order
    FROM (
      SELECT
        CASE WHEN value = 'A4' THEN 'P5' ELSE value END AS section,
        ordinality::numeric AS first_order
      FROM jsonb_array_elements_text(COALESCE(record."printSections", '[]'::jsonb))
        WITH ORDINALITY AS old_sections(value, ordinality)
      UNION ALL
      SELECT 'P5', ordinality::numeric + 0.5
      FROM jsonb_array_elements_text(COALESCE(record."printSections", '[]'::jsonb))
        WITH ORDINALITY AS old_sections(value, ordinality)
      WHERE value IN ('A4', 'P2')
    ) AS candidates
    GROUP BY section
  ) AS normalized_sections
);
