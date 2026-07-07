# 脑鲸图床 / WhalePicbed

基于 Cloudflare Workers、R2、D1 和 KV 的轻量图床。图片公开浏览，管理能力通过 OIDC 登录保护，脚本和应用可以使用上传令牌上传图片。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/QYue64/WhalePicbed)

## 功能

- 公开图片浏览，无需登录。
- OIDC 登录，默认要求用户 Claims 中包含 `roles: ["admin"]`。
- 管理员上传、批量删除、生成应用上传令牌。
- 应用令牌 Bearer 上传，单张最大 50MB。
- 令牌加密保存，后续可再次查看完整令牌。
- 自动生成和补齐缩略图、真实尺寸。
- 支持真实尺寸筛选、16:9、9:16、原比例、原比例瀑布流。
- D1 表结构会自动初始化，适合一键部署。

## 一键部署

点击上方 **Deploy to Cloudflare** 按钮。Cloudflare 会根据 `wrangler.toml` 创建 Worker、R2 Bucket、D1 Database 和 KV Namespace。

部署后需要在 Cloudflare Worker 设置里补齐：

- `SESSION_SECRET`：Secret，建议 32 字节以上随机字符串。
- `OIDC_CLIENT_SECRET`：Secret，OIDC 客户端密钥。
- `OIDC_ISSUER`：Variable，例如 `https://sso.example.com`。
- `OIDC_CLIENT_ID`：Variable，例如 `picbed`。
- `APP_ORIGIN`：Variable，可留空；绑定自定义域名后建议设为 `https://img.example.com`。
- `OIDC_ADMIN_ROLE`：Variable，默认 `admin`。

OIDC 回调地址：

```text
https://你的域名/auth/callback
```

退出登录回跳地址：

```text
https://你的域名/
```

更详细的部署说明见 [docs/deploy-cloudflare.md](docs/deploy-cloudflare.md)。

## 本地开发

```bash
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

本地 `.dev.vars` 至少需要：

```text
SESSION_SECRET=replace-with-a-long-random-secret
OIDC_CLIENT_SECRET=replace-with-your-oidc-client-secret
```

## 手动部署

```bash
npm install
npx wrangler r2 bucket create whale-picbed-images
npx wrangler d1 create whale-picbed-db
npx wrangler kv namespace create SESSIONS
npx wrangler secret put SESSION_SECRET
npx wrangler secret put OIDC_CLIENT_SECRET
npm run deploy
```

如果你想使用迁移文件，也可以执行：

```bash
npm run db:migrate:remote
```

项目运行时也会自动创建缺失的 D1 表结构。

## 应用令牌上传

在后台生成上传令牌后，应用可以这样上传：

```bash
curl -F "file=@avatar.png" \
  -H "Authorization: Bearer YOUR_UPLOAD_TOKEN" \
  https://你的域名/api/upload
```

上传令牌只允许上传图片，不能删除图片或管理其他令牌。

## 更新

Fork 用户可以从上游同步：

```bash
git remote add upstream https://github.com/QYue64/WhalePicbed.git
git fetch upstream
git merge upstream/main
npm install
npm run deploy
```

更多说明见 [docs/upgrade.md](docs/upgrade.md)。

## License

MIT

