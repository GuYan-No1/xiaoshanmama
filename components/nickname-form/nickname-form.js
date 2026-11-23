// 宝宝昵称输入表单：仅「我的」弹窗使用
// 设计要点：value 受控绑定 draft，bindinput 必须回写，否则紧随其后的 setData
//          会把输入内容重新赋回旧的 draft（表现为「输不进去」）；
//          回写的是原始输入、不做 normalize 截断，避免打断中文输入法组合；
//          过滤/截断只在保存时落到数据层。
const { normalize } = require('../../utils/baby-nickname');

Component({
  properties: {
    value: { type: String, value: '' },
  },

  data: {
    draft: '',
    tip: '',
    focused: false,
  },

  observers: {
    value(next) {
      // 用户已开始输入后忽略外部值变化，避免云端昵称对齐冲掉正在编辑的内容
      if (this.rawValue !== undefined) return;
      this.setData({ draft: normalize(next).value, tip: '' });
    },
  },

  // 双保险：个别基础库版本 observers 不在属性初始化时触发，attached 里兜底
  lifetimes: {
    attached() {
      this.setData({
        draft: normalize(this.data.value).value,
        focused: true, // 弹窗打开即聚焦，少一次点击，也绕开预览层焦点问题
      });
    },
  },

  methods: {
    onInput(event) {
      const raw = event.detail.value;
      this.rawValue = raw;
      const result = normalize(raw);
      this.setData({
        draft: raw, // 关键：回写受控值，保证输入框不被 setData 冲掉
        tip: result.truncated ? '最多 3 个汉字或 6 个字母，已按上限保存' : '',
      });
    },

    onConfirm() {
      this.onSave();
    },

    onSave() {
      const raw = this.rawValue === undefined ? this.data.draft : this.rawValue;
      const result = normalize(raw);
      if (!result.value && typeof raw === 'string' && raw.trim() !== '') {
        this.setData({ tip: '只能用中文、字母或数字哦' });
        return;
      }
      this.triggerEvent('save', { value: result.value });
    },
  },
});
