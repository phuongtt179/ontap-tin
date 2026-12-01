// Tải 1 bài luyện trong ngân hàng cho học sinh: đề (không kèm lời giải / test) + các lần nộp gần nhất của em.
// Dùng chung cho luyện Python (LamBaiLuyen) và luyện kĩ năng Scratch (LamBaiScratch).
import { useEffect, useState } from 'react'
import { layDeBai, layLanNopLuyen } from '../data/nganHang'

/** → { bai (null = đang tải, false = không mở được), cacLan, setCacLan } */
export function useBaiLuyen(baiId, userId) {
  const [bai, setBai] = useState(null)
  const [cacLan, setCacLan] = useState([])
  useEffect(() => {
    let huy = false
    Promise.all([layDeBai(baiId), layLanNopLuyen(baiId, userId)]).then(([b, l]) => {
      if (huy) return
      setBai(b.data || false)
      setCacLan(l.data || [])
    })
    return () => { huy = true }
  }, [baiId, userId])
  return { bai, cacLan, setCacLan }
}
