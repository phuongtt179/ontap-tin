// Trang Chấm bài: bài nào trùng tệp với bạn khác. Tính dấu cho tệp mới (tải tệp về máy giáo viên, chạy nền), lưu lại
// để lần sau khỏi tải, mỗi lần mở bù thêm một ít bài cũ cùng khoá. Chưa có bảng / lỗi mạng → không báo gì, trang vẫn chấm bình thường.
import { useEffect, useMemo, useState } from 'react'
import { layBaiThieuDauTep, luuDauTep, timBaiTrung } from '../data/dauTep'
import { tinhDauTep } from '../utils/dauTep'

const MOI_LUOT = 120   // số tệp tối đa tính mỗi lần mở bài (tệp Scratch trung bình ~170 KB)
const SONG_SONG = 6

/** bài nào trong `subs` trùng tệp với bạn khác → { trung: { submission_id: {...} }, dangSo } */
export function useBaiTrung(subs, grade) {
  const [trung, setTrung] = useState({})   // submission_id → { kieu, ti_le, ten_ban, ten_bai, luc }
  const [dangSo, setDangSo] = useState(false)
  // chỉ chạy lại khi danh sách bài / tệp đổi, không phải mỗi lần giáo viên chốt mức
  const khoa = useMemo(() => (subs || []).filter(s => s.file_url).map(s => s.id + '|' + s.file_url).sort().join(','), [subs])

  useEffect(() => {
    let huy = false
    setTrung({})
    if (!khoa) { setDangSo(false); return }
    const ids = khoa.split(',').map(k => k.split('|')[0])

    async function hienTrung() {
      const { data } = await timBaiTrung(ids)
      if (!huy && data) setTrung(Object.fromEntries(data.map(t => [t.submission_id, t])))
    }
    async function chay() {
      setDangSo(true)
      const { data: thieu, error } = await layBaiThieuDauTep(ids, grade, MOI_LUOT)
      if (huy || error) return
      await hienTrung()
      for (let i = 0; i < thieu.length && !huy; i += SONG_SONG) {
        const kq = await Promise.allSettled(thieu.slice(i, i + SONG_SONG).map(tinhDauTep))
        const dong = kq.filter(k => k.status === 'fulfilled').map(k => k.value)
        if (dong.length) await luuDauTep(dong)
      }
      if (!huy && thieu.length) await hienTrung()
    }
    chay().catch(() => {}).finally(() => { if (!huy) setDangSo(false) })
    return () => { huy = true }
  }, [khoa, grade])

  return { trung, dangSo }
}
