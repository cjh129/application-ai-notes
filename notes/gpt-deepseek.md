# 在 GPT 环境中使用 DeepSeek

> 分类：AI 模型与 API｜来源：`学习笔记.docx`

## 一句话结论

普通 ChatGPT 对话不能把底层引擎切换成 DeepSeek；要做这件事，应使用 DeepSeek 官方产品，或在程序/支持自定义提供商的客户端中通过 DeepSeek API 调用。

## 1. 先分清四个概念

- **ChatGPT**：OpenAI 提供的网页和客户端产品，账户、计费、模型选择都以 ChatGPT 产品界面为准。
- **GPT / OpenAI API**：开发者通过 OpenAI 平台和 API 调用 OpenAI 模型；API 不是 ChatGPT 的替代名称。
- **DeepSeek**：另一家模型服务商。使用 DeepSeek 模型通常需要 DeepSeek 账户和单独的 API Key。
- **OpenAI 兼容**：只表示请求格式相近，可以让 OpenAI SDK 或兼容客户端去调用 DeepSeek；不代表模型由 OpenAI 提供，也不代表两家账户和费用互通。

## 2. 普通 ChatGPT 能不能直接换成 DeepSeek？

不能把 DeepSeek 当作 ChatGPT 官方界面里的一个普通模型选项。正确理解是：ChatGPT 是一个完整产品，DeepSeek 是另一家模型服务；两者可以对比使用，但不应把“接口兼容”误认为“同一个产品”。

OpenAI 官方 Platform 文档支持在评估流程中连接第三方模型或自定义模型端点，但这属于开发者评估/集成能力，不等于在 ChatGPT 聊天窗口切换底层引擎。

## 3. 三种可行方案

- 直接在 DeepSeek 官网或官方客户端中使用：最简单，适合普通对话、写作和检索。
- 在自己的代码中使用 OpenAI Python / JavaScript SDK，仅把 `base_url`、API Key 和 `model` 改成 DeepSeek 配置：适合做应用、批处理和自动化。
- 在支持“自定义模型提供商”的第三方客户端中填写 DeepSeek 接口：适合希望在一个界面中切换多个模型的用户。

## 4. 用 OpenAI SDK 调用 DeepSeek 的标准流程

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

## 5. 常见错误与安全要求

- 把 DeepSeek API Key 粘贴给 ChatGPT 并不会改变 ChatGPT 的底层模型。
- 填错 `base_url` 会把请求发送到错误服务商；填错模型名会返回 400 或模型不存在。
- 接口兼容不等于能力完全一致。工具调用、图片输入、上下文长度、推理参数和返回结构要分别验证。
- API Key 只能保存在服务端环境变量或系统密钥库；前端网页和公开仓库中不能出现真实 Key。
- 涉及隐私、公司数据或课程版权内容时，先确认服务商的数据使用和保存政策。
- 生产环境中应记录模型名、提示词版本、请求时间和错误信息，便于比较与复现。

## 官方参考资料

- [OpenAI：Evaluate external models](https://developers.openai.com/api/docs/guides/external-models)
- [DeepSeek：首次调用 API](https://api-docs.deepseek.com/zh-cn/quick_start/your_first_api_call)

返回：[总笔记](../README.md)
