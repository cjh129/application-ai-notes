# ChatGPT / GPT 使用 DeepSeek，以及 GitHub 登录与 Pages 发布

> 学习笔记｜更新时间：2026 年 12 月 7 日
>
> 本文档由 `学习笔记.docx` 的内容整理而来，是全部知识的总览版。后续可以继续拆分为独立主题文件。

## 分类笔记

- [GPT 环境中使用 DeepSeek](notes/gpt-deepseek.md)
- [GitHub 登录与 GitHub Pages 部署](notes/github-pages.md)

## 一句话结论

普通 ChatGPT 对话不能把底层引擎切换成 DeepSeek；要做这件事，应使用 DeepSeek 官方产品，或在程序/支持自定义提供商的客户端中通过 DeepSeek API 调用。GitHub Pages 则适合发布不包含服务端秘密的静态网页。

## 一、在 GPT 环境中使用 DeepSeek

### 1. 先分清四个概念

- **ChatGPT**：OpenAI 提供的网页和客户端产品，账户、计费、模型选择都以 ChatGPT 产品界面为准。
- **GPT / OpenAI API**：开发者通过 OpenAI 平台和 API 调用 OpenAI 模型；API 不是 ChatGPT 的替代名称。
- **DeepSeek**：另一家模型服务商。使用 DeepSeek 模型通常需要 DeepSeek 账户和单独的 API Key。
- **OpenAI 兼容**：只表示请求格式相近，可以让 OpenAI SDK 或兼容客户端去调用 DeepSeek；不代表模型由 OpenAI 提供，也不代表两家账户和费用互通。

### 2. 普通 ChatGPT 能不能直接换成 DeepSeek？

不能把 DeepSeek 当作 ChatGPT 官方界面里的一个普通模型选项。正确理解是：ChatGPT 是一个完整产品，DeepSeek 是另一家模型服务；两者可以对比使用，但不应把“接口兼容”误认为“同一个产品”。

OpenAI 官方 Platform 文档支持在评估流程中连接第三方模型或自定义模型端点，但这属于开发者评估/集成能力，不等于在 ChatGPT 聊天窗口切换底层引擎。

### 3. 三种可行方案

- 直接在 DeepSeek 官网或官方客户端中使用：最简单，适合普通对话、写作和检索。
- 在自己的代码中使用 OpenAI Python / JavaScript SDK，仅把 `base_url`、API Key 和 `model` 改成 DeepSeek 配置：适合做应用、批处理和自动化。
- 在支持“自定义模型提供商”的第三方客户端中填写 DeepSeek 接口：适合希望在一个界面中切换多个模型的用户。

### 4. 用 OpenAI SDK 调用 DeepSeek 的标准流程

第 1 步：在 DeepSeek 开放平台申请 API Key。不要把 Key 直接写进网页源代码、Git 仓库、截图或聊天消息。

第 2 步：把 Key 放入环境变量，并安装 OpenAI SDK。

```powershell
pip install openai
$env:DEEPSEEK_API_KEY = "你的 DeepSeek API Key"
```

第 3 步：把 OpenAI SDK 的 `base_url` 指向 DeepSeek，并传入 DeepSeek 模型名。截至本笔记更新时，DeepSeek 官方文档使用 `deepseek-flash` 和 `deepseek-v4-pro`；模型名可能变化，使用前应重新核对官方文档。

```python
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["DEEPSEEK_API_KEY"],
    base_url="https://api.deepseek.com",
)

response = client.chat.completions.create(
    model="deepseek-flash",
    messages=[
        {"role": "system", "content": "你是一名严谨的学习助手。"},
        {"role": "user", "content": "请用三点解释什么是 GitHub Pages。"},
    ],
)

print(response.choices[0].message.content)
```

这段代码虽然使用了名为 OpenAI 的 SDK，实际请求发送给 DeepSeek；此时账户、计费、数据与模型能力都应按 DeepSeek 的规则理解。

### 5. 常见错误与安全要求

- 把 DeepSeek API Key 粘贴给 ChatGPT 并不会改变 ChatGPT 的底层模型。
- 填错 `base_url` 会把请求发送到错误服务商；填错模型名会返回 400 或模型不存在。
- 接口兼容不等于能力完全一致。工具调用、图片输入、上下文长度、推理参数和返回结构要分别验证。
- API Key 只能保存在服务端环境变量或系统密钥库；前端网页和公开仓库中不能出现真实 Key。
- 涉及隐私、公司数据或课程版权内容时，先确认服务商的数据使用和保存政策。
- 生产环境中应记录模型名、提示词版本、请求时间和错误信息，便于比较与复现。

## 二、如何登录 GitHub

### 1. 在浏览器中登录

- 打开 [GitHub 登录页](https://github.com/login)，输入账户名或邮箱和密码；也可以使用通行密钥或社交登录。
- 首次使用要先注册 GitHub 账户并验证邮箱。建议开启双重身份验证（2FA）或通行密钥。
- 登录后检查页面右上角头像，确认当前账户正确；多账户用户尤其要确认不会把文件推到错误账户。
- 设备授权时，打开 [GitHub 设备授权页](https://github.com/login/device)，把一次性代码填入页面输入框，而不是拼接在网址后面。

### 2. 在命令行中登录

安装 Git 与 GitHub CLI 后运行：

```bash
gh auth login
```

选择 GitHub.com、HTTPS，再选择通过浏览器登录；浏览器完成确认后，用下面的命令检查状态：

```bash
gh auth status
```

> 不要在脚本里硬编码密码或长期令牌。自动化任务应使用权限最小、可随时撤销的令牌，并存入系统密钥库。

## 三、部署文件到 GitHub Pages

### 1. GitHub Pages 适合发布什么

- GitHub Pages 适合托管 HTML、CSS、JavaScript、Markdown 和图片等静态内容。GitHub Free 可以在公开仓库中使用；若使用私有仓库，需要对应的付费方案。
- 它不能直接运行数据库或长期运行的服务器端程序，也不能用来保存 API Key、密码等秘密。
- GitHub Pages 网站本身是公开的；即使仓库是私有的，网站也可能公开访问。发布前必须检查敏感信息。

### 2. 准备静态网站文件

推荐至少有一个 `index.html`，作为网站首页。常见结构如下：

```text
application-ai-notes/
  index.html
  style.css
  script.js
  assets/
```

发布文件夹的根目录或 `docs` 目录中应有 `index.html`；否则打开网址时容易得到 404。

### 3. 创建仓库并推送

在 GitHub 新建一个公开仓库，然后在本机项目文件夹执行：

```bash
git init
git add .
git commit -m "Publish notes"
git branch -M main
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

### 4. 开启 GitHub Pages

- 进入仓库 **Settings（设置）→ Pages**。
- 在 **Build and deployment** 的 **Source** 中选择 **Deploy from a branch**。
- 选择 `main` 分支，文件夹选择 `/`（根目录）或 `/docs`，然后保存。
- 项目站点通常是 `https://用户名.github.io/仓库名/`；用户站点仓库通常命名为 `用户名.github.io`，网址就是 `https://用户名.github.io/`。
- 首次构建和后续更新可能需要几分钟，官方文档提示最长约 10 分钟。

### 5. 后续如何更新

- 修改 HTML、CSS、图片后，提交并推送：`git add .`、`git commit`、`git push`。Pages 会从所选分支和目录重新构建。
- 只修改 Word 文档不会自动改变网页，除非你另外配置了转换步骤。当前项目的 Word 是源文件，`index.html` 才是网页展示文件。
- 如果需要自动把 Word 转成 HTML，应增加 GitHub Actions 或本地转换脚本，并在推送前生成网站文件。

### 6. 常见故障

- **404**：检查 `index.html` 位置、Pages 发布分支/目录、仓库是否公开，以及构建是否完成。
- **403**：检查当前 GitHub 账户是否有管理员/维护者权限，以及登录令牌是否具有仓库权限。
- **样式或图片丢失**：GitHub Pages 区分大小写，确认路径、文件名和相对路径完全一致。
- **构建失败**：打开仓库 Actions 或 Pages 状态查看错误；含符号链接时通常需要 Actions 发布流程。
- **访问地址打不开**：先等几分钟，再检查 GitHub 网络连接、账户名、仓库名和自定义域名设置。

## 四、当前 application-ai-notes 项目实例

- GitHub 仓库：[cjh129/application-ai-notes](https://github.com/cjh129/application-ai-notes)
- 公开网站：[https://cjh129.github.io/application-ai-notes/](https://cjh129.github.io/application-ai-notes/)
- 发布来源：`main` 分支根目录（`/`）。
- 本地 Word 文件：`学习笔记.docx`；网站入口：`index.html`。修改 Word 后，需要重新生成 Markdown/HTML 并推送，公开网站才会更新。

## 五、官方参考资料

- [OpenAI：Evaluate external models](https://developers.openai.com/api/docs/guides/external-models)
- [DeepSeek：首次调用 API](https://api-docs.deepseek.com/zh-cn/quick_start/your_first_api_call)
- [GitHub：配置 Pages 发布源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub：Pages 快速入门](https://docs.github.com/en/pages/quickstart)
- [GitHub：账户身份验证](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github)
