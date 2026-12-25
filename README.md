# Shadowrocket Reddit 去广告模块

过滤 Reddit App 信息流推广帖与评论区广告，默认不改动 NSFW 提示和翻译行为。

## 链接

- 模块链接（`.sgmodule`）：
  `https://raw.githubusercontent.com/Jiawengwang/shadowrocket-reddit-adblock/main/reddit_adblock.sgmodule`
- 脚本链接（`.js`）：
  `https://raw.githubusercontent.com/Jiawengwang/shadowrocket-reddit-adblock/main/reddit_adblock.js`

## 使用方法

1. 在 Shadowrocket 当前使用的配置右侧点 `ⓘ` → **HTTPS 解密**，开启总开关并生成/安装 CA 证书。
2. 到 iOS **设置 → 通用 → 关于本机 → 证书信任设置**，开启 Shadowrocket 根证书完全信任。
3. 在 **配置 → 模块** 中添加上面的 `.sgmodule` 链接并启用（如果已有旧的本地版模块，把里面的 `script-path=` 换成上面的 `.js` 链接或直接删旧换新）。
4. 到 **配置 → 当前配置 ⓘ → 脚本 URL** 点右上角刷新，确认 `reddit_adblock.js` 显示绿勾 ✅。
5. 首页全局路由选择 **配置**，划掉 Reddit 后台重新打开即可。

## 可选功能

如需同时关闭 NSFW 提示/遮挡，把 `reddit_adblock.js` 顶部的 `UNBLOCK_NSFW` 改为 `true`。
