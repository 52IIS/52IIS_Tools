<script setup> 
import { ref, onMounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import 'tui-image-editor/dist/tui-image-editor.css'
// import 'tui-color-picker/dist/tui-color-picker.css'
import { base64ToBlod } from '@/utils/file'
import ImageEditor from 'tui-image-editor'

const { t } = useI18n()

// 构建本地化语言对象
const getLocale = () => ({
  ZoomIn: t('tools.signimage.ui.zoomIn'),
  ZoomOut: t('tools.signimage.ui.zoomOut'),
  Hand: t('tools.signimage.ui.hand'),
  History: t('tools.signimage.ui.history'),
  Resize: t('tools.signimage.ui.resize'),
  Crop: t('tools.signimage.ui.crop'),
  DeleteAll: t('tools.signimage.ui.deleteAll'),
  Delete: t('tools.signimage.ui.delete'),
  Undo: t('tools.signimage.ui.undo'),
  Redo: t('tools.signimage.ui.redo'),
  Reset: t('tools.signimage.ui.reset'),
  Flip: t('tools.signimage.ui.flip'),
  Rotate: t('tools.signimage.ui.rotate'),
  Draw: t('tools.signimage.ui.draw'),
  Shape: t('tools.signimage.ui.shape'),
  Icon: t('tools.signimage.ui.icon'),
  Text: t('tools.signimage.ui.text'),
  Mask: t('tools.signimage.ui.mask'),
  Filter: t('tools.signimage.ui.filter'),
  Bold: t('tools.signimage.ui.bold'),
  Italic: t('tools.signimage.ui.italic'),
  Underline: t('tools.signimage.ui.underline'),
  Left: t('tools.signimage.ui.left'),
  Center: t('tools.signimage.ui.center'),
  Right: t('tools.signimage.ui.right'),
  Color: t('tools.signimage.ui.color'),
  'Text size': t('tools.signimage.ui.textSize'),
  Custom: t('tools.signimage.ui.custom'),
  Square: t('tools.signimage.ui.square'),
  Apply: t('tools.signimage.ui.apply'),
  Cancel: t('tools.signimage.ui.cancel'),
  'Flip X': t('tools.signimage.ui.flipX'),
  'Flip Y': t('tools.signimage.ui.flipY'),
  Range: t('tools.signimage.ui.range'),
  Stroke: t('tools.signimage.ui.stroke'),
  Fill: t('tools.signimage.ui.fill'),
  Circle: t('tools.signimage.ui.circle'),
  Triangle: t('tools.signimage.ui.triangle'),
  Rectangle: t('tools.signimage.ui.rectangle'),
  Free: t('tools.signimage.ui.free'),
  Straight: t('tools.signimage.ui.straight'),
  Arrow: t('tools.signimage.ui.arrow'),
  'Arrow-2': t('tools.signimage.ui.arrow2'),
  'Arrow-3': t('tools.signimage.ui.arrow3'),
  'Star-1': t('tools.signimage.ui.star1'),
  'Star-2': t('tools.signimage.ui.star2'),
  Polygon: t('tools.signimage.ui.polygon'),
  Location: t('tools.signimage.ui.location'),
  Heart: t('tools.signimage.ui.heart'),
  Bubble: t('tools.signimage.ui.bubble'),
  'Custom icon': t('tools.signimage.ui.customIcon'),
  'Load Mask Image': t('tools.signimage.ui.loadMaskImage'),
  Grayscale: t('tools.signimage.ui.grayscale'),
  Blur: t('tools.signimage.ui.blur'),
  Sharpen: t('tools.signimage.ui.sharpen'),
  Emboss: t('tools.signimage.ui.emboss'),
  'Remove White': t('tools.signimage.ui.removeWhite'),
  Distance: t('tools.signimage.ui.distance'),
  Brightness: t('tools.signimage.ui.brightness'),
  Noise: t('tools.signimage.ui.noise'),
  'Color Filter': t('tools.signimage.ui.colorFilter'),
  Sepia: t('tools.signimage.ui.sepia'),
  Sepia2: t('tools.signimage.ui.sepia2'),
  Invert: t('tools.signimage.ui.invert'),
  Pixelate: t('tools.signimage.ui.pixelate'),
  Threshold: t('tools.signimage.ui.threshold'),
  Tint: t('tools.signimage.ui.tint'),
  Multiply: t('tools.signimage.ui.multiply'),
  Blend: t('tools.signimage.ui.blend'),
  Width: t('tools.signimage.ui.width'),
  Height: t('tools.signimage.ui.height'),
  'Lock Aspect Ratio': t('tools.signimage.ui.lockAspectRatio')
})

// 画布组件自定义样式
const customTheme = {
  "common.bi.image": "", // 左上角logo图片
  "common.bisize.width": "0px",
  "common.bisize.height": "0px",
  "common.backgroundImage": "none",
  "common.backgroundColor": "#f3f4f6",
  "common.border": "1px solid #333",

  // header
  "header.backgroundImage": "none",
  "header.backgroundColor": "#f3f4f6",
  "header.border": "0px",
  
  // load button
  "loadButton.backgroundColor": "#fff",
  "loadButton.border": "1px solid #ddd",
  "loadButton.color": "#222",
  "loadButton.fontFamily": "NotoSans, sans-serif",
  "loadButton.fontSize": "12px",
  "loadButton.display": "none", // 可以直接隐藏掉

  // download button
  "downloadButton.backgroundColor": "#fdba3b",
  "downloadButton.border": "1px solid #fdba3b",
  "downloadButton.color": "#fff",
  "downloadButton.fontFamily": "NotoSans, sans-serif",
  "downloadButton.fontSize": "12px",
  "downloadButton.display": "none", // 可以直接隐藏掉

  // icons default
  "menu.normalIcon.color": "#8a8a8a",
  "menu.activeIcon.color": "#555555",
  "menu.disabledIcon.color": "#ccc",
  "menu.hoverIcon.color": "#e9e9e9",
  "submenu.normalIcon.color": "#8a8a8a",
  "submenu.activeIcon.color": "#e9e9e9",

  "menu.iconSize.width": "24px",
  "menu.iconSize.height": "24px",
  "submenu.iconSize.width": "32px",
  "submenu.iconSize.height": "32px",

  // submenu primary color
  "submenu.backgroundColor": "#1e1e1e",
  "submenu.partition.color": "#858585",

  // submenu labels
  "submenu.normalLabel.color": "#858585",
  "submenu.normalLabel.fontWeight": "lighter",
  "submenu.activeLabel.color": "#fff",
  "submenu.activeLabel.fontWeight": "lighter",

  // checkbox style
  "checkbox.border": "1px solid #ccc",
  "checkbox.backgroundColor": "#fff",

  // rango style
  "range.pointer.color": "#fff",
  "range.bar.color": "#666",
  "range.subbar.color": "#d1d1d1",

  "range.disabledPointer.color": "#414141",
  "range.disabledBar.color": "#282828",
  "range.disabledSubbar.color": "#414141",

  "range.value.color": "#fff",
  "range.value.fontWeight": "lighter",
  "range.value.fontSize": "11px",
  "range.value.border": "1px solid #353535",
  "range.value.backgroundColor": "#151515",
  "range.title.color": "#fff",
  "range.title.fontWeight": "lighter",

  // colorpicker style
  "colorpicker.button.border": "1px solid #1e1e1e",
  "colorpicker.title.color": "#fff",
};

// props
const props = defineProps({
  dialogVisible: {
    type: Boolean,
    default: () => {
      return false;
    },
  },
  title: {
    type: String, 
    default: "",
  },
  imgUrl: {
    type: String, 
    default: "",
  },
  
});
const emit = defineEmits()
const instance = ref()

onMounted(() => {
  nextTick(() => {
    init() // 页面创建完成后调用
  })
})


const init = ()=> {
  instance.value = new ImageEditor(document.querySelector('#tui-image-editor'), {
    includeUI: {
      loadImage: {
        path: props.imgUrl,
        name: 'image'
      },
      menu: ['resize', 'crop', 'rotate', 'draw', 'shape', 'icon', 'text', 'filter'], // 底部菜单按钮列表 隐藏镜像flip和遮罩mask
      initMenu: 'none', // 默认打开的菜单项
      menuBarPosition: 'left', // 菜单所在的位置
      locale: getLocale(), // 本地化语言
      theme: customTheme // 自定义样式
    },
    cssMaxWidth: 400, // canvas 最大宽度
    cssMaxHeight: 500 // canvas 最大高度
  })
  document.getElementsByClassName('tui-image-editor-main')[0].style.top = '0' // 调整图片显示位置
  document.getElementsByClassName(
    'tie-btn-reset tui-image-editor-item help'
  )[0].style.display = 'none' // 隐藏顶部重置按钮
}

// 保存图片，并上传
const save = () => {
  // base64 文件
  const base64String = instance.value.toDataURL() 
  //转换blod
  const url = base64ToBlod(base64String)
  //传递给父组件
  emit('getNewImg', url);
}

defineExpose({
  save
})
</script>

<template>
 <div id="tui-image-editor"></div>
</template>

<style lang="scss" scoped>
</style>
