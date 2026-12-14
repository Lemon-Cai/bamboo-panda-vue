# Bamboo Panda Vue

给 Vue 3 网页加一只会动的熊猫。可以拖动并记住位置，点击时执行宿主应用的操作，也可以用内置组件打开 SQLBot 对话。

## 安装

使用 GitHub 仓库中已经构建的版本。需要 Vue 3.5 或更新版本，以及该私有仓库的 Git 访问权限。

```sh
npm install git+https://github.com/Lemon-Cai/bamboo-panda-vue.git
```

也可以用 `#<commit-sha>` 固定到某次提交，或者用 `npm install ./bamboo-panda-vue-0.2.0.tgz` 安装本地包。

## 在 HTML 中接入 SQLBot

将 `dist/browser/` 中的文件发布到网站的静态资源目录，例如 `/vendor/bamboo-panda/`。浏览器版内含 Vue 运行时，加载时会挂载熊猫。将示例地址替换为 SQLBot 生成的浮窗嵌入地址。可通过 `data-storage-key` 指定保存位置和动作设置的键。

```html
<link rel="stylesheet" href="/vendor/bamboo-panda/style.css">
<script defer src="/vendor/bamboo-panda/bamboo-panda.js"
  data-sqlbot-source="https://sqlbot.example.com/assistant.js?id=应用ID"
  data-storage-key="my-site.sqlbot-pet"></script>
```

## 在组件中使用

```vue
<script setup>
import { ref } from 'vue';
import { BambooPanda } from 'bamboo-panda-vue';
import 'bamboo-panda-vue/style.css';

const open = ref(false);
</script>

<template>
  <BambooPanda @activate="open = true" />
  <dialog :open="open">
    <p>这里可以放自己的对话组件。</p>
    <button @click="open = false">关闭</button>
  </dialog>
</template>
```

也可以在入口导入默认插件，调用 `app.use(BambooPandaPlugin)` 全局注册 `BambooPanda` 和 `SqlbotPanda`，并导入一次 `bamboo-panda-vue/style.css`。

### 接入 SQLBot

把 SQLBot 生成的 **浮窗嵌入** 脚本地址传给 `SqlbotPanda`。

```vue
<script setup>
import { SqlbotPanda } from 'bamboo-panda-vue';
import 'bamboo-panda-vue/style.css';

const source = import.meta.env.VITE_SQLBOT_ASSISTANT_URL;
</script>

<template>
  <SqlbotPanda v-if="source" :source="source" />
</template>
```

在 SQLBot 的跨域设置中放行部署站点的来源，包含协议和端口。如果页面使用 HTTPS，SQLBot 脚本也要通过 HTTPS 加载。脚本加载失败时，熊猫会显示连接状态。

## 动作与配置

在熊猫旁边的「宠物设置 → 预览动作」选择眨眼、挥手、啃竹子、歪头张望、打瞌睡、伸懒腰、闻竹叶、举爪庆祝、捂脸偷看或蹦一下。闲置时熊猫会轮流播放动作，也会回应拖动、落地和任务状态。支持暂停动作及系统的「减少动态效果」设置。

聚焦熊猫后可以用方向键移动，按 Shift 加快，按 Home 回到右下角。触屏和鼠标都支持拖动。

| `BambooPanda` 参数 | 说明 |
| --- | --- |
| `label`、`hint` | 按钮的无障碍名称和浮动提示 |
| `visible` | 控制显示，默认开启 |
| `reaction` | `busy` 等待，`success` 庆祝，`error` 摇头，空字符串恢复闲置 |
| `message` | 展示在熊猫旁的状态文案 |
| `storageKey` | 位置和暂停设置的存储前缀，挂载多个实例时为每个实例设置独立值 |
| `@activate` | 点击熊猫或用键盘激活时触发 |

可以用组件引用调用 `pet.value.playAction('cheer')` 主动播放，支持的动作名可从 `PANDA_ACTIONS` 读取。动作被暂停、忙碌或系统减少动态效果时返回 `false`。

组件挂在 `body` 上。可在 `:root` 或 `.bamboo-panda` 上设置 `--bamboo-panda-size`、`--bamboo-panda-z-index`、`--bamboo-panda-panel`、`--bamboo-panda-ink` 等 CSS 变量。

## 本地开发

```sh
npm install
npm run dev
npm run build
npm pack
```

开发服务打开 `/demo/` 试玩。`npm run build` 同时生成 Vue 安装包使用的 `dist/index.js`、`dist/style.css` 和 HTML 使用的 `dist/browser/`。更新插件时，将这些产物与源码一起提交。熊猫图片由 ImageGen 生成。动作交互参考 [蓝鲸女仆桌宠](https://github.com/yuxino/dsh-blue-whale-maid)。
