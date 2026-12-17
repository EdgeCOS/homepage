# EdgeCOS 首页

使用 Node.js 22.12 或更新的 22.x 版本。

```bash
npm ci
npm run dev
npm run build
npm run preview
```

`index.html` 包含首页内容和 SEO 元数据，`src/styles.css` 保留源码格式并由 Vite 在构建时压缩，`src/main.ts` 加载套餐和 Lucide 图标。

## ESA Pages

在阿里云 ESA 的「函数和 Pages」里导入 `EdgeCOS/homepage`，选择 `main` 作为生产分支，根目录使用仓库根目录。`esa.jsonc` 指定依赖安装、构建命令和 `dist/` 静态目录。部署可通过 ESA 预览地址验证，正式站点使用 `www.edgecos.com`。

## 腾讯云 Aegis

生产构建从 `.env.production` 读取腾讯云 Aegis 公开上报 ID。更换应用时，可在 ESA 构建变量中设置 `VITE_AEGIS_ID`，或在本地用 `.env.production.local` 覆盖，然后重新构建。
