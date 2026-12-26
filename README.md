# PocketLab · 德州训练室

[打开牌桌](https://tanhjk728.github.io/pocketlab/)

一个使用虚拟筹码的单人德州扑克练习网站。打开网页即可玩。点击「新牌局」选择 2–10 人现金桌或锦标赛，从 10 位模拟对手中挑选或随机匹配。

- 实名和匿名两种模式。对局中只显示自己的底牌、公共牌和正常摊牌信息。
- 胜率助手按随机对手估算权益，支持查询 169 种起手牌以及成牌概率。
- 每手结束可回看行动和赔率。点击「结束本场」查看完整底牌、对手性格和诈唬记录。

牌局逻辑在浏览器中运行。进行中的牌局在关闭或刷新页面后会丢失。结束本场后，复盘记录保存在当前浏览器的本地存储中。游戏没有账号系统、广告或第三方统计脚本。网站托管服务会处理常规访问请求。

## 本地预览

从仓库根目录运行以下命令，然后在浏览器打开 http://127.0.0.1:8000/ 。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

## 更新

GitHub Pages 直接发布 `main` 分支的 `docs/` 目录，无需安装依赖或打包。

| 文件 | 内容 |
| --- | --- |
| `docs/index.html` | 网页入口与资源加载策略 |
| `docs/style.css` | 牌桌样式和移动端布局 |
| `docs/pocketlab.js` | 牌力计算、预计算权益表、发牌、对手决策、界面和复盘 |

修改后先在本地预览。使用 `git diff` 检查变更，只提交需要公开的文件。将提交推送到 `main` 后，可在仓库的 Actions 页面查看发布进度。

```sh
git add -- docs/index.html docs/style.css docs/pocketlab.js
git diff --cached --stat
git commit -m "Update PocketLab"
git push origin main
```
