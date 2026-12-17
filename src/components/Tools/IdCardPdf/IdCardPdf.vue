<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { autoDown } from '@/utils/file'

const { t, locale } = useI18n()

// 纸张与照片排布尺寸（单位：mm，A4 纵向）
const PAPER_W = 210
const PAPER_H = 297
const CARD_W = 85.6
const CARD_H = 54
const CARD_LEFT = (PAPER_W - CARD_W) / 2
const PERSON_TOP = 25
const EMBLEM_TOP = PERSON_TOP + CARD_H + 10
const DECL_LEFT = 20
const DECL_WIDTH = PAPER_W - DECL_LEFT * 2
const DECL_TOP = EMBLEM_TOP + CARD_H + 12
const WM_STEP_X = 60
const WM_STEP_Y = 40
const MM_TO_PT = 2.83465
const EXPORT_DPI = 300
const FONT_FAMILY = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif'

type Side = 'person' | 'emblem'

interface PhotoState {
  url: string
  width: number
  height: number
  cx: number
  cy: number
  scale: number
  rotation: number
}

const photos = reactive<Record<Side, PhotoState | null>>({ person: null, emblem: null })
// 仅用于 canvas 绘制，不参与响应式
const imageEls: Partial<Record<Side, HTMLImageElement>> = {}

const TOP: Record<Side, number> = { person: PERSON_TOP, emblem: EMBLEM_TOP }

const selected = ref<Side>('person')
const selectedPhoto = computed(() => photos[selected.value])

const svgRef = ref<SVGSVGElement | null>(null)
const personInput = ref<HTMLInputElement | null>(null)
const emblemInput = ref<HTMLInputElement | null>(null)

const errorMsg = ref('')
const generating = ref(false)
const pdfUrl = ref('')
const pdfName = ref('')

const pad2 = (n: number) => String(n).padStart(2, '0')
// 默认日期取用户本地时区的当天日期
const defaultDateLine = () => {
  const now = new Date()
  const date = locale.value === 'en'
    ? `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
    : `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`
  return `${t('tools.idcardpdf.ui.datePrefix')}${date}`
}

const decl = reactive({
  enabled: true,
  text: t('tools.idcardpdf.ui.defaultDeclaration'),
  dateLine: defaultDateLine(),
  fontSize: 3.7,
})

const wm = reactive({
  enabled: true,
  text: t('tools.idcardpdf.ui.defaultWatermark'),
  opacity: 8,
  fontSize: 5.6,
  angle: -30,
})

const sides = computed(() => [
  { key: 'person' as Side, top: PERSON_TOP, label: t('tools.idcardpdf.ui.personFace'), clip: 'url(#idcard-clip-person)' },
  { key: 'emblem' as Side, top: EMBLEM_TOP, label: t('tools.idcardpdf.ui.emblemFace'), clip: 'url(#idcard-clip-emblem)' },
])

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

// 照片铺满证件框时的基准尺寸（mm）
const coverOf = (p: PhotoState | null) => {
  if (!p) return { w: 0, h: 0 }
  const k = Math.max(CARD_W / p.width, CARD_H / p.height)
  return { w: p.width * k, h: p.height * k }
}

const imageHref = (side: Side) => photos[side]?.url || ''
const imageSize = (side: Side) => coverOf(photos[side])
const photoTransform = (side: Side, top: number) => {
  const p = photos[side]
  if (!p) return ''
  const { w, h } = coverOf(p)
  const cx = CARD_LEFT + CARD_W / 2 + p.cx
  const cy = top + CARD_H / 2 + p.cy
  return `translate(${cx} ${cy}) rotate(${p.rotation}) scale(${p.scale}) translate(${-w / 2} ${-h / 2})`
}

const openPicker = (side: Side) => {
  const input = side === 'person' ? personInput.value : emblemInput.value
  input?.click()
}

const onFileChange = (e: Event, side: Side) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) {
    errorMsg.value = t('tools.idcardpdf.ui.pleaseSelectImage')
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    const url = reader.result as string
    const img = new Image()
    img.onload = () => {
      photos[side] = { url, width: img.naturalWidth, height: img.naturalHeight, cx: 0, cy: 0, scale: 1, rotation: 0 }
      imageEls[side] = img
      selected.value = side
      errorMsg.value = ''
    }
    img.onerror = () => {
      errorMsg.value = t('tools.idcardpdf.ui.imageLoadError')
    }
    img.src = url
  }
  reader.readAsDataURL(file)
}

const dragging = ref(false)
const startDrag = (e: PointerEvent, side: Side) => {
  const photo = photos[side]
  if (!photo) {
    openPicker(side)
    return
  }
  if (!svgRef.value) return
  e.preventDefault()
  selected.value = side
  const rect = svgRef.value.getBoundingClientRect()
  const startX = e.clientX
  const startY = e.clientY
  const startCx = photo.cx
  const startCy = photo.cy
  dragging.value = true
  const onMove = (ev: PointerEvent) => {
    photo.cx = clamp(startCx + ((ev.clientX - startX) / rect.width) * PAPER_W, -120, 120)
    photo.cy = clamp(startCy + ((ev.clientY - startY) / rect.height) * PAPER_H, -120, 120)
  }
  const onUp = () => {
    dragging.value = false
    window.removeEventListener('pointermove', onMove)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp, { once: true })
}

const onWheel = (e: WheelEvent) => {
  const photo = selectedPhoto.value
  if (!photo) return
  photo.scale = clamp(Number((photo.scale * Math.exp(-e.deltaY * 0.0015)).toFixed(3)), 0.1, 4)
}

const normalizeAngle = (v: number) => {
  const mod = ((v % 360) + 360) % 360
  return mod > 180 ? mod - 360 : mod
}

const scalePct = computed({
  get: () => Math.round((selectedPhoto.value?.scale ?? 1) * 100),
  set: (v: number) => {
    if (selectedPhoto.value) selectedPhoto.value.scale = v / 100
  },
})

const rotationVal = computed({
  get: () => Math.round(selectedPhoto.value?.rotation ?? 0),
  set: (v: number) => {
    if (selectedPhoto.value) selectedPhoto.value.rotation = v
  },
})

const offsetXVal = computed({
  get: () => Math.round((selectedPhoto.value?.cx ?? 0) * 10) / 10,
  set: (v: number) => {
    if (selectedPhoto.value) selectedPhoto.value.cx = v
  },
})

const offsetYVal = computed({
  get: () => Math.round((selectedPhoto.value?.cy ?? 0) * 10) / 10,
  set: (v: number) => {
    if (selectedPhoto.value) selectedPhoto.value.cy = v
  },
})

const rotateBy = (deg: number) => {
  if (selectedPhoto.value) selectedPhoto.value.rotation = normalizeAngle(selectedPhoto.value.rotation + deg)
}

const resetPhoto = () => {
  const photo = selectedPhoto.value
  if (!photo) return
  photo.cx = 0
  photo.cy = 0
  photo.scale = 1
  photo.rotation = 0
}

let measureCtx: CanvasRenderingContext2D | null = null
const measureText = (text: string, fontSize: number) => {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d')
  if (!measureCtx) return 0
  measureCtx.font = `${fontSize}px ${FONT_FAMILY}`
  return measureCtx.measureText(text).width
}

const wrapText = (text: string, fontSize: number, maxWidth: number) => {
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    if (!paragraph) {
      lines.push('')
      continue
    }
    let line = ''
    for (const char of paragraph) {
      const next = line + char
      if (line && measureText(next, fontSize) > maxWidth) {
        lines.push(line)
        line = char
      } else {
        line = next
      }
    }
    lines.push(line)
  }
  return lines
}

const declLines = computed(() => {
  if (!decl.enabled) return [] as string[]
  const lines = wrapText(decl.text, decl.fontSize, DECL_WIDTH)
  if (decl.dateLine.trim()) lines.push(...wrapText(decl.dateLine, decl.fontSize, DECL_WIDTH))
  return lines
})

const declRendered = computed(() => {
  const lineHeight = decl.fontSize * 1.6
  return declLines.value.map((text, index) => ({
    text,
    y: DECL_TOP + decl.fontSize + index * lineHeight,
  }))
})

const wmTiles = computed(() => {
  const tiles: { x: number; y: number }[] = []
  for (let y = -150; y <= PAPER_H + 150; y += WM_STEP_Y) {
    for (let x = -180; x <= PAPER_W + 190; x += WM_STEP_X) {
      tiles.push({ x, y })
    }
  }
  return tiles
})

const resetOutput = () => {
  if (pdfUrl.value) {
    URL.revokeObjectURL(pdfUrl.value)
    pdfUrl.value = ''
  }
}

watch([photos, decl, wm], resetOutput, { deep: true })

const clearAll = () => {
  photos.person = null
  photos.emblem = null
  delete imageEls.person
  delete imageEls.emblem
  selected.value = 'person'
  errorMsg.value = ''
  resetOutput()
}

const drawPage = (): string => {
  const scale = EXPORT_DPI / 25.4
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(PAPER_W * scale)
  canvas.height = Math.round(PAPER_H * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // 1. 照片
  for (const side of ['person', 'emblem'] as Side[]) {
    const photo = photos[side]
    const img = imageEls[side]
    if (!photo || !img) continue
    const { w, h } = coverOf(photo)
    const drawW = w * photo.scale * scale
    const drawH = h * photo.scale * scale
    const centerX = (CARD_LEFT + CARD_W / 2 + photo.cx) * scale
    const centerY = (TOP[side] + CARD_H / 2 + photo.cy) * scale
    ctx.save()
    ctx.beginPath()
    ctx.rect(CARD_LEFT * scale, TOP[side] * scale, CARD_W * scale, CARD_H * scale)
    ctx.clip()
    ctx.translate(centerX, centerY)
    ctx.rotate((photo.rotation * Math.PI) / 180)
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH)
    ctx.restore()
  }

  // 2. 水印
  if (wm.enabled && wm.text.trim()) {
    ctx.save()
    ctx.translate((PAPER_W / 2) * scale, (PAPER_H / 2) * scale)
    ctx.rotate((wm.angle * Math.PI) / 180)
    ctx.font = `${wm.fontSize * scale}px ${FONT_FAMILY}`
    ctx.fillStyle = '#999999'
    ctx.globalAlpha = wm.opacity / 100
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    for (const tile of wmTiles.value) {
      ctx.fillText(wm.text, (tile.x - PAPER_W / 2) * scale, (tile.y - PAPER_H / 2) * scale)
    }
    ctx.restore()
  }

  // 3. 声明
  if (decl.enabled) {
    const lineHeight = decl.fontSize * 1.6
    ctx.fillStyle = '#000000'
    ctx.font = `${decl.fontSize * scale}px ${FONT_FAMILY}`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    declLines.value.forEach((line, index) => {
      ctx.fillText(line, DECL_LEFT * scale, (DECL_TOP + decl.fontSize + index * lineHeight) * scale)
    })
  }

  return canvas.toDataURL('image/jpeg', 0.92)
}

const generatePDF = async () => {
  if (!photos.person && !photos.emblem) {
    errorMsg.value = t('tools.idcardpdf.ui.noPhoto')
    return
  }
  generating.value = true
  errorMsg.value = ''
  try {
    const dataUrl = drawPage()
    const bytes = await fetch(dataUrl).then((r) => r.arrayBuffer())
    const { PDFDocument } = await import('pdf-lib')
    const pdf = await PDFDocument.create()
    const embedded = await pdf.embedJpg(bytes)
    const page = pdf.addPage([PAPER_W * MM_TO_PT, PAPER_H * MM_TO_PT])
    page.drawImage(embedded, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() })
    const pdfBytes = await pdf.save()

    resetOutput()
    pdfUrl.value = URL.createObjectURL(new Blob([new Uint8Array(pdfBytes).buffer], { type: 'application/pdf' }))
    const now = new Date()
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
    pdfName.value = `idcard-${stamp}.pdf`
  } catch (err) {
    console.error(err)
    errorMsg.value = t('tools.idcardpdf.ui.generateError')
  } finally {
    generating.value = false
  }
}

const downloadPDF = () => {
  if (!pdfUrl.value) return
  autoDown(pdfUrl.value, pdfName.value)
}

onBeforeUnmount(resetOutput)
</script>

<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="t('tools.idcardpdf.title')"></DetailHeader>

    <div class="p-4 bg-white rounded-2xl">
      <div class="mb-3">
        <el-text type="info">{{ t('tools.idcardpdf.ui.desc1') }}</el-text>
      </div>

      <div class="mb-4 settings-section">
        <div class="settings-row">
          <div class="setting-item">
            <span class="setting-label">{{ t('tools.idcardpdf.ui.paper') }}</span>
            <el-tag type="info">{{ t('tools.idcardpdf.ui.paperA4') }}</el-tag>
          </div>
          <div class="setting-item">
            <span class="setting-label">{{ t('tools.idcardpdf.ui.cardSize') }}</span>
            <el-tag type="info">{{ t('tools.idcardpdf.ui.cardSizeValue') }}</el-tag>
          </div>
        </div>
      </div>

      <div class="editor-layout" :class="{ dragging }">
        <div class="preview-col">
          <div class="upload-row">
            <el-button type="primary" @click="openPicker('person')">{{ t('tools.idcardpdf.ui.uploadPerson') }}</el-button>
            <el-button type="primary" plain @click="openPicker('emblem')">{{ t('tools.idcardpdf.ui.uploadEmblem') }}</el-button>
            <el-button v-if="photos.person || photos.emblem" type="warning" plain @click="clearAll">
              {{ t('tools.idcardpdf.ui.restart') }}
            </el-button>
          </div>
          <input ref="personInput" type="file" accept="image/*" class="file-input" @change="onFileChange($event, 'person')" />
          <input ref="emblemInput" type="file" accept="image/*" class="file-input" @change="onFileChange($event, 'emblem')" />

          <svg
            ref="svgRef"
            class="paper"
            viewBox="0 0 210 297"
            xmlns="http://www.w3.org/2000/svg"
            @wheel.prevent="onWheel"
          >
            <defs>
              <clipPath id="idcard-clip-person">
                <rect :x="CARD_LEFT" :y="PERSON_TOP" :width="CARD_W" :height="CARD_H" />
              </clipPath>
              <clipPath id="idcard-clip-emblem">
                <rect :x="CARD_LEFT" :y="EMBLEM_TOP" :width="CARD_W" :height="CARD_H" />
              </clipPath>
            </defs>

            <rect x="0" y="0" :width="PAPER_W" :height="PAPER_H" fill="#ffffff" />

            <g v-for="s in sides" :key="s.key">
              <g :clip-path="s.clip">
                <image
                  v-if="photos[s.key]"
                  :href="imageHref(s.key)"
                  x="0"
                  y="0"
                  :width="imageSize(s.key).w"
                  :height="imageSize(s.key).h"
                  :transform="photoTransform(s.key, s.top)"
                />
              </g>
              <text :x="CARD_LEFT" :y="s.top - 2.2" font-size="3.2" fill="#909399">{{ s.label }}</text>
              <rect
                :x="CARD_LEFT"
                :y="s.top"
                :width="CARD_W"
                :height="CARD_H"
                fill="transparent"
                class="frame-hit"
                @pointerdown="startDrag($event, s.key)"
              />
              <rect
                :x="CARD_LEFT"
                :y="s.top"
                :width="CARD_W"
                :height="CARD_H"
                fill="none"
                :stroke="selected === s.key ? '#409eff' : '#c0c4cc'"
                stroke-width="0.4"
                stroke-dasharray="1.6 1.2"
                pointer-events="none"
              />
              <g v-if="!photos[s.key]" pointer-events="none">
                <text
                  :x="CARD_LEFT + CARD_W / 2"
                  :y="s.top + CARD_H / 2"
                  text-anchor="middle"
                  dominant-baseline="middle"
                  font-size="3.6"
                  fill="#a8abb2"
                >
                  {{ s.label }} · {{ t('tools.idcardpdf.ui.clickUpload') }}
                </text>
              </g>
            </g>

            <g
              v-if="wm.enabled && wm.text"
              :transform="`rotate(${wm.angle} 105 148.5)`"
              fill="#999999"
              :fill-opacity="wm.opacity / 100"
              :font-size="wm.fontSize"
              dominant-baseline="middle"
            >
              <text v-for="(tile, i) in wmTiles" :key="i" :x="tile.x" :y="tile.y">{{ wm.text }}</text>
            </g>

            <g v-if="decl.enabled" fill="#000000">
              <text v-for="(line, i) in declRendered" :key="i" :x="DECL_LEFT" :y="line.y" :font-size="decl.fontSize">
                {{ line.text }}
              </text>
            </g>
          </svg>

          <div class="preview-tip">{{ t('tools.idcardpdf.ui.dragHint') }}</div>
        </div>

        <aside class="controls-col">
          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">{{ t('tools.idcardpdf.ui.photoAdjust') }}</span>
              <el-radio-group v-model="selected" size="small">
                <el-radio-button label="person">{{ t('tools.idcardpdf.ui.personFace') }}</el-radio-button>
                <el-radio-button label="emblem">{{ t('tools.idcardpdf.ui.emblemFace') }}</el-radio-button>
              </el-radio-group>
            </div>
            <p v-if="!selectedPhoto" class="panel-hint">{{ t('tools.idcardpdf.ui.noPhoto') }}</p>
            <template v-else>
              <div class="field">
                <span class="field-label">{{ t('tools.idcardpdf.ui.scale') }}</span>
                <el-slider v-model="scalePct" class="field-slider" :min="10" :max="400" />
                <span class="field-value">{{ scalePct }}%</span>
              </div>
              <div class="field">
                <span class="field-label">{{ t('tools.idcardpdf.ui.rotation') }}</span>
                <el-slider v-model="rotationVal" class="field-slider" :min="-180" :max="180" />
                <span class="field-value">{{ rotationVal }}°</span>
              </div>
              <div class="field">
                <span class="field-label">{{ t('tools.idcardpdf.ui.offsetX') }}</span>
                <el-slider v-model="offsetXVal" class="field-slider" :min="-60" :max="60" :step="0.5" />
                <span class="field-value">{{ offsetXVal }}mm</span>
              </div>
              <div class="field">
                <span class="field-label">{{ t('tools.idcardpdf.ui.offsetY') }}</span>
                <el-slider v-model="offsetYVal" class="field-slider" :min="-60" :max="60" :step="0.5" />
                <span class="field-value">{{ offsetYVal }}mm</span>
              </div>
              <div class="btn-grid">
                <el-button size="small" @click="rotateBy(-90)">{{ t('tools.idcardpdf.ui.rotateLeft') }}</el-button>
                <el-button size="small" @click="rotateBy(90)">{{ t('tools.idcardpdf.ui.rotateRight') }}</el-button>
                <el-button size="small" type="primary" plain class="span-2" @click="resetPhoto">
                  {{ t('tools.idcardpdf.ui.resetPhoto') }}
                </el-button>
              </div>
            </template>
          </section>

          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">{{ t('tools.idcardpdf.ui.declaration') }}</span>
              <el-switch v-model="decl.enabled" />
            </div>
            <template v-if="decl.enabled">
              <div class="field-col">
                <span class="field-label">{{ t('tools.idcardpdf.ui.declarationText') }}</span>
                <el-input v-model="decl.text" type="textarea" :rows="2" />
              </div>
              <div class="field-col">
                <span class="field-label">{{ t('tools.idcardpdf.ui.dateLine') }}</span>
                <el-input v-model="decl.dateLine" />
              </div>
              <div class="field">
                <span class="field-label">{{ t('tools.idcardpdf.ui.fontSize') }}</span>
                <el-slider v-model="decl.fontSize" class="field-slider" :min="2.5" :max="6" :step="0.1" />
                <span class="field-value">{{ decl.fontSize.toFixed(1) }}mm</span>
              </div>
            </template>
          </section>

          <section class="panel">
            <div class="panel-head">
              <span class="panel-title">{{ t('tools.idcardpdf.ui.watermark') }}</span>
              <el-switch v-model="wm.enabled" />
            </div>
            <template v-if="wm.enabled">
              <div class="field-col">
                <span class="field-label">{{ t('tools.idcardpdf.ui.watermarkText') }}</span>
                <el-input v-model="wm.text" />
              </div>
              <div class="field">
                <span class="field-label">{{ t('tools.idcardpdf.ui.opacity') }}</span>
                <el-slider v-model="wm.opacity" class="field-slider" :min="2" :max="30" />
                <span class="field-value">{{ wm.opacity }}%</span>
              </div>
              <div class="field">
                <span class="field-label">{{ t('tools.idcardpdf.ui.fontSize') }}</span>
                <el-slider v-model="wm.fontSize" class="field-slider" :min="3" :max="10" :step="0.1" />
                <span class="field-value">{{ wm.fontSize.toFixed(1) }}mm</span>
              </div>
              <div class="field">
                <span class="field-label">{{ t('tools.idcardpdf.ui.angle') }}</span>
                <el-slider v-model="wm.angle" class="field-slider" :min="-90" :max="90" />
                <span class="field-value">{{ wm.angle }}°</span>
              </div>
            </template>
          </section>

          <div class="action-row">
            <el-button type="primary" class="action-main" :loading="generating" @click="generatePDF">
              {{ generating ? t('tools.idcardpdf.ui.generating') : t('tools.idcardpdf.ui.generate') }}
            </el-button>
            <el-button v-if="pdfUrl" type="success" class="action-main" @click="downloadPDF">
              {{ t('tools.idcardpdf.ui.download') }}
            </el-button>
          </div>

          <el-alert v-if="pdfUrl" class="mt-3" type="success" :title="t('tools.idcardpdf.ui.pdfGenerated')" show-icon :closable="false" />
          <el-alert v-if="errorMsg" class="mt-3" type="error" :title="errorMsg" show-icon :closable="false" />
        </aside>
      </div>
    </div>

    <ToolDetail :title="t('tools.idcardpdf.ui.usageGuide')">
      <el-text>
        <ul>
          <li>{{ t('tools.idcardpdf.ui.usage1') }}</li>
          <li>{{ t('tools.idcardpdf.ui.usage2') }}</li>
          <li>{{ t('tools.idcardpdf.ui.usage3') }}</li>
          <li>{{ t('tools.idcardpdf.ui.usage4') }}</li>
          <li>{{ t('tools.idcardpdf.ui.usage5') }}</li>
          <li>{{ t('tools.idcardpdf.ui.usage6') }}</li>
        </ul>
      </el-text>
    </ToolDetail>
  </div>
</template>

<style scoped>
.settings-section {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.settings-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.setting-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}

.editor-layout {
  display: flex;
  gap: 28px;
  align-items: flex-start;
}

.preview-col {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 12px;
}

.controls-col {
  flex: 0 0 340px;
  max-width: 100%;
}

.upload-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
}

.file-input {
  display: none;
}

.paper {
  display: block;
  height: min(80vh, 900px);
  width: auto;
  max-width: 100%;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.14);
  touch-action: none;
  user-select: none;
  font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
}

.paper .frame-hit {
  cursor: grab;
}

.dragging .paper .frame-hit {
  cursor: grabbing;
}

.preview-tip {
  margin-top: 12px;
  font-size: 12px;
  color: #909399;
}

.panel {
  padding: 14px 16px 16px;
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 10px;
}

.panel + .panel {
  margin-top: 14px;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 28px;
  padding-bottom: 10px;
  margin-bottom: 4px;
  border-bottom: 1px solid #f2f3f5;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.panel-hint {
  margin: 10px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: #909399;
}

.field {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}

.field-col {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 12px;
}

.field-label {
  flex: 0 0 60px;
  font-size: 12.5px;
  color: #606266;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.field-value {
  flex: 0 0 48px;
  text-align: right;
  font-size: 12px;
  color: #909399;
  font-variant-numeric: tabular-nums;
}

.field-slider {
  flex: 1 1 auto;
  min-width: 0;
}

.field-slider :deep(.el-slider__runway) {
  margin: 0;
}

.btn-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 14px;
}

.btn-grid :deep(.el-button) {
  width: 100%;
  margin-left: 0;
}

.btn-grid .span-2 {
  grid-column: 1 / -1;
}

.action-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 16px;
}

.action-row :deep(.el-button) {
  width: 100%;
  margin-left: 0;
}

ul {
  padding-left: 20px;
  margin: 0;
  line-height: 1.7;
}

.mb-3 {
  margin-bottom: 12px;
}

.mt-2 {
  margin-top: 8px;
}

.mt-3 {
  margin-top: 12px;
}

@media (max-width: 991px) {
  .editor-layout {
    flex-direction: column;
  }

  .preview-col {
    width: 100%;
    padding: 16px;
  }

  .paper {
    width: 100%;
    height: auto;
  }

  .controls-col {
    flex: 1 1 auto;
    width: 100%;
  }
}
</style>
