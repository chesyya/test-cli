# Theia 测试套件最终实施计划 (最终修订版)

## 1. 核心架构：复刻 VS Code Web 测试模式

本测试套件将完全复刻 VS Code 的 Web 测试模式。我们将创建两个核心模块：`theia-test-cli` 和 `theia-test-web`。`theia-test-cli` 将作为测试的入口，负责准备 Theia 的运行环境。`theia-test-web` 将被 `theia-test-cli` 调用，负责启动一个专门的 Web 服务器，该服务器会提供一个经过特殊处理的 Theia IDE 环境，其中包含了测试框架（Mocha）和我们编写的测试脚本。Playwright 的角色是启动并管理这个浏览器环境，同时将测试结果从浏览器中继回命令行。

**工作流程详解:**

1.  开发者在终端执行 `yarn test:e2e --theia-image <image_name> --plugins-path <path> --headless=false`。
2.  `theia-test-cli` 解析参数。
3.  `theia-test-cli` 负责 Theia IDE Docker 镜像的管理：
    *   检查本地是否存在 `--theia-image` 指定的镜像。
    *   如果不存在，尝试拉取该镜像。
    *   从该镜像启动 Theia Docker 容器，将 `--plugins-path` 挂载进去。
4.  `theia-test-cli` 以编程方式调用 `theia-test-web` 的 `runTests` 函数，并传递参数。
5.  `theia-test-web` 启动一个 Koa 服务器，并动态生成一个 `index.html`。
6.  这个 `index.html` 会包含 `<script>` 标签，用于加载 Mocha、测试脚本等。
7.  `theia-test-web` 启动 Playwright，根据 `--headless` 参数决定是否在无头模式下运行浏览器，并导航到上述服务器的 URL。
8.  页面加载后，浏览器内的脚本会初始化并运行 Mocha 测试。
9.  测试脚本直接调用 Theia 的 API (`window.theia.*`) 来进行断言。
10. Playwright 通过 `page.exposeFunction` 将测试结果传回 `theia-test-cli` 的 Node.js 进程。
11. 测试结束后，`theia-test-cli` 清理 Docker 容器。

## 2. 详细实施计划

### 模块一: `test/theia-test-cli` (测试编排器)

**职责**: 准备环境，调用测试执行器。

#### 文件结构:

```
test/theia-test-cli/
├── src/
│   ├── index.ts         # 主入口，调用 theia-test-web
│   └── docker-manager.ts  # Docker 容器管理
└── package.json
```

#### 函数级实现:

**`src/docker-manager.ts`**

```typescript
import { execSync } from 'child_process';

// async function checkAndPullImage(imageName: string): Promise<void>
// 职责: 
// 1. 执行 `docker images -q <imageName>` 检查本地是否存在该镜像。
// 2. 如果不存在，执行 `docker pull <imageName>` 拉取镜像。

// async function startTheiaContainer(imageName: string, pluginsPath: string): Promise<string>
// 职责: 
// 1. 执行 `docker run -d -p 3000:3000 -v ${pluginsPath}:/home/project/plugins ${imageName}`。
// 2. 返回启动的容器 ID。

// async function stopTheiaContainer(containerId: string): Promise<void>
// 职责: 执行 `docker stop <containerId>` 和 `docker rm <containerId>` 来清理容器。
```

**`src/index.ts`**

```typescript
import * as path from 'path';
import { runTests } from '../theia-test-web'; // 调用我们自己的模块
import { checkAndPullImage, startTheiaContainer, stopTheiaContainer } from './docker-manager';

// (yargs 参数解析部分)

async function run() {
    const theiaImage = argv.theiaImage as string; // 新增参数
    const pluginsPath = path.resolve(argv.pluginsPath as string);
    const testFilePath = path.resolve(__dirname, '../../theia-test-web/lib/test/suite/index.js');
    const headless = argv.headless as boolean;

    // 1. 检查并拉取 Theia IDE 镜像
    await checkAndPullImage(theiaImage);

    // 2. 启动 Theia 容器
    const containerId = await startTheiaContainer(theiaImage, pluginsPath);

    try {
        await runTests({
            browserType: 'chromium',
            headless: headless,
            extensionDevelopmentPath: pluginsPath, // 传递给 theia-test-web
            extensionTestsPath: testFilePath      // 传递给 theia-test-web
        });
    } catch (err) {
        console.error('E2E tests failed:', err);
        process.exit(1);
    } finally {
        await stopTheiaContainer(containerId);
    }
}

run();
```

### 模块二: `test/theia-test-web` (测试执行器)

**职责**: 启动服务器，注入脚本，运行 Playwright。

#### 文件结构:

```
test/theia-test-web/
├── src/
│   ├── server/
│   │   ├── index.ts    # 服务器启动和 Playwright 控制
│   │   └── main.ts     # Koa 服务器逻辑
│   └── test/
│       └── suite/
│           ├── extension.test.ts # 核心测试逻辑
│           └── index.ts          # Mocha 测试运行器配置
└── package.json
```

#### 函数级实现:

**`src/server/main.ts`**

```typescript
import * as Koa from 'koa';
import * as cors from '@koa/cors';

// export function createServer(options: { extensionPath: string, testRunnerPath: string }): Promise<Koa>
// 职责: 
// 1. 创建一个 Koa 实例。
// 2. 使用 koa-static 提供 Theia 核心静态资源。
// 3. 动态生成 index.html，注入 Mocha 和测试脚本。
```

**`src/server/index.ts`**

```typescript
import { chromium } from '@playwright/test';
import { createServer } from './main';

// export async function runTests(options: { browserType: string, headless: boolean, extensionDevelopmentPath: string, extensionTestsPath: string }): Promise<void>
// 职责:
// 1. 调用 createServer 启动服务器。
// 2. 启动 Playwright 浏览器实例。
// 3. 创建一个新的页面，并导航到服务器 URL。
// 4. 使用 page.exposeFunction 向页面注入一个回调函数，用于接收测试结果。
// 5. 监听页面的 console 事件，并将日志打印到 Node.js 控制台。
// 6. 等待测试完成的 Promise。
```

**`src/test/suite/index.ts` 和 `src/test/suite/extension.test.ts`**

(这部分与上一版计划相同，包含 Mocha 运行器和实际的测试用例)

## 3. 下一步

这份最终的、修订版的计划现在包含了 Theia IDE 镜像的管理策略，使其更加完整和健壮。如果这个计划获得了你的批准，我将立刻开始实施**步骤 1**：为 `theia-test-cli` 和 `theia-test-web` 创建 `package.json` 和 `tsconfig.json` 文件，并开始编写上述的入口和编排代码。