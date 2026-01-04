# 飞书多维表格 Markdown 预览插件

一个简单实用的飞书多维表格边栏插件，点击单元格即可实时预览 Markdown 内容。

## 功能特性

- 实时监听单元格选中事件
- 自动识别文本和长文本字段
- 支持完整 Markdown 语法（GFM）
- 简洁美观的预览界面

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 部署到 Vercel

```bash
# 构建项目
npm run build

# 或使用 Vercel CLI
vercel deploy
```

## 在飞书多维表格中使用

1. 打开任意飞书多维表格
2. 点击右侧「插件」面板
3. 选择「自定义插件」→ 点击「+新增插件」
4. 填入部署后的运行地址 URL
5. 点击单元格即可预览 Markdown 内容

## 技术栈

- React 18 + TypeScript
- Vite 5
- [@lark-base-open/js-sdk](https://www.npmjs.com/package/@lark-base-open/js-sdk)
- react-markdown + remark-gfm + rehype-raw

## License

MIT
