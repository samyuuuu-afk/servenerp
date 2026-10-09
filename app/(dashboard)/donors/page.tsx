import { getDonorsForList, getStudentOptions } from '@/app/actions/donors'
import DonorsTable from '@/components/donors/donors-table'

export default async function DonorsPage() {
  const [donors, studentOptions] = await Promise.all([getDonorsForList(), getStudentOptions()])

  const totalAmount = donors.reduce((sum, d) => sum + (parseFloat(String(d.amount)) || 0), 0)

  return (
    <div>
      <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
        Donors
      </div>
      <h1 className="mb-1 text-[28px]">Donor Records</h1>
      <p className="mb-7 text-sm text-muted-foreground">
        Track contributions to the school — donors, amounts, and what each gift supported.
      </p>

      <div className="mb-8 flex flex-wrap gap-[18px]">
        <div className="relative min-w-[210px] flex-1 overflow-hidden rounded-[14px] border border-border bg-card px-6 py-[22px] shadow-sm">
          <div className="absolute top-0 left-0 h-full w-[5px] bg-[var(--blue)]" />
          <div className="text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase">
            Total Donors
          </div>
          <div className="font-display mt-1.5 text-[42px] leading-none font-bold">{donors.length}</div>
          <div className="mt-2 text-[12.5px] text-muted-foreground">Recorded contributors</div>
        </div>
        <div className="relative min-w-[210px] flex-1 overflow-hidden rounded-[14px] border border-border bg-card px-6 py-[22px] shadow-sm">
          <div className="absolute top-0 left-0 h-full w-[5px] bg-[var(--teal)]" />
          <div className="text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase">
            Total Raised
          </div>
          <div className="font-display mt-1.5 text-[42px] leading-none font-bold">
            ₹{totalAmount.toLocaleString('en-IN')}
          </div>
          <div className="mt-2 text-[12.5px] text-muted-foreground">Across all recorded donations</div>
        </div>
      </div>

      <DonorsTable initialDonors={donors} studentOptions={studentOptions} />
    </div>
  )
}
