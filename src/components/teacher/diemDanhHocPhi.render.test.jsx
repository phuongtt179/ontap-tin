// Dựng thử các phần điểm danh, học phí, lớp, lương — không gọi DB khi dựng.
import { describe, it, expect, vi } from 'vitest'
import { renderToString } from 'react-dom/server'

vi.mock('../../lib/supabase', () => ({ supabase: { from: () => { throw new Error('không gọi DB khi dựng thử') }, rpc: () => { throw new Error('không gọi DB khi dựng thử') } } }))
import BuoiHoc from './diemDanh/BuoiHoc'
import HocBuModal from './diemDanh/HocBuModal'
import { BangThang } from './diemDanh/ThongKeThang'
import TabThuTheoLop, { BangThuPhi } from './hocPhi/TabThuTheoLop'
import TabHocPhiCuaEm from './hocPhi/TabHocPhiCuaEm'
import { MemoryRouter } from 'react-router-dom'
import TabTongQuan from './hocPhi/TabTongQuan'
import TabConNo from './hocPhi/TabConNo'
import TabDoanhThu, { BangDoanhThu } from './hocPhi/TabDoanhThu'
import DongTienModal from './hocPhi/DongTienModal'
import LopModal from './lopThuPhi/LopModal'
import EmModal from './lopThuPhi/EmModal'
import ChuyenLopModal from './lopThuPhi/ChuyenLopModal'
import NguoiDayModal from './luong/NguoiDayModal'
import LuoiBuoiDay from './luong/LuoiBuoiDay'
import BangTraLuong from './luong/BangTraLuong'
import AttendancePage from '../../pages/teacher/AttendancePage'
import HocPhiPage from '../../pages/teacher/HocPhiPage'
import LopThuPhiPage, { TheEm } from '../../pages/teacher/LopThuPhiPage'
import LuongPage from '../../pages/teacher/LuongPage'
import { dongDeDanhDau, bangThang } from '../../domain/diemDanhLop'
import { bangLuong } from '../../domain/hocPhi'

const khong = () => {}
const dung = x => renderToString(x).replace(/<!-- -->/g, '')
const lop = { id: 'a', ten: 'Lớp A', mon: 'Python', lich: '7-cn', lich_thu: [6, 7], hoc_phi: 500000, trang_thai: 'active' }
const lopB = { ...lop, id: 'b', ten: 'Lớp B', lich_thu: [3, 5] }
const dong = [
  { hoc_sinh_id: '1', ten: 'Trần An', hoc_hom_nay: true, trang_thai: null }, { hoc_sinh_id: '2', ten: 'Lê Bình', hoc_hom_nay: false, trang_thai: null }]
const buoi = { ngay: '2027-01-02', cacLop: [lop, lopB], lopId: 'a', lop, dong: dongDeDanhDau(dong), hocBu: [{ id: 'x', ten: 'Vũ Chi', lop_goc: 'Lớp B', bu_cho_ngay: '2026-12-30' }], daLuu: false, doi: false, dangTai: false, dangLuu: false }
const khoan = { hoc_sinh_id: '1', lop_id: 'a', ten: 'Trần An', lop: 'Lớp A', thang: '2026-12', soTien: 450000, soBuoi: 7, daDong: false, ghiChu: '' }

describe('điểm danh', () => {
  it('buổi học: đếm, em không có lịch để trống, học bù', () => {
    const html = dung(<BuoiHoc h={buoi} />)
    for (const chu of ['1 có mặt', '0 vắng', 'Không có lịch', 'Bù buổi vắng T4 30/12', 'Buổi này chưa điểm danh']) expect(html).toContain(chu)
    expect(html).not.toContain('Xoá buổi')
    expect(html).not.toContain('không có lịch T')
  })
  it('chọn lớp không có lịch hôm đó → nhắc; trợ giảng chưa được giao lớp → nói rõ', () => {
    expect(dung(<BuoiHoc h={{ ...buoi, lopId: 'b', lop: lopB }} />)).toContain('Lớp B không có lịch T7 02/01')
    expect(dung(<BuoiHoc h={{ ...buoi, cacLop: [] }} />)).toContain('chưa được giao lớp')
  })
  it('bảng tháng có học bù', () => {
    const html = dung(<BangThang bang={bangThang([
      { hoc_sinh_id: '1', ten: 'An', ngay: '2026-12-05', trang_thai: 'absent', loai: 'hoc' }, { hoc_sinh_id: '1', ten: 'An', ngay: '2026-12-09', loai: 'bu', lop_khac: 'Lớp B', bu_cho_ngay: '2026-12-05' }])} />)
    expect(html).toContain('V bù')
    expect(html).toContain('T4 09/12 (Lớp B)')
  })
  it('cửa sổ học bù', () => expect(dung(<HocBuModal lop={lop} ngay="2027-01-02" onDong={khong} onXong={khong} />)).toContain('Thêm em học bù'))
})

describe('học phí', () => {
  it('bảng thu: chưa đóng có nút Thu, đã đóng có biên lai', () => {
    const html = dung(<BangThuPhi bang={[khoan, { ...khoan, hoc_sinh_id: '2', ten: 'Lê Bình', daDong: true, ngayDong: '2026-12-05' }]} onGhi={khong} onBienLai={khong} />)
    for (const chu of ['450.000 đ', '>Thu<', '05/12/2026', 'Biên lai của Lê Bình']) expect(html).toContain(chu)
    expect(html).not.toContain('Biên lai của Trần An')
  })
  it('các tab', () => {
    expect(dung(<TabThuTheoLop cacLop={[lop]} />)).toContain('Lớp A')
    expect(dung(<TabHocPhiCuaEm cacEm={[]} cacLop={[lop]} />)).toContain('Tìm học sinh')
    expect(dung(<TabConNo no={[khoan, { ...khoan, thang: '2026-11' }]} cacLop={[lop]} onGhi={khong} />)).toContain('900.000 đ')
    expect(dung(<TabDoanhThu hocPhi={[]} tenLop={[lop]} />)).toContain('Tiền đã nhận theo ngày đóng')
    expect(dung(<BangDoanhThu nam={2026} tenLop={[lop]} hocPhi={[{ lop_id: 'a', thang: '2026-12', trang_thai: 'paid', so_tien: '450000' }]} />)).toContain('Quý 4')
  })
  it('tổng quan: số tháng này, nợ, doanh thu năm', () => {
    const html = dung(<MemoryRouter><TabTongQuan tong={{ dsEmLop: [], hocPhi: [{ lop_id: 'a', hoc_sinh_id: '1', thang: '2026-03', trang_thai: 'paid', so_tien: '1500000' }] }} no={[khoan]} onGhi={khong} onTab={khong} /></MemoryRouter>)
    for (const chu of ['Lớp đang thu phí', 'Trần An', '450.000 đ', 'Năm 2026', '1,5tr']) expect(html).toContain(chu)
  })
  it('cửa sổ thu tiền: chưa đóng / đã đóng', () => {
    expect(dung(<DongTienModal khoan={khoan} />)).toContain('Chỉ lưu số tiền, chưa đóng')
    expect(dung(<DongTienModal khoan={{ ...khoan, daDong: true, ngayDong: '2026-12-05' }} />)).toContain('Đổi về chưa đóng')
  })
})

describe('lớp, học sinh, lương', () => {
  const em = { id: '1', ten: 'Trần An', user_id: 'u1', trang_thai: 'active', lop: [{ lop_id: 'a', la_chinh: true, thu_phi: true, ngay_hoc: [6] }, { lop_id: 'b', la_chinh: false, thu_phi: false }] }
  it('thẻ em ghi rõ ngày học riêng và lớp không thu', () => {
    const html = dung(<TheEm em={em} cacLop={[lop, lopB]} />)
    expect(html).toContain('Lớp A chỉ T7')
    expect(html).toContain('Lớp B · không thu')
  })
  it('các cửa sổ sửa', () => {
    expect(dung(<LopModal lop={lop} />)).toContain('Sửa lớp Lớp A')
    const html = dung(<EmModal em={em} cacLop={[lop, lopB]} taiKhoan={[{ id: 'u1', full_name: 'Trần An', username: 'an1' }, { id: 'u2', full_name: 'Trần An', username: 'an2' }]} daNoi={new Set(['u2'])} />)
    expect(html).toContain('Trần An (an1)')
    expect(html).not.toContain('an2')
    expect(dung(<ChuyenLopModal lop={lop} cacEm={[em]} cacLop={[lop, lopB]} />)).toContain('Chuyển 1 em')
    expect(dung(<NguoiDayModal nguoi={{ ten: 'Sơn', giao: [{ lop_id: 'a', don_gia: 120000 }] }} cacLop={[lop, lopB]} taiKhoan={[]} daNoi={new Set()} />)).toContain('120000')
  })
  it('lưới buổi dạy và bảng lương', () => {
    const nguoi = { id: 't', ten: 'Sơn', giao: [{ lop_id: 'a', don_gia: 120000 }] }
    const b = [{ id: 1, tro_giang_id: 't', lop_id: 'a', ngay: '2026-12-05', trang_thai: 'present', so_buoi: 1 }]
    expect(dung(<LuoiBuoiDay nguoi={nguoi} cacLop={[lop, lopB]} buoi={b} thang="2026-12" />)).toContain('Lớp A ngày 5: đi dạy')
    const bang = bangLuong([nguoi], [lop], b, [{ tro_giang_id: 't', lop_id: 'a', don_gia: 120000 }], [{ tro_giang_id: 't', so_tien: '100000' }])
    expect(dung(<BangTraLuong bang={bang} />)).toContain('khác số tính hiện tại')
  })
  it('bốn trang dựng được lúc chưa có dữ liệu', () => {
    for (const Trang of [AttendancePage, HocPhiPage, LopThuPhiPage, LuongPage]) expect(dung(<Trang />).length).toBeGreaterThan(50)
  })
})
