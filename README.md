# EdgeCOS 首页

使用 Node.js 22.12 或更新的 22.x 版本。

```bash
npm ci
npm run dev
npm run build
npm run preview
```

`index.html` 包含首页内容和 SEO 元数据，`src/styles.css` 保留源码格式并由 Vite 在构建时压缩，`src/main.ts` 渲染套餐和 Lucide 图标。

## 套餐数据

`src/plans.ts` 通过 `POST https://user.edgecos.com/api/v2/ListPlans` 匿名分页查询套餐和流量包。价格使用整数分，容量使用十进制字节字符串。正式站点直接访问接口，开发和预览时请用 Vite 提供的 `localhost` 或 `127.0.0.1` 地址。Vite 仅代理这一个查询，不转发登录凭证。

## ESA Pages

在阿里云 ESA 的「函数和 Pages」里导入 `EdgeCOS/homepage`，选择 `main` 作为生产分支，根目录使用仓库根目录。`esa.jsonc` 指定依赖安装、构建命令和 `dist/` 静态目录。部署可通过 ESA 预览地址验证，正式站点使用 `www.edgecos.com`。

## 腾讯云 Aegis

生产构建从 `.env.production` 读取腾讯云 Aegis 公开上报 ID。更换应用时，可在 ESA 构建变量中设置 `VITE_AEGIS_ID`，或在本地用 `.env.production.local` 覆盖，然后重新构建。
