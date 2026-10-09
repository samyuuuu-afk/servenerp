CREATE SEQUENCE "studentRegistrationNumberSeq";

SELECT setval(
  '"studentRegistrationNumberSeq"',
  COALESCE(MAX(CASE
    WHEN "registrationNumber" ~ '^[0-9]+$' THEN "registrationNumber"::integer
  END), 0) + 1,
  false
)
FROM "students";
