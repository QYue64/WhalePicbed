# 部署到 Cloudflare

## 一键部署

点击 README 顶部的 **Deploy to Cloudflare** 按钮。部署过程会使用 `wrangler.toml` 中的绑定配置，自动创建：

- Worker：`whale-picbed`
- R2 Bucket：`whale-picbed-images`
- D1 Database：`whale-picbed-db`
- KV Namespace：`SESSIONS`

首次访问时，Worker 会自动初始化 D1 中的 `images` 表和索引。

## OIDC 配置

部署完成后，在 Cloudflare Dashboard 的 Worker 设置中添加：

| 类型 | 名称 | 示例 |
| --- | --- | --- |
| Secret | `SESSION_SECRET` | 随机长字符串 |
| Secret | `OIDC_CLIENT_SECRET` | OIDC 客户端密钥 |
| Variable | `OIDC_ISSUER` | `https://sso.example.com` |
| Variable | `OIDC_CLIENT_ID` | `picbed` |
| Variable | `OIDC_SCOPE` | `openid profile email` |
| Variable | `OIDC_ADMIN_ROLE` | `admin` |
| Variable | `APP_ORIGIN` | `https://img.example.com` |

如果 `APP_ORIGIN` 留空，应用会使用当前访问域名。绑定自定义域名后，建议设置为正式域名，避免 OIDC redirect URI 不一致。

OIDC 客户端需要注册：

```text
https://你的域名/auth/callback
```

并确保用户信息接口返回：

```json
{
  "roles": ["admin"]
}
```

## 手动创建资源

如果不用一键部署，可以手动创建资源：

```bash
npx wrangler r2 bucket create whale-picbed-images
npx wrangler d1 create whale-picbed-db
npx wrangler kv namespace create SESSIONS
```

然后把生成的 D1 `database_id` 和 KV `id` 写入 `wrangler.toml`。

## 自定义域名

可以在 Cloudflare Dashboard 的 Worker Triggers 中绑定自定义域名。绑定后建议同时设置：

```text
APP_ORIGIN=https://img.example.com
```

并把 OIDC 客户端回调地址改为：

```text
https://img.example.com/auth/callback
```

