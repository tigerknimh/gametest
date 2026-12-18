# Papertrails · 中文场景调校版 V0.1

基于 [Shikhar 的 Papertrails](https://github.com/xikhar/papertrails)，上游提交为 5a284f71164ea3bd54ee788553e21f7f21a1b7b7。保留上游 MIT 许可及 Three.js 许可。下一次对话先阅读 HANDOFF.md。

## 试玩

- 电脑使用 WASD 或点击地面行走，按住 Shift 奔跑。手机点地面移动。Tab 打开地图，V 切换视角，N 切换昼夜，M 切换音乐，H 打开设置。
- 「环境」可以切换时段、降水与目的地。「镜头与光影」实时预览。保存后才会记住当前设置。「画质与性能」里的画质、植被密度和兼容地面会在保存时重载。100% 密度即原版，按地块模型确定性筛选，不保证每一小块都刚好符合百分比。
- 浏览器需支持 WebGL 2。地面发黑时试用兼容地面，或在网页地址后添加 ?safe=1。?scene=snow 可直达雪夜，?quality=low、?quality=med、?quality=high 指定画质，?seed=7 指定地图。默认跟随区域的天气，手动改成雨雪后继续移动也会保留该选项。
- 离线包解压后可用桌面浏览器打开 Papertrails.html。若本机策略禁用本地页面或存储，请使用在线版。不同浏览器、不同网址及本地文件的存档彼此独立。

## 从源码运行

建议 Node.js 22.12 或更新的兼容版本。在项目根目录执行以下命令。

    npm ci
    npm run dev

开发服务默认使用 http://127.0.0.1:5273/ 。执行 npm run build 构建 dist 网站，npm run preview 在本地预览构建结果。npm run offline 会重新构建，并把本项目使用的模型、纹理、代码及许可整合至 dist/Papertrails.html。独立文件无需请求外部资源。

## 改动索引

- src/lab/ 管理中文界面、参数和存储。src/main.js 接入镜头、游戏循环、帧率与区域跳转。
- src/world/cards.js 统一控制树木和灌草折页、印刷图案与障碍。src/world/book.js 在最后一层绘制后才更新多级纹理，兼容模式使用普通二维图集并关闭地面烘焙多重采样。src/game/atlasmap.js 同步适配地图缩略图。
- src/render/、src/camera/views.js、src/life/life.js 调节光影、镜头与天气。src/assets/url.js 和 scripts/offline.mjs 处理离线打包。
- 原版对照可按上述提交单独构建。原作者发布的 [在线版](https://xikhar.github.io/papertrails/?quality=low) 可能随上游更新。
