# 观象 · 仰观天地，静照本心

线上站点：[https://gx.dosbat.com/](https://gx.dosbat.com/)

本仓库是 GitHub Pages 发布仓库，只保存 Astro 生成的静态网页成品。页面源码、文章资料和原始图片保存在私有源码仓库 [`isslower/blog-guanxiang`](https://github.com/isslower/blog-guanxiang) 的 `astro-standalone` 分支。

## 仓库分工

| 仓库 | 用途 | 可见性 |
| --- | --- | --- |
| `isslower/blog-guanxiang` · `astro-standalone` | Astro 页面、组件、构建脚本、文章资料与原始资源 | 私有 |
| `isslower/guanxiang` · `main` | `dist-native/` 生成的 HTML、CSS、JavaScript、图片等发布成品 | 公开 |

原 Hexo 主题仓库已删除，不属于当前工程，也不参与站点构建或发布。

## 更新站点

1. 在私有 Astro 工程目录运行 `npm run release:check`。
2. 将 `dist-native/` 内的全部文件同步到本仓库 `main` 分支根目录。
3. 保留 `CNAME`（内容为 `gx.dosbat.com`）和 `.nojekyll`。
4. 提交并推送 `main`，等待 GitHub Pages 发布。
5. 检查首页及本次修改的栏目页面。

本仓库不接收 Astro 源码、内容库、依赖目录或本地构建日志。域名 DNS 已配置，正常发版无需修改阿里云解析。