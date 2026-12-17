import { STATUS_LABEL } from '../lib/batches.ts'
import type { Status } from '../types.ts'

export default function StatusBadge({ status }: { status: Status }) {
  return <span className={`status status-${status}`}>{STATUS_LABEL[status]}</span>
}
