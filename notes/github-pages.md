# GitHub 登录与 GitHub Pages 部署

> 分类：Git 与网站发布｜来源：`学习笔记.docx`

## 1. 在浏览器中登录

- 打开 [GitHub 登录页](https://github.com/login)，输入账户名或邮箱和密码；也可以使用通行密钥或社交登录。
- 首次使用要先注册 GitHub 账户并验证邮箱。建议开启双重身份验证（2FA）或通行密钥。
- 登录后检查页面右上角头像，确认当前账户正确；多账户用户尤其要确认不会把文件推到错误账户。
- 设备授权时，打开 [GitHub 设备授权页](https://github.com/login/device)，把一次性代码填入页面输入框，而不是拼接在网址后面。

## 2. 在命令行中登录

安装 Git 与 GitHub CLI 后运行：

```bash
gh auth login
```

选择 GitHub.com、HTTPS，再选择通过浏览器登录；浏览器完成确认后，用下面的命令检查状态：

```bash
gh auth status
```

> 不要在脚本里硬编码密码或长期令牌。自动化任务应使用权限最小、可随时撤销的令牌，并存入系统密钥库。

## 3. GitHub Pages 适合发布什么

- GitHub Pages 适合托管 HTML、CSS、JavaScript、Markdown 和图片等静态内容。GitHub Free 可以在公开仓库中使用；若使用私有仓库，需要对应的付费方案。
- 它不能直接运行数据库或长期运行的服务器端程序，也不能用来保存 API Key、密码等秘密。
- GitHub Pages 网站本身是公开的；即使仓库是私有的，网站也可能公开访问。发布前必须检查敏感信息。

## 4. 准备静态网站文件

推荐至少有一个 `index.html`，作为网站首页。常见结构如下：

```text
application-ai-notes/
  index.html
  style.css
  script.js
  assets/
```

发布文件夹的根目录或 `docs` 目录中应有 `index.html`；否则打开网址时容易得到 404。

## 5. 创建仓库并推送

在 GitHub 新建一个公开仓库，然后在本机项目文件夹执行：

```bash
git init
git add .
git commit -m "Publish notes"
git branch -M main
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

## 6. 开启 GitHub Pages

- 进入仓库 **Settings（设置）→ Pages**。
- 在 **Build and deployment** 的 **Source** 中选择 **Deploy from a branch**。
- 选择 `main` 分支，文件夹选择 `/`（根目录）或 `/docs`，然后保存。
- 项目站点通常是 `https://用户名.github.io/仓库名/`；用户站点仓库通常命名为 `用户名.github.io`，网址就是 `https://用户名.github.io/`。
- 首次构建和后续更新可能需要几分钟，官方文档提示最长约 10 分钟。

## 7. 后续如何更新

- 修改 HTML、CSS、图片后，提交并推送：`git add .`、`git commit`、`git push`。Pages 会从所选分支和目录重新构建。
- 只修改 Word 文档不会自动改变网页，除非你另外配置了转换步骤。
- 当前项目已经把 Markdown 作为内容源；更新 `.md` 文件并推送后，网页会在加载时自动渲染新内容。
- 如果需要自动把 Word 转成 Markdown，应增加 GitHub Actions 或本地转换脚本。

## 8. 常见故障

- **404**：检查 `index.html` 位置、Pages 发布分支/目录、仓库是否公开，以及构建是否完成。
- **403**：检查当前 GitHub 账户是否有管理员/维护者权限，以及登录令牌是否具有仓库权限。
- **样式或图片丢失**：GitHub Pages 区分大小写，确认路径、文件名和相对路径完全一致。
- **构建失败**：打开仓库 Actions 或 Pages 状态查看错误；含符号链接时通常需要 Actions 发布流程。
- **访问地址打不开**：先等几分钟，再检查 GitHub 网络连接、账户名、仓库名和自定义域名设置。

## 当前项目

- 仓库：[cjh129/application-ai-notes](https://github.com/cjh129/application-ai-notes)
- 网站：[https://cjh129.github.io/application-ai-notes/](https://cjh129.github.io/application-ai-notes/)
- 发布来源：`main` 分支根目录（`/`）。

## 官方参考资料

- [GitHub：配置 Pages 发布源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub：Pages 快速入门](https://docs.github.com/en/pages/quickstart)
- [GitHub：账户身份验证](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github)

返回：[总笔记](../README.md)
