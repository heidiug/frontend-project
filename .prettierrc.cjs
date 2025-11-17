/**
 * Prettier Configuration for Monorepo Root
 * 统一前端代码风格，实现保存时自动格式化
 */
module.exports = {
  // 基础配置
  printWidth: 100, // 单行最大长度
  tabWidth: 2, // 缩进空格数
  useTabs: false, // 不使用 Tab 缩进，使用空格
  semi: false, // 语句末尾使用分号
  singleQuote: false, // 使用单引号代替双引号

  // JavaScript/TypeScript 特有
  trailingComma: 'es5', // 对象、数组等末尾添加逗号 (es5 规范)
  bracketSpacing: true, // 对象字面量中，在括号和内容之间加空格

  // HTML/Vue 特有
  htmlWhitespaceSensitivity: 'css', // 根据 CSS display 属性来决定空格是否敏感
  vueIndentScriptAndStyle: true, // Vue 文件中的 <script> 和 <style> 标签内容是否缩进

  // 箭头函数参数
  arrowParens: 'always', // 箭头函数参数始终添加括号 (a) => {}

  // 插件
  plugins: [
    'prettier-plugin-tailwindcss',
    'pinia-plugin-persistedstate'
  ],

  // 针对特定文件的覆盖配置
  overrides: [
    {
      files: '*.json',
      options: {
        printWidth: 200
      }
    }
  ],
};