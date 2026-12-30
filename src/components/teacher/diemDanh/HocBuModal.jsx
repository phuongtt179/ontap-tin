// Thêm 1 em lớp khác đến học bù: tìm tên → chọn buổi vắng được bù (để trống nếu chưa rõ) → lưu.
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import KhungModal, { Nut, O, O_NHAP } from '../../ui/KhungModal'
import { layEmCoTheBu, layBuoiVangChuaBu, themHocBu } from '../../../data/diemDanhLop'
import { ngayKemThu, loiDeHieu } from '../../../domain/diemDanhLop'
import { coChua } from '../../../domain/ten'

export default function HocBuModal({ lop, ngay, onDong, onXong }) {
  const [cacEm, setCacEm] = useState(null)
  const [tim, setTim] = useState('')
  const [em, setEm] = useState(null)
  const [vang, setVang] = useState(null)
  const [buCho, setBuCho] = useState('')
  const [ghiChu, setGhiChu] = useState('')
  const [dangLuu, setDangLuu] = useState(false)

  useEffect(() => {
    layEmCoTheBu(lop.id).then(({ data, error }) => { if (error) toast.error(loiDeHieu(error)); setCacEm(data || []) })
  }, [lop.id])

  async function chon(e) {
    setEm(e); setVang(null); setBuCho('')
    const { data, error } = await layBuoiVangChuaBu(lop.id, e.hoc_sinh_id, e.lop_goc_id)
    if (error) toast.error(loiDeHieu(error))
    setVang(data || [])
    setBuCho(data?.[0]?.ngay || '')
  }

  async function luu() {
    setDangLuu(true)
    const { error } = await themHocBu({ lopId: lop.id, ngay, emId: em.hoc_sinh_id, lopGocId: em.lop_goc_id, buChoNgay: buCho, ghiChu })
    setDangLuu(false)
    if (error) { toast.error(loiDeHieu(error)); return }
    toast.success(`Đã ghi ${em.ten} học bù`)
    onXong()
  }

  const thay = tim.trim().length >= 2 ? (cacEm || []).filter(e => coChua(e.ten, tim)).slice(0, 30) : []
  return (
    <KhungModal tieuDe="Thêm em học bù" phu={`Lớp ${lop.ten} · ${ngayKemThu(ngay)}`} onDong={onDong}
      chan={<><Nut kieu="phu" onClick={onDong}>Huỷ</Nut><Nut onClick={luu} dangChay={dangLuu} disabled={!em || !vang}>Lưu</Nut></>}>
      {!em ? (
        <>
          <O nhan="Tìm tên em" value={tim} onChange={e => setTim(e.target.value)} autoFocus placeholder="Gõ ít nhất 2 chữ, không cần dấu" />
          {cacEm === null ? <p className="text-sm text-gray-400">Đang tải danh sách…</p> : tim.trim().length >= 2 && !thay.length && <p className="text-sm text-gray-400">Không thấy em nào. Em có tên trong lớp này thì không cần ghi học bù.</p>}
          <ul className="divide-y divide-gray-100">
            {thay.map(e => (
              <li key={`${e.hoc_sinh_id}|${e.lop_goc_id}`}>
                <button type="button" onClick={() => chon(e)} className="w-full text-left py-2.5 px-2 hover:bg-indigo-50 rounded-lg text-sm">
                  <span className="font-medium text-gray-800">{e.ten}</span> <span className="text-gray-500">· lớp {e.lop_goc}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between bg-indigo-50 rounded-lg px-3 py-2 text-sm">
            <span><b>{em.ten}</b> · lớp {em.lop_goc}</span>
            <button type="button" onClick={() => setEm(null)} className="text-indigo-600 text-xs font-medium">Chọn em khác</button>
          </div>
          <O nhan="Bù cho buổi vắng nào" goiY="Buổi học bù tính cho lớp gốc của em, không thu thêm tiền.">
            <select value={buCho} onChange={e => setBuCho(e.target.value)} disabled={!vang} className={O_NHAP}>
              {(vang || []).map(v => <option key={v.ngay} value={v.ngay}>{ngayKemThu(v.ngay)}</option>)}
              <option value="">{vang === null ? 'Đang tải…' : vang.length ? 'Chưa rõ, để trống' : 'Không thấy buổi vắng nào, để trống'}</option>
            </select>
          </O>
          <O nhan="Ghi chú (không bắt buộc)" value={ghiChu} onChange={e => setGhiChu(e.target.value)} />
        </>
      )}
    </KhungModal>
  )
}
