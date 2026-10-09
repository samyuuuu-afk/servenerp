export interface AcademicPeriod {
  academicYear: string
  term: string
}

export function getAcademicPeriod(date = new Date()): AcademicPeriod {
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth() + 1
  const startYear = month >= 6 ? year : year - 1
  const term = month >= 6 && month <= 11 ? '1' : '2'

  return {
    academicYear: `${startYear}-${startYear + 1}`,
    term,
  }
}
