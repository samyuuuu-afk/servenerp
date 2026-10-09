import { notFound } from 'next/navigation'
import { getDonorForPrint } from '@/app/actions/donors'
import PrintSelectionEditor from '@/components/donors/print-selection-editor'

export default async function DonorPrintSelectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const donor = await getDonorForPrint(id)
  if (!donor) notFound()

  return <PrintSelectionEditor donor={donor} />
}
