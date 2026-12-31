# Aster 的个人主页

基于 [AstroWind](https://github.com/arthelokyo/astrowind)（Astro + Tailwind）二次开发。用自我介绍和近况认识站主，翻看创作、随记与唱片，最后可以写信。交互模块使用 React 岛按需加载。

> Aster、hello@aster.studio、个人经历、随记与听感均为示例。发布前请替换个人资料、站点域名和 SEO 文案。未填写的社交链接默认隐藏。

## 已实现的功能

- **首页**：可拖动、暂停和切换的 WebGL 雕塑（流光结、液态环、潮汐花），无 WebGL 时使用 `public/sculptures/` 中的本地静帧。
- **关于我**：拖动旋转挂架，翻看十张近况挂单。点击正中的挂单可打开对应作品、随记或站内区块。四个会变形的小伙伴也能带你直达各个区块。
- **小作品**：可开合的扇形文件夹，封面与列表联动，支持网格、列表、分类筛选。详情展示创作想法，交互作品可直接跳转体验。
- **随手记**：点标题阅读，或横划撕开卡包，等像素重组成卡片后点击翻面。支持阅读、重抽和本机收藏。旧的 `#prompts` 锚点会定位到这里。
- **唱片架**：拖动光盘可观察反光，点击或横划可翻面。唱片盒支持滑动切换、开合和键盘方向键。七张概念封套各有一段文字，不播放音频。
- **散步集邮册**：点选手绘邮票阅读散步手记，也可以用方向键翻看。选「贴到首页」后，当前浏览器会记住这枚邮票。
- **写信**：在小票机上刮开银色涂层，抽一个写信话题，或直接按回车揭晓。邮件链接会带上话题，不会自动发送邮件。
- **快速导航**：`⌘K` / `Ctrl+K` / `/` 打开，搜索并跳转区块、打开作品或随记、切换主题、复制邮箱。手机菜单共用此面板。
- **全局动效**：Lenis 平滑滚动、GSAP ScrollTrigger 滚动渐入和首屏视差、磁吸按钮、跟随光斑、顶部阅读进度条，适配 `prefers-reduced-motion`。
- **主题切换**：默认暖白与蓝紫，夜间为藏蓝，带圆形扩散的 View Transition 过渡，状态存入 `localStorage`。

## 技术栈

| 层   | 选型                                                                                                               |
| ---- | ------------------------------------------------------------------------------------------------------------------ |
| 框架 | Astro 7（静态输出）+ `@astrojs/react`                                                                              |
| 交互 | React 19、Motion、GSAP + ScrollTrigger、Lenis                                                                      |
| 样式 | Tailwind CSS v4 + 自定义 CSS 变量（`src/components/CustomStyles.astro`）                                           |
| 图标 | `lucide-react`（React 岛）、内联 SVG                                                                               |
| 字体 | 自托管 `@fontsource-variable/space-grotesk`、`@fontsource/instrument-serif`、`@fontsource-variable/jetbrains-mono` |

## 本地运行

要求 Node.js >= 22.22.3。

```bash
npm install
npm run dev      # 本地开发 http://localhost:4321
npm run build    # 构建静态站点到 dist/
npm run preview  # 预览构建产物
npm run check    # astro check + eslint + prettier
```

## 内容在哪里改

| 想改什么                                  | 文件                                                                       |
| ----------------------------------------- | -------------------------------------------------------------------------- |
| 署名、联系方式、自我介绍、近况与导航      | `src/data/site.ts` 的 `site` / `nowList` / `sections`                      |
| 作品标题、分类、封面、创作想法及体验入口  | `src/data/site.ts` 的 `projects`                                           |
| 随记、邮戳和正文                          | `src/data/site.ts` 的 `notes`；`id` 用于收藏和近况链接，避免重复或随意修改 |
| 唱片标题、类型、封面配色和听感            | `src/data/site.ts` 的 `editions`                                           |
| 集邮册文字与插图                          | `src/data/stamps.ts`、`src/assets/images/walks/`                           |
| 刮刮乐话题                                | `src/data/site.ts` 的 `letterTopics`                                       |
| 模块标题及布局                            | `src/pages/index.astro`                                                    |
| 配色、字体、站点级 CSS 变量               | `src/components/CustomStyles.astro`、`src/assets/styles/tailwind.css`      |
| 默认主题（深色/浅色）、站点名、SEO 默认值 | `src/config.yaml`                                                          |

作品封面由 `src/components/site/ProjectArt.tsx` 中的 SVG 和本地雕塑静帧组成；新增作品时从 `ArtStyle`（`orb` / `wave` / `grid` / `sunset` / `circle` / `terminal`）中选一种即可。

## 项目结构（核心部分）

```
src/
├── data/site.ts                 # 全站内容数据
├── layouts/
│   ├── Layout.astro             # HTML 外壳、字体、ClientRouter
│   └── SiteLayout.astro         # 站点布局：头部/主体/页脚 + 命令面板 + 全局动效
├── pages/
│   ├── index.astro              # 单页首页（Hero / About / Work / Notes / Records / Stamps / Contact）
│   └── 404.astro
├── components/
│   ├── CustomStyles.astro       # 颜色与字体变量（浅色/深色）
│   ├── Favicons.astro
│   └── site/
│       ├── SiteHeader.astro     # 导航、滚动高亮、主题切换（View Transition）、⌘K 入口
│       ├── SiteFooter.astro
│       ├── HeroCanvas.tsx       # WebGL 首屏视觉
│       ├── NowRack.tsx          # 旋转近况挂架
│       ├── ProjectArt.tsx       # 作品 SVG 封面
│       ├── WorkGallery.tsx      # 作品筛选 + 弹窗
│       ├── NoteDeck.tsx         # 随记目录、阅读与收藏
│       ├── NotePack.tsx         # 横划拆包与翻牌
│       ├── packBurst.ts         # 像素爆开与重组
│       ├── LightDisc.tsx        # 可翻面的光盘
│       ├── DiscShelf.tsx        # 3D 唱片架与听感
│       ├── PocketFriends.tsx    # 变形导航角色
│       ├── StampAlbum.tsx       # 集邮册与首页邮票
│       ├── LetterTicket.tsx     # 刮刮乐小票机
│       ├── scratchFoil.ts       # 银箔擦除及掉落碎屑
│       ├── CommandPalette.tsx   # 命令面板
│       └── GlobalMotion.tsx     # Lenis + GSAP + 磁吸 + 进度条 + Toast + 滚动锁
├── utils/clipboard.ts
└── assets/styles/               # tailwind.css、portfolio.css、objects.css、pocket.css、post.css 和 ticket.css
```

> 仓库仍保留 AstroWind 原模板的部分未使用组件（`src/components/widgets/*`、`src/layouts/PageLayout.astro` 等），方便以后按需扩展（例如重新启用博客）；当前只构建首页与 404。

## 交互事件约定（便于扩展）

跨岛通信全部走 `window` 自定义事件：

- `site:open-command`：打开命令面板
- `site:scroll`（detail 为区块 id）：平滑滚动到指定区块
- `site:open-project` / `site:open-note`（detail 为 id）：打开对应弹窗
- `site:stamp`（detail 为邮票 id）：把集邮册选择同步到首页
- `site:toggle-theme`：切换主题
- `site:lock` / `site:unlock`（detail 为持锁方 key）：弹窗、命令面板共享的滚动锁
- `site:toast`（detail 为文字）：显示全局轻提示
- `site:layout`：内容重排后刷新 ScrollTrigger / Lenis

## 部署

当前为纯静态站点，`npm run build` 产物在 `dist/`，不需要服务器、数据库或环境变量。部署平台暂未确定，接入 Cloudflare Pages / Vercel / Netlify / 任意静态托管时，构建命令填 `npm run build`，输出目录填 `dist` 即可。

## 许可与致谢

- 基于 [AstroWind](https://github.com/arthelokyo/astrowind)（MIT License，原作者 arthelokyo / onwidget 社区）二次开发
- 动效库 [Motion](https://github.com/motiondivision/motion)、[GSAP](https://gsap.com/)（标准许可，可商用）、[Lenis](https://github.com/darkroomengineering/lenis) 均为 MIT / 免费商用许可
