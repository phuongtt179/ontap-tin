// Trang Điểm danh: giáo viên thấy mọi lớp, trợ giảng thấy lớp được giao. 2 tab: buổi học, bảng tháng.
import { useState } from 'react'
import { DayTab } from '../../components/ui/KhungModal'
import BuoiHoc from '../../components/teacher/diemDanh/BuoiHoc'
import ThongKeThang from '../../components/teacher/diemDanh/ThongKeThang'
import { useBuoiDiemDanh } from '../../hooks/useBuoiDiemDanh'

export default function AttendancePage() {
  const [tab, setTab] = useState('buoi')
  const h = useBuoiDiemDanh()
  return (
    <div className="p-4 md:p-8 max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-800">Điểm danh</h1>
      <p className="text-gray-400 text-sm mt-0.5 mb-4">Bấm vào tên em vắng, rồi bấm Lưu</p>
      <DayTab ds={[['buoi', 'Buổi học'], ['thang', 'Cả tháng']]} chon={tab} onChon={setTab} />
      {tab === 'buoi' ? <BuoiHoc h={h} /> : <ThongKeThang cacLop={h.cacLop || []} lopBanDau={h.lopId} />}
    </div>
  )
}
