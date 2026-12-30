// Vẽ biên lai học phí thành ảnh để gửi phụ huynh qua Zalo hoặc in. Nội dung chữ ở domain/bienLai.js.
import { DON_VI, dongBienLai, loiCamOn, tienBangChu } from '../domain/bienLai'
import { thangGon, tienVN } from '../domain/hocPhi'

const WIDTH = 720
const PADDING = 48
const LABEL_WIDTH = 170
const INK = '#1f2937'
const MUTED = '#6b7280'
const LINE = '#d1d5db'
const FONT = 'Arial, "Segoe UI", Roboto, sans-serif'

function wrap(ctx, text, maxWidth) {
  const lines = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

/** vẽ biên lai ra canvas (rộng 720, nét gấp đôi) — b = { ten, lop, thang, soTien, ngayDong, ghiChu } */
export function veBienLai(b) {
  const [nam, thang, ngay] = b.ngayDong.split('-')
  const contentWidth = WIDTH - PADDING * 2
  const valueWidth = contentWidth - LABEL_WIDTH
  const rowFont = `600 20px ${FONT}`

  const measure = document.createElement('canvas').getContext('2d')
  const rows = dongBienLai(b).map(([label, value]) => {
    measure.font = rowFont
    return { label, lines: wrap(measure, value, valueWidth) }
  })

  measure.font = `italic 18px ${FONT}`
  const wordLines = wrap(measure, `Bằng chữ: ${tienBangChu(b.soTien)}`, contentWidth - 40)
  measure.font = `700 22px ${FONT}`
  const orgLines = wrap(measure, DON_VI.ten, contentWidth)
  measure.font = `italic 18px ${FONT}`
  const thanksLines = loiCamOn(b).flatMap(c => wrap(measure, c, contentWidth))

  const height =
    PADDING +
    orgLines.length * 30 + 16 +
    92 +
    rows.reduce((sum, row) => sum + row.lines.length * 28 + 14, 0) +
    16 + 74 + wordLines.length * 26 + 24 +
    112 + 28 + thanksLines.length * 26 + PADDING

  const scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, WIDTH, height)
  ctx.strokeStyle = LINE
  ctx.lineWidth = 2
  ctx.strokeRect(14, 14, WIDTH - 28, height - 28)
  ctx.textBaseline = 'alphabetic'

  let y = PADDING + 10
  ctx.textAlign = 'center'
  ctx.fillStyle = INK
  ctx.font = `700 22px ${FONT}`
  for (const line of orgLines) {
    ctx.fillText(line, WIDTH / 2, y + 12)
    y += 30
  }
  y += 16

  ctx.font = `700 32px ${FONT}`
  ctx.fillText('BIÊN LAI THU HỌC PHÍ', WIDTH / 2, y + 26)
  ctx.fillStyle = MUTED
  ctx.font = `18px ${FONT}`
  ctx.fillText(`Học phí tháng ${thangGon(b.thang)}`, WIDTH / 2, y + 58)
  y += 92

  ctx.textAlign = 'left'
  for (const row of rows) {
    ctx.fillStyle = MUTED
    ctx.font = `20px ${FONT}`
    ctx.fillText(row.label, PADDING, y + 20)
    ctx.fillStyle = INK
    ctx.font = rowFont
    row.lines.forEach((line, i) => ctx.fillText(line, PADDING + LABEL_WIDTH, y + 20 + i * 28))
    y += row.lines.length * 28 + 14
  }
  y += 16

  const boxHeight = 74 + wordLines.length * 26 + 8
  ctx.fillStyle = '#f3f4f6'
  ctx.fillRect(PADDING, y, contentWidth, boxHeight)
  ctx.fillStyle = MUTED
  ctx.font = `20px ${FONT}`
  ctx.fillText('Số tiền đã thu', PADDING + 20, y + 44)
  ctx.textAlign = 'right'
  ctx.fillStyle = INK
  ctx.font = `700 32px ${FONT}`
  ctx.fillText(tienVN(b.soTien), WIDTH - PADDING - 20, y + 46)
  ctx.textAlign = 'left'
  ctx.fillStyle = INK
  ctx.font = `italic 18px ${FONT}`
  wordLines.forEach((line, i) => ctx.fillText(line, PADDING + 20, y + 82 + i * 26))
  y += boxHeight + 16

  ctx.textAlign = 'right'
  ctx.fillStyle = INK
  ctx.font = `italic 18px ${FONT}`
  ctx.fillText(`Ngày ${ngay} tháng ${thang} năm ${nam}`, WIDTH - PADDING, y + 30)
  ctx.fillStyle = MUTED
  ctx.font = `18px ${FONT}`
  ctx.fillText('Người lập biên lai', WIDTH - PADDING, y + 60)
  ctx.fillStyle = INK
  ctx.font = `600 20px ${FONT}`
  ctx.fillText(DON_VI.nguoiLap, WIDTH - PADDING, y + 90)
  y += 112

  ctx.strokeStyle = LINE
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(PADDING, y)
  ctx.lineTo(WIDTH - PADDING, y)
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.fillStyle = INK
  ctx.font = `italic 18px ${FONT}`
  thanksLines.forEach((line, i) => ctx.fillText(line, WIDTH / 2, y + 34 + i * 26))

  return canvas
}
