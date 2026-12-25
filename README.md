# 观象 · 仰观天地，静照本心

线上站点：[https://gx.dosbat.com/](https://gx.dosbat.com/)

本仓库只保存 Astro 生成的静态发布文件，用于 GitHub Pages 托管。页面源码、文章资料和原始图片保存在私有仓库 [`isslower/blog-guanxiang`](https://github.com/isslower/blog-guanxiang) 的 `astro-standalone` 分支。

## 发布方式

1. 在私有 Astro 工程目录运行 `npm run release:check`。
2. 将 `dist-native/` 中的全部成品同步到本仓库 `main` 分支根目录。
3. 保留根目录的 `CNAME`（`gx.dosbat.com`）和 `.nojekyll`。
4. 提交并推送 `main`；GitHub Pages 自动更新站点。
5. 发布后检查首页及改动页面是否正常访问。

本仓库不接收源码、内容库、依赖目录或本地构建日志。

Hexo 主题 [isslower/hexo-theme-guanxiang](https://github.com/isslower/hexo-theme-guanxiang) 独立维护，不参与当前 Astro 主站发版。