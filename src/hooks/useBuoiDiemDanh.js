// Trang Điểm danh: chọn lớp + ngày, đánh dấu, lưu, học bù. Đọc ghi qua data/diemDanhLop.js, quy tắc ở domain/diemDanhLop.js.
import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'
import { layLopDiemDanh, layBangDiemDanh, luuDiemDanh, xoaBuoiDiemDanh, layHocBuCuaBuoi, boHocBu } from '../data/diemDanhLop'
import { ngayVN, lopNenChon, dongDeDanhDau, doiDau, loiDeHieu } from '../domain/diemDanhLop'

/** trạng thái + thao tác của trang Điểm danh (1 lớp, 1 ngày) */
export function useBuoiDiemDanh() {
  const [ngay, setNgay] = useState(ngayVN)
  const [cacLop, setCacLop] = useState(null)      // null = đang tải
  const [lopId, setLopId] = useState('')
  const [dong, setDong] = useState([])
  const [hocBu, setHocBu] = useState([])
  const [daLuu, setDaLuu] = useState(false)
  const [doi, setDoi] = useState(false)           // có thay đổi chưa lưu
  const [dangTai, setDangTai] = useState(false)
  const [dangLuu, setDangLuu] = useState(false)
  const lanTai = useRef(0)                        // bỏ kết quả về trễ khi đã đổi lớp / ngày

  const taiLop = useCallback(async (n) => {
    const { data, error } = await layLopDiemDanh(n)
    if (error) toast.error(loiDeHieu(error))
    else setCacLop(data)
  }, [])

  const taiBuoi = useCallback(async (lop, n) => {
    const lan = ++lanTai.current
    setDong([]); setHocBu([]); setDoi(false); setDaLuu(false)
    if (!lop) { setDangTai(false); return }
    setDangTai(true)
    const [a, b] = await Promise.all([layBangDiemDanh(lop, n), layHocBuCuaBuoi(lop, n)])
    if (lan !== lanTai.current) return
    setDangTai(false)
    if (a.error || b.error) { toast.error(loiDeHieu(a.error || b.error)); return }
    setDaLuu(a.data.some(d => d.trang_thai))
    setDong(dongDeDanhDau(a.data))
    setHocBu(b.data)
  }, [])

  useEffect(() => {
    const n = ngayVN()
    layLopDiemDanh(n).then(({ data, error }) => {
      if (error) toast.error(loiDeHieu(error))
      const l = lopNenChon(data || [], n)
      setCacLop(data || []); setLopId(l); taiBuoi(l, n)
    })
  }, [taiBuoi])

  const boThayDoi = () => !doi || window.confirm('Buổi này chưa lưu. Bỏ các thay đổi?')
  function chonLop(id) { if (boThayDoi()) { setLopId(id); taiBuoi(id, ngay) } }
  function chonNgay(n) { if (n && boThayDoi()) { setNgay(n); taiLop(n); taiBuoi(lopId, n) } }
  function bam(emId) { setDoi(true); setDong(ds => ds.map(d => d.hoc_sinh_id === emId ? doiDau(d) : d)) }
  function ghiChuEm(emId, ghi_chu) { setDoi(true); setDong(ds => ds.map(d => d.hoc_sinh_id === emId ? { ...d, ghi_chu } : d)) }

  async function luu() {
    setDangLuu(true)
    const { error } = await luuDiemDanh(lopId, ngay, dong.map(d => ({ id: d.hoc_sinh_id, tt: d.tt, ghi_chu: d.ghi_chu })))
    setDangLuu(false)
    if (error) { toast.error(loiDeHieu(error)); return }
    toast.success('Đã lưu điểm danh')
    setDoi(false); setDaLuu(true); taiLop(ngay)
  }

  async function xoa() {
    setDangLuu(true)
    const { error } = await xoaBuoiDiemDanh(lopId, ngay)
    setDangLuu(false)
    if (error) { toast.error(loiDeHieu(error)); return }
    toast.success('Đã xoá điểm danh buổi này')
    taiLop(ngay); taiBuoi(lopId, ngay)
  }

  async function taiHocBu() {
    const { data, error } = await layHocBuCuaBuoi(lopId, ngay)
    if (error) toast.error(loiDeHieu(error)); else setHocBu(data)
  }
  async function boBu(id) {
    const { error } = await boHocBu(id)
    if (error) toast.error(loiDeHieu(error)); else { toast.success('Đã bỏ lượt học bù'); taiHocBu() }
  }

  return { ngay, chonNgay, cacLop, lopId, chonLop, lop: cacLop?.find(l => l.id === lopId), dong, bam, ghiChuEm, hocBu, taiHocBu, boBu, daLuu, doi, dangTai, dangLuu, luu, xoa }
}
