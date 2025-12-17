<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1c9fwAdU-jIam4Oci3qSJLPkPxvMxl77u

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## 国内部署指南（简要）

以下为推荐的最小化操作流程，适用于希望让中国大陆用户稳定访问的静态前端部署场景（例如：腾讯云对象存储 COS + CDN、阿里云 OSS + CDN）：

1. 构建

```bash
npm install
npm run build
```

构建输出位于 `dist/` 目录。

2. 上传静态文件到对象存储

- 在腾讯云或阿里云控制台创建一个对象存储 Bucket（注意地域选择靠近目标用户）。
- 在 Bucket 设置中开启“静态网站托管”，并将 `index.html` 设置为默认文档。
- 将 `dist/` 整个目录内容上传到 Bucket。

3. 配置 CDN（强烈建议）

- 在云 CDN 控制台添加一个加速域名，源站选择上述对象存储 Bucket。按需开启 HTTPS（使用证书自动签发或上传证书）。
- 设置缓存规则：HTML 文件较短缓存（例如 0-60s），静态资源（js/css/png）较长缓存（例如 1 天或更久）。

4. 减少对海外 CDN 的依赖（重要）

- 当前项目默认使用 `https://cdn.tailwindcss.com` 作为样式回退脚本，并在开发时依赖 Vite 打包。为保证稳定，建议在生产构建时将 Tailwind 与项目本地构建：
   - 安装 `tailwindcss`、`postcss`、`autoprefixer` 并配置 `tailwind.config.cjs`，将 `@tailwind` 指令编译到 `index.css`。
   - 将第三方字体（若使用 Google Fonts）替换为系统字体或将字体文件放到对象存储并以 CDN 提供。

5. 常见命令

```bash
# 本地开发
npm run dev

# 生产构建
npm run build

# 本地预览构建产物（可选）
npm run preview
```

6. 运行后验证

- 在浏览器中打开 CDN 加速域名，检查主要页面、图表、字体是否正常加载。
- 若部分外部资源加载缓慢或失败，请优先将这些资源（字体、图标库、常用脚本）迁移到国内可达的 CDN 或直接内嵌/打包进 `dist`。

如需，我可以：
- 帮你把 Tailwind 本地化（添加 devDependencies、配置文件与 `index.css` 构建指令），
- 或者生成一个将 `dist/` 自动部署到腾讯云 COS 的 GitHub Actions 工作流（需提供密钥）。
